<?php
require_once __DIR__ . "/../config.php";
setCORS();
authRequired();

if ($_SERVER["REQUEST_METHOD"] !== "POST") jsonErr("Method not allowed", 405);

$folder = $_POST["folder"] ?? "umum";
$allowed_folders = ["santri", "hero", "galeri", "agenda", "ijazah", "umum"];
if (!in_array($folder, $allowed_folders)) jsonErr("Folder tidak valid");

if (!isset($_FILES["file"]) || $_FILES["file"]["error"] !== UPLOAD_ERR_OK)
    jsonErr("File tidak ditemukan atau gagal diupload");

$file = $_FILES["file"];
$mime = mime_content_type($file["tmp_name"]);

$allowed_types = ["image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4", "video/webm"];
if (!in_array($mime, $allowed_types)) jsonErr("Tipe file tidak diizinkan");

// PHP 7.4 compatible — gunakan strpos bukan str_starts_with
$isVideo = (strpos($mime, "video/") === 0);
$maxSize = $isVideo ? 50 * 1024 * 1024 : 5 * 1024 * 1024;
if ($file["size"] > $maxSize)
    jsonErr($isVideo ? "Video maks 50MB" : "Foto maks 5MB");

$ext   = strtolower(pathinfo($file["name"], PATHINFO_EXTENSION)) ?: ($isVideo ? "mp4" : "jpg");
$fname = time() . "_" . bin2hex(random_bytes(4)) . ".$ext";
$dir   = UPLOAD_DIR . "/$folder";

if (!is_dir($dir)) mkdir($dir, 0755, true);

if (!move_uploaded_file($file["tmp_name"], "$dir/$fname"))
    jsonErr("Gagal simpan file", 500);

jsonOk([
    "url"      => UPLOAD_URL . "/$folder/$fname",
    "filename" => $fname,
    "folder"   => $folder,
]);
