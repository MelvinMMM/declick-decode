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
    hd: 'ecole-decode.fr'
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

// Authentication Functions
export async function signInWithGoogle() {
    hideError();
    if (!isFirebaseConfigured) {
        // Mode démonstration / développement
        sessionStorage.setItem('decodex_user', JSON.stringify({ displayName: 'Flavie Sallé--maixent', name: 'Flavie Sallé--maixent', email: 'flavie.salle@ecole-decode.fr', role: 'student' }));
        window.location.href = 'dashboard.html';
        return;
    }
    try {
        const result = await signInWithPopup(auth, googleProvider);
        const user = result.user;
        
        // Verify domain
        if (!user.email || !user.email.endsWith('@ecole-decode.fr')) {
            await firebaseSignOut(auth);
            throw new Error('domain-mismatch');
        }
        
        const role = user.email.toLowerCase().includes('admin') ? 'admin' : 'student';
        sessionStorage.setItem('decodex_user', JSON.stringify({ 
            displayName: user.displayName || user.email, 
            name: user.displayName || user.email,
            email: user.email,
            role: role,
            title: role === 'admin' ? 'Administrateur' : 'Étudiant'
        }));
        window.location.href = 'dashboard.html';
    } catch (error) {
        if (error.message === 'domain-mismatch') {
            showError("L'accès est restreint aux adresses @ecole-decode.fr");
        } else {
            showError("Connexion Google indisponible (" + (error.code || error.message || 'popup bloquée ou domaine non autorisé') + "). Vous pouvez choisir un compte ci-dessous.");
            const fallback = document.getElementById('demo-fallback');
            if (fallback) fallback.style.display = 'block';
            console.error(error);
        }
    }
}

export async function signInWithEmail(email, password) {
    hideError();
    if (!email.endsWith('@ecole-decode.fr')) {
        showError("Veuillez utiliser une adresse @ecole-decode.fr");
        return;
    }
    
    if (!isFirebaseConfigured) {
        // Mode démonstration / développement
        const name = email.split('@')[0].replace('.', ' ');
        const role = email.toLowerCase().includes('admin') ? 'admin' : 'student';
        sessionStorage.setItem('decodex_user', JSON.stringify({ displayName: name, name: name, email: email, role: role }));
        window.location.href = 'dashboard.html';
        return;
    }
    
    try {
        await signInWithEmailAndPassword(auth, email, password);
        const name = email.split('@')[0].replace('.', ' ');
        const role = email.toLowerCase().includes('admin') ? 'admin' : 'student';
        sessionStorage.setItem('decodex_user', JSON.stringify({ displayName: name, name: name, email: email, role: role }));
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
        sessionStorage.removeItem('decodex_user');
        if (isFirebaseConfigured && auth) {
            await firebaseSignOut(auth);
        }
    } catch (error) {
        console.error("Erreur lors de la déconnexion", error);
    } finally {
        sessionStorage.removeItem('decodex_user');
        window.location.href = 'login.html';
    }
}

const isFirebaseConfigured = firebaseConfig && firebaseConfig.apiKey && firebaseConfig.apiKey !== "VOTRE_API_KEY";

export function getLocalUser() {
    try {
        const raw = sessionStorage.getItem('decodex_user');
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
    return new Promise((resolve, reject) => {
        const isLoginPage = window.location.pathname.endsWith('login.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/');
        const isDashboardPage = window.location.pathname.endsWith('dashboard.html');

        // 1. Vérifier si un compte est déjà actif en session locale (UserManager / profils de test)
        const localUser = getLocalUser();
        if (localUser) {
            resolve(localUser);
            return;
        }

        // 2. Si Firebase n'est pas configuré et aucun profil local, résoudre null
        if (!isFirebaseConfigured) {
            resolve(null);
            return;
        }

        // 3. Vérifier la session Firebase Auth
        onAuthStateChanged(auth, (user) => {
            if (user) {
                const role = (user.email && user.email.toLowerCase().includes('admin')) ? 'admin' : 'student';
                const sessionUser = {
                    displayName: user.displayName || user.email,
                    name: user.displayName || user.email,
                    email: user.email,
                    role: role,
                    title: role === 'admin' ? 'Administrateur' : 'Étudiant'
                };
                sessionStorage.setItem('decodex_user', JSON.stringify(sessionUser));

                if (isLoginPage) {
                    window.location.href = 'dashboard.html';
                }
                resolve(sessionUser);
            } else {
                // Re-vérifier sessionStorage au cas où une action locale a eu lieu pendant l'initialisation
                const retryLocal = getLocalUser();
                if (retryLocal) {
                    resolve(retryLocal);
                    return;
                }

                if (isDashboardPage) {
                    window.location.href = 'login.html';
                }
                resolve(null);
            }
        }, reject);
    });
}

export function getCurrentUser() {
    return auth.currentUser || getLocalUser();
}

// Page Initialization
document.addEventListener('DOMContentLoaded', () => {
    const isLoginPage = window.location.pathname.endsWith('login.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/');
    const isDashboardPage = window.location.pathname.endsWith('dashboard.html');

    if (isLoginPage) {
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
    } else if (isDashboardPage) {
        checkAuth().then(user => {
            if (user) {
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
