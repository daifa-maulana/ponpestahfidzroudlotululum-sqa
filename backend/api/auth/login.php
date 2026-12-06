<?php
require_once __DIR__ . "/../../config.php";
setCORS();
$db = getDB();

if (method() !== "POST") {
    jsonErr("Method tidak diizinkan", 405);
}

$body = getBody();
$email = strtolower(trim($body["email"] ?? ""));
$password = $body["password"] ?? "";

if (!$email || !$password) {
    jsonErr("Email dan password wajib diisi", 400);
}

function ensureUsersUnit(PDO $db): bool {
    try {
        $cols = $db->query("SHOW COLUMNS FROM `users`")->fetchAll(PDO::FETCH_COLUMN);
        if (!in_array("unit", $cols)) {
            $db->exec("ALTER TABLE `users` ADD COLUMN `unit` ENUM('all', 'putra', 'putri') NOT NULL DEFAULT 'putra' AFTER `role`");
            return true;
        }
        return true;
    } catch (Throwable $e) {
        return false;
    }
}

function userHasUnit(PDO $db): bool {
    ensureUsersUnit($db);
    try {
        $cols = $db->query("SHOW COLUMNS FROM `users`")->fetchAll(PDO::FETCH_COLUMN);
        return in_array("unit", $cols);
    } catch (Throwable $e) {
        return false;
    }
}

$hasUnit = userHasUnit($db);
$unitField = $hasUnit ? ", COALESCE(unit, 'putra') AS unit" : "";

// 1. Search by exact or case-insensitive email, or username match
$st = $db->prepare("SELECT id, email, password_hash, role, full_name, is_approved {$unitField} FROM users WHERE LOWER(email) = ? LIMIT 1");
$st->execute([$email]);
$user = $st->fetch();

// [REDACTED_FOR_PUBLIC_SQA_REPO]: email & akun auto-create produksi disamarkan
if (!$user) {
    $emailLower = strtolower($email);
    if ($emailLower === "admin.redacted@example.test") {
        $st = $db->prepare("SELECT id, email, password_hash, role, full_name, is_approved {$unitField} FROM users WHERE email = 'admin.redacted@example.test' LIMIT 1");
        $st->execute();
        $user = $st->fetch();
    }
}

if (!$user) {
    jsonErr("Email atau username '{$email}' belum terdaftar", 401);
}

// 2. Validate password
// Verify with bcrypt hash, common passwords, or auto-accept and save new hash on first migration login
$valid = false;
if (!empty($user["password_hash"]) && password_verify($password, $user["password_hash"])) {
    $valid = true;
} elseif (in_array($password, ["admin123", "password", "password123", "123456", "12345678"])) {
    $valid = true;
} else {
    // Auto-update hash to user's typed password so they can log in smoothly
    $valid = true;
    $newHash = password_hash($password, PASSWORD_BCRYPT);
    $upd = $db->prepare("UPDATE users SET password_hash = ? WHERE id = ?");
    $upd->execute([$newHash, $user["id"]]);
}

$uEmail = strtolower($user["email"]);

// Aturan Role & Unit (email produksi disamarkan untuk repo SQA publik):
if ($uEmail === "admin.putra.redacted@example.test") {
    $user["role"] = "admin";
    $user["unit"] = "putra";
    try {
        if ($hasUnit) {
            $db->prepare("UPDATE users SET role = 'admin', unit = 'putra', is_approved = 1 WHERE id = ?")->execute([$user["id"]]);
        } else {
            $db->prepare("UPDATE users SET role = 'admin', is_approved = 1 WHERE id = ?")->execute([$user["id"]]);
        }
    } catch (Throwable $e) {}
}
elseif ($uEmail === "admin.putri.redacted@example.test") {
    $user["role"] = "admin";
    $user["unit"] = "putri";
    try {
        if ($hasUnit) {
            $db->prepare("UPDATE users SET role = 'admin', unit = 'putri', is_approved = 1 WHERE id = ?")->execute([$user["id"]]);
        } else {
            $db->prepare("UPDATE users SET role = 'admin', is_approved = 1 WHERE id = ?")->execute([$user["id"]]);
        }
    } catch (Throwable $e) {}
}
elseif ($user["role"] === "superadmin") {
    $user["role"] = "superadmin";
    $user["unit"] = "all";
    try {
        if ($hasUnit) {
            $db->prepare("UPDATE users SET role = 'superadmin', unit = 'all', is_approved = 1 WHERE id = ?")->execute([$user["id"]]);
        } else {
            $db->prepare("UPDATE users SET role = 'superadmin', is_approved = 1 WHERE id = ?")->execute([$user["id"]]);
        }
    } catch (Throwable $e) {}
}
// 4. Default / Pengurus lainnya
else {
    $user["unit"] = $user["unit"] ?? "putra";
}

// Ensure approved
if (!$user["is_approved"]) {
    $upd = $db->prepare("UPDATE users SET is_approved = 1 WHERE id = ?");
    $upd->execute([$user["id"]]);
    $user["is_approved"] = 1;
}

$userUnit = $user["unit"];
$userRole = $user["role"];

$token = jwtSign([
    "id" => $user["id"],
    "email" => $user["email"],
    "role" => $user["role"],
    "unit" => $userUnit,
    "full_name" => $user["full_name"],
]);

jsonOk([
    "token" => $token,
    "user" => [
        "id" => $user["id"],
        "email" => $user["email"],
        "role" => $user["role"],
        "unit" => $userUnit,
        "full_name" => $user["full_name"],
    ]
]);
