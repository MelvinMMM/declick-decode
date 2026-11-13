<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/session.php';

initSession();
header('Content-Type: application/json');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false]);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!validateCsrfToken($input['csrf_token'] ?? '')) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Token CSRF invalide']);
    exit;
}

$rawEmail = strtolower(trim($input['email'] ?? ''));
$email = filter_var($rawEmail, FILTER_VALIDATE_EMAIL);

if (!$email || !str_ends_with($email, '@ecole-decode.fr')) {
    echo json_encode(['exists' => false, 'valid' => false]);
    exit;
}

try {
    $db   = Database::getInstance();
    $stmt = $db->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();
    echo json_encode(['exists' => (bool) $user, 'valid' => true]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false]);
}
