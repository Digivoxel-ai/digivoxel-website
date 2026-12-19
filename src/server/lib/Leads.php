<?php
declare(strict_types=1);

namespace DigiVoxel\Leads;

use PDO;
use PDOException;

/** Server-side validation of the existing public form fields. */
final class LeadValidator
{
    public const SERVICE_SLUGS = [
        'branding', 'brand-strategy', 'visual-identity', 'digital-marketing',
        'performance-marketing', 'social-media-marketing', 'seo', 'media-planning',
    ];

    /**
     * @param array<string,mixed> $post
     * @return array{errors:array<int,string>,lead:array<string,?string>}
     */
    public function validate(array $post): array
    {
        $errors = [];
        $text = function (string $key, bool $multiline = false) use ($post, &$errors): string {
            $raw = $post[$key] ?? '';
            if (!is_string($raw)) {
                $errors[] = $key;
                return '';
            }
            if ($raw !== '' && !preg_match('//u', $raw)) {
                $errors[] = $key;
                return '';
            }
            $value = str_replace("\0", '', $raw);
            $value = $multiline
                ? str_replace(["\r\n", "\r"], "\n", $value)
                : (string) preg_replace('/[\r\n\t]+/', ' ', $value);
            return trim($value);
        };

        $name = $text('name');
        $email = $text('email');
        $phone = $text('phone');
        $website = $text('link');
        $service = $text('service');
        $message = $text('message', true);

        if ($name === '' || mb_strlen($name) > 100) {
            $errors[] = 'name';
        }
        $phoneDigits = (string) preg_replace('/\D/', '', $phone);
        if ($phone === '') {
            $errors[] = 'phone';
        } elseif (mb_strlen($phone) > 30 || strlen($phoneDigits) < 6 || strlen($phoneDigits) > 15 || !preg_match('/^[0-9+()\-\s.]+$/', $phone)) {
            $errors[] = 'phone';
        } else {
            // Normalise for storage: keep one leading + and digits only.
            $normalised = ($phone[0] === '+' ? '+' : '') . $phoneDigits;
            if (strlen($normalised) <= 16) {
                $phone = $normalised;
            }
        }
        if ($email !== '' && (strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL))) {
            $errors[] = 'email';
        }
        if ($website !== '') {
            $valid = filter_var($website, FILTER_VALIDATE_URL);
            $scheme = $valid ? strtolower((string) parse_url($website, PHP_URL_SCHEME)) : '';
            if (!$valid || !in_array($scheme, ['http', 'https'], true) || strlen($website) > 300) {
                $errors[] = 'link';
            }
        }
        if ($service !== '' && !in_array($service, self::SERVICE_SLUGS, true)) {
            $errors[] = 'service';
        }
        if (mb_strlen($message) > 5000) {
            $errors[] = 'message';
        }

        return [
            'errors' => array_values(array_unique($errors)),
            'lead' => [
                'name' => $name,
                'email' => $email,
                'phone' => $phone !== '' ? $phone : null,
                'website' => $website !== '' ? $website : null,
                'service' => $service !== '' ? $service : null,
                'message' => $message,
            ],
        ];
    }
}

/** Cheap automated-submission checks that do not punish real customers. */
final class SpamGuard
{
    /** @param array<string,mixed> $post */
    public function isHoneypotFilled(array $post): bool
    {
        $value = $post['website'] ?? '';
        return is_string($value) && trim($value) !== '';
    }

    /** @param array<string,?string> $lead */
    public function looksAutomated(array $lead): bool
    {
        $links = preg_match_all('#https?://#i', (string) $lead['message']);
        return $links !== false && $links > 4;
    }
}

/** Database-backed fixed-window limiting keyed by an HMAC, never a raw IP. */
final class RateLimiter
{
    public function __construct(private readonly PDO $db, private readonly Config $config)
    {
    }

    public function clientKey(string $ip): string
    {
        return hash_hmac('sha256', $ip, $this->config->require('APP_SECRET'));
    }

    /** @return array{limited:bool,hits:int,retry_after:int} */
    public function hit(string $clientKey): array
    {
        $window = max(60, $this->config->int('RATE_LIMIT_WINDOW', 3600));
        $max = max(1, $this->config->int('RATE_LIMIT_MAX', 5));
        $start = intdiv(time(), $window) * $window;
        $windowStart = gmdate('Y-m-d H:i:s', $start);
        $expires = gmdate('Y-m-d H:i:s', $start + $window + 300);
        $stmt = $this->db->prepare(
            'INSERT INTO rate_limits (bucket_key, window_start, hits, expires_at)
             VALUES (:key, :start, 1, :expires)
             ON DUPLICATE KEY UPDATE hits = hits + 1'
        );
        $stmt->execute([':key' => $clientKey, ':start' => $windowStart, ':expires' => $expires]);
        $read = $this->db->prepare('SELECT hits FROM rate_limits WHERE bucket_key = :key AND window_start = :start');
        $read->execute([':key' => $clientKey, ':start' => $windowStart]);
        $hits = (int) $read->fetchColumn();
        if (random_int(1, 50) === 1) {
            $this->db->prepare('DELETE FROM rate_limits WHERE expires_at < UTC_TIMESTAMP() LIMIT 200')->execute();
        }
        return [
            'limited' => $hits > $max,
            'hits' => $hits,
            'retry_after' => max(1, $start + $window - time()),
        ];
    }
}

/** Transactional lead + initial notification job persistence. */
final class LeadRepository
{
    public function __construct(private readonly PDO $db, private readonly Config $config)
    {
    }

    /**
     * @param array<string,?string> $lead
     * @param array<string,?string> $attribution
     * @return array{reference:string,duplicate:bool}
     */
    public function create(array $lead, string $idempotencyKey, array $attribution): array
    {
        for ($attempt = 0; $attempt < 3; $attempt++) {
            $reference = 'DV-' . gmdate('Ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));
            try {
                $this->db->beginTransaction();
                $stmt = $this->db->prepare(
                    'INSERT INTO leads (reference, name, email, phone, service, message, form_id,
                        source_page, landing_page, referrer, utm_source, utm_medium, utm_campaign,
                        utm_content, utm_term, idempotency_key)
                     VALUES (:reference, :name, :email, :phone, :service, :message, :form_id,
                        :source_page, :landing_page, :referrer, :utm_source, :utm_medium, :utm_campaign,
                        :utm_content, :utm_term, :idempotency_key)'
                );
                $stmt->execute([
                    ':reference' => $reference,
                    ':name' => $lead['name'],
                    ':email' => (string) ($lead['email'] ?? ''),
                    ':phone' => $lead['phone'],
                    ':service' => $lead['service'],
                    ':message' => (string) ($lead['message'] ?? ''),
                    ':form_id' => 'contact',
                    ':source_page' => $attribution['source_page'] ?? null,
                    ':landing_page' => $attribution['landing_page'] ?? null,
                    ':referrer' => $attribution['referrer'] ?? null,
                    ':utm_source' => $attribution['utm_source'] ?? null,
                    ':utm_medium' => $attribution['utm_medium'] ?? null,
                    ':utm_campaign' => $attribution['utm_campaign'] ?? null,
                    ':utm_content' => $attribution['utm_content'] ?? null,
                    ':utm_term' => $attribution['utm_term'] ?? null,
                    ':idempotency_key' => $idempotencyKey,
                ]);
                $leadId = (int) $this->db->lastInsertId();
                $job = $this->db->prepare(
                    'INSERT INTO notification_jobs (lead_id, channel, status, max_attempts, next_retry_at)
                     VALUES (:lead_id, :channel, :status, :max_attempts, UTC_TIMESTAMP())'
                );
                $job->execute([
                    ':lead_id' => $leadId,
                    ':channel' => 'email',
                    ':status' => 'pending',
                    ':max_attempts' => max(1, $this->config->int('NOTIFICATION_MAX_ATTEMPTS', 8)),
                ]);
                $this->db->commit();
                return ['reference' => $reference, 'duplicate' => false];
            } catch (PDOException $error) {
                if ($this->db->inTransaction()) {
                    $this->db->rollBack();
                }
                if ($error->getCode() === '23000') {
                    $existing = $this->findByIdempotency($idempotencyKey);
                    if ($existing !== null) {
                        return ['reference' => $existing, 'duplicate' => true];
                    }
                    continue; // reference collision - retry with a new reference
                }
                throw $error;
            }
        }
        throw new \RuntimeException('Could not allocate a unique lead reference.');
    }

    public function findByIdempotency(string $key): ?string
    {
        $stmt = $this->db->prepare('SELECT reference FROM leads WHERE idempotency_key = :key LIMIT 1');
        $stmt->execute([':key' => $key]);
        $value = $stmt->fetchColumn();
        return is_string($value) ? $value : null;
    }
}
