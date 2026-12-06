<?php
require_once __DIR__ . "/../config.php";
setCORS();

$user = authRequired();
$db   = getDB();
$m    = method();
$id   = $_GET["id"] ?? null;

function ensureSantriKategori(PDO $db): bool {
    static $ensured = null;
    if ($ensured !== null) return $ensured;
    try {
        $cols = $db->query("SHOW COLUMNS FROM `santri`")->fetchAll(PDO::FETCH_COLUMN);
        if (!in_array("kategori", $cols)) {
            $db->exec("ALTER TABLE `santri` ADD COLUMN `kategori` ENUM('putra', 'putri') NOT NULL DEFAULT 'putra' AFTER `gender`");
            $ensured = true;
            return true;
        }
        $ensured = true;
        return true;
    } catch (Throwable $e) {
        $ensured = false;
        return false;
    }
}

function santriHasKategori(PDO $db): bool {
    ensureSantriKategori($db);
    try {
        $cols = $db->query("SHOW COLUMNS FROM `santri`")->fetchAll(PDO::FETCH_COLUMN);
        return in_array("kategori", $cols);
    } catch (Throwable $e) {
        return false;
    }
}

// ── GET ──────────────────────────────────────────────────────────────────────
if ($m === "GET") {
    $hasKat = santriHasKategori($db);

    if ($id) {
        $st = $db->prepare("SELECT * FROM `santri` WHERE id = ?");
        $st->execute([$id]);
        $row = $st->fetch();
        if (!$row) jsonErr("Santri tidak ditemukan", 404);
        if (!isset($row["kategori"])) {
            $row["kategori"] = ($row["gender"] ?? "") === "P" ? "putri" : "putra";
        }
        jsonOk($row);
    }
    $unitFilter = $_GET["kategori"] ?? $_GET["unit"] ?? null;
    $userUnit = $user["unit"] ?? ($user["role"] === "superadmin" ? "all" : "putra");

    // Jika user adalah admin unit tertentu (bukan all), batasi ke unitnya
    if ($userUnit !== "all" && in_array($userUnit, ["putra", "putri"])) {
        $unitFilter = $userUnit;
    }

    if ($user["role"] === "wali") {
        $st = $db->prepare(
            "SELECT s.*, w.full_name AS wali_name, w.email AS wali_email
             FROM `santri` s
             LEFT JOIN `users` w ON w.id = s.wali_id
             WHERE s.wali_id = ? ORDER BY s.name"
        );
        $st->execute([$user["id"]]);
    } else {
        $where = [];
        $params = [];
        if ($hasKat && !empty($unitFilter) && in_array($unitFilter, ["putra", "putri"])) {
            $where[] = "s.kategori = ?";
            $params[] = $unitFilter;
        }
        $whereSql = count($where) ? "WHERE " . implode(" AND ", $where) : "";
        $st = $db->prepare(
            "SELECT s.*, w.full_name AS wali_name, w.email AS wali_email
             FROM `santri` s
             LEFT JOIN `users` w ON w.id = s.wali_id
             {$whereSql}
             ORDER BY s.name"
        );
        $st->execute($params);
    }
    $rows = $st->fetchAll();
    $result = array_map(function($row) {
        if (!isset($row["kategori"])) {
            $row["kategori"] = ($row["gender"] ?? "") === "P" ? "putri" : "putra";
        }
        if (!empty($row["wali_id"]) || !empty($row["wali_name"])) {
            $row["wali"] = [
                "id"        => $row["wali_id"] ?? null,
                "full_name" => $row["wali_name"] ?? "-",
                "email"     => $row["wali_email"] ?? "",
            ];
            $row["profiles"] = $row["wali"];
        } else {
            $row["wali"] = null;
            $row["profiles"] = null;
        }
        return $row;
    }, $rows);
    jsonOk($result);
}

// ── POST ─────────────────────────────────────────────────────────────────────
if ($m === "POST") {
    roleRequired("admin", "pengurus", "superadmin");
    $b = getBody();
    if (!($b["name"] ?? null) || !($b["nis"] ?? null))
        jsonErr("Nama dan NIS wajib diisi");
    $newId = uuid();
    $kategori = $b["kategori"] ?? (($b["gender"] ?? "") === "P" ? "putri" : "putra");
    $hasKat = santriHasKategori($db);

    if ($hasKat) {
        $st = $db->prepare(
            "INSERT INTO `santri`
                (id, nis, name, gender, kategori, class_name, room_name,
                 father_name, mother_name, phone_number, address,
                 wali_id, photo_url, tahfidz_level)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        );
        $st->execute([
            $newId,
            $b["nis"],
            $b["name"],
            $b["gender"]       ?? null,
            $kategori,
            $b["class_name"]   ?? null,
            $b["room_name"]    ?? null,
            $b["father_name"]  ?? null,
            $b["mother_name"]  ?? null,
            $b["phone_number"] ?? null,
            $b["address"]      ?? null,
            $b["wali_id"]      ?? null,
            $b["photo_url"]    ?? null,
            $b["tahfidz_level"] ?? "yanbua",
        ]);
    } else {
        $st = $db->prepare(
            "INSERT INTO `santri`
                (id, nis, name, gender, class_name, room_name,
                 father_name, mother_name, phone_number, address,
                 wali_id, photo_url, tahfidz_level)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        );
        $st->execute([
            $newId,
            $b["nis"],
            $b["name"],
            $b["gender"]       ?? null,
            $b["class_name"]   ?? null,
            $b["room_name"]    ?? null,
            $b["father_name"]  ?? null,
            $b["mother_name"]  ?? null,
            $b["phone_number"] ?? null,
            $b["address"]      ?? null,
            $b["wali_id"]      ?? null,
            $b["photo_url"]    ?? null,
            $b["tahfidz_level"] ?? "yanbua",
        ]);
    }
    $st2 = $db->prepare("SELECT * FROM `santri` WHERE id = ?");
    $st2->execute([$newId]);
    $created = $st2->fetch();
    if ($created && !isset($created["kategori"])) {
        $created["kategori"] = $kategori;
    }
    jsonOk($created, 201);
}

// ── PUT ──────────────────────────────────────────────────────────────────────
if ($m === "PUT") {
    if (!$id) jsonErr("ID wajib ada");
    $b = getBody();

    if ($user["role"] === "wali") {
        // Wali hanya boleh update alamat & telepon anaknya sendiri
        $check = $db->prepare("SELECT id FROM `santri` WHERE id = ? AND wali_id = ?");
        $check->execute([$id, $user["id"]]);
        if (!$check->fetch()) jsonErr("Akses ditolak atau santri tidak ditemukan", 403);

        $st = $db->prepare("UPDATE `santri` SET address = ?, phone_number = ? WHERE id = ?");
        $st->execute([$b["address"] ?? null, $b["phone_number"] ?? null, $id]);
    } else {
        roleRequired("admin", "pengurus", "superadmin");
        $kategori = $b["kategori"] ?? (($b["gender"] ?? "") === "P" ? "putri" : "putra");
        $hasKat = santriHasKategori($db);

        if ($hasKat) {
            $st = $db->prepare(
                "UPDATE `santri`
                 SET nis=?, name=?, gender=?, kategori=?, class_name=?, room_name=?,
                     father_name=?, mother_name=?, phone_number=?,
                     address=?, wali_id=?, photo_url=?, tahfidz_level=?
                 WHERE id = ?"
            );
            $st->execute([
                $b["nis"],
                $b["name"],
                $b["gender"]       ?? null,
                $kategori,
                $b["class_name"]   ?? null,
                $b["room_name"]    ?? null,
                $b["father_name"]  ?? null,
                $b["mother_name"]  ?? null,
                $b["phone_number"] ?? null,
                $b["address"]      ?? null,
                $b["wali_id"]      ?? null,
                $b["photo_url"]    ?? null,
                $b["tahfidz_level"] ?? "yanbua",
                $id,
            ]);
        } else {
            $st = $db->prepare(
                "UPDATE `santri`
                 SET nis=?, name=?, gender=?, class_name=?, room_name=?,
                     father_name=?, mother_name=?, phone_number=?,
                     address=?, wali_id=?, photo_url=?, tahfidz_level=?
                 WHERE id = ?"
            );
            $st->execute([
                $b["nis"],
                $b["name"],
                $b["gender"]       ?? null,
                $b["class_name"]   ?? null,
                $b["room_name"]    ?? null,
                $b["father_name"]  ?? null,
                $b["mother_name"]  ?? null,
                $b["phone_number"] ?? null,
                $b["address"]      ?? null,
                $b["wali_id"]      ?? null,
                $b["photo_url"]    ?? null,
                $b["tahfidz_level"] ?? "yanbua",
                $id,
            ]);
        }
    }
    $st2 = $db->prepare("SELECT * FROM `santri` WHERE id = ?");
    $st2->execute([$id]);
    $updated = $st2->fetch();
    if ($updated && !isset($updated["kategori"])) {
        $updated["kategori"] = $b["kategori"] ?? (($updated["gender"] ?? "") === "P" ? "putri" : "putra");
    }
    jsonOk($updated);
}

// ── DELETE ───────────────────────────────────────────────────────────────────
if ($m === "DELETE") {
    roleRequired("admin");
    if (!$id) jsonErr("ID wajib ada");
    $db->prepare("DELETE FROM `santri` WHERE id = ?")->execute([$id]);
    jsonSuccess("Santri dihapus");
}

jsonErr("Method tidak dikenali", 405);
