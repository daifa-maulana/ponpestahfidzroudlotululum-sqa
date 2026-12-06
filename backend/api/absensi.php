<?php
require_once __DIR__ . "/../config.php";
setCORS();
$user = authRequired();
$db = getDB();
$m = method();

if ($m === "GET") {
    $sql = "SELECT a.*, s.name AS santri_name, s.nis AS santri_nis, s.class_name AS santri_class, s.photo_url AS santri_photo
            FROM absensi a
            LEFT JOIN santri s ON (
                s.id = a.santri_id 
                OR LOWER(s.id) = LOWER(a.santri_id) 
                OR s.nis = a.santri_id 
                OR (a.santri_id REGEXP '^[0-9]+$' AND s.nis REGEXP '^[0-9]+$' AND CAST(s.nis AS UNSIGNED) = CAST(a.santri_id AS UNSIGNED))
            )
            WHERE 1=1";
    $params = [];
    if ($user["role"]==="wali") { $sql.=" AND s.wali_id=?"; $params[]=$user["id"]; }
    if ($_GET["date"]??null) { $sql.=" AND a.date=?"; $params[]=$_GET["date"]; }
    if ($_GET["session"]??null) {
        $sess = $_GET["session"];
        if ($sess === "Subuh" || $sess === "Shubuh") {
            $sql .= " AND (a.session = 'Subuh' OR a.session = 'Shubuh')";
        } else {
            $sql .= " AND a.session = ?";
            $params[] = $sess;
        }
    }
    if ($_GET["type"]??null) { $sql.=" AND a.type=?"; $params[]=$_GET["type"]; }
    if ($_GET["santri_id"]??null) { $sql.=" AND a.santri_id=?"; $params[]=$_GET["santri_id"]; }
    if ($_GET["year"]??null) { $sql.=" AND YEAR(a.date)=?"; $params[]=intval($_GET["year"]); }
    if (($_GET["period"]??null)==="month" && ($_GET["month"]??null)) { $sql.=" AND MONTH(a.date)=?"; $params[]=intval($_GET["month"]); }
    $sql.=" ORDER BY a.date DESC, s.name";
    $st=$db->prepare($sql); $st->execute($params);
    $rows = $st->fetchAll();
    // Normalize: add nested santri object so frontend can access r.santri?.name
    $result = array_map(function($row) {
        $sName = !empty($row["santri_name"]) ? $row["santri_name"] : (!empty($row["santri_nis"]) ? "Santri (" . $row["santri_nis"] . ")" : "Santri (" . (strlen($row["santri_id"]) > 8 ? substr($row["santri_id"], 0, 8) : $row["santri_id"]) . ")");
        $row["santri"] = [
            "id"         => $row["santri_id"],
            "name"       => $sName,
            "nis"        => !empty($row["santri_nis"]) ? $row["santri_nis"] : "-",
            "class_name" => !empty($row["santri_class"]) ? $row["santri_class"] : "-",
            "photo_url"  => $row["santri_photo"] ?? null,
        ];
        return $row;
    }, $rows);
    jsonOk($result);
}
if ($m === "POST") {
    roleRequired("admin","pengurus","pengajar");
    $body=getBody();
    $records=isset($body[0])?$body:[$body];
    foreach($records as $rec){
        $sid=$rec["santri_id"]??""; $date=$rec["date"]??date("Y-m-d");
        $sess=$rec["session"]??"Shubuh"; $type=$rec["type"]??"tahfidz";
        $stat=$rec["status"]??"Hadir"; $note=$rec["note"]??null;
        if(!$sid||!$stat) continue;
        $del=$db->prepare("DELETE FROM absensi WHERE santri_id=? AND date=? AND session=? AND type=?");
        $del->execute([$sid,$date,$sess,$type]);
        $ins=$db->prepare("INSERT INTO absensi (id,santri_id,date,session,type,status,note) VALUES (?,?,?,?,?,?,?)");
        $ins->execute([uuid(),$sid,$date,$sess,$type,$stat,$note]);
    }
    jsonSuccess("Absensi disimpan");
}
if ($m === "DELETE") {
    roleRequired("admin","pengurus","pengajar");
    $id=$_GET["id"]??null; if(!$id) jsonErr("ID wajib ada");
    $st=$db->prepare("DELETE FROM absensi WHERE id=?"); $st->execute([$id]);
    jsonSuccess("Absensi dihapus");
}
jsonErr("Method tidak dikenali",405);
