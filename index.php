<?php
require_once __DIR__ . '/config/session.php';
initSession();
if (!empty($_SESSION['user_id'])) {
    header('Location: /game.php');
    exit;
}
$csrfToken = generateCsrfToken();
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Decodex · Authentification</title>
    <link rel="stylesheet" href="/assets/css/auth.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
</head>
<body class="auth-body">
    <div class="auth-layout">
        <div class="auth-sidebar">
            <div class="sidebar-logo">
                <img src="/assets/img/Decodelogo.svg" alt=".decodex" style="height: 26px; max-width: 130px; display: block; filter: brightness(0) invert(1);">
            </div>
            <div class="sidebar-welcome">
                <h2>Bienvenue aux portes<br>de la .dimension .Decode</h2>
                <p>Si vous êtes ici, c’est que vous faites partie de la communauté des .Decodeurs.</p>
                <p>Pour accéder à votre espace personnel, veuillez vous connecter avec vos identifiants.</p>
            </div>
        </div>
        <div class="auth-main">
            <div class="auth-topbar">
                <nav class="breadcrumb">
                    <span class="bc-home">&#8962;</span>
                    <span class="bc-sep">&rsaquo;</span>
                    <span>Auth</span>
                    <span class="bc-sep">&rsaquo;</span>
                    <span class="bc-current" id="bc-mode">Login</span>
                </nav>
                <div class="topbar-right">
                    <span class="icon-btn">&#9881;</span>
                    <span class="icon-btn">&#128276;</span>
                    <span class="user-chip">Invité</span>
                </div>
            </div>
            <div class="auth-content">
                <div class="auth-card">
                    <h1>Bienvenue</h1>
                    <p class="auth-subtitle" id="auth-subtitle">Connectez-vous avec votre compte Google .Decode</p>
                    <div id="auth-error" class="auth-error hidden"></div>

                    <div id="step-google" style="margin-top: 15px;">
                        <button class="btn-google" id="google-signin-btn" type="button">
                            <svg viewBox="0 0 24 24" width="18" height="18"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                            Se connecter via Google (@ecole-decode.fr)
                        </button>
                    </div>

                    <div class="auth-notice" style="margin-top: 24px; padding: 14px 16px; background: rgba(66, 133, 244, 0.05); border: 1px solid rgba(66, 133, 244, 0.2); border-radius: 8px; font-size: 13px; color: #475569; text-align: left; line-height: 1.5;">
                        <div style="font-weight: 600; color: #1e293b; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
                            <span>🏛️</span> Accès Sécurisé Intranet .Decode
                        </div>
                        <div>L'accès est strictement réservé aux membres munis d'une adresse officielle <strong>@ecole-decode.fr</strong>. Tout autre compte sera automatiquement rejeté par le serveur.</div>
                    </div>

                    <div style="margin-top: 18px; text-align: center;">
                        <a href="adminconnexion.html" style="font-size: 12px; color: #64748b; text-decoration: none; display: inline-flex; align-items: center; gap: 5px; transition: color 0.2s;" onmouseover="this.style.color='#6C63FF'" onmouseout="this.style.color='#64748b'">
                            <span>🛡️</span> Accès console d'administration
                        </a>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <script>
        const CSRF_TOKEN = <?= json_encode($csrfToken) ?>;
    </script>
    <script type="module">
        import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
        import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';

        const firebaseConfig = {
            apiKey: "AIzaSyAT2ujUEL3zoZC2RzpkjzJT-6W-s4Lzvn4",
            authDomain: "declickex.firebaseapp.com",
            projectId: "declickex",
            storageBucket: "declickex.firebasestorage.app",
            messagingSenderId: "1012852395563",
            appId: "1:1012852395563:web:6da564a863de084fede46e",
            measurementId: "G-RLJPBMMZ6M"
        };

        const app = initializeApp(firebaseConfig);
        const auth = getAuth(app);
        const googleProvider = new GoogleAuthProvider();
        googleProvider.setCustomParameters({ prompt: 'select_account' });

        const googleBtn = document.getElementById('google-signin-btn');
        const authError = document.getElementById('auth-error');

        function showGoogleError(msg) {
            if (authError) {
                authError.textContent = msg;
                authError.classList.remove('hidden');
            } else {
                alert(msg);
            }
        }

        if (googleBtn) {
            googleBtn.disabled = false;
            googleBtn.addEventListener('click', async () => {
                if (authError) authError.classList.add('hidden');
                googleBtn.disabled = true;
                const originalHtml = googleBtn.innerHTML;
                googleBtn.innerHTML = 'Connexion en cours...';

                try {
                    const result = await signInWithPopup(auth, googleProvider);
                    const user = result.user;
                    const email = (user.email || '').toLowerCase().trim();

                    // Règle Melvin : L'email doit impérativement se terminer par @ecole-decode.fr
                    if (!email.endsWith('@ecole-decode.fr')) {
                        await signOut(auth);
                        showGoogleError("Accès refusé : Seuls les comptes institutionnels @ecole-decode.fr sont autorisés. Votre adresse (" + (user.email || 'inconnue') + ") n'a pas accès à l'intranet.");
                        googleBtn.disabled = false;
                        googleBtn.innerHTML = originalHtml;
                        return;
                    }

                    const idToken = await user.getIdToken();

                    const res = await fetch('/api/sync_user.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ id_token: idToken, idToken: idToken, csrf_token: CSRF_TOKEN })
                    });
                    const data = await res.json();
                    if (data.success) {
                        window.location.href = '/game.php';
                    } else {
                        showGoogleError(data.message || 'Erreur lors de la synchronisation du compte.');
                        googleBtn.disabled = false;
                        googleBtn.innerHTML = originalHtml;
                    }
                } catch (error) {
                    googleBtn.disabled = false;
                    googleBtn.innerHTML = originalHtml;
                    if (error.code === 'auth/popup-closed-by-user') {
                        showGoogleError("Connexion annulée par l'utilisateur.");
                    } else if (error.code === 'auth/popup-blocked') {
                        showGoogleError("La fenêtre Google a été bloquée par le navigateur. Autorisez les popups.");
                    } else {
                        showGoogleError("Erreur Google Sign-In : " + (error.message || error.code || 'Inconnue'));
                    }
                    console.error('Google Sign-in Error:', error);
                }
            });
        }
    </script>
</body>
</html>
