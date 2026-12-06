<?php
require_once __DIR__ . "/../../config.php";
setCORS();
$u = authRequired();
$db = getDB();

$st = $db->prepare("SELECT id, email, role, full_name, phone, is_approved FROM users WHERE id = ? LIMIT 1");
$st->execute([$u["id"]]);
$user = $st->fetch();

if (!$user) {
    jsonErr("User tidak ditemukan", 404);
}

jsonOk($user);
