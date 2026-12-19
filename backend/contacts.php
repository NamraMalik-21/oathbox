<?php
require __DIR__ . '/_bootstrap.php';
$method = require_method('GET', 'POST');
$pdo = db();
$u   = current_user($pdo);
$uid = (int)$u['id'];
[$where, $params] = owner_where('trusted_contacts', $uid);

if ($method === 'GET') {
    $st = $pdo->prepare("SELECT id, name, email,
                                COALESCE(NULLIF(relationship, ''), relation) AS relationship,
                                has_confirmed, created_at
                         FROM trusted_contacts WHERE $where ORDER BY created_at DESC, id DESC");
    $st->execute($params);
    $rows = $st->fetchAll();
    foreach ($rows as &$r) $r['relation'] = $r['relationship'];
    unset($r);
    json_out($rows);
}

$name  = field('name', 100);
$email = strtolower(field('email', 190));
$rel   = field('relationship', 100);

if ($name === '')                               fail('Please enter the contact\'s name.');
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Please enter a valid email address.');
if ($email === strtolower((string)$u['email'])) fail('You cannot add yourself as a trusted contact.');

$st = $pdo->prepare("SELECT id FROM trusted_contacts WHERE $where AND LOWER(email) = ? LIMIT 1");
$st->execute(array_merge($params, [$email]));
if ($st->fetch()) fail('This contact is already in your list.', 409);

$cols = ['owner_id', 'user_id', 'name', 'email', 'relationship', 'has_confirmed'];
$vals = [$uid, $uid, $name, $email, $rel, 0];
if (has_col('trusted_contacts', 'relation')) { $cols[] = 'relation'; $vals[] = $rel; }

$sql = 'INSERT INTO trusted_contacts (' . implode(', ', $cols) . ') VALUES (' . implode(', ', array_fill(0, count($cols), '?')) . ')';
$pdo->prepare($sql)->execute($vals);
$id = (int)$pdo->lastInsertId();
audit($pdo, $uid, 'Added Trusted Contact', $name);

json_out(['success' => true, 'id' => $id, 'message' => 'Contact added'], 201);
