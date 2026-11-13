(function () {
    'use strict';

    const emailInput = document.getElementById('email-input');
    const passwordInput = document.getElementById('password-input');
    const usernameInput = document.getElementById('username-input');
    const confirmInput = document.getElementById('confirm-input');
    const btnNext = document.getElementById('btn-next');
    const btnSubmit = document.getElementById('btn-submit');
    const btnBack = document.getElementById('btn-back');
    const stepEmail = document.getElementById('step-email');
    const stepPassword = document.getElementById('step-password');
    const emailDisplay = document.getElementById('email-display');
    const authError = document.getElementById('auth-error');
    const bcMode = document.getElementById('bc-mode');
    const authSubtitle = document.getElementById('auth-subtitle');
    const passwordLabel = document.getElementById('password-label');
    const usernameGroup = document.getElementById('username-group');
    const confirmGroup = document.getElementById('confirm-group');

    let currentEmail = '';
    let isNewAccount = false;

    function showError(msg) {
        if (!authError) return;
        authError.textContent = msg;
        authError.classList.remove('hidden');
    }

    function hideError() {
        if (!authError) return;
        authError.classList.add('hidden');
        authError.textContent = '';
    }

    function setLoading(btn, loading) {
        if (!btn) return;
        btn.disabled = loading;
        btn.textContent = loading ? 'Chargement...' : (btn.id === 'btn-next' ? 'Continuer' : (isNewAccount ? 'Créer mon compte' : 'Se connecter'));
    }

    function normalizeEmail(raw) {
        if (!raw) return '';
        let val = raw.trim().toLowerCase();
        if (val && !val.includes('@')) {
            val += '@ecole-decode.fr';
        }
        return val;
    }

    function validateEmailDomain(email) {
        return typeof email === 'string' && email.endsWith('@ecole-decode.fr') && email.length > '@ecole-decode.fr'.length;
    }

    btnNext.addEventListener('click', async () => {
        hideError();
        let email = normalizeEmail(emailInput.value);
        emailInput.value = email;

        if (!email) {
            showError('Veuillez saisir votre adresse email.');
            emailInput.focus();
            return;
        }

        if (!validateEmailDomain(email)) {
            showError('Seuls les emails @ecole-decode.fr sont acceptés (ex: etudiant@ecole-decode.fr).');
            emailInput.focus();
            return;
        }

        setLoading(btnNext, true);
        try {
            const res = await fetch('/decliqueur/api/check_email.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email, csrf_token: CSRF_TOKEN }),
            });
            const data = await res.json();

            if (data.valid === false) {
                showError('Domaine email non autorisé. Utilisez une adresse @ecole-decode.fr.');
                return;
            }

            currentEmail = email;
            isNewAccount = !data.exists;
            emailDisplay.textContent = email;
            stepEmail.classList.add('hidden');
            stepPassword.classList.remove('hidden');

            if (isNewAccount) {
                bcMode.textContent = 'Inscription';
                authSubtitle.textContent = 'Créez votre compte Decodex';
                passwordLabel.textContent = 'Choisir un mot de passe';
                usernameGroup.classList.remove('hidden');
                confirmGroup.classList.remove('hidden');
                btnSubmit.textContent = 'Créer mon compte';
            } else {
                bcMode.textContent = 'Login';
                authSubtitle.textContent = 'Connectez-vous avec votre compte';
                passwordLabel.textContent = 'Mot de passe';
                usernameGroup.classList.add('hidden');
                confirmGroup.classList.add('hidden');
                btnSubmit.textContent = 'Se connecter';
            }
            passwordInput.focus();
        } catch (e) {
            showError('Erreur de connexion au serveur. Réessayez.');
        } finally {
            setLoading(btnNext, false);
        }
    });

    emailInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            btnNext.click();
        }
    });

    btnBack.addEventListener('click', () => {
        stepPassword.classList.add('hidden');
        stepEmail.classList.remove('hidden');
        hideError();
        bcMode.textContent = 'Login';
        authSubtitle.textContent = 'Connectez-vous avec votre compte Google .Decode';
        emailInput.focus();
    });

    btnSubmit.addEventListener('click', async () => {
        hideError();
        const password = passwordInput.value;
        if (!password) {
            showError('Veuillez saisir un mot de passe.');
            passwordInput.focus();
            return;
        }

        if (isNewAccount) {
            if (password.length < 8) {
                showError('Le mot de passe doit contenir au moins 8 caractères.');
                passwordInput.focus();
                return;
            }
            const username = usernameInput ? usernameInput.value.trim() : '';
            if (!username || username.length < 2) {
                showError('Veuillez indiquer votre prénom et nom.');
                usernameInput.focus();
                return;
            }
            const confirm = confirmInput ? confirmInput.value : '';
            if (password !== confirm) {
                showError('Les mots de passe ne correspondent pas.');
                confirmInput.focus();
                return;
            }
            setLoading(btnSubmit, true);
            try {
                const res = await fetch('/decliqueur/api/register.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: currentEmail, password, username, csrf_token: CSRF_TOKEN }),
                });
                const data = await res.json();
                if (data.success) {
                    window.location.href = '/decliqueur/game.php';
                } else {
                    showError(data.message || 'Erreur d\'inscription.');
                }
            } catch (e) {
                showError('Erreur réseau lors de l\'inscription.');
            } finally {
                setLoading(btnSubmit, false);
            }
        } else {
            setLoading(btnSubmit, true);
            try {
                const res = await fetch('/decliqueur/api/login.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: currentEmail, password, csrf_token: CSRF_TOKEN }),
                });
                const data = await res.json();
                if (data.success) {
                    window.location.href = '/decliqueur/game.php';
                } else {
                    showError(data.message || 'Identifiants incorrects.');
                }
            } catch (e) {
                showError('Erreur réseau lors de la connexion.');
            } finally {
                setLoading(btnSubmit, false);
            }
        }
    });

    passwordInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            btnSubmit.click();
        }
    });

    if (confirmInput) {
        confirmInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                btnSubmit.click();
            }
        });
    }

    if (usernameInput) {
        usernameInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                btnSubmit.click();
            }
        });
    }
})();
