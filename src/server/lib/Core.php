<?php
declare(strict_types=1);

namespace DigiVoxel\Leads;

use PDO;
use RuntimeException;

/** Configuration is missing or invalid. Never surfaced to a public client. */
final class ConfigException extends RuntimeException
{
}

/** Environment-backed configuration with a private local override file. */
final class Config
{
    private const DEFAULTS = [
        'APP_ENV' => 'production',
        'APP_BASE_URL' => 'https://www.digivoxel.in',
        'DB_HOST' => 'localhost',
        'DB_PORT' => '3306',
        'SMTP_HOST' => 'mail.digivoxel.in',
        'SMTP_PORT' => '465',
        'SMTP_ENCRYPTION' => 'ssl',
        'SMTP_TIMEOUT' => '15',
        'MAIL_FROM_ADDRESS' => 'enquiries@digivoxel.in',
        'MAIL_FROM_NAME' => 'DigiVoxel Enquiries',
        'MAIL_TO_ADDRESS' => 'anaganagadigivoxel@gmail.com',
        'MAIL_TRANSPORT' => 'smtp',
        'MAIL_CAPTURE_DIR' => '',
        'MAIL_CAPTURE_FROM' => 'capture@example.test',
        'MAIL_CAPTURE_TO' => 'capture@example.test',
        'RATE_LIMIT_MAX' => '5',
        'RATE_LIMIT_WINDOW' => '3600',
        'NOTIFICATION_BATCH_SIZE' => '10',
        'NOTIFICATION_MAX_ATTEMPTS' => '8',
        'NOTIFICATION_LEASE_SECONDS' => '600',
        'LEAD_RETENTION_DAYS' => '365',
        'ADMIN_ENABLED' => 'false',
        'WHATSAPP_ENABLED' => 'false',
    ];

    /** @param array<string,string> $values */
    private function __construct(private readonly array $values)
    {
    }

    /** @param array<string,string>|null $override used by CLI tests */
    public static function load(?array $override = null): self
    {
        $file = [];
        $localFile = dirname(__DIR__) . '/config/config.local.php';
        if (is_file($localFile)) {
            $loaded = require $localFile;
            if (is_array($loaded)) {
                $file = $loaded;
            }
        }
        $values = self::DEFAULTS;
        foreach (array_keys(self::DEFAULTS) as $name) {
            $env = getenv($name);
            if ($env !== false && $env !== '') {
                $values[$name] = $env;
            } elseif (isset($file[$name]) && $file[$name] !== '') {
                $values[$name] = (string) $file[$name];
            }
        }
        foreach (['DB_DATABASE', 'DB_USERNAME', 'DB_PASSWORD', 'APP_SECRET', 'SMTP_USERNAME', 'SMTP_PASSWORD'] as $required) {
            $env = getenv($required);
            if ($env !== false && $env !== '') {
                $values[$required] = $env;
            } elseif (isset($file[$required]) && $file[$required] !== '') {
                $values[$required] = (string) $file[$required];
            }
        }
        if (is_array($override)) {
            $values = array_merge($values, $override);
        }
        return new self($values);
    }

    public function string(string $name, string $default = ''): string
    {
        return (string) ($this->values[$name] ?? $default);
    }

    public function int(string $name, int $default = 0): int
    {
        $value = $this->values[$name] ?? null;
        return $value === null || $value === '' ? $default : (int) $value;
    }

    public function bool(string $name): bool
    {
        return filter_var($this->values[$name] ?? false, FILTER_VALIDATE_BOOLEAN);
    }

    /** Required secret; throws without echoing the value. */
    public function require(string $name): string
    {
        $value = $this->string($name);
        if ($value === '') {
            throw new ConfigException("Missing required configuration: {$name}");
        }
        return $value;
    }

    public function isProduction(): bool
    {
        return $this->string('APP_ENV') === 'production';
    }
}

/** Single PDO connection with strict, prepared-statement defaults. */
final class Database
{
    public static function connect(Config $config): PDO
    {
        $dsn = sprintf(
            'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
            $config->string('DB_HOST', 'localhost'),
            $config->int('DB_PORT', 3306),
            $config->require('DB_DATABASE')
        );
        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::ATTR_PERSISTENT => false,
            PDO::ATTR_TIMEOUT => 5,
        ];
        if (defined('PDO::MYSQL_ATTR_INIT_COMMAND')) {
            $options[PDO::MYSQL_ATTR_INIT_COMMAND] = "SET time_zone = '+00:00'";
        }
        return new PDO($dsn, $config->require('DB_USERNAME'), $config->require('DB_PASSWORD'), $options);
    }
}

/** JSON-line logger. Callers pass only non-personal context. */
final class Logger
{
    private function __construct(private readonly string $file, private readonly string $correlationId)
    {
    }

    public static function create(Config $config, string $correlationId): self
    {
        $dir = $config->string('LOG_DIR');
        if ($dir === '') {
            $dir = rtrim(sys_get_temp_dir(), '/\\') . DIRECTORY_SEPARATOR . 'digivoxel-logs';
        }
        if (!is_dir($dir)) {
            @mkdir($dir, 0700, true);
        }
        return new self($dir . DIRECTORY_SEPARATOR . 'leads-' . gmdate('Y-m-d') . '.log', $correlationId);
    }

    /** @param array<string,mixed> $context */
    public function info(string $event, array $context = []): void
    {
        $this->write('info', $event, null, $context);
    }

    /** @param array<string,mixed> $context */
    public function error(string $event, string $errorCode, array $context = []): void
    {
        $this->write('error', $event, $errorCode, $context);
    }

    /** @param array<string,mixed> $context */
    private function write(string $level, string $event, ?string $errorCode, array $context): void
    {
        $line = json_encode([
            'ts' => gmdate('c'),
            'level' => $level,
            'event' => $event,
            'correlation_id' => $this->correlationId,
            'error_code' => $errorCode,
            'context' => $context,
        ], JSON_UNESCAPED_SLASHES);
        if ($line !== false) {
            @file_put_contents($this->file, $line . PHP_EOL, FILE_APPEND | LOCK_EX);
        }
    }
}
