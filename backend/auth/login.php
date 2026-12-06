<?php
require_once __DIR__ . "/../config.php";
setCORS();
if ($_SERVER["REQUEST_METHOD"] !== "POST") jsonErr("Method not allowed",405);
$b = getBody();
$email = trim($b["email"] ?? "");
$pass  = $b["password"] ?? "";
if (!$email || !$pass) jsonErr("Email dan password wajib diisi");
$db = getDB();
$st = $db->prepare("SELECT * FROM users WHERE email = ? LIMIT 1");
$st->execute([$email]);
$user = $st->fetch();
if (!$user || !password_verify($pass,$user["password_hash"])) jsonErr("Email atau password salah",401);
if (!$user["is_approved"] && $user["role"] !== "admin") jsonErr("Akun belum disetujui admin",403);
$token = jwtSign(["id"=>$user["id"],"email"=>$user["email"],"role"=>$user["role"],"name"=>$user["full_name"]]);
jsonOk(["token"=>$token,"user"=>["id"=>$user["id"],"email"=>$user["email"],"role"=>$user["role"],"full_name"=>$user["full_name"]]]);
