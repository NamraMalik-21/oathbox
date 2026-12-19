<?php
/**
 * OathBox - Release Check (run by Windows Task Scheduler, terminal only).
 *   1) Owner missed check-in -> owner gets a reminder e-mail every day (grace period)
 *   2) Grace period over     -> owner gets a FINAL notice + every trusted contact gets an
 *                               "Accept release" e-mail (status becomes PENDING)
 *   3) Contacts accept       -> handled by confirm_release.php (status RELEASED + e-mails)
 */
if (PHP_SAPI !== 'cli') { http_response_code(403); exit('Run this from the terminal.'); }
require __DIR__ . '/_bootstrap.php';
require_once __DIR__ . '/mail.php';
require_once __DIR__ . '/release_lib.php';

function logged_today(PDO $pdo, int $uid, string $action): bool
{
    $st = $pdo->prepare('SELECT 1 FROM audit_log WHERE user_id = ? AND action = ? AND DATE(created_at) = CURDATE() LIMIT 1');
    $st->execute([$uid, $action]);
    return (bool)$st->fetchColumn();
}

function logged_since(PDO $pdo, int $uid, string $action, string $since): bool
{
    $st = $pdo->prepare('SELECT 1 FROM audit_log WHERE user_id = ? AND action = ? AND created_at >= ? LIMIT 1');
    $st->execute([$uid, $action, $since]);
    return (bool)$st->fetchColumn();
}

$pdo = db();
$now = time();
$ownerMails = 0; $contactMails = 0; $checked = 0;

$owners = $pdo->query("SELECT id, name, email, status, next_checkin FROM users
                       WHERE role = 'owner' AND is_banned = 0 AND next_checkin IS NOT NULL")->fetchAll();

foreach ($owners as $u) {
    $checked++;
    $uid    = (int)$u['id'];
    $status = strtoupper((string)$u['status']);
    if ($status === 'RELEASED') continue;

    $next     = strtotime((string)$u['next_checkin']);
    $graceEnd = $next + GRACE_DAYS * 86400;
    $name     = $u['name'] ?: $u['email'];
    [$where, $params] = owner_where('trusted_contacts', $uid);

    // Owner is fine (checked in) -> back to ACTIVE, forget old confirmations
    if ($now < $next) {
        if ($status !== 'ACTIVE') {
            $pdo->prepare("UPDATE users SET status = 'ACTIVE' WHERE id = ?")->execute([$uid]);
            $pdo->prepare("UPDATE trusted_contacts SET has_confirmed = 0 WHERE $where")->execute($params);
        }
        continue;
    }

    $newStatus = ($now < $graceEnd) ? 'GRACE' : 'PENDING';

    // ---- 1) daily reminder to the owner (grace period) ----
    if ($newStatus === 'GRACE' && !logged_today($pdo, $uid, 'Check-in Reminder Sent')) {
        $daysLeft = max(1, (int)ceil(($graceEnd - $now) / 86400));
        $html = mail_template('You did not check in today',
            '<p>Hello <b>' . esc($name) . '</b>,</p>'
            . '<p>Your OathBox check-in was due on <b>' . esc($u['next_checkin']) . '</b> and has not been done.</p>'
            . '<p>If you do not check in within <b>' . $daysLeft . ' day(s)</b>, your trusted contacts will be asked to release your vault.</p>'
            . '<p><a href="' . SITE_URL . '/login" style="background:#8057FF;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Log in and check in now</a></p>');
        [$ok, $err] = send_mail($u['email'], (string)$name, 'Reminder: check-in missed - OathBox', $html);
        if ($ok) { $ownerMails++; audit($pdo, $uid, 'Check-in Reminder Sent', 'Daily reminder e-mailed to owner'); }
        else     { audit($pdo, $uid, 'Check-in Reminder Failed', cut($err, 200)); }
    }

    // ---- 2) grace over -> final notice to owner + "accept release" e-mail to contacts (once) ----
    if ($newStatus === 'PENDING'
        && !logged_since($pdo, $uid, 'Release Pending Notice', date('Y-m-d H:i:s', $next))) {

        $pdo->prepare("UPDATE trusted_contacts SET has_confirmed = 0 WHERE $where")->execute($params);

        $html = mail_template('FINAL notice - vault release started',
            '<p>Hello <b>' . esc($name) . '</b>,</p>'
            . '<p>Your grace period is over. Your trusted contacts are now being asked to release your vault.</p>'
            . '<p>If you are fine, check in immediately to stop the release:</p>'
            . '<p><a href="' . SITE_URL . '/login" style="background:#8057FF;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Log in and check in now</a></p>');
        [$ok] = send_mail($u['email'], (string)$name, 'FINAL NOTICE - vault release started - OathBox', $html);
        if ($ok) $ownerMails++;

        $st = $pdo->prepare("SELECT id, name, email FROM trusted_contacts WHERE $where ORDER BY id");
        $st->execute($params);
        $sent = 0;
        foreach ($st->fetchAll() as $c) {
            $link = confirm_link($uid, (int)$c['id']);
            $html = mail_template('Action needed - vault release',
                '<p>Hello <b>' . esc($c['name']) . '</b>,</p>'
                . '<p><b>' . esc($name) . '</b> missed their OathBox check-in and the grace period has ended.</p>'
                . '<p>If you believe they are truly unreachable, please accept the release. The vault is released when '
                . min(NEED_CONFIRMS, 99) . ' trusted contact(s) accept.</p>'
                . '<p><a href="' . $link . '" style="background:#8057FF;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold">Accept vault release</a></p>'
                . '<p style="color:#888;font-size:12px">If you think this is a mistake, simply ignore this e-mail.</p>');
            [$ok] = send_mail($c['email'], (string)$c['name'], 'Vault release - please accept - ' . $name, $html);
            if ($ok) { $sent++; $contactMails++; }
        }
        audit($pdo, $uid, 'Release Pending Notice', "Grace ended; final notice to owner; e-mailed $sent trusted contact(s).");
    }

    if ($newStatus !== $status) {
        $pdo->prepare('UPDATE users SET status = ? WHERE id = ?')->execute([$newStatus, $uid]);
    }
}

echo "Release check done. Owners checked: $checked | owner e-mails: $ownerMails | contact e-mails: $contactMails" . PHP_EOL;
