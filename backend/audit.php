<?php
require __DIR__ . '/_bootstrap.php';
require_method('GET');
$pdo = db();
$u   = current_user($pdo);

$st = $pdo->prepare('SELECT action, details, created_at FROM audit_log
                     WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 100');
$st->execute([(int)$u['id']]);
json_out($st->fetchAll());
