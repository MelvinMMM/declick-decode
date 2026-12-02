<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/session.php';

initSession();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('X-Content-Type-Options: nosniff');

if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Connexion requise']);
    exit;
}

try {
    $db   = Database::getInstance();
    $stmt = $db->prepare(
        'SELECT u.username, s.time_seconds, s.total_clicks, s.total_malus, s.composite_score, s.ending_type, s.achieved_at
         FROM scores s
         JOIN users u ON u.id = s.user_id
         WHERE u.role <> 'admin'
         ORDER BY s.composite_score ASC
         LIMIT 50'
    );
    $stmt->execute();
    $rows = $stmt->fetchAll();

    echo json_encode(['success' => true, 'leaderboard' => $rows]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false]);
}
