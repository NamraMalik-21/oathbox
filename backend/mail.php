<?php
/**
 * OathBox - sends real e-mails through your SMTP account (Gmail) using PHPMailer.
 * Your Gmail address + App Password live in  api/mail_settings.php
 * (created for you by:  php api/setup_mail.php)
 */
require_once __DIR__ . '/PHPMailer/PHPMailer.php';
require_once __DIR__ . '/PHPMailer/SMTP.php';
require_once __DIR__ . '/PHPMailer/Exception.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception as MailException;

/** @return array [bool $sent, string $errorMessage] */
function send_mail(string $toEmail, string $toName, string $subject, string $html): array
{
    $file = __DIR__ . '/mail_settings.php';
    if (!is_file($file)) {
        return [false, 'E-mail is not set up yet. Run: C:\\xampp\\php\\php.exe C:\\xampp\\htdocs\\oathbox\\api\\setup_mail.php'];
    }
    $s = require $file;

    $mail = new PHPMailer(true);
    try {
        $mail->isSMTP();
        $mail->Host     = $s['host'] ?? 'smtp.gmail.com';
        $mail->Port     = (int)($s['port'] ?? 587);
        $mail->SMTPAuth = !empty($s['auth']);
        if ($mail->SMTPAuth) {
            $mail->Username = $s['username'] ?? '';
            $mail->Password = $s['password'] ?? '';
        }
        $secure = $s['secure'] ?? 'tls';
        if ($secure === '') {
            $mail->SMTPSecure  = '';
            $mail->SMTPAutoTLS = false;
        } else {
            $mail->SMTPSecure = $secure;
        }
        $mail->Timeout  = 15;
        $mail->CharSet  = 'UTF-8';
        $mail->setFrom($s['from_email'] ?? ($s['username'] ?? ''), $s['from_name'] ?? 'OathBox');
        $mail->addAddress($toEmail, $toName);
        $mail->isHTML(true);
        $mail->Subject = $subject;
        $mail->Body    = $html;
        $mail->AltBody = trim(html_entity_decode(strip_tags(str_replace(['<br>', '<br/>', '</p>'], "\n", $html))));
        $mail->send();
        return [true, ''];
    } catch (MailException $e) {
        $err = $mail->ErrorInfo ?: $e->getMessage();
        if (PHP_SAPI !== 'cli') error_log('OathBox mail error: ' . $err);
        return [false, $err];
    } catch (Throwable $e) {
        if (PHP_SAPI !== 'cli') error_log('OathBox mail error: ' . $e->getMessage());
        return [false, $e->getMessage()];
    }
}

/** Common look for all OathBox e-mails. */
function mail_template(string $title, string $bodyHtml): string
{
    return '<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:auto;border:1px solid #e5e5ef;border-radius:12px;overflow:hidden">'
         . '<div style="background:#8057FF;color:#fff;padding:18px 24px;font-size:20px;font-weight:bold">OathBox</div>'
         . '<div style="padding:24px;color:#222;line-height:1.6">'
         . '<h2 style="margin-top:0">' . $title . '</h2>' . $bodyHtml
         . '<p style="color:#888;font-size:12px;margin-top:28px">This message was sent by OathBox.</p>'
         . '</div></div>';
}
