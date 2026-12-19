<?php
/**
 * OathBox API - shared setup.
 * Every file in this /api folder loads this one first.
 * It handles: database connection, CORS (lets the React site talk to PHP),
 * login-token checking, and a few helper functions.
 */

// ===================== SETTINGS (change only if needed) =====================
const DB_HOST = 'localhost';
const DB_NAME = 'oathbox';     // <- your backend database
const DB_USER = 'root';
const DB_PASS = '';            // XAMPP default is an empty password

// Reset codes are sent by e-mail (see mail.php / mail_settings.php).
// true = ALSO show the code in a pop-up on the website (old demo behaviour, not secure).
const SHOW_RESET_CODE = false;

// true = a Release Drill also e-mails your trusted contacts a clearly-marked "practice" notice.
const MAIL_ON_DRILL = true;

// false = a trusted contact can open the vault with the correct passphrase any time (good for demos)
// true  = contacts can only open it after the vault status is RELEASED
const REQUIRE_RELEASE_FOR_PORTAL = false;

const TOKEN_DAYS = 7;          // how long a login stays valid
// ============================================================================

if (basename($_SERVER['SCRIPT_NAME'] ?? '') === '_bootstrap.php') { http_response_code(404); exit; }

ini_set('display_errors', '0');
error_reporting(E_ALL);

// ---- CORS: allow the React dev site (localhost / 127.0.0.1 on any port) ----
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && preg_match('#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#', $origin)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}
header('Access-Control-Allow-Headers: Content-Type, X-OathBox-Token');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Max-Age: 600');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }

// ---- Always answer with JSON, even when something goes wrong ----
set_exception_handler(function (Throwable $e) {
    error_log('OathBox API error: ' . $e->getMessage());
    if (!headers_sent()) http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error: ' . $e->getMessage()]);
});
register_shutdown_function(function () {
    $e = error_get_last();
    if ($e && in_array($e['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true)) {
        if (!headers_sent()) http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Server error: ' . $e['message']]);
    }
});

// ============================ small helpers ============================
function json_out($data, int $code = 200): void
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function fail(string $message, int $code = 400): void
{
    json_out(['success' => false, 'message' => $message], $code);
}

function require_method(string ...$allowed): string
{
    $m = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (!in_array($m, $allowed, true)) fail('Method not allowed.', 405);
    return $m;
}

function body(): array
{
    static $b = null;
    if ($b === null) {
        $raw = file_get_contents('php://input');
        $j = json_decode($raw ?: '', true);
        $b = is_array($j) ? $j : $_POST;
    }
    return $b;
}

function cut(string $s, int $n): string
{
    return function_exists('mb_substr') ? mb_substr($s, 0, $n) : substr($s, 0, $n);
}

/** Text field from the request body, trimmed and length-limited. */
function field(string $k, int $max = 255): string
{
    $v = body()[$k] ?? '';
    return is_scalar($v) ? cut(trim((string)$v), $max) : '';
}

/** Like field() but untouched (for passwords). */
function raw_field(string $k, int $max = 255): string
{
    $v = body()[$k] ?? '';
    return is_scalar($v) ? substr((string)$v, 0, $max) : '';
}

// ============================ database ============================
function db(): PDO
{
    static $pdo = null;
    if ($pdo) return $pdo;

    $opts = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];
    try {
        $pdo = new PDO('mysql:host=' . DB_HOST . ';charset=utf8mb4', DB_USER, DB_PASS, $opts);
    } catch (PDOException $e) {
        fail('Cannot connect to MySQL. Is MySQL started in XAMPP? (' . $e->getMessage() . ')', 500);
    }
    try {
        $pdo->exec('CREATE DATABASE IF NOT EXISTS `' . DB_NAME . '` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    } catch (PDOException $e) { /* database probably already exists */ }
    $pdo->exec('USE `' . DB_NAME . '`');

    ensure_schema($pdo);
    return $pdo;
}

$OB_COLS = [];

function has_col(string $table, string $col): bool
{
    global $OB_COLS;
    return in_array($col, $OB_COLS[$table] ?? [], true);
}

/**
 * Makes sure the 4 core tables exist and have every column this API needs.
 * Existing data is never deleted. Old NOT NULL columns that this API does not
 * fill in are relaxed so that inserts cannot fail on them.
 */
function ensure_schema(PDO $pdo): void
{
    global $OB_COLS;
    $tail = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';

    $pdo->exec("CREATE TABLE IF NOT EXISTS users (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(190) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('owner','contact','admin') NOT NULL DEFAULT 'owner',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id), UNIQUE KEY uq_users_email (email)
    ) $tail");
    $pdo->exec("CREATE TABLE IF NOT EXISTS vault_items (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        user_id INT UNSIGNED NOT NULL DEFAULT 0,
        title VARCHAR(255) NOT NULL,
        category VARCHAR(50) NOT NULL DEFAULT 'General',
        content TEXT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id), KEY idx_vault_items_user (user_id)
    ) $tail");
    $pdo->exec("CREATE TABLE IF NOT EXISTS trusted_contacts (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        owner_id INT UNSIGNED NULL DEFAULT NULL,
        user_id INT UNSIGNED NOT NULL DEFAULT 0,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(190) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id), KEY idx_tc_owner (owner_id), KEY idx_tc_user (user_id)
    ) $tail");
    $pdo->exec("CREATE TABLE IF NOT EXISTS audit_log (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        user_id INT UNSIGNED NULL DEFAULT NULL,
        action VARCHAR(100) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id), KEY idx_audit_user (user_id)
    ) $tail");

    $want = [
        'users' => [
            'status'            => "VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'",
            'email_verified'    => 'TINYINT(1) NOT NULL DEFAULT 1',
            'checkin_interval'  => 'INT NOT NULL DEFAULT 30',
            'last_checkin'      => 'DATETIME NULL DEFAULT NULL',
            'next_checkin'      => 'DATETIME NULL DEFAULT NULL',
            'reset_token'       => 'VARCHAR(64) NULL DEFAULT NULL',
            'reset_expires'     => 'DATETIME NULL DEFAULT NULL',
            'passphrase_hash'   => 'VARCHAR(255) NULL DEFAULT NULL',
            'duress_pin_hash'   => 'VARCHAR(255) NULL DEFAULT NULL',
            'api_token'         => 'CHAR(64) NULL DEFAULT NULL',
            'api_token_expires' => 'DATETIME NULL DEFAULT NULL',
            'is_banned'         => 'TINYINT(1) NOT NULL DEFAULT 0',
            'created_at'        => 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP',
        ],
        'vault_items' => [
            'user_id'        => 'INT UNSIGNED NOT NULL DEFAULT 0',
            'category'       => "VARCHAR(50) NOT NULL DEFAULT 'General'",
            'content'        => 'TEXT NULL',
            'trusted_person' => 'VARCHAR(255) NULL DEFAULT NULL',
            'created_at'     => 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP',
        ],
        'trusted_contacts' => [
            'owner_id'      => 'INT UNSIGNED NULL DEFAULT NULL',
            'user_id'       => 'INT UNSIGNED NOT NULL DEFAULT 0',
            'relationship'  => 'VARCHAR(100) NULL DEFAULT NULL',
            'relation'      => 'VARCHAR(100) NULL DEFAULT NULL',
            'has_confirmed' => 'TINYINT(1) NOT NULL DEFAULT 0',
            'created_at'    => 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP',
        ],
        'audit_log' => [
            'user_id'    => 'INT UNSIGNED NULL DEFAULT NULL',
            'details'    => 'TEXT NULL',
            'created_at' => 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP',
        ],
    ];

    $load = function () use ($pdo) {
        return $pdo->query(
            "SELECT TABLE_NAME AS t, COLUMN_NAME AS c, IS_NULLABLE AS n, COLUMN_DEFAULT AS d,
                    COLUMN_KEY AS k, EXTRA AS e, COLUMN_TYPE AS ct
             FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA = DATABASE()
               AND TABLE_NAME IN ('users','vault_items','trusted_contacts','audit_log')"
        )->fetchAll();
    };

    $rows = $load();
    $have = [];
    foreach ($rows as $r) $have[$r['t']][] = $r['c'];

    $added = false;
    foreach ($want as $table => $cols) {
        foreach ($cols as $col => $def) {
            if (!in_array($col, $have[$table] ?? [], true)) {
                $pdo->exec("ALTER TABLE `$table` ADD COLUMN `$col` $def");
                $added = true;
            }
        }
    }
    if ($added) $rows = $load();

    // Old NOT NULL columns without a default would break inserts: make them optional.
    $keep = ['name', 'email', 'password_hash', 'role', 'title', 'owner_id', 'user_id', 'action'];
    foreach ($rows as $r) {
        if ($r['n'] === 'NO' && $r['d'] === null && $r['k'] !== 'PRI'
            && stripos((string)$r['e'], 'auto_increment') === false
            && stripos((string)$r['e'], 'generated') === false
            && !in_array($r['c'], $keep, true)) {
            try {
                $pdo->exec("ALTER TABLE `{$r['t']}` MODIFY `{$r['c']}` {$r['ct']} NULL DEFAULT NULL");
            } catch (PDOException $e) { /* leave as is */ }
        }
    }

    $OB_COLS = [];
    foreach ($rows as $r) $OB_COLS[$r['t']][] = $r['c'];
}

/** WHERE-part that matches a row to its owner, whichever owner column(s) the table has. */
function owner_where(string $table, int $uid, string $alias = ''): array
{
    $p = $alias === '' ? '' : $alias . '.';
    $parts = [];
    $params = [];
    foreach (['user_id', 'owner_id'] as $c) {
        if (has_col($table, $c)) { $parts[] = "{$p}{$c} = ?"; $params[] = $uid; }
    }
    return ['(' . implode(' OR ', $parts) . ')', $params];
}

// ============================ login check ============================
function current_user(PDO $pdo): array
{
    $t = $_SERVER['HTTP_X_OATHBOX_TOKEN'] ?? '';
    if ($t === '' || strlen($t) > 200) fail('Please log in again.', 401);
    $st = $pdo->prepare('SELECT id, name, email, role, status, is_banned FROM users
                         WHERE api_token = ? AND api_token_expires > NOW() LIMIT 1');
    $st->execute([hash('sha256', $t)]);
    $u = $st->fetch();
    if (!$u) fail('Your session has expired. Please log in again.', 401);
    if ((int)$u['is_banned'] === 1) fail('This account has been suspended.', 403);
    return $u;
}

function require_admin(PDO $pdo): array
{
    $u = current_user($pdo);
    if (strtolower((string)$u['role']) !== 'admin') fail('Admin access required.', 403);
    return $u;
}

function audit(PDO $pdo, ?int $uid, string $action, string $details = ''): void
{
    try {
        $pdo->prepare('INSERT INTO audit_log (user_id, action, details) VALUES (?, ?, ?)')
            ->execute([$uid, cut($action, 100), $details]);
    } catch (Throwable $e) {
        error_log('audit failed: ' . $e->getMessage());
    }
}

/** Removes a user and everything that belongs to them. */
function delete_user_data(PDO $pdo, int $uid): void
{
    $pdo->beginTransaction();
    try {
        foreach (['vault_items' => ['user_id', 'owner_id'],
                  'trusted_contacts' => ['owner_id', 'user_id'],
                  'audit_log' => ['user_id']] as $table => $cols) {
            foreach ($cols as $c) {
                if (has_col($table, $c)) $pdo->prepare("DELETE FROM `$table` WHERE `$c` = ?")->execute([$uid]);
            }
        }
        // Other tables from the old project (best effort - ignored if columns differ)
        foreach ([['release_requests', 'owner_id'], ['releases', 'owner_id'],
                  ['checkins', 'user_id'], ['contact_vault_access', 'owner_id']] as [$t, $c]) {
            try { $pdo->prepare("DELETE FROM `$t` WHERE `$c` = ?")->execute([$uid]); } catch (PDOException $e) {}
        }
        $pdo->prepare('DELETE FROM users WHERE id = ?')->execute([$uid]);
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }
}
