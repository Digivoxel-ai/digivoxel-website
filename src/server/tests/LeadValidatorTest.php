<?php
declare(strict_types=1);

/**
 * Pure unit tests for enquiry validation and spam heuristics.
 * Run where PHP is available: php src/server/tests/LeadValidatorTest.php
 */
require dirname(__DIR__) . '/lib/Leads.php';

use DigiVoxel\Leads\LeadValidator;
use DigiVoxel\Leads\SpamGuard;

$passed = 0;
$failed = 0;
$check = function (string $name, callable $test) use (&$passed, &$failed): void {
    try {
        $test();
        $passed++;
        echo "PASS  {$name}\n";
    } catch (Throwable $error) {
        $failed++;
        echo "FAIL  {$name} - {$error->getMessage()}\n";
    }
};
$assert = function (bool $condition, string $message): void {
    if (!$condition) {
        throw new RuntimeException($message);
    }
};
$base = [
    'name' => 'Asha Rao', 'email' => 'asha@example.test', 'phone' => '+91 98765 43210',
    'link' => 'https://example.test', 'service' => 'branding',
    'message' => "We need a rebrand.\nLaunching in March.",
];
$validator = new LeadValidator();

$check('valid submission normalises the lead', function () use ($validator, $assert, $base): void {
    $result = $validator->validate($base);
    $assert($result['errors'] === [], 'unexpected errors: ' . implode(',', $result['errors']));
    $assert($result['lead']['email'] === 'asha@example.test', 'email changed');
    $assert(str_contains((string) $result['lead']['message'], "\n"), 'multiline message lost its newline');
});
$check('missing required fields are rejected', function () use ($validator, $assert, $base): void {
    $result = $validator->validate(array_merge($base, ['name' => '  ', 'message' => '']));
    $assert(in_array('name', $result['errors'], true) && in_array('message', $result['errors'], true), 'name/message not rejected');
});
$check('invalid email is rejected', function () use ($validator, $assert, $base): void {
    $result = $validator->validate(array_merge($base, ['email' => 'not-an-email']));
    $assert(in_array('email', $result['errors'], true), 'invalid email accepted');
});
$check('header-injection characters are collapsed in single-line fields', function () use ($validator, $base): void {
    $result = $validator->validate(array_merge($base, ['name' => "Asha\r\nBcc: victim@example.test"]));
    if (str_contains((string) $result['lead']['name'], "\r") || str_contains((string) $result['lead']['name'], "\n")) {
        throw new RuntimeException('newline survived in name');
    }
});
$check('invalid service slug is rejected', function () use ($validator, $assert, $base): void {
    $result = $validator->validate(array_merge($base, ['service' => 'not-a-service']));
    $assert(in_array('service', $result['errors'], true), 'unknown service accepted');
});
$check('oversized message is rejected', function () use ($validator, $assert, $base): void {
    $result = $validator->validate(array_merge($base, ['message' => str_repeat('a', 5001)]));
    $assert(in_array('message', $result['errors'], true), 'oversized message accepted');
});
$check('array input is rejected', function () use ($validator, $assert, $base): void {
    $result = $validator->validate(array_merge($base, ['name' => ['x']]));
    $assert(in_array('name', $result['errors'], true), 'array name accepted');
});
$check('invalid phone and URL are rejected', function () use ($validator, $assert, $base): void {
    $result = $validator->validate(array_merge($base, ['phone' => 'abc', 'link' => 'javascript:alert(1)']));
    $assert(in_array('phone', $result['errors'], true) && in_array('link', $result['errors'], true), 'invalid phone/link accepted');
});
$check('honeypot and link-spam heuristics', function () use ($assert, $base): void {
    $guard = new SpamGuard();
    $assert($guard->isHoneypotFilled(['website' => 'bot']), 'honeypot not detected');
    $assert(!$guard->isHoneypotFilled(['website' => '']), 'empty honeypot flagged');
    $assert(!$guard->looksAutomated(['message' => 'One link https://example.test']), 'normal message flagged');
    $assert($guard->looksAutomated(['message' => 'https://a https://b https://c https://d https://e']), 'link spam not flagged');
});

echo "\n{$passed} passed, {$failed} failed\n";
exit($failed === 0 ? 0 : 1);
