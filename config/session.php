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

    if (class_exists('Database', false) || is_file(__DIR__ . '/database.php')) {
        require_once __DIR__ . '/database.php';
        try {
            $db = Database::getInstance();
            $stmt = $db->prepare('SELECT username, role, locked_until FROM users WHERE id = ?');
            $stmt->execute([(int) $_SESSION['user_id']]);
            $profile = $stmt->fetch();
            if (!$profile) {
                $_SESSION = [];
                session_destroy();
                header('Location: /index.php');
                exit;
            }
            if (!empty($profile['locked_until']) && new DateTime() < new DateTime($profile['locked_until'])) {
                $_SESSION = [];
                session_destroy();
                header('Location: /index.php?banned=1');
                exit;
            }
            if (in_array($profile['role'] ?? '', ['admin', 'student'], true)) {
                $_SESSION['role'] = $profile['role'];
                if ($profile['role'] !== 'admin') {
                    unset($_SESSION['admin_authenticated']);
                }
            }
            if (!empty($profile['username'])) {
                $_SESSION['username'] = $profile['username'];
            }
        } catch (Throwable $e) {
            error_log('requireAuth DB sync skipped: ' . $e->getMessage());
        }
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
