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
if ($isAdmin) {
    echo json_encode([
        'success' => true,
        'excluded' => true,
        'message' => 'Score administrateur exclu du classement général',
    ]);
    exit;
}

if (!validateCsrfToken($input['csrf_token'] ?? '')) {
    http_response_code(403);
    echo json_encode(['success' => false]);
    exit;
}

$userId      = (int) $_SESSION['user_id'];
$timeSeconds = max(1, (int) ($input['time_seconds'] ?? 0));
$totalClicks = max(1, (int) ($input['total_clicks'] ?? 0));
$totalMalus  = max(0, (int) ($input['total_malus'] ?? 0));
$endingType  = in_array($input['ending_type'] ?? '', ['classic', 'bad', 'patient', 'achievement', 'second_ending']) ? $input['ending_type'] : 'classic';

$composite = (int) round(($timeSeconds * 0.4) + ($totalClicks * 0.3) + ($totalMalus * 100));

try {
    $db = Database::getInstance();
    $stmt = $db->prepare('INSERT INTO scores (user_id, time_seconds, total_clicks, total_malus, composite_score, ending_type) VALUES (?, ?, ?, ?, ?, ?)');
    $stmt->execute([$userId, $timeSeconds, $totalClicks, $totalMalus, $composite, $endingType]);

    $stmt = $db->prepare('UPDATE game_progress SET game_ended_at = NOW(), ending_type = ? WHERE user_id = ?');
    $stmt->execute([$endingType, $userId]);

    echo json_encode(['success' => true, 'composite_score' => $composite]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false]);
}
