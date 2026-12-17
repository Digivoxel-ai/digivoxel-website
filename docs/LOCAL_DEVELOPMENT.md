# Local development

## Static preview (frontend only)
`npm run dev` serves `site/` as static files. It never executes PHP: requests for `.php` files return HTTP 503 with an explanatory message, so PHP source can no longer leak.

## PHP-capable preview (contact form, database)
Use a loopback-bound PHP server with the private app path and your own private DB/SMTP environment:

```powershell
cd C:\Users\Mengarthi Udaycharan\Downloads\digivoxel-website\digivoxel-release
$env:DV_APP_ROOT = "C:\Users\Mengarthi Udaycharan\Downloads\digivoxel-website\digivoxel-release\src\server"
# DB_* / SMTP_* values come from your private terminal configuration - never commit them
php -S 127.0.0.1:3000 -t site
```

- Bind to 127.0.0.1 only; never expose the development server publicly.
- Use the development database and fictional data.
- Do not send real email locally; use the capture transport or leave SMTP unconfigured.
- The Node server must not be used for `contact.php`.
