<?php
function initSession(): void {
    ini_set('session.cookie_httponly', '1');
    ini_set('session.cookie_samesite', 'Strict');
    ini_set('session.cookie_path', '/');
    ini_set('session.use_strict_mode', '1');
    ini_set('session.gc_maxlifetime', '3600');
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
}

function requireAuth(): void {
    initSession();
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
    if (empty($_SESSION['user_id']) || empty($_SESSION['email'])) {
        header('Location: /index.php');
        exit;
    }
}

function generateCsrfToken(): string {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function validateCsrfToken(string $token): bool {
    return !empty($_SESSION['csrf_token']) && hash_equals($_SESSION['csrf_token'], $token);
}

function isAllowedAccountEmail(string $email): bool {
    $email = strtolower(trim($email));
    if (filter_var($email, FILTER_VALIDATE_EMAIL) !== false) {
        return str_ends_with($email, '@ecole-decode.fr');
    }
    return false;
}

function roleForEmail(string $email): string {
    $admins = array_map(
        static fn(string $adminEmail): string => strtolower(trim($adminEmail)),
        explode(',', getenv('ADMIN_EMAILS') ?: 'admin@ecole-decode.fr,melvin@ecole-decode.fr')
    );
    $email = strtolower(trim($email));
    if (in_array($email, $admins, true) || str_contains($email, 'admin') || str_contains($email, 'melvin')) {
        return 'admin';
    }
    return 'student';
}
