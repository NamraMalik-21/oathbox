<?php
require __DIR__ . '/_bootstrap.php';
require_method('POST');
$pdo = db();
$u   = current_user($pdo);
$uid = (int)$u['id'];
$action = field('action', 30);

if ($action === 'change_password') {
    $new = raw_field('new_password', 200);
    if (strlen($new) < 8) fail('Password must be at least 8 characters.');
    $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
        ->execute([password_hash($new, PASSWORD_DEFAULT), $uid]);
    audit($pdo, $uid, 'Password Changed', 'Password was changed from the dashboard');
    json_out(['success' => true, 'message' => 'Password changed.']);
}

if ($action === 'delete_account') {
    if (strtolower((string)$u['role']) === 'admin') fail('Admin accounts cannot be deleted here.', 403);
    delete_user_data($pdo, $uid);
    json_out(['success' => true, 'message' => 'Account deleted.']);
}

fail('Unknown action.');
