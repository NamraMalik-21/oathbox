<?php
// Used by a trusted contact (not logged in): owner's e-mail + the offline passphrase.
require __DIR__ . '/_bootstrap.php';
require_method('POST');
$pdo = db();

$email = strtolower(field('owner_email', 190));
$pass  = raw_field('passphrase', 200);
$deny  = 'Access denied. Check the owner\'s email and the passphrase.';
if ($email === '' || $pass === '') fail($deny, 403);

$st = $pdo->prepare("SELECT id, name, status, passphrase_hash, duress_pin_hash FROM users
                     WHERE LOWER(email) = ? AND role <> 'admin' LIMIT 1");
$st->execute([$email]);
$o = $st->fetch();
if (!$o || empty($o['passphrase_hash'])) fail($deny, 403);
$oid = (int)$o['id'];

// brute-force guard: 5 wrong tries per 15 minutes
$st = $pdo->prepare("SELECT COUNT(*) FROM audit_log WHERE user_id = ? AND action = 'Portal Failed Attempt'
                     AND created_at > DATE_SUB(NOW(), INTERVAL 15 MINUTE)");
$st->execute([$oid]);
if ((int)$st->fetchColumn() >= 5) fail('Too many wrong attempts. Please try again in 15 minutes.', 429);

if (REQUIRE_RELEASE_FOR_PORTAL && strtoupper((string)$o['status']) !== 'RELEASED') {
    fail('This vault has not been released yet.', 403);
}

// Duress PIN: looks successful but shows an empty vault and silently logs an alert.
if (!empty($o['duress_pin_hash']) && password_verify($pass, $o['duress_pin_hash'])) {
    audit($pdo, $oid, 'DURESS ALERT', 'The duress PIN was entered at the contact portal');
    json_out(['success' => true, 'owner_name' => $o['name'], 'items' => []]);
}

if (!password_verify($pass, $o['passphrase_hash'])) {
    audit($pdo, $oid, 'Portal Failed Attempt', 'Wrong passphrase entered at the contact portal');
    fail($deny, 403);
}

[$where, $params] = owner_where('vault_items', $oid);
$st = $pdo->prepare("SELECT title, content, category FROM vault_items WHERE $where ORDER BY created_at DESC, id DESC");
$st->execute($params);
audit($pdo, $oid, 'Contact Portal Access', 'Vault opened with the correct passphrase');

json_out(['success' => true, 'owner_name' => $o['name'], 'items' => $st->fetchAll()]);
