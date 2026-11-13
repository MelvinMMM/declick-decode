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

// READ (Consultation) : Accessible aux utilisateurs authentifiés
if ($method === 'GET') {
    try {
        $db = Database::getInstance();
        $stmt = $db->query('SELECT id, email, username, role, created_at, locked_until FROM users ORDER BY id ASC');
        $users = $stmt->fetchAll();

        // Si la base est encore vide, injecter les utilisateurs par défaut
        if (empty($users)) {
            $defaultUsers = [
                ['admin@ecole-decode.fr', 'Melvin (Admin)', 'admin'],
                ['najat.ahriche@ecole-decode.fr', 'Najat Ahriche', 'student'],
                ['flavie.salle@ecole-decode.fr', 'Flavie Sallé', 'student'],
                ['mathis@ecole-decode.fr', 'Mathis', 'student']
            ];
            $insert = $db->prepare('INSERT INTO users (email, username, role) VALUES (?, ?, ?) ON CONFLICT (email) DO NOTHING');
            foreach ($defaultUsers as $u) {
                $insert->execute($u);
            }
            $stmt = $db->query('SELECT id, email, username, role, created_at, locked_until FROM users ORDER BY id ASC');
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

// Opérations de mutation (CREATE, UPDATE, DELETE) réservées aux administrateurs
$isAdmin = (($_SESSION['role'] ?? '') === 'admin');
if (!$isAdmin) {
    sendJson(403, ['success' => false, 'message' => 'Accès refusé : privilèges administrateur requis pour modifier les utilisateurs']);
}

$rawInput = file_get_contents('php://input');
$input = json_decode($rawInput, true) ?? [];
$action = strtolower(trim($input['action'] ?? ''));

// Règle de validation CSRF pour toute mutation côté serveur
if (!validateCsrfToken($input['csrf_token'] ?? '')) {
    // Si la requête provient d'un appel AJAX admin autorisé avec token valide
    if (empty($_SESSION['csrf_token']) || empty($input['csrf_token']) || !hash_equals($_SESSION['csrf_token'], (string) $input['csrf_token'])) {
        sendJson(403, ['success' => false, 'message' => 'Token CSRF invalide ou expiré']);
    }
}

// CREATE (Création d'un nouvel utilisateur)
if ($method === 'POST' && ($action === 'create' || empty($action))) {
    $rawEmail  = strtolower(trim($input['email'] ?? ''));
    $email     = filter_var($rawEmail, FILTER_VALIDATE_EMAIL);
    $username  = htmlspecialchars(trim($input['username'] ?? ''), ENT_QUOTES, 'UTF-8');
    $role      = in_array($input['role'] ?? '', ['admin', 'student'], true) ? $input['role'] : 'student';

    // Validation stricte des entrées côté serveur
    if (!$email || !str_ends_with($email, '@ecole-decode.fr')) {
        sendJson(400, ['success' => false, 'message' => 'Adresse email invalide. Le domaine @ecole-decode.fr est obligatoire.']);
    }

    if (mb_strlen($username) < 2 || mb_strlen($username) > 100) {
        sendJson(400, ['success' => false, 'message' => 'Le nom d\'utilisateur doit comporter entre 2 et 100 caractères.']);
    }

    try {
        $db = Database::getInstance();

        // Vérification d'unicité
        $check = $db->prepare('SELECT id FROM users WHERE email = ?');
        $check->execute([$email]);
        if ($check->fetch()) {
            sendJson(409, ['success' => false, 'message' => 'Un utilisateur avec cette adresse email existe déjà.']);
        }

        $stmt = $db->prepare('INSERT INTO users (email, username, role) VALUES (?, ?, ?) RETURNING id, email, username, role, created_at');
        $stmt->execute([$email, $username, $role]);
        $newUser = $stmt->fetch();

        // Initialisation de la progression associée dans game_progress
        if ($newUser && !empty($newUser['id'])) {
            $progStmt = $db->prepare('INSERT INTO game_progress (user_id, counter) VALUES (?, 999999) ON CONFLICT (user_id) DO NOTHING');
            $progStmt->execute([(int) $newUser['id']]);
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

// UPDATE (Modification du rôle ou des informations d'un utilisateur)
if ($method === 'PUT' || ($method === 'POST' && $action === 'update')) {
    $userId   = (int) ($input['id'] ?? 0);
    $newRole  = $input['role'] ?? null;
    $newName  = isset($input['username']) ? htmlspecialchars(trim($input['username']), ENT_QUOTES, 'UTF-8') : null;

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

        // Vérification existence
        $check = $db->prepare('SELECT id, email, role, username FROM users WHERE id = ?');
        $check->execute([$userId]);
        $existing = $check->fetch();
        if (!$existing) {
            sendJson(404, ['success' => false, 'message' => 'Utilisateur introuvable']);
        }

        $finalRole = $newRole ?? $existing['role'];
        $finalName = $newName ?? $existing['username'];

        $update = $db->prepare('UPDATE users SET role = ?, username = ? WHERE id = ?');
        $update->execute([$finalRole, $finalName, $userId]);

        sendJson(200, [
            'success' => true,
            'message' => 'Utilisateur mis à jour avec succès',
            'user'    => [
                'id'       => $userId,
                'email'    => $existing['email'],
                'username' => $finalName,
                'role'     => $finalRole
            ]
        ]);
    } catch (PDOException $e) {
        error_log('Erreur mise à jour utilisateur : ' . $e->getMessage());
        sendJson(500, ['success' => false, 'message' => 'Erreur serveur lors de la mise à jour de l\'utilisateur']);
    }
}

// DELETE (Suppression d'un utilisateur et de ses données associées)
if ($method === 'DELETE' || ($method === 'POST' && $action === 'delete')) {
    $userId = (int) ($input['id'] ?? 0);

    if ($userId <= 0) {
        sendJson(400, ['success' => false, 'message' => 'Identifiant utilisateur invalide']);
    }

    // Protection : Ne pas se supprimer soi-même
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

        // La suppression dans users propage automatiquement en cascade sur game_progress et scores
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

