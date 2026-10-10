<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/session.php';

initSession();
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || empty($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false]);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!validateCsrfToken($input['csrf_token'] ?? '')) {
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
    $db   = Database::getInstance();
    $stmt = $db->prepare('UPDATE game_progress SET counter = ?, total_clicks = ?, total_malus = ?, achievements = ? WHERE user_id = ?');
    $stmt->execute([$counter, $totalClicks, $totalMalus, $achievements, $userId]);
    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false]);
}
