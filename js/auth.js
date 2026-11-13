import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { 
    getAuth, 
    GoogleAuthProvider, 
    signInWithPopup, 
    signInWithEmailAndPassword, 
    signOut as firebaseSignOut, 
    onAuthStateChanged 
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import firebaseConfig from './firebase-config.js';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Configure Google Provider
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
    prompt: 'select_account'
});

// Helper functions for errors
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

function saveServerSession(data) {
    if (!data.user || !data.user.email) {
        throw new Error('Le serveur n’a pas renvoyé le profil connecté.');
    }

    sessionStorage.removeItem('decodex_logged_out');
    const user = {
        ...data.user,
        displayName: data.user.displayName || data.user.name || data.user.email,
        name: data.user.name || data.user.displayName || data.user.email
    };
    window.DecodexApi.saveSession(user, data.csrf_token);
    return user;
}

async function loginWithDemo(email) {
    hideError();
    sessionStorage.removeItem('decodex_logged_out');
    try {
        const data = await window.DecodexApi.request('demo_login.php', {
            method: 'POST',
            body: { email }
        });
        saveServerSession(data);
        if (window.UserManager && typeof window.UserManager.setCurrentUser === 'function') {
            window.UserManager.setCurrentUser(data.user);
        }
        window.location.href = 'dashboard.html';
    } catch (error) {
        console.warn('Mode démo autonome sans backend :', error);
        const role = email.toLowerCase().includes('admin') ? 'admin' : 'student';
        const name = email.toLowerCase().includes('admin') ? 'Melvin' : (email.includes('najat') ? 'Najat Ahriche' : email.split('@')[0].replace(/[._]/g, ' '));
        const localUser = {
            displayName: name,
            name: name,
            email: email,
            role: role,
            title: role === 'admin' ? 'Administrateur' : 'Étudiant'
        };
        sessionStorage.setItem('decodex_user', JSON.stringify(localUser));
        localStorage.setItem('decodex_user', JSON.stringify(localUser));
        if (window.UserManager && typeof window.UserManager.setCurrentUser === 'function') {
            window.UserManager.setCurrentUser(localUser);
        }
        window.location.href = 'dashboard.html';
    }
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

// Authentication Functions
export async function signInWithGoogle() {
    hideError();
    if (!isFirebaseConfigured) {
        await loginWithDemo('admin@ecole-decode.fr');
        return;
    }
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
        const isAdmin = emailLower.includes('admin') || emailLower.includes('melvin');
        const role = isAdmin ? 'admin' : 'student';
        const displayName = user.displayName || user.email.split('@')[0].replace(/[._]/g, ' ');

        let serverUser = null;
        try {
            serverUser = await syncFirebaseUser(user);
        } catch (syncErr) {
            console.warn('Backend PHP non joignable, session Firebase locale active :', syncErr);
        }

        const sessionUser = serverUser || {
            displayName: displayName,
            name: displayName,
            email: user.email,
            role: role,
            title: role === 'admin' ? 'Administrateur' : 'Étudiant',
            photoURL: user.photoURL || null,
            uid: user.uid
        };

        sessionStorage.removeItem('decodex_logged_out');
        sessionStorage.setItem('decodex_user', JSON.stringify(sessionUser));
        localStorage.setItem('decodex_user', JSON.stringify(sessionUser));
        if (window.UserManager && typeof window.UserManager.setCurrentUser === 'function') {
            window.UserManager.setCurrentUser(sessionUser);
        }

        window.location.href = 'dashboard.html';
    } catch (error) {
        if (googleBtn) googleBtn.disabled = false;
        if (error.code === 'auth/popup-closed-by-user') {
            showError("Connexion annulée par l'utilisateur.");
        } else if (error.code === 'auth/popup-blocked') {
            showError("La fenêtre Google a été bloquée par le navigateur. Autorisez les popups.");
        } else {
            showError("Connexion Google indisponible (" + (error.code || error.message || 'erreur de connexion') + "). Vous pouvez choisir un compte ci-dessous.");
            console.error('Erreur Firebase Google Auth:', error);
        }
    }
}

export async function signInWithEmail(email, password) {
    hideError();
    if (!email.toLowerCase().endsWith('@ecole-decode.fr')) {
        showError("Veuillez utiliser une adresse @ecole-decode.fr");
        return;
    }
    
    if (!isFirebaseConfigured) {
        await loginWithDemo(email);
        return;
    }
    
    try {
        const credential = await signInWithEmailAndPassword(auth, email, password);
        await syncFirebaseUser(credential.user);
        window.location.href = 'dashboard.html';
    } catch (error) {
        switch (error.code) {
            case 'auth/user-not-found':
                showError("Aucun compte trouvé avec cet email");
                break;
            case 'auth/wrong-password':
                showError("Mot de passe incorrect");
                break;
            case 'auth/invalid-email':
                showError("Adresse email invalide");
                break;
            default:
                showError("Erreur de connexion. Veuillez réessayer.");
                break;
        }
        console.error(error);
    }
}

export async function signOut() {
    try {
        // Sauvegarde immédiate de la progression avant déconnexion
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
        await window.DecodexApi.request('logout.php', { method: 'POST', body: {} }).catch(() => {});
        if (isFirebaseConfigured && auth) {
            await firebaseSignOut(auth).catch(() => {});
        }
    } catch (error) {
        console.error("Erreur lors de la déconnexion", error);
    } finally {
        sessionStorage.setItem('decodex_logged_out', 'true');
        sessionStorage.removeItem('decodex_user');
        sessionStorage.removeItem('decodex_csrf_token');
        localStorage.removeItem('decodex_user');
        localStorage.removeItem('decodex_csrf_token');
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
        const isLoginPage = window.location.pathname.endsWith('index.php') || window.location.pathname.endsWith('login.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/');
        const isDashboardPage = window.location.pathname.endsWith('dashboard.html') || window.location.pathname.endsWith('game.php');

        // Si l'utilisateur a explicitement demandé la déconnexion :
        if (sessionStorage.getItem('decodex_logged_out') === 'true') {
            if (isLoginPage) {
                return null;
            }
            if (isDashboardPage) {
                window.location.href = 'index.php';
                return null;
            }
        }

        const localUser = getLocalUser();

        try {
            let user = await loadServerSession();
            if (!user && isFirebaseConfigured) {
                const firebaseUser = auth.currentUser || await new Promise((resolve) => {
                    let unsubscribe;
                    unsubscribe = onAuthStateChanged(auth, (currentUser) => {
                        unsubscribe();
                        resolve(currentUser);
                    }, () => resolve(null));
                });
                if (firebaseUser) {
                    try {
                        user = await syncFirebaseUser(firebaseUser);
                    } catch (e) {
                        const emailLower = (firebaseUser.email || '').toLowerCase();
                        const isAdmin = emailLower.includes('admin') || emailLower.includes('melvin');
                        user = {
                            displayName: firebaseUser.displayName || firebaseUser.email,
                            name: firebaseUser.displayName || firebaseUser.email,
                            email: firebaseUser.email,
                            role: isAdmin ? 'admin' : 'student',
                            uid: firebaseUser.uid
                        };
                    }
                }
            }

            // Fallback session locale en mode autonome sans backend
            if (!user && localUser) {
                user = localUser;
            }

            if (user && isLoginPage) {
                window.location.href = 'dashboard.html';
            } else if (!user && isDashboardPage) {
                window.location.href = 'index.php';
            } else if (user && isDashboardPage &&
                (!localUser || localUser.email.toLowerCase() !== user.email.toLowerCase())) {
                window.location.reload();
            }
            return user;
        } catch (error) {
            console.warn('Vérification session distante impossible, bascule en local:', error);
            if (localUser) {
                if (isLoginPage) window.location.href = 'dashboard.html';
                return localUser;
            }
            if (isDashboardPage) window.location.href = 'index.php';
            return null;
        }
    })();
}

export function getCurrentUser() {
    return auth.currentUser || getLocalUser();
}

// Page Initialization
document.addEventListener('DOMContentLoaded', () => {
    const isLoginPage = window.location.pathname.endsWith('index.php') || window.location.pathname.endsWith('login.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/');
    const isDashboardPage = window.location.pathname.endsWith('dashboard.html') || window.location.pathname.endsWith('game.php');

    if (isLoginPage) {
        checkAuth();
        const googleBtn = document.getElementById('google-signin-btn');
        if (googleBtn) {
            googleBtn.addEventListener('click', signInWithGoogle);
        }
        
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const email = document.getElementById('email-input')?.value;
                const password = document.getElementById('password-input')?.value;
                if (email && password) {
                    signInWithEmail(email, password);
                }
            });
        }

        const btnAdmin = document.getElementById('btn-login-admin');
        const btnStudent = document.getElementById('btn-login-student');
        if (btnAdmin) btnAdmin.addEventListener('click', () => loginWithDemo('admin@ecole-decode.fr'));
        if (btnStudent) btnStudent.addEventListener('click', () => loginWithDemo('najat.ahriche@ecole-decode.fr'));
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
