<?php
require_once __DIR__ . '/../config/session.php';
initSession();
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (validateCsrfToken($input['csrf_token'] ?? '')) {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
        }
        session_destroy();
        header('Content-Type: application/json');
        echo json_encode(['success' => true]);
        exit;
    }
}
header('Content-Type: application/json');
http_response_code(403);
echo json_encode(['success' => false]);
