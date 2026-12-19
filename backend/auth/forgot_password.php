<?php
require __DIR__ . '/../_bootstrap.php';
require_once __DIR__ . '/../mail.php';
require_method('POST');
$pdo = db();

$email = strtolower(field('email', 190));
$msg   = 'If that email is registered, a 6-digit reset code has been sent to it.';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) json_out(['success' => true, 'message' => $msg]);

$st = $pdo->prepare('SELECT id, name FROM users WHERE LOWER(email) = ? LIMIT 1');
$st->execute([$email]);
$u = $st->fetch();

$out = ['success' => true, 'message' => $msg];
if ($u) {
    $code = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    $pdo->prepare('UPDATE users SET reset_token = ?, reset_expires = DATE_ADD(NOW(), INTERVAL 15 MINUTE) WHERE id = ?')
        ->execute([$code, $u['id']]);

    $html = mail_template(
        'Reset your password',
        '<p>Hello <b>' . htmlspecialchars((string)$u['name'], ENT_QUOTES, 'UTF-8') . '</b>,</p>'
        . '<p>Your OathBox password reset code is:</p>'
        . '<p style="font-size:34px;font-weight:bold;letter-spacing:8px;color:#8057FF;margin:12px 0">' . $code . '</p>'
        . '<p>This code expires in 15 minutes. If you did not ask for it, you can safely ignore this e-mail.</p>'
    );
    [$sent, $err] = send_mail($email, (string)$u['name'], 'Your OathBox password reset code', $html);

    if ($sent) {
        audit($pdo, (int)$u['id'], 'Password Reset Requested', 'Reset code sent by e-mail');
    } else {
        audit($pdo, (int)$u['id'], 'Password Reset Email Failed', cut($err, 200));
        if (!SHOW_RESET_CODE) fail('The reset e-mail could not be sent: ' . $err, 500);
    }
    if (SHOW_RESET_CODE) $out['demo_token'] = $code;   // demo mode only
}
json_out($out);
