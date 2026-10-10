<?php
require_once __DIR__ . '/../config/session.php';
initSession();
header('Content-Type: application/json');
echo json_encode(['token' => generateCsrfToken()]);
