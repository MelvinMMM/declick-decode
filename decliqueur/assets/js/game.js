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
    static hasReportedSaveError = false;

    static getStorageKey() {
        try {
            const raw = sessionStorage.getItem('decodex_user') || localStorage.getItem('decodex_user');
            if (raw) {
                const user = JSON.parse(raw);
                if (user && user.email) {
                    return `${this.STORAGE_KEY}:${encodeURIComponent(user.email.toLowerCase())}`;
                }
            }
            if (window.UserManager && typeof window.UserManager.getCurrentUser === 'function') {
                const u = window.UserManager.getCurrentUser();
                if (u && u.email) {
                    return `${this.STORAGE_KEY}:${encodeURIComponent(u.email.toLowerCase())}`;
                }
            }
        } catch (error) {
            console.error('Profil local illisible:', error);
        }
        return this.STORAGE_KEY;
    }

    static load() {
        try {
            // 1. Clé spécifique à l'utilisateur connecté
            const userKey = this.getStorageKey();
            const rawUser = localStorage.getItem(userKey);
            let userParsed = null;
            if (rawUser) {
                try {
                    userParsed = JSON.parse(rawUser);
                } catch (e) {}
            }

            // 2. Clé globale decodex_game_progress (mise à jour par le panneau admin)
            const rawGlobal = localStorage.getItem(this.STORAGE_KEY);
            let globalParsed = null;
            if (rawGlobal) {
                try {
                    globalParsed = JSON.parse(rawGlobal);
                } catch (e) {}
            }

            // 3. Clé legacy decodex_remaining_clicks
            const rawLegacy = localStorage.getItem('decodex_remaining_clicks');

            // Priorité : Si admin a fixé une valeur globale via les contrôles debug
            if (userParsed && typeof userParsed.counter === 'number') {
                if (globalParsed && typeof globalParsed.counter === 'number') {
                    const globalTime = Number(globalParsed.updatedAt) || 0;
                    const userTime = Number(userParsed.updatedAt) || 0;
                    if (globalParsed._adminDebugSet || globalTime >= userTime || globalParsed.counter !== userParsed.counter) {
                        userParsed.counter = globalParsed.counter;
                        userParsed.totalMalus = (typeof globalParsed.totalMalus === 'number' && !isNaN(globalParsed.totalMalus))
                            ? Math.max(0, globalParsed.totalMalus)
                            : (userParsed.totalMalus || 0);
                        if (globalParsed.firstClickDone !== undefined) userParsed.firstClickDone = globalParsed.firstClickDone;
                    }
                }
                return userParsed;
            }

            if (globalParsed && typeof globalParsed.counter === 'number') {
                return globalParsed;
            }

            if (rawLegacy && !isNaN(parseInt(rawLegacy, 10))) {
                return {
                    counter: parseInt(rawLegacy, 10),
                    totalClicks: 0,
                    totalMalus: 0,
                    achievements: {}
                };
            }
        } catch (error) {
            console.error('Échec du chargement local de la progression:', error);
        }
        return null;
    }

    static save(payload) {
        try {
            payload.updatedAt = Date.now();
            if (payload.gameStartedAt === undefined && window.GameState && window.GameState.state) {
                payload.gameStartedAt = window.GameState.state.gameStartedAt || null;
            }
            // Sauvegarder sous la clé utilisateur spécifique
            const userKey = this.getStorageKey();
            localStorage.setItem(userKey, JSON.stringify(payload));
            if (payload && typeof payload.counter === 'number') {
                const uRemainingKey = userKey.replace(this.STORAGE_KEY, 'decodex_remaining_clicks');
                localStorage.setItem(uRemainingKey, payload.counter.toString());
            }

            // Sauvegarder également sous la clé globale
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(payload));
            // Sauvegarder la valeur brute directe
            if (payload && typeof payload.counter === 'number') {
                localStorage.setItem('decodex_remaining_clicks', payload.counter.toString());
            }

            // Sauvegarder également l'état visuel des glitchs
            if (typeof window !== 'undefined') {
                if (window.GlitchDirector && typeof window.GlitchDirector.saveGlitchState === 'function') {
                    window.GlitchDirector.saveGlitchState();
                } else if (window.GlitchController && window.GlitchController.director && typeof window.GlitchController.director.saveGlitchState === 'function') {
                    window.GlitchController.director.saveGlitchState();
                }
            }
        } catch (error) {
            console.error('Échec de sauvegarde locale de la progression:', error);
            NotificationFactory.showToast('La progression n’a pas pu être sauvegardée sur cet appareil.');
        }

        window.DecodexApi.request('save_progress.php', {
            method: 'POST',
            body: payload
        }).then(() => {
            this.hasReportedSaveError = false;
        }).catch((error) => {
            console.error('Échec de sauvegarde de la progression:', error);
            if (!this.hasReportedSaveError) {
                NotificationFactory.showToast('Progression conservée sur cet appareil, mais non synchronisée avec la base.');
                this.hasReportedSaveError = true;
            }
        });
    }
}

class ChallengeFactory {
    static PROMPTS = [
        // =========================================================================
        // Pôle 1 : Vie scolaire & Assiduité étudiante (Phases 0 & 1)
        // =========================================================================
        { text: 'présent', phases: [0, 1] },
        { text: 'justifié', phases: [0, 1] },
        { text: 'assiduité', phases: [0, 1] },
        { text: 'validé', phases: [0, 1] },
        { text: 'émargement', phases: [0, 1] },
        { text: 'carte étudiante', phases: [0, 1] },
        { text: 'attestation d\'assiduité', phases: [0, 1] },
        { text: 'justification acceptée', phases: [0, 1] },
        { text: 'certificat médical reçu', phases: [0, 1] },
        { text: 'retard justifié transports', phases: [0, 1] },
        { text: 'présence confirmée à l\'appel', phases: [0, 1] },
        { text: 'délégué de classe informé', phases: [0, 1] },
        { text: 'bulletin de notes visé', phases: [0, 1] },
        { text: 'reprise des cours autorisée', phases: [0, 1] },
        { text: 'absence anticipée déclarée', phases: [0, 1] },
        { text: 'mise à jour du dossier', phases: [0, 1] },
        { text: 'convention de stage en règle', phases: [0, 1] },
        { text: 'secrétariat ouvert', phases: [0, 1] },
        { text: 'dispense accordée', phases: [0, 1] },
        { text: 'relevé d\'heures conforme', phases: [0, 1] },
        { text: 'feuille d\'appel signée', phases: [0, 1] },
        { text: 'consultation du planning', phases: [0, 1] },
        { text: 'reprise d\'études validée', phases: [0, 1] },
        { text: 'émargement numérique effectué', phases: [0, 1] },
        { text: 'formulaire d\'absence renseigné', phases: [0, 1] },
        { text: 'justificatif déposé au secrétariat', phases: [0, 1] },
        { text: 'badgeage étudiant confirmé', phases: [0, 1] },
        { text: 'certificat d\'inscription en règle', phases: [0, 1] },

        // =========================================================================
        // Pôle 2 : Bureaucratie académique & Contrôles inopinés (Phase 2)
        // =========================================================================
        { text: 'contrôle inopiné', phases: [2] },
        { text: 'absence validée par la scolarité', phases: [2] },
        { text: 'je confirme ma présence', phases: [2] },
        { text: 'formulaire cerfa 14039', phases: [2] },
        { text: 'demande de régularisation urgente', phases: [2] },
        { text: 'avertissement disciplinaire évité', phases: [2] },
        { text: 'signature numérique certifiée', phases: [2] },
        { text: 'authentification double facteur', phases: [2] },
        { text: 'purge du cache intranet', phases: [2] },
        { text: 'réparation des permissions', phases: [2] },
        { text: 'signalement d\'anomalie réseau', phases: [2] },
        { text: 'passage en commission pédagogique', phases: [2] },
        { text: 'attestation sur l\'honneur signée', phases: [2] },
        { text: 'tampon officiel de l\'établissement', phases: [2] },
        { text: 'reconnexion au serveur de cours', phases: [2] },
        { text: 'vérification de l\'empreinte de session', phases: [2] },
        { text: 'sauvegarde du livret scolaire', phases: [2] },
        { text: 'accès intranet temporaire', phases: [2] },
        { text: 'dossier administratif complet', phases: [2] },
        { text: 'validation des crédits ects', phases: [2] },
        { text: 'rapport d\'incident consigné', phases: [2] },
        { text: 'examen du dossier en cours', phases: [2] },
        { text: 'contrôle d\'assiduité renforcé', phases: [2] },
        { text: 'convocation reçue par e-mail', phases: [2] },
        { text: 'demande d\'explication écrite', phases: [2] },
        { text: 'quota d\'absences réajusté', phases: [2] },
        { text: 'pointage biométrique synchronisé', phases: [2] },

        // =========================================================================
        // Pôle 3 : Corruption avancée, Pression système & Sécurité (Phase 3)
        // =========================================================================
        { text: 'je m\'engage à respecter le règlement intérieur', phases: [3] },
        { text: 'annulation immédiate du malus', phases: [3] },
        { text: 'tentative d\'accès non autorisée bloquée', phases: [3] },
        { text: 'mise en demeure administrative', phases: [3] },
        { text: 'alerte de surveillance assiduité', phases: [3] },
        { text: 'requête d\'urgence auprès du rectorat', phases: [3] },
        { text: 'réinitialisation du jeton de sécurité', phases: [3] },
        { text: 'antivirus decodex en cours d\'analyse', phases: [3] },
        { text: 'quarantaine levée par l\'administrateur', phases: [3] },
        { text: 'radiation suspendue temporairement', phases: [3] },
        { text: 'conseil de discipline extraordinaire', phases: [3] },
        { text: 'recherche d\'anomalie dans la base', phases: [3] },
        { text: 'restauration d\'urgence des registres', phases: [3] },
        { text: 'interception par le pare-feu scolaire', phases: [3] },
        { text: 'purge des alertes d\'inconduite', phases: [3] },
        { text: 'audit de conformité rncp en cours', phases: [3] },
        { text: 'certificat d\'intégrité numérique', phases: [3] },
        { text: 'blocage d\'adresses ip suspectes', phases: [3] },
        { text: 'tentative de falsification interceptée', phases: [3] },
        { text: 'suspension des droits d\'accès différée', phases: [3] },
        { text: 'alerte intégrité de base de données', phases: [3] },
        { text: 'dossier transmis au recteur', phases: [3] },
        { text: 'injonction de régularisation sous 24h', phases: [3] },
        { text: 'signalement auprès de l\'opco', phases: [3] },
        { text: 'violation répétée du règlement', phases: [3] },
        { text: 'gel conservatoire de la bourse', phases: [3] },

        // =========================================================================
        // Pôle 4 : Chaos final & Climax satirique (Phase 4 & Endgame)
        // =========================================================================
        { text: 'alerte intrusion critique niveau 4', phases: [4] },
        { text: 'le système reprend le contrôle', phases: [4] },
        { text: 'je jure ne pas pirater l\'intranet', phases: [4] },
        { text: 'panique générale en salle des serveurs', phases: [4] },
        { text: 'tentative d\'injection sql neutralisée', phases: [4] },
        { text: 'corruption totale de la base pédagogique', phases: [4] },
        { text: 'redémarrage d\'urgence du noyau decodex', phases: [4] },
        { text: 'protocole de confinement absolu', phases: [4] },
        { text: 'je confirme mon intégrité académique', phases: [4] },
        { text: 'secours système demandé en salle 4', phases: [4] },
        { text: 'arrêt immédiat de la désynchronisation', phases: [4] },
        { text: 'dernière sommation avant rupture totale', phases: [4] },
        { text: 'dossier transféré à la haute direction', phases: [4] },
        { text: 'sauvegarde de secours corrompue', phases: [4] },
        { text: 'effondrement imminent de l\'annuaire', phases: [4] },
        { text: 'tentative d\'exfiltration de notes stoppée', phases: [4] },
        { text: 'autorisation d\'urgence exceptionnelle', phases: [4] },
        { text: 'recalibrage du portail decodex', phases: [4] },
        { text: 'évacuation immédiate de la session', phases: [4] },
        { text: 'défaillance critique du serveur maître', phases: [4] },
        { text: 'alerte rouge sur tout l\'intranet', phases: [4] },
        { text: 'verrouillage physique de la scolarité', phases: [4] }
    ];

    static createChallenge(currentPhase) {
        const p = (typeof currentPhase === 'number') ? currentPhase : 0;
        const eligible = this.PROMPTS.filter(item => item.phases.includes(p));
        const list = eligible.length > 0 ? eligible : this.PROMPTS;
        return list[Math.floor(Math.random() * list.length)];
    }

    static normalizeText(str) {
        if (!str) return '';
        return str
            .trim()
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '') // Supprime accents (é -> e, etc.)
            .replace(/['’`\-]/g, ' ')        // Remplace apostrophes et tirets par un espace
            .replace(/\s+/g, ' ');           // Normalise les espaces multiples
    }

    static matches(input, target) {
        if (!input || !target) return false;
        return this.normalizeText(input) === this.normalizeText(target);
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
        // Melvin : Le nombre de clics reste visible et n'est JAMAIS caché
        ctx.state.counterVisible = true;
        NotificationFactory.showToast('🛡️ Intégrité préservée : le nombre de clics reste visible !');
        ctx.eventBus.emit(GameEvents.COUNTER_UPDATE, ctx.state);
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
            title: 'FIN ALTERNATIVE : LA VOIE DU NON-AGIR (MODE ZEN)',
            emoji: '🧘',
            msg: 'Tu as contemplé le temps suspendu à moins de 10 clics de l\'effondrement. Au lieu de détruire le système, tu as choisi le calme, la patience et la transcendance.'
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
        // RÈGLE SOUVERAINE MELVIN :
        // 1er clic (999 998) : 1er bug inaugural
        // Clics 2 à 1000 : ZÉRO bug (calme absolu jusqu'à 998 998 clics restants)
        // Clic 1001 (<= 998 998) : reprise des glitches par paliers courts
        // Fin (< 1000 clics restants) : chaos final recouvrant l'interface
        if (counter > 998998) return 0; // Période de calme post-1er clic
        if (counter > 600000) return 1; // Paliers courts initiaux
        if (counter > 200000) return 2; // Paliers intermédiaires
        if (counter > 1000)   return 3; // Paliers avancés
        return 4;                       // Phase 4: Chaos final (-1000 clics restants)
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
        if (typeof window !== 'undefined' && window.GameState && window.GameState.state) {
            const cnt = window.GameState.state.counter;
            if (typeof cnt === 'number' && cnt <= 1000 && cnt > 0) {
                document.body.classList.add('endgame-chaos');
            } else {
                document.body.classList.remove('endgame-chaos');
            }
        }
    }
}

class AchievementManager {
    static DEFINITIONS = {
        first_click:      { icon: '🖱️',  title: 'Premier clic' },
        speed_demon:      { icon: '⚡',   title: '10 clics en 5 secondes' },
        halfway:          { icon: '🔥',   title: 'Mi-chemin' },
        konami:           { icon: '🎮',   title: 'Code Konami' },
        patient:          { icon: '🧘',   title: 'Zen' },
        auto_clicker:     { icon: '🤖',   title: 'Robot' },
        malus_collector:  { icon: '💀',   title: 'Collectionneur de malus' },
        ten_k:            { icon: '🏆',   title: '10 000 clics' },
        system_destroyed: { icon: '💥',   title: 'Destruction du Système', desc: 'Annihiler entièrement l\'intranet .decodex (Fin Classique)' },
        satan_666:        { icon: '⛧',   title: 'Le Nombre de la Bête', desc: 'Assister à l\'ouverture des enfers et au rire de Satan au palier 666 666' }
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
        this.CLICK_COOLDOWN = 40; // Melvin: Réactivité maximale à 40 ms (jusqu'à 25 clics/seconde)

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
            failleActive:              false,
            failleTimer:               null,
            failleTimeRemaining:       0,
            clicksSinceLastFaille:     0,
            nextFailleThreshold:       3000 + Math.floor(Math.random() * 2500),
            derogationModalOpen:       false,
            clicksSinceLastDerogation: 0,
            nextDerogationThreshold:   4500 + Math.floor(Math.random() * 3000),
            derogationPoints:          0,
            clicksTowardsPoint:        0,
            skillCooldowns:            { clicks: 0, rift: 0, clean: 0 },
            SKILL_COOLDOWNS_MAX:       { clicks: 400, rift: 500, clean: 300 },
            halfwayPhenomenonTriggered: false,
            satanEventTriggered:        false,
            catastrophicModalOpen:     false,
            catastrophicConfirmed:     false,
            minigameActive:            false,
            completed100kEvents:       [],
        };

        // RÈGLE SOUVERAINE MELVIN : Coûts en points de la boutique clandestine "Mes documents"
        this.DEROGATION_COSTS = {
            clicks: 10,  // "Signer la dérogation de présence" : 10 points
            rift:   50,  // "Ouvrir une faille temporaire" : 50 points
            clean:  100  // "Purger les logs" : 100 points
        };

        this.setupEventListeners();
    }

    setupEventListeners() {
        this.eventBus.on(GameEvents.COUNTER_UPDATE, () => this.updateUiDisplays());
        this.eventBus.on(GameEvents.PHASE_CHANGE, ({ next }) => {
            if (window.GlitchAudio && typeof window.GlitchAudio.playPhaseShiftSound === 'function') {
                window.GlitchAudio.playPhaseShiftSound(next);
            }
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
            const raw = sessionStorage.getItem('decodex_user') || localStorage.getItem('decodex_user');
            if (raw) {
                const u = JSON.parse(raw);
                if (u && (u.displayName || u.name || u.email)) {
                    return u.displayName || u.name || u.email.split('@')[0];
                }
            }
        } catch (e) {}
        if (typeof window !== 'undefined' && window.UserManager && typeof window.UserManager.getCurrentUser === 'function') {
            try {
                const u = window.UserManager.getCurrentUser();
                if (u && (u.displayName || u.name || u.email)) {
                    return u.displayName || u.name || u.email.split('@')[0];
                }
            } catch (e) {}
        }
        if (typeof document !== 'undefined') {
            const nameEl = document.getElementById('user-name');
            if (nameEl && nameEl.textContent.trim()) {
                return nameEl.textContent.trim();
            }
        }
        return 'Melvin';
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
        const parrainageIcon = document.getElementById('parrainage-icon');

        if (cardEl) {
            // Melvin : Le nombre de clics reste visible et n'est JAMAIS masqué ni caché
            this.state.counterVisible = true;
            const countStr = this.formatNumber(this.state.counter);
            cardEl.textContent = countStr;

            const isPlaying = this.state.firstClickDone || (this.state.counter < this.MAX_COUNTER);

            if (isPlaying) {
                // Dès qu'on clique : on remplace l'argent par le nombre de clics restants (initialisé une seule fois pour éviter le reflow DOM)
                if (!this.state._uiInitializedPlaying) {
                    this.state._uiInitializedPlaying = true;
                    cardEl.classList.remove('hidden');
                    cardEl.style.setProperty('display', 'inline-block', 'important');
                    cardEl.style.setProperty('visibility', 'visible', 'important');
                    cardEl.style.setProperty('opacity', '1', 'important');
                    cardEl.style.setProperty('position', 'relative', 'important');
                    cardEl.style.setProperty('z-index', '1002', 'important');

                    if (parrainageVal) {
                        parrainageVal.classList.add('hidden');
                        parrainageVal.style.setProperty('display', 'none', 'important');
                    }
                    if (parrainageBreakdown) {
                        parrainageBreakdown.classList.add('hidden');
                        parrainageBreakdown.style.setProperty('display', 'none', 'important');
                    }
                    if (parrainageFooter) parrainageFooter.textContent = 'clics restants';
                    if (parrainageTitle) parrainageTitle.innerHTML = 'Décliqueur <span class="coopt-sub">(système)</span>';
                    if (parrainageIcon) parrainageIcon.textContent = '🖱️';

                    const cardParrainage = document.getElementById('card-parrainage');
                    if (cardParrainage) {
                        cardParrainage.classList.add('card-permanently-bugged');
                        cardParrainage.style.setProperty('position', 'relative', 'important');
                        cardParrainage.style.setProperty('z-index', '1000', 'important');
                        cardParrainage.style.setProperty('overflow', 'visible', 'important');
                    }

                    const incidentBanner = document.getElementById('system-incident-banner');
                    if (incidentBanner) incidentBanner.classList.remove('hidden');
                }

                // RÈGLE SOUVERAINE MELVIN : Chaos final à l'approche de la fin (-1000 clics restants)
                if (this.state.counter <= 1000 && this.state.counter > 0 && !document.body.classList.contains('ending-active')) {
                    if (!document.body.classList.contains('endgame-chaos')) {
                        document.body.classList.add('endgame-chaos');
                    }
                } else {
                    if (document.body.classList.contains('endgame-chaos')) {
                        document.body.classList.remove('endgame-chaos');
                    }
                }
            } else {
                this.state._uiInitializedPlaying = false;
                // Avant le tout premier clic : l'argent (1 000,00 €)
                cardEl.classList.add('hidden');
                cardEl.style.setProperty('display', 'none', 'important');
                if (parrainageVal) {
                    parrainageVal.classList.remove('hidden');
                    parrainageVal.style.display = 'inline-block';
                    parrainageVal.textContent = '1 000,00 €';
                    parrainageVal.style.color = '';
                }
                if (parrainageBreakdown) {
                    parrainageBreakdown.classList.remove('hidden');
                    parrainageBreakdown.style.display = 'flex';
                }
                if (parrainageFooter) parrainageFooter.textContent = 'dont 600,00 € déjà alloué';
                if (parrainageTitle) parrainageTitle.innerHTML = 'Parrainage <span class="coopt-sub">(5 coopt.)</span>';
                if (parrainageIcon) parrainageIcon.textContent = '€';
            }
        }
    }

    updateMalusDisplay() {
        const el = document.getElementById('malus-display');
        if (el) {
            const malusCount = (typeof this.state.totalMalus === 'number' && !isNaN(this.state.totalMalus)) ? Math.max(0, this.state.totalMalus) : 0;
            const val = malusCount === 0 ? '0,0' : `-${(malusCount * 0.5).toFixed(1).replace('.', ',')}`;
            el.textContent = val;
            el.style.color = malusCount > 0 ? '#ef4444' : '#1e293b';
        }
    }

    applyMalus(type) {
        this.state.totalMalus++;
        if (window.GlitchAudio && typeof window.GlitchAudio.playMalusSound === 'function') {
            window.GlitchAudio.playMalusSound();
        }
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
        if (this.state.keyboardModalOpen || this.state.counter <= 0 || this.state.minigameActive) return;

        const now = Date.now();
        if (now - this.state.lastClickTime < (this.CLICK_COOLDOWN || 40)) return;
        if (this.state.slowdownActive && now - this.state.lastClickTime < 750) return;

        if (window.GlitchAudio && typeof window.GlitchAudio.playClick === 'function') {
            window.GlitchAudio.playClick();
        }

        if (!this.state.firstClickDone) {
            this.onFirstClick();
        }

        this.state.lastClickTime = now;
        this.state.recentClickTimes.push(now);
        this.state.recentClickTimes = this.state.recentClickTimes.filter(t => now - t < 5000);

        const isAdmin = this.isCurrentUserAdmin();
        let step = 1;

        if (isAdmin) {
            const storedStep = parseInt(localStorage.getItem('decodex_click_step'), 10);
            const baseStep = (!isNaN(storedStep) && storedStep > 0) ? storedStep : this.CLICK_STEP;
            step = (e && e.shiftKey) ? Math.max(10000, baseStep) : baseStep;
        } else {
            // RÈGLE SOUVERAINE MELVIN :
            // Les modifications de pas en mode admin ne s'appliquent qu'à l'admin.
            // Les étudiants ont toujours strictement 1 clic = 1 clic (sauf découverte easter egg Shift+Clic).
            step = (e && e.shiftKey) ? 10000 : 1;
        }

        // RÈGLE MELVIN : Multiplicateur x5 pendant les Failles Temporaires !
        if (this.state.failleActive) {
            step = step * 5;
        }

        // Mémorisation du compteur avant le clic pour le contrôle strict des paliers
        const prevCounter = this.state.counter;

        if (this.state.clicksInverted) {
            this.state.counter = Math.min(this.MAX_COUNTER, this.state.counter + step);
        } else {
            // RÈGLE SOUVERAINE MELVIN : À 1 clic de la fin, un énorme message d'erreur catastrophique
            // apparaît pour demander au joueur une dernière fois s'il est sûr de vouloir détruire le système.
            const targetCounter = this.state.counter - step;
            if (targetCounter <= 0 && !this.state.catastrophicConfirmed) {
                this.state.counter = 1;
                this.updateUiDisplays();
                this.eventBus.emit(GameEvents.COUNTER_UPDATE, this.state);
                this.showCatastrophicModal();
                return;
            } else {
                this.state.counter = Math.max(0, targetCounter);
            }
        }

        this.state.totalClicks += step;

        // RÈGLE SOUVERAINE MELVIN : Chaque 100 clics, le joueur gagne 1 point
        this.state.clicksTowardsPoint = (this.state.clicksTowardsPoint || 0) + step;
        const earnedPoints = Math.floor(this.state.clicksTowardsPoint / 100);
        if (earnedPoints > 0) {
            this.state.derogationPoints = (this.state.derogationPoints || 0) + earnedPoints;
            this.state.clicksTowardsPoint = this.state.clicksTowardsPoint % 100;
            this.updateDerogationPointsUi();
        }

        // Décrémentation des recharges de compétences de la boutique clandestine
        if (this.state.skillCooldowns) {
            if (this.state.skillCooldowns.clicks > 0) this.state.skillCooldowns.clicks = Math.max(0, this.state.skillCooldowns.clicks - step);
            if (this.state.skillCooldowns.rift > 0) this.state.skillCooldowns.rift = Math.max(0, this.state.skillCooldowns.rift - step);
            if (this.state.skillCooldowns.clean > 0) this.state.skillCooldowns.clean = Math.max(0, this.state.skillCooldowns.clean - step);
        }

        this.eventBus.emit(GameEvents.CLICK, { counter: this.state.counter, step });
        this.eventBus.emit(GameEvents.COUNTER_UPDATE, this.state);

        this.state.phase = this.phaseManager.update(this.state.counter, (next, old) => {
            this.eventBus.emit(GameEvents.PHASE_CHANGE, { next, old });
        });

        this.checkDynamicAchievements();
        this.checkPatientEnding();
        this.checkChallengePromptTrigger();
        this.checkFailleTrigger();
        this.checkDerogationTrigger();
        this.checkSatanEventTrigger(prevCounter, this.state.counter);
        this.checkMidwayPhenomenonTrigger();
        this.check100kEventsTrigger(prevCounter, this.state.counter);

        if (this.state.counter <= 0) {
            this.triggerEnding('classic');
        }
    }

    triggerFirstClickGlitch() {
        // 1. Secousse d'écran stylée (450ms)
        document.body.classList.add('first-click-screen-shake');
        setTimeout(() => {
            document.body.classList.remove('first-click-screen-shake');
        }, 450);

        // 2. Glitch visuel sur la carte Parrainage (qui prend la classe permanente)
        const cardParrainage = document.getElementById('card-parrainage');
        const parrainageVal = document.getElementById('parrainage-value');

        if (cardParrainage) {
            cardParrainage.classList.add('card-glitch-burst', 'card-permanently-bugged');
            setTimeout(() => {
                cardParrainage.classList.remove('card-glitch-burst');
            }, 550);
        }

        // 3. Animation de transformation numérique de l'argent en compteur
        if (parrainageVal) {
            let ticks = 0;
            const glitchChars = '!@#$%^&*<>/?0123456789';
            const glitchInterval = setInterval(() => {
                ticks++;
                parrainageVal.textContent = Array.from({ length: 8 }, () => glitchChars[Math.floor(Math.random() * glitchChars.length)]).join('');
                parrainageVal.style.color = '#ef4444';
                if (ticks >= 6) {
                    clearInterval(glitchInterval);
                    this.updateUiDisplays();
                }
            }, 40);
        } else {
            this.updateUiDisplays();
        }
    }

    onFirstClick() {
        this.state.firstClickDone = true;
        this.state.gameStartedAt = Date.now();
        document.body.classList.add('game-started');

        // 0. Déflagration sonore inaugurale (Sub-bass drop + tearing statique)
        if (window.GlitchAudio && typeof window.GlitchAudio.playFirstClickBurst === 'function') {
            window.GlitchAudio.playFirstClickBurst();
            window.GlitchAudio.startBgm();
            window.GlitchAudio.duckBgm(0.06, 1200);
        }

        // 1. Déclencher le bug visuel inaugural
        this.triggerFirstClickGlitch();

        // 2. Transformer le profil utilisateur en session corrompue (SEULEMENT pour les étudiants !)
        const userProfile = document.querySelector('.user-profile');
        const userName = document.getElementById('user-name');
        const userRole = document.getElementById('user-role');
        const userAvatar = document.getElementById('user-avatar');
        const logoutBtn = document.getElementById('logout-btn');
        const isAdmin = this.isCurrentUserAdmin();

        if (userProfile && !isAdmin) userProfile.classList.add('user-profile-corrupted');
        if (userName && !isAdmin) userName.textContent = '[USER_SESSION_BREACH]';
        if (userRole && !isAdmin) userRole.textContent = 'ERR_0x9B1';
        if (userAvatar && !isAdmin) userAvatar.textContent = '💀';

        // Le bouton de déconnexion reste toujours VISIBLE et ACTIF avec préservation de progression
        if (logoutBtn) {
            this.setupLogoutButton(logoutBtn);
        }

        // 3. Afficher la bannière d'incident système permanente
        const incidentBanner = document.getElementById('system-incident-banner');
        if (incidentBanner) {
            incidentBanner.classList.remove('hidden');
        }

        // 4. Déclencher immédiatement les premières corruptions de texte permanentes
        if (window.GlitchController && window.GlitchController.director && window.GlitchController.director.firstClickCorrupt) {
            window.GlitchController.director.firstClickCorrupt();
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
            this.removeZenOverlay();
            this.state.secretBtnShown = false;
            return;
        }

        // RÈGLE SOUVERAINE MELVIN : Quand il reste moins de 10 clics et qu'on attend 10 secondes (mode zen),
        // un émoji énorme apparaît à l'écran en fondu d'ouverture avec des étoiles et poussières scintillantes.
        if (this.state.patientTimer) {
            clearTimeout(this.state.patientTimer);
            this.state.patientTimer = null;
        }

        if (!this.state.secretBtnShown) {
            this.state.patientTimer = setTimeout(() => {
                this.state.secretBtnShown = true;
                this.showZenOverlay();
            }, 10000);
        }
    }

    removeZenOverlay() {
        const overlay = document.getElementById('zen-mode-overlay');
        if (overlay) overlay.remove();
        const btn = document.getElementById('secret-btn');
        if (btn) btn.remove();
        this.state.secretBtnShown = false;
    }

    showZenOverlay() {
        if (typeof document === 'undefined') return;
        if (document.getElementById('zen-mode-overlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'zen-mode-overlay';
        overlay.className = 'zen-mode-overlay';

        // Particules de poussières scintillantes et étoiles
        let dustHtml = '';
        for (let i = 0; i < 24; i++) {
            const left = Math.round(Math.random() * 94 + 3);
            const top = Math.round(Math.random() * 94 + 3);
            const size = (Math.random() * 4 + 2).toFixed(1);
            const delay = (Math.random() * 3).toFixed(2);
            const dur = (Math.random() * 3 + 2.5).toFixed(2);
            dustHtml += `<span class="zen-dust-particle" style="left:${left}%; top:${top}%; width:${size}px; height:${size}px; animation-delay:${delay}s; animation-duration:${dur}s;"></span>`;
        }

        overlay.innerHTML = `
            <div class="zen-backdrop"></div>
            <div class="zen-dust-field">${dustHtml}</div>
            <div class="zen-content-box">
                <div class="zen-sparkles-halo">
                    <span class="zen-sparkle s1">✨</span>
                    <span class="zen-sparkle s2">⭐</span>
                    <span class="zen-sparkle s3">✨</span>
                    <span class="zen-sparkle s4">⭐</span>
                    <span class="zen-sparkle s5">✨</span>
                    <span class="zen-sparkle s6">⭐</span>
                </div>
                <div id="btn-zen-giant-emoji" class="zen-emoji-anchor" role="button" tabindex="0" title="Clique pour débloquer la Fin Zen">
                    <div class="zen-aura-pulse"></div>
                    <span class="zen-giant-emoji">🧘</span>
                </div>
                <h2 class="zen-heading">La Voie du Non-Agir</h2>
                <p class="zen-subtext">Tu as suspendu le temps à moins de 10 clics de l'abîme.<br>Respire... La paix est à portée de main.</p>
                <div class="zen-cta-pill">✨ Clique sur l'Éveil pour débloquer la Fin Zen ✨</div>
            </div>
        `;

        document.body.appendChild(overlay);

        // RÈGLE SOUVERAINE MELVIN : Clic sur l'émoji géant pour débloquer l'autre fin (Fin Zen)
        const trigger = overlay.querySelector('#btn-zen-giant-emoji') || overlay.querySelector('.zen-giant-emoji');
        const triggerZenEnding = (e) => {
            if (e) {
                e.preventDefault();
                e.stopPropagation();
            }
            this.removeZenOverlay();
            if (this.achievementManager) {
                this.achievementManager.unlock('patient');
            }
            this.triggerEnding('patient');
        };

        if (trigger) {
            trigger.addEventListener('click', triggerZenEnding);
            trigger.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerZenEnding(e);
                }
            });
        }
    }

    removePortalButton() {
        const btn = document.getElementById('portal-btn');
        if (btn) btn.remove();
    }

    scheduleChallengePrompt() {
        // RÈGLE MELVIN : Aucun challenge n'apparaît basé sur le temps écoulé
        this.state.clicksSinceLastChallenge = 0;
        this.state.nextChallengeThreshold = 50 + Math.floor(Math.random() * 40);
        if (this.state.keyboardNextIn) {
            clearTimeout(this.state.keyboardNextIn);
            this.state.keyboardNextIn = null;
        }
    }

    checkChallengePromptTrigger() {
        if (this.state.keyboardModalOpen) return;
        if (this.state.counter > 700000) return; // Aucun challenge au-dessus de 700 000 clics
        if (this.state.counter <= 0) return;

        if (typeof this.state.clicksSinceLastChallenge !== 'number') {
            this.state.clicksSinceLastChallenge = 0;
        }
        this.state.clicksSinceLastChallenge++;

        const threshold = this.state.nextChallengeThreshold || 60;
        if (this.state.clicksSinceLastChallenge >= threshold) {
            this.state.clicksSinceLastChallenge = 0;
            this.state.nextChallengeThreshold = 50 + Math.floor(Math.random() * 40);
            this.showChallengePrompt();
        }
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

        const duration = Math.max(20000, (challenge.text.length || 10) * 550);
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
                if (ChallengeFactory.matches(inputEl.value, challenge.text)) {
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

    // =========================================================================
    // 1. FAILLES TEMPORAIRES (AMBIANCE SOMBRE ET ROUGE - RÈGLE MELVIN)
    // =========================================================================
    checkFailleTrigger() {
        if (this.state.failleActive || this.state.keyboardModalOpen || this.state.derogationModalOpen) return;
        if (this.state.counter <= 1000 || this.state.counter > 998998) return;

        this.state.clicksSinceLastFaille = (this.state.clicksSinceLastFaille || 0) + 1;
        const threshold = this.state.nextFailleThreshold || 3500;
        if (this.state.clicksSinceLastFaille >= threshold) {
            this.state.clicksSinceLastFaille = 0;
            this.state.nextFailleThreshold = 3500 + Math.floor(Math.random() * 3000);
            this.triggerFailleTemporaire(15);
        }
    }

    triggerFailleTemporaire(durationSeconds = 15) {
        if (this.state.failleActive) return;
        this.state.failleActive = true;
        this.state.failleTimeRemaining = durationSeconds;

        // Ambiance sombre et rouge (règle Melvin)
        document.body.classList.add('faille-temporaire-active');

        if (window.GlitchAudio && typeof window.GlitchAudio.playRiftOpenSound === 'function') {
            window.GlitchAudio.playRiftOpenSound();
        }

        const hud = document.getElementById('faille-temporaire-hud');
        const timerText = document.getElementById('faille-timer-text');
        const progressBar = document.getElementById('faille-progress-bar');
        if (hud) hud.classList.remove('hidden');

        NotificationFactory.showToast('🔴 FAILLE TEMPORAIRE DÉTECTÉE ! Multiplicateur x5 actif !');

        const startTime = Date.now();
        const totalDurationMs = durationSeconds * 1000;

        if (this.state.failleTimer) clearInterval(this.state.failleTimer);
        this.state.failleTimer = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const remaining = Math.max(0, Math.ceil((totalDurationMs - elapsed) / 1000));
            const pct = Math.max(0, 100 - (elapsed / totalDurationMs) * 100);

            if (timerText) timerText.textContent = remaining + 's';
            if (progressBar) progressBar.style.width = pct + '%';

            if (elapsed >= totalDurationMs) {
                clearInterval(this.state.failleTimer);
                this.state.failleTimer = null;
                this.endFailleTemporaire();
            }
        }, 100);
    }

    endFailleTemporaire() {
        this.state.failleActive = false;
        document.body.classList.remove('faille-temporaire-active');
        const hud = document.getElementById('faille-temporaire-hud');
        if (hud) hud.classList.add('hidden');
        NotificationFactory.showToast('✨ Faille temporaire refermée. Surcharge terminée.');
    }

    // =========================================================================
    // 2. DÉROGATIONS CLANDESTINES // MES DOCUMENTS (MINI-BOUTIQUE DE COMPÉTENCES - RÈGLE MELVIN)
    // =========================================================================
    checkDerogationTrigger() {
        if (this.state.derogationModalOpen || this.state.failleActive || this.state.keyboardModalOpen) return;
        if (this.state.counter <= 1000 || this.state.counter > 998998) return;

        this.state.clicksSinceLastDerogation = (this.state.clicksSinceLastDerogation || 0) + 1;
        const threshold = this.state.nextDerogationThreshold || 5000;
        if (this.state.clicksSinceLastDerogation >= threshold) {
            this.state.clicksSinceLastDerogation = 0;
            this.state.nextDerogationThreshold = 5000 + Math.floor(Math.random() * 4000);
            this.showDerogationModal(true);
        }
    }

    updateDerogationPointsUi() {
        if (typeof document === 'undefined') return;
        const pts = this.state.derogationPoints || 0;
        const progress = this.state.clicksTowardsPoint || 0;

        // Badge dans la navigation latérale "Mes documents"
        const navBadge = document.getElementById('nav-derogation-points');
        if (navBadge) {
            navBadge.textContent = `${pts} pt${pts > 1 ? 's' : ''}`;
        }

        // Affichage dans le HUD de la modale clandestine
        const display = document.getElementById('derogation-points-display');
        if (display) {
            display.textContent = pts.toString();
        }

        const bar = document.getElementById('derogation-points-bar');
        if (bar) {
            bar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
        }

        const progressText = document.getElementById('derogation-progress-text');
        if (progressText) {
            progressText.textContent = `${progress} / 100 clics (+1 pt)`;
        }

        // Si la modale est ouverte, rafraîchir l'état des boutons
        if (this.state.derogationModalOpen) {
            this.updateDerogationBadges();
        }
    }

    updateDerogationBadges() {
        if (typeof document === 'undefined') return;
        const pts = this.state.derogationPoints || 0;
        const costs = this.DEROGATION_COSTS || { clicks: 10, rift: 50, clean: 100 };

        const items = [
            { key: 'clicks', cost: costs.clicks, badgeId: 'derogation-badge-clicks', btnId: 'btn-derogation-clicks' },
            { key: 'rift',   cost: costs.rift,   badgeId: 'derogation-badge-rift',   btnId: 'btn-derogation-rift' },
            { key: 'clean',  cost: costs.clean,  badgeId: 'derogation-badge-clean',  btnId: 'btn-derogation-clean' }
        ];

        items.forEach(({ key, cost, badgeId, btnId }) => {
            const badge = document.getElementById(badgeId);
            const btn = document.getElementById(btnId);
            const canAfford = pts >= cost;

            if (badge) {
                if (canAfford) {
                    badge.className = 'derogation-badge-action ready';
                    badge.textContent = `⚡ ACHETER (${cost} pts)`;
                } else {
                    const missing = cost - pts;
                    badge.className = 'derogation-badge-action insufficient';
                    badge.textContent = `🔒 ${cost} pts (Manque ${missing} pts)`;
                }
            }

            if (btn) {
                if (canAfford) {
                    btn.classList.remove('disabled-insufficient');
                } else {
                    btn.classList.add('disabled-insufficient');
                }
            }
        });
    }

    showDerogationModal(isSpontaneous = false) {
        this.state.derogationModalOpen = true;
        const modal = document.getElementById('derogation-modal');
        if (!modal) return;

        if (window.GlitchAudio && typeof window.GlitchAudio.playClandestineSound === 'function') {
            window.GlitchAudio.playClandestineSound();
        }

        modal.classList.remove('hidden');
        this.updateDerogationPointsUi();
        this.updateDerogationBadges();

        const btnClicks = document.getElementById('btn-derogation-clicks');
        const btnRift = document.getElementById('btn-derogation-rift');
        const btnClean = document.getElementById('btn-derogation-clean');
        const btnClose = document.getElementById('btn-derogation-close');
        const btnDismiss = document.getElementById('btn-derogation-dismiss');

        let escListener = null;
        const cleanup = () => {
            modal.classList.add('hidden');
            this.state.derogationModalOpen = false;
            if (escListener) {
                document.removeEventListener('keydown', escListener);
                escListener = null;
            }
        };

        if (btnClose) btnClose.onclick = () => cleanup();
        if (btnDismiss) btnDismiss.onclick = () => cleanup();

        modal.onclick = (e) => {
            if (e.target === modal) cleanup();
        };

        escListener = (e) => {
            if (e.key === 'Escape' || e.key === 'Esc') cleanup();
        };
        document.addEventListener('keydown', escListener);

        if (btnClicks) {
            btnClicks.onclick = () => {
                const cost = (this.DEROGATION_COSTS && this.DEROGATION_COSTS.clicks) || 10;
                const currentPts = this.state.derogationPoints || 0;
                if (currentPts < cost) {
                    const missing = cost - currentPts;
                    const clicsNeeded = (missing * 100) - (this.state.clicksTowardsPoint || 0);
                    NotificationFactory.showToast(`❌ Points insuffisants : 10 points requis (Solde actuel : ${currentPts} pts). Effectuez encore ${clicsNeeded} clics !`, 4000);
                    return;
                }
                cleanup();
                this.state.derogationPoints -= cost;
                if (this.state.skillCooldowns) this.state.skillCooldowns.clicks = (this.state.SKILL_COOLDOWNS_MAX && this.state.SKILL_COOLDOWNS_MAX.clicks) || 400;
                const bonus = 2000;
                this.state.counter = Math.max(0, this.state.counter - bonus);
                this.state.totalClicks += bonus;
                this.updateUiDisplays();
                this.updateDerogationPointsUi();
                this.eventBus.emit(GameEvents.COUNTER_UPDATE, this.state);

                StorageManager.save({
                    counter:                    this.state.counter,
                    totalClicks:                this.state.totalClicks,
                    totalMalus:                 this.state.totalMalus,
                    derogationPoints:          this.state.derogationPoints,
                    clicksTowardsPoint:        this.state.clicksTowardsPoint,
                    gameStartedAt:              this.state.gameStartedAt,
                    achievements:               this.achievementManager.serialize()
                });

                NotificationFactory.showToast(`✍️ Dérogation signée (-${cost} pts) : 2 000 clics absorbés d'un coup ! (Solde restant : ${this.state.derogationPoints} pts)`);
                if (Math.random() < 0.25) {
                    setTimeout(() => {
                        this.applyMalus(1);
                        NotificationFactory.showToast('⚠️ Contrôle inopiné : Un malus a été infligé pour falsification.');
                    }, 1200);
                }
            };
        }

        if (btnRift) {
            btnRift.onclick = () => {
                const cost = (this.DEROGATION_COSTS && this.DEROGATION_COSTS.rift) || 50;
                const currentPts = this.state.derogationPoints || 0;
                if (currentPts < cost) {
                    const missing = cost - currentPts;
                    const clicsNeeded = (missing * 100) - (this.state.clicksTowardsPoint || 0);
                    NotificationFactory.showToast(`❌ Points insuffisants : 50 points requis (Solde actuel : ${currentPts} pts). Effectuez encore ${clicsNeeded} clics !`, 4000);
                    return;
                }
                cleanup();
                this.state.derogationPoints -= cost;
                if (this.state.skillCooldowns) this.state.skillCooldowns.rift = (this.state.SKILL_COOLDOWNS_MAX && this.state.SKILL_COOLDOWNS_MAX.rift) || 500;
                this.updateDerogationPointsUi();

                StorageManager.save({
                    counter:                    this.state.counter,
                    totalClicks:                this.state.totalClicks,
                    totalMalus:                 this.state.totalMalus,
                    derogationPoints:          this.state.derogationPoints,
                    clicksTowardsPoint:        this.state.clicksTowardsPoint,
                    gameStartedAt:              this.state.gameStartedAt,
                    achievements:               this.achievementManager.serialize()
                });

                NotificationFactory.showToast(`⚡ Faille temporaire activée (-${cost} pts) ! (Solde restant : ${this.state.derogationPoints} pts)`);
                this.triggerFailleTemporaire(15);
            };
        }

        if (btnClean) {
            btnClean.onclick = () => {
                const cost = (this.DEROGATION_COSTS && this.DEROGATION_COSTS.clean) || 100;
                const currentPts = this.state.derogationPoints || 0;
                if (currentPts < cost) {
                    const missing = cost - currentPts;
                    const clicsNeeded = (missing * 100) - (this.state.clicksTowardsPoint || 0);
                    NotificationFactory.showToast(`❌ Points insuffisants : 100 points requis (Solde actuel : ${currentPts} pts). Effectuez encore ${clicsNeeded} clics !`, 4000);
                    return;
                }
                cleanup();
                this.state.derogationPoints -= cost;
                if (this.state.skillCooldowns) this.state.skillCooldowns.clean = (this.state.SKILL_COOLDOWNS_MAX && this.state.SKILL_COOLDOWNS_MAX.clean) || 300;
                this.updateDerogationPointsUi();

                if (this.state.totalMalus > 0) {
                    this.state.totalMalus--;
                    this.updateMalusDisplay();
                    NotificationFactory.showToast(`🛡️ Purge des logs effectuée (-${cost} pts) : 1 malus effacé des dossiers ! (Solde : ${this.state.derogationPoints} pts)`);
                } else {
                    NotificationFactory.showToast(`🛡️ Purge des logs effectuée (-${cost} pts) : Aucun malus actif, registre sécurisé. (Solde : ${this.state.derogationPoints} pts)`);
                }

                StorageManager.save({
                    counter:                    this.state.counter,
                    totalClicks:                this.state.totalClicks,
                    totalMalus:                 this.state.totalMalus,
                    derogationPoints:          this.state.derogationPoints,
                    clicksTowardsPoint:        this.state.clicksTowardsPoint,
                    gameStartedAt:              this.state.gameStartedAt,
                    achievements:               this.achievementManager.serialize()
                });
            };
        }
    }

    // =========================================================================
    // 2.5. ÉVÉNEMENT VISUEL PALIER 666 666 : SATAN & LES ENTRAILLES DES ENFERS (RÈGLE MELVIN)
    // =========================================================================
    isSatanEventAlreadyTriggered() {
        if (this.state.counter > 666666) {
            this.state.satanEventTriggered = false;
            return false;
        }
        if (this.state.counter < 666666 && !this.state.satanEventTriggered) {
            // RÈGLE SOUVERAINE MELVIN : Si le compteur est déjà sous 666 666, le palier est dépassé
            this.state.satanEventTriggered = true;
        }
        return !!this.state.satanEventTriggered;
    }

    checkSatanEventTrigger(prevCounter, newCounter) {
        if (this.isSatanEventAlreadyTriggered()) {
            return;
        }
        // RÈGLE SOUVERAINE MELVIN : Le palier doit arriver STRICTEMENT au clic qui atteint 666 666.
        // Pas si le stade a déjà été dépassé (counter < 666666 avant le clic).
        let reachedOnThisClick = false;
        if (typeof prevCounter === 'number' && typeof newCounter === 'number') {
            reachedOnThisClick = (prevCounter >= 666666 && newCounter <= 666666);
        } else {
            reachedOnThisClick = (this.state.counter === 666666);
        }
        if (reachedOnThisClick && this.state.counter > 0) {
            this.triggerSatanEvent();
        }
    }

    updateSatanDismissButtonText() {
        const dismissBtn = document.getElementById('btn-satan-dismiss');
        if (!dismissBtn) return;
        const remaining = (typeof this._satanHitsRemaining === 'number') ? this._satanHitsRemaining : 5;
        if (remaining <= 0) {
            dismissBtn.innerHTML = `<span>💥</span> ANNIHILATION TOTALE !`;
        } else if (remaining === 1) {
            dismissBtn.innerHTML = `<span>💥</span> COUP DE GRÂCE ! (1 COUP RESTANT)`;
        } else {
            dismissBtn.innerHTML = `<span>💥</span> FRAPPER ET BANNIR SATAN (${remaining} COUPS RESTANTS)`;
        }
    }

    dismissSatan(e, force = false) {
        if (e) {
            if (typeof e.preventDefault === 'function') e.preventDefault();
            if (typeof e.stopPropagation === 'function') e.stopPropagation();
        }
        if (this._satanDismissInProgress) return;

        const overlay = document.getElementById('satan-event-overlay');
        if (!overlay) return;

        // RÈGLE SOUVERAINE MELVIN : Satan ne part pas tout seul. Le joueur doit cliquer plusieurs
        // fois sur le bouton pour le faire disparaître avec une animation de style explosion.
        const TOTAL_HITS = 5;
        if (typeof this._satanHitsRemaining !== 'number') {
            this._satanHitsRemaining = TOTAL_HITS;
        }

        if (!force) {
            this._satanHitsRemaining--;
        } else {
            this._satanHitsRemaining = 0;
        }

        // Si des coups restent à porter : feedback de dégât et mise à jour du bouton
        if (this._satanHitsRemaining > 0) {
            if (window.GlitchAudio && typeof window.GlitchAudio.playSatanHitSound === 'function') {
                window.GlitchAudio.playSatanHitSound();
            }

            // Secousse violente d'impact sur l'avatar et le body
            const avatarWrap = overlay.querySelector('.satan-avatar-wrap');
            if (avatarWrap) {
                avatarWrap.classList.remove('satan-hit');
                void avatarWrap.offsetWidth; // Force reflow
                avatarWrap.classList.add('satan-hit');
                setTimeout(() => avatarWrap.classList.remove('satan-hit'), 240);
            }

            document.body.classList.remove('satan-hit-quake');
            void document.body.offsetWidth;
            document.body.classList.add('satan-hit-quake');
            setTimeout(() => document.body.classList.remove('satan-hit-quake'), 240);

            this.updateSatanDismissButtonText();
            return;
        }

        // =====================================================================
        // DERNIER COUP PORTÉ : EXPLOSION CATACLYSMIQUE DE SATAN (RÈGLE MELVIN)
        // =====================================================================
        this._satanDismissInProgress = true;
        this.updateSatanDismissButtonText();

        // 1. Détonation sonore cataclysmique
        if (window.GlitchAudio && typeof window.GlitchAudio.playSatanExplosionSound === 'function') {
            window.GlitchAudio.playSatanExplosionSound();
        }

        const chasmWrap = overlay.querySelector('.infernal-chasm-wrap');
        const satanStage = overlay.querySelector('.satan-stage');

        // 2. Déclenchement de l'animation d'explosion sur Satan
        if (satanStage) {
            satanStage.classList.add('satan-exploding', 'satan-departing');
        }
        if (chasmWrap) {
            chasmWrap.classList.add('chasm-closing');
        }

        // 3. Flash lumineux et onde de choc expansive
        const flash = document.createElement('div');
        flash.className = 'satan-explosion-flash';
        document.body.appendChild(flash);

        const shockwave = document.createElement('div');
        shockwave.className = 'satan-explosion-shockwave';
        if (satanStage) satanStage.appendChild(shockwave);

        setTimeout(() => {
            if (flash && flash.parentNode) flash.remove();
            if (shockwave && shockwave.parentNode) shockwave.remove();
            overlay.classList.add('hidden');
            overlay.style.display = 'none';
            document.body.classList.remove('satan-event-active', 'satan-hit-quake', 'hell-quake-shake');
            this._satanDismissInProgress = false;
            this._satanActiveInDom = false;
            this._satanHitsRemaining = TOTAL_HITS;
            NotificationFactory.showToast('💥 Cataclysme au palier 666 666 : Satan a été pulvérisé dans une explosion cataclysmique ! Les enfers se referment.', 4500);
        }, 980);
    }

    triggerSatanEvent() {
        if (this.state.satanEventTriggered && this._satanActiveInDom) return;
        this.state.satanEventTriggered = true;
        this._satanActiveInDom = true;
        this._satanDismissInProgress = false;
        this._satanHitsRemaining = 5;

        // 1. Phénomène Audio : Rire machiavélique de Satan et grondement tellurique
        if (window.GlitchAudio && typeof window.GlitchAudio.playSatanLaughSound === 'function') {
            window.GlitchAudio.playSatanLaughSound();
        }

        // 2. Phénomène Visuel : Tremblement des entrailles infernales et aura de flammes
        document.body.classList.add('satan-event-active', 'hell-quake-shake');
        setTimeout(() => {
            document.body.classList.remove('hell-quake-shake');
        }, 1200);

        // 3. Déverrouillage officiel du succès secret
        if (this.achievementManager) {
            this.achievementManager.unlock('satan_666');
        }

        // 4. Affichage de l'overlay cinématique (Satan + entrailles des enfers)
        const overlay = document.getElementById('satan-event-overlay');
        const chasmWrap = overlay ? overlay.querySelector('.infernal-chasm-wrap') : null;
        const satanStage = overlay ? overlay.querySelector('.satan-stage') : null;
        const dismissBtn = document.getElementById('btn-satan-dismiss');

        if (overlay) {
            if (chasmWrap) chasmWrap.classList.remove('chasm-closing');
            if (satanStage) satanStage.classList.remove('satan-departing', 'satan-exploding');
            overlay.classList.remove('hidden');
            overlay.style.display = 'flex';

            this.updateSatanDismissButtonText();

            if (dismissBtn) {
                dismissBtn.onclick = (e) => this.dismissSatan(e);
                dismissBtn.onpointerdown = (e) => { if (e && e.stopPropagation) e.stopPropagation(); };
            }

            // RÈGLE MELVIN : Satan ne part PAS tout seul. Le joueur doit obligatoirement cliquer
            // plusieurs fois sur le bouton pour le frapper et le faire exploser.
            if (this._satanAutoDismissTimer) {
                clearTimeout(this._satanAutoDismissTimer);
                this._satanAutoDismissTimer = null;
            }
        } else {
            NotificationFactory.showToast('🔥 ⛧ Palier 666 666 : Les entrailles des enfers s\'ouvrent... Satan rit machiavéliquement ! ⛧', 4000);
        }

        // Sauvegarde immédiate
        StorageManager.save({
            counter:                    this.state.counter,
            totalClicks:                this.state.totalClicks,
            totalMalus:                 this.state.totalMalus,
            derogationPoints:          this.state.derogationPoints,
            clicksTowardsPoint:        this.state.clicksTowardsPoint,
            gameStartedAt:              this.state.gameStartedAt,
            halfwayPhenomenonTriggered: !!this.state.halfwayPhenomenonTriggered,
            satanEventTriggered:        true,
            achievements:               this.achievementManager.serialize()
        });
    }

    // =========================================================================
    // 3. PHÉNOMÈNES AUDIOVISUELS À MI-PARCOURS (~500 000 CLICS - RÈGLE MELVIN)
    // =========================================================================
    isMidwayAlreadyTriggered() {
        // RÈGLE SOUVERAINE MELVIN : Le palier 500 000 doit arriver UNE FOIS PAR PARTIE DE JEU,
        // et NON une seule fois par joueur. Ne JAMAIS bloquer selon les trophées débloqués du joueur.
        if (this.state.counter > 500000) {
            this.state.halfwayPhenomenonTriggered = false;
            return false;
        }
        return !!this.state.halfwayPhenomenonTriggered;
    }

    markMidwayTriggered() {
        this.state.halfwayPhenomenonTriggered = true;
        try {
            if (typeof localStorage !== 'undefined') {
                const userKey = StorageManager.getStorageKey().replace(StorageManager.STORAGE_KEY, 'decodex_midway_triggered');
                localStorage.removeItem(userKey);
                localStorage.removeItem('decodex_midway_triggered');
            }
        } catch (e) {}
    }

    checkMidwayPhenomenonTrigger() {
        if (this.isMidwayAlreadyTriggered()) {
            return;
        }
        if (this.state.counter <= 500000 && this.state.counter > 0) {
            this.triggerMidwayPhenomenon();
        }
    }

    triggerMidwayPhenomenon() {
        if (this.state.halfwayPhenomenonTriggered) return;
        this.state.halfwayPhenomenonTriggered = true;

        // Phénomène Audio : son cinématique de mi-parcours + ducking musique
        if (window.GlitchAudio && typeof window.GlitchAudio.playMidwaySound === 'function') {
            window.GlitchAudio.playMidwaySound();
            if (typeof window.GlitchAudio.duckBgm === 'function') {
                window.GlitchAudio.duckBgm(0.04, 3500);
            }
        }

        // Phénomène Visuel : flash d'inversion de réalité
        document.body.classList.add('reality-rift-flash');
        setTimeout(() => {
            document.body.classList.remove('reality-rift-flash');
        }, 1600);

        // Déverrouillage officiel du trophée de mi-parcours (pour le profil du joueur)
        this.achievementManager.unlock('halfway');

        // Bannière cinématique monumentale (apparaît STRICTEMENT UNE SEULE FOIS par partie de jeu)
        const banner = document.getElementById('midway-cinematic-banner');
        if (banner) {
            banner.classList.remove('hidden');
            const dismissBtn = document.getElementById('btn-midway-dismiss');
            const closeMidway = () => {
                banner.classList.add('hidden');
            };
            if (dismissBtn) dismissBtn.onclick = closeMidway;
            banner.onclick = (e) => {
                if (e.target === banner) closeMidway();
            };
            setTimeout(closeMidway, 9000);
        }

        NotificationFactory.showToast('⚡ PHÉNOMÈNE DE MI-PARCOURS : 50% du Décliqueur franchi !');

        // Sauvegarde immédiate dans la session de jeu
        StorageManager.save({
            counter:                    this.state.counter,
            totalClicks:                this.state.totalClicks,
            totalMalus:                 this.state.totalMalus,
            gameStartedAt:              this.state.gameStartedAt,
            halfwayPhenomenonTriggered: true,
            completed100kEvents:        this.state.completed100kEvents,
            achievements:               this.achievementManager.serialize()
        });
    }

    // =========================================================================
    // 2.7. ÉVÉNEMENTS TOUS LES 100 000 CLICS (DÉFIS CODE JS/PHP & PLATEFORMER 2D - RÈGLE MELVIN)
    // =========================================================================
    check100kEventsTrigger(prevCounter, newCounter) {
        if (this.state.minigameActive || this.state.keyboardModalOpen) return;
        const thresholds = [900000, 800000, 700000, 600000, 500000, 400000, 300000, 200000, 100000];
        const completed = this.state.completed100kEvents || [];

        for (const th of thresholds) {
            let crossed = false;
            if (typeof prevCounter === 'number' && typeof newCounter === 'number') {
                crossed = (prevCounter >= th && newCounter <= th);
            } else {
                crossed = (this.state.counter === th);
            }

            if (crossed && !completed.includes(th) && this.state.counter > 0) {
                // Au palier 500k, si le cinematic de mi-parcours est déjà affiché, différer de quelques secondes
                if (th === 500000 && this.state.halfwayPhenomenonTriggered && document.getElementById('midway-cinematic-banner') && !document.getElementById('midway-cinematic-banner').classList.contains('hidden')) {
                    setTimeout(() => {
                        if (!this.state.completed100kEvents.includes(th)) {
                            this.trigger100kEvent(th);
                        }
                    }, 3000);
                    return;
                }
                this.trigger100kEvent(th);
                break;
            }
        }
    }

    trigger100kEvent(threshold, forceType = null) {
        this.state.minigameActive = true;
        if (typeof window !== 'undefined' && window.MinigameDirector && typeof window.MinigameDirector.triggerEvent === 'function') {
            window.MinigameDirector.triggerEvent(threshold, forceType);
        }
    }

    handle100kEventSuccess(threshold, points = 10) {
        this.state.minigameActive = false;
        if (!this.state.completed100kEvents) this.state.completed100kEvents = [];
        if (!this.state.completed100kEvents.includes(threshold)) {
            this.state.completed100kEvents.push(threshold);
        }
        this.state.derogationPoints = (this.state.derogationPoints || 0) + points;
        this.updateDerogationPointsUi();

        if (typeof window !== 'undefined' && window.NotificationFactory && typeof window.NotificationFactory.showToast === 'function') {
            window.NotificationFactory.showToast(`🎉 Épreuve du palier ${threshold.toLocaleString('fr-FR')} validée ! +${points} points clandestins remportés !`, 4000);
        }

        if (typeof window !== 'undefined' && window.GlitchAudio && typeof window.GlitchAudio.playVictoryStinger === 'function') {
            window.GlitchAudio.playVictoryStinger();
        }

        StorageManager.save({
            counter:                    this.state.counter,
            totalClicks:                this.state.totalClicks,
            totalMalus:                 this.state.totalMalus,
            derogationPoints:          this.state.derogationPoints,
            clicksTowardsPoint:        this.state.clicksTowardsPoint,
            gameStartedAt:              this.state.gameStartedAt,
            halfwayPhenomenonTriggered: !!this.state.halfwayPhenomenonTriggered,
            satanEventTriggered:        !!this.state.satanEventTriggered,
            completed100kEvents:        this.state.completed100kEvents,
            achievements:               this.achievementManager.serialize()
        });
    }

    handle100kEventFailure(threshold, reason = 'fail') {
        this.state.minigameActive = false;
        if (!this.state.completed100kEvents) this.state.completed100kEvents = [];

        // RÈGLE SOUVERAINE MELVIN : Le joueur ne refait pas l'événement raté en revenant au palier
        if (!this.state.completed100kEvents.includes(threshold)) {
            this.state.completed100kEvents.push(threshold);
        }

        // RÈGLE SOUVERAINE MELVIN : Ajoute un malus en cas d'échec : +1 000 clics au compteur
        this.state.counter = Math.min(this.MAX_COUNTER, this.state.counter + 1000);
        this.updateUiDisplays();
        this.eventBus.emit(GameEvents.COUNTER_UPDATE, this.state);

        if (typeof window !== 'undefined' && window.NotificationFactory && typeof window.NotificationFactory.showToast === 'function') {
            window.NotificationFactory.showToast(`❌ Échec de l'épreuve du palier ${threshold.toLocaleString('fr-FR')} : Malus de +1 000 clics infligé au compteur !`, 5000);
        }

        if (typeof window !== 'undefined' && window.GlitchAudio && typeof window.GlitchAudio.playSatanHitSound === 'function') {
            window.GlitchAudio.playSatanHitSound();
        }

        StorageManager.save({
            counter:                    this.state.counter,
            totalClicks:                this.state.totalClicks,
            totalMalus:                 this.state.totalMalus,
            derogationPoints:          this.state.derogationPoints,
            clicksTowardsPoint:        this.state.clicksTowardsPoint,
            gameStartedAt:              this.state.gameStartedAt,
            halfwayPhenomenonTriggered: !!this.state.halfwayPhenomenonTriggered,
            satanEventTriggered:        !!this.state.satanEventTriggered,
            completed100kEvents:        this.state.completed100kEvents,
            achievements:               this.achievementManager.serialize()
        });
    }

    showCatastrophicModal() {
        if (typeof document === 'undefined') return;
        this.state.catastrophicModalOpen = true;

        let modal = document.getElementById('catastrophic-error-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'catastrophic-error-modal';
            modal.className = 'catastrophic-modal hidden';
            modal.setAttribute('role', 'dialog');
            modal.setAttribute('aria-modal', 'true');
            modal.innerHTML = `
                <div class="catastrophic-backdrop"></div>
                <div class="catastrophic-dialog">
                    <div class="catastrophic-hazard-tape top">
                        <span>⚠️ DANGER CRITIQUE // EFFONDREMENT IMMINENT // CODE D'ERREUR 0xDEAD0001 ⚠️</span>
                    </div>
                    <div class="catastrophic-header">
                        <div class="catastrophic-icon-pulse">☢️</div>
                        <div class="catastrophic-titles">
                            <span class="catastrophic-badge">RUPTURE DE SÉCURITÉ NIVEAU 5</span>
                            <h1 class="catastrophic-main-title">ALERTE CATASTROPHIQUE ABSOLUE</h1>
                        </div>
                        <div class="catastrophic-icon-pulse">☠️</div>
                    </div>
                    
                    <div class="catastrophic-body">
                        <div class="catastrophic-counter-alert">
                            <span class="pulse-dot"></span>
                            <span>COMPTEUR DU PORTAIL : <strong id="catastrophic-counter-badge">1 DERNIER CLIC RESTANT</strong></span>
                        </div>

                        <div class="catastrophic-warning-box">
                            <p class="catastrophic-lead">
                                <strong>ATTENTION JOUEUR :</strong> Le système <code>.decodex</code> a atteint son seuil de rupture terminal.
                            </p>
                            <p class="catastrophic-text">
                                Il ne reste plus qu'<strong>1 tout dernier clic</strong> avant l'anéantissement total et irréversible de l'intranet.
                                Tous les modules scolaires, notes, plannings et protocoles de l'école vont s'effondrer.
                            </p>
                            <div class="catastrophic-question">
                                ÊTES-VOUS ABSOLUMENT SÛR DE VOULOIR DÉTRUIRE LE SYSTÈME ?
                            </div>
                        </div>
                    </div>

                    <div class="catastrophic-actions">
                        <button type="button" id="btn-catastrophic-hesitate" class="catastrophic-btn-hesitate">
                            <span>🛡️</span> HÉSITER ET LAISSER LE SYSTÈME SUSPENDU (1 CLIC)
                        </button>
                        <button type="button" id="btn-catastrophic-confirm" class="catastrophic-btn-destroy">
                            <span>🔥</span> OUI, DÉTRUIRE LE SYSTÈME (CONSOMMER LE DERNIER CLIC)
                        </button>
                    </div>
                    <div class="catastrophic-hazard-tape bottom">
                        <span>⚠️ AUCUNE ANNULATION POSSIBLE : CE CLIC ACTIVERAPROMPTEMENT L'EFFONDREMENT ⚠️</span>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        }

        // Mise à jour dynamique des textes si la modale était déjà présente dans le DOM
        const badge = document.getElementById('catastrophic-counter-badge');
        if (badge) badge.textContent = '1 DERNIER CLIC RESTANT';
        const modalText = modal.querySelector('.catastrophic-text');
        if (modalText) modalText.innerHTML = "Il ne reste plus qu'<strong>1 tout dernier clic</strong> avant l'anéantissement total et irréversible de l'intranet. Tous les modules scolaires, notes, plannings et protocoles de l'école vont s'effondrer.";
        const hesitateBtnEl = document.getElementById('btn-catastrophic-hesitate');
        if (hesitateBtnEl) hesitateBtnEl.innerHTML = '<span>🛡️</span> HÉSITER ET LAISSER LE SYSTÈME SUSPENDU (1 CLIC)';
        const confirmBtnEl = document.getElementById('btn-catastrophic-confirm');
        if (confirmBtnEl) confirmBtnEl.innerHTML = '<span>🔥</span> OUI, DÉTRUIRE LE SYSTÈME (CONSOMMER LE DERNIER CLIC)';

        // Déclencher l'alarme catastrophique
        if (window.GlitchAudio && typeof window.GlitchAudio.playCatastrophicAlarm === 'function') {
            window.GlitchAudio.playCatastrophicAlarm();
        }

        // Secousse d'écran catastrophique
        document.body.classList.add('catastrophic-active', 'catastrophic-shake-screen');
        setTimeout(() => {
            document.body.classList.remove('catastrophic-shake-screen');
        }, 600);

        modal.classList.remove('hidden');

        const confirmBtn = document.getElementById('btn-catastrophic-confirm');
        const hesitateBtn = document.getElementById('btn-catastrophic-hesitate');

        if (confirmBtn) {
            confirmBtn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                modal.classList.add('hidden');
                document.body.classList.remove('catastrophic-active');
                this.state.catastrophicConfirmed = true;
                this.state.catastrophicModalOpen = false;

                // RÈGLE MELVIN : Cliquer sur "Oui, détruire le système" équivaut à 1 clic (passage de 1 à 0 clic restant)
                this.state.counter = 0;
                this.state.totalClicks += 1;
                this.updateUiDisplays();
                this.eventBus.emit(GameEvents.CLICK, { counter: 0, step: 1 });
                this.eventBus.emit(GameEvents.COUNTER_UPDATE, this.state);

                StorageManager.save({
                    counter: 0,
                    totalClicks: this.state.totalClicks,
                    totalMalus: this.state.totalMalus,
                    gameStartedAt: this.state.gameStartedAt,
                    achievements: this.achievementManager.serialize()
                });

                NotificationFactory.showToast('💥 Confirmation enregistrée : effondrement total en cours...', 3800);
                this.triggerEnding('classic');
            };
        }

        if (hesitateBtn) {
            hesitateBtn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                modal.classList.add('hidden');
                document.body.classList.remove('catastrophic-active');
                this.state.catastrophicModalOpen = false;
                NotificationFactory.showToast('⚠️ Le système reste suspendu à 1 dernier clic de l’effondrement total...', 3800);
            };
        }
    }

    triggerEnding(type) {
        if (this.state.keyboardNextIn) clearTimeout(this.state.keyboardNextIn);
        if (this.state.autoClickInterval) clearInterval(this.state.autoClickInterval);
        if (this.state.saveTimer) clearInterval(this.state.saveTimer);
        if (this.state.patientTimer) clearTimeout(this.state.patientTimer);

        this.removePortalButton();
        this.removeZenOverlay();
        const secretBtn = document.getElementById('secret-btn');
        if (secretBtn) secretBtn.remove();

        // Forcer le style d'interface détruite (phase-4) et le mode fin conforme RGAA
        document.body.classList.remove('phase-0', 'phase-1', 'phase-2', 'phase-3');
        document.body.classList.add('phase-4', 'ending-active');

        // Musique de victoire (Fanfare) pour les victoires (classique, 2e fin, patient)
        if (type !== 'bad') {
            if (window.GlitchAudio && typeof window.GlitchAudio.playVictoryMusic === 'function') {
                window.GlitchAudio.playVictoryMusic();
            }
        } else {
            if (window.GlitchAudio && typeof window.GlitchAudio.duckBgm === 'function') {
                window.GlitchAudio.duckBgm(0.04, 30000);
            }
        }

        // RÈGLE SOUVERAINE MELVIN : Achievement "Destruction du Système" (active month) lors de la destruction (Fin Classique)
        if (type === 'classic') {
            this.achievementManager.unlock('system_destroyed');
        }

        const elapsed = this.state.gameStartedAt ? Math.max(1, Math.floor((Date.now() - this.state.gameStartedAt) / 1000)) : 1;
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

        // RÈGLE SOUVERAINE MELVIN : Les stats de fin partent DIRECTEMENT dans le tableau de classement
        let updatedLeaderboardScores = [];
        try {
            const storageKey = 'decodex_leaderboard_scores';
            let localScores = [];
            try {
                const raw = localStorage.getItem(storageKey);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed)) localScores = parsed;
                }
            } catch (e) {}

            const existingIdx = localScores.findIndex(s => s.username && s.username.toLowerCase() === scoreEntry.username.toLowerCase());
            if (existingIdx !== -1) {
                localScores[existingIdx] = { ...localScores[existingIdx], ...scoreEntry };
            } else {
                localScores.push(scoreEntry);
            }

            localScores.sort((a, b) => {
                const sA = (typeof a.composite_score === 'number' && !isNaN(a.composite_score)) ? a.composite_score : ((a.time_seconds || 0) + (a.total_clicks || 0));
                const sB = (typeof b.composite_score === 'number' && !isNaN(b.composite_score)) ? b.composite_score : ((b.time_seconds || 0) + (b.total_clicks || 0));
                return sA - sB;
            });

            localStorage.setItem(storageKey, JSON.stringify(localScores));
            updatedLeaderboardScores = localScores;
        } catch (e) {
            console.warn('Erreur sauvegarde locale inconditionnelle du score:', e);
        }

        // Sanctuarisation visuelle du widget Classement Général (restaurer tout élément du widget masqué par les glitchs)
        try {
            document.querySelectorAll('.ranking-widget, .ranking-list, .ranking-item, .ranking-footer').forEach(el => {
                el.style.opacity = '1';
                el.style.visibility = 'visible';
                el.style.display = '';
                delete el.dataset.vanished;
            });
        } catch (e) {}

        // Mise à jour visuelle immédiate du widget Classement Général dans le DOM
        if (window.LeaderboardModule && typeof window.LeaderboardModule.updateWidget === 'function') {
            try {
                window.LeaderboardModule.updateWidget(updatedLeaderboardScores);
            } catch (e) {}
        }

        // Synchronisation inter-onglets et sauvegarde distante
        if (window.LeaderboardModule && typeof window.LeaderboardModule.saveScore === 'function') {
            window.LeaderboardModule.saveScore(scoreEntry).then((scores) => {
                if (scores && typeof window.LeaderboardModule.updateWidget === 'function') {
                    window.LeaderboardModule.updateWidget(scores);
                }
            }).catch((error) => {
                console.warn('Leaderboard save notification:', error);
            });
        }

        const strategy = EndingStrategyFactory.getStrategy(type);
        const config = strategy.getConfig();

        const screen = document.getElementById('ending-screen');
        const content = document.getElementById('ending-content');
        if (!screen || !content) return;

        const mins = Math.floor(elapsed / 60);
        const secs = elapsed % 60;

        const userRankIdx = updatedLeaderboardScores.findIndex(s => s.username && s.username.toLowerCase() === scoreEntry.username.toLowerCase());
        const rankDisplay = userRankIdx !== -1 ? `#${userRankIdx + 1}` : '#1';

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
            <div class="ending-leaderboard-banner" style="margin: 16px 0; padding: 12px 16px; background: rgba(99, 102, 241, 0.12); border: 1px solid rgba(99, 102, 241, 0.35); border-radius: 8px; text-align: center;">
                <div style="font-size: 14px; font-weight: 700; color: #a5b4fc; margin-bottom: 4px;">
                    🏆 PERFORMANCE ENREGISTRÉE DIRECTEMENT AU CLASSEMENT GÉNÉRAL
                </div>
                <div style="font-size: 13px; color: #cbd5e1;">
                    Votre rang : <strong style="color: #f59e0b; font-size: 15px;">${rankDisplay}</strong> &bull; Score : <strong>${composite.toLocaleString('fr-FR')} pts</strong> (${this.formatNumber(this.state.totalClicks)} clics &bull; ${mins}m ${secs}s &bull; ${this.state.totalMalus} malus)
                </div>
            </div>
            <div class="ending-actions-row">
                <button class="modal-btn btn-view-leaderboard" onclick="const es=document.getElementById('ending-screen'); if(es) es.classList.add('hidden'); if (window.LeaderboardModule && typeof window.LeaderboardModule.show === 'function') window.LeaderboardModule.show(() => { const es=document.getElementById('ending-screen'); if(es) es.classList.remove('hidden'); });" title="Ouvrir le tableau complet du classement général" style="background: rgba(99, 102, 241, 0.25); border-color: #6366f1; color: #c7d2fe;">
                    📊 Voir le Classement Général
                </button>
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
        document.body.classList.remove('ending-active');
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
        document.body.classList.add('ending-active');
    }

    restartGame() {
        try {
            // Arrêter toute musique de victoire ou son
            if (window.GlitchAudio) {
                if (typeof window.GlitchAudio.stopVictoryMusic === 'function') {
                    window.GlitchAudio.stopVictoryMusic();
                }
                if (typeof window.GlitchAudio.resetBgm === 'function') {
                    window.GlitchAudio.resetBgm();
                }
            }

            // Réinitialiser les classes du body
            document.body.classList.remove('ending-active', 'game-started', 'endgame-chaos', 'faille-temporaire-active', 'autoclick-active', 'catastrophic-active', 'catastrophic-shake-screen', 'satan-event-active', 'hell-quake-shake', 'phase-1', 'phase-2', 'phase-3', 'phase-4');
            document.body.classList.add('phase-0');

            // Cacher et retirer les modales de fin et alertes
            const endingScreen = document.getElementById('ending-screen');
            if (endingScreen) endingScreen.classList.add('hidden');
            const catastrophicModal = document.getElementById('catastrophic-error-modal');
            if (catastrophicModal) catastrophicModal.classList.add('hidden');
            const satanOverlay = document.getElementById('satan-event-overlay');
            if (satanOverlay) {
                satanOverlay.classList.add('hidden');
                satanOverlay.style.display = 'none';
            }
            this.state.catastrophicConfirmed = false;
            this.state.catastrophicModalOpen = false;
            this.state.satanEventTriggered = false;
            this._satanActiveInDom = false;
            this._satanDismissInProgress = false;
            this._satanHitsRemaining = 5;
            if (this._satanAutoDismissTimer) {
                clearTimeout(this._satanAutoDismissTimer);
                this._satanAutoDismissTimer = null;
            }
            const floating = document.getElementById('floating-ending-controls');
            if (floating) floating.remove();
            this.removeZenOverlay();

            // Nettoyer les éléments corrompus ou déplacés
            document.querySelectorAll('.permanently-corrupted').forEach(el => {
                if (el.dataset.originalText) el.textContent = el.dataset.originalText;
                el.classList.remove('permanently-corrupted');
                delete el.dataset.isCorrupted;
            });
            document.querySelectorAll('.permanently-displaced').forEach(el => {
                el.style.transform = '';
                el.classList.remove('permanently-displaced');
            });
            document.querySelectorAll('.svg-torn, .svg-torn-heavy').forEach(el => {
                el.classList.remove('svg-torn', 'svg-torn-heavy');
            });

            // Réinitialiser entièrement l'état des glitchs sauvegardés
            if (typeof window !== 'undefined') {
                if (window.GlitchDirector && typeof window.GlitchDirector.clearGlitchState === 'function') {
                    window.GlitchDirector.clearGlitchState(true);
                } else if (window.GlitchController && window.GlitchController.director && typeof window.GlitchController.director.clearGlitchState === 'function') {
                    window.GlitchController.director.clearGlitchState(true);
                }
            }

            // Préserver les trophées débloqués mais réinitialiser entièrement la session de jeu
            const saved = StorageManager.load() || {};
            const resetData = {
                counter:                    this.MAX_COUNTER,
                totalClicks:                0,
                totalMalus:                 0,
                derogationPoints:          0,
                clicksTowardsPoint:        0,
                firstClickDone:             false,
                gameStartedAt:              null,
                phase:                      0,
                halfwayPhenomenonTriggered: false,
                satanEventTriggered:        false,
                completed100kEvents:        [],
                achievements:               saved.achievements || {},
                updatedAt:                  Date.now(),
                _adminDebugSet:             true
            };

            // Réinitialiser le solde et les drapeaux pour la nouvelle partie
            this.state.derogationPoints = 0;
            this.state.clicksTowardsPoint = 0;
            this.state.halfwayPhenomenonTriggered = false;
            this.state.satanEventTriggered = false;
            this.state.completed100kEvents = [];
            this.state.minigameActive = false;
            this._midwayShownInDom = false;

            // Sauvegarde synchrone
            StorageManager.save(resetData);

            // Mettre à jour toutes les clés possibles dans localStorage
            const userKey = StorageManager.getStorageKey();
            const uRemKey = userKey.replace(StorageManager.STORAGE_KEY, 'decodex_remaining_clicks');
            try {
                localStorage.setItem(userKey, JSON.stringify(resetData));
                localStorage.setItem(uRemKey, this.MAX_COUNTER.toString());
                localStorage.setItem('decodex_game_progress', JSON.stringify(resetData));
                localStorage.setItem('decodex_remaining_clicks', this.MAX_COUNTER.toString());
                sessionStorage.removeItem('decodex_ending_shown');
                sessionStorage.removeItem('decodex_ending_active');
                localStorage.removeItem('decodex_glitch_state');
                const uGKey = userKey.replace(StorageManager.STORAGE_KEY, 'decodex_glitch_state');
                localStorage.removeItem(uGKey);
                localStorage.removeItem('decodex_midway_triggered');
                const uMKey = userKey.replace(StorageManager.STORAGE_KEY, 'decodex_midway_triggered');
                localStorage.removeItem(uMKey);
            } catch (e) {}

            // Diffusion de réinitialisation inter-onglets
            if (typeof BroadcastChannel !== 'undefined') {
                try {
                    const bc = new BroadcastChannel('decodex_sync_channel');
                    bc.postMessage({ type: 'COUNTER_SYNC', progress: resetData, counter: this.MAX_COUNTER });
                    bc.close();
                } catch (e) {}
            }
        } catch (e) {
            console.error('Erreur lors du restart:', e);
        }

        // Redirection propre vers dashboard.html sans paramètre URL
        window.location.href = 'dashboard.html';
    }

    startSaveLoop() {
        if (this.saveInterval) clearInterval(this.saveInterval);
        this.saveInterval = setInterval(() => {
            StorageManager.save({
                counter:                    this.state.counter,
                totalClicks:                this.state.totalClicks,
                totalMalus:                 this.state.totalMalus,
                derogationPoints:          this.state.derogationPoints || 0,
                clicksTowardsPoint:        this.state.clicksTowardsPoint || 0,
                gameStartedAt:              this.state.gameStartedAt,
                halfwayPhenomenonTriggered: !!this.state.halfwayPhenomenonTriggered,
                satanEventTriggered:        !!this.state.satanEventTriggered,
                completed100kEvents:        this.state.completed100kEvents || [],
                achievements:               this.achievementManager.serialize()
            });
        }, this.SAVE_INTERVAL);
    }

    loadProgress() {
        const data = StorageManager.load();
        if (data && typeof data.counter === 'number' && !isNaN(data.counter)) {
            this.state.counter       = data.counter;
            this.state.totalClicks   = Number(data.totalClicks) || 0;
            this.state.totalMalus    = Number(data.totalMalus) || 0;
            this.state.completed100kEvents = Array.isArray(data.completed100kEvents) ? data.completed100kEvents : [];
            this.state.derogationPoints = (typeof data.derogationPoints === 'number')
                ? data.derogationPoints
                : Math.floor((this.state.totalClicks || 0) / 100);
            this.state.clicksTowardsPoint = (typeof data.clicksTowardsPoint === 'number')
                ? data.clicksTowardsPoint
                : ((this.state.totalClicks || 0) % 100);
            this.state.gameStartedAt = (typeof data.gameStartedAt === 'number')
                ? data.gameStartedAt
                : (this.state.counter < this.MAX_COUNTER ? (this.state.gameStartedAt || Date.now()) : null);
            this.achievementManager.init(data.achievements || {});

            // RÈGLE SOUVERAINE MELVIN : Le palier 500 000 doit arriver UNE FOIS PAR PARTIE DE JEU.
            // Si le compteur de la partie est supérieur à 500 000, le palier est réarmé pour cette partie.
            // Si le compteur est <= 500 000, on conserve l'état sauvegardé de la partie (évite de réafficher en revenant des paramètres).
            try {
                localStorage.removeItem('decodex_midway_triggered');
                const userKey = StorageManager.getStorageKey().replace(StorageManager.STORAGE_KEY, 'decodex_midway_triggered');
                localStorage.removeItem(userKey);
            } catch (e) {}

            if (this.state.counter > 500000) {
                this.state.halfwayPhenomenonTriggered = false;
            } else {
                this.state.halfwayPhenomenonTriggered = (data.halfwayPhenomenonTriggered === true);
            }

            if (this.state.counter > 666666) {
                this.state.satanEventTriggered = false;
            } else if (this.state.counter < 666666) {
                // RÈGLE SOUVERAINE MELVIN : Si le compteur sauvegardé est déjà sous 666 666, le palier est déjà dépassé.
                // Ne jamais déclencher Satan à la connexion ou au premier clic.
                this.state.satanEventTriggered = true;
            } else {
                this.state.satanEventTriggered = (data.satanEventTriggered === true);
            }
        } else {
            this.state.totalMalus    = 0;
            this.state.gameStartedAt = null;
            this.state.derogationPoints = 0;
            this.state.clicksTowardsPoint = 0;
        }

        this.updateUiDisplays();
        this.updateMalusDisplay();
        this.updateDerogationPointsUi();

        if (this.state.counter < this.MAX_COUNTER) {
            this.state.firstClickDone = true;
            document.body.classList.add('game-started');
            this.state.phase = this.phaseManager.calculatePhase(this.state.counter);
            this.phaseManager.applyDomClasses(this.state.phase);
            this.scheduleChallengePrompt();
            this.startSaveLoop();

            const cardParrainage = document.getElementById('card-parrainage');
            if (cardParrainage) cardParrainage.classList.add('card-permanently-bugged');

            const incidentBanner = document.getElementById('system-incident-banner');
            if (incidentBanner) incidentBanner.classList.remove('hidden');

            const userProfile = document.querySelector('.user-profile');
            const userName = document.getElementById('user-name');
            const userRole = document.getElementById('user-role');
            const userAvatar = document.getElementById('user-avatar');
            const logoutBtn = document.getElementById('logout-btn');
            const isAdmin = this.isCurrentUserAdmin();

            if (!isAdmin) {
                if (userProfile) userProfile.classList.add('user-profile-corrupted');
                if (userName) userName.textContent = '[USER_SESSION_BREACH]';
                if (userRole) userRole.textContent = 'ERR_0x9B1';
                if (userAvatar) userAvatar.textContent = '💀';
            }
            if (logoutBtn) {
                this.setupLogoutButton(logoutBtn);
            }

            // Restauration synchrone de l'état exact des glitchs au retour sur la session
            if (typeof window !== 'undefined') {
                if (window.GlitchDirector && typeof window.GlitchDirector.restoreGlitchState === 'function') {
                    window.GlitchDirector.restoreGlitchState();
                } else if (window.GlitchController && window.GlitchController.director && typeof window.GlitchController.director.restoreGlitchState === 'function') {
                    window.GlitchController.director.restoreGlitchState();
                }
            }
        } else {
            this.state.firstClickDone = false;
            document.body.classList.remove('game-started');
            document.body.classList.remove('endgame-chaos');
            document.body.classList.remove('faille-temporaire-active');
            document.body.classList.remove('phase-1', 'phase-2', 'phase-3', 'phase-4');
            this.phaseManager.applyDomClasses(0);
            const cardParrainage = document.getElementById('card-parrainage');
            if (cardParrainage) cardParrainage.classList.remove('card-permanently-bugged');
            const incidentBanner = document.getElementById('system-incident-banner');
            if (incidentBanner) incidentBanner.classList.add('hidden');
            this.syncUserInfo();

            // Nettoyage complet des glitchs visuels lors d'un retour à Full
            document.querySelectorAll('.permanently-corrupted').forEach(el => {
                if (el.dataset.originalText) el.textContent = el.dataset.originalText;
                el.classList.remove('permanently-corrupted');
                delete el.dataset.isCorrupted;
            });
            document.querySelectorAll('.permanently-displaced').forEach(el => {
                el.style.transform = '';
                el.classList.remove('permanently-displaced');
            });
            document.querySelectorAll('.svg-torn, .svg-torn-heavy').forEach(el => {
                el.classList.remove('svg-torn', 'svg-torn-heavy');
            });

            // Purge intégrale de l'état des glitchs persistés
            if (typeof window !== 'undefined') {
                if (window.GlitchDirector && typeof window.GlitchDirector.clearGlitchState === 'function') {
                    window.GlitchDirector.clearGlitchState(true);
                } else if (window.GlitchController && window.GlitchController.director && typeof window.GlitchController.director.clearGlitchState === 'function') {
                    window.GlitchController.director.clearGlitchState(true);
                }
            }
        }

        this.checkPatientEnding();

        if (this.state.counter <= 0) {
            this.triggerEnding('classic');
        }

        try {
            if (typeof window !== 'undefined' && window.location) {
                const urlParams = new URLSearchParams(window.location.search);
                const debugTrigger = urlParams.get('trigger');
                if (debugTrigger === 'faille') {
                    setTimeout(() => this.triggerFailleTemporaire(15), 600);
                } else if (debugTrigger === 'derogation') {
                    setTimeout(() => this.showDerogationModal(), 600);
                } else if (debugTrigger === 'satan') {
                    this.state.satanEventTriggered = false;
                    setTimeout(() => this.triggerSatanEvent(), 600);
                } else if (debugTrigger === 'midway') {
                    this.state.halfwayPhenomenonTriggered = false;
                    setTimeout(() => this.triggerMidwayPhenomenon(), 600);
                }
            }
        } catch (e) {}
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
                e.target.closest('#secret-btn') ||
                e.target.closest('#zen-mode-overlay') ||
                e.target.closest('#floating-ending-controls') ||
                e.target.closest('.ranking-widget') ||
                e.target.closest('#btn-leaderboard-nav') ||
                e.target.closest('#logout-btn') ||
                e.target.closest('#sidebar-logout-btn') ||
                e.target.closest('#btn-sidebar-toggle') ||
                e.target.closest('#btn-sidebar-close') ||
                e.target.closest('#sidebar-backdrop') ||
                e.target.closest('.cal-day-col') ||
                e.target.closest('.cal-nav-btn') ||
                e.target.closest('#catastrophic-error-modal') ||
                e.target.closest('#satan-event-overlay') ||
                e.target.closest('#btn-satan-dismiss') ||
                e.target.closest('#midway-cinematic-banner') ||
                e.target.closest('#code-challenge-modal') ||
                e.target.closest('#platformer-modal') ||
                e.target.closest('#derogation-modal')) {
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
            if (this.state.minigameActive) return;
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
        if (!this.isCurrentUserAdmin()) {
            return 1;
        }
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

    setupLogoutButton(logoutBtn) {
        if (!logoutBtn) return;
        logoutBtn.style.display = 'inline-flex';
        logoutBtn.style.opacity = '1';
        logoutBtn.style.transform = 'none';
        logoutBtn.style.pointerEvents = 'auto';
        logoutBtn.classList.remove('btn-logout-hidden');
        logoutBtn.classList.add('btn-logout-session');
        logoutBtn.innerHTML = '<span>🚪</span> Déconnexion';
        logoutBtn.setAttribute('title', 'Se déconnecter de sa session (progression sauvegardée)');

        logoutBtn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();

            // 1. Sauvegarde synchrone et immédiate de l'état exact de la progression du joueur
            const currentProgress = {
                counter: this.state.counter,
                totalClicks: this.state.totalClicks,
                totalMalus: this.state.totalMalus,
                achievements: this.achievementManager ? this.achievementManager.serialize() : {},
                firstClickDone: this.state.firstClickDone !== undefined ? this.state.firstClickDone : (this.state.counter < this.MAX_COUNTER)
            };

            StorageManager.save(currentProgress);

            if (window.GlitchDirector && typeof window.GlitchDirector.saveGlitchState === 'function') {
                window.GlitchDirector.saveGlitchState();
            } else if (window.GlitchController && window.GlitchController.director && typeof window.GlitchController.director.saveGlitchState === 'function') {
                window.GlitchController.director.saveGlitchState();
            }

            if (window.NotificationFactory && typeof window.NotificationFactory.showToast === 'function') {
                window.NotificationFactory.showToast('💾 Progression sauvegardée ! Déconnexion...');
            }

            // 2. Déconnexion UserManager
            if (window.UserManager && typeof window.UserManager.logout === 'function') {
                window.UserManager.logout();
            }

            // 3. Déconnexion API & purge des identifiants (les données de progression restent en mémoire)
            if (window.DecodexSignOut) {
                window.DecodexSignOut();
            } else {
                sessionStorage.removeItem('decodex_user');
                sessionStorage.removeItem('decodex_csrf_token');
                sessionStorage.setItem('decodex_logged_out', 'true');
                localStorage.removeItem('decodex_user');
                localStorage.removeItem('decodex_csrf_token');
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 200);
            }
        };
    }

    isCurrentUserAdmin() {
        try {
            if (sessionStorage.getItem('decodex_logged_out') === 'true') {
                return false;
            }
            const raw = sessionStorage.getItem('decodex_user') || localStorage.getItem('decodex_user');
            if (raw) {
                const u = JSON.parse(raw);
                if (u && (u.role === 'admin' || (u.email && u.email.toLowerCase().includes('admin')))) return true;
            }
            if (window.UserManager && typeof window.UserManager.isAdmin === 'function') {
                if (window.UserManager.isAdmin()) return true;
            }
        } catch (e) {}
        return false;
    }

    syncUserInfo() {
        try {
            const raw = sessionStorage.getItem('decodex_user') || localStorage.getItem('decodex_user');
            const leaderboardBtn = document.getElementById('btn-leaderboard-nav');
            const logoutBtn = document.getElementById('logout-btn');
            let u = null;

            if (raw) {
                try { u = JSON.parse(raw); } catch (e) {}
            }
            if (!u && window.UserManager && typeof window.UserManager.getCurrentUser === 'function') {
                u = window.UserManager.getCurrentUser();
            }

            if (u) {
                const nameEl = document.getElementById('user-name');
                const roleEl = document.getElementById('user-role');
                const avatarEl = document.getElementById('user-avatar');
                const adminLink = document.getElementById('nav-admin-link');
                const adminBtn = document.getElementById('admin-header-btn');

                const displayName = u.displayName || u.name || (u.email ? u.email.split('@')[0] : 'Najat Ahriche');
                if (nameEl) nameEl.textContent = displayName;
                if (avatarEl) avatarEl.textContent = displayName.charAt(0).toUpperCase();

                const isAdmin = u.role === 'admin' || (u.email && u.email.toLowerCase().includes('admin'));
                if (isAdmin) {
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

                // Bouton de déconnexion actif pour TOUTES les sessions avec sauvegarde
                this.setupLogoutButton(logoutBtn);
            } else {
                const nameEl = document.getElementById('user-name');
                const roleEl = document.getElementById('user-role');
                if (nameEl) nameEl.textContent = 'Najat Ahriche';
                if (roleEl) roleEl.textContent = 'Étudiant';
                if (leaderboardBtn) leaderboardBtn.style.display = 'none';
                this.setupLogoutButton(logoutBtn);
            }
        } catch (e) {}
    }

    init() {
        this.loadProgress();
        this.syncUserInfo();
        this.initInputHandlers();
        this.initKonami();
        this.initAutoClicker();

        // RÈGLE SOUVERAINE MELVIN : BOUTON "MES DOCUMENTS" (DÉROGATIONS CLANDESTINES // MINI-BOUTIQUE)
        const navDocs = document.getElementById('nav-btn-documents');
        if (navDocs) {
            navDocs.addEventListener('click', (e) => {
                e.preventDefault();
                this.showDerogationModal(false);
            });
        }

        // Synchronisation inter-onglets temps réel (Panneau Admin <-> Dashboard)
        window.addEventListener('storage', (e) => {
            if (e.key === 'decodex_game_progress' || e.key === 'decodex_remaining_clicks' || (e.key && e.key.startsWith('decodex_game_progress:'))) {
                this.loadProgress();
            }
        });

        if (typeof BroadcastChannel !== 'undefined') {
            try {
                this.syncChannel = new BroadcastChannel('decodex_sync_channel');
                this.syncChannel.onmessage = (msg) => {
                    if (msg && msg.data && (msg.data.type === 'COUNTER_SYNC' || msg.data.progress)) {
                        if (msg.data.progress && typeof msg.data.progress.counter === 'number') {
                            this.state.counter = msg.data.progress.counter;
                            this.state.totalMalus = Number(msg.data.progress.totalMalus) || 0;
                            this.state.firstClickDone = (this.state.counter < this.MAX_COUNTER);
                        }
                        this.loadProgress();
                    }
                };
            } catch (e) {}
        }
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
    triggerSatanEvent: () => engineInstance.triggerSatanEvent(),
    dismissSatan: (e) => engineInstance.dismissSatan(e),
    showDerogationModal: (spontaneous) => engineInstance.showDerogationModal(spontaneous),
    check100kEventsTrigger: (p, n) => engineInstance.check100kEventsTrigger(p, n),
    trigger100kEvent: (th, t) => engineInstance.trigger100kEvent(th, t),
    handle100kEventSuccess: (th, pts) => engineInstance.handle100kEventSuccess(th, pts),
    handle100kEventFailure: (th, r) => engineInstance.handle100kEventFailure(th, r),
    state:        engineInstance.state,
    eventBus:     engineInstance.eventBus,
    engine:       engineInstance
};

window.GameState = GameState;

document.addEventListener('DOMContentLoaded', () => GameState.init());
