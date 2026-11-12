'use strict';

class EventBus {
    constructor() {
        this.listeners = new Map();
    }

    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event).add(callback);
        return () => this.off(event, callback);
    }

    off(event, callback) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).delete(callback);
        }
    }

    emit(event, payload) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(cb => {
                try { cb(payload); } catch (e) { console.error(e); }
            });
        }
    }
}

const GameEvents = Object.freeze({
    GAME_START:       'game:start',
    CLICK:            'game:click',
    COUNTER_UPDATE:   'game:counter_update',
    PHASE_CHANGE:     'game:phase_change',
    MALUS_APPLIED:    'game:malus_applied',
    ACHIEVEMENT:      'game:achievement_unlocked',
    CHALLENGE_PROMPT: 'game:challenge_prompt',
    CHALLENGE_RESULT: 'game:challenge_result',
    GAME_OVER:        'game:game_over'
});

class NotificationFactory {
    static showToast(message, duration = 2800) {
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            document.body.appendChild(container);
        }
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), duration + 300);
    }

    static showAchievement(achievement) {
        const popup = document.createElement('div');
        popup.className = 'achievement-popup';
        popup.innerHTML = `
            <span class="achieve-icon">${achievement.icon}</span>
            <div class="achieve-text">
                <span class="achieve-label">Succès débloqué</span>
                <span class="achieve-title">${achievement.title}</span>
            </div>
        `;
        document.body.appendChild(popup);
        setTimeout(() => popup.remove(), 4000);
    }
}

class StorageManager {
    static STORAGE_KEY = 'decodex_game_progress';

    static load() {
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (raw) return JSON.parse(raw);
        } catch (e) {}
        return null;
    }

    static save(payload) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(payload));
            fetch('/api/save_progress.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            }).catch(() => {});
        } catch (e) {}
    }
}

class ChallengeFactory {
    static PROMPTS = [
        { text: 'justifie',                     phases: [0, 1] },
        { text: 'present',                       phases: [0, 1] },
        { text: 'assiduite',                     phases: [0, 1] },
        { text: 'valide',                        phases: [0, 1] },
        { text: 'absence validee',               phases: [2] },
        { text: 'je confirme',                   phases: [2] },
        { text: 'controle inopine',              phases: [2] },
        { text: 'je m engage a respecter le reglement interieur', phases: [3] },
        { text: 'annulation de malus',           phases: [3] },
    ];

    static createChallenge(currentPhase) {
        const eligible = this.PROMPTS.filter(p => p.phases.includes(currentPhase));
        const list = eligible.length > 0 ? eligible : this.PROMPTS;
        return list[Math.floor(Math.random() * list.length)];
    }
}

class BaseMalusStrategy {
    execute(context) {
        throw new Error('execute() must be implemented');
    }
}

class RewindCounterMalus extends BaseMalusStrategy {
    execute(ctx) {
        const step = ctx.step > 1 ? ctx.step : 1;
        ctx.state.counter = Math.min(ctx.maxCounter, ctx.state.counter + step);
        NotificationFactory.showToast('💥 Malus : retour en arrière sur le compteur !');
    }
}

class DisableSpacebarMalus extends BaseMalusStrategy {
    execute(ctx) {
        ctx.state.spacebarDisabled = true;
        NotificationFactory.showToast('⌨️ Malus : barre d\'espace désactivée (10s)');
        setTimeout(() => { ctx.state.spacebarDisabled = false; }, 10000);
    }
}

class InvertClicksMalus extends BaseMalusStrategy {
    execute(ctx) {
        ctx.state.clicksInverted = true;
        document.body.classList.add('inverted-clicks');
        NotificationFactory.showToast('🔄 Malus : clics inversés pendant 8s');
        setTimeout(() => {
            ctx.state.clicksInverted = false;
            document.body.classList.remove('inverted-clicks');
        }, 8000);
    }
}

class HideCounterMalus extends BaseMalusStrategy {
    execute(ctx) {
        ctx.state.counterVisible = false;
        NotificationFactory.showToast('👁️ Malus : compteur masqué (6s)');
        setTimeout(() => {
            ctx.state.counterVisible = true;
            ctx.eventBus.emit(GameEvents.COUNTER_UPDATE, ctx.state);
        }, 6000);
    }
}

class AbsenceOverlayMalus extends BaseMalusStrategy {
    execute() {
        const overlay = document.getElementById('absence-overlay');
        if (!overlay) return;
        overlay.classList.remove('hidden');
        const btn = document.getElementById('btn-dismiss-absence');
        if (btn) btn.onclick = () => overlay.classList.add('hidden');
    }
}

class SlowdownClicksMalus extends BaseMalusStrategy {
    execute(ctx) {
        ctx.state.slowdownActive = true;
        NotificationFactory.showToast('🐢 Malus : clics ralentis (12s)');
        setTimeout(() => { ctx.state.slowdownActive = false; }, 12000);
    }
}

class MalusStrategyRegistry {
    constructor() {
        this.strategies = [
            new RewindCounterMalus(),
            new DisableSpacebarMalus(),
            new InvertClicksMalus(),
            new HideCounterMalus(),
            new AbsenceOverlayMalus(),
            new SlowdownClicksMalus(),
        ];
    }

    applyRandom(context) {
        const strategy = this.strategies[Math.floor(Math.random() * this.strategies.length)];
        strategy.execute(context);
    }

    applyByIndex(index, context) {
        const strategy = this.strategies[index] || this.strategies[0];
        strategy.execute(context);
    }
}

class BaseEndingStrategy {
    getConfig() {
        throw new Error('getConfig() must be implemented');
    }
}

class ClassicEndingStrategy extends BaseEndingStrategy {
    getConfig() {
        return {
            title: '🏆 VICTOIRE ! SYSTÈME ANÉANTI 💥',
            emoji: '💥',
            msg: 'Félicitations, vous avez réussi ! L\'intranet .decodex est entièrement anéanti jusqu\'au dernier clic. La direction pédagogique est sous le choc, vous avez triomphé !'
        };
    }
}

class SecondEndingStrategy extends BaseEndingStrategy {
    getConfig() {
        return {
            title: '🏆 VICTOIRE ! 2ÈME FIN DÉBLOQUÉE 🌀',
            emoji: '🌀',
            msg: 'Bravo, vous avez fini le jeu ! 🎉 Vous avez découvert la brèche dimensionnelle secrète dans les 10 derniers clics et débloqué la Deuxième Fin du portail .decodex.<br><br>Ce portail dimensionnel mènera très prochainement vers une toute nouvelle expérience de jeu secrète ! Votre exploit est gravé dans l\'histoire de .Decode.'
        };
    }
}

class BadEndingStrategy extends BaseEndingStrategy {
    getConfig() {
        return {
            title: 'BAD ENDING',
            emoji: '☠️',
            msg: 'Trop de malus cumulés. Le système de surveillance t\'a identifié. Ton dossier d\'assiduité est transféré en conseil de discipline.'
        };
    }
}

class PatientEndingStrategy extends BaseEndingStrategy {
    getConfig() {
        return {
            title: 'PRENDRE SON TEMPS',
            emoji: '🧘',
            msg: 'Tu as contemplé le temps suspendu. La sagesse du code t\'a transcendé.'
        };
    }
}

class LegendEndingStrategy extends BaseEndingStrategy {
    getConfig() {
        return {
            title: 'LÉGENDE DECODEX',
            emoji: '🏆',
            msg: 'Tous les exploits validés. Tu rentres dans les annales des .Decodeurs.'
        };
    }
}

class EndingStrategyFactory {
    static getStrategy(type) {
        switch (type) {
            case 'second_ending':
            case 'portal':      return new SecondEndingStrategy();
            case 'bad':         return new BadEndingStrategy();
            case 'patient':     return new PatientEndingStrategy();
            case 'achievement': return new LegendEndingStrategy();
            default:            return new ClassicEndingStrategy();
        }
    }
}

class GamePhaseStateMachine {
    constructor(maxCounter) {
        this.maxCounter = maxCounter;
        this.currentPhase = 0;
    }

    calculatePhase(counter) {
        const pct = (counter / this.maxCounter) * 100;
        if (pct > 80) return 0;
        if (pct > 50) return 1;
        if (pct > 20) return 2;
        return 3;
    }

    update(counter, onTransition) {
        const next = this.calculatePhase(counter);
        if (next !== this.currentPhase) {
            const old = this.currentPhase;
            this.currentPhase = next;
            this.applyDomClasses(next);
            if (onTransition) onTransition(next, old);
        }
        return this.currentPhase;
    }

    applyDomClasses(phase) {
        document.body.classList.remove('phase-0', 'phase-1', 'phase-2', 'phase-3', 'phase-4');
        document.body.classList.add('phase-' + phase);
    }
}

class AchievementManager {
    static DEFINITIONS = {
        first_click:     { icon: '🖱️',  title: 'Premier clic' },
        speed_demon:     { icon: '⚡',   title: '10 clics en 5 secondes' },
        halfway:         { icon: '🔥',   title: 'Mi-chemin' },
        konami:          { icon: '🎮',   title: 'Code Konami' },
        patient:         { icon: '🧘',   title: 'Zen' },
        auto_clicker:    { icon: '🤖',   title: 'Robot' },
        malus_collector: { icon: '💀',   title: 'Collectionneur de malus' },
        ten_k:           { icon: '🏆',   title: '10 000 clics' },
        second_ending:   { icon: '🌀',   title: 'Brèche Dimensionnelle (2ème Fin)' },
    };

    constructor(eventBus) {
        this.eventBus = eventBus;
        this.unlocked = new Set();
    }

    init(savedAchievements = {}) {
        Object.entries(savedAchievements).forEach(([key, val]) => {
            if (val) this.unlocked.add(key);
        });
    }

    isUnlocked(key) {
        return this.unlocked.has(key);
    }

    unlock(key) {
        if (this.unlocked.has(key)) return;
        const def = AchievementManager.DEFINITIONS[key];
        if (!def) return;

        this.unlocked.add(key);
        NotificationFactory.showAchievement(def);
        this.eventBus.emit(GameEvents.ACHIEVEMENT, { key, definition: def });
    }

    serialize() {
        const out = {};
        Object.keys(AchievementManager.DEFINITIONS).forEach(k => {
            out[k] = this.unlocked.has(k);
        });
        return out;
    }
}

class GameEngine {
    constructor() {
        this.MAX_COUNTER = 999999;
        this.SAVE_INTERVAL = 5000;
        this.AUTO_SPEED = 1000;

        const urlParams = new URLSearchParams(window.location.search);
        const storedStep = parseInt(localStorage.getItem('decodex_click_step'), 10);
        this.CLICK_STEP = (!isNaN(storedStep) && storedStep > 0)
            ? storedStep
            : parseInt(urlParams.get('step') || (urlParams.has('test') ? '10000' : '1'), 10);

        this.eventBus = new EventBus();
        this.phaseManager = new GamePhaseStateMachine(this.MAX_COUNTER);
        this.malusRegistry = new MalusStrategyRegistry();
        this.achievementManager = new AchievementManager(this.eventBus);

        this.state = {
            counter:             this.MAX_COUNTER,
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
        };

        this.setupEventListeners();
    }

    setupEventListeners() {
        this.eventBus.on(GameEvents.COUNTER_UPDATE, () => this.updateUiDisplays());
        this.eventBus.on(GameEvents.PHASE_CHANGE, ({ next }) => {
            if (next === 1) NotificationFactory.showToast('⚠️ Des anomalies apparaissent sur le portail…');
            if (next === 2) NotificationFactory.showToast('🔴 Corruption détectée dans l\'interface .decodex !');
            if (next === 3) NotificationFactory.showToast('💀 L\'interface est en train de s\'effondrer…');
        });
        this.eventBus.on(GameEvents.MALUS_APPLIED, () => {
            this.updateMalusDisplay();
            if (this.state.totalMalus >= 5) this.achievementManager.unlock('malus_collector');
            if (this.state.totalMalus >= 20) this.triggerEnding('bad');
        });
    }

    getUserName() {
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

    formatNumber(n) {
        return Math.max(0, Math.floor(n)).toLocaleString('fr-FR');
    }

    updateUiDisplays() {
        const cardEl = document.getElementById('clicks-count');
        const parrainageVal = document.getElementById('parrainage-value');
        const parrainageBreakdown = document.getElementById('parrainage-breakdown');
        const parrainageFooter = document.getElementById('parrainage-footer');
        const parrainageTitle = document.getElementById('parrainage-title');

        if (cardEl) {
            const countStr = !this.state.counterVisible ? '???' : this.formatNumber(this.state.counter);
            cardEl.textContent = countStr;

            if (this.state.firstClickDone || this.state.counter < this.MAX_COUNTER) {
                cardEl.classList.remove('hidden');
                if (parrainageVal) parrainageVal.style.display = 'none';
                if (parrainageBreakdown) parrainageBreakdown.style.display = 'none';
                if (parrainageFooter) parrainageFooter.textContent = 'clics restants';
                if (parrainageTitle) parrainageTitle.innerHTML = 'Décliqueur <span class="coopt-sub">(système)</span>';
            } else {
                cardEl.classList.add('hidden');
                if (parrainageVal) parrainageVal.style.display = '';
                if (parrainageBreakdown) parrainageBreakdown.style.display = '';
                if (parrainageFooter) parrainageFooter.textContent = 'dont 600,00 € déjà alloué';
                if (parrainageTitle) parrainageTitle.innerHTML = 'Parrainage <span class="coopt-sub">(5 coopt.)</span>';
            }
        }
    }

    updateMalusDisplay() {
        const el = document.getElementById('malus-display');
        if (el) {
            const val = -(this.state.totalMalus * 0.5).toFixed(1).replace('.', ',');
            el.textContent = val;
            el.style.color = '#ef4444';
        }
    }

    applyMalus(type) {
        this.state.totalMalus++;
        document.body.classList.add('malus-flash');
        setTimeout(() => document.body.classList.remove('malus-flash'), 500);

        const ctx = {
            state: this.state,
            maxCounter: this.MAX_COUNTER,
            step: this.CLICK_STEP,
            eventBus: this.eventBus
        };

        if (type !== undefined) {
            this.malusRegistry.applyByIndex(type, ctx);
        } else {
            this.malusRegistry.applyRandom(ctx);
        }

        this.eventBus.emit(GameEvents.MALUS_APPLIED, { totalMalus: this.state.totalMalus });
        this.eventBus.emit(GameEvents.COUNTER_UPDATE, this.state);
    }

    doClick(e) {
        if (this.state.keyboardModalOpen || this.state.counter <= 0) return;

        const now = Date.now();
        if (now - this.state.lastClickTime < 130) return;
        if (this.state.slowdownActive && now - this.state.lastClickTime < 750) return;

        if (!this.state.firstClickDone) {
            this.onFirstClick();
        }

        this.state.lastClickTime = now;
        this.state.recentClickTimes.push(now);
        this.state.recentClickTimes = this.state.recentClickTimes.filter(t => now - t < 5000);

        const storedStep = parseInt(localStorage.getItem('decodex_click_step'), 10);
        const baseStep = (!isNaN(storedStep) && storedStep > 0) ? storedStep : this.CLICK_STEP;
        const step = (e && e.shiftKey) ? 10000 : baseStep;
        if (this.state.clicksInverted) {
            this.state.counter = Math.min(this.MAX_COUNTER, this.state.counter + step);
        } else {
            this.state.counter = Math.max(0, this.state.counter - step);
        }

        this.state.totalClicks += step;
        this.eventBus.emit(GameEvents.COUNTER_UPDATE, this.state);

        this.state.phase = this.phaseManager.update(this.state.counter, (next, old) => {
            this.eventBus.emit(GameEvents.PHASE_CHANGE, { next, old });
        });

        this.checkDynamicAchievements();
        this.checkPatientEnding();
        this.checkSecondEndingTrigger();

        if (this.state.counter <= 0) {
            this.triggerEnding('classic');
        }
    }

    onFirstClick() {
        this.state.firstClickDone = true;
        this.state.gameStartedAt = Date.now();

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

        NotificationFactory.showToast('💥 Oh… tu as cassé un truc.');
        this.achievementManager.unlock('first_click');
        this.scheduleChallengePrompt();
        this.startSaveLoop();
        this.updateUiDisplays();
    }

    checkDynamicAchievements() {
        if (this.state.recentClickTimes.length >= 10 && !this.achievementManager.isUnlocked('speed_demon')) {
            const ten = this.state.recentClickTimes;
            if (ten[ten.length - 1] - ten[ten.length - 10] < 5000) {
                this.achievementManager.unlock('speed_demon');
            }
        }

        if ((this.state.counter / this.MAX_COUNTER) * 100 <= 50) {
            this.achievementManager.unlock('halfway');
        }

        if (this.state.totalClicks >= 10000) {
            this.achievementManager.unlock('ten_k');
        }

        if (this.state.autoClickerOn) {
            this.achievementManager.unlock('auto_clicker');
        }
    }

    checkPatientEnding() {
        if (this.state.counter > 10 || this.state.counter <= 0) {
            if (this.state.patientTimer) {
                clearTimeout(this.state.patientTimer);
                this.state.patientTimer = null;
            }
            const btn = document.getElementById('secret-btn');
            if (btn) btn.remove();
            this.state.secretBtnShown = false;
            return;
        }

        if (!this.state.secretBtnShown) {
            this.state.patientTimer = setTimeout(() => {
                this.state.secretBtnShown = true;
                const btn = document.createElement('button');
                btn.id = 'secret-btn';
                btn.className = 'secret-btn';
                btn.textContent = '🌟 Attendre encore…';
                btn.onclick = () => this.triggerEnding('patient');
                document.body.appendChild(btn);
                this.achievementManager.unlock('patient');
            }, 30000);
        }
    }

    checkSecondEndingTrigger() {
        // Apparaît uniquement dans les 10 derniers clics (entre 1 et 10 clics restants)
        if (this.state.counter <= 10 && this.state.counter > 0) {
            this.showPortalButton();
        } else {
            this.removePortalButton();
        }
    }

    showPortalButton() {
        if (document.getElementById('portal-btn')) return;

        const btn = document.createElement('button');
        btn.id = 'portal-btn';
        btn.className = 'portal-dimension-btn';
        btn.setAttribute('type', 'button');
        btn.innerHTML = `
            <div class="portal-spinner">🌀</div>
            <div class="portal-btn-content">
                <span class="portal-btn-title">PORTAIL SECRET ACTIVÉ !</span>
                <span class="portal-btn-sub">Cliquez pour débloquer la 2ème Fin secrète 🌌</span>
            </div>
        `;
        btn.onclick = (e) => {
            e.stopPropagation();
            this.achievementManager.unlock('second_ending');
            this.triggerEnding('second_ending');
        };
        document.body.appendChild(btn);
    }

    removePortalButton() {
        const btn = document.getElementById('portal-btn');
        if (btn) btn.remove();
    }

    scheduleChallengePrompt() {
        if (this.state.keyboardModalOpen) return;
        const delay = 22000 + Math.random() * 28000;
        this.state.keyboardNextIn = setTimeout(() => this.showChallengePrompt(), delay);
    }

    showChallengePrompt() {
        if (this.state.counter <= 0) return;
        this.state.keyboardModalOpen = true;

        const challenge = ChallengeFactory.createChallenge(this.state.phase);
        const modal = document.getElementById('keyboard-modal');
        const targetEl = document.getElementById('modal-target-text');
        const inputEl = document.getElementById('keyboard-input');
        const timerFill = document.getElementById('modal-timer-fill');
        const errorEl = document.getElementById('modal-error');

        if (!modal || !targetEl || !inputEl || !timerFill) return;

        targetEl.textContent = challenge.text;
        inputEl.value = '';
        if (errorEl) errorEl.classList.add('hidden');
        timerFill.style.width = '100%';
        modal.classList.remove('hidden');
        inputEl.focus();

        const duration = 20000;
        const start = Date.now();
        const timerInterval = setInterval(() => {
            const elapsed = Date.now() - start;
            const pct = Math.max(0, 100 - (elapsed / duration) * 100);
            timerFill.style.width = pct + '%';
            if (elapsed >= duration) {
                clearInterval(timerInterval);
                this.onChallengeFail(modal, errorEl);
            }
        }, 100);

        inputEl.onkeydown = (e) => {
            if (e.key === 'Enter') {
                if (inputEl.value.trim().toLowerCase() === challenge.text.toLowerCase()) {
                    clearInterval(timerInterval);
                    modal.classList.add('hidden');
                    this.state.keyboardModalOpen = false;
                    NotificationFactory.showToast('✅ Validation acceptée. Le système reprend.');
                    this.scheduleChallengePrompt();
                } else {
                    inputEl.classList.add('error');
                    setTimeout(() => inputEl.classList.remove('error'), 400);
                }
            }
        };
    }

    onChallengeFail(modal, errorEl) {
        if (errorEl) errorEl.classList.remove('hidden');
        setTimeout(() => {
            if (modal) modal.classList.add('hidden');
            this.state.keyboardModalOpen = false;
            this.applyMalus(0);
            this.scheduleChallengePrompt();
        }, 1500);
    }

    triggerEnding(type) {
        if (this.state.keyboardNextIn) clearTimeout(this.state.keyboardNextIn);
        if (this.state.autoClickInterval) clearInterval(this.state.autoClickInterval);
        if (this.state.saveTimer) clearInterval(this.state.saveTimer);
        if (this.state.patientTimer) clearTimeout(this.state.patientTimer);

        this.removePortalButton();
        const secretBtn = document.getElementById('secret-btn');
        if (secretBtn) secretBtn.remove();

        // Forcer le style d'interface détruite (phase-4)
        document.body.classList.remove('phase-0', 'phase-1', 'phase-2', 'phase-3');
        document.body.classList.add('phase-4');

        const elapsed = this.state.gameStartedAt ? Math.floor((Date.now() - this.state.gameStartedAt) / 1000) : 0;
        const composite = Math.round((elapsed * 0.4) + (this.state.totalClicks * 0.3) + (this.state.totalMalus * 100));

        const scoreEntry = {
            username:        this.getUserName(),
            time_seconds:    elapsed,
            total_clicks:    this.state.totalClicks,
            total_malus:     this.state.totalMalus,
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

        const strategy = EndingStrategyFactory.getStrategy(type);
        const config = strategy.getConfig();

        const screen = document.getElementById('ending-screen');
        const content = document.getElementById('ending-content');
        if (!screen || !content) return;

        const mins = Math.floor(elapsed / 60);
        const secs = elapsed % 60;

        content.innerHTML = `
            <div class="ending-badge-top">🏆 PARTIE TERMINÉE &bull; VICTOIRE</div>
            <div class="ending-emoji" style="font-size:72px;margin-bottom:14px;">${config.emoji}</div>
            <h1 class="ending-title">${config.title}</h1>
            <p class="ending-desc">${config.msg}</p>
            <div class="ending-stats">
                <div class="ending-stat"><div class="stat-n">${this.formatNumber(this.state.totalClicks)}</div><div class="stat-l">Clics</div></div>
                <div class="ending-stat"><div class="stat-n">${mins}m ${secs}s</div><div class="stat-l">Temps</div></div>
                <div class="ending-stat"><div class="stat-n">${this.state.totalMalus}</div><div class="stat-l">Malus</div></div>
                <div class="ending-stat"><div class="stat-n">${composite.toLocaleString('fr-FR')}</div><div class="stat-l">Score</div></div>
            </div>
            <div class="ending-actions-row">
                <button class="modal-btn btn-view-ruins" onclick="GameState.viewRuins()" title="Fermer l'overlay pour admirer le site complètement détruit">
                    👁️ Contempler l'interface détruite
                </button>
                <button class="modal-btn btn-restart-game" onclick="GameState.restartGame()" title="Réinitialiser le compteur à 999 999 et recommencer une nouvelle partie">
                    🔄 Recommencer la partie
                </button>
            </div>
        `;
        screen.classList.remove('hidden');
    }

    viewRuins() {
        const screen = document.getElementById('ending-screen');
        if (screen) screen.classList.add('hidden');
        NotificationFactory.showToast('👁️ Mode contemplation actif : admirez les ruines de l\'interface !', 3500);

        let floating = document.getElementById('floating-ending-controls');
        if (!floating) {
            floating = document.createElement('div');
            floating.id = 'floating-ending-controls';
            floating.className = 'floating-ending-controls';
            floating.innerHTML = `
                <button class="floating-btn floating-btn-reopen" onclick="GameState.reopenEnding()" title="Revoir l'écran de victoire">
                    🏆 Revoir l'écran de victoire
                </button>
                <button class="floating-btn floating-btn-restart" onclick="GameState.restartGame()" title="Réinitialiser et recommencer la partie">
                    🔄 Recommencer la partie
                </button>
            `;
            document.body.appendChild(floating);
        }
        floating.style.display = 'flex';
    }

    reopenEnding() {
        const screen = document.getElementById('ending-screen');
        if (screen) screen.classList.remove('hidden');
    }

    restartGame() {
        try {
            const saved = StorageManager.load() || {};
            const resetData = {
                counter:      this.MAX_COUNTER,
                totalClicks:  0,
                totalMalus:   0,
                achievements: saved.achievements || {}
            };
            StorageManager.save(resetData);
            localStorage.removeItem('decodex_remaining_clicks');
            sessionStorage.removeItem('decodex_ending_shown');
        } catch (e) {
            console.error('Erreur lors du restart:', e);
        }
        window.location.reload();
    }

    startSaveLoop() {
        if (this.state.saveTimer) return;
        this.state.saveTimer = setInterval(() => {
            StorageManager.save({
                counter:      this.state.counter,
                totalClicks:  this.state.totalClicks,
                totalMalus:   this.state.totalMalus,
                achievements: this.achievementManager.serialize()
            });
        }, this.SAVE_INTERVAL);
    }

    loadProgress() {
        const data = StorageManager.load();
        if (data && typeof data.counter === 'number') {
            this.state.counter     = data.counter;
            this.state.totalClicks = data.totalClicks || 0;
            this.state.totalMalus  = data.totalMalus || 0;
            this.achievementManager.init(data.achievements || {});
        }

        this.updateUiDisplays();
        this.updateMalusDisplay();

        if (this.state.counter < this.MAX_COUNTER) {
            this.state.firstClickDone = true;
            this.state.phase = this.phaseManager.calculatePhase(this.state.counter);
            this.phaseManager.applyDomClasses(this.state.phase);
            this.scheduleChallengePrompt();
            this.startSaveLoop();
        }

        this.checkSecondEndingTrigger();
        this.checkPatientEnding();

        if (this.state.counter <= 0) {
            this.triggerEnding('classic');
        }
    }

    initKonami() {
        const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
        let seq = [];
        document.addEventListener('keydown', (e) => {
            seq.push(e.key);
            if (seq.length > KONAMI.length) seq.shift();
            if (seq.join(',') === KONAMI.join(',')) {
                this.achievementManager.unlock('konami');
                NotificationFactory.showToast('🎮 Code Konami ! Auto-clicker turbo pendant 10 secondes !');
                document.body.classList.add('autoclick-active');
                let ticks = 0;
                const interval = setInterval(() => {
                    if (ticks >= 10) {
                        clearInterval(interval);
                        document.body.classList.remove('autoclick-active');
                        return;
                    }
                    this.doClick();
                    ticks++;
                }, 1000);
            }
        });
    }

    initAutoClicker() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'F2') {
                if (this.state.autoClickerOn) {
                    clearInterval(this.state.autoClickInterval);
                    this.state.autoClickerOn = false;
                    document.body.classList.remove('autoclick-active');
                    NotificationFactory.showToast('🤖 Auto-clicker désactivé');
                } else {
                    this.state.autoClickerOn = true;
                    document.body.classList.add('autoclick-active');
                    NotificationFactory.showToast('🤖 Auto-clicker activé (F2 pour désactiver)');
                    this.achievementManager.unlock('auto_clicker');
                    this.state.autoClickInterval = setInterval(() => {
                        if (!this.state.keyboardModalOpen) this.doClick();
                    }, this.AUTO_SPEED);
                }
            }
        });
    }

    initInputHandlers() {
        let isPointerPressed = false;
        let isKeyPressed = false;

        window.addEventListener('pointerdown', (e) => {
            if (e.target.closest('#keyboard-modal') ||
                e.target.closest('#leaderboard-modal') ||
                e.target.closest('#absence-overlay') ||
                e.target.closest('#ending-screen') ||
                e.target.closest('#portal-btn') ||
                e.target.closest('#secret-btn') ||
                e.target.closest('#floating-ending-controls') ||
                e.target.closest('.ranking-widget') ||
                e.target.closest('#btn-leaderboard-nav') ||
                e.target.closest('#logout-btn')) {
                return;
            }
            if (isPointerPressed) return;
            isPointerPressed = true;
            this.doClick(e);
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
                if (this.state.spacebarDisabled) return;
                if (e.repeat || isKeyPressed) return;
                isKeyPressed = true;
                this.doClick(e);
            }
        }, true);

        window.addEventListener('keyup', (e) => {
            if (e.code === 'Space' || e.key === ' ' || e.keyCode === 32) {
                isKeyPressed = false;
            }
        }, true);
    }

    getClickStep() {
        const storedStep = parseInt(localStorage.getItem('decodex_click_step'), 10);
        return (!isNaN(storedStep) && storedStep > 0) ? storedStep : this.CLICK_STEP;
    }

    setClickStep(newStep) {
        const step = parseInt(newStep, 10);
        if (!isNaN(step) && step > 0) {
            this.CLICK_STEP = step;
            localStorage.setItem('decodex_click_step', step.toString());
            NotificationFactory.showToast(`⚡ Valeur du clic : ${step.toLocaleString('fr-FR')} par clic`);
            return true;
        }
        return false;
    }

    syncUserInfo() {
        try {
            const raw = sessionStorage.getItem('decodex_user');
            const leaderboardBtn = document.getElementById('btn-leaderboard-nav');

            if (raw) {
                const u = JSON.parse(raw);
                const nameEl = document.getElementById('user-name');
                const roleEl = document.getElementById('user-role');
                const avatarEl = document.getElementById('user-avatar');
                const adminLink = document.getElementById('nav-admin-link');
                const adminBtn = document.getElementById('admin-header-btn');

                const displayName = u.displayName || u.name || (u.email ? u.email.split('@')[0] : 'Najat Ahriche');
                if (nameEl) nameEl.textContent = displayName;
                if (avatarEl) avatarEl.textContent = displayName.charAt(0).toUpperCase();

                if (u.role === 'admin') {
                    if (roleEl) {
                        roleEl.textContent = 'Administrateur 🛡️';
                        roleEl.classList.add('badge-admin');
                    }
                    if (adminLink) adminLink.style.display = 'flex';
                    if (adminBtn) adminBtn.style.display = 'inline-flex';
                    if (leaderboardBtn) leaderboardBtn.style.display = 'inline-flex';
                } else {
                    if (roleEl) {
                        roleEl.textContent = 'Étudiant';
                        roleEl.classList.remove('badge-admin');
                    }
                    if (adminLink) adminLink.style.display = 'none';
                    if (adminBtn) adminBtn.style.display = 'none';
                    if (leaderboardBtn) leaderboardBtn.style.display = 'none';
                }
            } else {
                const nameEl = document.getElementById('user-name');
                const roleEl = document.getElementById('user-role');
                if (nameEl) nameEl.textContent = 'Najat Ahriche';
                if (roleEl) roleEl.textContent = 'Étudiant';
                if (leaderboardBtn) leaderboardBtn.style.display = 'none';
            }
        } catch (e) {}
    }

    init() {
        this.loadProgress();
        this.syncUserInfo();
        this.initInputHandlers();
        this.initKonami();
        this.initAutoClicker();
    }
}

const engineInstance = new GameEngine();

const GameState = {
    init:         () => engineInstance.init(),
    doClick:      (e) => engineInstance.doClick(e),
    getUserName:  () => engineInstance.getUserName(),
    getClickStep: () => engineInstance.getClickStep(),
    setClickStep: (s) => engineInstance.setClickStep(s),
    syncUserInfo: () => engineInstance.syncUserInfo(),
    viewRuins:    () => engineInstance.viewRuins(),
    reopenEnding: () => engineInstance.reopenEnding(),
    restartGame:  () => engineInstance.restartGame(),
    triggerEnding:(t) => engineInstance.triggerEnding(t),
    state:        engineInstance.state,
    eventBus:     engineInstance.eventBus,
    engine:       engineInstance
};

window.GameState = GameState;

document.addEventListener('DOMContentLoaded', () => GameState.init());
