<?php
/**
 * One-time e-mail setup for OathBox.   Run in the terminal:
 *     C:\xampp\php\php.exe C:\xampp\htdocs\oathbox\api\setup_mail.php
 * It finds the Gmail + App Password you already use in your old project
 * (mailer.php), saves them to api/mail_settings.php, and sends a test e-mail.
 * Use  --ask  to type a different Gmail / App Password instead.
 */
if (PHP_SAPI !== 'cli') { http_response_code(403); exit('Run this from the terminal.'); }
require __DIR__ . '/mail.php';

function say(string $t): void { echo $t . PHP_EOL; }

$ask  = in_array('--ask', $argv ?? [], true);
$home = getenv('USERPROFILE') ?: getenv('HOME') ?: '';
$roots = array_filter(array_unique(array_merge(
    (getenv('OATHBOX_MAIL_SEARCH') ? explode(PATH_SEPARATOR, getenv('OATHBOX_MAIL_SEARCH')) : []),
    [$home . DIRECTORY_SEPARATOR . 'Downloads', 'C:\\xampp\\htdocs', $home . DIRECTORY_SEPARATOR . 'Desktop', $home . DIRECTORY_SEPARATOR . 'Documents']
)), 'is_dir');

function find_old_credentials(array $roots): ?array
{
    $order = ['mailer.php' => 0, 'forgot_password.php' => 1, 'mail_config.php' => 2];
    $found = [];
    foreach ($roots as $root) {
        try {
            $it = new RecursiveIteratorIterator(
                new RecursiveCallbackFilterIterator(
                    new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS),
                    function ($cur) {
                        $n = $cur->getFilename();
                        return !($cur->isDir() && in_array($n, ['node_modules', '.git', 'vendor', 'dist', 'uploads', 'PHPMailer'], true));
                    }
                ),
                RecursiveIteratorIterator::LEAVES_ONLY
            );
            $it->setMaxDepth(4);
            foreach ($it as $f) {
                $name = $f->getFilename();
                if (isset($order[$name]) && stripos($f->getPathname(), 'oathbox' . DIRECTORY_SEPARATOR . 'api') === false) {
                    $found[] = [$order[$name], $f->getPathname()];
                }
            }
        } catch (Throwable $e) { /* skip unreadable folder */ }
    }
    usort($found, fn($a, $b) => $a[0] <=> $b[0]);
    foreach ($found as [, $path]) {
        $src = (string)file_get_contents($path);
        if (preg_match('/^\s*\$mail->Username\s*=\s*\'([^\']+)\'/m', $src, $u)
            && preg_match('/^\s*\$mail->Password\s*=\s*\'([^\']+)\'/m', $src, $p)) {
            $pw = preg_replace('/\s+/', '', $p[1]);
            if (filter_var($u[1], FILTER_VALIDATE_EMAIL) && preg_match('/^[A-Za-z]{16}$/', $pw)) {
                $host = preg_match('/^\s*\$mail->Host\s*=\s*\'([^\']+)\'/m', $src, $h) ? $h[1] : 'smtp.gmail.com';
                return ['username' => $u[1], 'password' => $pw, 'host' => $host, 'from' => $path];
            }
        }
    }
    return null;
}

say('');
say('=== OathBox e-mail setup ===');

$cred = $ask ? null : find_old_credentials($roots);
if ($cred) {
    say('Found your existing e-mail settings in: ' . $cred['from']);
    say('Gmail account: ' . $cred['username']);
} else {
    say($ask ? 'Type your details:' : 'Could not find your old e-mail settings, so please type them:');
    echo 'Gmail address: ';
    $u = trim((string)fgets(STDIN));
    echo 'Gmail App Password (16 letters, spaces are fine): ';
    $p = preg_replace('/\s+/', '', trim((string)fgets(STDIN)));
    if (!filter_var($u, FILTER_VALIDATE_EMAIL) || !preg_match('/^[A-Za-z]{16}$/', $p)) {
        say('');
        say('That does not look right. The App Password must be 16 letters (not your normal Gmail password).');
        say('Create one at: https://myaccount.google.com/apppasswords');
        exit(1);
    }
    $cred = ['username' => $u, 'password' => $p, 'host' => 'smtp.gmail.com'];
}

$settings = [
    'host'       => $cred['host'],
    'port'       => 587,
    'secure'     => 'tls',
    'auth'       => true,
    'username'   => $cred['username'],
    'password'   => $cred['password'],
    'from_email' => $cred['username'],
    'from_name'  => 'OathBox',
];
$out = "<?php\n// Created by setup_mail.php - keep this file private.\nreturn " . var_export($settings, true) . ";\n";
if (file_put_contents(__DIR__ . '/mail_settings.php', $out) === false) {
    say('ERROR: could not write api/mail_settings.php');
    exit(1);
}
say('Saved: api/mail_settings.php');
say('');
say('Sending a test e-mail to ' . $cred['username'] . ' ...');

[$ok, $err] = send_mail($cred['username'], 'OathBox', 'OathBox e-mail test',
    mail_template('E-mail is working', '<p>Great news - OathBox can now send real e-mails from your account.</p>'));

if ($ok) {
    say('SUCCESS: test e-mail sent. Check the inbox of ' . $cred['username'] . ' (also Spam).');
    say('Password-reset codes and release-drill notices will now be e-mailed.');
    exit(0);
}
say('FAILED to send: ' . $err);
say('');
say('Common fixes:');
say(' - The App Password must be a Google "App Password" (16 letters), not your Gmail login password.');
say(' - 2-Step Verification must be ON for that Gmail account.');
say(' - Make sure you are connected to the internet.');
say(' - To enter new details run this again with --ask at the end.');
exit(1);
