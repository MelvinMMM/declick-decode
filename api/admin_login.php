<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/session.php';

initSession();
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

const DEFAULT_ADMIN_PASSWORD_HASH = '$2y$10$XZ3n6zb7tWODD2/AOELXM.XyBaQzt33UuUYXz20YGLwbs7H5qdBWG';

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

$password = (string) ($input['code'] ?? $input['password'] ?? '');
$email = strtolower(trim((string) ($input['email'] ?? 'admin@ecole-decode.fr')));
$username = trim((string) ($input['username'] ?? 'Admin'));

if ($password === '') {
    sendJson(400, ['success' => false, 'message' => 'Le mot de passe administrateur est requis']);
}

if (!isAllowedAccountEmail($email)) {
    sendJson(403, ['success' => false, 'message' => 'Compte administrateur non autorisé']);
}

$envAdminHash = trim((string) (getenv('ADMIN_PASSWORD_HASH') ?: ''));
$userId = 1;
$db = null;
$dbUser = null;

try {
    $db = Database::getInstance();
    $stmt = $db->prepare('SELECT id, username, role, password_hash, login_attempts, locked_until FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $dbUser = $stmt->fetch();

    if ($dbUser && !empty($dbUser['locked_until']) && new DateTime() < new DateTime($dbUser['locked_until'])) {
        sendJson(423, [
            'success' => false,
            'message' => 'Compte administrateur temporairement verrouillé (trop de tentatives). Réessayez dans 15 minutes.'
        ]);
    }
} catch (Exception $e) {
    error_log('Admin login DB lookup fallback: ' . $e->getMessage());
}

$isAllowedAdmin = ($dbUser && ($dbUser['role'] ?? '') === 'admin') || roleForEmail($email) === 'admin';
if (!$isAllowedAdmin) {
    sendJson(403, ['success' => false, 'message' => 'Compte administrateur non autorisé']);
}

$candidateHashes = array_values(array_unique(array_filter([
    $envAdminHash,
    ($dbUser && !empty($dbUser['password_hash'])) ? (string) $dbUser['password_hash'] : '',
    ($envAdminHash === '' && (!$dbUser || empty($dbUser['password_hash']))) ? DEFAULT_ADMIN_PASSWORD_HASH : ''
])));

$isValid = false;
foreach ($candidateHashes as $hash) {
    if (password_verify($password, $hash)) {
        $isValid = true;
        break;
    }
}

if (!$isValid) {
    if ($db && $dbUser) {
        try {
            $attempts = (int) $dbUser['login_attempts'] + 1;
            $lockedUntil = null;
            if ($attempts >= 5) {
                $lockedUntil = (new DateTime())->modify('+15 minutes')->format('Y-m-d H:i:s');
                $attempts = 0;
            }
            $upd = $db->prepare('UPDATE users SET login_attempts = ?, locked_until = ? WHERE id = ?');
            $upd->execute([$attempts, $lockedUntil, (int) $dbUser['id']]);
        } catch (Exception $e) {
            error_log('Admin login attempt tracking error: ' . $e->getMessage());
        }
    }

    sendJson(401, [
        'success' => false,
        'message' => 'Mot de passe administrateur invalide. Accès refusé.'
    ]);
}

if ($db) {
    try {
        if ($dbUser) {
            $userId = (int) $dbUser['id'];
            $username = $dbUser['username'];
            if ($email === 'admin@ecole-decode.fr' && in_array($username, ['Melvin', 'Melvin (Admin)', ''], true)) {
                $username = 'Admin';
            }
            $stmt = $db->prepare("UPDATE users SET username = ?, role = 'admin', login_attempts = 0, locked_until = NULL, last_login_at = CURRENT_TIMESTAMP WHERE id = ?");
            $stmt->execute([$username, $userId]);
        } else {
            $stmt = $db->prepare("INSERT INTO users (email, username, role, login_attempts, locked_until, first_login_at, last_login_at) VALUES (?, ?, 'admin', 0, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) ON CONFLICT (email) DO UPDATE SET role = 'admin', login_attempts = 0, locked_until = NULL, last_login_at = CURRENT_TIMESTAMP RETURNING id");
            $stmt->execute([$email, $username]);
            $row = $stmt->fetch();
            if ($row && !empty($row['id'])) {
                $userId = (int) $row['id'];
            }
        }
    } catch (Exception $e) {
        error_log('Admin login DB sync fallback: ' . $e->getMessage());
    }
}

$_SESSION['user_id'] = $userId;
$_SESSION['email'] = $email;
$_SESSION['username'] = $username;
$_SESSION['role'] = 'admin';
$_SESSION['admin_authenticated'] = true;
$_SESSION['last_login_at'] = (new DateTime())->format('Y-m-d H:i:s');
unset($_SESSION['firebase_uid'], $_SESSION['csrf_token']);
session_regenerate_id(true);
$csrfToken = generateCsrfToken();

sendJson(200, [
    'success' => true,
    'message' => 'Authentification administrateur réussie',
    'redirect' => 'admin.html',
    'csrf_token' => $csrfToken,
    'user' => [
        'id' => $userId,
        'name' => $username,
        'displayName' => $username,
        'email' => $email,
        'role' => 'admin',
        'title' => 'Chef de projet & Administrateur Système'
    ]
]);
