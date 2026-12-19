<?php
require __DIR__ . '/../_bootstrap.php';
$method = require_method('GET', 'POST');
$pdo = db();
$u   = current_user($pdo);
$uid = (int)$u['id'];

if ($method === 'GET') {
    [$where, $params] = owner_where('vault_items', $uid);
    $st = $pdo->prepare("SELECT id, title, content, category, created_at FROM vault_items
                         WHERE $where ORDER BY created_at DESC, id DESC");
    $st->execute($params);
    json_out($st->fetchAll());
}

// ---- POST: delete or add ----
if (field('action', 20) === 'delete') {
    $id = (int)(body()['item_id'] ?? 0);
    if ($id <= 0) fail('Missing item.');
    [$where, $params] = owner_where('vault_items', $uid);
    $st = $pdo->prepare("SELECT title FROM vault_items WHERE id = ? AND $where");
    $st->execute(array_merge([$id], $params));
    $row = $st->fetch();
    if (!$row) fail('Item not found.', 404);
    $pdo->prepare("DELETE FROM vault_items WHERE id = ? AND $where")->execute(array_merge([$id], $params));
    audit($pdo, $uid, 'Deleted Vault Item', (string)$row['title']);
    json_out(['success' => true]);
}

$title   = field('title', 255);
$content = field('content', 60000);
$type    = field('type', 50) ?: 'General';
if ($title === '') fail('Title is required.');

$cols = ['user_id', 'title', 'category', 'content'];
$vals = [$uid, $title, $type, $content];
if (has_col('vault_items', 'owner_id')) { $cols[] = 'owner_id'; $vals[] = $uid; }

$sql = 'INSERT INTO vault_items (' . implode(', ', $cols) . ') VALUES (' . implode(', ', array_fill(0, count($cols), '?')) . ')';
$pdo->prepare($sql)->execute($vals);
$id = (int)$pdo->lastInsertId();
audit($pdo, $uid, 'Added Vault Item', $title);

json_out(['success' => true, 'id' => $id, 'message' => 'Saved'], 201);
