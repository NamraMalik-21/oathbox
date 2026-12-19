<?php
require __DIR__ . '/../_bootstrap.php';
require_method('POST');
$pdo = db();

$email = strtolower(field('email', 190));
$pass  = raw_field('password', 200);
if ($email === '' || $pass === '') fail('Please enter your email and password.');

$st = $pdo->prepare('SELECT id, name, email, password_hash, role, status, is_banned
                     FROM users WHERE LOWER(email) = ? LIMIT 1');
$st->execute([$email]);
$u = $st->fetch();

if (!$u || !password_verify($pass, (string)$u['password_hash'])) fail('Invalid email or password.', 401);
if ((int)$u['is_banned'] === 1) fail('This account has been suspended. Please contact the administrator.', 403);

$token = bin2hex(random_bytes(32));
$days  = (int)TOKEN_DAYS;
$pdo->prepare("UPDATE users SET api_token = ?, api_token_expires = DATE_ADD(NOW(), INTERVAL $days DAY) WHERE id = ?")
    ->execute([hash('sha256', $token), $u['id']]);
audit($pdo, (int)$u['id'], 'Login', 'User logged in');

json_out([
    'success' => true,
    'user' => [
        'id'     => (int)$u['id'],
        'name'   => $u['name'],
        'email'  => $u['email'],
        'role'   => strtolower((string)$u['role']),
        'status' => $u['status'],
        'token'  => $token,
    ],
]);
