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
$username = htmlspecialchars(trim($input['username'] ?? ''), ENT_QUOTES, 'UTF-8');

if (!$email) {
    echo json_encode(['success' => false, 'message' => 'Email invalide']);
    exit;
}

if (!str_ends_with($email, '@ecole-decode.fr')) {
    echo json_encode(['success' => false, 'message' => 'Seuls les emails @ecole-decode.fr sont acceptés']);
    exit;
}

if (strlen($password) < 8) {
    echo json_encode(['success' => false, 'message' => 'Le mot de passe doit contenir au moins 8 caractères']);
    exit;
}

if (empty($username) || strlen($username) < 2 || strlen($username) > 100) {
    echo json_encode(['success' => false, 'message' => 'Nom d\'utilisateur invalide']);
    exit;
}

try {
    $db   = Database::getInstance();
    $stmt = $db->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$email]);

    if ($stmt->fetch()) {
        echo json_encode(['success' => false, 'message' => 'Email déjà utilisé']);
        exit;
    }

    $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
    $stmt = $db->prepare('INSERT INTO users (email, password_hash, username) VALUES (?, ?, ?)');
    $stmt->execute([$email, $hash, $username]);
    $userId = (int) $db->lastInsertId();

    $stmt = $db->prepare('INSERT INTO game_progress (user_id, counter, total_clicks, total_malus) VALUES (?, 999999, 0, 0)');
    $stmt->execute([$userId]);

    $_SESSION['user_id']  = $userId;
    $_SESSION['email']    = $email;
    $_SESSION['username'] = $username;
    session_regenerate_id(true);

    echo json_encode(['success' => true, 'username' => $username]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Erreur serveur']);
}
