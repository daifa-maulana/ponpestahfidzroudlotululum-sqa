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

function ensureGaleriSchemaAndSeed(PDO $db): void {
    $flag = __DIR__ . "/.galeri_ready";
    if (file_exists($flag)) {
        return;
    }

    // 1. Pastikan tabel galeri_items ada
    $db->exec("
        CREATE TABLE IF NOT EXISTS `galeri_items` (
            `id` VARCHAR(36) NOT NULL PRIMARY KEY,
            `title` VARCHAR(255) NOT NULL,
            `category` VARCHAR(100) NOT NULL DEFAULT 'Kegiatan',
            `image_url` TEXT NOT NULL,
            `description` TEXT NULL,
            `caption` TEXT NULL,
            `sort_order` INT NOT NULL DEFAULT 0,
            `is_active` TINYINT(1) NOT NULL DEFAULT 1,
            `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    // 2. Cek dan tambahkan kolom jika tabel dibuat dengan skema lama
    try {
        $cols = $db->query("SHOW COLUMNS FROM `galeri_items`")->fetchAll(PDO::FETCH_COLUMN);
        if (!in_array("sort_order", $cols)) {
            $db->exec("ALTER TABLE `galeri_items` ADD COLUMN `sort_order` INT NOT NULL DEFAULT 0");
            if (in_array("order_num", $cols)) {
                $db->exec("UPDATE `galeri_items` SET `sort_order` = `order_num`");
            }
        }
        if (!in_array("description", $cols)) {
            $db->exec("ALTER TABLE `galeri_items` ADD COLUMN `description` TEXT NULL");
            if (in_array("caption", $cols)) {
                $db->exec("UPDATE `galeri_items` SET `description` = `caption`");
            }
        }
        if (!in_array("caption", $cols)) {
            $db->exec("ALTER TABLE `galeri_items` ADD COLUMN `caption` TEXT NULL");
            if (in_array("description", $cols)) {
                $db->exec("UPDATE `galeri_items` SET `caption` = `description`");
            }
        }
        if (!in_array("is_active", $cols)) {
            $db->exec("ALTER TABLE `galeri_items` ADD COLUMN `is_active` TINYINT(1) NOT NULL DEFAULT 1");
        }
    } catch (Throwable $e) {
        error_log("galeri.php schema verify warning: " . $e->getMessage());
    }

    // 3. Jika tabel kosong, masukkan 15 dokumentasi kegiatan santri awal
    try {
        $count = (int)$db->query("SELECT COUNT(*) FROM `galeri_items`")->fetchColumn();
        if ($count === 0) {
            $seed = [
                ['galeri-1',  'Dokumentasi Kegiatan Santri 1',  'Kegiatan', '/uploads/galeri/1781411983510-5j8osy.jpeg', 'Kegiatan harian santri Pondok Pesantren Tahfidz Roudlotul Ulum', 0, 1],
                ['galeri-2',  'Dokumentasi Kegiatan Santri 2',  'Kegiatan', '/uploads/galeri/1781417210468-y5ukmx.jpeg', 'Suasana pembelajaran dan ziarah santri', 1, 1],
                ['galeri-3',  'Dokumentasi Kegiatan Santri 3',  'Kegiatan', '/uploads/galeri/1784040324518-5ifctr.jpg',  'Pembacaan Al-Qur\'an dan sorogan bersama Ustadz', 2, 1],
                ['galeri-4',  'Dokumentasi Kegiatan Santri 4',  'Kegiatan', '/uploads/galeri/1784040568735-w7pnrz.jpg',  'Kebersamaan dan kedisiplinan santri putra', 3, 1],
                ['galeri-5',  'Dokumentasi Kegiatan Santri 5',  'Kegiatan', '/uploads/galeri/1784573825637-fat9np.png',  'Ujian tahfidz dan tasmi\' santri', 4, 1],
                ['galeri-6',  'Dokumentasi Kegiatan Santri 6',  'Kegiatan', '/uploads/galeri/1784771654926-pvlyvs.png',  'Kegiatan ekstrakurikuler dan kebersamaan santri', 5, 1],
                ['galeri-7',  'Dokumentasi Kegiatan Santri 7',  'Kegiatan', '/uploads/galeri/1785232153802-51q4nb.png',  'Kajian kitab kuning dan diniyah', 6, 1],
                ['galeri-8',  'Dokumentasi Kegiatan Santri 8',  'Kegiatan', '/uploads/galeri/1785846644400-kek71u.jpg',  'Penyelenggaraan wisuda dan khataman Al-Qur\'an', 7, 1],
                ['galeri-9',  'Dokumentasi Kegiatan Santri 9',  'Kegiatan', '/uploads/galeri/1785846646177-4x9251.jpg',  'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 8, 1],
                ['galeri-10', 'Dokumentasi Kegiatan Santri 10', 'Kegiatan', '/uploads/galeri/1785846664605-fa4whu.jpg',  'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 9, 1],
                ['galeri-11', 'Dokumentasi Kegiatan Santri 11', 'Kegiatan', '/uploads/galeri/1785846669879-xjj1cn.jpg',  'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 10, 1],
                ['galeri-12', 'Dokumentasi Kegiatan Santri 12', 'Kegiatan', '/uploads/galeri/1785846676229-o0g3h1.jpg',  'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 11, 1],
                ['galeri-13', 'Dokumentasi Kegiatan Santri 13', 'Kegiatan', '/uploads/galeri/1785846680660-cnm4d7.jpg',  'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 12, 1],
                ['galeri-14', 'Dokumentasi Kegiatan Santri 14', 'Kegiatan', '/uploads/galeri/1786378878635-8sy66k.jpg',  'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 13, 1],
                ['galeri-15', 'Dokumentasi Kegiatan Santri 15', 'Kegiatan', '/uploads/galeri/1786378933278-neoxrc.jpg',  'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 14, 1],
            ];
            $st = $db->prepare("INSERT INTO `galeri_items` (`id`, `title`, `category`, `image_url`, `description`, `caption`, `sort_order`, `is_active`) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
            foreach ($seed as $row) {
                $st->execute([$row[0], $row[1], $row[2], $row[3], $row[4], $row[4], $row[5], $row[6]]);
            }
        }
    } catch (Throwable $e) {
        error_log("galeri.php seed error: " . $e->getMessage());
    }

    // Bersihkan judul atau deskripsi galeri yang masih berupa nama file upload (diawali angka timestamp)
    try {
        $db->exec("UPDATE `galeri_items` SET `title` = CONCAT('Dokumentasi Kegiatan Santri ', `sort_order`), `description` = 'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', `caption` = 'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum' WHERE `title` REGEXP '^[0-9]{10,}'");
    } catch (Throwable $e) {}

    @file_put_contents($flag, "1");
}

if ($m === "GET") {
    try {
        $db = getDB();
        ensureGaleriSchemaAndSeed($db);

        $sql = "SELECT * FROM `galeri_items`";
        if ($activeOnly) {
            $sql .= " WHERE `is_active` = 1";
        }
        $sql .= " ORDER BY `sort_order` ASC, `created_at` DESC";

        $rows = $db->query($sql)->fetchAll();
        $formatted = array_map(function($r) {
            $desc = $r["description"] ?? $r["caption"] ?? "";
            return [
                "id"          => (string)$r["id"],
                "title"       => (string)$r["title"],
                "category"    => (string)($r["category"] ?? "Kegiatan"),
                "image_url"   => (string)$r["image_url"],
                "description" => $desc,
                "caption"     => $desc,
                "sort_order"  => (int)($r["sort_order"] ?? 0),
                "is_active"   => (int)($r["is_active"] ?? 1) === 1 ? 1 : 0,
                "created_at"  => $r["created_at"] ?? null,
            ];
        }, $rows);

        jsonOk($formatted);
    } catch (Throwable $e) {
        error_log("galeri.php GET error: " . $e->getMessage());
        jsonOk([]);
    }
}

authRequired();
roleRequired("admin", "pengurus");

if ($m === "POST") {
    $b = getBody();
    if (!($b["title"] ?? null) || !($b["image_url"] ?? null)) {
        jsonErr("title dan image_url wajib diisi");
    }

    $db = getDB();
    ensureGaleriSchemaAndSeed($db);

    $newId     = uuid();
    $desc      = $b["description"] ?? $b["caption"] ?? null;
    $sortOrder = isset($b["sort_order"]) ? (int)$b["sort_order"] : 0;
    $isActive  = isset($b["is_active"]) ? (($b["is_active"] === true || $b["is_active"] === 1 || $b["is_active"] === "1") ? 1 : 0) : 1;

    $st = $db->prepare(
        "INSERT INTO `galeri_items` (id, title, category, image_url, description, caption, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );
    $st->execute([
        $newId,
        $b["title"],
        $b["category"] ?? "Kegiatan",
        $b["image_url"],
        $desc,
        $desc,
        $sortOrder,
        $isActive,
    ]);

    $st2 = $db->prepare("SELECT * FROM `galeri_items` WHERE id = ?");
    $st2->execute([$newId]);
    $created = $st2->fetch();
    $created["is_active"] = (int)($created["is_active"] ?? 1) === 1 ? 1 : 0;
    jsonOk($created, 201);
}

if ($m === "PUT") {
    if (!$id) jsonErr("ID wajib ada");
    $b  = getBody();
    $db = getDB();
    ensureGaleriSchemaAndSeed($db);

    // Ambil data yang ada agar partial update (seperti toggle is_active) tidak menimpa field lain
    $existing = $db->prepare("SELECT * FROM `galeri_items` WHERE id = ?");
    $existing->execute([$id]);
    $curr = $existing->fetch();
    if (!$curr) jsonErr("Item tidak ditemukan", 404);

    $title     = array_key_exists("title", $b) ? $b["title"] : $curr["title"];
    $category  = array_key_exists("category", $b) ? $b["category"] : ($curr["category"] ?? "Kegiatan");
    $imageUrl  = array_key_exists("image_url", $b) ? $b["image_url"] : $curr["image_url"];
    $desc      = array_key_exists("description", $b) ? $b["description"] : (array_key_exists("caption", $b) ? $b["caption"] : ($curr["description"] ?? $curr["caption"] ?? null));
    $sortOrder = isset($b["sort_order"]) ? (int)$b["sort_order"] : (int)($curr["sort_order"] ?? 0);

    if (isset($b["is_active"])) {
        $isActive = ($b["is_active"] === true || $b["is_active"] === 1 || $b["is_active"] === "1") ? 1 : 0;
    } else {
        $isActive = (int)($curr["is_active"] ?? 1) === 1 ? 1 : 0;
    }

    $st = $db->prepare(
        "UPDATE `galeri_items`
         SET title=?, category=?, image_url=?, description=?, caption=?, sort_order=?, is_active=?
         WHERE id=?"
    );
    $st->execute([
        $title,
        $category,
        $imageUrl,
        $desc,
        $desc,
        $sortOrder,
        $isActive,
        $id,
    ]);

    $st2 = $db->prepare("SELECT * FROM `galeri_items` WHERE id = ?");
    $st2->execute([$id]);
    $updated = $st2->fetch();
    $updated["is_active"] = (int)($updated["is_active"] ?? 1) === 1 ? 1 : 0;
    jsonOk($updated);
}

if ($m === "DELETE") {
    if (!$id) jsonErr("ID wajib ada");
    $db = getDB();
    $st = $db->prepare("DELETE FROM `galeri_items` WHERE id = ?");
    $st->execute([$id]);
    jsonSuccess("Item dihapus");
}

jsonErr("Method tidak dikenali", 405);
