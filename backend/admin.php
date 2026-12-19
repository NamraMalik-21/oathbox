<?php
require __DIR__ . '/_bootstrap.php';
$method = require_method('GET', 'POST');
$pdo   = db();
$admin = require_admin($pdo);

if ($method === 'GET') {
    $users = $pdo->query('SELECT id, name, email, role, status, is_banned, created_at FROM users ORDER BY id DESC')->fetchAll();
    foreach ($users as &$x) {
        $x['role']   = strtolower((string)$x['role']);
        $x['status'] = ((int)$x['is_banned'] === 1) ? 'Banned' : ucfirst(strtolower((string)($x['status'] ?: 'Active')));
        unset($x['is_banned']);
    }
    unset($x);

    $logs = $pdo->query('SELECT a.id, a.user_id, u.name AS user_name, a.action, a.details, a.created_at
                         FROM audit_log a LEFT JOIN users u ON u.id = a.user_id
                         ORDER BY a.created_at DESC, a.id DESC LIMIT 200')->fetchAll();

    if (has_col('vault_items', 'user_id') && has_col('vault_items', 'owner_id')) $uidExpr = 'COALESCE(NULLIF(v.user_id, 0), v.owner_id)';
    elseif (has_col('vault_items', 'user_id')) $uidExpr = 'v.user_id';
    else $uidExpr = 'v.owner_id';
    $items = $pdo->query("SELECT v.id, $uidExpr AS user_id, v.title, v.content, v.category, v.created_at
                          FROM vault_items v ORDER BY v.created_at DESC, v.id DESC LIMIT 500")->fetchAll();

    json_out(['users' => $users, 'logs' => $logs, 'vault_items' => $items]);
}

$action = field('action', 30);

if ($action === 'delete_vault_item') {
    $id = (int)(body()['item_id'] ?? 0);
    if ($id <= 0) fail('Missing item.');
    $pdo->prepare('DELETE FROM vault_items WHERE id = ?')->execute([$id]);
    audit($pdo, (int)$admin['id'], 'Admin Deleted Vault Item', "Item ID $id");
    json_out(['success' => true]);
}

$target = (int)(body()['user_id'] ?? 0);
if ($target <= 0) fail('Missing user.');
$st = $pdo->prepare('SELECT id, name, email, role FROM users WHERE id = ?');
$st->execute([$target]);
$t = $st->fetch();
if (!$t) fail('User not found.', 404);
if ((int)$t['id'] === (int)$admin['id'] || strtolower((string)$t['role']) === 'admin') {
    fail('Admin accounts cannot be changed from here.', 403);
}

switch ($action) {
    case 'ban':
        $pdo->prepare('UPDATE users SET is_banned = 1, api_token = NULL, api_token_expires = NULL WHERE id = ?')->execute([$target]);
        audit($pdo, $target, 'Account Suspended', 'By admin ' . $admin['email']);
        json_out(['success' => true]);
    case 'unban':
        $pdo->prepare('UPDATE users SET is_banned = 0 WHERE id = ?')->execute([$target]);
        audit($pdo, $target, 'Account Reinstated', 'By admin ' . $admin['email']);
        json_out(['success' => true]);
    case 'reset_password':
        $chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
        $temp = '';
        for ($i = 0; $i < 10; $i++) $temp .= $chars[random_int(0, strlen($chars) - 1)];
        $pdo->prepare('UPDATE users SET password_hash = ?, api_token = NULL, api_token_expires = NULL WHERE id = ?')
            ->execute([password_hash($temp, PASSWORD_DEFAULT), $target]);
        audit($pdo, $target, 'Password Reset by Admin', 'By admin ' . $admin['email']);
        json_out(['success' => true, 'temp_password' => $temp]);
    case 'delete':
        delete_user_data($pdo, $target);
        audit($pdo, (int)$admin['id'], 'Admin Deleted User', 'Removed ' . $t['email']);
        json_out(['success' => true]);
    default:
        fail('Unknown action.');
}
