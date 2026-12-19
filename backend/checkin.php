<?php
require __DIR__ . '/_bootstrap.php';
require_method('POST');
$pdo = db();
$u   = current_user($pdo);
$uid = (int)$u['id'];

$st = $pdo->prepare('SELECT checkin_interval, status FROM users WHERE id = ?');
$st->execute([$uid]);
$row = $st->fetch();

if (strtoupper((string)$row['status']) === 'RELEASED') fail('Your vault has already been released.', 409);

$days = max(1, (int)($row['checkin_interval'] ?: 30));
$pdo->prepare("UPDATE users SET last_checkin = NOW(), next_checkin = DATE_ADD(NOW(), INTERVAL $days DAY), status = 'ACTIVE' WHERE id = ?")
    ->execute([$uid]);

$st = $pdo->prepare('SELECT last_checkin, next_checkin FROM users WHERE id = ?');
$st->execute([$uid]);
$t = $st->fetch();
audit($pdo, $uid, 'Manual Check-in', "Next check-in due in $days days");

json_out(['success' => true, 'last_checkin' => $t['last_checkin'], 'next_checkin' => $t['next_checkin']]);
