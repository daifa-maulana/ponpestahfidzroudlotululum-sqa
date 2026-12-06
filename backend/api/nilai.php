<?php
require_once __DIR__ . "/../config.php";
setCORS();
$user=authRequired(); $db=getDB(); $m=method(); $id=$_GET["id"]??null;

if($m==="GET"){
    if($_GET["santri_id"]??null){
        $st=$db->prepare("SELECT n.*,k.subject FROM nilai n JOIN kurikulum k ON k.id=n.kurikulum_id WHERE n.santri_id=? ORDER BY n.date DESC");
        $st->execute([$_GET["santri_id"]]); jsonOk($st->fetchAll());
    }
    $st=$db->query("SELECT n.*,s.name AS santri_name,k.subject FROM nilai n JOIN santri s ON s.id=n.santri_id JOIN kurikulum k ON k.id=n.kurikulum_id ORDER BY n.date DESC LIMIT 200");
    jsonOk($st->fetchAll());
}
if($m==="POST"){
    roleRequired("admin","pengurus","pengajar"); $b=getBody();
    $newId=uuid();
    $st=$db->prepare("INSERT INTO nilai (id,santri_id,kurikulum_id,score,description,date) VALUES (?,?,?,?,?,?)");
    $st->execute([$newId,$b["santri_id"],$b["kurikulum_id"],$b["score"],$b["description"]??null,$b["date"]??date("Y-m-d")]);
    $st2=$db->prepare("SELECT * FROM nilai WHERE id=?"); $st2->execute([$newId]); jsonOk($st2->fetch(),201);
}
if($m==="PUT"){
    roleRequired("admin","pengurus","pengajar"); if(!$id) jsonErr("ID wajib ada"); $b=getBody();
    $db->prepare("UPDATE nilai SET score=?,description=?,date=? WHERE id=?")->execute([$b["score"],$b["description"]??null,$b["date"]??date("Y-m-d"),$id]);
    jsonSuccess("Nilai diperbarui");
}
if($m==="DELETE"){
    roleRequired("admin","pengurus","pengajar"); if(!$id) jsonErr("ID wajib ada");
    $db->prepare("DELETE FROM nilai WHERE id=?")->execute([$id]); jsonSuccess("Nilai dihapus");
}
jsonErr("Method tidak dikenali",405);
