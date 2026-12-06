<?php
require_once __DIR__ . "/../config.php";
setCORS();
$user = authRequired();
$db = getDB();
$m = method();
$id = $_GET["id"] ?? null;

if ($m === "GET") {
    $sid = $_GET["santri_id"] ?? null;
    $period = $_GET["period"] ?? null;
    $year = $_GET["year"] ?? null;
    $month = $_GET["month"] ?? null;
    $limit = isset($_GET["limit"]) ? intval($_GET["limit"]) : null;

    $sql = "SELECT t.*, s.name AS santri_name, s.nis AS santri_nis, s.class_name AS santri_class, s.photo_url AS santri_photo
            FROM tahfidz t
            LEFT JOIN santri s ON (s.id = t.santri_id OR s.nis = t.santri_id)
            WHERE 1=1";
    $params = [];

    if ($sid) {
        $sql .= " AND t.santri_id = ?";
        $params[] = $sid;
    }

    $session = $_GET["session"] ?? null;
    if ($session && $session !== "all" && $session !== "All") {
        if ($session === "Subuh" || $session === "Shubuh") {
            $sql .= " AND (t.session = 'Subuh' OR t.session = 'Shubuh')";
        } else {
            $sql .= " AND t.session = ?";
            $params[] = $session;
        }
    }

    if ($user["role"] === "wali") {
        $sql .= " AND s.wali_id = ?";
        $params[] = $user["id"];
    }

    if ($year) {
        $sql .= " AND YEAR(t.created_at) = ?";
        $params[] = intval($year);
    }

    if ($period === "month" && $month) {
        $sql .= " AND MONTH(t.created_at) = ?";
        $params[] = intval($month);
    }

    $sql .= " ORDER BY t.created_at DESC, t.id DESC";

    if ($limit && $limit > 0) {
        $sql .= " LIMIT " . $limit;
    }

    $st = $db->prepare($sql);
    $st->execute($params);
    $rows = $st->fetchAll();

    // Normalize for frontend
    $result = array_map(function($row) {
        $dateStr = substr($row["created_at"], 0, 10);
        return [
            "id" => $row["id"],
            "santri_id" => $row["santri_id"],
            "date" => $dateStr,
            "session" => $row["session"] ?? "Shubuh",
            "setoran_level" => $row["setoran_level"] ?? "binnadzhor",
            "surah" => $row["surah"],
            "from_ayat" => $row["from_ayat"] !== null ? intval($row["from_ayat"]) : 1,
            "to_ayat" => $row["to_ayat"] !== null ? intval($row["to_ayat"]) : 1,
            "type" => $row["type"] ?? "Setoran Baru",
            "fluency" => $row["fluency"] ?? "Lancar",
            "setoran_mode" => $row["setoran_mode"] ?? "per_halaman",
            "note" => $row["note"],
            "created_by" => $row["created_by"] ?? null,
            "created_at" => $row["created_at"],
            "santri" => [
                "id" => $row["santri_id"],
                "name" => $row["santri_name"] ?? "Santri",
                "nis" => $row["santri_nis"] ?? "-",
                "class_name" => $row["santri_class"] ?? "-",
                "photo_url" => $row["santri_photo"] ?? null
            ]
        ];
    }, $rows);

    jsonOk($result);
}

if ($m === "POST") {
    roleRequired("admin", "pengurus", "pengajar");
    $b = getBody();
    if (!($b["santri_id"] ?? null) || !($b["surah"] ?? null)) {
        jsonErr("santri_id dan surah wajib diisi");
    }
    $newId = uuid();
    $st = $db->prepare("INSERT INTO tahfidz (id, santri_id, session, setoran_level, surah, from_ayat, to_ayat, type, fluency, setoran_mode, note, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())");
    $st->execute([
        $newId,
        $b["santri_id"],
        $b["session"] ?? "Shubuh",
        $b["setoran_level"] ?? "binnadzhor",
        $b["surah"],
        $b["from_ayat"] ?? 1,
        $b["to_ayat"] ?? 1,
        $b["type"] ?? "Setoran Baru",
        $b["fluency"] ?? "Lancar",
        $b["setoran_mode"] ?? "per_halaman",
        $b["note"] ?? null,
        $user["id"]
    ]);
    
    $st2 = $db->prepare("SELECT t.*, s.name AS santri_name, s.nis AS santri_nis, s.class_name AS santri_class, s.photo_url AS santri_photo FROM tahfidz t JOIN santri s ON s.id=t.santri_id WHERE t.id=?");
    $st2->execute([$newId]);
    $created = $st2->fetch();
    jsonOk($created, 201);
}

if ($m === "PUT") {
    roleRequired("admin", "pengurus", "pengajar");
    if (!$id) jsonErr("ID wajib ada");
    $b = getBody();
    $st = $db->prepare("UPDATE tahfidz SET session=?, setoran_level=?, surah=?, from_ayat=?, to_ayat=?, type=?, fluency=?, setoran_mode=?, note=? WHERE id=?");
    $st->execute([
        $b["session"] ?? "Shubuh",
        $b["setoran_level"] ?? "binnadzhor",
        $b["surah"],
        $b["from_ayat"] ?? 1,
        $b["to_ayat"] ?? 1,
        $b["type"] ?? "Setoran Baru",
        $b["fluency"] ?? "Lancar",
        $b["setoran_mode"] ?? "per_halaman",
        $b["note"] ?? null,
        $id
    ]);
    jsonSuccess("Setoran diperbarui");
}

if ($m === "DELETE") {
    roleRequired("admin", "pengurus", "pengajar");
    if (!$id) jsonErr("ID wajib ada");
    $st = $db->prepare("DELETE FROM tahfidz WHERE id=?");
    $st->execute([$id]);
    jsonSuccess("Setoran dihapus");
}

jsonErr("Method tidak dikenali", 405);
