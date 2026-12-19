<?php
/**
 * Demo helper (terminal only):
 *   php api\demo_helper.php EMAIL reset    -> fresh start (ACTIVE, clears demo history)
 *   php api\demo_helper.php EMAIL late1    -> pretend check-in was missed 1 day ago
 *   php api\demo_helper.php EMAIL late5    -> pretend it was missed 5 days ago (grace over)
 *   php api\demo_helper.php EMAIL proof    -> show status, contacts and the audit log
 *   php api\demo_helper.php EMAIL create   -> create the demo account + 2 trusted contacts (no website needed)
 */
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }
require __DIR__ . '/_bootstrap.php';
$email = strtolower(trim($argv[1] ?? ''));
$mode  = $argv[2] ?? '';
$pdo = db();
$st = $pdo->prepare('SELECT id, name, status, next_checkin FROM users WHERE LOWER(email) = ?');
$st->execute([$email]);
$u = $st->fetch();

if ($mode === 'create') {
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) exit('Give a valid e-mail.' . PHP_EOL);
    if (!$u) {
        $pdo->prepare("INSERT INTO users (name, email, password_hash, role, status, checkin_interval, last_checkin, next_checkin)
                       VALUES (?, ?, ?, 'owner', 'ACTIVE', 30, NOW(), NOW() + INTERVAL 1 DAY)")
            ->execute(['Namra Malik', $email, password_hash('Demo@12345', PASSWORD_DEFAULT)]);
        echo "Account created. Login e-mail: $email   Password: Demo@12345" . PHP_EOL;
    } else {
        echo "Account already exists (id {$u['id']})." . PHP_EOL;
    }
    $st->execute([$email]);
    $u = $st->fetch();
    $uid = (int)$u['id'];
    [$where, $params] = owner_where('trusted_contacts', $uid);
    $st2 = $pdo->prepare("SELECT COUNT(*) FROM trusted_contacts WHERE $where");
    $st2->execute($params);
    if ((int)$st2->fetchColumn() === 0) {
        [$local, $domain] = explode('@', $email, 2);
        foreach ([['Contact A', 'a'], ['Contact B', 'b']] as [$n, $tag]) {
            $pdo->prepare('INSERT INTO trusted_contacts (owner_id, user_id, name, email, relationship) VALUES (?, ?, ?, ?, ?)')
                ->execute([$uid, $uid, $n, "$local+$tag@$domain", 'Friend']);
        }
        echo "Added 2 trusted contacts: $local+a@$domain and $local+b@$domain (both arrive in your inbox)." . PHP_EOL;
    } else {
        echo "Trusted contacts already exist - left unchanged." . PHP_EOL;
    }
    exit(0);
}

if (!$u) exit("No user with e-mail '$email'. Run:  php api\\demo_helper.php $email create" . PHP_EOL);
$uid = (int)$u['id'];
[$where, $params] = owner_where('trusted_contacts', $uid);

if ($mode === 'reset') {
    $pdo->prepare("UPDATE users SET status='ACTIVE', next_checkin = NOW() + INTERVAL 1 DAY WHERE id=?")->execute([$uid]);
    $pdo->prepare("UPDATE trusted_contacts SET has_confirmed = 0 WHERE $where")->execute($params);
    $pdo->prepare("DELETE FROM audit_log WHERE user_id=? AND action IN ('Check-in Reminder Sent','Check-in Reminder Failed','Release Pending Notice','Contact Accepted Release','Vault Released','Release Drill')")->execute([$uid]);
    echo "Reset done: status ACTIVE, demo history cleared." . PHP_EOL;
} elseif ($mode === 'late1' || $mode === 'late5') {
    $d = $mode === 'late1' ? 1 : 5;
    $pdo->prepare("UPDATE users SET status='ACTIVE', next_checkin = NOW() - INTERVAL $d DAY WHERE id=?")->execute([$uid]);
    echo "Check-in is now $d day(s) overdue. Now run: C:\\xampp\\php\\php.exe api\\release_check.php" . PHP_EOL;
} elseif ($mode === 'proof') {
    $st = $pdo->prepare('SELECT status, next_checkin FROM users WHERE id=?'); $st->execute([$uid]); $r = $st->fetch();
    echo "Owner: {$u['name']} | STATUS: {$r['status']} | next check-in: {$r['next_checkin']}" . PHP_EOL . PHP_EOL . "Trusted contacts:" . PHP_EOL;
    $st = $pdo->prepare("SELECT name, email, has_confirmed FROM trusted_contacts WHERE $where"); $st->execute($params);
    foreach ($st->fetchAll() as $c) echo "  - {$c['name']} <{$c['email']}> accepted: " . ($c['has_confirmed'] ? 'YES' : 'no') . PHP_EOL;
    echo PHP_EOL . "Audit log (latest first):" . PHP_EOL;
    $st = $pdo->prepare('SELECT created_at, action, details FROM audit_log WHERE user_id=? ORDER BY id DESC LIMIT 15'); $st->execute([$uid]);
    foreach ($st->fetchAll() as $a) echo "  {$a['created_at']}  {$a['action']}  {$a['details']}" . PHP_EOL;
} else {
    echo "Usage: php api\\demo_helper.php EMAIL reset|late1|late5|proof" . PHP_EOL;
}
