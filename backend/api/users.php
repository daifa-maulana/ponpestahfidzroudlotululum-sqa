<?php
require_once __DIR__ . "/../config.php";
setCORS();

$user = authRequired();
$db   = getDB();
$m    = method();
$id   = $_GET["id"] ?? null;

$isSuperAdmin = ($user["role"] === "superadmin" || ($user["unit"] ?? "") === "all");
$isAdmin      = in_array($user["role"], ["admin", "superadmin"]);

if (!$isAdmin) {
    jsonErr("Akses ditolak", 403);
}

// ── GET ──────────────────────────────────────────────────────────────────────
if ($m === "GET") {
    $cols = $db->query("SHOW COLUMNS FROM `users`")->fetchAll(PDO::FETCH_COLUMN);
    $hasUnit = in_array("unit", $cols);
    $unitField = $hasUnit ? ", COALESCE(unit, 'putra') AS unit" : ", 'putra' AS unit";

    // Jika admin biasa (bukan superadmin), batasi ke unit yang dipimpinnya
    if (!$isSuperAdmin && $hasUnit) {
        $uUnit = $user["unit"] ?? "putra";
        $st = $db->prepare("SELECT id, email, full_name, role, is_approved, created_at {$unitField} FROM users WHERE unit = ? ORDER BY created_at DESC");
        $st->execute([$uUnit]);
    } else {
        $st = $db->query("SELECT id, email, full_name, role, is_approved, created_at {$unitField} FROM users ORDER BY created_at DESC");
    }
    jsonOk($st->fetchAll());
}

// ── PUT ──────────────────────────────────────────────────────────────────────
if ($m === "PUT") {
    if (!$id) jsonErr("ID wajib ada");
    $b = getBody();
    $fields = [];
    $params = [];

    // Admin biasa HANYA BOLEH menyetujui / mencabut status akun (is_approved)
    if (isset($b["is_approved"])) {
        $fields[] = "is_approved=?";
        $params[] = $b["is_approved"] ? 1 : 0;
    }

    // Role, Unit, Full Name, dan Password HANYA BISA DIUBAH OLEH SUPER ADMIN
    if ($isSuperAdmin) {
        if (isset($b["role"])) { $fields[] = "role=?"; $params[] = $b["role"]; }
        if (isset($b["full_name"])) { $fields[] = "full_name=?"; $params[] = $b["full_name"]; }
        if (isset($b["unit"])) { $fields[] = "unit=?"; $params[] = $b["unit"]; }
        if (!empty($b["password"])) { $fields[] = "password_hash=?"; $params[] = password_hash($b["password"], PASSWORD_BCRYPT); }
    } elseif (isset($b["role"]) || isset($b["unit"]) || !empty($b["password"])) {
        jsonErr("Hanya Super Administrator yang berhak mengubah peran atau password pengguna", 403);
    }

    if (!$fields) jsonErr("Tidak ada data yang diupdate");
    $params[] = $id;
    $db->prepare("UPDATE users SET " . implode(",", $fields) . " WHERE id=?")->execute($params);
    jsonSuccess("User diperbarui");
}

// ── DELETE ───────────────────────────────────────────────────────────────────
if ($m === "DELETE") {
    // HANYA SUPER ADMIN YANG BERHAK MENGHAPUS AKUN
    if (!$isSuperAdmin) {
        jsonErr("Hanya Super Administrator yang berhak menghapus akun pengguna", 403);
    }
    if (!$id) jsonErr("ID wajib ada");
    $db->prepare("DELETE FROM users WHERE id=?")->execute([$id]);
    jsonSuccess("User dihapus");
}

jsonErr("Method tidak dikenali", 405);
