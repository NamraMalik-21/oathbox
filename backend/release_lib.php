<?php
/** OathBox - shared settings + helpers for the release flow. */
const GRACE_DAYS    = 3;                                   // days after the missed check-in before release starts
const NEED_CONFIRMS = 2;                                   // contacts that must accept (or all of them, if fewer)
const SITE_URL      = 'http://localhost/oathbox-app';             // your React site (npm run dev)
const CONFIRM_BASE  = 'http://localhost/oathbox/api';      // your PHP backend (XAMPP)

function release_secret(): string
{
    $f = __DIR__ . '/release_secret.php';
    if (!is_file($f)) file_put_contents($f, "<?php\nreturn '" . bin2hex(random_bytes(32)) . "';\n");
    return (string)(require $f);
}

function confirm_token(int $uid, int $cid): string
{
    return hash_hmac('sha256', $uid . '|' . $cid, release_secret());
}

function confirm_link(int $uid, int $cid): string
{
    return CONFIRM_BASE . '/confirm_release.php?o=' . $uid . '&c=' . $cid . '&t=' . confirm_token($uid, $cid);
}

function esc($t): string { return htmlspecialchars((string)$t, ENT_QUOTES, 'UTF-8'); }
