<?php
// Open http://localhost/oathbox/api/health.php in the browser to check the backend is alive.
require __DIR__ . '/_bootstrap.php';
$pdo = db();
$tables = $pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
json_out([
    'ok'       => true,
    'database' => DB_NAME,
    'tables'   => $tables,
    'users'    => (int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn(),
]);
