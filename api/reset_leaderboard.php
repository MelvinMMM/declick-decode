<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/session.php';

initSession();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Méthode non autorisée']);
    exit;
}

if (empty($_SESSION['user_id']) || ($_SESSION['role'] ?? '') !== 'admin' || empty($_SESSION['admin_authenticated'])) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Accès refusé : privilèges administrateur requis']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
if (!validateCsrfToken($input['csrf_token'] ?? '')) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Token CSRF invalide ou expiré']);
    exit;
}

try {
    $db = Database::getInstance();
    $stmt = $db->prepare('DELETE FROM scores');
    $stmt->execute();
    echo json_encode(['success' => true, 'message' => 'Classement général réinitialisé avec succès']);
} catch (PDOException $e) {
    error_log('Erreur réinitialisation classement : ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Erreur serveur lors de la réinitialisation du classement']);
}

