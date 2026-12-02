<?php
require_once __DIR__ . '/config/session.php';
require_once __DIR__ . '/includes/sidebar.php';

initSession();

if (empty($_SESSION['user_id']) || ($_SESSION['role'] ?? '') !== 'admin' || empty($_SESSION['admin_authenticated'])) {
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
    header('Location: /adminconnexion.html');
    exit;
}

$page = (string) ($_GET['page'] ?? 'admin');
$allowedPages = [
    'admin' => __DIR__ . '/admin.html',
    'users' => __DIR__ . '/users.html',
];

if (!isset($allowedPages[$page]) || !is_file($allowedPages[$page])) {
    http_response_code(404);
    exit;
}

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('X-Content-Type-Options: nosniff');

$html = (string) file_get_contents($allowedPages[$page]);
$sidebarHtml = renderSidebar($page, ['isAdmin' => true]);
echo str_replace('<!-- SIDEBAR -->', $sidebarHtml, $html);
exit;
