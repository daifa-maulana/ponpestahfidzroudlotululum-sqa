<?php
require_once __DIR__ . "/../config.php";
setCORS();

$m = method();

function ensureSettingsSchema(PDO $db): void {
    try {
        $db->exec("
            CREATE TABLE IF NOT EXISTS `settings` (
                `key` VARCHAR(100) NOT NULL PRIMARY KEY,
                `value` LONGTEXT NULL,
                `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        ");
    } catch (Throwable $e) {}
}

// GET tidak perlu auth – bisa diakses publik untuk footer dll.
if ($m === "GET") {
    try {
        $db   = getDB();
        ensureSettingsSchema($db);
        $rows = $db->query("SELECT `key`, `value` FROM `settings`")->fetchAll();
        $r    = [];
        foreach ($rows as $row) {
            $r[$row["key"]] = $row["value"];
        }
        jsonOk($r);
    } catch (Throwable $e) {
        // Tabel mungkin belum ada – kembalikan object kosong agar frontend tidak crash
        jsonOk([]);
    }
}

roleRequired("admin");

if ($m === "POST" || $m === "PUT") {
    $db = getDB();
    ensureSettingsSchema($db);
    $b  = getBody();
    $st = $db->prepare(
        "INSERT INTO `settings` (`key`, `value`) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)"
    );
    foreach ($b as $k => $v) {
        if (is_string($k) && (is_string($v) || $v === null)) {
            $st->execute([$k, $v]);
        }
    }
    jsonSuccess("Pengaturan disimpan");
}

jsonErr("Method tidak dikenali", 405);
