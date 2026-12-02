<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/session.php';

initSession();
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Méthode non autorisée']);
    exit;
}

if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'authenticated' => false]);
    exit;
}

try {
    $db = Database::getInstance();
    $stmt = $db->prepare('SELECT email, username, role, first_login_at, locked_until FROM users WHERE id = ?');
    $stmt->execute([(int) $_SESSION['user_id']]);
    $profile = $stmt->fetch();
    if (!$profile) {
        $_SESSION = [];
        session_destroy();
        http_response_code(401);
        echo json_encode(['success' => false, 'authenticated' => false]);
        exit;
    }

    if (!empty($profile['locked_until']) && new DateTime() < new DateTime($profile['locked_until'])) {
        $_SESSION = [];
        session_destroy();
        http_response_code(403);
        echo json_encode([
            'success' => false,
            'authenticated' => false,
            'banned' => true,
            'message' => 'Votre compte a été banni par un administrateur.',
        ], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
        exit;
    }

    $role = in_array($profile['role'] ?? '', ['admin', 'student'], true)
        ? $profile['role']
        : roleForEmail($profile['email']);
    $_SESSION['email'] = $profile['email'];
    $_SESSION['username'] = $profile['username'];
    $_SESSION['role'] = $role;
    $_SESSION['first_login_at'] = $profile['first_login_at'];
    if ($role !== 'admin') {
        unset($_SESSION['admin_authenticated']);
    }

    $progress = null;
    try {
        $progStmt = $db->prepare('SELECT counter, total_clicks, total_malus, game_started_at, game_ended_at, ending_type, reset_at FROM game_progress WHERE user_id = ?');
        $progStmt->execute([(int) $_SESSION['user_id']]);
        $progress = $progStmt->fetch() ?: null;
    } catch (PDOException $progEx) {
        $progress = null;
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Erreur serveur']);
    exit;
}

echo json_encode([
    'success' => true,
    'authenticated' => true,
    'admin_authenticated' => !empty($_SESSION['admin_authenticated']),
    'user' => [
        'id' => (int) $_SESSION['user_id'],
        'uid' => $_SESSION['firebase_uid'] ?? null,
        'email' => $profile['email'],
        'displayName' => $profile['username'],
        'role' => $role,
        'first_login_at' => $profile['first_login_at'],
    ],
    'progress' => $progress,
    'csrf_token' => generateCsrfToken(),
], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
