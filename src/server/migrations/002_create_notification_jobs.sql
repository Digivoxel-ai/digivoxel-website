-- 002 - email notification queue. One initial job per lead and channel.
CREATE TABLE IF NOT EXISTS notification_jobs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  lead_id BIGINT UNSIGNED NOT NULL,
  channel ENUM('email') NOT NULL DEFAULT 'email',
  status ENUM('pending','processing','retry','sent','failed') NOT NULL DEFAULT 'pending',
  attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  max_attempts TINYINT UNSIGNED NOT NULL DEFAULT 8,
  next_retry_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  lease_token CHAR(64) NULL,
  lease_expires_at DATETIME NULL,
  last_error_code VARCHAR(64) NULL,
  last_attempt_at DATETIME NULL,
  smtp_accepted_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_jobs_lead_channel (lead_id, channel),
  KEY idx_jobs_claim (status, next_retry_at),
  KEY idx_jobs_lease (status, lease_expires_at),
  CONSTRAINT fk_jobs_lead FOREIGN KEY (lead_id) REFERENCES leads (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
