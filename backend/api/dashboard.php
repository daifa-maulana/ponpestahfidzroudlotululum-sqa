<?php
require_once __DIR__ . "/../config.php";
setCORS();
authRequired();
$db=getDB(); $today=date("Y-m-d");
$sc=$db->query("SELECT COUNT(*) FROM santri")->fetchColumn();
$uc=$db->query("SELECT COUNT(*) FROM users")->fetchColumn();
$pc=$db->query("SELECT COUNT(*) FROM users WHERE is_approved=0 AND role!='admin'")->fetchColumn();
$rt=$db->prepare("SELECT t.*, s.name AS santri_name, s.nis AS santri_nis, s.class_name AS santri_class, s.photo_url AS santri_photo FROM tahfidz t JOIN santri s ON s.id=t.santri_id ORDER BY t.created_at DESC LIMIT 5");
$rt->execute();
$ua=$db->prepare("SELECT * FROM agenda WHERE date>=? AND is_active=1 ORDER BY date ASC LIMIT 3");
$ua->execute([$today]);
// Normalize recentTahfidz: include nested santri object so frontend can access item.santri?.name
$recentTahfidz = array_map(function($row) {
    $row["santri"] = [
        "id"         => $row["santri_id"],
        "name"       => $row["santri_name"] ?? "-",
        "nis"        => $row["santri_nis"] ?? "-",
        "class_name" => $row["santri_class"] ?? "-",
        "photo_url"  => $row["santri_photo"] ?? null,
    ];
    return $row;
}, $rt->fetchAll());
jsonOk(["santriCount"=>(int)$sc,"userCount"=>(int)$uc,"pendingTransactions"=>(int)$pc,"recentTahfidz"=>$recentTahfidz,"upcomingAgenda"=>$ua->fetchAll()]);
