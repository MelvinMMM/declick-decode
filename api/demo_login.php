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

if (($_SERVER['APP_ENV'] ?? getenv('APP_ENV') ?: '') !== 'development') {
    respond(403, ['success' => false, 'message' => 'Connexion de démonstration désactivée']);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, ['success' => false, 'message' => 'Méthode non autorisée']);
}

$profiles = [
    'admin@ecole-decode.fr' => ['uid' => 'usr_admin', 'displayName' => 'Melvin'],
    'najat.ahriche@ecole-decode.fr' => ['uid' => 'usr_najat', 'displayName' => 'Najat Ahriche'],
    'flavie.salle@ecole-decode.fr' => ['uid' => 'usr_flavie', 'displayName' => 'Flavie Sallé--maixent'],
    'pchaddouk@phoenixperformance.pro' => ['uid' => 'usr_chaddouk', 'displayName' => 'Chaddouk'],
    'mathis@ecole-decode.fr' => ['uid' => 'usr_mathis', 'displayName' => 'Mathis'],
];

$input = json_decode(file_get_contents('php://input'), true);
$email = is_array($input) && is_string($input['email'] ?? null)
    ? strtolower(trim($input['email']))
    : '';

if (!isset($profiles[$email])) {
    respond(401, ['success' => false, 'message' => 'Profil de démonstration inconnu']);
}
$profile = $profiles[$email];
$role = roleForEmail($email);

try {
    $db = Database::getInstance();
    $db->beginTransaction();

    $stmt = $db->prepare('SELECT id, firebase_uid FROM users WHERE email = ? FOR UPDATE');
    $stmt->execute([$email]);
    $existing = $stmt->fetch();
    if ($existing && $existing['firebase_uid'] !== null && !str_starts_with($existing['firebase_uid'], 'demo:')) {
        $db->rollBack();
        respond(409, ['success' => false, 'message' => 'Ce profil est lié à une identité Firebase']);
    }

    $stmt = $db->prepare(
        'INSERT INTO users (email, username, role, first_login_at, last_login_at)
         VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
         ON CONFLICT (email) DO UPDATE
         SET username = EXCLUDED.username,
             role = EXCLUDED.role,
             first_login_at = COALESCE(users.first_login_at, CURRENT_TIMESTAMP),
             last_login_at = CURRENT_TIMESTAMP
         RETURNING id, first_login_at'
    );
    $stmt->execute([$email, $profile['displayName'], $role]);
    $user = $stmt->fetch();
    $userId = (int) $user['id'];

    $stmt = $db->prepare('INSERT INTO game_progress (user_id) VALUES (?) ON CONFLICT (user_id) DO NOTHING');
    $stmt->execute([$userId]);
    $db->commit();

    initSession();
    session_regenerate_id(true);
    $_SESSION['user_id'] = $userId;
    $_SESSION['email'] = $email;
    $_SESSION['username'] = $profile['displayName'];
    $_SESSION['role'] = $role;
    $_SESSION['firebase_uid'] = 'demo:' . $profile['uid'];
    $_SESSION['first_login_at'] = $user['first_login_at'];
    unset($_SESSION['csrf_token']);

    respond(200, [
        'success' => true,
        'authenticated' => true,
        'user' => [
            'id' => $userId,
            'uid' => 'demo:' . $profile['uid'],
            'email' => $email,
            'displayName' => $profile['displayName'],
            'role' => $role,
            'first_login_at' => $user['first_login_at'],
        ],
        'csrf_token' => generateCsrfToken(),
    ]);
} catch (PDOException $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    respond(500, ['success' => false, 'message' => 'Erreur serveur']);
}
