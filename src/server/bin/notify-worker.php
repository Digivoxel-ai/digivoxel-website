<?php
declare(strict_types=1);

/**
 * Email notification worker. Run from cPanel cron every 1-5 minutes:
 *   /usr/local/bin/php /home/USER/digivoxel-app/bin/notify-worker.php --limit=20
 *
 * The SMTP request is never performed inside a database transaction.
 */
use DigiVoxel\Leads\Config;
use DigiVoxel\Leads\ConfigException;
use DigiVoxel\Leads\Database;
use DigiVoxel\Leads\Logger;
use DigiVoxel\Leads\Mailer;
use DigiVoxel\Leads\MailerFailure;

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require dirname(__DIR__) . '/lib/bootstrap.php';

$options = getopt('', ['limit::', 'help']);
if (isset($options['help'])) {
    fwrite(STDOUT, "Usage: php notify-worker.php [--limit=20]\n");
    exit(0);
}

try {
    $config = Config::load();
} catch (ConfigException) {
    fwrite(STDERR, "Worker configuration is incomplete.\n");
    exit(3);
}
$logger = Logger::create($config, 'worker_' . bin2hex(random_bytes(6)));

// Environment-specific lock: development, staging and production workers on
// one machine must not block each other.
$lockName = 'digivoxel-notify-' . preg_replace('/[^a-z0-9]+/', '-', strtolower($config->string('APP_ENV') . '-' . $config->string('DB_DATABASE'))) . '.lock';
$lockFile = rtrim(sys_get_temp_dir(), '/\\') . DIRECTORY_SEPARATOR . $lockName;
$lock = fopen($lockFile, 'c');
if ($lock === false || !flock($lock, LOCK_EX | LOCK_NB)) {
    fwrite(STDOUT, "Another worker holds the lock.\n");
    exit(0);
}

if (!class_exists(\PHPMailer\PHPMailer\PHPMailer::class)) {
    $logger->error('worker_blocked', 'mailer_dependency_missing');
    fwrite(STDERR, "PHPMailer is not installed (run composer install in the private app).\n");
    exit(2);
}
try {
    (new Mailer($config))->validateTransport();
} catch (MailerFailure $failure) {
    $logger->error('worker_blocked', $failure->errorCode);
    fwrite(STDERR, "Mail transport configuration is incomplete; jobs were left pending.\n");
    exit(3);
}

$limit = max(1, min(100, isset($options['limit']) ? (int) $options['limit'] : $config->int('NOTIFICATION_BATCH_SIZE', 10)));
$lease = max(60, $config->int('NOTIFICATION_LEASE_SECONDS', 600));
$token = bin2hex(random_bytes(16));
$summary = ['claimed' => 0, 'sent' => 0, 'captured' => 0, 'retry' => 0, 'failed' => 0, 'lost' => 0];

try {
    $db = Database::connect($config);
    $db->beginTransaction();
    // Exhausted abandoned jobs are failed once instead of being reclaimed forever.
    $recover = $db->prepare(
        "UPDATE notification_jobs
         SET status = 'failed', last_error_code = COALESCE(last_error_code, 'lease_expired'),
             lease_token = NULL, lease_expires_at = NULL
         WHERE status = 'processing' AND lease_expires_at < UTC_TIMESTAMP() AND attempts >= max_attempts"
    );
    $recover->execute();
    $summary['failed'] += $recover->rowCount();
    $select = $db->prepare(
        "SELECT id FROM notification_jobs
         WHERE ((status IN ('pending','retry') AND next_retry_at <= UTC_TIMESTAMP())
            OR (status = 'processing' AND lease_expires_at < UTC_TIMESTAMP()))
           AND attempts < max_attempts
         ORDER BY id ASC LIMIT {$limit} FOR UPDATE"
    );
    $select->execute();
    $ids = array_map('intval', $select->fetchAll(PDO::FETCH_COLUMN));
    if ($ids) {
        $in = implode(',', $ids);
        $db->prepare(
            "UPDATE notification_jobs
             SET status = 'processing', lease_token = " . $db->quote($token) . ",
                 lease_expires_at = DATE_ADD(UTC_TIMESTAMP(), INTERVAL {$lease} SECOND),
                 attempts = attempts + 1, last_attempt_at = UTC_TIMESTAMP()
             WHERE id IN ({$in})"
        )->execute();
        $summary['claimed'] = count($ids);
    }
    $db->commit();
} catch (Throwable $error) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    $logger->error('worker_failed', 'claim_failed');
    fwrite(STDERR, "Worker could not claim jobs.\n");
    exit(4);
}

if (!$summary['claimed']) {
    fwrite(STDOUT, json_encode($summary) . "\n");
    exit(0);
}

$rows = $db->prepare(
    "SELECT j.id, j.attempts, j.max_attempts, l.reference, l.created_at, l.name, l.email, l.phone,
            l.company, l.website, l.service, l.message, l.source_page, l.utm_source, l.utm_medium, l.utm_campaign
     FROM notification_jobs j JOIN leads l ON l.id = j.lead_id
     WHERE j.lease_token = :token AND j.status = 'processing'"
);
$rows->execute([':token' => $token]);
$mailer = new Mailer($config);

foreach ($rows->fetchAll() as $row) {
    $lead = [
        'name' => $row['name'], 'email' => $row['email'], 'phone' => $row['phone'],
        'company' => $row['company'], 'website' => $row['website'],
        'service' => $row['service'], 'message' => $row['message'],
        'source_page' => $row['source_page'], 'utm_source' => $row['utm_source'],
        'utm_medium' => $row['utm_medium'], 'utm_campaign' => $row['utm_campaign'],
    ];
    try {
        $transport = $mailer->send($lead, (string) $row['reference'], (string) $row['created_at']);
        if ($transport === 'capture') {
            // Local capture: never records SMTP acceptance.
            $done = $db->prepare(
                "UPDATE notification_jobs SET status = 'sent', last_error_code = 'captured_local',
                    smtp_accepted_at = NULL, lease_token = NULL, lease_expires_at = NULL
                 WHERE id = :id AND lease_token = :token"
            );
        } else {
            $done = $db->prepare(
                "UPDATE notification_jobs SET status = 'sent', smtp_accepted_at = UTC_TIMESTAMP(),
                    last_error_code = NULL, lease_token = NULL, lease_expires_at = NULL
                 WHERE id = :id AND lease_token = :token"
            );
        }
        $done->execute([':id' => $row['id'], ':token' => $token]);
        if ($done->rowCount() !== 1) {
            $summary['lost']++;
            $logger->error('notification_lease_lost', 'lease_lost', ['reference' => $row['reference']]);
            continue;
        }
        if ($transport === 'capture') {
            $summary['captured']++;
            $logger->info('notification_captured', ['reference' => $row['reference']]);
        } else {
            $summary['sent']++;
            $logger->info('notification_sent', ['reference' => $row['reference']]);
        }
    } catch (MailerFailure $failure) {
        $attempts = (int) $row['attempts'];
        $max = max(1, (int) $row['max_attempts']);
        $permanent = !$failure->retryable || $attempts >= $max;
        if ($permanent) {
            $update = $db->prepare(
                "UPDATE notification_jobs SET status = 'failed', last_error_code = :code,
                    lease_token = NULL, lease_expires_at = NULL
                 WHERE id = :id AND lease_token = :token"
            );
        } else {
            $delay = min(3600, 60 * (2 ** max(0, $attempts - 1))) + random_int(0, 30);
            $update = $db->prepare(
                "UPDATE notification_jobs SET status = 'retry', last_error_code = :code,
                    next_retry_at = DATE_ADD(UTC_TIMESTAMP(), INTERVAL {$delay} SECOND),
                    lease_token = NULL, lease_expires_at = NULL
                 WHERE id = :id AND lease_token = :token"
            );
        }
        $update->execute([':code' => $failure->errorCode, ':id' => $row['id'], ':token' => $token]);
        if ($update->rowCount() !== 1) {
            $summary['lost']++;
            $logger->error('notification_lease_lost', 'lease_lost', ['reference' => $row['reference']]);
            continue;
        }
        $summary[$permanent ? 'failed' : 'retry']++;
        $logger->error('notification_failed', $failure->errorCode, ['reference' => $row['reference'], 'attempt' => $attempts, 'permanent' => $permanent]);
    }
}

fwrite(STDOUT, json_encode($summary) . "\n");
