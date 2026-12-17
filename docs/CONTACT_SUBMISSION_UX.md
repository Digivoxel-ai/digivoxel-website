# Contact submission UX and API contract

**Date:** 16 December 2026
**Scope:** the existing contact form and `/contact.php` only. No public page outside `#contact` was changed.

## 1. Diagnosis of the reported live issue

The reported response - HTTP 200 plus "Please fill in name, email and message." - **does not exist anywhere in this repository's source or generated build** (searched the whole tree). The current endpoint has never returned that string. Therefore the behaviour is coming from a stale deployed script or stale frontend bundle on the live host, not from this codebase; without production file access I cannot prove which deployed version is running.

Multiple `contact.php` requests are consistent with a legacy handler that retries or a duplicated submit listener in that deployed bundle. The current frontend has exactly one submit listener, calls `preventDefault`, disables the button before `fetch`, and was verified in Chrome with an intercepted endpoint to produce **exactly one request** per submit (and exactly one under a rapid double click). Field names `name/email/phone/link/service/message` are shared by the form and the PHP validator, and `FormData` multipart encoding is accepted by the endpoint.

Action required on deployment: replace the deployed `contact.php` and `main.js` with this build, then re-test against the real database.

## 2. Implemented submission states

| State | Behaviour |
|---|---|
| A - Default | Existing fields, labels, layout and CONTACT NOW button untouched |
| B - Validation | Existing inline field errors, `aria-invalid`, focus on the first invalid field, no request sent, no alerts |
| C - Submitting | Button label becomes `Submitting...`, a small spinner appears, button is disabled with `aria-busy="true"`, width is pinned to its original size, all values remain, the rest of the site stays interactive |
| D - Success | Only after a `success:true` response with a server reference; the form area is replaced by the inline confirmation |
| E - Failure | Confirmed failure: `We couldn’t submit your enquiry. Please try again. Your entered details have been preserved.` Uncertain network/timeout outcome: `We couldn’t confirm your submission. Please try again.` - fields and the idempotency key are preserved for a safe retry |

Success confirmation content: `Enquiry received`, `Great things start with a conversation.`, the supporting sentence, a small muted `Reference: DV-...` line with a subtle inline Copy button, `Submit another enquiry`, and the company email/telephone links. It is focused on reveal for screen readers, uses `block: nearest` scrolling only when off-screen, and transitions opacity/translation unless reduced motion is requested.

## 3. API contract (`POST /contact.php`)

```json
{ "success": true, "lead_reference": "DV-20261216-A1B2C3", "message": "Your enquiry has been received.", "notification_status": "queued" }
```

- `201` new enquiry persisted; `200` idempotent replay with the same reference.
- `422`: `{ "success": false, "code": "VALIDATION_ERROR", "message": "Please check the required fields.", "fields": ["email"] }`
- `429 RATE_LIMITED`, `403 FORBIDDEN`, `405 METHOD_NOT_ALLOWED`, `413 PAYLOAD_TOO_LARGE`, `415 UNSUPPORTED_MEDIA_TYPE`, `503 SERVICE_UNAVAILABLE`.
- No PHP errors, SQL text, credentials, stack traces or customer records are returned.
- `notification_status: queued` means the job is stored - never that email was delivered.

## 4. Backend persistence and queue

The lead and its initial email job are written in one MySQL transaction. Success is returned only after commit. A duplicate idempotency key returns the original reference without a second lead or job. The CLI worker sends authenticated SMTP with TLS verification, outside the transaction, with leases and retry/backoff; failed email never removes the lead.

The accepted reference `DV-20261216-614F61` was verified in `digivoxel_crm_dev`: one lead row (id 1) and exactly one initial `email` notification job, `pending`. The later fictional QA submission `DV-20261216-8E8DB0` also produced one lead and one pending job; repeating it returned the same reference with `duplicate:true`, and two concurrent identical requests returned one `201` and one `200` for one stored lead.

## 4a. Confirmed backend edge cases and fixes

| Concern | Confirmed? | Resolution |
|---|---|---|
| `Config` did not load `SMTP_USERNAME` / `SMTP_PASSWORD` | Yes | Both are now read from the private environment/config; values are never logged. The local server has no SMTP credentials, so mail remains untestable here. |
| Spam/honeypot responses returned `success:true` | Yes | Neutral `200 {success:false, ignored:true, code:"NOT_ACCEPTED"}`; the frontend shows no reference or persistence confirmation and fires no conversion. |
| Rate limit ran before idempotency | Yes | The idempotency key is resolved first; an existing lead replays with `200` without consuming rate limit or creating a job. |
| Idempotency payload omitted fields | Yes | It now binds name, email, phone, website, service and message. Changing the phone number produced a new reference; an unchanged retry returned the original. |
| Frontend key reuse on uncertain retries | Verified | The key is kept on failure and across a reload when the restored fields match (`sessionStorage`), and regenerated after success or "Submit another". |
| Duplicate conversion events | Mitigated | `leadAccepted` runs only on confirmed success and is deduplicated by reference within the session and across reloads via `sessionStorage`. |

The frontend now sends a stable per-enquiry `idempotency_key`; the server binds it to the payload hash so it can only deduplicate the same enquiry. A new key is generated after `Submit another enquiry`.

## 5. Verification (Chrome, intercepted endpoint)

| Scenario | Result |
|---|---|
| Valid submit | 1 request; success confirmation visible (opacity 1), form hidden, reference `DV-20261216-A1B2C3` |
| Submitting state | button disabled, `aria-busy=true`, spinner visible, label `Submitting...`, width preserved |
| Double click | 1 request |
| Invalid email | 0 requests, inline error, `aria-invalid=true`, first invalid field focused |
| Server failure | exact failure message, name/message/idempotency key preserved, confirmation hidden |
| Retry key | unchanged after failure; new key after Submit another |
| Copy control | clipboard unavailable in headless → selected the reference and showed `Select and copy` |
| Confirmation links | `mailto:anaganagadigivoxel@gmail.com`, `tel:+918919623252` |

Screenshots: `docs/screenshots/contact-state-default-390.png`, `contact-state-submitting-390.png`, `contact-state-success-390.png`, `contact-state-failure-390.png`, `contact-state-validation-1440.png`.

## 6. Data access for authorised staff

GoDaddy → cPanel → phpMyAdmin → `digivoxel_crm` → `leads` → Browse. Use a read-only account where possible. Useful read-only queries:

```sql
-- Recent enquiries
SELECT reference, name, email, service, status, created_at
FROM leads ORDER BY id DESC LIMIT 50;

-- One enquiry
SELECT * FROM leads WHERE reference = 'DV-YYYYMMDD-XXXXXX';

-- Notification status
SELECT l.reference, j.channel, j.status, j.attempts, j.last_error_code,
       j.next_retry_at, j.smtp_accepted_at
FROM notification_jobs j JOIN leads l ON l.id = j.lead_id
ORDER BY j.id DESC LIMIT 50;

-- Pending / retrying
SELECT j.id, l.reference, j.status, j.attempts, j.next_retry_at
FROM notification_jobs j JOIN leads l ON l.id = j.lead_id
WHERE j.status IN ('pending','retry','processing') ORDER BY j.next_retry_at;

-- Permanently failed
SELECT j.id, l.reference, j.attempts, j.last_error_code
FROM notification_jobs j JOIN leads l ON l.id = j.lead_id
WHERE j.status = 'failed' ORDER BY j.id DESC;
```

Never share cPanel credentials. No database records are exposed through a public endpoint; the admin dashboard remains deferred.

## 7. Security summary

Server-side validation and allowlists, PDO prepared statements, contextual email escaping, fixed From/To with customer Reply-To, same-origin check, payload limits, HMAC rate limiting without retained raw IPs, honeypot/spam heuristics, idempotency, no-store responses, generic errors, TLS verification, private config outside the public root and logs without customer content or credentials.

## 8. Changed files

`src/components/contact.js` · `src/client/main.js` · `src/styles/style.css` · `src/server/contact.php` · `docs/CONTACT_SUBMISSION_UX.md` · `docs/LEAD_MANAGEMENT_DEPLOYMENT.md` · `docs/CHANGELOG.md` · `docs/QA_REPORT.md`

## 9. Executed checks

- `npm test`: 33/33 offline integration + 8/8 build tests.
- `npm run audit`: PASS - 19 pages, 588 internal links, 405 local assets, 0 errors.
- Contact UX probe: all scenarios above passed (one request per submit/double-click, 0 for invalid email, fields and key preserved on failure, reference shown only on success).
- `php -l`: 84 PHP files, 0 syntax errors.
- `php src/server/tests/LeadValidatorTest.php`: 9 passed, 0 failed.
- Local MySQL (`digivoxel_crm_dev`): reference `DV-20261216-614F61` verified with exactly one initial job; fictional `DV-20261216-8E8DB0` persisted with one pending job; identical replay returned `200` with the same reference; changed phone produced a new lead; two concurrent identical requests produced one `201` + one `200` and one stored lead; honeypot returned no reference; invalid email returned `422 VALIDATION_ERROR`; an XSS payload was stored as text and never echoed; rate limiter returned `false×5` then `true` on the sixth hit.
- Worker preflight with no local SMTP configuration: exit 3 and jobs left pending (no attempts consumed).
- `node scripts/browser-test.js`: **63/63 Chrome checks passed** on the final build.
- **BLOCKED:** real SMTP success/failure (no local SMTP credentials - the server process has none), transaction fault injection, and production deployment verification.

## 10. Remaining setup

Deploy the regenerated site and the private PHP application, set `DV_APP_ROOT`, run migrations, configure DB/SMTP credentials, start the cron worker, complete DKIM, and repeat the end-to-end test on staging. Admin dashboard and CRM remain deferred.
