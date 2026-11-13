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
    if (empty($_SESSION['user_id'])) {
        header('Location: /decliqueur/index.php');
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
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false
        && str_ends_with($email, '@ecole-decode.fr');
}

function roleForEmail(string $email): string {
    $admins = array_map(
        static fn(string $adminEmail): string => strtolower(trim($adminEmail)),
        explode(',', getenv('ADMIN_EMAILS') ?: '')
    );
    return in_array(strtolower(trim($email)), $admins, true) ? 'admin' : 'student';
}
