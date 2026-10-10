<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/session.php';

initSession();
header('Content-Type: application/json');

if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false]);
    exit;
}

$userId = (int) $_SESSION['user_id'];

try {
    $db   = Database::getInstance();
    $stmt = $db->prepare('SELECT gp.counter, gp.total_clicks, gp.total_malus, gp.achievements, gp.game_started_at, u.first_login_at, u.username FROM game_progress gp JOIN users u ON u.id = gp.user_id WHERE gp.user_id = ?');
    $stmt->execute([$userId]);
    $progress = $stmt->fetch();

    if (!$progress) {
        echo json_encode(['success' => false, 'message' => 'Progression introuvable']);
        exit;
    }

    echo json_encode([
        'success'          => true,
        'counter'          => (int) $progress['counter'],
        'total_clicks'     => (int) $progress['total_clicks'],
        'total_malus'      => (int) $progress['total_malus'],
        'achievements'     => json_decode($progress['achievements'] ?? '[]', true),
        'first_login_at'   => $progress['first_login_at'],
        'username'         => $progress['username'],
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false]);
}
