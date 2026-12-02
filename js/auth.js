import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { 
    getAuth, 
    GoogleAuthProvider, 
    signInWithPopup, 
    signOut as firebaseSignOut, 
    onAuthStateChanged 
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import firebaseConfig from './firebase-config.js';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
    prompt: 'select_account'
});

function showError(message) {
    const errorEl = document.getElementById('error-message');
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.style.color = 'red';
        errorEl.style.display = 'block';
    } else {
        console.error(message);
    }
}

function hideError() {
    const errorEl = document.getElementById('error-message');
    if (errorEl) {
        errorEl.style.display = 'none';
        errorEl.textContent = '';
    }
}

function syncServerResetIfNeeded(data) {
    try {
        const progress = data && data.progress;
        const email = data && data.user && data.user.email ? String(data.user.email).toLowerCase() : '';
        if (!progress || !progress.reset_at || !email) return false;

        const serverResetTs = Date.parse(progress.reset_at);
        if (isNaN(serverResetTs)) return false;

        const enc = encodeURIComponent(email);
        const userKey = `decodex_game_progress:${enc}`;
        const rawLocal = localStorage.getItem(userKey) || localStorage.getItem('decodex_game_progress');
        let localUpdatedAt = 0;
        let localCounter = 999999;
        if (rawLocal) {
            try {
                const parsed = JSON.parse(rawLocal);
                if (parsed && typeof parsed.updatedAt === 'number') localUpdatedAt = parsed.updatedAt;
                if (parsed && typeof parsed.counter === 'number') localCounter = parsed.counter;
            } catch (e) {}
        }

        if (serverResetTs > localUpdatedAt && (Number(progress.counter) === 999999 || localCounter !== 999999)) {
            const resetPayload = {
                counter: 999999,
                totalClicks: 0,
                totalMalus: 0,
                halfwayPhenomenonTriggered: false,
                satanEventTriggered: false,
                completed100kEvents: [],
                achievements: {},
                firstClickDone: false,
                updatedAt: serverResetTs
            };
            localStorage.setItem(userKey, JSON.stringify(resetPayload));
            localStorage.setItem(`decodex_remaining_clicks:${enc}`, '999999');
            localStorage.setItem('decodex_game_progress', JSON.stringify(resetPayload));
            localStorage.setItem('decodex_remaining_clicks', '999999');
            localStorage.removeItem(`decodex_glitch_state:${enc}`);
            localStorage.removeItem('decodex_glitch_state');
            localStorage.removeItem(`decodex_midway_triggered:${enc}`);
            localStorage.removeItem('decodex_midway_triggered');
            sessionStorage.removeItem('decodex_ending_shown');
            sessionStorage.removeItem('decodex_ending_active');
            return true;
        }
    } catch (e) {}
    return false;
}

function saveServerSession(data) {
    if (!data.user || !data.user.email) {
        throw new Error('Le serveur n’a pas renvoyé le profil connecté.');
    }

    sessionStorage.removeItem('decodex_logged_out');
    const resetApplied = syncServerResetIfNeeded(data);
    const user = {
        ...data.user,
        displayName: data.user.displayName || data.user.name || data.user.email,
        name: data.user.name || data.user.displayName || data.user.email,
        _serverResetApplied: resetApplied
    };
    window.DecodexApi.saveSession(user, data.csrf_token);
    return user;
}

async function syncFirebaseUser(user) {
    const idToken = await user.getIdToken();
    const data = await window.DecodexApi.request('sync_user.php', {
        method: 'POST',
        body: { idToken, id_token: idToken }
    });
    return saveServerSession(data);
}

async function loadServerSession() {
    try {
        const data = await window.DecodexApi.request('session.php');
        return saveServerSession(data);
    } catch (error) {
        if (error.status === 401) return null;
        throw error;
    }
}

export async function signInWithGoogle() {
    hideError();
    const googleBtn = document.getElementById('google-signin-btn');
    if (googleBtn) googleBtn.disabled = true;
    try {
        const result = await signInWithPopup(auth, googleProvider);
        const user = result.user;
        
        if (!user || !user.email) {
            throw new Error('Aucun compte Google détecté.');
        }

        const emailLower = user.email.toLowerCase();
        if (!emailLower.endsWith('@ecole-decode.fr')) {
            if (auth) await signOut(auth);
            throw new Error("Accès refusé : Seuls les comptes @ecole-decode.fr sont autorisés.");
        }
        let serverUser = null;
        try {
            serverUser = await syncFirebaseUser(user);
        } catch (syncErr) {
            if (auth) await firebaseSignOut(auth).catch(() => {});
            throw new Error(syncErr?.message || "Impossible d'ouvrir une session sécurisée sur le serveur.");
        }

        const sessionUser = serverUser;
        sessionStorage.removeItem('decodex_logged_out');
        sessionStorage.setItem('decodex_user', JSON.stringify(sessionUser));
        localStorage.setItem('decodex_user', JSON.stringify(sessionUser));
        if (window.UserManager && typeof window.UserManager.setCurrentUser === 'function') {
            window.UserManager.setCurrentUser(sessionUser);
        }

        window.location.href = 'game.php';
    } catch (error) {
        if (googleBtn) googleBtn.disabled = false;
        if (error.code === 'auth/popup-closed-by-user') {
            showError("Connexion annulée par l'utilisateur.");
        } else if (error.code === 'auth/popup-blocked') {
            showError("La fenêtre Google a été bloquée par le navigateur. Autorisez les popups.");
        } else if (error.message && (error.message.includes('banni') || error.message.includes('Accès refusé'))) {
            showError(error.message);
        } else {
            showError("Connexion Google indisponible (" + (error.code || error.message || 'erreur de connexion') + ").");
            console.error('Erreur Firebase Google Auth:', error);
        }
    }
}

export async function signOut() {
    try {
        
        if (window.GameState && window.GameState.state && typeof StorageManager !== 'undefined' && typeof StorageManager.save === 'function') {
            const st = window.GameState.state;
            const progress = {
                counter: st.counter,
                totalClicks: st.totalClicks,
                totalMalus: st.totalMalus,
                achievements: (window.GameState.engine && window.GameState.engine.achievementManager)
                    ? window.GameState.engine.achievementManager.serialize()
                    : (st.achievements || {}),
                firstClickDone: st.firstClickDone !== undefined ? st.firstClickDone : (st.counter < 999999)
            };
            StorageManager.save(progress);
        }
        if (window.UserManager && typeof window.UserManager.logout === 'function') {
            window.UserManager.logout();
        }
        await fetch('/api/logout.php', { method: 'POST', credentials: 'include' }).catch(() => {});
        if (isFirebaseConfigured && auth) {
            await firebaseSignOut(auth).catch(() => {});
        }
    } catch (error) {
        console.error("Erreur lors de la déconnexion", error);
    } finally {
        sessionStorage.setItem('decodex_logged_out', 'true');
        sessionStorage.removeItem('decodex_user');
        sessionStorage.removeItem('decodex_csrf_token');
        sessionStorage.removeItem('decodex_admin_auth');
        localStorage.removeItem('decodex_user');
        localStorage.removeItem('decodex_csrf_token');
        localStorage.removeItem('decodex_admin_auth');
        window.location.href = 'index.php';
    }
}
if (typeof window !== 'undefined') {
    window.DecodexSignOut = signOut;
}

const isFirebaseConfigured = firebaseConfig && firebaseConfig.apiKey && firebaseConfig.apiKey !== "VOTRE_API_KEY";

export function getLocalUser() {
    try {
        if (sessionStorage.getItem('decodex_logged_out') === 'true') {
            return null;
        }
        const raw = sessionStorage.getItem('decodex_user') || localStorage.getItem('decodex_user');
        if (raw) {
            const u = JSON.parse(raw);
            if (u && (u.email || u.displayName || u.name)) {
                return u;
            }
        }
    } catch (e) {}
    return null;
}

export function checkAuth() {
    return (async () => {
        const pathname = window.location.pathname || '';
        const isLoginPage = /\/(index\.php|login\.html)?$/i.test(pathname);
        const isDashboardPage = /\/(dashboard\.html|game\.php|settings\.html|achievements\.html)$/i.test(pathname);

        if (sessionStorage.getItem('decodex_logged_out') === 'true') {
            if (isLoginPage) {
                return null;
            }
            if (isDashboardPage) {
                window.location.replace('index.php');
                return null;
            }
        }

        const localUser = getLocalUser();

        try {
            let user = await loadServerSession();
            if (!user && isFirebaseConfigured) {
                const firebaseUser = auth.currentUser || await new Promise((resolve) => {
                    let settled = false;
                    let unsubscribe = () => {};
                    const timer = setTimeout(() => {
                        if (!settled) {
                            settled = true;
                            try { unsubscribe(); } catch (e) {}
                            resolve(null);
                        }
                    }, 3000);
                    unsubscribe = onAuthStateChanged(auth, (currentUser) => {
                        if (!settled) {
                            settled = true;
                            clearTimeout(timer);
                            unsubscribe();
                            resolve(currentUser);
                        }
                    }, () => {
                        if (!settled) {
                            settled = true;
                            clearTimeout(timer);
                            resolve(null);
                        }
                    });
                });
                if (firebaseUser) {
                    try {
                        user = await syncFirebaseUser(firebaseUser);
                    } catch (e) {
                        user = null;
                    }
                }
            }

            if (user && isLoginPage) {
                window.location.replace('game.php');
            } else if (!user && isDashboardPage) {
                window.DecodexApi?.clearSession?.();
                window.location.replace('index.php');
            } else if (user && isDashboardPage) {
                const localEmail = (localUser && typeof localUser.email === 'string') ? localUser.email.toLowerCase() : '';
                const serverEmail = (typeof user.email === 'string') ? user.email.toLowerCase() : '';
                const serialized = JSON.stringify(user);
                sessionStorage.removeItem('decodex_logged_out');
                sessionStorage.setItem('decodex_user', serialized);
                localStorage.setItem('decodex_user', serialized);
                if (window.GameState) {
                    if ((localEmail !== serverEmail || user._serverResetApplied) && typeof window.GameState.loadProgress === 'function') {
                        window.GameState.loadProgress();
                    }
                    if (typeof window.GameState.syncUserInfo === 'function') {
                        window.GameState.syncUserInfo();
                    }
                }
                if (window.LeaderboardModule && typeof window.LeaderboardModule.fetchScores === 'function') {
                    window.LeaderboardModule.fetchScores().then((scores) => {
                        if (typeof window.LeaderboardModule.updateWidget === 'function') {
                            window.LeaderboardModule.updateWidget(scores);
                        }
                    }).catch(() => {});
                }
            }
            return user;
        } catch (error) {
            console.warn('Vérification session distante impossible:', error);
            if (error && error.status === 403 && isFirebaseConfigured && auth) {
                await firebaseSignOut(auth).catch(() => {});
            }
            if (isDashboardPage) {
                window.DecodexApi?.clearSession?.();
                const targetUrl = (error && error.status === 403) ? 'index.php?banned=1' : 'index.php';
                window.location.replace(targetUrl);
            }
            return null;
        }
    })();
}

export function getCurrentUser() {
    return auth.currentUser || getLocalUser();
}

document.addEventListener('DOMContentLoaded', () => {
    const pathname = window.location.pathname || '';
    const isLoginPage = /\/(index\.php|login\.html)?$/i.test(pathname);
    const isDashboardPage = /\/(dashboard\.html|game\.php|settings\.html|achievements\.html)$/i.test(pathname);

    if (isLoginPage) {
        try {
            const params = new URLSearchParams(window.location.search);
            if (params.get('banned') === '1') {
                showError('Accès refusé : votre compte a été banni par un administrateur.');
            }
        } catch (e) {}
        checkAuth();
        const googleBtn = document.getElementById('google-signin-btn');
        if (googleBtn) {
            googleBtn.addEventListener('click', signInWithGoogle);
        }

    } else if (isDashboardPage) {
        checkAuth().then(user => {
            if (user) {
                if (window.GameState) window.GameState.syncUserInfo();
                const userNameEl = document.getElementById('user-name');
                if (userNameEl) {
                    userNameEl.textContent = user.displayName || user.name || user.email;
                }
            }
        });
        
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', signOut);
        }
    }
});
