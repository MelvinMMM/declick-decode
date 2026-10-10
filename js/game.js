'use strict';

const GameState = (() => {
    const SAVE_INTERVAL = 5000;
    const MAX_COUNTER   = 999999;
    const AUTO_SPEED    = 1000;

    const urlParams  = new URLSearchParams(window.location.search);
    const CLICK_STEP = parseInt(urlParams.get('step') || (urlParams.has('test') ? '10000' : '1'), 10);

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
        counter:             MAX_COUNTER,
        totalClicks:         0,
        totalMalus:          0,
        phase:               0,
        gameStartedAt:       null,
        firstClickDone:      false,
        spacebarDisabled:    false,
        clicksInverted:      false,
        counterVisible:      true,
        slowdownActive:      false,
        lastClickTime:       0,
        recentClickTimes:    [],
        autoClickerOn:       false,
        autoClickInterval:   null,
        saveTimer:           null,
        keyboardModalOpen:   false,
        keyboardPromptTimer: null,
        keyboardNextIn:      null,
        secretBtnShown:      false,
        patientTimer:        null,
        achievements:        { ...ACHIEVEMENTS },
    };

    function getUserName() {
        try {
            const raw = sessionStorage.getItem('decodex_user');
            if (raw) {
                const u = JSON.parse(raw);
                if (u && (u.displayName || u.email)) return u.displayName || u.email.split('@')[0];
            }
        } catch (e) {}
        const nameEl = document.getElementById('user-name');
        return nameEl && nameEl.textContent.trim() ? nameEl.textContent.trim() : 'Étudiant .Decode';
    }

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
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            document.body.appendChild(container);
        }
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
        el.innerHTML = `
            <span class="achieve-icon">${ach.icon}</span>
            <div class="achieve-text">
                <span class="achieve-label">Succès débloqué</span>
                <span class="achieve-title">${ach.title}</span>
            </div>
        `;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 4000);
    }

    function updateCounterDisplay() {
        const hudEl = document.getElementById('counter-value');
        const cardEl = document.getElementById('clicks-count');

        if (!state.counterVisible) {
            if (hudEl) hudEl.classList.add('invisible');
            if (cardEl) cardEl.textContent = '???';
        } else {
            const formatted = formatNumber(state.counter);
            if (hudEl) {
                hudEl.classList.remove('invisible');
                hudEl.textContent = formatted;
            }
            if (cardEl) {
                cardEl.textContent = formatted;
            }
        }

        const pct = (state.counter / MAX_COUNTER) * 100;
        if (hudEl) {
            if (pct <= 10 && state.counter > 0) {
                hudEl.style.color = '#ef4444';
            } else if (pct <= 20) {
                hudEl.style.color = '#f59e0b';
            } else {
                hudEl.style.color = '#ffffff';
            }
        }
    }

    function applyPhaseClass(phase) {
        document.body.classList.remove('phase-0', 'phase-1', 'phase-2', 'phase-3', 'phase-4');
        document.body.classList.add('phase-' + phase);
        state.phase = phase;
    }

    function updatePhase() {
        const newPhase = getPhase(state.counter);
        if (newPhase !== state.phase) {
            applyPhaseClass(newPhase);
            if (newPhase === 1) showToast('⚠️ Des anomalies apparaissent sur le portail…');
            if (newPhase === 2) showToast('🔴 Corruption détectée dans l\'interface .decodex !');
            if (newPhase === 3) showToast('💀 L\'interface est en train de s\'effondrer…');
        }
    }

    function updateMalusDisplay() {
        const el = document.getElementById('malus-display');
        if (el) {
            const displayVal = -(state.totalMalus * 0.5).toFixed(1).replace('.', ',');
            el.textContent = displayVal;
            el.className = 'stat-value text-danger';
            el.style.color = '#ef4444';
        }
    }

    function showAbsenceOverlay() {
        const overlay = document.getElementById('absence-overlay');
        if (!overlay) return;
        overlay.classList.remove('hidden');
        const btn = document.getElementById('btn-dismiss-absence');
        if (btn) {
            btn.onclick = () => overlay.classList.add('hidden');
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
                state.counter = Math.min(MAX_COUNTER, state.counter + (CLICK_STEP > 1 ? CLICK_STEP : 1));
                updateCounterDisplay();
                showToast('💥 Malus : retour en arrière sur le compteur !');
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
                showToast('👁️ Malus : compteur masqué (6s)');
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

    function scheduleKeyboardPrompt() {
        if (state.keyboardModalOpen) return;
        const delay = 22000 + Math.random() * 28000;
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

        if (!modal || !targetEl || !inputEl || !timerFill) return;

        targetEl.textContent = prompt.text;
        inputEl.value = '';
        if (errorEl) errorEl.classList.add('hidden');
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
        if (modal) modal.classList.add('hidden');
        state.keyboardModalOpen = false;
        showToast('✅ Validation acceptée. Le système reprend.');
        scheduleKeyboardPrompt();
    }

    function onKeyboardFail(prompt) {
        const modal = document.getElementById('keyboard-modal');
        const errorEl = document.getElementById('modal-error');
        if (errorEl) errorEl.classList.remove('hidden');
        setTimeout(() => {
            if (modal) modal.classList.add('hidden');
            state.keyboardModalOpen = false;
            applyMalus(0);
            scheduleKeyboardPrompt();
        }, 1500);
    }

    function doClick(e) {
        if (state.keyboardModalOpen) return;
        if (state.counter <= 0) return;

        const now = Date.now();
        if (now - state.lastClickTime < 130) return;
        if (state.slowdownActive && now - state.lastClickTime < 750) return;

        if (!state.firstClickDone) {
            onFirstClick();
        }

        state.lastClickTime = now;
        state.recentClickTimes.push(now);
        state.recentClickTimes = state.recentClickTimes.filter(t => now - t < 5000);

        const step = (e && e.shiftKey) ? 10000 : CLICK_STEP;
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
        if (hud) hud.classList.remove('hidden');

        const logoutBtn = document.getElementById('logout-btn');
        const userInfo = document.querySelector('.user-info');
        if (logoutBtn) {
            logoutBtn.style.transition = 'all 0.35s ease';
            logoutBtn.style.transform = 'scale(0) rotate(45deg)';
            logoutBtn.style.opacity = '0';
        }
        if (userInfo) {
            userInfo.style.transition = 'all 0.35s ease';
            userInfo.style.transform = 'translateY(-10px)';
            userInfo.style.opacity = '0.4';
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

        const allDone = Object.keys(state.achievements).filter(k => k !== 'patient').every(k => state.achievements[k].unlocked);
        if (allDone && !state.achievements['patient'].unlocked) {
            showAchievement('ten_k');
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
        const composite = Math.round((elapsed * 0.4) + (state.totalClicks * 0.3) + (state.totalMalus * 100));

        const scoreEntry = {
            username:        getUserName(),
            time_seconds:    elapsed,
            total_clicks:    state.totalClicks,
            total_malus:     state.totalMalus,
            composite_score: composite,
            ending_type:     type,
            achieved_at:     new Date().toISOString().split('T')[0]
        };

        if (window.LeaderboardModule) {
            window.LeaderboardModule.saveScoreLocally(scoreEntry);
        }

        try {
            fetch('/api/save_score.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(scoreEntry),
            }).catch(() => {});
        } catch (e) {}

        const screen = document.getElementById('ending-screen');
        const content = document.getElementById('ending-content');
        if (!screen || !content) return;

        const endings = {
            classic: {
                title: 'SYSTÈME DÉTRUIT',
                emoji: '💥',
                msg: 'Tu as réussi. L\'intranet .decodex est entièrement anéanti. La direction pédagogique va être ravie.',
            },
            bad: {
                title: 'BAD ENDING',
                emoji: '☠️',
                msg: 'Trop de malus cumulés. Le système de surveillance t\'a identifié. Ton dossier d\'assiduité est transféré en conseil de discipline.',
            },
            patient: {
                title: 'PRENDRE SON TEMPS',
                emoji: '🧘',
                msg: 'Tu as contemplé le temps suspendu. La sagesse du code t\'a transcendé.',
            },
            achievement: {
                title: 'LÉGENDE DECODEX',
                emoji: '🏆',
                msg: 'Tous les exploits validés. Tu rentres dans les annales des .Decodeurs.',
            },
        };

        const e = endings[type] || endings.classic;
        const mins = Math.floor(elapsed / 60);
        const secs = elapsed % 60;
        const timeStr = `${mins}m ${secs}s`;

        content.innerHTML = `
            <div style="font-size:72px;margin-bottom:14px;">${e.emoji}</div>
            <h1>${e.title}</h1>
            <p>${e.msg}</p>
            <div class="ending-stats">
                <div class="ending-stat"><div class="stat-n">${formatNumber(state.totalClicks)}</div><div class="stat-l">Clics</div></div>
                <div class="ending-stat"><div class="stat-n">${timeStr}</div><div class="stat-l">Temps</div></div>
                <div class="ending-stat"><div class="stat-n">${state.totalMalus}</div><div class="stat-l">Malus</div></div>
                <div class="ending-stat"><div class="stat-n">${composite.toLocaleString('fr-FR')}</div><div class="stat-l">Score</div></div>
            </div>
            <button class="modal-btn" onclick="location.reload()">Recommencer la partie</button>
        `;
        screen.classList.remove('hidden');
    }

    function saveProgress() {
        const payload = {
            counter:      state.counter,
            totalClicks:  state.totalClicks,
            totalMalus:   state.totalMalus,
            achievements: Object.fromEntries(
                Object.entries(state.achievements).map(([k, v]) => [k, v.unlocked])
            )
        };
        try {
            localStorage.setItem('decodex_game_progress', JSON.stringify(payload));
            fetch('/api/save_progress.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            }).catch(() => {});
        } catch (e) {}
    }

    function loadProgress() {
        try {
            const raw = localStorage.getItem('decodex_game_progress');
            if (raw) {
                const data = JSON.parse(raw);
                if (data && typeof data.counter === 'number') {
                    state.counter     = data.counter;
                    state.totalClicks = data.totalClicks || 0;
                    state.totalMalus  = data.totalMalus || 0;
                    if (data.achievements) {
                        Object.keys(data.achievements).forEach(k => {
                            if (state.achievements[k]) state.achievements[k].unlocked = !!data.achievements[k];
                        });
                    }
                }
            }
        } catch (e) {}

        updateCounterDisplay();
        updateMalusDisplay();

        if (state.counter < MAX_COUNTER) {
            state.firstClickDone = true;
            const hud = document.getElementById('counter-display');
            if (hud) hud.classList.remove('hidden');
            const phase = getPhase(state.counter);
            applyPhaseClass(phase);
            scheduleKeyboardPrompt();
            startSaveLoop();
        }

        if (state.counter <= 0) {
            triggerEnding('classic');
        }
    }

    function startSaveLoop() {
        if (state.saveTimer) return;
        state.saveTimer = setInterval(saveProgress, SAVE_INTERVAL);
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
        showToast('🎮 Code Konami ! Auto-clicker turbo pendant 10 secondes !');
        const hud = document.getElementById('counter-display');
        if (hud) hud.classList.add('konami-active');
        document.body.classList.add('autoclick-active');

        let ticks = 0;
        const konamiInterval = setInterval(() => {
            if (ticks >= 10) {
                clearInterval(konamiInterval);
                if (hud) hud.classList.remove('konami-active');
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

    function initInputHandlers() {
        let isPointerPressed = false;
        let isKeyPressed = false;

        const hud = document.getElementById('counter-display');
        if (hud) {
            hud.addEventListener('click', (e) => {
                e.stopPropagation();
                doClick(e);
            });
        }

        window.addEventListener('pointerdown', (e) => {
            if (e.target.closest('#keyboard-modal') ||
                e.target.closest('#leaderboard-modal') ||
                e.target.closest('#absence-overlay') ||
                e.target.closest('#ending-screen') ||
                e.target.closest('.ranking-widget') ||
                e.target.closest('#btn-leaderboard-nav') ||
                e.target.closest('#logout-btn')) {
                return;
            }
            if (isPointerPressed) return;
            isPointerPressed = true;
            doClick(e);
        }, true);

        window.addEventListener('pointerup', () => { isPointerPressed = false; }, true);
        window.addEventListener('pointercancel', () => { isPointerPressed = false; }, true);
        window.addEventListener('mouseup', () => { isPointerPressed = false; }, true);

        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space' || e.key === ' ' || e.keyCode === 32) {
                const tag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
                if (tag !== 'input' && tag !== 'textarea') {
                    e.preventDefault();
                }
                if (state.spacebarDisabled) return;
                if (e.repeat || isKeyPressed) return;
                isKeyPressed = true;
                doClick(e);
            }
        }, true);

        window.addEventListener('keyup', (e) => {
            if (e.code === 'Space' || e.key === ' ' || e.keyCode === 32) {
                isKeyPressed = false;
            }
        }, true);
    }

    function init() {
        loadProgress();
        initInputHandlers();
        initKonami();
        initAutoClicker();
    }

    return { init, doClick, getUserName, state };
})();

document.addEventListener('DOMContentLoaded', () => GameState.init());
