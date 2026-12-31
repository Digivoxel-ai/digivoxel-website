<?php
declare(strict_types=1);

namespace DigiVoxel\Leads;

use DateTimeImmutable;
use DateTimeZone;
use PHPMailer\PHPMailer\PHPMailer;
use RuntimeException;

/** Sanitized mail failure: code is safe to persist, the SMTP text is not. */
final class MailerFailure extends RuntimeException
{
    public function __construct(public readonly string $errorCode, public readonly bool $retryable)
    {
        parent::__construct($errorCode);
    }
}

/** Authenticated SMTP delivery through PHPMailer with TLS verification. */
final class Mailer
{
    public function __construct(private readonly Config $config)
    {
    }

    /** @param array<string,?string> $lead */
    public function send(array $lead, string $reference, string $createdAtUtc): string
    {
        if (!class_exists(PHPMailer::class)) {
            throw new MailerFailure('mailer_dependency_missing', false);
        }
        $transport = strtolower($this->config->string('MAIL_TRANSPORT', 'smtp') ?: 'smtp');
        if ($transport === 'capture') {
            $this->assertCaptureAllowed();
        } elseif ($transport !== 'smtp') {
            throw new MailerFailure('mail_transport_invalid', false);
        }
        $mail = new PHPMailer(true);
        try {
            $mail->CharSet = 'UTF-8';
            $mail->Timeout = max(5, $this->config->int('SMTP_TIMEOUT', 15));
            $mail->SMTPDebug = 0;
            $mail->Subject = 'New DigiVoxel Website Enquiry — ' . $reference;
            $mail->isHTML(true);
            $mail->Body = $this->htmlBody($lead, $reference, $createdAtUtc);
            $mail->AltBody = $this->textBody($lead, $reference, $createdAtUtc);
            $mail->addReplyTo((string) $lead['email'], (string) $lead['name']);
            if (!filter_var((string) ($lead['email'] ?? ''), FILTER_VALIDATE_EMAIL)) {
                $mail->clearReplyTos();
            }

            if ($transport === 'capture') {
                // Fictional addresses: capture can never address a real inbox.
                $mail->setFrom($this->config->string('MAIL_CAPTURE_FROM', 'capture@example.test'), 'DigiVoxel Capture');
                $mail->addAddress($this->config->string('MAIL_CAPTURE_TO', 'capture@example.test'));
                $mail->preSend(); // builds MIME only - no SMTP connection
                $mime = $mail->getSentMIMEMessage();
                $dir = $this->config->require('MAIL_CAPTURE_DIR');
                $file = rtrim($dir, '/\\') . DIRECTORY_SEPARATOR . gmdate('Ymd-His') . '-' . preg_replace('/[^A-Za-z0-9-]/', '', $reference) . '-' . bin2hex(random_bytes(3)) . '.eml';
                if (file_put_contents($file, $mime, LOCK_EX) === false) {
                    throw new MailerFailure('capture_write_failed', true);
                }
                @chmod($file, 0600);
                return 'capture';
            }

            $mail->isSMTP();
            $mail->Host = $this->config->string('SMTP_HOST', 'mail.digivoxel.in');
            $mail->Port = $this->config->int('SMTP_PORT', 465);
            $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS; // implicit TLS
            $mail->SMTPAuth = true;
            $mail->Username = $this->config->require('SMTP_USERNAME');
            $mail->Password = $this->config->require('SMTP_PASSWORD');
            $mail->SMTPKeepAlive = false;
            $mail->SMTPOptions = ['ssl' => [
                'verify_peer' => true,
                'verify_peer_name' => true,
                'allow_self_signed' => false,
            ]];
            $mail->setFrom($this->config->string('MAIL_FROM_ADDRESS', 'enquiries@digivoxel.in'), $this->config->string('MAIL_FROM_NAME', 'DigiVoxel Enquiries'));
            $mail->addAddress($this->config->require('MAIL_TO_ADDRESS'));
            $mail->send();
            return 'smtp';
        } catch (MailerFailure $failure) {
            throw $failure;
        } catch (ConfigException) {
            throw new MailerFailure('mail_config_missing', false);
        } catch (\Throwable $error) {
            throw new MailerFailure(self::classify($error), self::retryable($error));
        }
    }

    /** Validate the selected transport before a worker claims any job. */
    public function validateTransport(): void
    {
        $transport = strtolower($this->config->string('MAIL_TRANSPORT', 'smtp') ?: 'smtp');
        if ($transport === 'capture') {
            $this->assertCaptureAllowed();
            return;
        }
        if ($transport !== 'smtp') {
            throw new MailerFailure('mail_transport_invalid', false);
        }
        try {
            $this->config->require('SMTP_USERNAME');
            $this->config->require('SMTP_PASSWORD');
            $this->config->require('MAIL_TO_ADDRESS');
        } catch (ConfigException) {
            throw new MailerFailure('mail_config_missing', false);
        }
    }

    /** Capture is allowed only for an explicit non-production environment on a *_dev/_test database. */
    private function assertCaptureAllowed(): void
    {
        $env = strtolower($this->config->string('APP_ENV', 'production'));
        if (!in_array($env, ['development', 'testing', 'local'], true)) {
            throw new MailerFailure('capture_forbidden_environment', false);
        }
        $database = strtolower($this->config->string('DB_DATABASE'));
        if (!preg_match('/(_dev|_test)$/', $database)) {
            throw new MailerFailure('capture_forbidden_database', false);
        }
        $dir = $this->config->string('MAIL_CAPTURE_DIR');
        if ($dir === '' || !is_dir($dir) || !is_writable($dir)) {
            throw new MailerFailure('capture_directory_invalid', false);
        }
        $real = realpath($dir);
        $project = realpath(dirname(__DIR__, 3));
        if ($real === false || ($project !== false && str_starts_with($real, $project))) {
            throw new MailerFailure('capture_directory_unsafe', false);
        }
    }

    private static function classify(\Throwable $error): string
    {
        $message = strtolower($error->getMessage());
        if (str_contains($message, 'authenticate') || str_contains($message, '535') || str_contains($message, 'credentials')) {
            return 'smtp_auth';
        }
        if (str_contains($message, 'connect') || str_contains($message, 'timed out') || str_contains($message, 'timeout')) {
            return 'smtp_connect';
        }
        if (preg_match('/\b(550|551|553)\b/', $message)) {
            return 'recipient_rejected';
        }
        return 'smtp_failure';
    }

    private static function retryable(\Throwable $error): bool
    {
        return !in_array(self::classify($error), ['smtp_auth', 'recipient_rejected'], true);
    }

    /** @param array<string,?string> $lead */
    private function ist(string $utc): string
    {
        $date = new DateTimeImmutable($utc, new DateTimeZone('UTC'));
        return $date->setTimezone(new DateTimeZone('Asia/Kolkata'))->format('d M Y, H:i') . ' IST';
    }

    /** @param array<string,?string> $lead */
    private function rows(array $lead, string $reference, string $createdAtUtc): array
    {
        return [
            'Lead reference' => $reference,
            'Name' => (string) $lead['name'],
            'Email' => (string) $lead['email'],
            'Phone' => (string) ($lead['phone'] ?: '-'),
            'Company' => (string) ($lead['company'] ?? '') ?: '-',
            'Website' => (string) ($lead['website'] ?: '-'),
            'Service' => (string) ($lead['service'] ?: '-'),
            'Source page' => (string) ($lead['source_page'] ?: '-'),
            'Attribution' => trim(implode(' / ', array_filter([
                $lead['utm_source'] ?? null, $lead['utm_medium'] ?? null, $lead['utm_campaign'] ?? null,
            ]))) ?: '-',
            'Submitted' => $this->ist($createdAtUtc),
        ];
    }

    /** @param array<string,?string> $lead */
    private function htmlBody(array $lead, string $reference, string $createdAtUtc): string
    {
        $esc = static fn (string $v): string => htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        $rows = '';
        foreach ($this->rows($lead, $reference, $createdAtUtc) as $label => $value) {
            $rows .= '<tr><th align="left" style="padding:8px 14px 8px 0;color:#8a8a8a;font-weight:400;vertical-align:top">' . $esc($label) . '</th><td style="padding:8px 0;color:#fff">' . $esc($value) . '</td></tr>';
        }
        return '<!doctype html><html><body style="margin:0;background:#000;color:#fff;font:15px/1.6 Arial,sans-serif">'
            . '<div style="max-width:640px;margin:0 auto;padding:32px 24px">'
            . '<p style="margin:0 0 8px;color:#fb4930;font-size:11px;letter-spacing:1.4px;text-transform:uppercase">DigiVoxel website enquiry</p>'
            . '<h1 style="margin:0 0 24px;font-size:26px;line-height:1.2">New enquiry ' . $esc($reference) . '</h1>'
            . '<table style="width:100%;border-collapse:collapse;border-top:1px solid #262626;border-bottom:1px solid #262626">' . $rows . '</table>'
            . '<h2 style="margin:28px 0 8px;font-size:14px;color:#fb4930;text-transform:uppercase;letter-spacing:1px">Project requirements</h2>'
            . '<p style="margin:0;white-space:pre-wrap;color:#ddd">' . $esc((string) $lead['message']) . '</p>'
            . '<p style="margin:28px 0 0;color:#666;font-size:12px">Reply to this email to answer the customer directly. Sent from the DigiVoxel website.</p>'
            . '</div></body></html>';
    }

    /** @param array<string,?string> $lead */
    private function textBody(array $lead, string $reference, string $createdAtUtc): string
    {
        $lines = ["New DigiVoxel website enquiry", ''];
        foreach ($this->rows($lead, $reference, $createdAtUtc) as $label => $value) {
            $lines[] = $label . ': ' . $value;
        }
        $lines[] = '';
        $lines[] = 'Project requirements:';
        $lines[] = (string) $lead['message'];
        return implode("\n", $lines);
    }
}
