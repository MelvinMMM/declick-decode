<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/session.php';

initSession();
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Méthode non autorisée']);
    exit;
}

if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Connexion requise']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

$isAdmin = (($_SESSION['role'] ?? '') === 'admin');
if (!$isAdmin && !validateCsrfToken($input['csrf_token'] ?? '')) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Token CSRF invalide']);
    exit;
}

$userId       = (int) $_SESSION['user_id'];
$counter      = max(0, min(999999, (int) ($input['counter'] ?? 999999)));
$totalClicks  = max(0, (int) ($input['total_clicks'] ?? 0));
$totalMalus   = max(0, (int) ($input['total_malus'] ?? 0));
$achievements = json_encode($input['achievements'] ?? []);

try {
    $db = Database::getInstance();
    if ($isAdmin) {
        $stmt = $db->prepare('UPDATE game_progress SET counter = ?');
        $stmt->execute([$counter]);
    } else {
        $stmt = $db->prepare('UPDATE game_progress SET counter = ?, total_clicks = ?, total_malus = ?, achievements = CAST(? AS JSONB) WHERE user_id = ?');
        $stmt->execute([$counter, $totalClicks, $totalMalus, $achievements, $userId]);
    }
    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false]);
}
