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
$id         = $_GET["id"]  ?? null;
$activeOnly = ($_GET["active"] ?? "1") === "1";

function ensureHeroSchemaAndSeed(PDO $db): void {
    $flag = __DIR__ . "/.hero_ready";
    if (file_exists($flag)) {
        return;
    }

    $db->exec("
        CREATE TABLE IF NOT EXISTS `hero_slides` (
            `id` VARCHAR(36) NOT NULL PRIMARY KEY,
            `type` ENUM('image','video') NOT NULL DEFAULT 'image',
            `media_url` TEXT NOT NULL,
            `poster_url` TEXT NULL,
            `alt` VARCHAR(255) NULL,
            `caption` TEXT NULL,
            `sort_order` INT NOT NULL DEFAULT 0,
            `is_active` TINYINT(1) NOT NULL DEFAULT 1,
            `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    try {
        $cols = $db->query("SHOW COLUMNS FROM `hero_slides`")->fetchAll(PDO::FETCH_COLUMN);
        if (!in_array("sort_order", $cols)) {
            $db->exec("ALTER TABLE `hero_slides` ADD COLUMN `sort_order` INT NOT NULL DEFAULT 0");
            if (in_array("order_num", $cols)) {
                $db->exec("UPDATE `hero_slides` SET `sort_order` = `order_num`");
            }
        }
        if (!in_array("media_url", $cols) && in_array("image_url", $cols)) {
            $db->exec("ALTER TABLE `hero_slides` ADD COLUMN `media_url` TEXT NOT NULL");
            $db->exec("UPDATE `hero_slides` SET `media_url` = `image_url` WHERE `image_url` IS NOT NULL");
        }
        if (!in_array("alt", $cols)) {
            $db->exec("ALTER TABLE `hero_slides` ADD COLUMN `alt` VARCHAR(255) NULL");
            if (in_array("title", $cols)) {
                $db->exec("UPDATE `hero_slides` SET `alt` = `title` WHERE `title` IS NOT NULL");
            }
        }
        if (!in_array("caption", $cols)) {
            $db->exec("ALTER TABLE `hero_slides` ADD COLUMN `caption` TEXT NULL");
            if (in_array("subtitle", $cols)) {
                $db->exec("UPDATE `hero_slides` SET `caption` = `subtitle` WHERE `subtitle` IS NOT NULL");
            }
        }
        if (!in_array("is_active", $cols)) {
            $db->exec("ALTER TABLE `hero_slides` ADD COLUMN `is_active` TINYINT(1) NOT NULL DEFAULT 1");
        }
    } catch (Throwable $e) {
        error_log("hero.php schema verify warning: " . $e->getMessage());
    }

    try {
        $count = (int)$db->query("SELECT COUNT(*) FROM `hero_slides`")->fetchColumn();
        if ($count === 0) {
            $seed = [
                ['hero-1',  'image', '/uploads/hero/1781411924219-h4ldl8.jpeg', null, 'Banner Slide 1',  'Pondok Pesantren Tahfidz Roudlotul \'Ulum', 0, 1],
                ['hero-2',  'image', '/uploads/hero/1781417191141-ldxw12.jpeg', null, 'Banner Slide 2',  'Pondok Pesantren Tahfidz Roudlotul \'Ulum', 1, 1],
                ['hero-3',  'image', '/uploads/hero/1782932412417-vn7ik2.webp', null, 'Banner Slide 3',  'Pondok Pesantren Tahfidz Roudlotul \'Ulum', 2, 1],
                ['hero-4',  'image', '/uploads/hero/1782932475380-7j0bz2.jpg',  null, 'Banner Slide 4',  'Pondok Pesantren Tahfidz Roudlotul \'Ulum', 3, 1],
                ['hero-5',  'image', '/uploads/hero/1782932493959-3v02xv.jpg',  null, 'Banner Slide 5',  'Pondok Pesantren Tahfidz Roudlotul \'Ulum', 4, 1],
                ['hero-6',  'image', '/uploads/hero/1782932507569-qflxyy.jpg',  null, 'Banner Slide 6',  'Pondok Pesantren Tahfidz Roudlotul \'Ulum', 5, 1],
                ['hero-7',  'image', '/uploads/hero/1782932924853-6t0l19.png',  null, 'Banner Slide 7',  'Pondok Pesantren Tahfidz Roudlotul \'Ulum', 6, 1],
                ['hero-8',  'image', '/uploads/hero/1782933135245-k646jg.png',  null, 'Banner Slide 8',  'Pondok Pesantren Tahfidz Roudlotul \'Ulum', 7, 1],
                ['hero-9',  'image', '/uploads/hero/1784039244487-ikln8k.jpg',  null, 'Banner Slide 9',  'Pondok Pesantren Tahfidz Roudlotul \'Ulum', 8, 1],
                ['hero-10', 'image', '/uploads/hero/1784039279077-o96en9.jpg',  null, 'Banner Slide 10', 'Pondok Pesantren Tahfidz Roudlotul \'Ulum', 9, 1],
                ['hero-11', 'image', '/uploads/hero/1784039334593-24l9cx.jpg',  null, 'Banner Slide 11', 'Pondok Pesantren Tahfidz Roudlotul \'Ulum', 10, 1],
                ['hero-12', 'image', '/uploads/hero/1784039349532-4yscg9.jpg',  null, 'Banner Slide 12', 'Pondok Pesantren Tahfidz Roudlotul \'Ulum', 11, 1],
                ['hero-13', 'image', '/uploads/hero/1786378846701-04t9yu.jpg',  null, 'Banner Slide 13', 'Pondok Pesantren Tahfidz Roudlotul \'Ulum', 12, 1],
            ];
            $st = $db->prepare("INSERT INTO `hero_slides` (`id`, `type`, `media_url`, `poster_url`, `alt`, `caption`, `sort_order`, `is_active`) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
            foreach ($seed as $row) {
                $st->execute($row);
            }
        }
    } catch (Throwable $e) {
        error_log("hero.php seed error: " . $e->getMessage());
    }

    @file_put_contents($flag, "1");
}

if ($m === "GET") {
    try {
        $db = getDB();
        ensureHeroSchemaAndSeed($db);

        $sql = "SELECT * FROM `hero_slides`";
        if ($activeOnly) {
            $sql .= " WHERE `is_active` = 1";
        }
        $sql .= " ORDER BY `sort_order` ASC, `created_at` DESC";

        $rows = $db->query($sql)->fetchAll();
        $formatted = array_map(function($r) {
            return [
                "id"         => (string)$r["id"],
                "type"       => (string)($r["type"] ?? "image"),
                "media_url"  => (string)($r["media_url"] ?? $r["image_url"] ?? ""),
                "poster_url" => $r["poster_url"] ?? null,
                "alt"        => (string)($r["alt"] ?? $r["title"] ?? "Foto Kegiatan"),
                "caption"    => (string)($r["caption"] ?? $r["subtitle"] ?? ""),
                "sort_order" => (int)($r["sort_order"] ?? $r["order_num"] ?? 0),
                "is_active"  => (int)($r["is_active"] ?? 1) === 1 ? 1 : 0,
                "created_at" => $r["created_at"] ?? null,
            ];
        }, $rows);

        jsonOk($formatted);
    } catch (Throwable $e) {
        error_log("hero.php GET error: " . $e->getMessage());
        jsonOk([]);
    }
}

$user = authRequired();
roleRequired("admin", "pengurus");

if ($m === "POST") {
    $b = getBody();
    if (!($b["media_url"] ?? null) || !($b["alt"] ?? null)) {
        jsonErr("media_url dan alt wajib diisi");
    }

    $db = getDB();
    ensureHeroSchemaAndSeed($db);

    $newId     = uuid();
    $sortOrder = isset($b["sort_order"]) ? (int)$b["sort_order"] : 0;
    $isActive  = isset($b["is_active"]) ? (($b["is_active"] === true || $b["is_active"] === 1 || $b["is_active"] === "1") ? 1 : 0) : 1;

    $st = $db->prepare(
        "INSERT INTO `hero_slides`
            (id, type, media_url, poster_url, alt, caption, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );
    $st->execute([
        $newId,
        $b["type"]       ?? "image",
        $b["media_url"],
        $b["poster_url"] ?? null,
        $b["alt"],
        $b["caption"]    ?? null,
        $sortOrder,
        $isActive,
    ]);

    $st2 = $db->prepare("SELECT * FROM `hero_slides` WHERE id = ?");
    $st2->execute([$newId]);
    $created = $st2->fetch();
    $created["is_active"] = (int)($created["is_active"] ?? 1) === 1 ? 1 : 0;
    jsonOk($created, 201);
}

if ($m === "PUT") {
    if (!$id) jsonErr("ID wajib ada");
    $b  = getBody();
    $db = getDB();
    ensureHeroSchemaAndSeed($db);

    $existing = $db->prepare("SELECT * FROM `hero_slides` WHERE id = ?");
    $existing->execute([$id]);
    $curr = $existing->fetch();
    if (!$curr) jsonErr("Slide tidak ditemukan", 404);

    $type      = array_key_exists("type", $b) ? $b["type"] : ($curr["type"] ?? "image");
    $mediaUrl  = array_key_exists("media_url", $b) ? $b["media_url"] : ($curr["media_url"] ?? $curr["image_url"] ?? "");
    $posterUrl = array_key_exists("poster_url", $b) ? $b["poster_url"] : ($curr["poster_url"] ?? null);
    $alt       = array_key_exists("alt", $b) ? $b["alt"] : ($curr["alt"] ?? $curr["title"] ?? "Foto Kegiatan");
    $caption   = array_key_exists("caption", $b) ? $b["caption"] : ($curr["caption"] ?? $curr["subtitle"] ?? null);
    $sortOrder = isset($b["sort_order"]) ? (int)$b["sort_order"] : (int)($curr["sort_order"] ?? 0);

    if (isset($b["is_active"])) {
        $isActive = ($b["is_active"] === true || $b["is_active"] === 1 || $b["is_active"] === "1") ? 1 : 0;
    } else {
        $isActive = (int)($curr["is_active"] ?? 1) === 1 ? 1 : 0;
    }

    $st = $db->prepare(
        "UPDATE `hero_slides`
         SET type=?, media_url=?, poster_url=?, alt=?, caption=?, sort_order=?, is_active=?
         WHERE id=?"
    );
    $st->execute([
        $type,
        $mediaUrl,
        $posterUrl,
        $alt,
        $caption,
        $sortOrder,
        $isActive,
        $id,
    ]);

    $st2 = $db->prepare("SELECT * FROM `hero_slides` WHERE id = ?");
    $st2->execute([$id]);
    $updated = $st2->fetch();
    $updated["is_active"] = (int)($updated["is_active"] ?? 1) === 1 ? 1 : 0;
    jsonOk($updated);
}

if ($m === "DELETE") {
    if (!$id) jsonErr("ID wajib ada");
    $db = getDB();
    $st = $db->prepare("DELETE FROM `hero_slides` WHERE id = ?");
    $st->execute([$id]);
    jsonSuccess("Slide dihapus");
}

jsonErr("Method tidak dikenali", 405);
