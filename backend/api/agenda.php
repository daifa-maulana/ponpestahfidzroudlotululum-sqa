<?php
if (file_exists(__DIR__ . "/../config.php")) {
    require_once __DIR__ . "/../config.php";
} elseif (file_exists(__DIR__ . "/config.php")) {
    require_once __DIR__ . "/config.php";
} elseif (file_exists(__DIR__ . "/../../config.php")) {
    require_once __DIR__ . "/../../config.php";
}
setCORS();

$m          = method();
$id         = $_GET["id"]    ?? null;
$activeOnly = ($_GET["active"] ?? "1") === "1";

function ensureAgendaSchemaAndSeed(PDO $db): void {
    $flag = __DIR__ . "/.agenda_ready";
    if (file_exists($flag)) {
        return;
    }

    $db->exec("
        CREATE TABLE IF NOT EXISTS `agenda` (
            `id` VARCHAR(36) NOT NULL PRIMARY KEY,
            `title` VARCHAR(255) NOT NULL,
            `description` TEXT NULL,
            `date` DATE NOT NULL,
            `time` VARCHAR(50) NULL,
            `location` VARCHAR(255) NULL,
            `image_url` VARCHAR(500) NULL,
            `category` VARCHAR(100) NULL,
            `is_active` TINYINT(1) NOT NULL DEFAULT 1,
            `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    try {
        $cols = $db->query("SHOW COLUMNS FROM `agenda`")->fetchAll(PDO::FETCH_COLUMN);
        if (!in_array("is_active", $cols)) {
            $db->exec("ALTER TABLE `agenda` ADD COLUMN `is_active` TINYINT(1) NOT NULL DEFAULT 1");
        }
        if (!in_array("image_url", $cols)) {
            $db->exec("ALTER TABLE `agenda` ADD COLUMN `image_url` VARCHAR(500) NULL");
        }
        if (!in_array("location", $cols)) {
            $db->exec("ALTER TABLE `agenda` ADD COLUMN `location` VARCHAR(255) NULL");
        }
        if (!in_array("time", $cols)) {
            $db->exec("ALTER TABLE `agenda` ADD COLUMN `time` VARCHAR(50) NULL");
        }

        // Perbaiki record yang tidak sengaja kosong title / nonaktif karena bug partial update sebelumnya
        $db->exec("UPDATE `agenda` SET `title` = 'Kajian & Pertemuan Rutin Santri' WHERE `title` IS NULL OR `title` = ''");
        $db->exec("UPDATE `agenda` SET `is_active` = 1 WHERE `is_active` = 0 AND (`title` = 'Kajian & Pertemuan Rutin Santri' OR `title` IS NULL OR `title` = '')");

        // Jika tabel agenda kosong, masukkan agenda awal
        $count = (int)$db->query("SELECT COUNT(*) FROM `agenda`")->fetchColumn();
        if ($count === 0) {
            $newId1 = uuid();
            $newId2 = uuid();
            $today = date("Y-m-d");
            $nextWeek = date("Y-m-d", strtotime("+7 days"));
            $st = $db->prepare("INSERT INTO `agenda` (id, title, description, date, time, location, image_url, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
            $st->execute([$newId1, 'Kajian Ahad Pagi & Tasmi\' Al-Qur\'an', 'Kajian tafsir dan tasmi\' Al-Qur\'an bersama pimpinan pondok dan segenap santri.', $today, '08:00:00', 'Masjid Jami\' Roudlotul Ulum', null, 1]);
            $st->execute([$newId2, 'Sorogan Kitab & Muhadhoroh Akbar', 'Latihan pidato 3 bahasa dan evaluasi hafalan pekanan santri putra.', $nextWeek, '19:30:00', 'Aula Pondok Pesantren', null, 1]);
        }
    } catch (Throwable $e) {
        error_log("agenda.php schema verify warning: " . $e->getMessage());
    }

    @file_put_contents($flag, "1");
}

if ($m === "GET") {
    try {
        $db = getDB();
        ensureAgendaSchemaAndSeed($db);

        if ($id) {
            $st = $db->prepare("SELECT * FROM `agenda` WHERE id = ?");
            $st->execute([$id]);
            $r = $st->fetch();
            if (!$r) jsonErr("Tidak ditemukan", 404);
            $r["is_active"] = (int)($r["is_active"] ?? 1) === 1 ? 1 : 0;
            $r["photo_url"] = $r["image_url"] ?? "";
            jsonOk($r);
        }

        $sql = "SELECT * FROM `agenda`";
        if ($activeOnly) {
            $sql .= " WHERE `is_active` = 1";
        }
        $sql .= " ORDER BY `date` ASC, `time` ASC";

        $rows = $db->query($sql)->fetchAll();
        $formatted = array_map(function($r) {
            return [
                "id"          => (string)$r["id"],
                "title"       => (string)$r["title"],
                "description" => (string)($r["description"] ?? ""),
                "date"        => (string)$r["date"],
                "time"        => (string)($r["time"] ?? "08:00"),
                "location"    => (string)($r["location"] ?? "Pondok Pesantren"),
                "image_url"   => (string)($r["image_url"] ?? ""),
                "photo_url"   => (string)($r["image_url"] ?? ""),
                "category"    => (string)($r["category"] ?? "Umum"),
                "is_active"   => (int)($r["is_active"] ?? 1) === 1 ? 1 : 0,
                "created_at"  => $r["created_at"] ?? null,
            ];
        }, $rows);

        jsonOk($formatted);
    } catch (Throwable $e) {
        error_log("agenda.php GET error: " . $e->getMessage());
        jsonOk([]);
    }
}

authRequired();
roleRequired("admin", "pengurus", "pengajar");

if ($m === "POST") {
    $b = getBody();
    if (!($b["title"] ?? null) || !($b["date"] ?? null)) {
        jsonErr("title dan date wajib diisi");
    }

    $db = getDB();
    ensureAgendaSchemaAndSeed($db);

    $newId    = uuid();
    $isActive = isset($b["is_active"]) ? (($b["is_active"] === true || $b["is_active"] === 1 || $b["is_active"] === "1") ? 1 : 0) : 1;
    $imageUrl = $b["image_url"] ?? $b["photo_url"] ?? null;

    $st = $db->prepare(
        "INSERT INTO `agenda` (id, title, description, date, time, location, image_url, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );
    $st->execute([
        $newId,
        $b["title"],
        $b["description"] ?? null,
        $b["date"],
        $b["time"]        ?? "08:00:00",
        $b["location"]    ?? null,
        $imageUrl,
        $isActive,
    ]);

    $st2 = $db->prepare("SELECT * FROM `agenda` WHERE id = ?");
    $st2->execute([$newId]);
    $created = $st2->fetch();
    $created["is_active"] = (int)($created["is_active"] ?? 1) === 1 ? 1 : 0;
    $created["photo_url"] = $created["image_url"] ?? "";
    jsonOk($created, 201);
}

if ($m === "PUT") {
    if (!$id) jsonErr("ID wajib ada");
    $b  = getBody();
    $db = getDB();
    ensureAgendaSchemaAndSeed($db);

    // Ambil data yang ada agar partial update (seperti toggle is_active) aman 100%
    $existing = $db->prepare("SELECT * FROM `agenda` WHERE id = ?");
    $existing->execute([$id]);
    $curr = $existing->fetch();
    if (!$curr) jsonErr("Agenda tidak ditemukan", 404);

    $title       = array_key_exists("title", $b) ? $b["title"] : $curr["title"];
    $description = array_key_exists("description", $b) ? $b["description"] : ($curr["description"] ?? null);
    $date        = array_key_exists("date", $b) ? $b["date"] : $curr["date"];
    $time        = array_key_exists("time", $b) ? $b["time"] : ($curr["time"] ?? "08:00:00");
    $location    = array_key_exists("location", $b) ? $b["location"] : ($curr["location"] ?? null);
    $imageUrl    = array_key_exists("image_url", $b) ? $b["image_url"] : (array_key_exists("photo_url", $b) ? $b["photo_url"] : ($curr["image_url"] ?? null));

    if (isset($b["is_active"])) {
        $isActive = ($b["is_active"] === true || $b["is_active"] === 1 || $b["is_active"] === "1") ? 1 : 0;
    } else {
        $isActive = (int)($curr["is_active"] ?? 1) === 1 ? 1 : 0;
    }

    $st = $db->prepare(
        "UPDATE `agenda`
         SET title=?, description=?, date=?, time=?, location=?, image_url=?, is_active=?
         WHERE id=?"
    );
    $st->execute([
        $title,
        $description,
        $date,
        $time,
        $location,
        $imageUrl,
        $isActive,
        $id,
    ]);

    $st2 = $db->prepare("SELECT * FROM `agenda` WHERE id = ?");
    $st2->execute([$id]);
    $updated = $st2->fetch();
    $updated["is_active"] = (int)($updated["is_active"] ?? 1) === 1 ? 1 : 0;
    $updated["photo_url"] = $updated["image_url"] ?? "";
    jsonOk($updated);
}

if ($m === "DELETE") {
    if (!$id) jsonErr("ID wajib ada");
    $db = getDB();
    $db->prepare("DELETE FROM `agenda` WHERE id = ?")->execute([$id]);
    jsonSuccess("Agenda dihapus");
}

jsonErr("Method tidak dikenali", 405);
