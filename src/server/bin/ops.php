<?php
declare(strict_types=1);

/**
 * Operations CLI:
 *   php ops.php health
 *   php ops.php retention [--apply]
 *   php ops.php requeue --reference=DV-YYYYMMDD-XXXXXX
 */
use DigiVoxel\Leads\Config;
use DigiVoxel\Leads\ConfigException;
use DigiVoxel\Leads\Database;
use DigiVoxel\Leads\Logger;

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require dirname(__DIR__) . '/lib/bootstrap.php';

$command = $argv[1] ?? '';
$options = getopt('', ['apply', 'reference:']);
try {
    $config = Config::load();
    $db = Database::connect($config);
} catch (ConfigException) {
    fwrite(STDERR, "Configuration is incomplete.\n");
    exit(3);
} catch (Throwable) {
    fwrite(STDERR, "Database connection failed.\n");
    exit(4);
}

if ($command === 'health') {
    $counts = $db->query("SELECT status, COUNT(*) AS total FROM notification_jobs GROUP BY status ORDER BY status")->fetchAll();
    $oldest = $db->query("SELECT MIN(next_retry_at) FROM notification_jobs WHERE status IN ('pending','retry')")->fetchColumn();
    $lastSent = $db->query("SELECT MAX(smtp_accepted_at) FROM notification_jobs")->fetchColumn();
    $leads = $db->query("SELECT COUNT(*) FROM leads")->fetchColumn();
    $oldestAge = $oldest
        ? (int) $db->query("SELECT TIMESTAMPDIFF(SECOND, " . $db->quote((string) $oldest) . ", UTC_TIMESTAMP())")->fetchColumn()
        : null;
    fwrite(STDOUT, json_encode([
        'jobs' => $counts,
        'oldest_pending_age_seconds' => $oldestAge,
        'last_smtp_acceptance' => $lastSent ?: null,
        'lead_count' => (int) $leads,
    ], JSON_PRETTY_PRINT) . "\n");
    exit(0);
}

if ($command === 'retention') {
    $days = max(30, $config->int('LEAD_RETENTION_DAYS', 365));
    $count = (int) $db->query(
        "SELECT COUNT(*) FROM leads WHERE created_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL {$days} DAY)"
    )->fetchColumn();
    if (!isset($options['apply'])) {
        fwrite(STDOUT, "Dry run: {$count} leads older than {$days} days would be deleted. Re-run with --apply after management approval.\n");
        exit(0);
    }
    $logger = Logger::create($config, 'retention_' . bin2hex(random_bytes(6)));
    $deleted = 0;
    do {
        $stmt = $db->prepare(
            "DELETE FROM leads WHERE created_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL {$days} DAY) ORDER BY id LIMIT 200"
        );
        $stmt->execute();
        $batch = $stmt->rowCount();
        $deleted += $batch;
    } while ($batch === 200);
    $logger->info('retention_applied', ['deleted' => $deleted, 'days' => $days]);
    fwrite(STDOUT, "Deleted {$deleted} leads older than {$days} days.\n");
    exit(0);
}

if ($command === 'requeue') {
    $reference = (string) ($options['reference'] ?? '');
    if (!preg_match('/^DV-\d{8}-[A-F0-9]{6}$/', $reference)) {
        fwrite(STDERR, "Usage: php ops.php requeue --reference=DV-YYYYMMDD-XXXXXX\n");
        exit(2);
    }
    $stmt = $db->prepare(
        "UPDATE notification_jobs j JOIN leads l ON l.id = j.lead_id
         SET j.status = 'retry', j.next_retry_at = UTC_TIMESTAMP(), j.lease_token = NULL,
             j.lease_expires_at = NULL, j.max_attempts = GREATEST(j.max_attempts, j.attempts + 3)
         WHERE l.reference = :reference AND j.status = 'failed'"
    );
    $stmt->execute([':reference' => $reference]);
    fwrite(STDOUT, $stmt->rowCount() . " failed job(s) requeued for {$reference}.\n");
    exit(0);
}

fwrite(STDERR, "Usage: php ops.php health|retention [--apply]|requeue --reference=DV-YYYYMMDD-XXXXXX\n");
exit(2);
