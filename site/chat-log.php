<?php
declare(strict_types=1);

/**
 * DIGIVOXEL AI Assistant Q&A Logger (GoDaddy PHP + optional MySQL / private JSONL).
 * Stores visitor questions, assistant answers, and unanswered queries for admin review.
 */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$raw = file_get_contents('php://input');
if (!$raw || strlen($raw) > 16000) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Invalid payload']);
    exit;
}

$data = json_decode($raw, true);
if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Invalid JSON']);
    exit;
}

$record = [
    'ts' => gmdate('c'),
    'session_id' => substr(preg_replace('/[^a-zA-Z0-9_-]/', '', (string)($data['session_id'] ?? '')), 0, 64),
    'question' => substr(trim((string)($data['question'] ?? '')), 0, 1000),
    'answer' => substr(trim((string)($data['answer'] ?? '')), 0, 2000),
    'route' => substr(trim((string)($data['route'] ?? '')), 0, 120),
    'confidence' => (float)($data['confidence'] ?? 0),
    'unanswered' => (bool)($data['unanswered'] ?? false),
];

$logDir = getenv('DV_CHAT_LOG_DIR') ?: (__DIR__ . '/../dv_private_logs');
if (!is_dir($logDir)) {
    @mkdir($logDir, 0750, true);
}

$stored = false;
if (is_dir($logDir) && is_writable($logDir)) {
    $file = rtrim($logDir, '/\\') . '/assistant-qa.jsonl';
    $stored = @file_put_contents($file, json_encode($record, JSON_UNESCAPED_SLASHES) . "\n", FILE_APPEND | LOCK_EX) !== false;
}

echo json_encode(['ok' => true, 'stored' => $stored]);
