<?php
require __DIR__ . '/../_bootstrap.php';
require_method('POST');
$pdo = db();

$name  = field('name', 100);
$email = strtolower(field('email', 190));
$pass  = raw_field('password', 200);

if (strlen($name) < 2)                          fail('Please enter your full name.');
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Please enter a valid email address.');
if (strlen($pass) < 8)                          fail('Password must be at least 8 characters.');

$st = $pdo->prepare('SELECT id FROM users WHERE LOWER(email) = ? LIMIT 1');
$st->execute([$email]);
if ($st->fetch()) fail('This email is already registered. Please log in.', 409);

try {
    $pdo->prepare("INSERT INTO users (name, email, password_hash, role, status, email_verified)
                   VALUES (?, ?, ?, 'owner', 'ACTIVE', 1)")
        ->execute([$name, $email, password_hash($pass, PASSWORD_DEFAULT)]);
} catch (PDOException $e) {
    if ($e->getCode() === '23000') fail('This email is already registered. Please log in.', 409);
    throw $e;
}
$id = (int)$pdo->lastInsertId();
audit($pdo, $id, 'Account Created', 'New account registered');

json_out(['success' => true, 'message' => 'Account created. You can log in now.', 'user_id' => $id], 201);
