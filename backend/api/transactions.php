<?php
require_once __DIR__ . "/../config.php";
setCORS();
$user=authRequired(); $db=getDB(); $m=method(); $id=$_GET["id"]??null;

function transHasKategori(PDO $db): bool {
    try {
        $cols = $db->query("SHOW COLUMNS FROM `santri`")->fetchAll(PDO::FETCH_COLUMN);
        if (!in_array("kategori", $cols)) {
            $db->exec("ALTER TABLE `santri` ADD COLUMN `kategori` ENUM('putra', 'putri') NOT NULL DEFAULT 'putra' AFTER `gender`");
            return true;
        }
        return true;
    } catch (Throwable $e) {
        try {
            $cols = $db->query("SHOW COLUMNS FROM `santri`")->fetchAll(PDO::FETCH_COLUMN);
            return in_array("kategori", $cols);
        } catch (Throwable $e2) {
            return false;
        }
    }
}

if($m==="GET"){
    $hasKat = transHasKategori($db);
    $katCondition = $hasKat ? " AND (s.kategori = 'putra' OR s.kategori IS NULL)" : "";
    $sql="SELECT t.*, s.name AS santri_name, s.nis, s.class_name 
          FROM transactions t 
          LEFT JOIN santri s ON s.id=t.santri_id 
          WHERE 1=1" . $katCondition; 
    $p=[];
    if($user["role"]==="wali"){ $sql.=" AND s.wali_id=?"; $p[]=$user["id"]; }
    if($_GET["santri_id"]??null){ $sql.=" AND t.santri_id=?"; $p[]=$_GET["santri_id"]; }
    if($_GET["date_from"]??null){ $sql.=" AND t.date>=?"; $p[]=$_GET["date_from"]; }
    if($_GET["date_to"]??null){ $sql.=" AND t.date<=?"; $p[]=$_GET["date_to"]; }
    $sql.=" ORDER BY t.date DESC, t.created_at DESC";
    $st=$db->prepare($sql); 
    $st->execute($p); 
    $rows=$st->fetchAll();
    
    $result = array_map(function($row) {
        $row['amount'] = isset($row['amount']) ? (float)$row['amount'] : 0;
        $row['santri'] = [
            'id' => $row['santri_id'] ?? null,
            'name' => $row['santri_name'] ?? '-',
            'nis' => $row['nis'] ?? '-',
            'class_name' => $row['class_name'] ?? null
        ];
        return $row;
    }, $rows);
    
    jsonOk($result);
}
if($m==="POST"){
    $b=getBody();
    if(!($b["santri_id"]??null)||!($b["amount"]??null)||!($b["type"]??null)) jsonErr("santri_id,amount,type wajib diisi");
    
    // Validasi bahwa santri adalah Putra (Uang jajan khusus Putra) jika kolom kategori tersedia
    $hasKat = transHasKategori($db);
    if ($hasKat) {
        $chkKategori = $db->prepare("SELECT kategori FROM santri WHERE id = ?");
        $chkKategori->execute([$b["santri_id"]]);
        $santriKat = $chkKategori->fetchColumn();
        if ($santriKat === "putri") {
            jsonErr("Sistem uang jajan hanya berlaku untuk santri putra", 400);
        }
    }

    if($user["role"]==="wali") {
        $chk=$db->prepare("SELECT id FROM santri WHERE id=? AND wali_id=?");
        $chk->execute([$b["santri_id"], $user["id"]]);
        if(!$chk->fetch()) jsonErr("Akses ditolak: Santri bukan tanggungan Anda", 403);
        $status = "Pending";
        $type = "Uang Masuk";
    } else {
        roleRequired("admin","pengurus");
        $status = $b["status"] ?? "Paid";
        $type = $b["type"];
    }
    
    $newId=uuid();
    $st=$db->prepare("INSERT INTO transactions (id,santri_id,amount,type,status,description,date) VALUES (?,?,?,?,?,?,?)");
    $st->execute([$newId,$b["santri_id"],$b["amount"],$type,$status,$b["description"]??null,$b["date"]??date("Y-m-d")]);
    
    $st2=$db->prepare("SELECT t.*, s.name AS santri_name, s.nis, s.class_name FROM transactions t LEFT JOIN santri s ON s.id=t.santri_id WHERE t.id=?"); 
    $st2->execute([$newId]); 
    $created=$st2->fetch();
    if ($created) {
        $created['amount'] = (float)$created['amount'];
        $created['santri'] = [
            'id' => $created['santri_id'] ?? null,
            'name' => $created['santri_name'] ?? '-',
            'nis' => $created['nis'] ?? '-',
            'class_name' => $created['class_name'] ?? null
        ];
    }
    jsonOk($created, 201);
}
if($m==="PUT"){
    roleRequired("admin","pengurus"); 
    if(!$id) jsonErr("ID wajib ada"); 
    $b=getBody();
    $st=$db->prepare("UPDATE transactions SET amount=?,type=?,status=?,description=?,date=? WHERE id=?");
    $st->execute([$b["amount"],$b["type"],$b["status"]??"Paid",$b["description"]??null,$b["date"]??date("Y-m-d"),$id]);
    
    $st2=$db->prepare("SELECT t.*, s.name AS santri_name, s.nis, s.class_name FROM transactions t LEFT JOIN santri s ON s.id=t.santri_id WHERE t.id=?"); 
    $st2->execute([$id]); 
    $updated=$st2->fetch();
    if ($updated) {
        $updated['amount'] = (float)$updated['amount'];
        $updated['santri'] = [
            'id' => $updated['santri_id'] ?? null,
            'name' => $updated['santri_name'] ?? '-',
            'nis' => $updated['nis'] ?? '-',
            'class_name' => $updated['class_name'] ?? null
        ];
    }
    jsonOk($updated);
}
if($m==="DELETE"){
    if(!$id) jsonErr("ID wajib ada");
    if($user["role"]==="wali") {
        $chk=$db->prepare("SELECT t.id FROM transactions t JOIN santri s ON s.id=t.santri_id WHERE t.id=? AND s.wali_id=? AND t.status='Pending'");
        $chk->execute([$id, $user["id"]]);
        if(!$chk->fetch()) jsonErr("Akses ditolak atau transaksi sudah diproses", 403);
    } else {
        roleRequired("admin","pengurus");
    }
    $st=$db->prepare("DELETE FROM transactions WHERE id=?"); 
    $st->execute([$id]); 
    jsonSuccess("Transaksi dihapus");
}
jsonErr("Method tidak dikenali",405);
