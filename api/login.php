<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/session.php';

initSession();
header('Content-Type: application/json');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Méthode non autorisée']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!validateCsrfToken($input['csrf_token'] ?? '')) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Token CSRF invalide']);
    exit;
}

$rawEmail = strtolower(trim($input['email'] ?? ''));
$email    = filter_var($rawEmail, FILTER_VALIDATE_EMAIL);
$password = $input['password'] ?? '';

if (!$email || !str_ends_with($email, '@ecole-decode.fr')) {
    http_response_code($email ? 403 : 400);
    echo json_encode(['success' => false, 'message' => 'Accès réservé aux étudiants @ecole-decode.fr']);
    exit;
}

try {
    $db   = Database::getInstance();
    $stmt   = $db->prepare('SELECT id, password_hash, username, role, locked_until, login_attempts FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Identifiants incorrects']);
        exit;
    }

    if ($user['locked_until'] && new DateTime() < new DateTime($user['locked_until'])) {
        http_response_code(423);
        echo json_encode(['success' => false, 'message' => 'Compte temporairement verrouillé. Réessayez plus tard.']);
        exit;
    }

    if (!$user['password_hash'] || !password_verify($password, $user['password_hash'])) {
        if (!$user['password_hash']) {
            http_response_code(401);
            echo json_encode(['success' => false, 'message' => 'Identifiants incorrects']);
            exit;
        }
        $attempts = $user['login_attempts'] + 1;
        $lockedUntil = null;
        if ($attempts >= 5) {
            $lockedUntil = (new DateTime())->modify('+15 minutes')->format('Y-m-d H:i:s');
            $attempts = 0;
        }
        $stmt = $db->prepare('UPDATE users SET login_attempts = ?, locked_until = ? WHERE id = ?');
        $stmt->execute([$attempts, $lockedUntil, $user['id']]);
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Identifiants incorrects']);
        exit;
    }

    $now = (new DateTime())->format('Y-m-d H:i:s');
    $role = roleForEmail($email);
    $stmt = $db->prepare('SELECT first_login_at FROM users WHERE id = ?');
    $stmt->execute([$user['id']]);
    $loginData = $stmt->fetch();

    $firstLogin = $loginData['first_login_at'];
    if ($firstLogin === null) {
        $stmt = $db->prepare('UPDATE users SET role = ?, login_attempts = 0, locked_until = NULL, last_login_at = ?, first_login_at = ? WHERE id = ?');
        $stmt->execute([$role, $now, $now, $user['id']]);
    } else {
        $stmt = $db->prepare('UPDATE users SET role = ?, login_attempts = 0, locked_until = NULL, last_login_at = ? WHERE id = ?');
        $stmt->execute([$role, $now, $user['id']]);
    }

    $_SESSION['user_id']        = (int) $user['id'];
    $_SESSION['email']          = $email;
    $_SESSION['username']       = $user['username'];
    $_SESSION['role']           = $role;
    $_SESSION['first_login_at'] = $firstLogin ?? $now;
    unset($_SESSION['firebase_uid'], $_SESSION['admin_authenticated']);
    session_regenerate_id(true);

    echo json_encode([
        'success'        => true,
        'username'       => $user['username'],
        'role'           => $role,
        'first_login_at' => $firstLogin ?? $now
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Erreur serveur']);
}
