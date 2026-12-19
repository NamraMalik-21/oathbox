<?php
require __DIR__ . '/_bootstrap.php';
require_method('POST');
$pdo = db();
$u   = current_user($pdo);
$uid = (int)$u['id'];
$action = field('action', 20);

if ($action === 'drill') {
    [$where, $params] = owner_where('trusted_contacts', $uid);
    $st = $pdo->prepare("SELECT name, email FROM trusted_contacts WHERE $where ORDER BY id");
    $st->execute($params);
    $contacts = $st->fetchAll();
    $n = count($contacts);

    $emailed = 0;
    $mailProblem = '';
    if (MAIL_ON_DRILL && $n > 0) {
        require_once __DIR__ . '/mail.php';
        $owner = $u['name'] ?: $u['email'];
        $h = fn($t) => htmlspecialchars((string)$t, ENT_QUOTES, 'UTF-8');
        foreach ($contacts as $c) {
            $html = mail_template(
                'Release drill - no action needed',
                '<p>Hello <b>' . $h($c['name']) . '</b>,</p>'
                . '<p><b>' . $h($owner) . '</b> has just run a <b>release drill</b> on OathBox.</p>'
                . '<p>This is only a practice run. <b>Nothing has been released and you do not need to do anything.</b></p>'
                . '<p>You are receiving this because you are one of their trusted contacts.</p>'
            );
            [$ok, $err] = send_mail($c['email'], $c['name'], 'Release drill (practice) - ' . $owner, $html);
            if ($ok) { $emailed++; } else { $mailProblem = $err; break; }   // stop at the first failure
        }
    }

    $details = "Simulated release drill with $n trusted contact(s); e-mailed $emailed. No data was released.";
    if ($mailProblem !== '') $details .= ' E-mail problem: ' . cut($mailProblem, 150);
    audit($pdo, $uid, 'Release Drill', $details);
    json_out(['success' => true, 'contacts' => $n, 'emails_sent' => $emailed, 'message' => 'Release drill completed.']);
}

// default: save passphrase / duress PIN
$pass = raw_field('passphrase', 200);
$pin  = raw_field('duress_pin', 50);
if ($pass === '' && $pin === '')        fail('Enter a passphrase or a duress PIN.');
if ($pass !== '' && strlen($pass) < 6)  fail('Passphrase must be at least 6 characters.');
if ($pin  !== '' && strlen($pin)  < 4)  fail('Duress PIN must be at least 4 characters.');

$st = $pdo->prepare('SELECT passphrase_hash, duress_pin_hash FROM users WHERE id = ?');
$st->execute([$uid]);
$cur = $st->fetch();

$same = 'The duress PIN must be different from the passphrase.';
if ($pass !== '' && $pin !== '' && $pass === $pin) fail($same);
if ($pass !== '' && $pin === '' && !empty($cur['duress_pin_hash']) && password_verify($pass, $cur['duress_pin_hash'])) fail($same);
if ($pin !== '' && $pass === '' && !empty($cur['passphrase_hash']) && password_verify($pin, $cur['passphrase_hash'])) fail($same);

$set = []; $vals = []; $what = [];
if ($pass !== '') { $set[] = 'passphrase_hash = ?';  $vals[] = password_hash($pass, PASSWORD_DEFAULT); $what[] = 'passphrase'; }
if ($pin  !== '') { $set[] = 'duress_pin_hash = ?';  $vals[] = password_hash($pin,  PASSWORD_DEFAULT); $what[] = 'duress PIN'; }
$vals[] = $uid;
$pdo->prepare('UPDATE users SET ' . implode(', ', $set) . ' WHERE id = ?')->execute($vals);
audit($pdo, $uid, 'Security Settings Updated', 'Updated: ' . implode(' and ', $what));

json_out(['success' => true, 'message' => 'Security settings saved.']);
