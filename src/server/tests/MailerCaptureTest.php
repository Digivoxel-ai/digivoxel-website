<?php
declare(strict_types=1);

/**
 * Mail transport tests. No SMTP connection is made.
 * Run: php src/server/tests/MailerCaptureTest.php
 */
require dirname(__DIR__) . '/lib/bootstrap.php';

use DigiVoxel\Leads\Config;
use DigiVoxel\Leads\ConfigException;
use DigiVoxel\Leads\Mailer;
use DigiVoxel\Leads\MailerFailure;

$passed = 0;
$failed = 0;
$check = function (string $name, callable $test) use (&$passed, &$failed): void {
    try { $test(); $passed++; echo "PASS  {$name}\n"; }
    catch (Throwable $error) { $failed++; echo "FAIL  {$name} - {$error->getMessage()}\n"; }
};
$assert = function (bool $ok, string $message): void { if (!$ok) throw new RuntimeException($message); };
$dir = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'dv-capture-' . bin2hex(random_bytes(4));
mkdir($dir, 0700, true);
$lead = [
    'name' => '<script>alert(1)</script> Asha & Rao', 'email' => 'asha@example.test', 'phone' => '+91 90000 00000',
    'company' => '<b>Acme & Co</b>', 'website' => 'https://example.test/portfolio',
    'service' => 'branding', 'message' => "Line one\nLine two - ünïcode",
    'source_page' => '/services/branding/', 'utm_source' => 'google', 'utm_medium' => 'cpc', 'utm_campaign' => 'qa',
];
$base = [
    'APP_ENV' => 'development', 'DB_DATABASE' => 'digivoxel_crm_dev',
    'MAIL_TRANSPORT' => 'capture', 'MAIL_CAPTURE_DIR' => $dir,
    'MAIL_CAPTURE_FROM' => 'capture@example.test', 'MAIL_CAPTURE_TO' => 'capture@example.test',
];
$cleanup = function () use ($dir): void {
    foreach (glob($dir . DIRECTORY_SEPARATOR . '*.eml') ?: [] as $file) { @unlink($file); }
    @rmdir($dir);
};

$check('SMTP credentials load from private configuration', function () use ($assert): void {
    $config = Config::load(['SMTP_USERNAME' => 'smtp-user', 'SMTP_PASSWORD' => 'smtp-pass']);
    $assert($config->require('SMTP_USERNAME') === 'smtp-user', 'username not loaded');
    $assert($config->require('SMTP_PASSWORD') === 'smtp-pass', 'password not loaded');
    try { Config::load(['SMTP_USERNAME' => '', 'SMTP_PASSWORD' => ''])->require('SMTP_USERNAME'); throw new RuntimeException('missing SMTP accepted'); }
    catch (ConfigException) { /* expected */ }
});

$check('capture writes a complete MIME message without SMTP', function () use ($base, $lead, $dir, $assert): void {
    $outcome = (new Mailer(Config::load($base)))->send($lead, 'DV-20261216-QA0001', '2026-12-16 10:00:00');
    $assert($outcome === 'capture', 'unexpected transport ' . $outcome);
    $files = glob($dir . DIRECTORY_SEPARATOR . '*.eml') ?: [];
    $assert(count($files) === 1, 'expected one .eml');
    $mime = file_get_contents($files[0]);
    $unfolded = preg_replace('/\r?\n[ \t]+/', ' ', $mime);
    preg_match('/^Subject:\s*(.*)$/mi', $unfolded, $subject);
    $subjectText = mb_decode_mimeheader(trim($subject[1] ?? ''));
    $assert(str_contains($subjectText, 'New DigiVoxel Website Enquiry'), 'subject missing');
    $assert(str_contains($subjectText, 'DV-20261216-QA0001'), 'reference missing from subject');
    $assert(str_contains($mime, 'DV-20261216-QA0001'), 'reference missing from MIME body');
    $assert(str_contains($mime, 'To: capture@example.test'), 'capture recipient missing');
    $assert(str_contains($unfolded, 'Reply-To:') && str_contains($unfolded, 'asha@example.test'), 'customer Reply-To missing');
    $assert(str_contains($mime, 'text/plain') && str_contains($mime, 'text/html'), 'both alternatives required');
    $assert(str_contains($mime, '&lt;script&gt;'), 'HTML customer value was not escaped');
    $assert(str_contains($mime, '&lt;b&gt;Acme'), 'company was not escaped or missing');
    $assert(str_contains($mime, 'example.test/portfolio'), 'website field was not mapped');
    $assert(!str_contains($mime, 'smtp_accepted'), 'capture leaked an SMTP claim');
});

$check('capture refuses production environment', function () use ($base, $lead, $assert): void {
    try { (new Mailer(Config::load(array_merge($base, ['APP_ENV' => 'production']))))->send($lead, 'DV-20261216-QA0002', '2026-12-16 10:00:00'); throw new RuntimeException('production capture allowed'); }
    catch (MailerFailure $e) { $assert($e->errorCode === 'capture_forbidden_environment', 'wrong code ' . $e->errorCode); }
});
$check('capture refuses a non-dev/test database', function () use ($base, $lead, $assert): void {
    try { (new Mailer(Config::load(array_merge($base, ['DB_DATABASE' => 'digivoxel_crm']))))->send($lead, 'DV-20261216-QA0003', '2026-12-16 10:00:00'); throw new RuntimeException('production DB capture allowed'); }
    catch (MailerFailure $e) { $assert($e->errorCode === 'capture_forbidden_database', 'wrong code ' . $e->errorCode); }
});
$check('capture refuses a directory inside the repository', function () use ($base, $lead, $assert): void {
    try { (new Mailer(Config::load(array_merge($base, ['MAIL_CAPTURE_DIR' => dirname(__DIR__)]))))->send($lead, 'DV-20261216-QA0004', '2026-12-16 10:00:00'); throw new RuntimeException('unsafe capture dir allowed'); }
    catch (MailerFailure $e) { $assert($e->errorCode === 'capture_directory_unsafe', 'wrong code ' . $e->errorCode); }
});
$check('header injection in the customer email is rejected', function () use ($base, $lead, $assert): void {
    $bad = array_merge($lead, ['email' => "asha@example.test\r\nBcc: victim@example.test"]);
    try { (new Mailer(Config::load($base)))->send($bad, 'DV-20261216-QA0005', '2026-12-16 10:00:00'); throw new RuntimeException('header injection accepted'); }
    catch (MailerFailure) { /* expected */ }
});

$cleanup();
echo "\n{$passed} passed, {$failed} failed\n";
exit($failed === 0 ? 0 : 1);
