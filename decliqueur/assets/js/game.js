'use strict';

const GameState = (() => {
    const SAVE_INTERVAL = 5000;
    const MAX_COUNTER   = 999999;
    const AUTO_SPEED    = 1000;
    const CLICK_POWER   = 10000;

    const KEYBOARD_PROMPTS = [
        { text: 'justifie',                     phase: [0, 1] },
        { text: 'present',                       phase: [0, 1] },
        { text: 'assiduite',                     phase: [0, 1] },
        { text: 'valide',                        phase: [0, 1] },
        { text: 'absence validee',               phase: [2] },
        { text: 'je confirme',                   phase: [2] },
        { text: 'controle inopine',              phase: [2] },
        { text: 'je m engage a respecter le reglement interieur', phase: [3] },
        { text: 'annulation de malus',           phase: [3] },
    ];

    const ACHIEVEMENTS = {
        first_click:     { icon: '🖱️',  title: 'Premier clic',          unlocked: false },
        speed_demon:     { icon: '⚡',   title: '10 clics en 5 secondes', unlocked: false },
        halfway:         { icon: '🔥',   title: 'Mi-chemin',              unlocked: false },
        konami:          { icon: '🎮',   title: 'Code Konami',            unlocked: false },
        patient:         { icon: '🧘',   title: 'Zen',                   unlocked: false },
        auto_clicker:    { icon: '🤖',   title: 'Robot',                  unlocked: false },
        malus_collector: { icon: '💀',   title: 'Collectionneur de malus', unlocked: false },
        ten_k:           { icon: '🏆',   title: '10 000 clics',           unlocked: false },
    };

    const state = {
        counter:        MAX_COUNTER,
        totalClicks:    0,
        totalMalus:     0,
        phase:          0,
        gameStartedAt:  null,
        firstClickDone: false,
        spacebarDisabled: false,
        clicksInverted:   false,
        counterVisible:   true,
        slowdownActive:   false,
        lastClickTime:    0,
        recentClickTimes: [],
        autoClickerOn:    false,
        autoClickInterval:null,
        saveTimer:        null,
        keyboardModalOpen:false,
        keyboardPromptTimer: null,
        keyboardNextIn:   null,
        secretBtnShown:   false,
        patientTimer:     null,
        achievements:     { ...ACHIEVEMENTS },
    };

    function formatNumber(n) {
        return Math.max(0, Math.floor(n)).toLocaleString('fr-FR');
    }

    function getPhase(counter) {
        const pct = (counter / MAX_COUNTER) * 100;
        if (pct > 80) return 0;
        if (pct > 50) return 1;
        if (pct > 20) return 2;
        return 3;
    }

    function showToast(msg, duration = 2800) {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = msg;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), duration + 300);
    }

    function showAchievement(key) {
        if (state.achievements[key] && state.achievements[key].unlocked) return;
        if (state.achievements[key]) state.achievements[key].unlocked = true;
        const ach = ACHIEVEMENTS[key];
        if (!ach) return;
        const el = document.createElement('div');
        el.className = 'achievement-popup';
        el.innerHTML = `<span class="achieve-icon">${ach.icon}</span><div class="achieve-text"><span class="achieve-label">Succès débloqué</span><span class="achieve-title">${ach.title}</span></div>`;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 4000);
    }

    function updateCounterDisplay() {
        const el = document.getElementById('counter-value');
        if (!el) return;
        if (!state.counterVisible) {
            el.classList.add('invisible');
        } else {
            el.classList.remove('invisible');
            el.textContent = formatNumber(state.counter);
        }
        const phase3_pct = (state.counter / MAX_COUNTER) * 100;
        if (phase3_pct <= 10 && state.counter > 0) {
            el.style.color = '#ff4444';
        } else if (phase3_pct <= 20) {
            el.style.color = '#ff8800';
        } else {
            el.style.color = '#fff';
        }
    }

    function applyPhaseClass(phase) {
        const body = document.getElementById('game-body');
        body.classList.remove('phase-0', 'phase-1', 'phase-2', 'phase-3', 'phase-4');
        body.classList.add('phase-' + phase);
        state.phase = phase;
    }

    function updatePhase() {
        const newPhase = getPhase(state.counter);
        if (newPhase !== state.phase) {
            applyPhaseClass(newPhase);
            if (newPhase === 1) showToast('⚠️ Des anomalies semblent apparaître dans le système…');
            if (newPhase === 2) showToast('🔴 Corruption détectée dans l\'interface !');
            if (newPhase === 3) showToast('💀 L\'interface est au bord de l\'effondrement…');
        }
    }

    function applyMalus(type) {
        state.totalMalus++;
        document.body.classList.add('malus-flash');
        setTimeout(() => document.body.classList.remove('malus-flash'), 500);

        if (state.totalMalus >= 20) {
            checkBadEnding();
            return;
        }

        const roll = type !== undefined ? type : Math.floor(Math.random() * 6);
        switch (roll) {
            case 0:
                state.counter = Math.min(MAX_COUNTER, state.counter + 1);
                updateCounterDisplay();
                showToast('💥 Malus : retour à la case départ +1 !');
                break;
            case 1:
                state.spacebarDisabled = true;
                showToast('⌨️ Malus : barre d\'espace désactivée (10s)');
                setTimeout(() => { state.spacebarDisabled = false; }, 10000);
                break;
            case 2:
                state.clicksInverted = true;
                document.body.classList.add('inverted-clicks');
                showToast('🔄 Malus : clics inversés pendant 8s');
                setTimeout(() => {
                    state.clicksInverted = false;
                    document.body.classList.remove('inverted-clicks');
                }, 8000);
                break;
            case 3:
                state.counterVisible = false;
                updateCounterDisplay();
                showToast('👁️ Malus : compteur invisible (6s)');
                setTimeout(() => { state.counterVisible = true; updateCounterDisplay(); }, 6000);
                break;
            case 4:
                showAbsenceOverlay();
                break;
            case 5:
                state.slowdownActive = true;
                showToast('🐢 Malus : clics ralentis (12s)');
                setTimeout(() => { state.slowdownActive = false; }, 12000);
                break;
        }

        if (state.achievements['malus_collector'] && state.totalMalus >= 5 && !state.achievements['malus_collector'].unlocked) {
            showAchievement('malus_collector');
        }

        updateMalusDisplay();
    }

    function updateMalusDisplay() {
        const el = document.getElementById('malus-display');
        if (el) {
            const displayVal = -(state.totalMalus * 0.5).toFixed(1).replace('.', ',');
            el.textContent = displayVal;
        }
    }

    function showAbsenceOverlay() {
        const overlay = document.getElementById('absence-overlay');
        overlay.classList.remove('hidden');
        const btn = document.getElementById('btn-dismiss-absence');
        btn.onclick = () => overlay.classList.add('hidden');
    }

    function scheduleKeyboardPrompt() {
        if (state.keyboardModalOpen) return;
        const delay = 25000 + Math.random() * 35000;
        state.keyboardNextIn = setTimeout(showKeyboardPrompt, delay);
    }

    function getKeyboardPrompt() {
        const phase = getPhase(state.counter);
        const applicable = KEYBOARD_PROMPTS.filter(p => p.phase.includes(phase));
        if (applicable.length === 0) return KEYBOARD_PROMPTS[0];
        return applicable[Math.floor(Math.random() * applicable.length)];
    }

    function showKeyboardPrompt() {
        if (state.counter <= 0) return;
        state.keyboardModalOpen = true;
        const prompt = getKeyboardPrompt();
        const modal = document.getElementById('keyboard-modal');
        const targetEl = document.getElementById('modal-target-text');
        const inputEl = document.getElementById('keyboard-input');
        const timerFill = document.getElementById('modal-timer-fill');
        const errorEl = document.getElementById('modal-error');

        targetEl.textContent = prompt.text;
        inputEl.value = '';
        errorEl.classList.add('hidden');
        timerFill.style.width = '100%';
        modal.classList.remove('hidden');
        inputEl.focus();

        const duration = 20000;
        const start = Date.now();
        let timerInterval = setInterval(() => {
            const elapsed = Date.now() - start;
            const pct = Math.max(0, 100 - (elapsed / duration) * 100);
            timerFill.style.width = pct + '%';
            if (elapsed >= duration) {
                clearInterval(timerInterval);
                onKeyboardFail(prompt);
            }
        }, 100);

        state.keyboardPromptTimer = timerInterval;

        inputEl.onkeydown = (e) => {
            if (e.key === 'Enter') {
                const typed = inputEl.value.trim().toLowerCase();
                const target = prompt.text.toLowerCase();
                if (typed === target) {
                    clearInterval(timerInterval);
                    onKeyboardSuccess();
                } else {
                    inputEl.classList.add('error');
                    setTimeout(() => inputEl.classList.remove('error'), 400);
                }
            }
        };
    }

    function onKeyboardSuccess() {
        const modal = document.getElementById('keyboard-modal');
        modal.classList.add('hidden');
        state.keyboardModalOpen = false;
        showToast('✅ Validation acceptée. Le système reprend.');
        scheduleKeyboardPrompt();
    }

    function onKeyboardFail(prompt) {
        const modal = document.getElementById('keyboard-modal');
        const errorEl = document.getElementById('modal-error');
        errorEl.classList.remove('hidden');
        setTimeout(() => {
            modal.classList.add('hidden');
            state.keyboardModalOpen = false;
            applyMalus(0);
            scheduleKeyboardPrompt();
        }, 1500);
    }

    function doClick() {
        if (state.keyboardModalOpen) return;
        if (state.counter <= 0) return;

        const now = Date.now();

        if (state.slowdownActive && now - state.lastClickTime < 800) return;

        if (!state.firstClickDone) {
            onFirstClick();
        }

        state.lastClickTime = now;
        state.recentClickTimes.push(now);
        state.recentClickTimes = state.recentClickTimes.filter(t => now - t < 5000);

        const step = CLICK_POWER;
        if (state.clicksInverted) {
            state.counter = Math.min(MAX_COUNTER, state.counter + step);
        } else {
            state.counter = Math.max(0, state.counter - step);
        }

        state.totalClicks += step;
        updateCounterDisplay();
        updatePhase();
        checkAchievements();
        checkPatientEnding();

        if (state.counter <= 0) {
            triggerEnding('classic');
        }
    }

    function onFirstClick() {
        state.firstClickDone = true;
        state.gameStartedAt = Date.now();

        const hud = document.getElementById('counter-display');
        hud.classList.remove('hidden');

        const userMenu = document.getElementById('user-menu');
        if (userMenu) {
            userMenu.style.transition = 'all 0.3s';
            userMenu.style.transform = 'scale(0) rotate(15deg)';
            userMenu.style.opacity = '0';
            setTimeout(() => {
                if (userMenu) userMenu.style.display = 'none';
            }, 350);
        }

        showToast('💥 Oh… tu as cassé un truc.');
        scheduleKeyboardPrompt();
        showAchievement('first_click');
        startSaveLoop();
    }

    function checkAchievements() {
        if (state.recentClickTimes.length >= 10 && !state.achievements['speed_demon'].unlocked) {
            const tenClicksInWindow = state.recentClickTimes.length >= 10 &&
                (state.recentClickTimes[state.recentClickTimes.length - 1] -
                 state.recentClickTimes[state.recentClickTimes.length - 10] < 5000);
            if (tenClicksInWindow) showAchievement('speed_demon');
        }

        const pct = (state.counter / MAX_COUNTER) * 100;
        if (pct <= 50 && !state.achievements['halfway'].unlocked) {
            showAchievement('halfway');
        }

        if (state.totalClicks >= 10000 && !state.achievements['ten_k'].unlocked) {
            showAchievement('ten_k');
        }

        if (state.autoClickerOn && !state.achievements['auto_clicker'].unlocked) {
            showAchievement('auto_clicker');
        }
    }

    function checkPatientEnding() {
        if (state.counter > 10 || state.counter <= 0) {
            if (state.patientTimer) { clearTimeout(state.patientTimer); state.patientTimer = null; }
            removeSecretBtn();
            return;
        }
        if (!state.secretBtnShown) {
            state.patientTimer = setTimeout(() => {
                showSecretBtn();
                showAchievement('patient');
            }, 30000);
        }
    }

    function showSecretBtn() {
        if (state.secretBtnShown) return;
        state.secretBtnShown = true;
        const btn = document.createElement('button');
        btn.id = 'secret-btn';
        btn.className = 'secret-btn';
        btn.textContent = '🌟 Attendre encore…';
        btn.onclick = () => triggerEnding('patient');
        document.body.appendChild(btn);
    }

    function removeSecretBtn() {
        const btn = document.getElementById('secret-btn');
        if (btn) btn.remove();
        state.secretBtnShown = false;
    }

    function checkBadEnding() {
        if (state.totalMalus >= 20) triggerEnding('bad');
    }

    function triggerEnding(type) {
        if (state.keyboardNextIn) clearTimeout(state.keyboardNextIn);
        if (state.autoClickInterval) clearInterval(state.autoClickInterval);
        if (state.saveTimer) clearInterval(state.saveTimer);

        const elapsed = state.gameStartedAt ? Math.floor((Date.now() - state.gameStartedAt) / 1000) : 0;
        saveScore(type, elapsed);

        const screen = document.getElementById('ending-screen');
        const content = document.getElementById('ending-content');

        const endings = {
            classic: {
                title: 'SYSTÈME DÉTRUIT',
                emoji: '💥',
                msg: 'Tu as réussi. L\'intranet est en miettes. La direction va être ravie.',
            },
            bad: {
                title: 'BAD ENDING',
                emoji: '☠️',
                msg: 'Trop de malus. Le système de surveillance t\'a détecté. Ton dossier scolaire a été transféré au conseil disciplinaire.',
            },
            patient: {
                title: 'PRENDRE SON TEMPS',
                emoji: '🧘',
                msg: 'Tu as attendu. Le temps s\'est arrêté. L\'intranet t\'a absorbé.',
            },
            achievement: {
                title: 'LÉGENDE',
                emoji: '🏆',
                msg: 'Tous les succès débloqués. Tu es une légende des .Decodeurs.',
            },
        };

        const e = endings[type] || endings.classic;
        const mins = Math.floor(elapsed / 60);
        const secs = elapsed % 60;
        const timeStr = `${mins}m ${secs}s`;

        content.innerHTML = `
            <div style="font-size:80px;margin-bottom:16px;">${e.emoji}</div>
            <h1>${e.title}</h1>
            <p>${e.msg}</p>
            <div class="ending-stats">
                <div class="ending-stat"><div class="stat-n">${formatNumber(state.totalClicks)}</div><div class="stat-l">Clics</div></div>
                <div class="ending-stat"><div class="stat-n">${timeStr}</div><div class="stat-l">Temps</div></div>
                <div class="ending-stat"><div class="stat-n">${state.totalMalus}</div><div class="stat-l">Malus</div></div>
            </div>
            <button class="btn-primary" onclick="location.reload()">Rejouer</button>
        `;
        screen.classList.remove('hidden');
    }

    async function saveScore(endingType, elapsed) {
        try {
            await fetch('/api/save_score.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    csrf_token:   CSRF_TOKEN,
                    time_seconds: elapsed,
                    total_clicks: state.totalClicks,
                    total_malus:  state.totalMalus,
                    ending_type:  endingType,
                }),
            });
        } catch (e) {}
    }

    async function saveProgress() {
        try {
            await fetch('/api/save_progress.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    csrf_token:    CSRF_TOKEN,
                    counter:       state.counter,
                    total_clicks:  state.totalClicks,
                    total_malus:   state.totalMalus,
                    achievements:  Object.fromEntries(
                        Object.entries(state.achievements).map(([k, v]) => [k, v.unlocked])
                    ),
                }),
            });
        } catch (e) {}
    }

    function startSaveLoop() {
        if (state.saveTimer) return;
        state.saveTimer = setInterval(saveProgress, SAVE_INTERVAL);
    }

    async function loadProgress() {
        try {
            const res = await fetch('/api/load_progress.php');
            const data = await res.json();
            if (!data.success) return;

            state.counter     = data.counter;
            state.totalClicks = data.total_clicks;
            state.totalMalus  = data.total_malus;

            if (data.achievements) {
                Object.keys(data.achievements).forEach(k => {
                    if (state.achievements[k]) {
                        state.achievements[k].unlocked = !!data.achievements[k];
                    }
                });
            }

            updateCounterDisplay();
            updateMalusDisplay();

            if (state.counter < MAX_COUNTER) {
                state.firstClickDone = true;
                document.getElementById('counter-display').classList.remove('hidden');
                const phase = getPhase(state.counter);
                applyPhaseClass(phase);
                scheduleKeyboardPrompt();
                startSaveLoop();

                const userMenu = document.getElementById('user-menu');
                if (userMenu) {
                    userMenu.style.display = 'none';
                }
            }

            if (state.counter <= 0) {
                triggerEnding('classic');
            }
        } catch (e) {}
    }

    function initKonami() {
        const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
        let seq = [];
        document.addEventListener('keydown', (e) => {
            seq.push(e.key);
            if (seq.length > KONAMI.length) seq.shift();
            if (seq.join(',') === KONAMI.join(',')) {
                triggerKonami();
            }
        });
    }

    function triggerKonami() {
        showAchievement('konami');
        showToast('🎮 Code Konami ! Auto-clicker activé pendant 10 secondes !');
        const hud = document.getElementById('counter-display');
        hud.classList.add('konami-active');
        document.body.classList.add('autoclick-active');

        let ticks = 0;
        const konamiInterval = setInterval(() => {
            if (ticks >= 10) {
                clearInterval(konamiInterval);
                hud.classList.remove('konami-active');
                document.body.classList.remove('autoclick-active');
                return;
            }
            doClick();
            ticks++;
        }, 1000);
    }

    function initAutoClicker() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'F2') {
                if (state.autoClickerOn) {
                    clearInterval(state.autoClickInterval);
                    state.autoClickerOn = false;
                    document.body.classList.remove('autoclick-active');
                    showToast('🤖 Auto-clicker désactivé');
                } else {
                    state.autoClickerOn = true;
                    document.body.classList.add('autoclick-active');
                    showToast('🤖 Auto-clicker activé (F2 pour désactiver)');
                    showAchievement('auto_clicker');
                    state.autoClickInterval = setInterval(() => {
                        if (!state.keyboardModalOpen) doClick();
                    }, AUTO_SPEED);
                }
            }
        });
    }

    function initClickHandlers() {
        const hud = document.getElementById('counter-display');
        hud.addEventListener('click', doClick);
        hud.addEventListener('touchend', (e) => { e.preventDefault(); doClick(); });

        document.addEventListener('keydown', (e) => {
            if (e.key === ' ' || e.code === 'Space') {
                e.preventDefault();
                if (!state.spacebarDisabled) doClick();
            }
        });

        document.addEventListener('click', (e) => {
            const target = e.target;
            if (
                target.closest('#counter-display') ||
                target.closest('#keyboard-modal') ||
                target.closest('#leaderboard-modal') ||
                target.closest('#absence-overlay') ||
                target.closest('#ending-screen') ||
                target.closest('#user-menu') ||
                target.closest('#btn-notifs') ||
                target.closest('#btn-settings') ||
                target.closest('.cal-nav-btn')
            ) return;
            if (state.firstClickDone) doClick();
        });
    }

    function initUserMenu() {
        const userMenu = document.getElementById('user-menu');
        const btnLogout = document.getElementById('btn-logout');
        const btnLeaderboard = document.getElementById('btn-leaderboard');

        userMenu && userMenu.addEventListener('click', (e) => {
            e.stopPropagation();
            userMenu.classList.toggle('open');
        });

        document.addEventListener('click', () => {
            userMenu && userMenu.classList.remove('open');
        });

        btnLogout && btnLogout.addEventListener('click', async (e) => {
            e.stopPropagation();
            await saveProgress();
            await fetch('/api/logout.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ csrf_token: CSRF_TOKEN }),
            });
            window.location.href = '/index.php';
        });

        btnLeaderboard && btnLeaderboard.addEventListener('click', (e) => {
            e.stopPropagation();
            userMenu && userMenu.classList.remove('open');
            window.LeaderboardModule && window.LeaderboardModule.show();
        });
    }

    function init() {
        updateCounterDisplay();
        loadProgress();
        initClickHandlers();
        initKonami();
        initAutoClicker();
        initUserMenu();
    }

    return { init, doClick, state };
})();

document.addEventListener('DOMContentLoaded', () => GameState.init());
