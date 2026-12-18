<?php
declare(strict_types=1);

/**
 * DigiVoxel enquiry endpoint.
 *
 * Same-origin POST only. The lead and its initial email notification job are
 * written in one MySQL transaction; SMTP runs later in the CLI worker. A
 * success response means the enquiry was persisted, not that email was sent.
 *
 * Private settings come from the server environment or config.local.php.
 * Never put credentials or customer data in frontend configuration.
 */

use DigiVoxel\Leads\Config;
use DigiVoxel\Leads\ConfigException;
use DigiVoxel\Leads\Database;
use DigiVoxel\Leads\LeadRepository;
use DigiVoxel\Leads\LeadValidator;
use DigiVoxel\Leads\Logger;
use DigiVoxel\Leads\RateLimiter;
use DigiVoxel\Leads\SpamGuard;

$candidates = [];
$configuredRoot = getenv('DV_APP_ROOT');
if (is_string($configuredRoot) && $configuredRoot !== '') {
    $candidates[] = rtrim($configuredRoot, '/\\') . '/lib';
}
$candidates[] = __DIR__ . '/lib';
$candidates[] = dirname(__DIR__) . '/src/server/lib'; // local dev: site/ -> project/src/server/lib
$lib = null;
foreach ($candidates as $candidate) {
    if (is_file($candidate . '/bootstrap.php')) {
        $lib = $candidate;
        break;
    }
}
if ($lib === null) {
    error_log('DigiVoxel: private backend bootstrap not found (check DV_APP_ROOT).');
    http_response_code(503);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, max-age=0');
    header('X-Content-Type-Options: nosniff');
    echo json_encode(['success' => false, 'code' => 'SERVICE_UNAVAILABLE', 'message' => 'The enquiry service is temporarily unavailable. Please email us directly.']);
    exit;
}
require $lib . '/bootstrap.php';

const DV_MAX_BODY = 20000;

$dvWantsJson = str_contains(strtolower($_SERVER['HTTP_ACCEPT'] ?? ''), 'application/json');

/** Send a response and stop. Never includes stack traces or user input. */
function dvRespond(int $status, array $payload, bool $json, string $fallbackMessage = ''): never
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
        ? ($fallbackMessage !== '' ? $fallbackMessage : 'Thanks - your message was received. We will reply as soon as we can.')
        : 'We could not send your message right now. Please try again, or email us at anaganagadigivoxel@gmail.com.';
    if ($status === 422) {
        $message = 'Some details were missing or invalid. Please go back and check the form.';
    }
    header('Content-Type: text/html; charset=utf-8');
    echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' . $title . '</title><style>body{margin:0;background:#000;color:#fff;font:18px/1.5 Arial,sans-serif;display:grid;place-items:center;min-height:100vh}main{max-width:560px;padding:40px 24px}h1{font-size:34px;margin:0 0 16px}a{color:#fb4930}</style></head><body><main><h1>' . $title . '.</h1><p>' . htmlspecialchars($message, ENT_QUOTES, 'UTF-8') . '</p><p><a href="/">Back to digivoxel.in</a></p></main></body></html>';
    exit;
}

/** Only scalar strings accepted; arrays and objects are rejected. */
function dvField(string $key): string
{
    $value = $_POST[$key] ?? '';
    return is_string($value) ? $value : '';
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

/** Allowlisted, length-bounded attribution. No raw query string is stored. */
function dvAttribution(): array
{
    $out = ['source_page' => null, 'landing_page' => null, 'referrer' => null];
    $raw = $_SERVER['HTTP_REFERER'] ?? '';
    if ($raw === '' || !filter_var($raw, FILTER_VALIDATE_URL)) {
        return $out;
    }
    $parts = parse_url($raw);
    $scheme = strtolower((string) ($parts['scheme'] ?? ''));
    if (!in_array($scheme, ['http', 'https'], true)) {
        return $out;
    }
    $base = $scheme . '://' . ($parts['host'] ?? '') . ($parts['path'] ?? '/');
    $out['source_page'] = mb_substr((string) ($parts['path'] ?? '/'), 0, 500);
    $out['landing_page'] = mb_substr($base, 0, 500);
    $out['referrer'] = mb_substr($base, 0, 500);
    parse_str($parts['query'] ?? '', $query);
    foreach (['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as $name) {
        if (isset($query[$name]) && is_string($query[$name])) {
            $clean = (string) preg_replace('/[^\pL\pN._~ -]/u', '', $query[$name]);
            $out[$name] = mb_substr($clean, 0, 100);
        }
    }
    return $out;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    dvRespond(405, ['success' => false, 'code' => 'METHOD_NOT_ALLOWED', 'message' => 'Method not allowed.'], $dvWantsJson);
}

$dvCheck = $_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '';
if ($dvCheck !== '') {
    $parts = parse_url($dvCheck);
    $originHost = strtolower(($parts['host'] ?? '') . (isset($parts['port']) ? ':' . $parts['port'] : ''));
    if ($originHost === '' || !hash_equals(strtolower($_SERVER['HTTP_HOST'] ?? ''), $originHost)) {
        dvRespond(403, ['success' => false, 'code' => 'FORBIDDEN', 'message' => 'Request origin is not allowed.'], $dvWantsJson);
    }
}

$contentType = strtolower($_SERVER['CONTENT_TYPE'] ?? '');
if (!str_starts_with($contentType, 'multipart/form-data') && !str_starts_with($contentType, 'application/x-www-form-urlencoded')) {
    dvRespond(415, ['success' => false, 'code' => 'UNSUPPORTED_MEDIA_TYPE', 'message' => 'Unsupported content type.'], $dvWantsJson);
}
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > DV_MAX_BODY) {
    dvRespond(413, ['success' => false, 'code' => 'PAYLOAD_TOO_LARGE', 'message' => 'Message too large.'], $dvWantsJson);
}

$correlationId = 'req_' . bin2hex(random_bytes(8));
$config = null;
$logger = null;
try {
    $config = Config::load();
    $logger = Logger::create($config, $correlationId);
    $db = Database::connect($config);
} catch (ConfigException $error) {
    if ($logger) {
        $logger->error('contact_unavailable', 'config_missing');
    }
    dvRespond(503, ['success' => false, 'code' => 'SERVICE_UNAVAILABLE', 'message' => 'The enquiry service is temporarily unavailable. Please email us directly.'], $dvWantsJson);
} catch (Throwable $error) {
    if ($logger) {
        $logger->error('contact_unavailable', 'database_unavailable');
    }
    dvRespond(503, ['success' => false, 'code' => 'SERVICE_UNAVAILABLE', 'message' => 'The enquiry service is temporarily unavailable. Please email us directly.'], $dvWantsJson);
}

$spam = new SpamGuard();
if ($spam->isHoneypotFilled($_POST)) {
    // Neutral rejection: never claim persistence and never reveal the rule.
    dvRespond(200, ['success' => false, 'ignored' => true, 'code' => 'NOT_ACCEPTED', 'message' => 'This submission could not be accepted.'], $dvWantsJson);
}

$validated = (new LeadValidator())->validate($_POST);
if ($validated['errors']) {
    dvRespond(422, ['success' => false, 'code' => 'VALIDATION_ERROR', 'message' => 'Please check the required fields.', 'fields' => $validated['errors']], $dvWantsJson);
}
$lead = $validated['lead'];
if ($spam->looksAutomated($lead)) {
    dvRespond(200, ['success' => false, 'ignored' => true, 'code' => 'NOT_ACCEPTED', 'message' => 'This submission could not be accepted.'], $dvWantsJson);
}

try {
    $attribution = dvAttribution();
    $lead = array_merge($lead, $attribution);
    // A stable client key is reused across retries; it is bound to every
    // customer field so it can never merge unrelated enquiries.
    $clientKey = $_POST['idempotency_key'] ?? '';
    $payload = implode('|', [
        strtolower((string) $lead['email']), (string) $lead['name'], (string) $lead['phone'],
        (string) $lead['website'], (string) $lead['service'], (string) $lead['message'],
    ]);
    $idempotencyKey = is_string($clientKey) && preg_match('/^[a-f0-9]{32,64}$/i', $clientKey)
        ? hash('sha256', 'client|' . $clientKey . '|' . $payload)
        : hash('sha256', 'bucket|' . $payload . '|' . intdiv(time(), 900));

    $repository = new LeadRepository($db, $config);
    // Replays of an accepted enquiry return the original reference without
    // consuming rate limit or creating a second lead/job.
    $existing = $repository->findByIdempotency($idempotencyKey);
    if ($existing !== null) {
        dvRespond(200, [
            'success' => true, 'lead_reference' => $existing,
            'message' => 'Your enquiry has been received.', 'notification_status' => 'queued', 'duplicate' => true,
        ], $dvWantsJson);
    }

    $limiter = new RateLimiter($db, $config);
    $limit = $limiter->hit($limiter->clientKey(dvClientIp()));
    if ($limit['limited']) {
        header('Retry-After: ' . $limit['retry_after']);
        dvRespond(429, ['success' => false, 'code' => 'RATE_LIMITED', 'message' => 'Too many messages. Please try again later, or email us directly.'], $dvWantsJson);
    }

    $result = $repository->create($lead, $idempotencyKey, $attribution);
    $logger->info($result['duplicate'] ? 'enquiry_duplicate' : 'enquiry_persisted', ['reference' => $result['reference'], 'queue' => 'email']);
    $status = $result['duplicate'] ? 200 : 201;
    $message = 'Your enquiry has been received.';
    dvRespond($status, [
        'success' => true,
        'lead_reference' => $result['reference'],
        'message' => $message,
        'notification_status' => 'queued',
        'duplicate' => $result['duplicate'],
    ], $dvWantsJson, 'Thank you for reaching out. Your enquiry has been received. Our team will get in touch with you shortly. Reference: ' . $result['reference'] . '.');
} catch (Throwable $error) {
    $logger->error('enquiry_failed', 'persistence_unavailable');
    dvRespond(503, ['success' => false, 'code' => 'SERVICE_UNAVAILABLE', 'message' => 'We could not save your message right now. Please try again, or email us directly.'], $dvWantsJson);
}
