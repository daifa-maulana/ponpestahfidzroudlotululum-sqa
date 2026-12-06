<?php
require_once __DIR__ . "/../../config.php";
setCORS();
$db = getDB();

if (method() !== "POST") {
    jsonErr("Method tidak diizinkan", 405);
}

$body = getBody();
$email = trim($body["email"] ?? "");
$password = $body["password"] ?? "";
$fullName = trim($body["full_name"] ?? $body["name"] ?? "");
$role = $body["role"] ?? "wali";
$phone = trim($body["phone"] ?? "");

if (!$email || !$password || !$fullName) {
    jsonErr("Email, password, dan nama lengkap wajib diisi", 400);
}

if (!in_array($role, ["wali", "pengajar", "pengurus"])) {
    $role = "wali";
}

$st = $db->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
$st->execute([$email]);
if ($st->fetch()) {
    jsonErr("Email sudah terdaftar. Silakan login atau gunakan email lain.", 409);
}

$newId = uuid();
$pwdHash = password_hash($password, PASSWORD_BCRYPT);
// Wali or pengajar require admin approval
$isApproved = ($role === "wali") ? 1 : 0;

$ins = $db->prepare("INSERT INTO users (id, email, password_hash, role, full_name, phone, is_approved) VALUES (?, ?, ?, ?, ?, ?, ?)");
$ins->execute([$newId, $email, $pwdHash, $role, $fullName, $phone, $isApproved]);

$token = jwtSign([
    "id" => $newId,
    "email" => $email,
    "role" => $role,
    "full_name" => $fullName,
]);

jsonOk([
    "message" => "Registrasi berhasil",
    "token" => $token,
    "user" => [
        "id" => $newId,
        "email" => $email,
        "role" => $role,
        "full_name" => $fullName,
        "is_approved" => (bool)$isApproved
    ]
], 201);
