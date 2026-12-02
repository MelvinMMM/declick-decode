<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/session.php';

initSession();
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function sendJson(int $status, array $data): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

$isAdmin = (($_SESSION['role'] ?? '') === 'admin') && !empty($_SESSION['admin_authenticated']);
if (!$isAdmin) {
    sendJson(403, ['success' => false, 'message' => 'Accès refusé : privilèges administrateur requis pour accéder aux utilisateurs']);
}

if ($method === 'GET') {
    try {
        $db = Database::getInstance();
        $selectSql = 'SELECT id, email, username, role, created_at, locked_until,
                             COALESCE((SELECT counter FROM game_progress WHERE user_id = users.id LIMIT 1), 999999) AS counter,
                             COALESCE((SELECT total_clicks FROM game_progress WHERE user_id = users.id LIMIT 1), 0) AS total_clicks,
                             COALESCE((SELECT total_malus FROM game_progress WHERE user_id = users.id LIMIT 1), 0) AS total_malus,
                             (SELECT ending_type FROM game_progress WHERE user_id = users.id LIMIT 1) AS ending_type
                      FROM users
                      ORDER BY id ASC';
        $stmt = $db->query($selectSql);
        $users = $stmt->fetchAll();

        if (empty($users)) {
            $defaultUsers = [
                ['admin@ecole-decode.fr', 'Admin', 'admin'],
                ['najat.ahriche@ecole-decode.fr', 'Najat Ahriche', 'student'],
                ['flavie.salle@ecole-decode.fr', 'Flavie Sallé', 'student'],
                ['mathis@ecole-decode.fr', 'Mathis', 'student']
            ];
            $insert = $db->prepare('INSERT INTO users (email, username, role) VALUES (?, ?, ?) ON CONFLICT (email) DO NOTHING');
            foreach ($defaultUsers as $u) {
                $insert->execute($u);
            }
            $stmt = $db->query($selectSql);
            $users = $stmt->fetchAll();
        }

        sendJson(200, [
            'success' => true,
            'count'   => count($users),
            'users'   => $users
        ]);
    } catch (PDOException $e) {
        error_log('Erreur lecture utilisateurs : ' . $e->getMessage());
        sendJson(500, ['success' => false, 'message' => 'Erreur de base de données lors de la récupération des utilisateurs']);
    }
}

$rawInput = file_get_contents('php://input');
$input = json_decode($rawInput, true) ?? [];
$action = strtolower(trim((string) ($input['action'] ?? '')));

if (!validateCsrfToken((string) ($input['csrf_token'] ?? ''))) {
    if (empty($_SESSION['csrf_token']) || empty($input['csrf_token']) || !hash_equals($_SESSION['csrf_token'], (string) $input['csrf_token'])) {
        sendJson(403, ['success' => false, 'message' => 'Token CSRF invalide ou expiré']);
    }
}

if ($method === 'POST' && ($action === 'create' || empty($action))) {
    $rawEmail  = strtolower(trim((string) ($input['email'] ?? '')));
    $email     = filter_var($rawEmail, FILTER_VALIDATE_EMAIL);
    $username  = htmlspecialchars(trim((string) ($input['username'] ?? '')), ENT_QUOTES, 'UTF-8');
    $role      = in_array($input['role'] ?? '', ['admin', 'student'], true) ? $input['role'] : 'student';

    if (!$email || !str_ends_with($email, '@ecole-decode.fr')) {
        sendJson(400, ['success' => false, 'message' => 'Adresse email invalide. Le domaine @ecole-decode.fr est obligatoire.']);
    }

    if (mb_strlen($username) < 2 || mb_strlen($username) > 100) {
        sendJson(400, ['success' => false, 'message' => 'Le nom d\'utilisateur doit comporter entre 2 et 100 caractères.']);
    }

    try {
        $db = Database::getInstance();

        $check = $db->prepare('SELECT id FROM users WHERE email = ?');
        $check->execute([$email]);
        if ($check->fetch()) {
            sendJson(409, ['success' => false, 'message' => 'Un utilisateur avec cette adresse email existe déjà.']);
        }

        $stmt = $db->prepare('INSERT INTO users (email, username, role) VALUES (?, ?, ?) RETURNING id, email, username, role, created_at, locked_until');
        $stmt->execute([$email, $username, $role]);
        $newUser = $stmt->fetch();

        if ($newUser && !empty($newUser['id'])) {
            $progStmt = $db->prepare('INSERT INTO game_progress (user_id, counter) VALUES (?, 999999) ON CONFLICT (user_id) DO NOTHING');
            $progStmt->execute([(int) $newUser['id']]);
            $newUser['counter'] = 999999;
            $newUser['total_clicks'] = 0;
            $newUser['total_malus'] = 0;
            $newUser['ending_type'] = null;
        }

        sendJson(201, [
            'success' => true,
            'message' => 'Utilisateur créé avec succès en base de données',
            'user'    => $newUser
        ]);
    } catch (PDOException $e) {
        error_log('Erreur création utilisateur : ' . $e->getMessage());
        sendJson(500, ['success' => false, 'message' => 'Erreur serveur lors de la création de l\'utilisateur']);
    }
}

if ($method === 'POST' && $action === 'reset_progress') {
    $userId = (int) ($input['id'] ?? 0);
    if ($userId <= 0) {
        sendJson(400, ['success' => false, 'message' => 'Identifiant utilisateur manquant ou invalide']);
    }

    try {
        $db = Database::getInstance();
        $check = $db->prepare('SELECT id, email, username FROM users WHERE id = ?');
        $check->execute([$userId]);
        $existing = $check->fetch();
        if (!$existing) {
            sendJson(404, ['success' => false, 'message' => 'Utilisateur introuvable']);
        }

        $resetStmt = $db->prepare(
            "INSERT INTO game_progress (user_id, counter, total_clicks, total_malus, game_started_at, game_ended_at, ending_type, achievements, reset_at)
             VALUES (?, 999999, 0, 0, NULL, NULL, NULL, '[]'::jsonb, CURRENT_TIMESTAMP)
             ON CONFLICT (user_id) DO UPDATE SET
                 counter = 999999,
                 total_clicks = 0,
                 total_malus = 0,
                 game_started_at = NULL,
                 game_ended_at = NULL,
                 ending_type = NULL,
                 achievements = '[]'::jsonb,
                 reset_at = CURRENT_TIMESTAMP"
        );
        $resetStmt->execute([$userId]);

        sendJson(200, [
            'success' => true,
            'message' => "Progression de {$existing['username']} réinitialisée à 999 999 clics !",
            'user'    => [
                'id'           => $userId,
                'email'        => $existing['email'],
                'username'     => $existing['username'],
                'counter'      => 999999,
                'total_clicks' => 0,
                'total_malus'  => 0,
                'ending_type'  => null
            ]
        ]);
    } catch (PDOException $e) {
        error_log('Erreur réinitialisation progression : ' . $e->getMessage());
        sendJson(500, ['success' => false, 'message' => 'Erreur serveur lors de la réinitialisation de la progression']);
    }
}

if ($method === 'PUT' || ($method === 'POST' && in_array($action, ['update', 'ban', 'unban'], true))) {
    $userId   = (int) ($input['id'] ?? 0);
    $newRole  = $input['role'] ?? null;
    $newName  = isset($input['username']) ? htmlspecialchars(trim((string) $input['username']), ENT_QUOTES, 'UTF-8') : null;

    $hasBanChange = ($action === 'ban' || $action === 'unban')
        || array_key_exists('banned', $input)
        || array_key_exists('status', $input)
        || array_key_exists('locked_until', $input);

    $shouldBan = false;
    if ($action === 'ban') {
        $shouldBan = true;
    } elseif ($action === 'unban') {
        $shouldBan = false;
    } elseif (array_key_exists('banned', $input)) {
        $shouldBan = (bool) $input['banned'];
    } elseif (array_key_exists('status', $input)) {
        $shouldBan = ($input['status'] === 'banned');
    } elseif (array_key_exists('locked_until', $input)) {
        $shouldBan = !empty($input['locked_until']);
    }

    if ($userId <= 0) {
        sendJson(400, ['success' => false, 'message' => 'Identifiant utilisateur manquant ou invalide']);
    }

    if ($newRole !== null && !in_array($newRole, ['admin', 'student'], true)) {
        sendJson(400, ['success' => false, 'message' => 'Rôle invalide (seuls "admin" et "student" sont autorisés)']);
    }

    if ($newName !== null && (mb_strlen($newName) < 2 || mb_strlen($newName) > 100)) {
        sendJson(400, ['success' => false, 'message' => 'Le nom d\'utilisateur doit comporter entre 2 et 100 caractères']);
    }

    try {
        $db = Database::getInstance();

        $check = $db->prepare('SELECT id, email, role, username, created_at, locked_until, login_attempts FROM users WHERE id = ?');
        $check->execute([$userId]);
        $existing = $check->fetch();
        if (!$existing) {
            sendJson(404, ['success' => false, 'message' => 'Utilisateur introuvable']);
        }

        $isSelf = !empty($_SESSION['user_id']) && (int) $_SESSION['user_id'] === $userId;
        $finalRole = $newRole ?? $existing['role'];
        $finalName = $newName ?? $existing['username'];

        if ($isSelf && $finalRole !== 'admin') {
            sendJson(400, ['success' => false, 'message' => 'Impossible de retirer les droits administrateur de votre propre compte actif']);
        }

        if ($isSelf && $hasBanChange && $shouldBan) {
            sendJson(400, ['success' => false, 'message' => 'Impossible de bannir votre propre compte administrateur actif']);
        }

        $finalLockedUntil = $existing['locked_until'];
        $finalLoginAttempts = (int) ($existing['login_attempts'] ?? 0);
        if ($hasBanChange) {
            $finalLockedUntil = $shouldBan ? '2099-12-31 23:59:59+00' : null;
            if (!$shouldBan) {
                $finalLoginAttempts = 0;
            }
        }

        $update = $db->prepare('UPDATE users SET role = ?, username = ?, locked_until = ?, login_attempts = ? WHERE id = ? RETURNING id, email, username, role, created_at, locked_until');
        $update->execute([$finalRole, $finalName, $finalLockedUntil, $finalLoginAttempts, $userId]);
        $updatedUser = $update->fetch();

        if ($isSelf && $updatedUser) {
            $_SESSION['username'] = $updatedUser['username'];
            $_SESSION['role'] = $updatedUser['role'];
        }

        sendJson(200, [
            'success' => true,
            'message' => 'Utilisateur mis à jour avec succès',
            'user'    => $updatedUser ?: [
                'id'           => $userId,
                'email'        => $existing['email'],
                'username'     => $finalName,
                'role'         => $finalRole,
                'created_at'   => $existing['created_at'],
                'locked_until' => $finalLockedUntil
            ]
        ]);
    } catch (PDOException $e) {
        error_log('Erreur mise à jour utilisateur : ' . $e->getMessage());
        sendJson(500, ['success' => false, 'message' => 'Erreur serveur lors de la mise à jour de l\'utilisateur']);
    }
}

if ($method === 'DELETE' || ($method === 'POST' && $action === 'delete')) {
    $userId = (int) ($input['id'] ?? 0);

    if ($userId <= 0) {
        sendJson(400, ['success' => false, 'message' => 'Identifiant utilisateur invalide']);
    }

    if (!empty($_SESSION['user_id']) && (int) $_SESSION['user_id'] === $userId) {
        sendJson(400, ['success' => false, 'message' => 'Impossible de supprimer votre propre compte administrateur actif']);
    }

    try {
        $db = Database::getInstance();

        $check = $db->prepare('SELECT id, email, username FROM users WHERE id = ?');
        $check->execute([$userId]);
        $existing = $check->fetch();
        if (!$existing) {
            sendJson(404, ['success' => false, 'message' => 'Utilisateur introuvable en base']);
        }

        $del = $db->prepare('DELETE FROM users WHERE id = ?');
        $del->execute([$userId]);

        sendJson(200, [
            'success' => true,
            'message' => "Utilisateur {$existing['username']} ({$existing['email']}) supprimé définitivement avec succès"
        ]);
    } catch (PDOException $e) {
        error_log('Erreur suppression utilisateur : ' . $e->getMessage());
        sendJson(500, ['success' => false, 'message' => 'Erreur serveur lors de la suppression de l\'utilisateur']);
    }
}

sendJson(405, ['success' => false, 'message' => 'Méthode HTTP non autorisée']);
