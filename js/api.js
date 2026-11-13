'use strict';

window.DecodexApi = (() => {
    const API_BASE = '/decliqueur/api';
    const CSRF_KEY = 'decodex_csrf_token';

    async function request(endpoint, options = {}) {
        const method = (options.method || 'GET').toUpperCase();
        const headers = new Headers(options.headers || {});
        const config = {
            ...options,
            method,
            headers,
            credentials: 'same-origin'
        };

        if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
            const body = { ...options.body };
            const csrfToken = sessionStorage.getItem(CSRF_KEY);
            if (method !== 'GET' && csrfToken && !body.csrf_token) {
                body.csrf_token = csrfToken;
            }
            headers.set('Content-Type', 'application/json');
            config.body = JSON.stringify(body);
        }

        const response = await fetch(`${API_BASE}/${endpoint}`, config);
        let data;
        try {
            data = await response.json();
        } catch (error) {
            throw new Error(`Le serveur a renvoyé une réponse invalide (${response.status}).`);
        }

        if (!response.ok || data.success === false) {
            const error = new Error(data.message || `Erreur serveur (${response.status}).`);
            error.status = response.status;
            throw error;
        }
        return data;
    }

    function saveSession(user, csrfToken) {
        sessionStorage.setItem('decodex_user', JSON.stringify(user));
        if (csrfToken) sessionStorage.setItem(CSRF_KEY, csrfToken);
    }

    function clearSession() {
        sessionStorage.removeItem('decodex_user');
        sessionStorage.removeItem(CSRF_KEY);
    }

    return { request, saveSession, clearSession };
})();
