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
        sessionStorage.setItem('decodex_user', JSON.stringify({ displayName: 'Flavie Sallé--maixent', email: 'flavie.salle@ecole-decode.fr' }));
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
        
        sessionStorage.setItem('decodex_user', JSON.stringify({ displayName: user.displayName || user.email, email: user.email }));
        window.location.href = 'dashboard.html';
    } catch (error) {
        if (error.message === 'domain-mismatch') {
            showError("L'accès est restreint aux adresses @ecole-decode.fr");
        } else {
            showError("Connexion Google indisponible (" + (error.code || error.message || 'popup bloquée ou domaine non autorisé') + "). Vous pouvez utiliser le lien démo ci-dessous.");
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
        sessionStorage.setItem('decodex_user', JSON.stringify({ displayName: name, email: email }));
        window.location.href = 'dashboard.html';
        return;
    }
    
    try {
        await signInWithEmailAndPassword(auth, email, password);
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
        await firebaseSignOut(auth);
        window.location.href = 'login.html';
    } catch (error) {
        console.error("Erreur lors de la déconnexion", error);
    }
}

const isFirebaseConfigured = firebaseConfig && firebaseConfig.apiKey && firebaseConfig.apiKey !== "VOTRE_API_KEY";

export function checkAuth() {
    return new Promise((resolve, reject) => {
        if (!isFirebaseConfigured) {
            // Mode démo/développement : ne pas forcer la redirection vers login
            resolve(null);
            return;
        }

        onAuthStateChanged(auth, (user) => {
            const isLoginPage = window.location.pathname.endsWith('login.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/');
            const isDashboardPage = window.location.pathname.endsWith('dashboard.html');
            
            if (user) {
                if (isLoginPage) {
                    window.location.href = 'dashboard.html';
                }
                resolve(user);
            } else {
                if (isDashboardPage) {
                    window.location.href = 'login.html';
                }
                resolve(null);
            }
        }, reject);
    });
}

export function getCurrentUser() {
    return auth.currentUser;
}

// Page Initialization
document.addEventListener('DOMContentLoaded', () => {
    const isLoginPage = window.location.pathname.endsWith('login.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/');
    const isDashboardPage = window.location.pathname.endsWith('dashboard.html');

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
    } else if (isDashboardPage) {
        checkAuth().then(user => {
            if (user) {
                const userNameEl = document.getElementById('user-name');
                if (userNameEl) {
                    userNameEl.textContent = user.displayName || user.email;
                }
            }
        });
        
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', signOut);
        }
    }
});
