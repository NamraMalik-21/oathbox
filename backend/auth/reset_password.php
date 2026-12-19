<?php
require __DIR__ . '/../_bootstrap.php';
require_method('POST');
$pdo = db();

$email = strtolower(field('email', 190));
$code  = field('token', 20);
$new   = raw_field('newPassword', 200);

if (strlen($new) < 8) fail('Password must be at least 8 characters.');
if ($email === '' || $code === '') fail('Please enter your email and the 6-digit code.');

$st = $pdo->prepare('SELECT id FROM users
                     WHERE LOWER(email) = ? AND reset_token = ? AND reset_expires > NOW() LIMIT 1');
$st->execute([$email, $code]);
$u = $st->fetch();
if (!$u) fail('That code is wrong or has expired. Please request a new one.', 400);

$pdo->prepare('UPDATE users SET password_hash = ?, reset_token = NULL, reset_expires = NULL,
                                api_token = NULL, api_token_expires = NULL WHERE id = ?')
    ->execute([password_hash($new, PASSWORD_DEFAULT), $u['id']]);
audit($pdo, (int)$u['id'], 'Password Reset', 'Password was reset with a code');

json_out(['success' => true, 'message' => 'Password reset successfully.']);
