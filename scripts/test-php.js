#!/usr/bin/env node
// PHP endpoint tests. Requires a PHP CLI.
//
// On Unix the built-in server is started with -d sendmail_path=/bin/true so no
// real email can leave the machine. On Windows mail() cannot be stubbed this
// way, so mail-dependent cases are reported as blocked rather than passed.
//
// Writes docs/php-offline-tests.json. Never contacts a real mail server.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync, spawn } = require("child_process");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "docs", "php-offline-tests.json");
const PORT = 8129;
const BASE = `http://127.0.0.1:${PORT}`;
const isWindows = process.platform === "win32";

const writeReport = (report) => {
  fs.writeFileSync(OUT, `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify({ status: report.status, passed: report.passed, failed: report.failed, blocked: report.blocked }, null, 2));
};

const php = spawnSync("php", ["-v"], { encoding: "utf8" });
if (php.error || php.status !== 0) {
  writeReport({
    date: new Date().toISOString(),
    command: "node scripts/test-php.js",
    status: "blocked",
    reason: "PHP CLI is not installed in this environment; the endpoint could not be executed.",
    reproduce: "Install PHP 8+ and run: php -l src/server/contact.php && node scripts/test-php.js",
    passed: 0, failed: 0, blocked: 1, results: [],
  });
  process.exit(0);
}

const lint = spawnSync("php", ["-l", path.join(ROOT, "src", "server", "contact.php")], { encoding: "utf8" });
const results = [{ name: "PHP syntax check (php -l)", status: lint.status === 0 ? "pass" : "fail", detail: (lint.stdout || lint.stderr || "").trim() }];
if (lint.status !== 0) {
  writeReport({ date: new Date().toISOString(), command: "node scripts/test-php.js", status: "fail", passed: 0, failed: 1, blocked: 0, results });
  process.exit(1);
}

const temp = fs.mkdtempSync(path.join(os.tmpdir(), "dv-php-"));
const args = ["-S", `127.0.0.1:${PORT}`, "-t", path.join(ROOT, "site")];
if (!isWindows) args.unshift("-d", "sendmail_path=/bin/true");
const server = spawn("php", args, {
  cwd: ROOT,
  env: { ...process.env, DV_RATE_LIMIT_DIR: temp, DV_LEAD_RECIPIENT: "test@example.invalid", DV_SENDER: "no-reply@example.invalid" },
  stdio: "ignore",
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const post = async (body, headers = {}) => fetch(`${BASE}/contact.php`, {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json", Origin: BASE, ...headers },
  body,
});
const fields = (overrides = {}) => new URLSearchParams({ name: "Test Person", email: "test@example.invalid", message: "Synthetic enquiry for local testing.", ...overrides }).toString();

(async () => {
  try {
    let up = false;
    for (let i = 0; i < 40 && !up; i += 1) { try { await fetch(BASE, { method: "HEAD" }); up = true; } catch { await wait(150); } }
    if (!up) throw new Error("PHP built-in server did not start");

    const check = async (name, fn) => {
      try { const detail = await fn(); results.push({ name, status: "pass", detail: detail || "" }); }
      catch (error) { results.push({ name, status: "fail", detail: error.message }); }
    };
    const expectStatus = (response, expected) => {
      if (response.status !== expected) throw new Error(`expected ${expected}, got ${response.status}`);
      return `HTTP ${response.status}`;
    };

    await check("GET is rejected with 405", async () => expectStatus(await fetch(`${BASE}/contact.php`, { headers: { Accept: "application/json" } }), 405));
    await check("wrong content type is rejected with 415", async () => expectStatus(await post("x", { "Content-Type": "application/json" }), 415));
    await check("cross-origin POST is rejected with 403", async () => expectStatus(await post(fields(), { Origin: "https://evil.example" }), 403));
    await check("honeypot returns neutral success without lead_id", async () => {
      const response = await post(fields({ website: "bot" }));
      expectStatus(response, 200);
      const json = await response.json();
      if (!json.ignored || json.lead_id) throw new Error("honeypot must not issue a lead id");
      return "ignored=true, no lead_id";
    });
    await check("array injection is rejected", async () => expectStatus(await post("name[]=x&email=a%40b.co&message=hello"), 422));
    await check("invalid email is rejected", async () => expectStatus(await post(fields({ email: "not-an-email" })), 422));
    await check("header injection is rejected", async () => expectStatus(await post(fields({ email: "a@b.co\r\nBcc: victim@example.com" })), 422));
    await check("invalid service slug is rejected", async () => expectStatus(await post(fields({ service: "invented" })), 422));
    await check("oversized body is rejected", async () => expectStatus(await post(fields({ message: "x".repeat(25000) })), 413));

    if (isWindows) {
      results.push({ name: "accepted enquiry returns lead_id", status: "blocked", detail: "Windows mail() cannot be stubbed with sendmail_path; run on Linux/WSL or a configured test SMTP." });
      results.push({ name: "rate limit returns 429", status: "blocked", detail: "Depends on the accepted-enquiry path." });
    } else {
      await check("accepted enquiry returns lead_id", async () => {
        const response = await post(fields());
        expectStatus(response, 200);
        const json = await response.json();
        if (!json.ok || !/^dv_[a-f0-9]{24}$/.test(json.lead_id || "")) throw new Error("missing opaque lead id");
        return "opaque lead_id issued (transport accepted, not delivered)";
      });
      await check("rate limit returns 429 after repeated accepted posts", async () => {
        let limited = false;
        for (let i = 0; i < 6; i += 1) { const response = await post(fields()); if (response.status === 429) { limited = true; break; } }
        if (!limited) throw new Error("rate limit did not trigger");
        return "HTTP 429";
      });
    }
  } catch (error) {
    results.push({ name: "harness", status: "fail", detail: error.message });
  } finally {
    server.kill();
    fs.rmSync(temp, { recursive: true, force: true });
    const failed = results.filter((r) => r.status === "fail").length;
    const blocked = results.filter((r) => r.status === "blocked").length;
    writeReport({
      date: new Date().toISOString(),
      command: "node scripts/test-php.js",
      php: php.stdout.split("\n")[0],
      platform: process.platform,
      status: failed ? "fail" : blocked ? "partial" : "pass",
      passed: results.filter((r) => r.status === "pass").length,
      failed,
      blocked,
      note: "mail() accepted is not inbox delivery. No real email is sent.",
      results,
    });
    process.exit(failed ? 1 : 0);
  }
})();
