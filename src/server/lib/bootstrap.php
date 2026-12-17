<?php
declare(strict_types=1);

/**
 * Private application bootstrap. This directory must live outside the public
 * document root in production (see docs/LEAD_MANAGEMENT_DEPLOYMENT.md).
 */
require_once __DIR__ . '/Core.php';
require_once __DIR__ . '/Leads.php';
require_once __DIR__ . '/Mailer.php';

$composerAutoload = dirname(__DIR__) . '/vendor/autoload.php';
if (is_file($composerAutoload)) {
    require_once $composerAutoload;
}

ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);
