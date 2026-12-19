<?php
require __DIR__ . '/../_bootstrap.php';
require_method('POST');
$pdo = db();

$t = $_SERVER['HTTP_X_OATHBOX_TOKEN'] ?? '';
if ($t !== '') {
    $st = $pdo->prepare('SELECT id FROM users WHERE api_token = ? LIMIT 1');
    $st->execute([hash('sha256', $t)]);
    if ($u = $st->fetch()) {
        $pdo->prepare('UPDATE users SET api_token = NULL, api_token_expires = NULL WHERE id = ?')->execute([$u['id']]);
        audit($pdo, (int)$u['id'], 'Logout', 'User logged out');
    }
}
json_out(['success' => true]);
