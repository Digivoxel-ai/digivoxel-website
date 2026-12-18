-- 003 - persistent rate limiting. bucket_key is an HMAC, never a raw IP.
CREATE TABLE IF NOT EXISTS rate_limits (
  bucket_key CHAR(64) NOT NULL,
  window_start DATETIME NOT NULL,
  hits INT UNSIGNED NOT NULL DEFAULT 1,
  expires_at DATETIME NOT NULL,
  PRIMARY KEY (bucket_key, window_start),
  KEY idx_rate_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
