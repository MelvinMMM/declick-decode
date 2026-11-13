'use strict';

class UserManager {
    static STORAGE_KEY = 'decodex_users_list';
    static CURRENT_USER_KEY = 'decodex_user';

    static DEFAULT_USERS = [
        {
            id: 'usr_admin',
            name: 'Melvin',
            email: 'admin@ecole-decode.fr',
            role: 'admin',
            title: 'Chef de projet & Administrateur Système',
            status: 'actif',
            createdAt: '2026-10-01'
        },
        {
            id: 'usr_najat',
            name: 'Najat Ahriche',
            email: 'najat.ahriche@ecole-decode.fr',
            role: 'student',
            title: 'Étudiante 3A - DW',
            status: 'actif',
            createdAt: '2026-10-02'
        },
        {
            id: 'usr_flavie',
            name: 'Flavie Sallé--maixent',
            email: 'flavie.salle@ecole-decode.fr',
            role: 'student',
            title: 'Étudiante 3A - DW',
            status: 'actif',
            createdAt: '2026-10-02'
        },
        {
            id: 'usr_chaddouk',
            name: 'Chaddouk',
            email: 'pchaddouk@phoenixperformance.pro',
            role: 'admin',
            title: 'Architecte Système & Enseignant',
            status: 'actif',
            createdAt: '2026-09-15'
        },
        {
            id: 'usr_mathis',
            name: 'Mathis',
            email: 'mathis@ecole-decode.fr',
            role: 'student',
            title: 'Étudiant Développeur',
            status: 'actif',
            createdAt: '2026-10-03'
        }
    ];

    static getCsrfToken() {
        return sessionStorage.getItem('decodex_csrf_token') || localStorage.getItem('decodex_csrf_token') || (typeof CSRF_TOKEN !== 'undefined' ? CSRF_TOKEN : '');
    }

    static async fetchUsersFromServer() {
        try {
            const res = await fetch('/api/users.php', { method: 'GET' });
            if (res.ok) {
                const data = await res.json();
                if (data.success && Array.isArray(data.users)) {
                    const mapped = data.users.map(u => ({
                        id: u.id,
                        name: u.username,
                        email: u.email,
                        role: u.role,
                        title: u.role === 'admin' ? 'Administrateur Système' : 'Étudiant',
                        status: 'actif (PostgreSQL)',
                        createdAt: u.created_at ? u.created_at.split('T')[0] : '2026-10-01'
                    }));
                    this.saveUsers(mapped);
                    return mapped;
                }
            }
        } catch (e) {
            console.warn('Backend PostgreSQL injoignable, chargement local du cache:', e);
        }
        return this.getUsers();
    }

    static async addUserServer({ name, email, role, title }) {
        const csrfToken = this.getCsrfToken();
        try {
            const res = await fetch('/api/users.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'create',
                    username: name.trim(),
                    email: email.trim().toLowerCase(),
                    role: role || 'student',
                    csrf_token: csrfToken
                })
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.message || 'Erreur lors de la création de l\'utilisateur sur le serveur.');
            }
            const serverUser = data.user;
            const newUser = {
                id: serverUser.id,
                name: serverUser.username,
                email: serverUser.email,
                role: serverUser.role,
                title: title ? title.trim() : (serverUser.role === 'admin' ? 'Administrateur' : 'Étudiant'),
                status: 'actif (PostgreSQL)',
                createdAt: serverUser.created_at ? serverUser.created_at.split('T')[0] : new Date().toISOString().split('T')[0]
            };
            const users = this.getUsers();
            users.push(newUser);
            this.saveUsers(users);
            return newUser;
        } catch (err) {
            console.warn('Échec requête serveur, création en local fallback :', err);
            return this.addUser({ name, email, role, title });
        }
    }

    static async toggleRoleServer(id) {
        const users = this.getUsers();
        const user = users.find(u => String(u.id) === String(id));
        if (!user) return null;
        const targetRole = user.role === 'admin' ? 'student' : 'admin';
        const csrfToken = this.getCsrfToken();

        try {
            const res = await fetch('/api/users.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'update',
                    id: user.id,
                    role: targetRole,
                    csrf_token: csrfToken
                })
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.message || 'Erreur lors de la mise à jour du rôle.');
            }
            user.role = targetRole;
            user.title = targetRole === 'admin' ? 'Administrateur' : 'Étudiant';
            this.saveUsers(users);
            return user;
        } catch (err) {
            console.warn('Échec mise à jour serveur, bascule locale :', err);
            return this.toggleRole(id);
        }
    }

    static async deleteUserServer(id) {
        const csrfToken = this.getCsrfToken();
        try {
            const res = await fetch('/api/users.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'delete',
                    id: id,
                    csrf_token: csrfToken
                })
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.message || 'Erreur lors de la suppression de l\'utilisateur.');
            }
            this.deleteUser(id);
            return true;
        } catch (err) {
            console.warn('Échec suppression serveur, suppression locale :', err);
            return this.deleteUser(id);
        }
    }

    static getUsers() {
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (raw) {
                const list = JSON.parse(raw);
                if (Array.isArray(list) && list.length > 0) return list;
            }
        } catch (e) {}
        this.saveUsers(this.DEFAULT_USERS);
        return [...this.DEFAULT_USERS];
    }

    static saveUsers(users) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
        } catch (e) {}
    }

    static getCurrentUser() {
        try {
            if (sessionStorage.getItem('decodex_logged_out') === 'true') {
                return null;
            }
            const raw = sessionStorage.getItem(this.CURRENT_USER_KEY) || localStorage.getItem(this.CURRENT_USER_KEY);
            if (raw) {
                const u = JSON.parse(raw);
                if (u && (u.email || u.displayName || u.name)) return u;
            }
        } catch (e) {}
        return null;
    }

    static setCurrentUser(user) {
        try {
            sessionStorage.removeItem('decodex_logged_out');
            const role = user.role || (user.email && user.email.toLowerCase().includes('admin') ? 'admin' : 'student');
            const payload = {
                displayName: user.displayName || user.name,
                name: user.name || user.displayName,
                email: user.email,
                role: role,
                title: user.title || (role === 'admin' ? 'Administrateur' : 'Étudiant')
            };
            sessionStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(payload));
            localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(payload));
        } catch (e) {}
    }

    static loginAs(email) {
        const users = this.getUsers();
        let user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (!user) {
            const name = email.split('@')[0].replace(/[._]/g, ' ');
            const formattedName = name.charAt(0).toUpperCase() + name.slice(1);
            user = {
                id: 'usr_' + Date.now(),
                name: formattedName,
                email: email,
                role: email.toLowerCase().includes('admin') ? 'admin' : 'student',
                title: email.toLowerCase().includes('admin') ? 'Administrateur' : 'Étudiant',
                status: 'actif',
                createdAt: new Date().toISOString().split('T')[0]
            };
            users.push(user);
            this.saveUsers(users);
        }
        this.setCurrentUser(user);
        return user;
    }

    static isAdmin() {
        const u = this.getCurrentUser();
        return u && u.role === 'admin';
    }

    static logout() {
        try {
            sessionStorage.removeItem(this.CURRENT_USER_KEY);
            sessionStorage.removeItem('decodex_csrf_token');
            sessionStorage.setItem('decodex_logged_out', 'true');
            localStorage.removeItem(this.CURRENT_USER_KEY);
            localStorage.removeItem('decodex_csrf_token');
        } catch (e) {}
    }

    static addUser({ name, email, role, title }) {
        const users = this.getUsers();
        if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
            throw new Error('Un utilisateur avec cet email existe déjà.');
        }
        const newUser = {
            id: 'usr_' + Date.now(),
            name: name.trim(),
            email: email.trim().toLowerCase(),
            role: role || 'student',
            title: title ? title.trim() : (role === 'admin' ? 'Administrateur' : 'Étudiant'),
            status: 'actif',
            createdAt: new Date().toISOString().split('T')[0]
        };
        users.push(newUser);
        this.saveUsers(users);
        return newUser;
    }

    static updateUser(id, updates) {
        const users = this.getUsers();
        const idx = users.findIndex(u => u.id === id);
        if (idx === -1) throw new Error('Utilisateur non trouvé.');
        users[idx] = { ...users[idx], ...updates };
        this.saveUsers(users);

        const current = this.getCurrentUser();
        if (current && (current.id === id || current.email === users[idx].email)) {
            this.setCurrentUser(users[idx]);
        }
        return users[idx];
    }

    static toggleRole(id) {
        const users = this.getUsers();
        const user = users.find(u => u.id === id);
        if (!user) return null;
        user.role = user.role === 'admin' ? 'student' : 'admin';
        user.title = user.role === 'admin' ? 'Administrateur' : 'Étudiant';
        this.saveUsers(users);
        return user;
    }

    static deleteUser(id) {
        let users = this.getUsers();
        const target = users.find(u => u.id === id);
        if (!target) return false;
        users = users.filter(u => u.id !== id);
        this.saveUsers(users);
        return true;
    }

    static resetUserProgress(email) {
        try {
            const defaultProgress = {
                counter: 999999,
                totalClicks: 0,
                totalMalus: 0,
                halfwayPhenomenonTriggered: false,
                achievements: {}
            };
            const userKey = encodeURIComponent(email.toLowerCase());
            localStorage.setItem(`decodex_game_progress:${userKey}`, JSON.stringify(defaultProgress));
            localStorage.removeItem(`decodex_remaining_clicks:${userKey}`);
            localStorage.removeItem(`decodex_glitch_state:${userKey}`);
            localStorage.removeItem('decodex_glitch_state');
            localStorage.removeItem(`decodex_midway_triggered:${userKey}`);
            localStorage.removeItem('decodex_midway_triggered');
            return true;
        } catch (error) {
            console.error('Échec de la réinitialisation de la progression:', error);
            return false;
        }
    }
}

if (typeof window !== 'undefined') {
    window.UserManager = UserManager;
}
