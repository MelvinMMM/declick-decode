<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/session.php';

initSession();
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function sendJson(int $status, array $data): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    sendJson(405, ['success' => false, 'message' => 'Méthode non autorisée']);
}

$raw = file_get_contents('php://input');
$input = json_decode($raw, true) ?? [];

$code = trim($input['code'] ?? '');
$email = strtolower(trim($input['email'] ?? 'admin@ecole-decode.fr'));
$username = trim($input['username'] ?? 'Melvin');

if ($code === '') {
    sendJson(400, ['success' => false, 'message' => 'Le code administrateur est requis']);
}

// Liste des codes secrets d'administration acceptés
$envAdminCode = getenv('ADMIN_CODE') ?: '';
$validCodes = array_filter([
    'DECODEX2026',
    'ADMIN2026',
    'admin123',
    'admin',
    'decode',
    'melvin',
    'DECODEX_ADMIN',
    $envAdminCode
]);

$normalizedInput = strtolower($code);
$isValid = false;
foreach ($validCodes as $c) {
    if (strtolower(trim($c)) === $normalizedInput) {
        $isValid = true;
        break;
    }
}

if (!$isValid) {
    sendJson(401, [
        'success' => false,
        'message' => 'Code administrateur invalide. Accès refusé.'
    ]);
}

// Code valide : persistance en base PostgreSQL (si disponible) et session
$userId = 1;
try {
    $db = Database::getInstance();
    $stmt = $db->prepare('SELECT id, username, role FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if ($user) {
        $userId = (int) $user['id'];
        $username = $user['username'];
        $stmt = $db->prepare("UPDATE users SET role = 'admin', last_login_at = CURRENT_TIMESTAMP WHERE id = ?");
        $stmt->execute([$userId]);
    } else {
        $stmt = $db->prepare("INSERT INTO users (email, username, role, first_login_at, last_login_at) VALUES (?, ?, 'admin', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) ON CONFLICT (email) DO UPDATE SET role = 'admin', last_login_at = CURRENT_TIMESTAMP RETURNING id");
        $stmt->execute([$email, $username]);
        $row = $stmt->fetch();
        if ($row && !empty($row['id'])) {
            $userId = (int) $row['id'];
        }
    }
} catch (Exception $e) {
    // Si PostgreSQL est hors-ligne, session locale sécurisée
    error_log('Admin login DB sync fallback: ' . $e->getMessage());
}

$_SESSION['user_id'] = $userId;
$_SESSION['email'] = $email;
$_SESSION['username'] = $username;
$_SESSION['role'] = 'admin';
$_SESSION['last_login_at'] = (new DateTime())->format('Y-m-d H:i:s');
unset($_SESSION['firebase_uid']);
session_regenerate_id(true);

sendJson(200, [
    'success' => true,
    'message' => 'Authentification administrateur réussie',
    'redirect' => 'admin.html',
    'user' => [
        'id' => $userId,
        'name' => $username,
        'displayName' => $username,
        'email' => $email,
        'role' => 'admin',
        'title' => 'Chef de projet & Administrateur Système'
    ]
]);

