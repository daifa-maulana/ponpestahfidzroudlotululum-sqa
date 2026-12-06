<?php
require_once __DIR__ . "/../config.php";
setCORS();
$user=authRequired(); $db=getDB(); $m=method(); $id=$_GET["id"]??null;

if($m==="GET"){
    $st=$db->query("SELECT * FROM kurikulum ORDER BY subject");
    jsonOk($st->fetchAll());
}
if($m==="POST"){
    roleRequired("admin","pengurus"); $b=getBody();
    if(!($b["subject"]??null)) jsonErr("Nama mata pelajaran wajib diisi");
    $newId=uuid();
    $st=$db->prepare("INSERT INTO kurikulum (id,subject,description) VALUES (?,?,?)");
    $st->execute([$newId,$b["subject"],$b["description"]??null]);
    $st2=$db->prepare("SELECT * FROM kurikulum WHERE id=?"); $st2->execute([$newId]);
    jsonOk($st2->fetch(),201);
}
if($m==="PUT"){
    roleRequired("admin","pengurus"); if(!$id) jsonErr("ID wajib ada"); $b=getBody();
    $db->prepare("UPDATE kurikulum SET subject=?,description=? WHERE id=?")->execute([$b["subject"],$b["description"]??null,$id]);
    $st2=$db->prepare("SELECT * FROM kurikulum WHERE id=?"); $st2->execute([$id]); jsonOk($st2->fetch());
}
if($m==="DELETE"){
    roleRequired("admin","pengurus"); if(!$id) jsonErr("ID wajib ada");
    $db->prepare("DELETE FROM kurikulum WHERE id=?")->execute([$id]); jsonSuccess("Kurikulum dihapus");
}
jsonErr("Method tidak dikenali",405);
