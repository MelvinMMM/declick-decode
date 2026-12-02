<?php
require_once __DIR__ . '/config/session.php';
require_once __DIR__ . '/includes/sidebar.php';

requireAuth();

$page = (string) ($_GET['page'] ?? '');
$allowedPages = [
    'settings' => __DIR__ . '/settings.html',
    'achievements' => __DIR__ . '/achievements.html',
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
$sidebarHtml = renderSidebar($page);
echo str_replace('<!-- SIDEBAR -->', $sidebarHtml, $html);
exit;
