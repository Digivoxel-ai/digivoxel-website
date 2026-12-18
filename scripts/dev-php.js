// PHP-capable local preview. Resolves the private backend automatically and
// preserves whatever DB_* environment your terminal already provides.
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const root = path.join(__dirname, "..");
const appRoot = path.join(root, "src", "server");
if (!fs.existsSync(path.join(appRoot, "lib", "bootstrap.php"))) {
  console.error("Private backend not found at src/server/lib/bootstrap.php");
  process.exit(1);
}
const port = process.env.PORT || "3000";
const php = process.env.PHP_BINARY || "php";
const fileEnv = {};
const envFile = path.join(appRoot, ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (!match || line.trim().startsWith("#")) continue;
    let value = match[2];
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    fileEnv[match[1]] = value;
  }
}
const env = { ...fileEnv, ...process.env, DV_APP_ROOT: process.env.DV_APP_ROOT || appRoot };
console.log(`PHP preview http://127.0.0.1:${port} (DV_APP_ROOT resolved to the private backend)`);
console.log("Database settings come from your terminal environment; missing settings fail closed with a JSON 503.");
const child = spawn(php, ["-S", `127.0.0.1:${port}`, "-t", path.join(root, "site")], { stdio: "inherit", env });
child.on("exit", (code) => process.exit(code ?? 0));
