<?php
/**
 * OathBox - a trusted contact clicks "Accept vault release" in the e-mail and lands here.
 * When enough contacts accept, the vault becomes RELEASED and everyone gets an e-mail.
 */
require __DIR__ . '/_bootstrap.php';
require_once __DIR__ . '/mail.php';
require_once __DIR__ . '/release_lib.php';
header('Content-Type: text/html; charset=utf-8');

function show(string $title, string $msg, bool $good = true): void
{
    $c = $good ? '#8057FF' : '#c0392b';
    echo '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
       . '<title>OathBox</title><body style="font-family:Arial,sans-serif;background:#f4f2ff;margin:0">'
       . '<div style="max-width:480px;margin:60px auto;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 4px 20px #0001">'
       . '<div style="background:' . $c . ';color:#fff;padding:18px 24px;font-size:20px;font-weight:bold">OathBox</div>'
       . '<div style="padding:24px;line-height:1.6"><h2 style="margin-top:0">' . esc($title) . '</h2><p>' . $msg . '</p></div></div></body>';
    exit;
}

$uid = (int)($_GET['o'] ?? 0);
$cid = (int)($_GET['c'] ?? 0);
$tok = (string)($_GET['t'] ?? '');
if ($uid < 1 || $cid < 1 || !hash_equals(confirm_token($uid, $cid), $tok)) {
    show('Invalid link', 'This confirmation link is not valid.', false);
}

$pdo = db();
$st = $pdo->prepare('SELECT id, name, email, status FROM users WHERE id = ?');
$st->execute([$uid]);
$owner = $st->fetch();
if (!$owner) show('Not found', 'The owner account no longer exists.', false);
$ownerName = $owner['name'] ?: $owner['email'];
$status = strtoupper((string)$owner['status']);

[$where, $params] = owner_where('trusted_contacts', $uid);
$st = $pdo->prepare("SELECT id, name, email FROM trusted_contacts WHERE id = ? AND $where");
$st->execute(array_merge([$cid], $params));
$contact = $st->fetch();
if (!$contact) show('Not found', 'You are not a trusted contact of this owner.', false);

if ($status === 'RELEASED') show('Already released', 'The vault of <b>' . esc($ownerName) . '</b> has already been released.');
if ($status !== 'PENDING')  show('No action needed', '<b>' . esc($ownerName) . '</b> is not in the release stage (they may have checked in). Nothing to do.');

$pdo->prepare('UPDATE trusted_contacts SET has_confirmed = 1 WHERE id = ?')->execute([$cid]);
audit($pdo, $uid, 'Contact Accepted Release', $contact['email'] . ' accepted');

$st = $pdo->prepare("SELECT COUNT(*) AS total, COALESCE(SUM(has_confirmed), 0) AS yes FROM trusted_contacts WHERE $where");
$st->execute($params);
$cnt   = $st->fetch();
$total = (int)$cnt['total'];
$yes   = (int)$cnt['yes'];
$need  = max(1, min(NEED_CONFIRMS, $total));

if ($yes < $need) {
    show('Thank you', "Your acceptance is recorded: <b>$yes of $need</b> contact(s) have accepted. The vault will be released when $need have accepted.");
}

// ---- enough contacts accepted -> RELEASE ----
$pdo->prepare("UPDATE users SET status = 'RELEASED' WHERE id = ?")->execute([$uid]);
audit($pdo, $uid, 'Vault Released', "$yes of $total trusted contact(s) accepted. Vault released.");

$st = $pdo->prepare("SELECT name, email FROM trusted_contacts WHERE $where");
$st->execute($params);
foreach ($st->fetchAll() as $c) {
    $html = mail_template('Vault RELEASED',
        '<p>Hello <b>' . esc($c['name']) . '</b>,</p>'
        . '<p>The vault of <b>' . esc($ownerName) . '</b> has now been <b>released</b> because ' . $yes . ' trusted contact(s) accepted.</p>'
        . '<p>To open it: <a href="' . SITE_URL . '/contact-portal">' . SITE_URL . '/contact-portal</a><br>'
        . 'Owner e-mail: <b>' . esc($owner['email']) . '</b><br>Enter the passphrase that ' . esc($ownerName) . ' shared with you.</p>');
    send_mail($c['email'], (string)$c['name'], 'Vault RELEASED - ' . $ownerName, $html);
}
send_mail($owner['email'], (string)$ownerName, 'Your vault has been released - OathBox', mail_template('Your vault was released',
    '<p>Hello <b>' . esc($ownerName) . '</b>,</p><p>Your trusted contacts accepted the release, so your vault has been released to them.</p>'));

show('Vault released', 'Enough contacts accepted. The vault of <b>' . esc($ownerName) . '</b> is now <b>RELEASED</b> and all trusted contacts have been e-mailed.');
