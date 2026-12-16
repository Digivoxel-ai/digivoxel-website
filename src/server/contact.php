<?php
declare(strict_types=1);

/**
 * DigiVoxel enquiry endpoint.
 *
 * Same-origin POST only. Validates everything server-side, rate-limits by
 * hashed client IP, and hands the message to the configured mail transport.
 *
 * A successful response means the mail transport accepted the message
 * (lead_id issued). It does NOT prove inbox delivery or a qualified lead.
 *
 * Server-only values come from this file or hosting environment variables.
 * Never put credentials or customer data in the frontend configuration.
 *
 * Environment overrides (hosting control panel / server config):
 *   DV_LEAD_RECIPIENT   inbox that receives enquiries
 *   DV_SENDER           envelope/From address authorised for this domain
 *   DV_RATE_LIMIT_DIR   writable private directory for rate-limit files
 *   DV_TRUSTED_PROXIES  comma-separated proxy IPs (only if actually behind one)
 */

const DV_MAX_BODY = 20000;
const DV_RATE_LIMIT = 5;
const DV_RATE_WINDOW = 3600;
const DV_SERVICE_SLUGS = [
    'branding',
    'brand-strategy',
    'visual-identity',
    'digital-marketing',
    'performance-marketing',
    'social-media-marketing',
    'seo',
    'media-planning',
];

$dvWantsJson = str_contains(strtolower($_SERVER['HTTP_ACCEPT'] ?? ''), 'application/json');

/** Send a response and stop. Never includes stack traces or user input. */
function dvRespond(int $status, array $payload, bool $json): void
{
    http_response_code($status);
    header('Cache-Control: no-store, max-age=0');
    header('X-Content-Type-Options: nosniff');
    if ($json) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($payload, JSON_UNESCAPED_SLASHES);
        exit;
    }
    $title = $status >= 200 && $status < 300 ? 'Message received' : 'Message not sent';
    $message = $status >= 200 && $status < 300
        ? 'Thanks - your message was received. We will reply as soon as we can.'
        : 'We could not send your message right now. Please try again, or email us at anaganagadigivoxel@gmail.com.';
    if ($status === 422) {
        $message = 'Some details were missing or invalid. Please go back and check the form.';
    }
    header('Content-Type: text/html; charset=utf-8');
    echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' . $title . '</title><style>body{margin:0;background:#000;color:#fff;font:18px/1.5 Arial,sans-serif;display:grid;place-items:center;min-height:100vh}main{max-width:560px;padding:40px 24px}h1{font-size:34px;margin:0 0 16px}a{color:#fb4930}</style></head><body><main><h1>' . $title . '.</h1><p>' . $message . '</p><p><a href="/">Back to digivoxel.in</a></p></main></body></html>';
    exit;
}

/** UTF-8 length when mbstring is available, byte length otherwise. */
function dvLength(string $value): int
{
    return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen($value);
}

/** Only scalar strings accepted; arrays and objects are rejected. */
function dvField(string $key): string
{
    $value = $_POST[$key] ?? '';
    return is_string($value) ? $value : '';
}

/** Normalise UTF-8 and remove control characters that could break headers. */
function dvClean(string $value, bool $multiline = false): string
{
    $value = str_replace("\0", '', $value);
    if (!preg_match('//u', $value)) {
        dvRespond(400, ['ok' => false, 'error' => 'Invalid text encoding.'], $GLOBALS['dvWantsJson']);
    }
    $value = $multiline
        ? str_replace(["\r\n", "\r"], "\n", $value)
        : preg_replace('/[\r\n\t]+/', ' ', $value);
    return trim($value);
}

function dvClientIp(): string
{
    $remote = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    $trusted = array_filter(array_map('trim', explode(',', getenv('DV_TRUSTED_PROXIES') ?: '')));
    if ($trusted && in_array($remote, $trusted, true)) {
        $forwarded = trim(explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '')[0]);
        if (filter_var($forwarded, FILTER_VALIDATE_IP)) {
            return $forwarded;
        }
    }
    return $remote;
}

/** Returns true when the request exceeds the limit for this window. */
function dvRateLimited(string $key): bool
{
    $dir = getenv('DV_RATE_LIMIT_DIR') ?: sys_get_temp_dir();
    if (!is_dir($dir) || !is_writable($dir)) {
        return false; // documented fail-open; hosting must provide a writable private dir
    }
    $file = rtrim($dir, '/\\') . DIRECTORY_SEPARATOR . 'dv-rl-' . hash('sha256', $key) . '.json';
    $handle = @fopen($file, 'c+');
    if ($handle === false) {
        return false;
    }
    if (!flock($handle, LOCK_EX)) {
        fclose($handle);
        return false;
    }
    $raw = stream_get_contents($handle) ?: '';
    $now = time();
    $data = json_decode($raw, true);
    if (!is_array($data) || !isset($data['start'], $data['count']) || $now - (int) $data['start'] > DV_RATE_WINDOW) {
        $data = ['start' => $now, 'count' => 0];
    }
    $data['count'] = (int) $data['count'] + 1;
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, json_encode($data));
    fflush($handle);
    flock($handle, LOCK_UN);
    fclose($handle);
    @chmod($file, 0600);
    if (random_int(1, 20) === 1) {
        foreach (glob(rtrim($dir, '/\\') . DIRECTORY_SEPARATOR . 'dv-rl-*.json') ?: [] as $old) {
            if (@filemtime($old) < $now - 86400) {
                @unlink($old);
            }
        }
    }
    return $data['count'] > DV_RATE_LIMIT;
}

/**
 * Future CRM boundary, intentionally disabled.
 *
 * Adapters must be server-side, use a company secret from the environment,
 * enforce TLS and an allowlisted endpoint, and return an explicit outcome:
 *   ['status' => 'accepted']  durable acceptance, safe to acknowledge
 *   ['status' => 'retryable'] temporary failure, queue/retry
 *   ['status' => 'rejected']  permanent failure or disabled
 *
 * @return array{status: string, reason?: string}
 */
function deliverLead(array $validatedLead, string $idempotencyKey): array
{
    return ['status' => 'rejected', 'reason' => 'crm_not_configured'];
}

/* ------------------------------------------------------------------------- */

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    dvRespond(405, ['ok' => false, 'error' => 'Method not allowed.'], $dvWantsJson);
}

// Same-origin check for browser submissions. Missing Origin/Referer is allowed
// (non-browser clients and privacy-stripping browsers), but a present mismatched
// origin is rejected.
$dvCheck = $_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '';
if ($dvCheck !== '') {
    $parts = parse_url($dvCheck);
    $originHost = strtolower(($parts['host'] ?? '') . (isset($parts['port']) ? ':' . $parts['port'] : ''));
    if ($originHost === '' || !hash_equals(strtolower($_SERVER['HTTP_HOST'] ?? ''), $originHost)) {
        dvRespond(403, ['ok' => false, 'error' => 'Request origin is not allowed.'], $dvWantsJson);
    }
}

$contentType = strtolower($_SERVER['CONTENT_TYPE'] ?? '');
if (!str_starts_with($contentType, 'multipart/form-data') && !str_starts_with($contentType, 'application/x-www-form-urlencoded')) {
    dvRespond(415, ['ok' => false, 'error' => 'Unsupported content type.'], $dvWantsJson);
}
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > DV_MAX_BODY) {
    dvRespond(413, ['ok' => false, 'error' => 'Message too large.']);
}

// Honeypot: a bot-filled field. Return a neutral response, never a lead ID.
if (trim(dvField('website')) !== '') {
    dvRespond(200, ['ok' => true, 'ignored' => true], $dvWantsJson);
}

$name = dvClean(dvField('name'));
$email = dvClean(dvField('email'));
$phone = dvClean(dvField('phone'));
$link = dvClean(dvField('link'));
$service = dvClean(dvField('service'));
$message = dvClean(dvField('message'), true);

$errors = [];
if ($name === '' || dvLength($name) > 100) $errors[] = 'name';
if ($email === '' || strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'email';
if ($phone !== '') {
    $digits = preg_replace('/\D/', '', $phone);
    if (strlen($phone) > 30 || strlen($digits) < 6 || !preg_match('/^[0-9+()\-\s.]+$/', $phone)) $errors[] = 'phone';
}
if ($link !== '') {
    $valid = filter_var($link, FILTER_VALIDATE_URL);
    $scheme = $valid ? strtolower((string) parse_url($link, PHP_URL_SCHEME)) : '';
    if (!$valid || !in_array($scheme, ['http', 'https'], true) || strlen($link) > 300) $errors[] = 'link';
}
if ($service !== '' && !in_array($service, DV_SERVICE_SLUGS, true)) $errors[] = 'service';
if ($message === '' || dvLength($message) > 5000) $errors[] = 'message';

if ($errors) {
    dvRespond(422, ['ok' => false, 'error' => 'Please check the highlighted fields.', 'fields' => $errors], $dvWantsJson);
}

if (dvRateLimited(dvClientIp())) {
    header('Retry-After: ' . DV_RATE_WINDOW);
    dvRespond(429, ['ok' => false, 'error' => 'Too many messages. Please try again later, or email us directly.'], $dvWantsJson);
}

$leadId = 'dv_' . bin2hex(random_bytes(12));
$to = getenv('DV_LEAD_RECIPIENT') ?: 'anaganagadigivoxel@gmail.com';
$sender = getenv('DV_SENDER') ?: 'no-reply@digivoxel.in';

$subject = '=?UTF-8?B?' . base64_encode("New enquiry from {$name}") . '?=';
$body = "New website enquiry\n"
    . "Lead ID: {$leadId}\n"
    . 'Received: ' . gmdate('Y-m-d H:i:s') . " UTC\n\n"
    . "Name: {$name}\n"
    . "Email: {$email}\n"
    . "Phone: " . ($phone !== '' ? $phone : '-') . "\n"
    . "Link: " . ($link !== '' ? $link : '-') . "\n"
    . "Service: " . ($service !== '' ? $service : '-') . "\n\n"
    . "Message:\n{$message}\n";
$headers = implode("\r\n", [
    "From: DigiVoxel Website <{$sender}>",
    "Reply-To: {$email}",
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'X-Mailer: DigiVoxel website',
]);
$params = DIRECTORY_SEPARATOR === '\\' ? '' : "-f{$sender}";

$accepted = $params !== ''
    ? @mail($to, $subject, $body, $headers, $params)
    : @mail($to, $subject, $body, $headers);

if (!$accepted) {
    dvRespond(500, ['ok' => false, 'error' => 'We could not send your message right now. Please try again, or email us directly.'], $dvWantsJson);
}

dvRespond(200, ['ok' => true, 'lead_id' => $leadId], $dvWantsJson);
