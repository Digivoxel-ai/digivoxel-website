# GoDaddy production deployment runbook

**Prepared:** 17 December 2026 - not executed.

## Confirmed production facts

| Item | Value |
|---|---|
| Public document root | `/home/jqn8wb59ak8p/public_html/digivoxel.in` |
| Private application root | `/home/jqn8wb59ak8p/private/digivoxel-app` |
| Private configuration | `/home/jqn8wb59ak8p/private/digivoxel-app/config/config.local.php` |
| Database | `digivoxel_crm` (MariaDB 10.11.20) |
| Database user | `dv_app` |
| PHP | 8.3.37 |

The public website must contain only the generated `site/` files plus `contact.php`, `.htaccess`, `404.html`, `robots.txt`, `sitemap.xml` and `google791a42a05d4e92a9.html`.

## 1. Private application installation

Create this layout outside the document root:

```text
/home/jqn8wb59ak8p/private/digivoxel-app/
  lib/            (Core.php, Leads.php, Mailer.php, bootstrap.php)
  bin/            (notify-worker.php, ops.php)
  vendor/         (Composer production dependencies)
  composer.json
  composer.lock
  migrations/     (001-004 SQL files)
  config/config.local.php   (already created - never overwrite)
  logs/           (0700, outside the web root)
```

From the release workspace (adjust the SSH user/host to the real cPanel account):

```bash
rsync -av src/server/lib/ USER@HOST:/home/jqn8wb59ak8p/private/digivoxel-app/lib/
rsync -av src/server/bin/ USER@HOST:/home/jqn8wb59ak8p/private/digivoxel-app/bin/
rsync -av src/server/migrations/ USER@HOST:/home/jqn8wb59ak8p/private/digivoxel-app/migrations/
rsync -av src/server/composer.json src/server/composer.lock USER@HOST:/home/jqn8wb59ak8p/private/digivoxel-app/
rsync -av src/server/vendor/ USER@HOST:/home/jqn8wb59ak8p/private/digivoxel-app/vendor/
ssh USER@HOST 'mkdir -p /home/jqn8wb59ak8p/private/digivoxel-app/logs && chmod 700 /home/jqn8wb59ak8p/private/digivoxel-app/logs'
```

If `vendor/` was not built locally, run `composer install --no-dev --optimize-autoloader` inside the private app on the host (only if Composer is available).

**Never copy** `config.local.php`, `vendor/`, logs, migrations or `.env` into `public_html`.

## 2. Resolve the private root in production

`site/contact.php` resolves, in order: `DV_APP_ROOT/lib`, `site/lib`, then the repository's `src/server/lib` (local only).

Set the production variable in the cPanel PHP environment or the document-root `.htaccess`:

```apache
SetEnv DV_APP_ROOT /home/jqn8wb59ak8p/private/digivoxel-app
```

With PHP-FPM, also enable inheritance from the server environment if `SetEnv` is not visible to `getenv()`. Verify without printing secrets:

```bash
php -r 'require "/home/jqn8wb59ak8p/private/digivoxel-app/lib/bootstrap.php"; $c=DigiVoxel\Leads\Config::load(); echo "DB=",$c->string("DB_DATABASE")," transport=",$c->string("MAIL_TRANSPORT"),PHP_EOL;'
```

## 3. Database

Migrations 001-004 are installed and registered. Do not recreate tables or import local data.

```bash
mysqldump -h localhost -u ADMIN -p --single-transaction --routines --triggers digivoxel_crm > ~/backups/digivoxel_crm_predeploy.sql
```

Verify privileges (do not print passwords):

```bash
mysql -h localhost -u ADMIN -p -e "SHOW GRANTS FOR 'dv_app'@'localhost';"
```

`dv_app` must have only `SELECT, INSERT, UPDATE, DELETE` on `digivoxel_crm.*`.

## 4. Deploy the public build (guarded)

1. Take a rollback archive:

```bash
ssh USER@HOST 'mkdir -p ~/backups && tar czf ~/backups/digivoxel-public-$(date +%F-%H%M).tgz -C /home/jqn8wb59ak8p/public_html/digivoxel.in .'
```

2. Dry run from the release workspace:

```bash
rsync -avn --itemize-changes --exclude '.well-known/' --exclude 'google791a42a05d4e92a9.html' site/ USER@HOST:/home/jqn8wb59ak8p/public_html/digivoxel.in/
```

3. Review every line. Then apply **without** `--delete` first:

```bash
rsync -av --exclude '.well-known/' --exclude 'google791a42a05d4e92a9.html' site/ USER@HOST:/home/jqn8wb59ak8p/public_html/digivoxel.in/
```

Use `--delete` only after the dry run is reviewed and the backup exists, and always keep the exclusions above.

## 5. Notification worker

Verify the PHP binary path on the host (`which php`) rather than assuming it. Example cPanel cron:

```cron
*/2 * * * * /usr/local/bin/php /home/jqn8wb59ak8p/private/digivoxel-app/bin/notify-worker.php --limit=10 >> /home/jqn8wb59ak8p/private/digivoxel-app/logs/worker.log 2>&1
```

The worker needs SMTP credentials in private configuration. DKIM verification remains pending director approval and OTP verification; do not bypass it.

## 6. Production smoke test

1. Open `https://www.digivoxel.in/contact` (or the contact section).
2. Submit one fictional-but-clearly-marked internal test enquiry (or coordinate with Uday).
3. Expect HTTP 201, a `DV-...` reference and the confirmation card.
4. Check `leads`: exactly one row; `notification_jobs`: exactly one job.
5. Run the worker once manually; confirm SMTP acceptance and inbox receipt.
6. Confirm the Search Console HTML file still resolves.

## 7. Rollback

```bash
# Stop the worker cron first (cPanel), then:
ssh USER@HOST 'tar xzf ~/backups/digivoxel-public-YYYY-MM-DD-HHMM.tgz -C /home/jqn8wb59ak8p/public_html/digivoxel.in'
```

- Restore the DB only if the schema was changed; **never delete accepted leads**.
- Restore `config.local.php` from its private backup if changed.
- Re-enable cron only after the site is healthy.

## 8. Pre-launch blockers

- `DV_APP_ROOT` must actually be visible to PHP-FPM (`getenv`) on the host.
- SMTP credentials and worker cron must be configured and verified.
- DKIM approval/OTP remains pending.
- Analytics gates (`trackingEnabled`, `privacyApproved`, `containerReviewed`) remain false - tracking is inactive by design.
- The full browser suite has four documented baseline failures (homepage wordmark expectations and flipbook keyboard) that need a human decision.
- The final browser suite has not been re-run since the latest integration changes.
