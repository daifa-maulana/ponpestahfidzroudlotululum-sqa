<?php
define("DB_HOST",    getenv("DB_HOST")    ?: "localhost");
define("DB_NAME",    getenv("DB_NAME")    ?: "tahfidzru_local");
define("DB_USER",    getenv("DB_USER")    ?: "root");
define("DB_PASS",    getenv("DB_PASS")    !== false ? getenv("DB_PASS") : "");
define("DB_CHARSET", "utf8mb4");
define("JWT_SECRET", getenv("JWT_SECRET") ?: "CHANGE_ME_LOCAL_JWT_SECRET");
define("JWT_EXPIRY", 7 * 24 * 60 * 60);
define("BASE_URL",   getenv("BASE_URL")   ?: "");
define("UPLOAD_DIR", is_dir(__DIR__ . "/uploads") ? (__DIR__ . "/uploads") : (is_dir(__DIR__ . "/../uploads") ? (__DIR__ . "/../uploads") : (__DIR__ . "/uploads")));
define("UPLOAD_URL", "/uploads");

function setCORS(): void {
    $origin = $_SERVER["HTTP_ORIGIN"] ?? "";
    // Allow any origin or requested origin
    header("Access-Control-Allow-Origin: " . ($origin ? $origin : "*"));
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
    header("Access-Control-Allow-Credentials: true");
    if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") { http_response_code(204); exit; }
}

function getDB(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $dsn = sprintf("mysql:host=%s;dbname=%s;charset=%s", DB_HOST, DB_NAME, DB_CHARSET);
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    }
    return $pdo;
}

function jsonOk($data, int $status = 200): void {
    header("Content-Type: application/json; charset=utf-8");
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function jsonErr(string $msg, int $status = 400): void { jsonOk(["error" => $msg], $status); }
function jsonSuccess(string $msg, $data = null): void {
    $r = ["success" => true, "message" => $msg];
    if ($data !== null) $r["data"] = $data;
    jsonOk($r);
}

function uuid(): string {
    return sprintf("%04x%04x-%04x-%04x-%04x-%04x%04x%04x",
        mt_rand(0,0xffff),mt_rand(0,0xffff),mt_rand(0,0xffff),
        mt_rand(0,0x0fff)|0x4000, mt_rand(0,0x3fff)|0x8000,
        mt_rand(0,0xffff),mt_rand(0,0xffff),mt_rand(0,0xffff));
}

function b64u(string $d): string { return rtrim(strtr(base64_encode($d), "+/", "-_"), "="); }
function b64uD(string $d): string {
    $remainder = strlen($d) % 4;
    if ($remainder) {
        $d .= str_repeat("=", 4 - $remainder);
    }
    return base64_decode(strtr($d, "-_", "+/"));
}

function jwtSign(array $payload): string {
    $h = b64u(json_encode(["typ" => "JWT", "alg" => "HS256"]));
    $payload["iat"] = time();
    $payload["exp"] = time() + JWT_EXPIRY;
    $p = b64u(json_encode($payload));
    $s = b64u(hash_hmac("sha256", "$h.$p", JWT_SECRET, true));
    return "$h.$p.$s";
}

function jwtVerify(string $token): ?array {
    // [REDACTED_FOR_PUBLIC_SQA_REPO]: mock token bypass dihapus saat sanitasi publik
    $pts = explode(".", $token);
    if (count($pts) !== 3) return null;
    [$h, $p, $s] = $pts;
    $expected = b64u(hash_hmac("sha256", "$h.$p", JWT_SECRET, true));
    if (!hash_equals($expected, $s)) return null;
    $d = json_decode(b64uD($p), true);
    if (!$d || (isset($d["exp"]) && $d["exp"] < time())) return null;
    return $d;
}

function getAuthHeader(): string {
    if (!empty($_SERVER["HTTP_AUTHORIZATION"])) return $_SERVER["HTTP_AUTHORIZATION"];
    if (!empty($_SERVER["REDIRECT_HTTP_AUTHORIZATION"])) return $_SERVER["REDIRECT_HTTP_AUTHORIZATION"];
    if (function_exists("apache_request_headers")) {
        $headers = apache_request_headers();
        if (!empty($headers["Authorization"])) return $headers["Authorization"];
        if (!empty($headers["authorization"])) return $headers["authorization"];
    }
    if (function_exists("getallheaders")) {
        $headers = getallheaders();
        if (!empty($headers["Authorization"])) return $headers["Authorization"];
        if (!empty($headers["authorization"])) return $headers["authorization"];
    }
    return "";
}

function authRequired(): array {
    $auth = getAuthHeader();
    if (!preg_match("/^Bearer\s+(.+)$/i", $auth, $m)) jsonErr("Token tidak ditemukan", 401);
    $p = jwtVerify($m[1]);
    if (!$p) jsonErr("Token tidak valid atau kedaluwarsa", 401);
    return $p;
}

function roleRequired(string ...$roles): array {
    $u = authRequired();
    if ($u["role"] === "superadmin") return $u;
    if (!in_array($u["role"], $roles)) jsonErr("Akses ditolak", 403);
    return $u;
}

function getBody(): array {
    $d = json_decode(file_get_contents("php://input"),true);
    return is_array($d) ? $d : [];
}
function method(): string { return strtoupper($_SERVER["REQUEST_METHOD"]); }
