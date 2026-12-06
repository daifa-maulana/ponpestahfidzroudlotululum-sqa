<?php
require_once __DIR__ . "/../config.php";
setCORS();
$u = authRequired();
$st = getDB()->prepare("SELECT id,email,full_name,role,is_approved FROM users WHERE id=?");
$st->execute([$u["id"]]);
$profile = $st->fetch();
if (!$profile) jsonErr("User tidak ditemukan",404);
jsonOk($profile);
