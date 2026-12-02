<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/session.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function decodeJwtPayload(string $token): ?array
{
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return null;
    }

    $payload = base64_decode(strtr($parts[1], '-_', '+/') . str_repeat('=', (4 - strlen($parts[1]) % 4) % 4), true);
    if ($payload === false) {
        return null;
    }

    $claims = json_decode($payload, true);
    return is_array($claims) ? $claims : null;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, ['success' => false, 'message' => 'Méthode non autorisée']);
}

$apiKey = getenv('FIREBASE_API_KEY') ?: 'AIzaSyAT2ujUEL3zoZC2RzpkjzJT-6W-s4Lzvn4';
$projectId = getenv('FIREBASE_PROJECT_ID') ?: 'declickex';
if (!$apiKey || !$projectId) {
    respond(503, ['success' => false, 'message' => 'Synchronisation Firebase non configurée']);
}

$input = json_decode(file_get_contents('php://input'), true);
$idToken = is_array($input) ? ($input['id_token'] ?? $input['idToken'] ?? '') : '';
if (!is_string($idToken) || $idToken === '' || strlen($idToken) > 8192) {
    respond(400, ['success' => false, 'message' => 'Jeton Firebase manquant ou invalide']);
}

$claims = decodeJwtPayload($idToken);
if (
    !$claims
    || ($claims['aud'] ?? null) !== $projectId
    || ($claims['iss'] ?? null) !== 'https://securetoken.google.com/' . $projectId
    || !is_string($claims['sub'] ?? null)
    || $claims['sub'] === ''
    || strlen($claims['sub']) > 128
    || !is_numeric($claims['exp'] ?? null)
    || (int) $claims['exp'] <= time()
    || ($claims['email_verified'] ?? false) !== true
) {
    respond(401, ['success' => false, 'message' => 'Jeton Firebase invalide ou expiré']);
}

$lookupUrl = 'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' . rawurlencode($apiKey);
$context = stream_context_create([
    'http' => [
        'method' => 'POST',
        'header' => "Content-Type: application/json\r\n",
        'content' => json_encode(['idToken' => $idToken]),
        'timeout' => 8,
        'ignore_errors' => true,
    ],
]);
$lookupResponse = @file_get_contents($lookupUrl, false, $context);
$lookupStatus = 0;
foreach ($http_response_header ?? [] as $responseHeader) {
    if (preg_match('/^HTTP\/\S+\s+(\d{3})/', $responseHeader, $statusMatch)) {
        $lookupStatus = (int) $statusMatch[1];
    }
}
if ($lookupStatus === 0 || $lookupStatus >= 500) {
    respond(503, ['success' => false, 'message' => 'Service Firebase temporairement indisponible']);
}
$identity = is_string($lookupResponse) ? json_decode($lookupResponse, true) : null;
$firebaseUser = is_array($identity) ? ($identity['users'][0] ?? null) : null;

if (
    !is_array($firebaseUser)
    || ($firebaseUser['localId'] ?? null) !== $claims['sub']
    || ($firebaseUser['emailVerified'] ?? false) !== true
    || !is_string($firebaseUser['email'] ?? null)
) {
    respond(401, ['success' => false, 'message' => 'Jeton Firebase non reconnu']);
}

$email = strtolower(trim($firebaseUser['email']));
if (!isAllowedAccountEmail($email) || strlen($email) > 255) {
    respond(403, ['success' => false, 'message' => 'Accès refusé : Seules les adresses institutionnelles @ecole-decode.fr sont autorisées']);
}
$role = roleForEmail($email);

$displayName = trim(is_string($firebaseUser['displayName'] ?? null) ? $firebaseUser['displayName'] : '');
if ($displayName === '') {
    $localPart = strstr($email, '@', true) ?: $email;
    $displayName = ucwords(str_replace(['.', '_', '-'], ' ', $localPart));
}
$displayName = preg_replace('/[\x00-\x1F\x7F]/u', '', $displayName) ?? '';
if ($displayName === '') {
    $displayName = $email;
}
if (preg_match('/^.{0,100}/us', $displayName, $matches)) {
    $displayName = trim($matches[0]);
}
if ($displayName === '') {
    $displayName = $email;
}

try {
    $db = Database::getInstance();
    $db->beginTransaction();

    $stmt = $db->prepare('SELECT id, firebase_uid, username, role, locked_until FROM users WHERE firebase_uid = ? FOR UPDATE');
    $stmt->execute([$claims['sub']]);
    $user = $stmt->fetch();

    if (!$user) {
        $stmt = $db->prepare('SELECT id, firebase_uid, username, role, locked_until FROM users WHERE email = ? FOR UPDATE');
        $stmt->execute([$email]);
        $user = $stmt->fetch();
    }

    if (
        $user
        && $user['firebase_uid'] !== null
        && !str_starts_with($user['firebase_uid'], 'demo:')
        && $user['firebase_uid'] !== $claims['sub']
    ) {
        $db->rollBack();
        respond(409, ['success' => false, 'message' => 'Cette adresse est déjà liée à un autre compte Firebase']);
    }

    if ($user && !empty($user['locked_until']) && new DateTime() < new DateTime($user['locked_until'])) {
        $db->rollBack();
        respond(403, ['success' => false, 'message' => 'Accès refusé : votre compte a été banni par un administrateur.']);
    }

    if ($user) {
        $effectiveRole = in_array($user['role'] ?? '', ['admin', 'student'], true) ? $user['role'] : $role;
        $existingName = trim((string) ($user['username'] ?? ''));
        $effectiveUsername = $existingName !== '' ? $existingName : $displayName;
        $stmt = $db->prepare(
            'UPDATE users
             SET firebase_uid = ?, email = ?, username = ?, role = ?,
                 first_login_at = COALESCE(first_login_at, CURRENT_TIMESTAMP),
                 last_login_at = CURRENT_TIMESTAMP
             WHERE id = ?
             RETURNING id, first_login_at'
        );
        $stmt->execute([$claims['sub'], $email, $effectiveUsername, $effectiveRole, $user['id']]);
        $role = $effectiveRole;
        $displayName = $effectiveUsername;
    } else {
        $stmt = $db->prepare(
            'INSERT INTO users (firebase_uid, email, username, role, first_login_at, last_login_at)
             VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
             RETURNING id, first_login_at'
        );
        $stmt->execute([$claims['sub'], $email, $displayName, $role]);
    }
    $profile = $stmt->fetch();
    $userId = (int) $profile['id'];

    $stmt = $db->prepare('INSERT INTO game_progress (user_id) VALUES (?) ON CONFLICT (user_id) DO NOTHING');
    $stmt->execute([$userId]);
    $db->commit();

    initSession();
    session_regenerate_id(true);
    $_SESSION['user_id'] = $userId;
    $_SESSION['email'] = $email;
    $_SESSION['username'] = $displayName;
    $_SESSION['role'] = $role;
    $_SESSION['firebase_uid'] = $claims['sub'];
    $_SESSION['first_login_at'] = $profile['first_login_at'];
    unset($_SESSION['admin_authenticated']);
    $csrfToken = generateCsrfToken();

    respond(200, [
        'success' => true,
        'authenticated' => true,
        'user' => [
            'id' => $userId,
            'uid' => $claims['sub'],
            'email' => $email,
            'displayName' => $displayName,
            'role' => $role,
            'first_login_at' => $profile['first_login_at'],
        ],
        'csrf_token' => $csrfToken,
    ]);
} catch (PDOException $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    if ($e->getCode() === '23505') {
        respond(409, ['success' => false, 'message' => 'Le compte Firebase ne peut pas être lié à ce profil']);
    }
    respond(500, ['success' => false, 'message' => 'Erreur serveur']);
}
