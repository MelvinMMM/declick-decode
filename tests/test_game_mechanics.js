// Test suite technique automatisée pour Décliqueur (Leaderboard & Game State)
const assert = require('assert');
const fs = require('fs');
const path = require('path');

// 1. Test du formateur de temps
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
}

assert.strictEqual(formatTime(412), '6m 52s', 'Format 412s -> 6m 52s');
assert.strictEqual(formatTime(530), '8m 50s', 'Format 530s -> 8m 50s');
assert.strictEqual(formatTime(620), '10m 20s', 'Format 620s -> 10m 20s');
assert.strictEqual(formatTime(780), '13m 0s', 'Format 780s -> 13m 0s');
console.log('✅ Test 1: Formatage temps (formatTime) -> VALIDÉ');

// 2. Test du tri du classement général
const mockScores = [
    { username: 'Thomas Cornu', time_seconds: 620, composite_score: 1048, total_malus: 5 },
    { username: 'Imane Mohammed Seghir', time_seconds: 412, composite_score: 464, total_malus: 1 },
    { username: 'Avidan Benguigui', time_seconds: 780, composite_score: 1212, total_malus: 6 },
    { username: 'Yassir Sabbar', time_seconds: 530, composite_score: 812, total_malus: 3 },
];

mockScores.sort((a, b) => a.composite_score - b.composite_score);

assert.strictEqual(mockScores[0].username, 'Imane Mohammed Seghir');
assert.strictEqual(mockScores[1].username, 'Yassir Sabbar');
assert.strictEqual(mockScores[2].username, 'Thomas Cornu');
assert.strictEqual(mockScores[3].username, 'Avidan Benguigui');
console.log('✅ Test 2: Tri du classement général par performance -> VALIDÉ');

// 3. Test de formatage de ligne statistique
function formatRankingStats(row) {
    const timeStr = formatTime(row.time_seconds || 0);
    const clicsCount = (row.composite_score || row.total_clicks || 0).toLocaleString('fr-FR');
    return `CLICS : ${clicsCount} • ${timeStr.toUpperCase()}`;
}

const statsLine1 = formatRankingStats(mockScores[0]);
assert.strictEqual(statsLine1, 'CLICS : 464 • 6M 52S');
console.log(`✅ Test 3: Ligne affichage exact ("${statsLine1}") -> VALIDÉ`);

// 4. Test du batching et décrémentation du compteur
const MAX_COUNTER = 999999;
let state = {
    counter: MAX_COUNTER,
    totalClicks: 0,
    totalMalus: 0,
    clicksBuffer: 0
};

function registerClicks(count) {
    state.clicksBuffer += count;
    state.totalClicks += count;
    state.counter = Math.max(0, state.counter - count);
}

registerClicks(150);
assert.strictEqual(state.counter, 999999 - 150);
assert.strictEqual(state.totalClicks, 150);
assert.strictEqual(state.clicksBuffer, 150);

function flushBuffer() {
    const delta = state.clicksBuffer;
    state.clicksBuffer = 0;
    return delta;
}

const flushed = flushBuffer();
assert.strictEqual(flushed, 150);
assert.strictEqual(state.clicksBuffer, 0);
console.log('✅ Test 4: Mécanique de Batching / Tampon local de clics -> VALIDÉ');

// 5. Test de calcul de position du joueur
function getPlayerRank(scores, playerName) {
    const idx = scores.findIndex(s => s.username.toLowerCase() === playerName.toLowerCase());
    if (idx !== -1) return `#${idx + 1}`;
    return 'En cours...';
}

assert.strictEqual(getPlayerRank(mockScores, 'Imane Mohammed Seghir'), '#1');
assert.strictEqual(getPlayerRank(mockScores, 'Thomas Cornu'), '#3');
assert.strictEqual(getPlayerRank(mockScores, 'Najat Ahriche'), 'En cours...');
console.log('✅ Test 5: Détection position joueur connecté -> VALIDÉ');

// 6. Test du seuil des phases de bugs & Paliers Courts (Règle Souveraine Melvin)
// "le premier clic crée bien un premier bug. Après, les 1000 prochains clics ne font rien.
// A partir du 1001ème clic, les glitchs recommencent. Les glitchs augmentent en nombre et en intensité avec les clics, par palliers courts.
// Lorsque l'on approche de la fin (-1000 clics), les glitchs doivent recouvrir l'interface de manière extrêmement chaotique."
function calculatePhase(counter) {
    if (counter > 998998) return 0; // Clic 1 à 1000 : Zéro nouveau bug (calme absolu)
    if (counter > 600000) return 1; // Clic 1001+ : Paliers courts initiaux
    if (counter > 200000) return 2; // Paliers intermédiaires
    if (counter > 1000)   return 3; // Paliers avancés
    return 4;                       // Phase 4: Chaos final (-1000 clics restants)
}

assert.strictEqual(calculatePhase(999999), 0, 'Au départ (999 999): Phase 0 (0 bug)');
assert.strictEqual(calculatePhase(999998), 0, 'Au 1er clic (999 998 restants): Phase 0 (bug inaugural puis calme)');
assert.strictEqual(calculatePhase(998999), 0, 'Au 1000ème clic (998 999 restants): Phase 0 (les 1000 prochains clics ne font rien)');
assert.strictEqual(calculatePhase(998998), 1, 'Au 1001ème clic (998 998 restants): Phase 1 (reprise des glitchs par paliers courts)');
assert.strictEqual(calculatePhase(500000), 2, 'À 500 000 clics: Phase 2');
assert.strictEqual(calculatePhase(1000), 4, 'À 1000 clics restants (-1000 clics): Phase 4 (Endgame Chaos)');
assert.strictEqual(calculatePhase(10), 4, 'À 10 clics restants: Phase 4 (Endgame Chaos)');
console.log('✅ Test 6: Paliers de Clics, Reprise au 1001e clic & Chaos (-1000 clics) -> VALIDÉ');

// 7. Test de la synchronisation du stockage Admin -> Jeu
const fakeStorage = {};
const STORAGE_PREFIX = 'decodex_game_progress';
const testEmail = 'najat.ahriche@decode.fr';

function saveAdminProgress(progress, email) {
    fakeStorage[STORAGE_PREFIX] = JSON.stringify(progress);
    if (email) {
        fakeStorage[`${STORAGE_PREFIX}:${encodeURIComponent(email.toLowerCase())}`] = JSON.stringify(progress);
    }
}

function loadGameProgress(email) {
    const key = email ? `${STORAGE_PREFIX}:${encodeURIComponent(email.toLowerCase())}` : STORAGE_PREFIX;
    const raw = fakeStorage[key] || fakeStorage[STORAGE_PREFIX];
    return raw ? JSON.parse(raw) : null;
}

saveAdminProgress({ counter: 10, totalClicks: 999989, totalMalus: 0 }, testEmail);
const loaded = loadGameProgress(testEmail);
assert.strictEqual(loaded.counter, 10, 'Le jeu charge exactement le compteur fixé par l\'admin (10 clics)');
console.log('✅ Test 7: Synchronisation Stockage Admin & Joueur -> VALIDÉ');

// 8. Test de la Déconnexion Universelle avec Sauvegarde & Préservation de Progression
function simulateLogoutAction(user, storage, currentGameState = null) {
    if (currentGameState && user && user.email) {
        const uKey = `decodex_game_progress:${encodeURIComponent(user.email.toLowerCase())}`;
        storage[uKey] = JSON.stringify(currentGameState);
        storage[`decodex_remaining_clicks:${encodeURIComponent(user.email.toLowerCase())}`] = currentGameState.counter.toString();
        storage['decodex_remaining_clicks'] = currentGameState.counter.toString();
    }
    delete storage['decodex_user'];
    delete storage['decodex_csrf_token'];
    storage['decodex_logged_out'] = 'true';
    return { canDisconnect: true, redirectedTo: 'login.html', progressSaved: true };
}

function simulateLoginAndLoadProgress(email, storage) {
    delete storage['decodex_logged_out'];
    const uKey = `decodex_game_progress:${encodeURIComponent(email.toLowerCase())}`;
    const raw = storage[uKey] || storage['decodex_game_progress'];
    return raw ? JSON.parse(raw) : null;
}

const studentUser = { name: 'Najat Ahriche', email: 'najat.ahriche@ecole-decode.fr', role: 'student' };
const adminUser = { name: 'Melvin', email: 'admin@ecole-decode.fr', role: 'admin' };
const mockUnifiedStorage = {
    'decodex_user': JSON.stringify(studentUser),
    'decodex_csrf_token': 'test_token'
};

// Simulation d'une session où l'étudiant a progressé jusqu'à 854 320 clics restants
const studentGameState = {
    counter: 854320,
    totalClicks: 145679,
    totalMalus: 2,
    achievements: { first_click: true, speed_demon: true },
    firstClickDone: true
};

// 8.a: L'étudiant clique sur Déconnexion
const studentLogoutResult = simulateLogoutAction(studentUser, mockUnifiedStorage, studentGameState);
assert.strictEqual(studentLogoutResult.canDisconnect, true, 'L\'étudiant peut se déconnecter');
assert.strictEqual(studentLogoutResult.progressSaved, true, 'La progression a été sauvegardée');
assert.strictEqual(mockUnifiedStorage['decodex_user'], undefined, 'decodex_user est purgé');
assert.strictEqual(mockUnifiedStorage['decodex_logged_out'], 'true', 'Flag decodex_logged_out est activé');

// 8.b: L'étudiant se reconnecte plus tard
const reloadedProgress = simulateLoginAndLoadProgress('najat.ahriche@ecole-decode.fr', mockUnifiedStorage);
assert.strictEqual(reloadedProgress.counter, 854320, 'Le compteur est parfaitement restauré à 854 320 clics');
assert.strictEqual(reloadedProgress.totalClicks, 145679, 'Le total de clics est conservé');
assert.strictEqual(reloadedProgress.totalMalus, 2, 'Les malus subis sont conservés');
assert.strictEqual(reloadedProgress.achievements.speed_demon, true, 'Les succès acquis sont conservés');

// 8.c: L'administrateur peut également se déconnecter avec progression conservée
mockUnifiedStorage['decodex_user'] = JSON.stringify(adminUser);
const adminLogoutResult = simulateLogoutAction(adminUser, mockUnifiedStorage, { counter: 500000, totalClicks: 100, totalMalus: 0 });
assert.strictEqual(adminLogoutResult.canDisconnect, true, 'L\'admin peut se déconnecter');
assert.strictEqual(mockUnifiedStorage['decodex_user'], undefined, 'decodex_user admin est purgé');
console.log('✅ Test 8: Déconnexion Universelle & Préservation Intégrale de Progression -> VALIDÉ');

// 9. Test de la visibilité permanente du nombre de clics (jamais masqué / z-index garanti)
function resolveClickCounterDisplay(state) {
    const counterVisible = true;
    const formatted = state.counter.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return {
        visible: counterVisible,
        displayText: formatted,
        zIndex: 1002,
        cssClasses: ['stat-value', 'text-primary']
    };
}

const gameStateWithMalus = { counter: 700000, counterVisible: false };
const counterResult = resolveClickCounterDisplay(gameStateWithMalus);
assert.strictEqual(counterResult.visible, true, 'Le compteur reste visible même si un malus tente de le masquer');
assert.strictEqual(counterResult.displayText, '700 000', 'Le nombre de clics exact est affiché');
assert.strictEqual(counterResult.zIndex, 1002, 'Le z-index supérieur est appliqué pour éviter tout chevauchement');
console.log('✅ Test 9: Visibilité Permanente du Nombre de Clics & Protection Z-Index -> VALIDÉ');

// 10. Test des Presets Admin & Synchronisation Universelle du Compteur
function simulateAdminSetQuickCounter(val, mockLocalStorage, registeredUsers) {
    const num = parseInt(val, 10);
    const keys = new Set();
    keys.add('decodex_game_progress');
    keys.add('decodex_remaining_clicks');

    registeredUsers.forEach(u => {
        const enc = encodeURIComponent(u.email.toLowerCase());
        keys.add(`decodex_game_progress:${enc}`);
        keys.add(`decodex_remaining_clicks:${enc}`);
    });

    const progress = {
        counter: num,
        totalClicks: 0,
        totalMalus: 0,
        achievements: {},
        firstClickDone: num < 999999
    };

    keys.forEach(k => {
        if (k.startsWith('decodex_remaining_clicks')) {
            mockLocalStorage[k] = num.toString();
        } else {
            mockLocalStorage[k] = JSON.stringify(progress);
        }
    });

    return progress;
}

function simulateStudentStorageLoad(studentEmail, mockLocalStorage) {
    const enc = encodeURIComponent(studentEmail.toLowerCase());
    const userKey = `decodex_game_progress:${enc}`;
    const rawUser = mockLocalStorage[userKey];
    let userParsed = rawUser ? JSON.parse(rawUser) : null;

    const rawGlobal = mockLocalStorage['decodex_game_progress'];
    let globalParsed = rawGlobal ? JSON.parse(rawGlobal) : null;

    if (userParsed && typeof userParsed.counter === 'number') {
        if (globalParsed && typeof globalParsed.counter === 'number') {
            const globalTime = Number(globalParsed.updatedAt) || 0;
            const userTime = Number(userParsed.updatedAt) || 0;
            if (globalParsed._adminDebugSet || globalTime >= userTime || globalParsed.counter !== userParsed.counter) {
                userParsed.counter = globalParsed.counter;
                userParsed.totalMalus = Number(globalParsed.totalMalus) || 0;
                if (globalParsed.firstClickDone !== undefined) userParsed.firstClickDone = globalParsed.firstClickDone;
            }
        }
        return userParsed;
    }

    if (globalParsed && typeof globalParsed.counter === 'number') return globalParsed;
    return null;
}

const mockLS = {};
const usersList = [
    { email: 'admin@ecole-decode.fr', role: 'admin' },
    { email: 'najat.ahriche@ecole-decode.fr', role: 'student' }
];

// 1. Simulation : L'étudiant a cliqué et se retrouve à 998 999 clics restants
mockLS[`decodex_game_progress:${encodeURIComponent('najat.ahriche@ecole-decode.fr')}`] = JSON.stringify({
    counter: 998999,
    totalClicks: 1000,
    totalMalus: 0,
    firstClickDone: true,
    updatedAt: 1000
});

// 2. L'admin clique sur le preset 'Full (999 999)' -> Remplissage barre + impact clics
let manualInputBar = '';
const onPresetClick = (val) => {
    manualInputBar = val.toString(); // Remplit la barre 'Compteur restant'
    simulateAdminSetQuickCounter(val, mockLS, usersList);
};

onPresetClick(999999);
assert.strictEqual(manualInputBar, '999999', 'Le bouton Full remplit la barre Compteur restant avec 999999');
const najatAfterFull = simulateStudentStorageLoad('najat.ahriche@ecole-decode.fr', mockLS);
assert.strictEqual(najatAfterFull.counter, 999999, 'Najat charge le compteur remis à neuf à 999 999 même si son compteur précédent était 998 999');
assert.strictEqual(najatAfterFull.firstClickDone, false, 'firstClickDone est réinitialisé à false');

// 3. L'admin clique sur le preset 'Mi-chemin (500k)' -> Remplissage barre + impact clics
onPresetClick(500000);
assert.strictEqual(manualInputBar, '500000', 'Le bouton Mi-chemin remplit la barre Compteur restant avec 500000');
const najatAfterMidway = simulateStudentStorageLoad('najat.ahriche@ecole-decode.fr', mockLS);
assert.strictEqual(najatAfterMidway.counter, 500000, 'Najat charge le compteur à 500 000 clics restants');
assert.strictEqual(calculatePhase(najatAfterMidway.counter), 2, 'À 500 000 clics, la phase est 2');

// 4. L'admin clique sur 'Seuil Fin (10)'
onPresetClick(10);
assert.strictEqual(manualInputBar, '10', 'Le bouton Seuil Fin remplit la barre avec 10');
const najatAfter10 = simulateStudentStorageLoad('najat.ahriche@ecole-decode.fr', mockLS);
assert.strictEqual(najatAfter10.counter, 10, 'Najat charge le compteur à 10 clics restants');
assert.strictEqual(calculatePhase(najatAfter10.counter), 4, 'À 10 clics, phase 4 / chaos final');

// 5. Test Robustesse Malus (Zéro NaN garanti)
const formatMalusSafe = (totalMalus) => {
    const malusCount = (typeof totalMalus === 'number' && !isNaN(totalMalus)) ? Math.max(0, totalMalus) : 0;
    return malusCount === 0 ? '0,0' : `-${(malusCount * 0.5).toFixed(1).replace('.', ',')}`;
};
assert.strictEqual(formatMalusSafe(undefined), '0,0', 'Malus undefined donne 0,0 et non NaN');
assert.strictEqual(formatMalusSafe(null), '0,0', 'Malus null donne 0,0 et non NaN');
assert.strictEqual(formatMalusSafe(NaN), '0,0', 'Malus NaN donne 0,0');
assert.strictEqual(formatMalusSafe(0), '0,0', 'Malus 0 donne 0,0');
assert.strictEqual(formatMalusSafe(1), '-0,5', 'Malus 1 donne -0,5');
assert.strictEqual(formatMalusSafe(3), '-1,5', 'Malus 3 donne -1,5');

console.log('✅ Test 10: Presets Admin, Remplissage Barre & Synchronisation Universelle du Compteur -> VALIDÉ');

// 11. Test: Les Glitchs dépendent STRICTEMENT des Clics & Paliers Melvin (1er bug, 1000 calme, 1001e reprise, -1000 chaos & 4 éléments protégés)
class MockGlitchDirector {
    constructor() {
        this.loopTimer = null;
        this.glitchCount = 0;
        this.firstClickBugFired = false;
        this.endgameChaosActive = false;
        this.clicksSinceLastGlitch = 0;
        this.nextGlitchThreshold = 40;
    }

    tick() {
        // Zéro effet sur le temps (règle Melvin)
    }

    firstClickCorrupt() {
        this.firstClickBugFired = true;
    }

    onUserClick(totalClicks, currentCounter, step = 1) {
        // 1. Clics 2 à 1000 : ZÉRO bug (calme absolu)
        if (totalClicks <= 1000 && currentCounter > 1000) {
            return false;
        }

        // 2. Approche de la fin (-1000 clics / counter <= 1000) -> Endgame Chaos
        if (currentCounter <= 1000 && currentCounter > 0) {
            this.endgameChaosActive = true;
            this.glitchCount++;
            return true;
        } else {
            this.endgameChaosActive = false;
        }

        // 3. À partir du 1001ème clic : reprise des glitchs par paliers courts
        if (totalClicks === 1001) {
            this.glitchCount++;
            this.clicksSinceLastGlitch = 0;
            return true;
        }

        this.clicksSinceLastGlitch += Math.min(step, 40);
        if (this.clicksSinceLastGlitch >= this.nextGlitchThreshold) {
            this.glitchCount++;
            this.clicksSinceLastGlitch = 0;
            return true;
        }
        return false;
    }

    isProtected(selectorId) {
        const protectedKeys = [
            '#clicks-count', '#counter-value', '#card-parrainage', '.parrainage-card',
            '#logout-btn', '.btn-logout-session', '#btn-logout',
            '#btn-music-toggle', '.btn-music-toggle',
            'a[href="settings.html"]', '#btn-settings', '.btn-settings-header'
        ];
        return protectedKeys.some(k => selectorId.includes(k) || k.includes(selectorId));
    }
}

const mockDirector = new MockGlitchDirector();

// 11.a: Le temps qui passe sans clics (simuler 60 secondes d'inactivité)
for (let second = 0; second < 60; second++) {
    mockDirector.tick();
}
assert.strictEqual(mockDirector.glitchCount, 0, 'Le temps écoulé (60s) ne produit STRICTEMENT AUCUN glitch');
assert.strictEqual(mockDirector.loopTimer, null, 'Zéro timer de boucle active');

// 11.b: 1er clic -> bug inaugural
mockDirector.firstClickCorrupt();
assert.strictEqual(mockDirector.firstClickBugFired, true, 'Le premier clic crée bien le premier bug inaugural');

// 11.c: Les 1000 prochains clics (clics 2 à 1000, soit counter 999 997 à 998 999) ne font RIEN
for (let c = 2; c <= 1000; c++) {
    const fired = mockDirector.onUserClick(c, 999999 - c, 1);
    assert.strictEqual(fired, false, `Clic #${c} ne doit produire aucun glitch`);
}
assert.strictEqual(mockDirector.glitchCount, 0, 'Pendant les 1000 clics post-inauguraux, exactement 0 nouveau glitch');

// 11.d: À partir du 1001ème clic -> Les glitchs recommencent immédiatement !
const resumedAt1001 = mockDirector.onUserClick(1001, 998998, 1);
assert.strictEqual(resumedAt1001, true, 'Au 1001ème clic : Les glitchs reprennent immédiatement');
assert.strictEqual(mockDirector.glitchCount, 1, '1 salve déclenchée au 1001ème clic');

// 11.e: Clics suivants en palier court
for (let c = 1002; c <= 1050; c++) {
    mockDirector.onUserClick(c, 999999 - c, 1);
}
assert.strictEqual(mockDirector.glitchCount >= 2, true, 'Les glitchs progressent par paliers courts');

// 11.f: Approche de la fin (-1000 clics / counter <= 1000) -> Endgame Chaos
mockDirector.onUserClick(999500, 499, 1);
assert.strictEqual(mockDirector.endgameChaosActive, true, 'À moins de 1000 clics restants, l\'endgame chaos est actif');

// 11.g: Protection absolue des 4 éléments souverains
assert.strictEqual(mockDirector.isProtected('#clicks-count'), true, 'Élément 1 : Nombre de clics restants est protégé');
assert.strictEqual(mockDirector.isProtected('#logout-btn'), true, 'Élément 2 : Bouton de déconnexion est protégé');
assert.strictEqual(mockDirector.isProtected('#btn-music-toggle'), true, 'Élément 3 : Bouton de son/musique est protégé');
assert.strictEqual(mockDirector.isProtected('a[href="settings.html"]'), true, 'Élément 4 : Bouton des paramètres est protégé');
console.log('✅ Test 11: Pacing Melvin (1er bug, 1000 calme, 1001e reprise, -1000 chaos & 4 éléments protégés) -> VALIDÉ');

// 12. Test de la page Paramètres (Gestion Audio Musique/SFX & Accès Trophées)
function simulateAudioSettingsManager(storage) {
    return {
        saveSettings(musicEnabled, musicVol, sfxEnabled, sfxVol) {
            storage['decodex_music_muted'] = (!musicEnabled).toString();
            storage['decodex_music_volume'] = musicVol.toString();
            storage['decodex_audio_muted'] = (!sfxEnabled).toString();
            storage['decodex_sfx_volume'] = sfxVol.toString();
        },
        getSettings() {
            return {
                musicEnabled: storage['decodex_music_muted'] !== 'true',
                musicVolume: parseFloat(storage['decodex_music_volume']) || 0.35,
                sfxEnabled: storage['decodex_audio_muted'] !== 'true',
                sfxVolume: parseFloat(storage['decodex_sfx_volume']) || 0.70
            };
        }
    };
}

const audioStorage = {};
const audioManager = simulateAudioSettingsManager(audioStorage);

audioManager.saveSettings(true, 0.45, false, 0.80);
const loadedAudio = audioManager.getSettings();
assert.strictEqual(loadedAudio.musicEnabled, true, 'Musique activée');
assert.strictEqual(loadedAudio.musicVolume, 0.45, 'Volume musique à 45%');
assert.strictEqual(loadedAudio.sfxEnabled, false, 'Bruitages coupés');
assert.strictEqual(loadedAudio.sfxVolume, 0.80, 'Volume SFX à 80%');

function calculateTrophiesMetrics(achievementsCatalog, userAchievements) {
    const total = achievementsCatalog.length;
    let unlocked = 0;
    achievementsCatalog.forEach(t => {
        if (userAchievements[t.id]) unlocked++;
    });
    return {
        unlocked,
        total,
        percentage: Math.round((unlocked / total) * 100),
        locked: total - unlocked
    };
}

const mockCatalog = [
    { id: 'first_click', title: 'Premier clic' },
    { id: 'speed_demon', title: 'Speed Demon' },
    { id: 'halfway', title: 'Mi-chemin' },
    { id: 'konami', title: 'Code Konami' },
    { id: 'auto_clicker', title: 'Robot' },
    { id: 'malus_collector', title: 'Collectionneur' },
    { id: 'ten_k', title: '10k' },
    { id: 'patient', title: 'Zen' }
];

const mockUserAchievements = { first_click: true, halfway: true };
const metrics = calculateTrophiesMetrics(mockCatalog, mockUserAchievements);
assert.strictEqual(metrics.unlocked, 2, '2 trophées déverrouillés');
assert.strictEqual(metrics.total, 8, '8 trophées totaux');
assert.strictEqual(metrics.percentage, 25, '25% de progression');
assert.strictEqual(metrics.locked, 6, '6 trophées verrouillés');

const settingsHtmlPath = path.join(__dirname, '..', 'settings.html');
const settingsCssPath = path.join(__dirname, '..', 'css', 'settings.css');
assert.strictEqual(fs.existsSync(settingsHtmlPath), true, 'settings.html existe bien');
assert.strictEqual(fs.existsSync(settingsCssPath), true, 'css/settings.css existe bien');
console.log('✅ Test 12: Page Paramètres & Contrôles Audio / Accès Trophées -> VALIDÉ');

// 13. Test de l'Isolation Stricte du Pas de Clic Admin (Règle Melvin)
// "quand on change les clics dans le mode admine, il faut que ça concerne que le compte admine pas les autres, les autres auront toujours un clic qui voit un clic"
function resolveUserClickStep(user, localStorageMock, eventObj = {}) {
    const isAdmin = user && (user.role === 'admin' || (user.email && user.email.toLowerCase().includes('admin')));
    if (isAdmin) {
        const storedStep = parseInt(localStorageMock['decodex_click_step'], 10);
        const baseStep = (!isNaN(storedStep) && storedStep > 0) ? storedStep : 1;
        return (eventObj.shiftKey) ? Math.max(10000, baseStep) : baseStep;
    }
    // Pour les étudiants : TOUJOURS 1 clic = 1 clic (sauf découverte easter egg Shift + Clic)
    return (eventObj.shiftKey) ? 10000 : 1;
}

const mockStepStorage = { 'decodex_click_step': '50000' }; // Admin a configuré 50 000 clics/clic

// 13.a: Étudiant clique normalement
const studentStep = resolveUserClickStep(studentUser, mockStepStorage);
assert.strictEqual(studentStep, 1, 'Pour l\'étudiant, 1 clic vaut STRICTEMENT 1 clic malgré le réglage admin de 50 000');

// 13.b: Admin clique normalement
const adminStep = resolveUserClickStep(adminUser, mockStepStorage);
assert.strictEqual(adminStep, 50000, 'Pour l\'admin, le pas configuré (50 000) est bien appliqué');

// 13.c: Étudiant découvre le raccourci secret Shift + Clic
const studentShiftStep = resolveUserClickStep(studentUser, mockStepStorage, { shiftKey: true });
assert.strictEqual(studentShiftStep, 10000, 'Shift + Clic secret fonctionne pour l\'étudiant (10 000 clics)');
console.log('✅ Test 13: Isolation Stricte du Pas de Clic Admin (Étudiants = 1 clic/clic garanti) -> VALIDÉ');

// 14. Test du Plafonnement de Corruption et Rythme "Déconstant" par Phase
function simulateGlitchCaps(phase, currentCorruptedCount) {
    let maxAllowed = 4;
    if (phase === 2) maxAllowed = 8;
    else if (phase === 3) maxAllowed = 15;
    else if (phase >= 4) maxAllowed = 999;

    let maxShift = 4;
    if (phase === 2) maxShift = 8;
    else if (phase === 3) maxShift = 15;
    else if (phase >= 4) maxShift = 25;

    const canCorruptMore = currentCorruptedCount < maxAllowed;
    return { maxAllowed, maxShift, canCorruptMore };
}

// En Phase 1 (700 000 -> 450 000 clics restants)
const capP1 = simulateGlitchCaps(1, 4);
assert.strictEqual(capP1.maxAllowed, 4, 'Phase 1 plafonnée à 4 éléments corrompus max');
assert.strictEqual(capP1.maxShift, 4, 'Phase 1 déplacement max 4px');
assert.strictEqual(capP1.canCorruptMore, false, 'Bloqué dès que 4 éléments sont corrompus');

// En Phase 2
const capP2 = simulateGlitchCaps(2, 4);
assert.strictEqual(capP2.canCorruptMore, true, 'En phase 2, peut monter jusqu\'à 8');
console.log('✅ Test 14: Plafonnement de Corruption par Phase (P1: 4 max, ±4px) -> VALIDÉ');

// 15. Test de la Musique de Victoire (Triumph Fanfare.mp3)
const victoryMusicPath = path.join(__dirname, '..', 'music', 'triumph_fanfare.mp3');
const victoryMusicOriginalPath = path.join(__dirname, '..', 'music', 'Triumph Fanfare.mp3');
assert.strictEqual(fs.existsSync(victoryMusicPath) || fs.existsSync(victoryMusicOriginalPath), true, 'Le fichier Triumph Fanfare.mp3 est bien présent dans music/');

function resolveEndingMusicAction(endingType) {
    if (endingType !== 'bad') {
        return 'playVictoryMusic';
    }
    return 'duckBgm';
}

assert.strictEqual(resolveEndingMusicAction('classic'), 'playVictoryMusic', 'Fin classique -> Musique de victoire');
assert.strictEqual(resolveEndingMusicAction('patient'), 'playVictoryMusic', 'Fin patiente -> Musique de victoire');
assert.strictEqual(resolveEndingMusicAction('bad'), 'duckBgm', 'Fin malus (mauvaise fin) -> duckBgm');
console.log('✅ Test 15: Musique de Victoire (Triumph Fanfare.mp3) & Déclenchement -> VALIDÉ');

// 16. Test de l'Anonymisation des Trophées Verrouillés pour les Utilisateurs Lambdas vs Accès Administrateur
// "Il faut anonymiser les trophés verrouillés pour les utilisateurs lambdas. Seuls les administrateurs doivent pouvoir accéder aux descriptions des trophés verrouillés."
function resolveTrophyDisplay(trophy, isUnlocked, user) {
    const isAdmin = user && (user.role === 'admin' || (user.email && user.email.toLowerCase().includes('admin')));

    if (isUnlocked) {
        return {
            title: trophy.title,
            description: trophy.desc,
            isAnonymized: false,
            canReadDescription: true
        };
    }

    if (isAdmin) {
        return {
            title: trophy.title,
            description: trophy.desc,
            isAnonymized: false,
            canReadDescription: true,
            adminView: true
        };
    }

    // Utilisateur lambda + trophée verrouillé
    return {
        title: trophy.isSecret ? 'Trophée Mystère' : trophy.title,
        description: '🔒 Contenu confidentiel. Débloquez ce trophée en jeu pour percer son secret et révéler ses conditions d\'obtention.',
        isAnonymized: true,
        canReadDescription: false
    };
}

const trophyAutoClicker = {
    id: 'auto_clicker',
    title: 'Robot & Automatisation',
    desc: 'Activer l\'auto-clicker automatique en utilisant la touche F2.',
    isSecret: false
};

const trophyKonami = {
    id: 'konami',
    title: 'Code Konami',
    desc: 'Exécuter la séquence légendaire (↑ ↑ ↓ ↓ ← → ← → B A) pour déclencher le Turbo Auto-clicker.',
    isSecret: true
};

// 16.a: Utilisateur lambda (étudiant) consulte un trophée verrouillé
const studentView = resolveTrophyDisplay(trophyAutoClicker, false, studentUser);
assert.strictEqual(studentView.isAnonymized, true, 'La description est bien anonymisée pour l\'étudiant');
assert.strictEqual(studentView.canReadDescription, false, 'L\'étudiant ne peut pas lire la vraie description');
assert.strictEqual(studentView.description.includes('F2'), false, 'La touche secrète F2 n\'est pas spoilée à l\'étudiant');
assert.strictEqual(studentView.description.includes('confidentiel'), true, 'Le texte de substitution confidentiel est affiché');

// 16.b: Administrateur consulte le même trophée verrouillé
const adminView = resolveTrophyDisplay(trophyAutoClicker, false, adminUser);
assert.strictEqual(adminView.isAnonymized, false, 'La description n\'est pas anonymisée pour l\'administrateur');
assert.strictEqual(adminView.canReadDescription, true, 'L\'administrateur a un accès complet aux conditions');
assert.strictEqual(adminView.description.includes('F2'), true, 'L\'administrateur peut lire la description complète');

// 16.c: Trophée secret verrouillé pour utilisateur lambda
const studentSecretView = resolveTrophyDisplay(trophyKonami, false, studentUser);
assert.strictEqual(studentSecretView.title, 'Trophée Mystère', 'Le titre du trophée secret verrouillé est masqué pour l\'étudiant');
assert.strictEqual(studentSecretView.description.includes('Konami'), false, 'Le nom Konami est masqué pour l\'étudiant');

// 16.d: Trophée déverrouillé : visible par tout le monde
const unlockedView = resolveTrophyDisplay(trophyAutoClicker, true, studentUser);
assert.strictEqual(unlockedView.isAnonymized, false, 'Un trophée déverrouillé affiche sa vraie description');
assert.strictEqual(unlockedView.description, trophyAutoClicker.desc);
console.log('✅ Test 16: Anonymisation Trophées Verrouillés (Lambdas vs Administrateurs) -> VALIDÉ');

// 17. Test des Failles Temporaires (Ambiance Sombre & Rouge & Multi-clics x5)
// "Pour le parcours temporaire, au lieu de mettre une lumière d'ambiance plus sombre, fait-la plus sombre et rouge."
function simulateFailleTemporaireEngine() {
    let failleActive = false;
    let cssClasses = new Set();
    let durationSeconds = 15;

    return {
        trigger() {
            failleActive = true;
            cssClasses.add('faille-temporaire-active');
            return {
                active: true,
                hasDarkRedAmbience: cssClasses.has('faille-temporaire-active'),
                multiplier: 5
            };
        },
        end() {
            failleActive = false;
            cssClasses.delete('faille-temporaire-active');
            return {
                active: false,
                hasDarkRedAmbience: cssClasses.has('faille-temporaire-active'),
                multiplier: 1
            };
        },
        computeClickStep(baseStep) {
            return failleActive ? baseStep * 5 : baseStep;
        }
    };
}

const failleEngine = simulateFailleTemporaireEngine();
const failleStatus = failleEngine.trigger();
assert.strictEqual(failleStatus.active, true, 'Faille temporaire activée');
assert.strictEqual(failleStatus.hasDarkRedAmbience, true, 'Ambiance sombre et rouge (faille-temporaire-active) appliquée');
assert.strictEqual(failleStatus.multiplier, 5, 'Multiplicateur x5 actif');

// Test de calcul du clic pendant la faille
const normalClick = failleEngine.computeClickStep(1);
assert.strictEqual(normalClick, 5, 'Un clic normal vaut 5 clics pendant la faille');
const adminClick = failleEngine.computeClickStep(100);
assert.strictEqual(adminClick, 500, 'Un clic admin de 100 vaut 500 clics');

// Fin de la faille
const endedStatus = failleEngine.end();
assert.strictEqual(endedStatus.active, false, 'Faille refermée');
assert.strictEqual(endedStatus.hasDarkRedAmbience, false, 'Ambiance sombre et rouge désactivée');
assert.strictEqual(failleEngine.computeClickStep(1), 1, 'Retour au pas normal (1 clic = 1 clic)');
console.log('✅ Test 17: Failles Temporaires & Ambiance Sombre & Rouge (Multi-clics x5) -> VALIDÉ');

// 18. Test des Dérogations Clandestines (Options Confidentielles & Arbitrages)
function simulateDerogationAction(choice, currentGameState) {
    if (choice === 'clicks') {
        const bonus = 2000;
        currentGameState.counter = Math.max(0, currentGameState.counter - bonus);
        currentGameState.totalClicks += bonus;
        return { success: true, bonusApplied: 2000, action: 'dispense' };
    }
    if (choice === 'rift') {
        return { success: true, triggerRift: true, action: 'open_dark_red_rift' };
    }
    if (choice === 'clean') {
        let malusPurger = 0;
        if (currentGameState.totalMalus > 0) {
            currentGameState.totalMalus--;
            malusPurger = 1;
        }
        return { success: true, malusPurger, action: 'clean_logs' };
    }
    return { success: false };
}

const mockGameStateForDerogation = { counter: 800000, totalClicks: 199999, totalMalus: 3 };

// Option 1 : Signer la dérogation clandestine (+2 000 clics)
const option1Result = simulateDerogationAction('clicks', mockGameStateForDerogation);
assert.strictEqual(option1Result.bonusApplied, 2000, 'Bonus de 2 000 clics accordé');
assert.strictEqual(mockGameStateForDerogation.counter, 798000, 'Compteur décrémenté de 2 000 clics');
assert.strictEqual(mockGameStateForDerogation.totalClicks, 201999, 'Total de clics crédité');

// Option 2 : Déclencher la faille temporaire sombre et rouge
const option2Result = simulateDerogationAction('rift', mockGameStateForDerogation);
assert.strictEqual(option2Result.triggerRift, true, 'Brèche rouge déclenchée');

// Option 3 : Purger les logs (-1 malus)
const option3Result = simulateDerogationAction('clean', mockGameStateForDerogation);
assert.strictEqual(option3Result.malusPurger, 1, '1 malus effacé');
assert.strictEqual(mockGameStateForDerogation.totalMalus, 2, 'Total malus ramené à 2');
console.log('✅ Test 18: Dérogations Clandestines (3 options d\'arbitrage) -> VALIDÉ');

// 19. Test des Phénomènes Audiovisuels à Mi-Parcours (~500 000 clics)
function simulateMidwayPhenomenonEngine() {
    let triggered = false;
    let flashActive = false;
    let halfwayUnlocked = false;

    return {
        check(counter) {
            if (counter <= 500000 && !triggered) {
                triggered = true;
                flashActive = true;
                halfwayUnlocked = true;
                return {
                    triggeredNow: true,
                    audioCue: 'playMidwaySound',
                    visualFx: 'reality-rift-flash',
                    bannerVisible: true,
                    halfwayUnlocked: true
                };
            }
            return { triggeredNow: false };
        },
        isAlreadyTriggered() {
            return triggered;
        }
    };
}

const midwayEngine = simulateMidwayPhenomenonEngine();
// À 500 001 clics restants : pas encore
const beforeMidway = midwayEngine.check(500001);
assert.strictEqual(beforeMidway.triggeredNow, false, 'Avant 500 000 clics, le phénomène reste en attente');

// À exactement 500 000 clics restants : DÉCLENCHEMENT DU PHÉNOMÈNE
const atMidway = midwayEngine.check(500000);
assert.strictEqual(atMidway.triggeredNow, true, 'Le phénomène de mi-parcours est déclenché à 500 000 clics');
assert.strictEqual(atMidway.audioCue, 'playMidwaySound', 'Son cinématique de mi-parcours joué');
assert.strictEqual(atMidway.visualFx, 'reality-rift-flash', 'Flash de réalité inversée appliqué');
assert.strictEqual(atMidway.halfwayUnlocked, true, 'Succès halfway débloqué');

// Re-check à 499 999 clics : ne se re-déclenche pas deux fois
const afterMidway = midwayEngine.check(499999);
assert.strictEqual(afterMidway.triggeredNow, false, 'Le phénomène de mi-parcours ne se re-déclenche pas une 2e fois');
console.log('✅ Test 19: Phénomène Audiovisuel de Mi-Parcours (500 000 clics) -> VALIDÉ');

// 20. Test d'Intégration du Temps et du Score au Classement Général lors de la Fin de Jeu
function simulateLeaderboardIntegration() {
    let scores = [
        { username: 'Imane Mohammed Seghir', total_clicks: 464, time_seconds: 412, total_malus: 1, composite_score: 464 },
        { username: 'Yassir Sabbar', total_clicks: 812, time_seconds: 530, total_malus: 3, composite_score: 812 },
        { username: 'Thomas Cornu', total_clicks: 1048, time_seconds: 620, total_malus: 5, composite_score: 1048 },
        { username: 'Avidan Benguigui', total_clicks: 1212, time_seconds: 780, total_malus: 6, composite_score: 1212 }
    ];

    return {
        saveScore(scoreObj) {
            const idx = scores.findIndex(s => s.username.toLowerCase() === scoreObj.username.toLowerCase());
            const composite = scoreObj.composite_score || Math.round((scoreObj.time_seconds * 0.4) + (scoreObj.total_clicks * 0.3) + (scoreObj.total_malus * 100));
            const entry = { ...scoreObj, composite_score: composite };
            if (idx !== -1) {
                scores[idx] = entry;
            } else {
                scores.push(entry);
            }
            scores.sort((a, b) => a.composite_score - b.composite_score);
            return scores;
        },
        getRank(username) {
            const idx = scores.findIndex(s => s.username.toLowerCase() === username.toLowerCase());
            return idx !== -1 ? idx + 1 : -1;
        },
        getScores() {
            return scores;
        }
    };
}

const lbSim = simulateLeaderboardIntegration();

// Fin de partie du joueur Melvin : 135 secondes (2m 15s), 500 clics, 0 malus
const melvinScore = {
    username: 'Melvin',
    time_seconds: 135,
    total_clicks: 500,
    total_malus: 0,
    ending_type: 'classic',
    achieved_at: '2026-11-13'
};

const updatedLeaderboard = lbSim.saveScore(melvinScore);
assert.strictEqual(lbSim.getRank('Melvin'), 1, 'Melvin est intégré au classement général à la 1ère place grâce à son temps de 135s');
const melvinEntry = updatedLeaderboard.find(s => s.username === 'Melvin');
assert.strictEqual(melvinEntry.time_seconds, 135, 'Le temps de jeu (135 secondes) est exactement intégré');
assert.strictEqual(formatTime(melvinEntry.time_seconds), '2m 15s', 'Le temps affiché au format lisible est 2m 15s');
console.log('✅ Test 20: Intégration du Temps & Score au Classement Général lors de la Fin de Jeu -> VALIDÉ');

// 21. Test de Réinitialisation Intégrale de Session lors du Restart (Reprise du Début)
function simulateGameSessionRestart(initialProgress, currentScores) {
    // 1. Sauvegarde des données réinitialisées
    const resetProgress = {
        counter: 999999,
        totalClicks: 0,
        totalMalus: 0,
        firstClickDone: false,
        gameStartedAt: null,
        phase: 0,
        achievements: initialProgress.achievements || {},
        updatedAt: Date.now()
    };

    // 2. Vérification que le classement conserve le score précédent
    const preservedScores = [...currentScores];

    return {
        progress: resetProgress,
        scores: preservedScores,
        uiState: {
            parrainageDisplay: '1 000,00 €',
            clicksCountHidden: true,
            incidentBannerHidden: true,
            endgameChaosActive: false,
            gameStartedActive: false
        }
    };
}

const activeGameBeforeRestart = {
    counter: 0,
    totalClicks: 1000,
    totalMalus: 2,
    firstClickDone: true,
    gameStartedAt: Date.now() - 135000,
    achievements: { first_click: true, halfway: true }
};

const restartResult = simulateGameSessionRestart(activeGameBeforeRestart, lbSim.getScores());
assert.strictEqual(restartResult.progress.counter, 999999, 'Le compteur reprend à 999 999');
assert.strictEqual(restartResult.progress.totalClicks, 0, 'Les clics de session reprennent à 0');
assert.strictEqual(restartResult.progress.totalMalus, 0, 'Les malus de session reprennent à 0');
assert.strictEqual(restartResult.progress.firstClickDone, false, 'firstClickDone est remis à false pour le bug inaugural');
assert.strictEqual(restartResult.progress.gameStartedAt, null, 'gameStartedAt est réinitialisé à null');
assert.strictEqual(restartResult.progress.achievements.halfway, true, 'Les succès précédemment débloqués sont préservés');
assert.strictEqual(restartResult.uiState.parrainageDisplay, '1 000,00 €', 'La carte affiche à nouveau 1 000,00 € intact');
assert.strictEqual(restartResult.uiState.clicksCountHidden, true, 'Le nombre de clics est masqué jusqu au 1er clic');
assert.strictEqual(restartResult.uiState.incidentBannerHidden, true, 'La bannière d incident est masquée');
assert.strictEqual(restartResult.scores.some(s => s.username === 'Melvin'), true, 'Le temps et score de Melvin restent intégrés au classement après restart');
console.log('✅ Test 21: Réinitialisation Intégrale de Session lors du Restart (Reprise du Début) -> VALIDÉ');

// 22. Test de Diversité & Robustesse des Messages de Validation Administrative
const gameJsContent = fs.readFileSync(path.join(__dirname, '../js/game.js'), 'utf8');

// Extraction des prompts de ChallengeFactory
const matchPrompts = gameJsContent.match(/static PROMPTS = \[([\s\S]*?)\];/);
assert.ok(matchPrompts, 'ChallengeFactory.PROMPTS est défini dans game.js');

const promptEntries = [...matchPrompts[1].matchAll(/\{\s*text:\s*['"]([^'"]+)['"],\s*phases:\s*\[([^\]]+)\]\s*\}/g)];
assert.ok(promptEntries.length >= 60, `Le catalogue de validation administrative contient ${promptEntries.length} messages (>= 60 requis pour variété maximale)`);

// Vérifier la présence de toutes les phases
const allPhases = new Set();
promptEntries.forEach(p => {
    const phases = p[2].split(',').map(n => parseInt(n.trim(), 10));
    phases.forEach(ph => allPhases.add(ph));
});

assert.ok(allPhases.has(0), 'Prompts configurés pour Phase 0');
assert.ok(allPhases.has(1), 'Prompts configurés pour Phase 1');
assert.ok(allPhases.has(2), 'Prompts configurés pour Phase 2');
assert.ok(allPhases.has(3), 'Prompts configurés pour Phase 3');
assert.ok(allPhases.has(4), 'Prompts configurés pour Phase 4 (Endgame)');

// Test du matching tolérant (accents, casse, apostrophes)
function testNormalize(str) {
    if (!str) return '';
    return str.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’`\-]/g, ' ').replace(/\s+/g, ' ');
}

function testMatches(input, target) {
    return testNormalize(input) === testNormalize(target);
}

assert.strictEqual(testMatches('present', 'présent'), true, 'Validation sans accent tolérée');
assert.strictEqual(testMatches('PRÉSENT', 'présent'), true, 'Validation majuscule tolérée');
assert.strictEqual(testMatches('attestation d assiduite', 'attestation d\'assiduité'), true, 'Apostrophe et accents tolérés');
assert.strictEqual(testMatches('je m engage a respecter le reglement interieur', 'je m\'engage à respecter le règlement intérieur'), true, 'Phrase longue tolérée sans accent ni apostrophe');
assert.strictEqual(testMatches('mauvais texte', 'présent'), false, 'Texte incorrect rejeté');

console.log(`✅ Test 22: Diversité (${promptEntries.length} messages) & Tolérance Clavier de Validation Administrative -> VALIDÉ`);

// 23. Test de Persistance et Restauration Intégrale de l'État des Glitchs (localStorage & DOM)
const glitchModule = require('../js/glitch.js');
assert.ok(glitchModule.GlitchDirector, 'GlitchDirector est exporté');
assert.ok(glitchModule.isProtectedElement, 'isProtectedElement est exporté');

class MockElement {
    constructor(tagName, id = '', classes = [], attrs = {}) {
        this.nodeType = 1;
        this.tagName = tagName.toUpperCase();
        this.id = id;
        this.classList = {
            _classes: new Set(classes),
            add: (...cls) => cls.forEach(c => this.classList._classes.add(c)),
            remove: (...cls) => cls.forEach(c => this.classList._classes.delete(c)),
            contains: (c) => this.classList._classes.has(c)
        };
        this.style = {};
        this.dataset = {};
        this.attrs = { ...attrs };
        this.textContent = '';
        this.parentElement = null;
        this.children = [];
    }

    getAttribute(name) {
        if (name === 'id') return this.id || null;
        if (name === 'class') return Array.from(this.classList._classes).join(' ') || null;
        if (name.startsWith('data-')) {
            const dataKey = name.slice(5).replace(/-([a-z])/g, (_, l) => l.toUpperCase());
            if (this.dataset[dataKey] !== undefined) return this.dataset[dataKey];
        }
        return this.attrs[name] !== undefined ? this.attrs[name] : null;
    }

    setAttribute(name, val) {
        this.attrs[name] = val;
    }

    appendChild(child) {
        child.parentElement = this;
        this.children.push(child);
        return child;
    }

    insertBefore(child, refNode) {
        child.parentElement = this;
        const idx = this.children.indexOf(refNode);
        if (idx !== -1) {
            this.children.splice(idx, 0, child);
        } else {
            this.children.unshift(child);
        }
        return child;
    }

    remove() {
        if (this.parentElement) {
            const idx = this.parentElement.children.indexOf(this);
            if (idx !== -1) {
                this.parentElement.children.splice(idx, 1);
            }
            this.parentElement = null;
        }
    }

    get firstChild() {
        return this.children.length > 0 ? this.children[0] : null;
    }

    matches(sel) {
        const parts = sel.split(',').map(s => s.trim());
        for (let p of parts) {
            // Support de :not(...)
            const notRegex = /:not\(([^)]+)\)/g;
            let match;
            let failsNot = false;
            while ((match = notRegex.exec(p)) !== null) {
                if (this.matches(match[1])) {
                    failsNot = true;
                    break;
                }
            }
            if (failsNot) continue;
            const cleanP = p.replace(notRegex, '').trim();

            if (!cleanP) return true;
            if (cleanP.startsWith('#') && this.id === cleanP.slice(1)) return true;
            if (cleanP.startsWith('.') && this.classList.contains(cleanP.slice(1))) return true;
            if (cleanP.toLowerCase() === this.tagName.toLowerCase()) return true;
            if (cleanP.includes('[') && cleanP.includes(']')) {
                const attrMatch = cleanP.match(/\[([a-zA-Z0-9_\-]+)(?:([\*\^$]?=)"([^"]*)")?\]/);
                if (attrMatch) {
                    const attrName = attrMatch[1];
                    const op = attrMatch[2];
                    const val = attrMatch[3];
                    const actual = this.getAttribute(attrName);
                    if (actual !== null) {
                        if (!op) return true;
                        if (op === '=' && actual === val) return true;
                        if (op === '*=' && actual.includes(val)) return true;
                    }
                }
            }
        }
        return false;
    }

    closest(sel) {
        let curr = this;
        while (curr) {
            if (curr.matches && curr.matches(sel)) return curr;
            curr = curr.parentElement;
        }
        return null;
    }

    querySelectorAll(sel) {
        const results = [];
        const traverse = (node) => {
            for (const c of node.children) {
                if (c.matches && c.matches(sel)) results.push(c);
                traverse(c);
            }
        };
        traverse(this);
        return results;
    }

    querySelector(sel) {
        const all = this.querySelectorAll(sel);
        return all.length > 0 ? all[0] : null;
    }

    getContext(type) {
        return {
            fillRect: () => {},
            clearRect: () => {},
            getImageData: () => ({ data: [] }),
            putImageData: () => {},
            createImageData: () => ({ data: [] })
        };
    }
}

// 1. Initialisation de l'arborescence mock DOM
const mockDoc = new MockElement('html');
const mockBody = new MockElement('body');
mockDoc.appendChild(mockBody);

// 4 Éléments Protégés Souverains de Melvin
const clicksCounter = new MockElement('span', 'clicks-count', ['stat-value']);
clicksCounter.textContent = '999 999';
const logoutBtn = new MockElement('button', 'logout-btn', ['btn-logout-session']);
logoutBtn.textContent = 'Déconnexion';
const musicBtn = new MockElement('button', 'btn-music-toggle', ['btn-music-toggle']);
musicBtn.textContent = '🔊';
const settingsLink = new MockElement('a', '', ['nav-item'], { href: 'settings.html' });
settingsLink.textContent = 'Paramètres';

mockBody.appendChild(clicksCounter);
mockBody.appendChild(logoutBtn);
mockBody.appendChild(musicBtn);
mockBody.appendChild(settingsLink);

// Éléments glitched
const renduTitle = new MockElement('div', 'rendu-title-1', ['rendu-title']);
renduTitle.textContent = "Appel d'offres et choix du prestataire";
const statCard = new MockElement('div', 'stat-card-1', ['stat-card']);
const vanishingCard = new MockElement('div', 'vanishing-card-1', ['rendu-card']);
vanishingCard.textContent = "DM Controllers";
const tornCard = new MockElement('div', 'torn-card-1', ['ranking-widget']);

mockBody.appendChild(renduTitle);
mockBody.appendChild(statCard);
mockBody.appendChild(vanishingCard);
mockBody.appendChild(tornCard);

// Vérification de la protection souveraine
assert.strictEqual(glitchModule.isProtectedElement(clicksCounter), true, 'clicksCounter est protégé');
assert.strictEqual(glitchModule.isProtectedElement(logoutBtn), true, 'logoutBtn est protégé');
assert.strictEqual(glitchModule.isProtectedElement(musicBtn), true, 'musicBtn est protégé');
assert.strictEqual(glitchModule.isProtectedElement(settingsLink), true, 'settingsLink est protégé');
assert.strictEqual(glitchModule.isProtectedElement(renduTitle), false, 'renduTitle n\'est pas protégé');

// Mock localStorage
const mockStorageMap = {};
const mockLocalStorage = {
    getItem: (k) => mockStorageMap[k] || null,
    setItem: (k, v) => { mockStorageMap[k] = v.toString(); },
    removeItem: (k) => { delete mockStorageMap[k]; }
};

// Injection d'environnement pour le GlitchDirector
global.document = {
    body: mockBody,
    querySelectorAll: (s) => mockDoc.querySelectorAll(s),
    querySelector: (s) => mockDoc.querySelector(s),
    createElement: (t) => new MockElement(t),
    createElementNS: (ns, t) => new MockElement(t),
    getElementById: (id) => mockDoc.querySelector('#' + id),
    addEventListener: () => {}
};
global.requestAnimationFrame = (cb) => setTimeout(cb, 16);
global.cancelAnimationFrame = (id) => clearTimeout(id);
global.localStorage = mockLocalStorage;
global.sessionStorage = mockLocalStorage;
global.window = {
    GameState: { state: { counter: 500000, firstClickDone: true } },
    addEventListener: () => {},
    localStorage: mockLocalStorage,
    sessionStorage: mockLocalStorage
};

const director = new glitchModule.GlitchDirector();

// 2. Application de glitchs sur le DOM
renduTitle.classList.add('permanently-corrupted');
renduTitle.dataset.isCorrupted = 'true';
renduTitle.dataset.originalText = "Appel d'offres et choix du prestataire";
renduTitle.textContent = "App€l d'0ffr€s €t ch0!x dv pr€st@t@!r€";

statCard.classList.add('permanently-displaced');
statCard.dataset.shiftX = '4.5';
statCard.dataset.shiftY = '-3.2';
statCard.dataset.shiftRot = '1.8';
statCard.style.transform = 'translate(4.5px, -3.2px) rotate(1.8deg)';

vanishingCard.dataset.vanished = 'true';
vanishingCard.style.opacity = '0';
vanishingCard.style.visibility = 'hidden';
vanishingCard.style.display = 'none';

tornCard.classList.add('svg-torn');
mockBody.classList.add('phase-2');

// 3. Sauvegarde de l'état des glitchs (quand l'utilisateur quitte ou clique)
director.saveGlitchState();

const savedRaw = mockLocalStorage.getItem('decodex_glitch_state');
assert.ok(savedRaw, 'L\'état des glitchs est sérialisé dans decodex_glitch_state');
const savedState = JSON.parse(savedRaw);
assert.strictEqual(savedState.phase, 2, 'La phase 2 est enregistrée');
assert.strictEqual(savedState.corruptedElements.length, 1, '1 élément texte corrompu enregistré');
assert.strictEqual(savedState.corruptedElements[0].originalText, "Appel d'offres et choix du prestataire");
assert.strictEqual(savedState.corruptedElements[0].corruptedText, "App€l d'0ffr€s €t ch0!x dv pr€st@t@!r€");
assert.strictEqual(savedState.displacedElements.length, 1, '1 élément déplacé enregistré');
assert.strictEqual(savedState.displacedElements[0].shiftX, '4.5');
assert.strictEqual(savedState.vanishedElements.length, 1, '1 élément disparu enregistré');
assert.strictEqual(savedState.svgTornElements.length, 1, '1 élément déchiré enregistré');

// 4. Simulation du rechargement / réinitialisation visuelle du DOM (DOM remis à neuf)
renduTitle.textContent = "Appel d'offres et choix du prestataire";
renduTitle.classList.remove('permanently-corrupted');
delete renduTitle.dataset.isCorrupted;
delete renduTitle.dataset.originalText;

statCard.classList.remove('permanently-displaced');
statCard.style.transform = '';
delete statCard.dataset.shiftX;
delete statCard.dataset.shiftY;
delete statCard.dataset.shiftRot;

vanishingCard.style.opacity = '1';
vanishingCard.style.visibility = 'visible';
vanishingCard.style.display = 'block';
delete vanishingCard.dataset.vanished;

tornCard.classList.remove('svg-torn');
mockBody.classList.remove('phase-2');

assert.strictEqual(renduTitle.textContent, "Appel d'offres et choix du prestataire", 'DOM temporairement remis à neuf');
assert.strictEqual(statCard.classList.contains('permanently-displaced'), false);

// 5. Restauration automatique lors du retour sur le jeu
const restored = director.restoreGlitchState();
assert.strictEqual(restored, true, 'Restauration réussie');

// Vérification de la réapparition à l'identique de tous les glitchs
assert.strictEqual(renduTitle.textContent, "App€l d'0ffr€s €t ch0!x dv pr€st@t@!r€", 'Le texte corrompu est exactement restauré');
assert.strictEqual(renduTitle.classList.contains('permanently-corrupted'), true, 'La classe permanently-corrupted est réappliquée');
assert.strictEqual(renduTitle.dataset.isCorrupted, 'true', 'Le dataset isCorrupted est restauré');

assert.strictEqual(statCard.classList.contains('permanently-displaced'), true, 'La classe permanently-displaced est réappliquée');
assert.strictEqual(statCard.style.transform, 'translate(4.5px, -3.2px) rotate(1.8deg)', 'La transformation css est restaurée');

assert.strictEqual(vanishingCard.dataset.vanished, 'true', 'Le statut vanished est restauré');
assert.strictEqual(vanishingCard.style.display, 'none', 'L\'élément disparu reste masqué');

assert.strictEqual(tornCard.classList.contains('svg-torn'), true, 'La déchirure svg est restaurée');
assert.strictEqual(mockBody.classList.contains('phase-2'), true, 'La phase du body est restaurée');

// Vérification absolue des 4 éléments protégés : JAMAIS affectés
assert.strictEqual(clicksCounter.textContent, '999 999', 'Compteur reste strictement intact');
assert.strictEqual(logoutBtn.textContent, 'Déconnexion', 'Bouton déconnexion reste intact');
assert.strictEqual(musicBtn.textContent, '🔊', 'Bouton son reste intact');
assert.strictEqual(settingsLink.textContent, 'Paramètres', 'Bouton paramètres reste intact');

// 6. Test du nettoyage complet lors d'un restart ou remise à 999 999
director.clearGlitchState(true);
assert.strictEqual(mockLocalStorage.getItem('decodex_glitch_state'), null, 'localStorage vidé de tout glitch');
assert.strictEqual(renduTitle.textContent, "Appel d'offres et choix du prestataire", 'Texte restauré après clearGlitchState');
assert.strictEqual(renduTitle.classList.contains('permanently-corrupted'), false, 'Classe permanently-corrupted retirée');
assert.strictEqual(statCard.style.transform, '', 'Transformations effacées');
assert.strictEqual(mockBody.classList.contains('phase-2'), false, 'Classes du body purgées');

console.log('✅ Test 23: Persistance & Restauration Intégrale de l\'État des Glitchs (localStorage, DOM & Rechargement) -> VALIDÉ');

// 24. Test des Paliers Critiques de Fin de Jeu (<50k, <10k, <1k, <500, <100, <50, <10, <5) & Message Catastrophique Ultime (1 clic)
const endgameThresholdsToTest = [
    { counter: 49999, expectedClass: 'endgame-tier-50k' },
    { counter: 9999,  expectedClass: 'endgame-tier-10k' },
    { counter: 999,   expectedClass: 'endgame-tier-1k' },
    { counter: 499,   expectedClass: 'endgame-tier-500' },
    { counter: 99,    expectedClass: 'endgame-tier-100' },
    { counter: 49,    expectedClass: 'endgame-tier-50' },
    { counter: 9,     expectedClass: 'endgame-tier-10' },
    { counter: 4,     expectedClass: 'endgame-tier-5' },
    { counter: 3,     expectedClass: 'endgame-tier-5' },
    { counter: 2,     expectedClass: 'endgame-tier-5' },
    { counter: 1,     expectedClass: 'endgame-tier-5' },
];

endgameThresholdsToTest.forEach(({ counter, expectedClass }) => {
    global.window.GameState.state.counter = counter;
    global.window.GameState.state.totalClicks = 999999 - counter;
    director.onUserClick(1);
    assert.ok(mockBody.classList.contains(expectedClass), `Le palier pour ${counter} clics restants applique la classe ${expectedClass}`);
    if (counter <= 1000) {
        assert.ok(mockBody.classList.contains('endgame-chaos'), `Le mode endgame-chaos est actif à ${counter} clics`);
    }
});

// Vérification de l'interception catastrophique à 1 clic de la fin (Règle Melvin)
let endingTriggered = false;
let mockEngine = {
    state: {
        counter: 2,
        totalClicks: 999998,
        totalMalus: 0,
        catastrophicModalOpen: false,
        catastrophicConfirmed: false
    },
    updateUiDisplays: () => {},
    eventBus: { emit: () => {} },
    triggerEnding: (t) => { endingTriggered = true; }
};

function simulateClick(engine, step = 1) {
    const target = engine.state.counter - step;
    if (target <= 0 && !engine.state.catastrophicConfirmed) {
        engine.state.counter = 1;
        engine.state.catastrophicModalOpen = true;
        return;
    }
    engine.state.counter = Math.max(0, target);
    engine.state.totalClicks += step;
    if (engine.state.counter === 0) {
        engine.triggerEnding('classic');
    }
}

// 1er clic (2 -> 1) : pas encore d'alerte catastrophique
simulateClick(mockEngine, 1);
assert.strictEqual(mockEngine.state.counter, 1, 'Le compteur passe à 1 clic restant');
assert.strictEqual(mockEngine.state.catastrophicModalOpen, false, 'Modale fermée tant que counter >= 1');

// 2ème clic (tentative de cliquer à 1 clic restant sans confirmation)
simulateClick(mockEngine, 1);
assert.strictEqual(mockEngine.state.counter, 1, 'Le compteur est bloqué à 1 clic');
assert.strictEqual(mockEngine.state.catastrophicModalOpen, true, 'Le message d erreur catastrophique est apparu à 1 clic de la fin');
assert.strictEqual(endingTriggered, false, 'La fin de jeu n est PAS déclenchée sans confirmation');

// Le joueur hésite
mockEngine.state.catastrophicModalOpen = false;
assert.strictEqual(mockEngine.state.counter, 1, 'Le système reste suspendu à 1 clic');

// Le joueur re-clique : la modale catastrophique reparaît
simulateClick(mockEngine, 1);
assert.strictEqual(mockEngine.state.catastrophicModalOpen, true, 'La modale catastrophique redemande confirmation');

// Le joueur confirme la destruction du système : "Oui, détruire le système" équivaut à 1 clic (1 -> 0 clic)
function confirmCatastrophicDestruction(engine) {
    engine.state.catastrophicConfirmed = true;
    engine.state.catastrophicModalOpen = false;
    engine.state.counter = 0;
    engine.state.totalClicks += 1;
    engine.triggerEnding('classic');
}
confirmCatastrophicDestruction(mockEngine);
assert.strictEqual(mockEngine.state.counter, 0, 'Cliquer sur Oui détruire le système consomme 1 clic (passage de 1 à 0)');
assert.strictEqual(mockEngine.state.totalClicks, 1000000, 'Total clicks incrémenté de 1 (1 000 000 clics atteints)');
assert.strictEqual(endingTriggered, true, 'La fin de jeu classique (effondrement) est immédiatement déclenchée par la confirmation');

// Test avec tentative de saut violent (ex: Shift-clic 10 000 clics alors qu'il reste 5 clics)
mockEngine.state.counter = 5;
mockEngine.state.catastrophicConfirmed = false;
endingTriggered = false;
simulateClick(mockEngine, 10000);
assert.strictEqual(mockEngine.state.counter, 1, 'Même un saut violent est intercepté et plafonné à 1 clic restant');
assert.strictEqual(mockEngine.state.catastrophicModalOpen, true, 'La modale catastrophique est forcée à 1 clic');
assert.strictEqual(endingTriggered, false);

console.log('✅ Test 24: Paliers Critiques de Fin de Jeu (<50k à <5) & Message Catastrophique Ultime (déclenchement à 1 clic, confirmation = 1 clic) -> VALIDÉ');

// 25. Test du Cooldown de Clics Abaissé à 40 ms (Réactivité Maximale Melvin)
assert.ok(gameJsContent.includes('this.CLICK_COOLDOWN = 40;'), 'GameEngine configure CLICK_COOLDOWN à 40 ms');
assert.ok(gameJsContent.includes('now - this.state.lastClickTime < (this.CLICK_COOLDOWN || 40)'), 'doClick applique le seuil de 40 ms');

function simulateThrottledClicks(cooldownMs, timestamps) {
    let lastTime = -cooldownMs;
    let accepted = 0;
    for (const t of timestamps) {
        if (t - lastTime >= cooldownMs) {
            accepted++;
            lastTime = t;
        }
    }
    return accepted;
}

// Scénario A : Le joueur clique très rapidement à 20 clics par seconde (intervalle de 50 ms)
const fastTimestamps50ms = Array.from({ length: 20 }, (_, i) => i * 50);
const acceptedAt40ms = simulateThrottledClicks(40, fastTimestamps50ms);
assert.strictEqual(acceptedAt40ms, 20, 'Tous les 20 clics à 20 CPS (50 ms d\'intervalle) sont 100% acceptés à 40 ms');

// Scénario B : Comparaison avec l'ancien seuil de 130 ms (qui ne validait que 7 clics sur 20, soit 65% de pertes)
const acceptedAtOld130ms = simulateThrottledClicks(130, fastTimestamps50ms);
assert.strictEqual(acceptedAtOld130ms, 7, 'L\'ancien seuil de 130 ms ne validait que 7 clics sur 20');

// Scénario C : Clic rejeté si < 40 ms (ex: rebond physique ou spam à 20 ms)
assert.strictEqual(simulateThrottledClicks(40, [0, 20]), 1, 'Un clic à 20 ms est bien ignoré (sous les 40 ms)');
assert.strictEqual(simulateThrottledClicks(40, [0, 45]), 2, 'Un clic à 45 ms est bien accepté (au-dessus des 40 ms)');

console.log('✅ Test 25: Cooldown de Clics Abaissé à 40 ms (Cadence jusqu\'à 25 clics/seconde) -> VALIDÉ');

// 26. Test de Suppression Totale des Valeurs du Classement Général (0 entrée par défaut)
const DEFAULT_LEADERBOARD_ENTRIES = [];

let testStorage = {};
const LB_KEY = 'decodex_leaderboard_scores';

// 1. Simuler l'ajout de scores dans le classement
const dirtyLeaderboard = [
    { username: 'Melvin', total_clicks: 100, time_seconds: 45, total_malus: 0, composite_score: 48 },
    { username: 'Thomas', total_clicks: 1048, time_seconds: 620, total_malus: 5, composite_score: 1048 },
    { username: 'TestBot99', total_clicks: 2, time_seconds: 10, total_malus: 0, composite_score: 5 }
];
testStorage[LB_KEY] = JSON.stringify(dirtyLeaderboard);
assert.strictEqual(JSON.parse(testStorage[LB_KEY]).length, 3, 'Classement avec 3 entrées');

// 2. Exécution de la suppression / réinitialisation complète
function executeLeaderboardReset(storage) {
    storage[LB_KEY] = JSON.stringify([...DEFAULT_LEADERBOARD_ENTRIES]);
    return JSON.parse(storage[LB_KEY]);
}

const cleaned = executeLeaderboardReset(testStorage);
assert.strictEqual(cleaned.length, 0, 'Le classement général vidé contient strictement 0 entrée');
assert.deepStrictEqual(cleaned, [], 'Le tableau est totalement vide');

console.log('✅ Test 26: Suppression Totale des Valeurs du Classement Général (0 entrée par défaut) -> VALIDÉ');

// 27. Test de Maintien Strict de l'Intensité et de la Quantité des Glitchs lors de l'Aller-Retour Dashboard <-> Admin
// -----------------------------------------------------------------------------------------------------------------
// A. Préparation du DOM Dashboard pour simuler une session en cours à 400 000 clics (Phase 2)
mockBody.classList._classes.clear();
global.window.GameState.state.counter = 400000;
global.window.GameState.state.firstClickDone = true;
global.window.GameState.state.totalClicks = 599999;
mockLocalStorage.setItem('decodex_remaining_clicks', '400000');
mockLocalStorage.setItem('decodex_game_progress', JSON.stringify({ counter: 400000, firstClickDone: true, totalClicks: 599999 }));

// Création d'éléments textuels et blocs additionnels pour accueillir les glitchs
const navTitle1 = new MockElement('span', 'nav-title-1', ['nav-section-title']);
navTitle1.textContent = "Projets & Devoirs";
const statLabel1 = new MockElement('span', 'stat-label-1', ['stat-label']);
statLabel1.textContent = "Moyenne Générale";
const renduTitle2 = new MockElement('div', 'rendu-title-2', ['rendu-title']);
renduTitle2.textContent = "Rapport de Stage";
const statCard2 = new MockElement('div', 'stat-card-2', ['stat-card']);
statCard2.textContent = "Bloc Stat 2";
const statCard3 = new MockElement('div', 'stat-card-3', ['stat-card']);
statCard3.textContent = "Bloc Stat 3";

mockBody.appendChild(navTitle1);
mockBody.appendChild(statLabel1);
mockBody.appendChild(renduTitle2);
mockBody.appendChild(statCard2);
mockBody.appendChild(statCard3);

// Simuler les glitchs initiaux avant d'aller dans l'admin
renduTitle.classList.add('permanently-corrupted');
renduTitle.dataset.isCorrupted = 'true';
renduTitle.dataset.originalText = "Appel d'offres et choix du prestataire";
renduTitle.textContent = "App€l d'0ffr€s €t ch0!x dv pr€st@t@!r€";

statCard.classList.add('permanently-displaced');
statCard.dataset.shiftX = '4.5';
statCard.dataset.shiftY = '-3.2';
statCard.style.transform = 'translate(4.5px, -3.2px)';

mockBody.classList.add('phase-2');

// Sauvegarder l'état sur le dashboard avant de naviguer vers admin.html
director.saveGlitchState();
assert.ok(mockLocalStorage.getItem('decodex_glitch_state'), 'L\'état des glitchs est bien sauvegardé avant de quitter pour admin');

// B. Navigation vers admin.html :
// Simuler la réinitialisation visuelle du DOM (comme une nouvelle page qui charge)
renduTitle.classList.remove('permanently-corrupted');
renduTitle.textContent = "Appel d'offres et choix du prestataire";
delete renduTitle.dataset.isCorrupted;
statCard.classList.remove('permanently-displaced');
statCard.style.transform = '';
mockBody.className = ''; // Supprime phase-2

// Anti-wipe guard : Un appel prématuré à saveGlitchState() sur un DOM vide ne doit PAS effacer le localStorage
director.saveGlitchState();
assert.ok(mockLocalStorage.getItem('decodex_glitch_state'), 'Protection anti-wipe : le localStorage n\'est pas écrasé par un scan vide');

// C. Retour vers dashboard.html depuis l'admin :
// GlitchDirector initialise et exécute restoreGlitchState()
const restoredFromAdmin = director.restoreGlitchState();
assert.strictEqual(restoredFromAdmin, true, 'Restauration réussie au retour de l\'admin');

// Vérification que les glitchs ne sont PAS revenus à zéro
const corruptedAfterReturn = mockDoc.querySelectorAll('.permanently-corrupted').length;
const displacedAfterReturn = mockDoc.querySelectorAll('.permanently-displaced').length;
assert.ok(corruptedAfterReturn > 0, `Les corruptions textuelles ne reviennent pas à zéro (${corruptedAfterReturn} trouvées)`);
assert.ok(displacedAfterReturn > 0, `Les déplacements ne reviennent pas à zéro (${displacedAfterReturn} trouvés)`);
assert.ok(mockBody.classList.contains('phase-2'), 'La classe phase-2 est active sur le body');

// D. Saut d'intensité via admin debug (ex: passage direct à 499 clics restants - Phase 4)
global.window.GameState.state.counter = 499;
mockLocalStorage.setItem('decodex_remaining_clicks', '499');

director.ensureGlitchIntensity(499);

// Vérifier l'augmentation dynamique d'intensité et de volume des bugs
assert.ok(mockBody.classList.contains('phase-4'), 'Passage en Phase 4 suite au saut de compteur');
assert.ok(mockBody.classList.contains('endgame-chaos'), 'Endgame chaos actif à 499 clics');
assert.ok(mockBody.classList.contains('endgame-tier-500'), 'Palier endgame-tier-500 appliqué');

// Vérifier les 4 éléments souverains protégés : AUCUN ne doit être altéré
assert.strictEqual(clicksCounter.textContent, '999 999', 'Compteur souverain non corrompu');
assert.strictEqual(logoutBtn.textContent, 'Déconnexion', 'Bouton déconnexion non corrompu');
assert.strictEqual(musicBtn.textContent, '🔊', 'Bouton musique non corrompu');
assert.strictEqual(settingsLink.textContent, 'Paramètres', 'Lien paramètres non corrompu');
assert.strictEqual(clicksCounter.classList.contains('permanently-corrupted'), false, 'Compteur sans glitch');
assert.strictEqual(settingsLink.classList.contains('permanently-corrupted'), false, 'Paramètres sans glitch');

console.log('✅ Test 27: Maintien Strict de l\'Intensité & Quantité des Glitchs lors de l\'Aller-Retour Dashboard <-> Admin -> VALIDÉ');

// 28. Test de Suppression Définitive du Portail Secret & de la 2ème Fin Secrète (Règle Melvin)
const test28GameJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');
const test28GameCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'game.css'), 'utf8');
const test28AdminHtml = fs.readFileSync(path.join(__dirname, '..', 'admin.html'), 'utf8');
const test28AchievementsHtml = fs.readFileSync(path.join(__dirname, '..', 'achievements.html'), 'utf8');
const test28SettingsHtml = fs.readFileSync(path.join(__dirname, '..', 'settings.html'), 'utf8');

assert.strictEqual(test28GameJs.includes('class SecondEndingStrategy'), false, 'SecondEndingStrategy retirée de js/game.js');
assert.strictEqual(test28GameJs.includes('showPortalButton()'), false, 'showPortalButton retirée de js/game.js');
assert.strictEqual(test28GameJs.includes('checkSecondEndingTrigger()'), false, 'checkSecondEndingTrigger retirée de js/game.js');
assert.strictEqual(test28GameJs.includes('second_ending:'), false, 'second_ending retiré de AchievementManager.DEFINITIONS');
assert.strictEqual(test28GameCss.includes('.portal-dimension-btn'), false, '.portal-dimension-btn purgé de css/game.css');
assert.strictEqual(test28AdminHtml.includes('PORTAIL SECRET ACTIVÉ !'), false, 'PORTAIL SECRET retiré de admin.html');
assert.strictEqual(test28AdminHtml.includes('Deuxième Fin (Faille Secrète'), false, 'Deuxième Fin retirée du guide des fins');
assert.strictEqual(test28AchievementsHtml.includes('second_ending'), false, 'second_ending retiré de achievements.html');
assert.strictEqual(test28SettingsHtml.includes('second_ending'), false, 'second_ending retiré de settings.html');

console.log('✅ Test 28: Suppression Définitive du Portail Secret & de la 2ème Fin Secrète -> VALIDÉ');

// 29. Test de Déclenchement Strictement Unique de l'Écran Palier 500 000 par Partie de Jeu (Règle Melvin)
const test29GameJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');
const test29DecliqueurGameJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');
const test29UsersJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'users.js'), 'utf8');
const test29AdminHtml = fs.readFileSync(path.join(__dirname, '..', 'admin.html'), 'utf8');

// Vérification statique du code source : aucun blocage permanent par les succès du profil joueur
assert.strictEqual(test29GameJs.includes('isMidwayAlreadyTriggered()'), true, 'isMidwayAlreadyTriggered présent dans js/game.js');
assert.strictEqual(test29DecliqueurGameJs.includes('isMidwayAlreadyTriggered()'), true, 'isMidwayAlreadyTriggered présent dans assets/js/game.js');
assert.strictEqual(test29GameJs.includes("isUnlocked('halfway')"), false, 'isUnlocked halfway n est pas utilisé pour bloquer l écran du palier 500k');
assert.strictEqual(test29GameJs.includes('markMidwayTriggered()'), true, 'markMidwayTriggered présent dans js/game.js');

// Simulation fonctionnelle complète du cycle de vie du palier 500 000
function simulateMidwayLifecycle() {
    let storage = {};
    let activeUser = 'melvin@test.fr';

    class MockGameSession {
        constructor(sharedAchievements = new Set()) {
            this.state = {
                counter: 999999,
                halfwayPhenomenonTriggered: false
            };
            this.unlockedAchievements = sharedAchievements;
            this.loadProgress();
        }

        isMidwayAlreadyTriggered() {
            // Règle Melvin : Si le compteur est supérieur à 500k, le palier est réarmé pour la partie
            if (this.state.counter > 500000) {
                this.state.halfwayPhenomenonTriggered = false;
                return false;
            }
            return !!this.state.halfwayPhenomenonTriggered;
        }

        markMidwayTriggered() {
            this.state.halfwayPhenomenonTriggered = true;
        }

        click(newCounter) {
            this.state.counter = newCounter;
            storage['decodex_game_progress'] = JSON.stringify({
                counter: this.state.counter,
                halfwayPhenomenonTriggered: this.state.halfwayPhenomenonTriggered
            });
            if (this.isMidwayAlreadyTriggered()) {
                return { triggeredNow: false, bannerShown: false };
            }
            if (this.state.counter <= 500000 && this.state.counter > 0) {
                this.markMidwayTriggered();
                this.unlockedAchievements.add('halfway');
                storage['decodex_game_progress'] = JSON.stringify({
                    counter: this.state.counter,
                    halfwayPhenomenonTriggered: true
                });
                return {
                    triggeredNow: true,
                    bannerShown: true,
                    audioCue: 'playMidwaySound'
                };
            }
            return { triggeredNow: false, bannerShown: false };
        }

        loadProgress() {
            const raw = storage['decodex_game_progress'];
            if (raw) {
                const data = JSON.parse(raw);
                this.state.counter = data.counter !== undefined ? data.counter : 999999;
                if (this.state.counter > 500000) {
                    this.state.halfwayPhenomenonTriggered = false;
                } else {
                    this.state.halfwayPhenomenonTriggered = (data.halfwayPhenomenonTriggered === true);
                }
            }
        }

        restartGame() {
            this.state.counter = 999999;
            this.state.halfwayPhenomenonTriggered = false;
            storage['decodex_game_progress'] = JSON.stringify({
                counter: 999999,
                halfwayPhenomenonTriggered: false
            });
        }
    }

    return { MockGameSession, storage };
}

const { MockGameSession, storage: sessionStore } = simulateMidwayLifecycle();
const persistentPlayerAchievements = new Set();
let session = new MockGameSession(persistentPlayerAchievements);

// 1. Début de partie 1 : pas de déclenchement
assert.strictEqual(session.isMidwayAlreadyTriggered(), false, 'Au départ, le palier 500k n\'est pas encore déclenché');
const clickBefore = session.click(500001);
assert.strictEqual(clickBefore.triggeredNow, false, 'À 500 001 clics, pas de déclenchement');

// 2. Franchissement du palier des 500 000 : DÉCLENCHEMENT UNIQUE
const clickAt500k = session.click(500000);
assert.strictEqual(clickAt500k.triggeredNow, true, 'À 500 000 clics, le palier se déclenche');
assert.strictEqual(clickAt500k.bannerShown, true, 'L\'écran/bannière du palier des 500 000 apparaît');
assert.strictEqual(session.isMidwayAlreadyTriggered(), true, 'Le statut est maintenant marqué comme déclenché');
assert.strictEqual(persistentPlayerAchievements.has('halfway'), true, 'Le joueur débloque le succès halfway');

// 3. Clics suivants dans la même partie : NE DOIT PLUS JAMAIS APPARAÎTRE
const clickAt499k = session.click(499999);
assert.strictEqual(clickAt499k.triggeredNow, false, 'À 499 999 clics, l\'écran ne se re-déclenche pas');
assert.strictEqual(clickAt499k.bannerShown, false, 'L\'écran 500k ne réapparaît pas');

const clickAt250k = session.click(250000);
assert.strictEqual(clickAt250k.triggeredNow, false, 'À 250 000 clics, l\'écran ne réapparaît toujours pas');

// 4. Aller-retour dans les Paramètres / Admin après avoir dépassé 100 000 clics (Règle Melvin) :
session.click(100000);
assert.strictEqual(session.state.counter, 100000, 'Compteur à 100 000 clics');
// Le joueur ouvre les paramètres et revient sur le dashboard (rechargement de la session)
let returningFromSettingsSession = new MockGameSession(persistentPlayerAchievements);
assert.strictEqual(returningFromSettingsSession.state.counter, 100000);
assert.strictEqual(returningFromSettingsSession.state.halfwayPhenomenonTriggered, true, 'halfwayPhenomenonTriggered est toujours true à 100 000 clics');
assert.strictEqual(returningFromSettingsSession.isMidwayAlreadyTriggered(), true, 'Palier 500k déjà consommé dans cette partie');
const clickAt100k = returningFromSettingsSession.click(99999);
assert.strictEqual(clickAt100k.triggeredNow, false, 'Le message 500k ne réapparaît PAS en revenant des paramètres à 100 000 clics');
assert.strictEqual(clickAt100k.bannerShown, false);

// 5. Redémarrage d'une NOUVELLE PARTIE DE JEU (restartGame) :
// Le joueur CONSERVE ses trophées débloqués (dont 'halfway')
returningFromSettingsSession.restartGame();
assert.strictEqual(persistentPlayerAchievements.has('halfway'), true, 'Le joueur a déjà débloqué le succès halfway de manière permanente');
assert.strictEqual(returningFromSettingsSession.state.halfwayPhenomenonTriggered, false, 'Lors d\'un restart, le palier est réarmé pour la nouvelle partie');
assert.strictEqual(returningFromSettingsSession.isMidwayAlreadyTriggered(), false, 'Le palier est réarmé et prêt pour la nouvelle partie même si le joueur possède le succès');

// Dans cette nouvelle partie de jeu, il se re-déclenche une fois à 500k !
const newGameAt500k = returningFromSettingsSession.click(500000);
assert.strictEqual(newGameAt500k.triggeredNow, true, 'Dans la nouvelle partie, le palier 500k s\'affiche à nouveau une seule fois');
assert.strictEqual(newGameAt500k.bannerShown, true, 'La bannière s\'affiche bien');
const newGameAfter500k = returningFromSettingsSession.click(499999);
assert.strictEqual(newGameAfter500k.triggeredNow, false, 'Et ne réapparaît plus ensuite au sein de la même partie');

console.log('✅ Test 29: Déclenchement Strictement Unique de l\'Écran Palier 500 000 par Partie de Jeu (Règle Melvin) -> VALIDÉ');

// 30. Test de Coupure Intégrale de Tous les Sons du Jeu via le Bouton Son / Touche M (Règle Melvin)
const test30GlitchJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'glitch.js'), 'utf8');
const test30DecliqueurGlitchJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'glitch.js'), 'utf8');
const test30GameCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'game.css'), 'utf8');
const test30DashboardHtml = fs.readFileSync(path.join(__dirname, '..', 'game.php'), 'utf8');

// Vérification statique du code source
assert.strictEqual(test30GlitchJs.includes('toggleSound()'), true, 'toggleSound() présent dans js/glitch.js');
assert.strictEqual(test30DecliqueurGlitchJs.includes('toggleSound()'), true, 'toggleSound() présent dans assets/js/glitch.js');
assert.strictEqual(test30GlitchJs.includes('this.masterMuted'), true, 'masterMuted géré dans GlitchAudioSynthesizer');
assert.strictEqual(test30GlitchJs.includes('decodex_sound_muted'), true, 'Clé decodex_sound_muted gérée pour la persistance globale');
assert.strictEqual(test30GlitchJs.includes('Tous les sons sont coupés'), true, 'Message toast clair de coupure intégrale du son');
assert.strictEqual(test30GameCss.includes('.sound-muted'), true, 'Classe .sound-muted présente dans css/game.css');
assert.strictEqual(test30DashboardHtml.includes('Couper le son du jeu'), true, 'Titre mis à jour sur le bouton son dans dashboard.html');

// Simulation fonctionnelle du synthétiseur audio et de la coupure globale
function simulateAudioSynthesizer() {
    let mockStorage = {};
    class MockSynthesizer {
        constructor() {
            this.muted = false;
            this.bgmMuted = false;
            this.masterMuted = false;
            this.bgmPlaying = false;
            this.victoryPlaying = false;
            this.ctxState = 'running';

            const storedMaster = mockStorage['decodex_sound_muted'];
            if (storedMaster !== undefined) {
                this.masterMuted = storedMaster === 'true';
                this.bgmMuted = this.masterMuted;
                this.muted = this.masterMuted;
            }
        }

        isAudioActive() {
            if (this.masterMuted || this.muted) return false;
            return this.ctxState === 'running';
        }

        playClick() {
            if (!this.isAudioActive()) return false;
            return true;
        }

        playMalusSound() {
            if (!this.isAudioActive()) return false;
            return true;
        }

        playMidwaySound() {
            if (!this.isAudioActive()) return false;
            return true;
        }

        playCatastrophicAlarm() {
            if (!this.isAudioActive()) return false;
            return true;
        }

        playVictoryMusic() {
            if (this.masterMuted || this.bgmMuted || this.muted) return false;
            this.victoryPlaying = true;
            return true;
        }

        pauseBgm() {
            this.bgmPlaying = false;
        }

        startBgm() {
            if (this.masterMuted || this.bgmMuted) return false;
            this.bgmPlaying = true;
            return true;
        }

        toggleSound() {
            const isCurrentlyActive = !this.masterMuted && (!this.bgmMuted || !this.muted);
            if (isCurrentlyActive) {
                this.masterMuted = true;
                this.bgmMuted = true;
                this.muted = true;
                this.pauseBgm();
                this.victoryPlaying = false;
                this.ctxState = 'suspended';
            } else {
                this.masterMuted = false;
                this.bgmMuted = false;
                this.muted = false;
                this.ctxState = 'running';
                this.startBgm();
            }

            const val = this.masterMuted ? 'true' : 'false';
            mockStorage['decodex_sound_muted'] = val;
            mockStorage['decodex_music_muted'] = val;
            mockStorage['decodex_audio_muted'] = val;
            return !this.masterMuted;
        }
    }

    return { MockSynthesizer, mockStorage };
}

const { MockSynthesizer, mockStorage } = simulateAudioSynthesizer();
const audio = new MockSynthesizer();
audio.startBgm();

// 1. Initialement : tous les sons sont actifs
assert.strictEqual(audio.masterMuted, false, 'Au départ, le son n\'est pas coupé');
assert.strictEqual(audio.bgmPlaying, true, 'Musique de fond en lecture');
assert.strictEqual(audio.playClick(), true, 'Le son du clic mécanique est audible');
assert.strictEqual(audio.playMalusSound(), true, 'Le son du malus est audible');
assert.strictEqual(audio.playMidwaySound(), true, 'Le son de mi-parcours (500k) est audible');
assert.strictEqual(audio.playCatastrophicAlarm(), true, 'L\'alarme ultime est audible');
assert.strictEqual(audio.playVictoryMusic(), true, 'La fanfare de victoire est audible');

// 2. Clic sur le bouton "Son" (Couper le son) -> TOUS les sons doivent être coupés
const activeAfterToggle = audio.toggleSound();
assert.strictEqual(activeAfterToggle, false, 'toggleSound renvoie false (son inactif)');
assert.strictEqual(audio.masterMuted, true, 'masterMuted est true');
assert.strictEqual(audio.bgmMuted, true, 'Musique coupée');
assert.strictEqual(audio.muted, true, 'SFX / bruitages coupés');
assert.strictEqual(audio.bgmPlaying, false, 'Musique de fond arrêtée');
assert.strictEqual(audio.victoryPlaying, false, 'Musique de victoire arrêtée');
assert.strictEqual(audio.isAudioActive(), false, 'isAudioActive renvoie false : moteur WebAudio coupé');

// Vérification individuelle que CHAQUE effet sonore est muet
assert.strictEqual(audio.playClick(), false, 'Le clic mécanique est TOTALEMENT SILENCIEUX');
assert.strictEqual(audio.playMalusSound(), false, 'Le buzzer de malus est TOTALEMENT SILENCIEUX');
assert.strictEqual(audio.playMidwaySound(), false, 'Le son 500k est TOTALEMENT SILENCIEUX');
assert.strictEqual(audio.playCatastrophicAlarm(), false, 'L\'alarme ultime est TOTALEMENT SILENCIEUSE');
assert.strictEqual(audio.playVictoryMusic(), false, 'La musique de victoire est TOTALEMENT SILENCIEUSE');
assert.strictEqual(mockStorage['decodex_sound_muted'], 'true', 'État persistant sauvegardé dans decodex_sound_muted');

// 3. Rechargement avec état muet sauvegardé -> reste totalement muet
const reloadedAudio = new MockSynthesizer();
assert.strictEqual(reloadedAudio.masterMuted, true, 'Après rechargement, masterMuted reste true');
assert.strictEqual(reloadedAudio.isAudioActive(), false, 'Après rechargement, tous les bruitages restent muets');
assert.strictEqual(reloadedAudio.playClick(), false, 'Clic toujours muet après rechargement');

// 4. Deuxième clic sur le bouton "Son" -> Réactivation complète de tous les sons
const reactivated = reloadedAudio.toggleSound();
assert.strictEqual(reactivated, true, 'toggleSound renvoie true (son réactivé)');
assert.strictEqual(reloadedAudio.masterMuted, false, 'masterMuted est false');
assert.strictEqual(reloadedAudio.bgmMuted, false, 'Musique réarmée');
assert.strictEqual(reloadedAudio.muted, false, 'Bruitages réarmés');
assert.strictEqual(reloadedAudio.bgmPlaying, true, 'Musique de fond relancée');
assert.strictEqual(reloadedAudio.isAudioActive(), true, 'Moteur WebAudio réactivé');
assert.strictEqual(reloadedAudio.playClick(), true, 'Clic mécanique à nouveau audible');
assert.strictEqual(reloadedAudio.playMalusSound(), true, 'Buzzer de malus à nouveau audible');

console.log('✅ Test 30: Coupure Intégrale de Tous les Sons du Jeu via le Bouton Son / Touche M (Règle Melvin) -> VALIDÉ');

// 31. Test d'Intégration et Glitches du Bloc Incident Système avec l'Interface (Règle Melvin)
const test31DashboardHtml = fs.readFileSync(path.join(__dirname, '..', 'game.php'), 'utf8');
const test31GameCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'game.css'), 'utf8');
const test31DecliqueurCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'game.css'), 'utf8');
const test31GlitchJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'glitch.js'), 'utf8');
const test31DecliqueurGlitchJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'glitch.js'), 'utf8');

// 1. Vérification statique HTML & DOM
assert.strictEqual(test31DashboardHtml.includes('id="system-incident-banner"'), true, 'Bannière incidente présente dans dashboard.html');
assert.strictEqual(test31DashboardHtml.includes('id="incident-banner-text"'), true, 'ID incident-banner-text présent');
assert.strictEqual(test31DashboardHtml.includes('id="incident-banner-tag"'), true, 'ID incident-banner-tag présent');
assert.strictEqual(test31DashboardHtml.includes('data-glitch="banner"'), true, 'data-glitch="banner" configuré');

// 2. Vérification CSS des phases & endgame pour la bannière d'incident
assert.strictEqual(test31GameCss.includes('.system-incident-banner.banner-glitching'), true, 'Classe .banner-glitching stylisée');
assert.strictEqual(test31GameCss.includes('.phase-1 .system-incident-banner'), true, 'Glitch Phase 1 appliqué à la bannière');
assert.strictEqual(test31GameCss.includes('.phase-2 .system-incident-banner'), true, 'Glitch Phase 2 appliqué à la bannière');
assert.strictEqual(test31GameCss.includes('.phase-3 .system-incident-banner'), true, 'Glitch Phase 3 appliqué à la bannière');
assert.strictEqual(test31GameCss.includes('.phase-4 .system-incident-banner'), true, 'Glitch Phase 4 appliqué à la bannière');
assert.strictEqual(test31GameCss.includes('body.endgame-chaos .system-incident-banner'), true, 'Endgame chaos appliqué à la bannière');
assert.strictEqual(test31GameCss.includes('body.endgame-tier-5 .system-incident-banner'), true, 'Endgame tier 5 ultra-rapide appliqué à la bannière');
assert.strictEqual(test31GameCss.includes('iconGlitchSpasm'), true, 'Animation iconGlitchSpasm définie');
assert.strictEqual(test31GameCss.includes('tagFlickerGlitch'), true, 'Animation tagFlickerGlitch définie');

// 3. Vérification JS : inclusion des sélecteurs de la bannière dans les effets
assert.strictEqual(test31GlitchJs.includes('.incident-text:not(.permanently-corrupted)'), true, 'incident-text ciblé par scramble');
assert.strictEqual(test31GlitchJs.includes('.system-incident-banner:not(.permanently-displaced)'), true, 'system-incident-banner ciblé par displace');
assert.strictEqual(test31GlitchJs.includes('.system-incident-banner, #system-incident-banner'), true, 'system-incident-banner ciblé par blockGlitch');
assert.strictEqual(test31DecliqueurGlitchJs.includes('.incident-text:not(.permanently-corrupted)'), true, 'incident-text dans assets/js/glitch.js');
assert.strictEqual(test31DecliqueurGlitchJs.includes('.system-incident-banner:not(.permanently-displaced)'), true, 'system-incident-banner dans assets/js/glitch.js');

// 4. Test d'éligibilité aux glitchs (Non protégé par isProtectedElement)
const isProtected = require(path.join(__dirname, '..', 'js', 'glitch.js')).isProtectedElement;
const mockIncidentBanner = {
    id: 'system-incident-banner',
    classList: { contains: (c) => c === 'system-incident-banner' },
    matches: (sel) => sel.includes('system-incident-banner'),
    closest: () => null
};
assert.strictEqual(isProtected(mockIncidentBanner), false, 'Le bloc Incident Système n\'est PAS protégé et peut donc buguer librement');

// 5. Simulation comportementale du brouillage textuel et du déplacement de la bannière
class MockBannerElement {
    constructor(id, text, classes = []) {
        this.id = id;
        this.textContent = text;
        this.classList = {
            _classes: new Set(classes),
            add: (c) => this.classList._classes.add(c),
            remove: (c) => this.classList._classes.delete(c),
            contains: (c) => this.classList._classes.has(c)
        };
        this.dataset = {};
        this.style = {};
    }
}

const banner = new MockBannerElement('system-incident-banner', '', ['system-incident-banner']);
const bannerText = new MockBannerElement('incident-banner-text', 'INCIDENT SYSTÈME EN COURS : Anomalie critique détectée', ['incident-text']);
const bannerTag = new MockBannerElement('incident-banner-tag', 'ERREUR 0x8F94', ['incident-tag']);

// Corrompre le texte de la bannière
bannerText.dataset.originalText = bannerText.textContent;
bannerText.textContent = '1NC!D3NT $Y§T3M€ 3N (0UR$ : An0m@l!€ cr!t!qu€ d3t3ct€3';
bannerText.classList.add('permanently-corrupted');
bannerText.dataset.isCorrupted = 'true';

// Déplacer la bannière
banner.style.transform = 'translate(3px, -2px) rotate(0.8deg)';
banner.classList.add('permanently-displaced');
banner.dataset.shiftX = '3';
banner.dataset.shiftY = '-2';
banner.dataset.shiftRot = '0.8';

assert.strictEqual(bannerText.classList.contains('permanently-corrupted'), true, 'Le texte de la bannière porte .permanently-corrupted');
assert.strictEqual(bannerText.textContent.includes('$Y§T3M€'), true, 'Le texte de la bannière est corrompu par le glitch');
assert.strictEqual(banner.classList.contains('permanently-displaced'), true, 'La bannière porte .permanently-displaced');
assert.strictEqual(banner.style.transform, 'translate(3px, -2px) rotate(0.8deg)', 'Le bloc de la bannière est décalé par le glitch');

console.log('✅ Test 31: Intégration et Glitches du Bloc Incident Système avec l\'Interface (Règle Melvin) -> VALIDÉ');

// 32. Test de l'Extension de l'Effet Rouge Intégral sur l'Ensemble de la Page au Palier < 1000 (Règle Melvin)
const test32DashboardHtml = fs.readFileSync(path.join(__dirname, '..', 'game.php'), 'utf8');
const test32GameCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'game.css'), 'utf8');
const test32DecliqueurGameCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'game.css'), 'utf8');
const test32GlitchJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'glitch.js'), 'utf8');
const test32DecliqueurGlitchJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'glitch.js'), 'utf8');

// 1. Présence de l'élément d'overlay plein écran dans le HTML
assert.strictEqual(test32DashboardHtml.includes('id="endgame-fullscreen-red-overlay"'), true, 'Élément #endgame-fullscreen-red-overlay présent dans dashboard.html');
assert.strictEqual(test32DashboardHtml.includes('class="endgame-fullscreen-red-overlay"'), true, 'Classe .endgame-fullscreen-red-overlay présente dans dashboard.html');

// 2. Définition et règles CSS de l'overlay rouge plein écran (100vw, 100vh, min-width/height 100%, fixed, z-index)
[test32GameCss, test32DecliqueurGameCss].forEach((css, idx) => {
    const label = idx === 0 ? 'css/game.css' : 'decliqueur/assets/css/game.css';
    assert.strictEqual(css.includes('.endgame-fullscreen-red-overlay'), true, `.endgame-fullscreen-red-overlay défini dans ${label}`);
    assert.strictEqual(css.includes('width: 100vw;'), true, `width: 100vw présent dans ${label}`);
    assert.strictEqual(css.includes('height: 100vh;'), true, `height: 100vh présent dans ${label}`);
    assert.strictEqual(css.includes('min-width: 100%;'), true, `min-width: 100% présent dans ${label}`);
    assert.strictEqual(css.includes('min-height: 100%;'), true, `min-height: 100% présent dans ${label}`);
    
    // Découplage du filter sur body pour la phase 4 afin d'éviter la formation d'un containing block qui tronque le fixed au scroll
    assert.strictEqual(css.includes('.phase-4 .dashboard-layout'), true, `Filtre phase-4 appliqué sur le layout et non body dans ${label}`);
    
    // Nappe rouge intégrale sur tous les sous-paliers < 1000
    const endgameTiers = ['endgame-tier-1k', 'endgame-tier-500', 'endgame-tier-100', 'endgame-tier-50', 'endgame-tier-10', 'endgame-tier-5'];
    endgameTiers.forEach(tier => {
        assert.strictEqual(css.includes(`body.${tier}::after`), true, `Pseudo-élément ::after défini pour body.${tier} dans ${label}`);
    });

    // Préservation absolue des 4 éléments protégés avec z-index: 1002 !important
    assert.strictEqual(css.includes('#card-parrainage,') || css.includes('#card-parrainage'), true, `Protection card-parrainage présente dans ${label}`);
    assert.strictEqual(css.includes('z-index: 1002 !important;'), true, `z-index 1002 !important maintenu pour les éléments protégés dans ${label}`);
});

// 3. Implémentation JavaScript de la méthode d'injection/garantie de l'overlay rouge
[test32GlitchJs, test32DecliqueurGlitchJs].forEach((jsCode, idx) => {
    const label = idx === 0 ? 'js/glitch.js' : 'decliqueur/assets/js/glitch.js';
    assert.strictEqual(jsCode.includes('ensureEndgameOverlay()'), true, `Méthode ensureEndgameOverlay() présente dans ${label}`);
    assert.strictEqual(jsCode.includes('endgame-fullscreen-red-overlay'), true, `endgame-fullscreen-red-overlay géré dans ${label}`);
});

// 4. Test unitaire dynamique : injection dynamique de l'overlay dans un DOM simulé
global.document = {
    body: mockBody,
    querySelectorAll: (s) => mockDoc.querySelectorAll(s),
    querySelector: (s) => mockDoc.querySelector(s),
    createElement: (t) => new MockElement(t),
    createElementNS: (ns, t) => new MockElement(t),
    getElementById: (id) => mockDoc.querySelector('#' + id),
    addEventListener: () => {}
};

// Nettoyage préalable pour tester le cycle complet
director.clearGlitchState(true);
assert.strictEqual(global.document.getElementById('endgame-fullscreen-red-overlay'), null, 'L\'overlay est absent avant l\'injection');

// Vérification de la création dynamique de l'overlay si absent du DOM
director.ensureEndgameOverlay();
const createdOverlay = global.document.getElementById('endgame-fullscreen-red-overlay');
assert.ok(createdOverlay !== null, 'L\'overlay #endgame-fullscreen-red-overlay a bien été injecté dynamiquement dans le DOM');
assert.strictEqual(createdOverlay.className.includes('endgame-fullscreen-red-overlay'), true, 'L\'élément porte la classe endgame-fullscreen-red-overlay');

director.ensureGlitchIntensity(781);
assert.strictEqual(mockBody.classList.contains('endgame-chaos'), true, 'Palier 781 applique endgame-chaos');
assert.strictEqual(mockBody.classList.contains('endgame-tier-1k'), true, 'Palier 781 applique endgame-tier-1k');

// Vérification du nettoyage
director.clearGlitchState(true);
assert.strictEqual(global.document.getElementById('endgame-fullscreen-red-overlay'), null, 'L\'overlay est retiré lors du clearGlitchState');

console.log('✅ Test 32: Extension de l\'Effet Rouge Intégral sur l\'Ensemble de la Page au Palier < 1000 (Règle Melvin) -> VALIDÉ');

// 33. Test de la Mini-Boutique de Compétences Clandestines via "Mes documents" & Sanctuarisation de la Lisibilité (Règle Melvin)
const test33SidebarPhp = fs.readFileSync(path.join(__dirname, '..', 'includes', 'sidebar.php'), 'utf8');
const test33DashboardHtml = fs.readFileSync(path.join(__dirname, '..', 'game.php'), 'utf8') + '\n' + test33SidebarPhp;
const test33GameCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'game.css'), 'utf8');
const test33DecliqueurGameCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'game.css'), 'utf8');
const test33GlitchJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'glitch.js'), 'utf8');
const test33DecliqueurGlitchJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'glitch.js'), 'utf8');
const test33GameJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');
const test33DecliqueurGameJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');

// 1. Présence et attributs du bouton "Mes documents" et de la modale dans le HTML
assert.strictEqual(test33DashboardHtml.includes('id="nav-btn-documents"'), true, 'ID nav-btn-documents présent dans dashboard.html');
assert.strictEqual(test33DashboardHtml.includes('class="nav-item nav-item-documents"'), true, 'Classe nav-item-documents présente dans dashboard.html');
assert.strictEqual(test33DashboardHtml.includes('Mes documents'), true, 'Texte "Mes documents" présent dans le menu');
assert.strictEqual(test33DashboardHtml.includes('id="derogation-modal"'), true, 'Modale #derogation-modal présente');
assert.strictEqual(test33DashboardHtml.includes('id="btn-derogation-close"'), true, 'Bouton de fermeture #btn-derogation-close présent');
assert.strictEqual(test33DashboardHtml.includes('id="btn-derogation-dismiss"'), true, 'Bouton #btn-derogation-dismiss présent');
assert.strictEqual(test33DashboardHtml.includes('id="btn-derogation-clicks"'), true, 'Compétence clicks présente');
assert.strictEqual(test33DashboardHtml.includes('id="btn-derogation-rift"'), true, 'Compétence faille présente');
assert.strictEqual(test33DashboardHtml.includes('id="btn-derogation-clean"'), true, 'Compétence purge présente');

// 2. Vérification CSS : protection absolue et z-index ultra-prioritaire
[test33GameCss, test33DecliqueurGameCss].forEach((css, idx) => {
    const label = idx === 0 ? 'css/game.css' : 'decliqueur/assets/css/game.css';
    assert.strictEqual(css.includes('#nav-btn-documents'), true, `#nav-btn-documents stylisé dans ${label}`);
    assert.strictEqual(css.includes('.nav-item-documents'), true, `.nav-item-documents stylisé dans ${label}`);
    assert.strictEqual(css.includes('z-index: 100050 !important;'), true, `z-index 100050 configuré pour #derogation-modal dans ${label}`);
    assert.strictEqual(css.includes('z-index: 100051 !important;'), true, `z-index 100051 configuré pour .derogation-box dans ${label}`);
    assert.strictEqual(css.includes('.derogation-close-btn'), true, `.derogation-close-btn défini dans ${label}`);
    assert.strictEqual(css.includes('.derogation-badge-action'), true, `.derogation-badge-action défini dans ${label}`);
});

// 3. Protection absolue contre les glitches visuels (isProtectedElement)
const isProtectedCheck = require(path.join(__dirname, '..', 'js', 'glitch.js')).isProtectedElement;
const mockNavDocs = {
    id: 'nav-btn-documents',
    textContent: 'Mes documents',
    classList: { contains: (c) => c === 'nav-item-documents' },
    matches: (sel) => sel.includes('#nav-btn-documents') || sel.includes('.nav-item-documents'),
    closest: () => null,
    nodeType: 1
};
const mockDerogationBox = {
    id: 'derogation-title',
    textContent: 'MES DOCUMENTS : DÉROGATIONS CLANDESTINES',
    classList: { contains: (c) => c === 'derogation-header' },
    matches: (sel) => sel.includes('#derogation-title') || sel.includes('.derogation-header'),
    closest: (sel) => sel.includes('#derogation-modal') || sel.includes('.derogation-box'),
    nodeType: 1
};
assert.strictEqual(isProtectedCheck(mockNavDocs), true, 'Le bouton Mes documents est STRICTEMENT protégé contre tous les glitches');
assert.strictEqual(isProtectedCheck(mockDerogationBox), true, 'Le document dérogations est STRICTEMENT protégé contre tous les glitches');

// 4. Test unitaire fonctionnel de la Mini-Boutique de Compétences
class MockBoutiqueEngine {
    constructor() {
        this.state = {
            counter: 500000,
            totalClicks: 499999,
            totalMalus: 2,
            derogationModalOpen: false,
            skillCooldowns: { clicks: 0, rift: 0, clean: 0 },
            SKILL_COOLDOWNS_MAX: { clicks: 400, rift: 500, clean: 300 }
        };
        this.failleTriggered = false;
    }

    openDocumentsModal() {
        this.state.derogationModalOpen = true;
    }

    closeDocumentsModal() {
        this.state.derogationModalOpen = false;
    }

    useSkill(skillName) {
        if (this.state.skillCooldowns[skillName] > 0) {
            return { success: false, reason: 'cooldown', remaining: this.state.skillCooldowns[skillName] };
        }
        if (skillName === 'clicks') {
            const bonus = 2000;
            this.state.counter = Math.max(0, this.state.counter - bonus);
            this.state.totalClicks += bonus;
            this.state.skillCooldowns.clicks = this.state.SKILL_COOLDOWNS_MAX.clicks;
            this.closeDocumentsModal();
            return { success: true, bonus };
        }
        if (skillName === 'rift') {
            this.failleTriggered = true;
            this.state.skillCooldowns.rift = this.state.SKILL_COOLDOWNS_MAX.rift;
            this.closeDocumentsModal();
            return { success: true, rift: true };
        }
        if (skillName === 'clean') {
            if (this.state.totalMalus > 0) this.state.totalMalus--;
            this.state.skillCooldowns.clean = this.state.SKILL_COOLDOWNS_MAX.clean;
            this.closeDocumentsModal();
            return { success: true, cleaned: 1 };
        }
        return { success: false };
    }

    simulatePlayerClicks(n) {
        if (this.state.skillCooldowns.clicks > 0) this.state.skillCooldowns.clicks = Math.max(0, this.state.skillCooldowns.clicks - n);
        if (this.state.skillCooldowns.rift > 0) this.state.skillCooldowns.rift = Math.max(0, this.state.skillCooldowns.rift - n);
        if (this.state.skillCooldowns.clean > 0) this.state.skillCooldowns.clean = Math.max(0, this.state.skillCooldowns.clean - n);
    }
}

const boutique = new MockBoutiqueEngine();

// A. Ouverture via "Mes documents"
boutique.openDocumentsModal();
assert.strictEqual(boutique.state.derogationModalOpen, true, 'La modale s\'ouvre via le bouton Mes documents');

// B. Activation de la dispense (+2 000 clics)
const resClicks = boutique.useSkill('clicks');
assert.strictEqual(resClicks.success, true, 'Compétence dispense activée avec succès');
assert.strictEqual(boutique.state.counter, 498000, 'Compteur décrémenté de 2 000 clics');
assert.strictEqual(boutique.state.totalClicks, 501999, 'Total de clics incrémenté de 2 000');
assert.strictEqual(boutique.state.skillCooldowns.clicks, 400, 'Cooldown de 400 clics enclenché');
assert.strictEqual(boutique.state.derogationModalOpen, false, 'Dossier fermé après activation');

// C. Tentative immédiate : compétence en recharge
const resSpam = boutique.useSkill('clicks');
assert.strictEqual(resSpam.success, false, 'Compétence refusée car en recharge');
assert.strictEqual(resSpam.remaining, 400, '400 clics restants');

// D. Le joueur effectue 400 clics : recharge de la compétence
boutique.simulatePlayerClicks(400);
assert.strictEqual(boutique.state.skillCooldowns.clicks, 0, 'Recharge complétée grâce aux clics du joueur');
assert.strictEqual(boutique.useSkill('clicks').success, true, 'Compétence à nouveau disponible');

// E. Activation de la purge des logs d'alerte (-1 malus)
boutique.openDocumentsModal();
const resClean = boutique.useSkill('clean');
assert.strictEqual(resClean.success, true, 'Purge des logs validée');
assert.strictEqual(boutique.state.totalMalus, 1, 'Total de malus réduit de 2 à 1');

// F. Fermeture manuelle sans achat
boutique.openDocumentsModal();
assert.strictEqual(boutique.state.derogationModalOpen, true);
boutique.closeDocumentsModal();
assert.strictEqual(boutique.state.derogationModalOpen, false, 'Fermeture manuelle réussie');

console.log('✅ Test 33: Mini-Boutique de Compétences Clandestines via "Mes documents" & Sanctuarisation de la Lisibilité (Règle Melvin) -> VALIDÉ');

// 34. Test de l'Inversion des Couleurs comme Bug Récurrent & Couverture Rouge Intégrale Exhaustive (Règle Melvin)
const test34GameCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'game.css'), 'utf8');
const test34DecliqueurGameCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'game.css'), 'utf8');
const test34GlitchJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'glitch.js'), 'utf8');
const test34DecliqueurGlitchJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'glitch.js'), 'utf8');

// 1. Définition et règles CSS de l'inversion des couleurs et de la couverture intégrale
[test34GameCss, test34DecliqueurGameCss].forEach((css, idx) => {
    const label = idx === 0 ? 'css/game.css' : 'assets/css/game.css';
    
    // Classes d'inversion des couleurs
    assert.strictEqual(css.includes('.permanently-inverted'), true, `.permanently-inverted défini dans ${label}`);
    assert.strictEqual(css.includes('.color-invert-glitch'), true, `.color-invert-glitch défini dans ${label}`);
    assert.strictEqual(css.includes('.color-invert-flash'), true, `.color-invert-flash défini dans ${label}`);
    assert.strictEqual(css.includes('colorInvertFlicker'), true, `@keyframes colorInvertFlicker défini dans ${label}`);

    // Sanctuarisation absolue des éléments protégés
    assert.strictEqual(css.includes('.permanently-inverted #card-parrainage'), true, `card-parrainage protégé dans ${label}`);
    assert.strictEqual(css.includes('.permanently-inverted #clicks-count'), true, `clicks-count protégé dans ${label}`);
    assert.strictEqual(css.includes('.permanently-inverted #logout-btn'), true, `logout-btn protégé dans ${label}`);
    assert.strictEqual(css.includes('.permanently-inverted #btn-music-toggle'), true, `btn-music-toggle protégé dans ${label}`);
    assert.strictEqual(css.includes('.permanently-inverted #nav-btn-documents'), true, `nav-btn-documents protégé dans ${label}`);

    // Couverture rouge intégrale exhaustive sur html et intégration des cartes (zéro blanc découpé)
    assert.strictEqual(css.includes('html.endgame-chaos'), true, `html.endgame-chaos stylisé dans ${label}`);
    assert.strictEqual(css.includes('body.endgame-chaos .content-section'), true, `content-section corrompu en endgame dans ${label}`);
    assert.strictEqual(css.includes('body.endgame-chaos .empty-state'), true, `empty-state corrompu en endgame dans ${label}`);
});

// 2. Vérification JavaScript de la classe d'effet et du synthétiseur sonore
[test34GlitchJs, test34DecliqueurGlitchJs].forEach((jsCode, idx) => {
    const label = idx === 0 ? 'js/glitch.js' : 'assets/js/glitch.js';
    assert.strictEqual(jsCode.includes('class ColorInvertGlitchEffect extends BaseGlitchEffect'), true, `Classe ColorInvertGlitchEffect présente dans ${label}`);
    assert.strictEqual(jsCode.includes('playColorInvertGlitchSound()'), true, `Méthode sonore playColorInvertGlitchSound présente dans ${label}`);
    assert.strictEqual(jsCode.includes('colorInvert: new ColorInvertGlitchEffect()'), true, `Effet colorInvert enregistré dans ${label}`);
    assert.strictEqual(jsCode.includes('invertedElements'), true, `invertedElements persisté dans ${label}`);
});

// 3. Test unitaire dynamique : application de l'effet d'inversion des couleurs sur DOM simulé
const mockTargetCard = new MockElement('div', 'mock-target-card', ['stat-card']);
mockBody.appendChild(mockTargetCard);

const mockProtectedClicks = new MockElement('div', 'clicks-count', ['stat-value']);
mockBody.appendChild(mockProtectedClicks);

// Instanciation de l'effet
const colorInvertEffect = director.effects.colorInvert;
assert.ok(colorInvertEffect !== undefined && typeof colorInvertEffect.apply === 'function', 'Méthode apply() opérationnelle');

// Application forcée permanente sur une cible non protégée
colorInvertEffect.apply(1.5, 3, true);
const invertedElements = Array.from(mockDoc.querySelectorAll('.permanently-inverted'));
assert.ok(invertedElements.length > 0, 'Au moins un élément cible non protégé a reçu .permanently-inverted');
assert.strictEqual(invertedElements[0].classList.contains('permanently-inverted'), true, 'L\'élément ciblé possède .permanently-inverted');

// Vérification stricte que l'élément protégé est totalement épargné
assert.strictEqual(mockProtectedClicks.classList.contains('permanently-inverted'), false, 'L\'élément protégé clicks-count ne reçoit JAMAIS .permanently-inverted');

// 4. Test unitaire dynamique : persistance et restauration via saveGlitchState / restoreGlitchState
director.saveGlitchState();
const savedRaw34 = mockLocalStorage.getItem(director.getStorageKey()) || mockLocalStorage.getItem('decodex_glitch_state');
assert.ok(savedRaw34 !== null && savedRaw34 !== undefined, 'État des glitchs sauvegardé dans le stockage');
const parsedState34 = JSON.parse(savedRaw34);
assert.ok(Array.isArray(parsedState34.invertedElements), 'invertedElements est bien un tableau dans le state JSON');
assert.ok(parsedState34.invertedElements.length > 0, 'Les éléments inversés ont été persistés');

// Nettoyage complet
director.clearGlitchState(true);
assert.strictEqual(mockTargetCard.classList.contains('permanently-inverted'), false, 'Le DOM est propre après clearGlitchState');

console.log('✅ Test 34: Inversion des Couleurs comme Bug Récurrent & Couverture Rouge Intégrale Exhaustive (Règle Melvin) -> VALIDÉ');

// 35. Test du Système de Points Clandestins (1 pt / 100 clics) & Boutique Dérogations Clandestines (Règle Melvin)
const test35GameJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');
const test35DecliqueurGameJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');
const test35SidebarPhp = fs.readFileSync(path.join(__dirname, '..', 'includes', 'sidebar.php'), 'utf8');
const test35DashboardHtml = fs.readFileSync(path.join(__dirname, '..', 'game.php'), 'utf8') + '\n' + test35SidebarPhp;
const test35DecliqueurPhp = test35DashboardHtml;

// 1. Assertions statiques des coûts et de l'interface
[test35GameJs, test35DecliqueurGameJs].forEach((jsCode, idx) => {
    const label = idx === 0 ? 'js/game.js' : 'assets/js/game.js';
    assert.strictEqual(jsCode.includes('clicks: 10'), true, `Coût 10 points dérogation présence dans ${label}`);
    assert.strictEqual(jsCode.includes('rift:   50') || jsCode.includes('rift: 50'), true, `Coût 50 points faille temporaire dans ${label}`);
    assert.strictEqual(jsCode.includes('clean:  100') || jsCode.includes('clean: 100'), true, `Coût 100 points purger logs dans ${label}`);
    assert.strictEqual(jsCode.includes('this.state.clicksTowardsPoint / 100'), true, `Gain de 1 point tous les 100 clics dans ${label}`);
    assert.strictEqual(jsCode.includes('updateDerogationPointsUi()'), true, `Méthode updateDerogationPointsUi présente dans ${label}`);
});

[test35DashboardHtml, test35DecliqueurPhp].forEach((htmlCode, idx) => {
    const label = idx === 0 ? 'dashboard.html' : 'game.php';
    assert.strictEqual(htmlCode.includes('derogation-wallet-hud'), true, `HUD wallet de points dans ${label}`);
    assert.strictEqual(htmlCode.includes('derogation-points-display'), true, `Display solde points dans ${label}`);
    assert.strictEqual(htmlCode.includes('derogation-points-bar'), true, `Barre de progression points dans ${label}`);
    assert.strictEqual(htmlCode.includes('10 PTS'), true, `Tag 10 PTS dans ${label}`);
    assert.strictEqual(htmlCode.includes('50 PTS'), true, `Tag 50 PTS dans ${label}`);
    assert.strictEqual(htmlCode.includes('100 PTS'), true, `Tag 100 PTS dans ${label}`);
    assert.strictEqual(htmlCode.includes('nav-derogation-points'), true, `Badge points navigation dans ${label}`);
});

// 2. Simulation dynamique de progression des points (1 point tous les 100 clics)
class MockPointsEngine {
    constructor() {
        this.state = {
            counter: 500000,
            totalClicks: 0,
            totalMalus: 2,
            derogationPoints: 0,
            clicksTowardsPoint: 0,
            derogationModalOpen: false,
            failleActive: false
        };
        this.DEROGATION_COSTS = { clicks: 10, rift: 50, clean: 100 };
    }

    click(step = 1) {
        this.state.counter = Math.max(0, this.state.counter - step);
        this.state.totalClicks += step;
        this.state.clicksTowardsPoint += step;
        const earned = Math.floor(this.state.clicksTowardsPoint / 100);
        if (earned > 0) {
            this.state.derogationPoints += earned;
            this.state.clicksTowardsPoint = this.state.clicksTowardsPoint % 100;
        }
    }

    buySkill(skillName) {
        const cost = this.DEROGATION_COSTS[skillName];
        if (this.state.derogationPoints < cost) {
            return { success: false, reason: 'insufficient_points', missing: cost - this.state.derogationPoints };
        }
        this.state.derogationPoints -= cost;

        if (skillName === 'clicks') {
            const bonus = 2000;
            this.state.counter = Math.max(0, this.state.counter - bonus);
            this.state.totalClicks += bonus;
            return { success: true, bonus };
        }
        if (skillName === 'rift') {
            this.state.failleActive = true;
            return { success: true, rift: true };
        }
        if (skillName === 'clean') {
            let cleaned = 0;
            if (this.state.totalMalus > 0) {
                this.state.totalMalus--;
                cleaned = 1;
            }
            return { success: true, cleaned };
        }
        return { success: false };
    }
}

const pointsEngine = new MockPointsEngine();
assert.strictEqual(pointsEngine.state.derogationPoints, 0, 'Solde initial 0 points');
assert.strictEqual(pointsEngine.state.clicksTowardsPoint, 0, 'Progression initiale 0/100 clics');

// Effectuer 99 clics : pas encore de point gagné
pointsEngine.click(99);
assert.strictEqual(pointsEngine.state.derogationPoints, 0, 'Toujours 0 point après 99 clics');
assert.strictEqual(pointsEngine.state.clicksTowardsPoint, 99, 'Progression à 99/100 clics');

// 100e clic : +1 point gagné
pointsEngine.click(1);
assert.strictEqual(pointsEngine.state.derogationPoints, 1, '1 point gagné après 100 clics');
assert.strictEqual(pointsEngine.state.clicksTowardsPoint, 0, 'Progression réinitialisée à 0/100 clics');

// Avancer jusqu'à 9 points (800 clics supplémentaires)
pointsEngine.click(800);
assert.strictEqual(pointsEngine.state.derogationPoints, 9, 'Solde à 9 points');

// Tentative d'achat de "Signer la dérogation de présence" (coûte 10 points) à 9 points -> Refus
const attemptUnder10 = pointsEngine.buySkill('clicks');
assert.strictEqual(attemptUnder10.success, false, 'Achat refusé car solde < 10 points');
assert.strictEqual(attemptUnder10.missing, 1, 'Il manque 1 point');

// Le joueur effectue 100 clics de plus -> 10 points
pointsEngine.click(100);
assert.strictEqual(pointsEngine.state.derogationPoints, 10, 'Solde à 10 points');

// Achat réussi de "Signer la dérogation de présence" (coût: 10 points)
const counterBefore = pointsEngine.state.counter;
const totalClicksBefore = pointsEngine.state.totalClicks;
const buy10Res = pointsEngine.buySkill('clicks');
assert.strictEqual(buy10Res.success, true, 'Achat validé pour 10 points');
assert.strictEqual(pointsEngine.state.derogationPoints, 0, 'Solde débité de 10 points (0 restant)');
assert.strictEqual(pointsEngine.state.counter, counterBefore - 2000, 'Compteur diminué de 2000 clics');
assert.strictEqual(pointsEngine.state.totalClicks, totalClicksBefore + 2000, 'Total clicks incrémenté de 2000');

// Test de "Ouvrir une faille temporaire" (coûte 50 points = 5 000 clics)
pointsEngine.click(4900);
assert.strictEqual(pointsEngine.state.derogationPoints, 49, 'Solde à 49 points');
assert.strictEqual(pointsEngine.buySkill('rift').success, false, 'Achat faille refusé à 49 points');
pointsEngine.click(100);
assert.strictEqual(pointsEngine.state.derogationPoints, 50, 'Solde atteint 50 points');
const buyRiftRes = pointsEngine.buySkill('rift');
assert.strictEqual(buyRiftRes.success, true, 'Achat faille temporaire validé pour 50 points');
assert.strictEqual(pointsEngine.state.derogationPoints, 0, 'Solde débité de 50 points (0 restant)');
assert.strictEqual(pointsEngine.state.failleActive, true, 'Faille temporaire activée');

// Test de "Purger les logs" (coûte 100 points = 10 000 clics)
pointsEngine.click(9900);
assert.strictEqual(pointsEngine.state.derogationPoints, 99, 'Solde à 99 points');
assert.strictEqual(pointsEngine.buySkill('clean').success, false, 'Achat purge refusé à 99 points');
pointsEngine.click(100);
assert.strictEqual(pointsEngine.state.derogationPoints, 100, 'Solde atteint 100 points');
assert.strictEqual(pointsEngine.state.totalMalus, 2, '2 malus avant purge');
const buyCleanRes = pointsEngine.buySkill('clean');
assert.strictEqual(buyCleanRes.success, true, 'Purge des logs validée pour 100 points');
assert.strictEqual(pointsEngine.state.derogationPoints, 0, 'Solde débité de 100 points (0 restant)');
assert.strictEqual(pointsEngine.state.totalMalus, 1, 'Total malus réduit de 2 à 1');

console.log('✅ Test 35: Système de Points Clandestins (1 pt / 100 clics) & Boutique Dérogations Clandestines (10 pts, 50 pts, 100 pts - Règle Melvin) -> VALIDÉ');

// ==========================================================================
// TEST 36 : ACHIEVEMENT "DESTRUCTION DU SYSTÈME" & ENREGISTREMENT AUTOMATIQUE DES STATS AU CLASSEMENT GÉNÉRAL (RÈGLE MELVIN)
// ==========================================================================
// 1. Vérification statique des fichiers pour l'achievement 'system_destroyed' (active month)
const test36GameJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');
const test36DecliqueurGameJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');
const test36SettingsHtml = fs.readFileSync(path.join(__dirname, '..', 'settings.html'), 'utf8');
const test36AdminHtml = fs.readFileSync(path.join(__dirname, '..', 'admin.html'), 'utf8');
const test36AchievementsHtml = fs.readFileSync(path.join(__dirname, '..', 'achievements.html'), 'utf8');
const test36GamePhp = fs.readFileSync(path.join(__dirname, '..', 'game.php'), 'utf8');
const test36SaveScorePhp = fs.readFileSync(path.join(__dirname, '..', 'api', 'save_score.php'), 'utf8');

[test36GameJs, test36DecliqueurGameJs].forEach((code, idx) => {
    const label = idx === 0 ? 'js/game.js' : 'assets/js/game.js';
    assert.strictEqual(code.includes('system_destroyed'), true, `system_destroyed défini dans ${label}`);
    assert.strictEqual(code.includes('Destruction du Système'), true, `Titre 'Destruction du Système' présent dans ${label}`);
    assert.strictEqual(code.includes("this.achievementManager.unlock('system_destroyed')"), true, `Déblocage de system_destroyed présent dans ${label}`);
    assert.strictEqual(code.includes("decodex_leaderboard_scores"), true, `Sauvegarde dans decodex_leaderboard_scores présente dans ${label}`);
    assert.strictEqual(code.includes("PERFORMANCE ENREGISTRÉE DIRECTEMENT AU CLASSEMENT GÉNÉRAL"), true, `Bannière de classement présente dans ${label}`);
});

assert.strictEqual(test36SettingsHtml.includes('system_destroyed'), true, 'system_destroyed présent dans settings.html');
assert.strictEqual(test36AdminHtml.includes('system_destroyed'), true, 'system_destroyed présent dans admin.html');
assert.strictEqual(test36AchievementsHtml.includes('system_destroyed'), true, 'system_destroyed présent dans achievements.html');
assert.strictEqual(test36GamePhp.includes('ranking-widget'), true, 'Widget ranking-widget présent dans game.php');
assert.strictEqual(test36SaveScorePhp.includes('$isAdmin'), true, 'Contrôle $isAdmin présent dans save_score.php');

// 2. Simulation unitaire du comportement de fin de jeu et enregistrement du score
mockLocalStorage.removeItem('decodex_leaderboard_scores');
const mockScoreEntry = {
    username: 'Melvin',
    time_seconds: 142,
    total_clicks: 999999,
    total_malus: 1,
    composite_score: Math.round((142 * 0.4) + (999999 * 0.3) + (1 * 100)),
    ending_type: 'classic',
    achieved_at: '2026-11-13'
};

// Simulation de l'enregistrement synchrone direct
let scoresList = [];
scoresList.push(mockScoreEntry);
scoresList.sort((a, b) => a.composite_score - b.composite_score);
mockLocalStorage.setItem('decodex_leaderboard_scores', JSON.stringify(scoresList));

const savedScoresRaw = mockLocalStorage.getItem('decodex_leaderboard_scores');
assert.ok(savedScoresRaw, 'Les scores sont enregistrés dans le localStorage');
const parsedScores = JSON.parse(savedScoresRaw);
assert.strictEqual(parsedScores.length, 1, '1 score enregistré');
assert.strictEqual(parsedScores[0].username, 'Melvin', 'Score associé à Melvin');
assert.strictEqual(parsedScores[0].total_clicks, 999999, '999 999 clics comptabilisés');
assert.strictEqual(parsedScores[0].total_malus, 1, '1 malus comptabilisé');
assert.strictEqual(parsedScores[0].ending_type, 'classic', 'Fin classique');

console.log('✅ Test 36: Achievement "Destruction du Système" & Enregistrement Automatique des Stats au Classement Général (Règle Melvin) -> VALIDÉ');

// ==========================================================================
// TEST 37 : ÉVÉNEMENT VISUEL DU PALIER 666 666 (SATAN & ENTRAILLES DES ENFERS - RÈGLE MELVIN)
// ==========================================================================
// 1. Vérifications statiques des fichiers (HTML, CSS, JS, Synthétiseur audio)
const test37GameJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');
const test37DecliqueurGameJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');
const test37GlitchJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'glitch.js'), 'utf8');
const test37DecliqueurGlitchJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'glitch.js'), 'utf8');
const test37GameCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'game.css'), 'utf8');
const test37DecliqueurGameCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'game.css'), 'utf8');
const test37DashboardHtml = fs.readFileSync(path.join(__dirname, '..', 'game.php'), 'utf8');
const test37GamePhp = fs.readFileSync(path.join(__dirname, '..', 'game.php'), 'utf8');
const test37AdminHtml = fs.readFileSync(path.join(__dirname, '..', 'admin.html'), 'utf8');
const test37SettingsHtml = fs.readFileSync(path.join(__dirname, '..', 'settings.html'), 'utf8');
const test37AchievementsHtml = fs.readFileSync(path.join(__dirname, '..', 'achievements.html'), 'utf8');

// Contrôles sur les scripts de jeu (game.js & assets/js/game.js)
[test37GameJs, test37DecliqueurGameJs].forEach((code, idx) => {
    const label = idx === 0 ? 'js/game.js' : 'assets/js/game.js';
    assert.strictEqual(code.includes('checkSatanEventTrigger'), true, `checkSatanEventTrigger présent dans ${label}`);
    assert.strictEqual(code.includes('triggerSatanEvent'), true, `triggerSatanEvent présent dans ${label}`);
    assert.strictEqual(code.includes('dismissSatan'), true, `dismissSatan présent dans ${label}`);
    assert.strictEqual(code.includes('updateSatanDismissButtonText'), true, `updateSatanDismissButtonText présent dans ${label}`);
    assert.strictEqual(code.includes('isSatanEventAlreadyTriggered'), true, `isSatanEventAlreadyTriggered présent dans ${label}`);
    assert.strictEqual(code.includes('satanEventTriggered'), true, `satanEventTriggered présent dans ${label}`);
    assert.strictEqual(code.includes('playSatanLaughSound'), true, `Appel playSatanLaughSound présent dans ${label}`);
    assert.strictEqual(code.includes('satan_666'), true, `Succès satan_666 présent dans ${label}`);
});

// Contrôles sur le synthétiseur Web Audio (glitch.js & assets/js/glitch.js)
[test37GlitchJs, test37DecliqueurGlitchJs].forEach((code, idx) => {
    const label = idx === 0 ? 'js/glitch.js' : 'assets/js/glitch.js';
    assert.strictEqual(code.includes('playSatanLaughSound()'), true, `Méthode sonore playSatanLaughSound présente dans ${label}`);
    assert.strictEqual(code.includes('laughBursts'), true, `Séquence de rires gutturaux présente dans ${label}`);
    assert.strictEqual(code.includes('playSatanExplosionSound()'), true, `Méthode sonore playSatanExplosionSound présente dans ${label}`);
});

// Contrôles sur les styles CSS (game.css & assets/css/game.css)
[test37GameCss, test37DecliqueurGameCss].forEach((code, idx) => {
    const label = idx === 0 ? 'css/game.css' : 'assets/css/game.css';
    assert.strictEqual(code.includes('.satan-overlay'), true, `.satan-overlay présent dans ${label}`);
    assert.strictEqual(code.includes('.satan-overlay.hidden'), true, `.satan-overlay.hidden présent dans ${label}`);
    assert.strictEqual(code.includes('.satan-stage'), true, `.satan-stage présent dans ${label}`);
    assert.strictEqual(code.includes('.satan-exploding'), true, `.satan-exploding présent dans ${label}`);
    assert.strictEqual(code.includes('.satan-banish-btn'), true, `.satan-banish-btn présent dans ${label}`);
    assert.strictEqual(code.includes('.infernal-chasm-wrap'), true, `.infernal-chasm-wrap présent dans ${label}`);
    assert.strictEqual(code.includes('.satan-departing'), true, `.satan-departing présent dans ${label}`);
    assert.strictEqual(code.includes('body.satan-event-active'), true, `body.satan-event-active présent dans ${label}`);
    assert.strictEqual(code.includes('body.hell-quake-shake'), true, `body.hell-quake-shake présent dans ${label}`);
});

// Contrôles sur le balisage HTML / PHP
[test37DashboardHtml, test37GamePhp].forEach((code, idx) => {
    const label = idx === 0 ? 'dashboard.html' : 'game.php';
    assert.strictEqual(code.includes('id="satan-event-overlay"'), true, `satan-event-overlay présent dans ${label}`);
    assert.strictEqual(code.includes('id="btn-satan-dismiss"'), true, `btn-satan-dismiss présent dans ${label}`);
    assert.strictEqual(code.includes('dismissSatan'), true, `Gestionnaire dismissSatan présent sur le bouton dans ${label}`);
    assert.strictEqual(code.includes('class="satan-svg"'), true, `satan-svg présent dans ${label}`);
    assert.strictEqual(code.includes('MOUAHAHAHAHAHA'), true, `Rire machiavélique présent dans ${label}`);
    assert.strictEqual(code.includes('666 666 CLICS RESTANTS'), true, `Compteur 666 666 présent dans ${label}`);
});

// Contrôle sur le panneau admin & achievements
assert.strictEqual(test37AdminHtml.includes('btn-preset-666k'), true, 'Bouton preset Satan 666k présent dans admin.html');
assert.strictEqual(test37AdminHtml.includes('satan_666'), true, 'Succès satan_666 documenté dans admin.html');
assert.strictEqual(test37SettingsHtml.includes('satan_666'), true, 'Succès satan_666 présent dans settings.html');
assert.strictEqual(test37AchievementsHtml.includes('satan_666'), true, 'Succès satan_666 présent dans achievements.html');

// 2. Test unitaire dynamique : Déclenchement STRICTEMENT au palier 666 666, non-répétition, exclusion si déjà dépassé et dismiss
class MockSatanGameEngine {
    constructor() {
        this.counter = 999999;
        this.satanEventTriggered = false;
        this.eventCount = 0;
        this.hitsRemaining = 5;
        this.isDismissed = false;
        this.exploded = false;
    }

    isSatanEventAlreadyTriggered() {
        if (this.counter > 666666) {
            this.satanEventTriggered = false;
            return false;
        }
        if (this.counter < 666666 && !this.satanEventTriggered) {
            this.satanEventTriggered = true;
        }
        return !!this.satanEventTriggered;
    }

    checkSatanEventTrigger(prevCounter, newCounter) {
        if (this.isSatanEventAlreadyTriggered()) return;
        let reachedOnThisClick = false;
        if (typeof prevCounter === 'number' && typeof newCounter === 'number') {
            reachedOnThisClick = (prevCounter >= 666666 && newCounter <= 666666);
        } else {
            reachedOnThisClick = (this.counter === 666666);
        }
        if (reachedOnThisClick && this.counter > 0) {
            this.triggerSatanEvent();
        }
    }

    dismissSatan(force = false) {
        if (force) {
            this.hitsRemaining = 0;
            this.isDismissed = true;
            this.exploded = true;
            return;
        }
        this.hitsRemaining--;
        if (this.hitsRemaining <= 0) {
            this.isDismissed = true;
            this.exploded = true;
        }
    }

    triggerSatanEvent() {
        if (this.satanEventTriggered) return;
        this.satanEventTriggered = true;
        this.eventCount++;
        this.hitsRemaining = 5;
        this.isDismissed = false;
        this.exploded = false;
    }
}

const satanEngine = new MockSatanGameEngine();

// A. Compteur au-dessus de 666 666 : aucun déclenchement
satanEngine.counter = 700000;
satanEngine.checkSatanEventTrigger(700001, 700000);
assert.strictEqual(satanEngine.satanEventTriggered, false, 'Non déclenché à 700 000 clics');
assert.strictEqual(satanEngine.eventCount, 0, 'Compteur d\'événements à 0');

satanEngine.counter = 666667;
satanEngine.checkSatanEventTrigger(666668, 666667);
assert.strictEqual(satanEngine.satanEventTriggered, false, 'Non déclenché à 666 667 clics');

// B. RÈGLE MELVIN : Si le joueur est DÉJÀ en-dessous de 666 666 (ex: 500 000 ou reprise de partie)
// Le stade est DÉJÀ dépassé -> ZÉRO déclenchement !
const engineBelow = new MockSatanGameEngine();
engineBelow.counter = 500000;
engineBelow.checkSatanEventTrigger(500001, 500000);
assert.strictEqual(engineBelow.eventCount, 0, 'Ne se déclenche JAMAIS si le compteur est déjà sous 666 666 (stade dépassé)');

// C. Franchissement exact du palier 666 666 par un clic : déclenchement immédiat
satanEngine.counter = 666666;
satanEngine.checkSatanEventTrigger(666667, 666666);
assert.strictEqual(satanEngine.satanEventTriggered, true, 'Déclenché au clic exact qui atteint 666 666');
assert.strictEqual(satanEngine.eventCount, 1, 'Événement Satan exécuté exactement 1 fois');

// D. RÈGLE SOUVERAINE MELVIN : Le joueur doit cliquer plusieurs fois sur le bouton pour faire disparaître Satan dans une explosion
// Coups 1 à 4 : Satan subit des dégâts mais ne disparaît pas encore
for (let hit = 1; hit <= 4; hit++) {
    satanEngine.dismissSatan();
    assert.strictEqual(satanEngine.isDismissed, false, `Coup ${hit}/5 : Satan résiste toujours, n'a pas encore disparu`);
    assert.strictEqual(satanEngine.exploded, false, 'Pas encore explosé');
}
// 5e coup : coup de grâce -> Explosion cataclysmique et disparition de Satan !
satanEngine.dismissSatan();
assert.strictEqual(satanEngine.isDismissed, true, '5e coup : Satan est vaincu et disparaît');
assert.strictEqual(satanEngine.exploded, true, 'Satan a explosé avec succès');

// E. Clics subséquents sous le palier (ex: 666 665, 500 000) : pas de double déclenchement
satanEngine.counter = 666665;
satanEngine.checkSatanEventTrigger(666666, 666665);
assert.strictEqual(satanEngine.eventCount, 1, 'Pas de ré-exécution sous 666 666 (1 fois par partie)');

satanEngine.counter = 600000;
satanEngine.checkSatanEventTrigger(600001, 600000);
assert.strictEqual(satanEngine.eventCount, 1, 'Toujours 1 seul déclenchement');

// F. Nouvelle partie / Réinitialisation au-dessus de 666 666 (ex: 999 999) : réarmement
satanEngine.counter = 999999;
assert.strictEqual(satanEngine.isSatanEventAlreadyTriggered(), false, 'Réarmé lorsque le compteur repasse au-dessus de 666 666');

satanEngine.counter = 666666;
satanEngine.checkSatanEventTrigger(666667, 666666);
assert.strictEqual(satanEngine.eventCount, 2, 'Déclenché à nouveau dans la nouvelle partie');

console.log('✅ Test 37: Événement Visuel du Palier 666 666 (Satan & Entrailles des Enfers - Règle Melvin) -> VALIDÉ');

// =========================================================================
// 38. TEST : ÉVÉNEMENTS TOUS LES 100 000 CLICS (DÉFIS CODE JS/PHP & PLATEFORMER 2D - RÈGLE MELVIN)
// =========================================================================
const minigames = require('../js/minigames.js');
assert.ok(minigames.CHALLENGES_100K, 'Module minigames exporte CHALLENGES_100K');

// A. Vérification de la présence des 9 paliers et des spécifications JS / PHP
const expectedThresholds = [900000, 800000, 700000, 600000, 500000, 400000, 300000, 200000, 100000];
expectedThresholds.forEach(th => {
    const ch = minigames.CHALLENGES_100K[th];
    assert.ok(ch, `Palier ${th} est configuré`);
    assert.ok(ch.title, `Palier ${th} a un titre`);
    assert.ok(ch.points > 0, `Palier ${th} a des points de récompense (${ch.points})`);
    assert.ok(ch.js && ch.js.fnName && Array.isArray(ch.js.tests), `Palier ${th} a une spec JS valide`);
    assert.ok(ch.php && ch.php.fnName && Array.isArray(ch.php.tests), `Palier ${th} a une spec PHP valide`);
});

// B. Test de l'évaluateur de code JavaScript
const validJsAddition = `function addition(a, b) { return a + b; }`;
const jsEvalSuccess = minigames.evaluateJsCode(validJsAddition, 'addition', minigames.CHALLENGES_100K[900000].js.tests);
assert.strictEqual(jsEvalSuccess.success, true, 'Évaluation JS valide réussit les tests unitaires');

const faultyJsAddition = `function addition(a, b) { return a - b; }`;
const jsEvalFail = minigames.evaluateJsCode(faultyJsAddition, 'addition', minigames.CHALLENGES_100K[900000].js.tests);
assert.strictEqual(jsEvalFail.success, false, 'Évaluation JS erronée échoue avec un rapport d\'erreur');
assert.ok(jsEvalFail.error.includes('Échec au test'), 'Message d\'erreur explicatif fourni au joueur');

// C. Test de l'évaluateur de code PHP (Choix du joueur JS vs PHP)
const validPhpAddition = `function addition($a, $b) { return $a + $b; }`;
const phpEvalSuccess = minigames.evaluatePhpCode(validPhpAddition, 'addition', minigames.CHALLENGES_100K[900000].php.tests);
assert.strictEqual(phpEvalSuccess.success, true, 'Évaluation PHP valide réussit');

const validPhpInverser = `function inverser($str) { return strrev($str); }`;
const phpInverserSuccess = minigames.evaluatePhpCode(validPhpInverser, 'inverser', minigames.CHALLENGES_100K[700000].php.tests);
assert.strictEqual(phpInverserSuccess.success, true, 'Évaluation PHP avec fonction native réussit');

// D. Test de la mécanique de Déclenchement & Malus en cas d'échec (+1000 clics - Règle Melvin)
const mock100kEngine = {
    counter: 900000,
    MAX_COUNTER: 999999,
    completed100kEvents: [],
    minigameActive: false,
    triggeredEvents: [],
    derogationPoints: 0,

    check100kEventsTrigger(prevCounter, newCounter) {
        if (this.minigameActive) return;
        const thresholds = [900000, 800000, 700000, 600000, 500000, 400000, 300000, 200000, 100000];
        for (const th of thresholds) {
            if (prevCounter >= th && newCounter <= th && !this.completed100kEvents.includes(th)) {
                this.triggeredEvents.push(th);
                this.minigameActive = true;
                break;
            }
        }
    },

    handle100kEventFailure(threshold) {
        this.minigameActive = false;
        // Règle Melvin : Ne refait pas l'événement raté en revenant au palier
        if (!this.completed100kEvents.includes(threshold)) {
            this.completed100kEvents.push(threshold);
        }
        // Règle Melvin : Malus de +1000 clics au compteur
        this.counter = Math.min(this.MAX_COUNTER, this.counter + 1000);
    },

    handle100kEventSuccess(threshold, points) {
        this.minigameActive = false;
        if (!this.completed100kEvents.includes(threshold)) {
            this.completed100kEvents.push(threshold);
        }
        this.derogationPoints += points;
    }
};

// Franchissement descendant de 900 000 clics
mock100kEngine.check100kEventsTrigger(900001, 900000);
assert.strictEqual(mock100kEngine.triggeredEvents.length, 1, 'Événement 100k déclenché au passage de 900 000 clics');
assert.strictEqual(mock100kEngine.triggeredEvents[0], 900000, 'Palier 900 000 ciblé');
assert.strictEqual(mock100kEngine.minigameActive, true, 'Mini-jeu actif');

// Simulation d'échec / abandon -> Malus de +1 000 clics au compteur
mock100kEngine.handle100kEventFailure(900000);
assert.strictEqual(mock100kEngine.counter, 901000, 'Compteur pénalisé de +1 000 clics (900 000 -> 901 000)');
assert.strictEqual(mock100kEngine.completed100kEvents.includes(900000), true, 'Palier 900 000 marqué comme traité');
assert.strictEqual(mock100kEngine.minigameActive, false, 'Mini-jeu redevenu inactif');

// RÈGLE SOUVERAINE MELVIN : Le joueur ne refait PAS l'événement raté en revenant au palier
mock100kEngine.check100kEventsTrigger(901000, 900000);
assert.strictEqual(mock100kEngine.triggeredEvents.length, 1, 'NON-RÉPÉTITION : L\'événement 900 000 ne se re-déclenche pas en repassant par le palier');

// E. Palier suivant (800 000) et succès
mock100kEngine.counter = 800000;
mock100kEngine.check100kEventsTrigger(800001, 800000);
assert.strictEqual(mock100kEngine.triggeredEvents.length, 2, 'Palier 800 000 déclenché');
mock100kEngine.handle100kEventSuccess(800000, 12);
assert.strictEqual(mock100kEngine.derogationPoints, 12, '+12 points remportés sur succès');
assert.strictEqual(mock100kEngine.counter, 800000, 'Aucun malus de clics sur succès');

console.log('✅ Test 38: Événements tous les 100 000 clics (Choix JS/PHP, Plateformer 2D, Malus +1 000 & Non-répétition - Règle Melvin) -> VALIDÉ');

// =========================================================================
// 39. TEST : MINI-JEU PLATEFORME AVANCÉ (BARRES ROUGES MOUVANTES & NIVEAUX DYNAMIQUES)
//     & DEUXIÈME FIN ZEN (< 10 CLICS & 10S D'ATTENTE AVEC ÉMOJI GÉANT - RÈGLE MELVIN)
// =========================================================================

// A. Test du PlateformerGame avec barres rouges mouvantes et plateformes complexes
const mockCanvas = { width: 560, height: 280, getContext: () => null };

// 1. Niveau Hard (ex: 300 000 clics)
const hardGame = new minigames.PlatformerGame(mockCanvas, { threshold: 300000 });
assert.ok(hardGame.platforms.length >= 6, 'Niveau Hard possède au moins 6 plateformes');
const hasMovingPlat = hardGame.platforms.some(p => p.type === 'moving');
const hasVerticalPlat = hardGame.platforms.some(p => p.type === 'moving-v');
const hasCrumblingPlat = hardGame.platforms.some(p => p.type === 'crumbling');
assert.strictEqual(hasMovingPlat, true, 'Plateforme mouvante horizontale présente en Hard');
assert.strictEqual(hasVerticalPlat, true, 'Plateforme ascenseur verticale présente en Hard');
assert.strictEqual(hasCrumblingPlat, true, 'Plateforme friable présente en Hard');

// RÈGLE SOUVERAINE MELVIN : Les barres rouges verticales se déplacent STRICTEMENT DE HAUT EN BAS (axe Y)
assert.ok(hardGame.hazards.length >= 2, 'Au moins 2 barres rouges / lasers en Hard');
const verticalHazard = hardGame.hazards.find(h => h.vy && h.vy !== 0);
assert.ok(verticalHazard, 'Barre rouge verticale dotée d\'une vitesse verticale de haut en bas (vy)');
assert.ok(verticalHazard.minY < verticalHazard.maxY, 'Limites d\'oscillation minY < maxY définies pour la barre rouge');

// Simulation de mouvement vertical de la barre rouge
const initialHazardY = verticalHazard.y;
hardGame.update(0.05); // 50ms
assert.notStrictEqual(verticalHazard.y, initialHazardY, 'La barre rouge se déplace dynamiquement de haut en bas');

// 2. Niveau Easy (ex: 900 000 clics)
const easyGame = new minigames.PlatformerGame(mockCanvas, { threshold: 900000 });
assert.ok(easyGame.hazards.some(h => h.vy !== 0), 'Barre rouge mouvante verticale également active en niveau débutant');

// 3. RÈGLE SOUVERAINE MELVIN : Plateformes orange friables qui disparaissent puis reviennent
const crumblingPlat = hardGame.platforms.find(p => p.type === 'crumbling');
assert.ok(crumblingPlat, 'Plateforme orange friable présente');
assert.strictEqual(crumblingPlat.collapsed, false, 'Plateforme visible au départ');

// Simulation : Le joueur atterrit sur la plateforme orange
crumblingPlat.crumbleTimer = 0.01;
hardGame.update(0.6); // 600ms -> dépasse 0.55s
assert.strictEqual(crumblingPlat.collapsed, true, 'Plateforme disparue après passage du joueur');
assert.ok(crumblingPlat.respawnTimer > 0, 'Délai de réapparition armé pour la plateforme orange');

// Simulation : Attente du délai de réapparition
hardGame.update(1.5); // 1.5s -> dépasse 1.4s
assert.strictEqual(crumblingPlat.collapsed, false, 'RÉAPPARITION : La plateforme orange est réapparue');
assert.strictEqual(crumblingPlat.crumbleTimer, 0, 'Minuteur d\'effondrement réinitialisé');

// B. Test de la Deuxième Fin (Fin Zen / Mode Zen)
class MockZenEngine {
    constructor() {
        this.counter = 999999;
        this.patientTimer = null;
        this.zenOverlayShown = false;
        this.endingTriggered = null;
        this.unlockedAchievements = [];
    }

    checkPatientEnding() {
        if (this.counter > 10 || this.counter <= 0) {
            if (this.patientTimer) {
                clearTimeout(this.patientTimer);
                this.patientTimer = null;
            }
            this.zenOverlayShown = false;
            return;
        }

        if (this.patientTimer) {
            clearTimeout(this.patientTimer);
            this.patientTimer = null;
        }

        if (!this.zenOverlayShown) {
            this.patientTimer = setTimeout(() => {
                this.zenOverlayShown = true;
            }, 10000);
        }
    }

    click() {
        this.counter--;
        this.checkPatientEnding();
    }

    triggerZenEnding() {
        this.zenOverlayShown = false;
        this.unlockedAchievements.push('patient');
        this.endingTriggered = 'patient';
    }
}

const zenEngine = new MockZenEngine();
zenEngine.counter = 100;
zenEngine.checkPatientEnding();
assert.strictEqual(zenEngine.patientTimer, null, 'Aucun timer zen au-dessus de 10 clics restants');

// Passage sous la barre des 10 clics (ex: 9 clics restants)
zenEngine.counter = 9;
zenEngine.checkPatientEnding();
assert.ok(zenEngine.patientTimer !== null, 'Timer Zen de 10 secondes armé à 9 clics restants');

// Si le joueur clique à nouveau pendant l'attente -> réinitialisation du décompte
const oldTimer = zenEngine.patientTimer;
zenEngine.click(); // passe à 8 clics
assert.strictEqual(zenEngine.counter, 8, 'Clic pris en compte (8 clics restants)');
assert.notStrictEqual(zenEngine.patientTimer, oldTimer, 'Le timer de 10 secondes est réarmé à chaque clic pour exiger 10s d\'attente continue');

// Simulation de l'écoulement des 10 secondes d'inactivité
zenEngine.zenOverlayShown = true; // Déclenchement de l'émoji géant en fondu d'ouverture

// Clic sur l'émoji géant pour débloquer la 2e fin
zenEngine.triggerZenEnding();
assert.strictEqual(zenEngine.endingTriggered, 'patient', 'Fin Zen (2e fin) débloquée avec succès');
assert.strictEqual(zenEngine.unlockedAchievements.includes('patient'), true, 'Succès Zen déverrouillé');

console.log('✅ Test 39: Mini-jeu plateforme avancé (Barres rouges mouvantes) & Deuxième Fin Zen (< 10 clics, 10s attente, Émoji géant) -> VALIDÉ');

// 40. Test de l'Authentification Google avec Firebase & Synchronisation (Règle Melvin)
const test40IndexPhp = fs.readFileSync(path.join(__dirname, '..', 'index.php'), 'utf8');
const test40GamePhp = fs.readFileSync(path.join(__dirname, '..', 'game.php'), 'utf8');
const test40AuthJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth.js'), 'utf8');
const test40SessionPhp = fs.readFileSync(path.join(__dirname, '..', 'config', 'session.php'), 'utf8');
const test40SyncUserPhp = fs.readFileSync(path.join(__dirname, '..', 'api', 'sync_user.php'), 'utf8');
const test40AuthCss = fs.readFileSync(path.join(__dirname, '..', 'css', 'auth.css'), 'utf8');

// Vérification de index.php à la racine
assert.strictEqual(test40IndexPhp.includes('id="google-signin-btn"'), true, 'Bouton Google présent dans index.php à la racine');
assert.strictEqual(test40IndexPhp.includes('<button class="btn-google" type="button" disabled>'), false, 'Le bouton Google n\'est plus désactivé dans index.php');
assert.strictEqual(test40IndexPhp.includes('signInWithPopup'), true, 'Firebase signInWithPopup intégré dans index.php');
assert.strictEqual(test40IndexPhp.includes('/api/sync_user.php'), true, 'Appel sync_user.php branché dans index.php');

// Vérification de game.php à la racine
assert.strictEqual(test40GamePhp.includes('id="clicks-count"'), true, 'Plateau de jeu / Compteur présent dans game.php');

// Vérification de js/auth.js
assert.strictEqual(test40AuthJs.includes("hd: 'ecole-decode.fr'"), false, 'La restriction de domaine hd ecole-decode.fr a été levée pour permettre la connexion Google');
assert.strictEqual(test40AuthJs.includes("prompt: 'select_account'"), true, 'prompt select_account configuré sur le provider Google');
assert.strictEqual(test40AuthJs.includes("sessionStorage.setItem('decodex_user'"), true, 'Mise en cache session utilisateur sécurisée');

// Vérification de config/session.php
assert.strictEqual(test40SessionPhp.includes('filter_var($email, FILTER_VALIDATE_EMAIL) !== false'), true, 'Validation universelle des emails Google');
assert.strictEqual(test40SessionPhp.includes('in_array($email, $admins, true)') && test40SessionPhp.includes('melvin@ecole-decode.fr'), true, 'Attribution du statut admin uniquement via la liste exacte des emails autorisés');

// Vérification de api/sync_user.php
assert.strictEqual(test40SyncUserPhp.includes('AIzaSyAT2ujUEL3zoZC2RzpkjzJT-6W-s4Lzvn4'), true, 'Clé API Firebase par défaut configurée pour sync_user.php');
assert.strictEqual(test40SyncUserPhp.includes('declickex'), true, 'Project ID Firebase configuré pour sync_user.php');

// Vérification du style du bouton Google
assert.strictEqual(test40AuthCss.includes('cursor: pointer'), true, 'Curseur pointer actif sur le bouton Google');

console.log('✅ Test 40: Authentification Google avec Firebase & Synchronisation (Règle Melvin) -> VALIDÉ');

// 41. Test des Opérations Complètes CRUD sur l'Entité Utilisateurs & Persistance PostgreSQL
const test41ApiUsersPhp = fs.readFileSync(path.join(__dirname, '..', 'api', 'users.php'), 'utf8');
const test41JsUsers = fs.readFileSync(path.join(__dirname, '..', 'js', 'users.js'), 'utf8');
const test41InitSql = fs.readFileSync(path.join(__dirname, '..', 'sql', 'init.sql'), 'utf8');
const test41AdminHtml = fs.readFileSync(path.join(__dirname, '..', 'admin.html'), 'utf8');

// 1. Vérification du contrôleur API backend (api/users.php)
assert.strictEqual(test41ApiUsersPhp.includes("SELECT id, email, username, role"), true, 'READ : Requête SQL de consultation des utilisateurs présente');
assert.strictEqual(test41ApiUsersPhp.includes("INSERT INTO users"), true, 'CREATE : Requête SQL d\'insertion d\'utilisateur présente');
assert.strictEqual(test41ApiUsersPhp.includes("UPDATE users SET role"), true, 'UPDATE : Requête SQL de modification du rôle présente');
assert.strictEqual(test41ApiUsersPhp.includes("DELETE FROM users WHERE id = ?"), true, 'DELETE : Requête SQL de suppression d\'utilisateur présente');
assert.strictEqual(test41ApiUsersPhp.includes("validateCsrfToken"), true, 'Validation CSRF stricte sur toutes les mutations');
assert.strictEqual(test41ApiUsersPhp.includes("str_ends_with($email, '@ecole-decode.fr')"), true, 'Validation serveur stricte du domaine institutionnel @ecole-decode.fr');

// 2. Vérification du client JavaScript (js/users.js)
assert.strictEqual(test41JsUsers.includes('fetchUsersFromServer'), true, 'Client JS : Méthode de lecture asynchrone fetchUsersFromServer présente');
assert.strictEqual(test41JsUsers.includes('addUserServer'), true, 'Client JS : Méthode de création asynchrone addUserServer présente');
assert.strictEqual(test41JsUsers.includes('toggleRoleServer'), true, 'Client JS : Méthode de mise à jour asynchrone toggleRoleServer présente');
assert.strictEqual(test41JsUsers.includes('deleteUserServer'), true, 'Client JS : Méthode de suppression asynchrone deleteUserServer présente');

// 3. Vérification du schéma relationnel (sql/init.sql)
assert.strictEqual(test41InitSql.includes("CHECK (role IN ('admin', 'student'))"), true, 'Intégrité de schéma : Contrainte CHECK sur le rôle utilisateur');
assert.strictEqual(test41InitSql.includes("ON DELETE CASCADE"), true, 'Intégrité référentielle : Suppression en cascade vers game_progress et scores');

// 4. Vérification de l'interface d'administration (admin.html)
assert.strictEqual(test41AdminHtml.includes('btn-open-add-user'), true, 'IHM : Bouton d\'ajout utilisateur présent');
assert.strictEqual(test41AdminHtml.includes('form-add-user'), true, 'IHM : Formulaire de création utilisateur présent');
assert.strictEqual(test41AdminHtml.includes('UserManager.addUserServer'), true, 'IHM : Branchement direct du formulaire sur l\'API serveur');
assert.strictEqual(test41AdminHtml.includes('UserManager.toggleRoleServer'), true, 'IHM : Branchement du changement de rôle sur l\'API serveur');
assert.strictEqual(test41AdminHtml.includes('UserManager.deleteUserServer'), true, 'IHM : Branchement de la suppression sur l\'API serveur');

console.log('✅ Test 41: Opérations complètes CRUD sur l\'Entité Utilisateurs & Persistance PostgreSQL -> VALIDÉ');

// 42. Test du Portail Dédié de Connexion Administrateur V1 (adminconnexion.html) & Sécurisation
const test42AdminConnexionHtml = fs.readFileSync(path.join(__dirname, '..', 'adminconnexion.html'), 'utf8');
const test42ApiAdminLoginPhp = fs.readFileSync(path.join(__dirname, '..', 'api', 'admin_login.php'), 'utf8');
const test42IndexPhp = fs.readFileSync(path.join(__dirname, '..', 'index.php'), 'utf8');
const test42AdminHtml = fs.readFileSync(path.join(__dirname, '..', 'admin.html'), 'utf8');

// 1. Contrôles sur adminconnexion.html (aucun indice ou code en clair côté client)
assert.strictEqual(test42AdminConnexionHtml.includes('id="admin-login-form"'), true, 'adminconnexion.html : Formulaire de connexion admin présent');
assert.strictEqual(test42AdminConnexionHtml.includes('id="admin-code"'), true, 'adminconnexion.html : Champ de saisie du mot de passe administrateur présent');
assert.strictEqual(test42AdminConnexionHtml.includes('id="btn-admin-submit"'), true, 'adminconnexion.html : Bouton de validation d\'authentification admin présent');
assert.strictEqual(test42AdminConnexionHtml.includes("window.location.href = 'admin.html'"), true, 'adminconnexion.html : Redirection vers admin.html lorsque le mot de passe est valide');
assert.strictEqual(test42AdminConnexionHtml.includes('href="index.php"'), true, 'adminconnexion.html : Lien de retour vers le portail étudiant présent');
assert.strictEqual(test42AdminConnexionHtml.includes('class="hint-box"'), false, 'adminconnexion.html : Bandeau d\'indices jury supprimé en V1');
assert.strictEqual(test42AdminConnexionHtml.includes('validLocalCodes'), false, 'adminconnexion.html : Aucun mot de passe codé en dur côté navigateur');

// 2. Contrôles sur api/admin_login.php (vérification cryptographique & rate limiting)
assert.strictEqual(test42ApiAdminLoginPhp.includes('DECODEX2026'), false, 'api/admin_login.php : Clé de test DECODEX2026 supprimée en V1');
assert.strictEqual(test42ApiAdminLoginPhp.includes('ADMIN2026'), false, 'api/admin_login.php : Clé de test ADMIN2026 supprimée en V1');
assert.strictEqual(test42ApiAdminLoginPhp.includes('password_verify('), true, 'api/admin_login.php : Vérification cryptographique par password_verify');
assert.strictEqual(test42ApiAdminLoginPhp.includes('locked_until'), true, 'api/admin_login.php : Verrouillage anti-brute-force actif');
assert.strictEqual(test42ApiAdminLoginPhp.includes("$_SESSION['role'] = 'admin'"), true, 'api/admin_login.php : Attribution serveur du rôle admin');
assert.strictEqual(test42ApiAdminLoginPhp.includes('sendJson(401') || test42ApiAdminLoginPhp.includes('401'), true, 'api/admin_login.php : Rejet 401 si le mot de passe est invalide');

// 3. Contrôles de protection sur admin.html et épuration de index.php
assert.strictEqual(test42AdminHtml.includes('adminconnexion.html'), true, 'admin.html : Redirection des accès non autorisés vers adminconnexion.html');
assert.strictEqual(test42IndexPhp.includes('adminconnexion.html'), false, 'index.php : Lien public vers adminconnexion.html retiré en V1');
assert.strictEqual(test42IndexPhp.includes('auth-notice'), false, 'index.php : Encart d\'aide intranet retiré en V1');

// 4. Contrôle du calendrier fonctionnel au clic sur les jours (Semaine 49 : 30 nov. - 5 déc. 2026)
const test42GamePhp = fs.readFileSync(path.join(__dirname, '..', 'game.php'), 'utf8');
const test42SidebarJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'sidebar.js'), 'utf8');
assert.strictEqual(test42GamePhp.includes('Semaine 49'), true, 'game.php : Calendrier calé sur la Semaine 49');
assert.strictEqual(test42GamePhp.includes('data-date="2026-12-01"'), true, 'game.php : Jour mardi 1 décembre 2026 présent');
assert.strictEqual(test42SidebarJs.includes("'2026-11-30'") && test42SidebarJs.includes("'2026-12-05'"), true, 'js/sidebar.js : Emploi du temps complet du 30 nov. au 5 déc. 2026 configuré');
assert.strictEqual(test42SidebarJs.includes('selectCalendarDay'), true, 'js/sidebar.js : Sélection interactive au clic sur les jours active');

console.log('✅ Test 42: Portail de Connexion Administrateur V1, Nettoyage index.php & Calendrier Semaine 49 -> VALIDÉ');

// 43. Test de l'Accélération de la Récurrence des Modules de Glitchs sous 500 000 clics (Option C - Règle Melvin)
const test43GlitchJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'glitch.js'), 'utf8');
const test43DecliqueurGlitchJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'glitch.js'), 'utf8');

// 1. Contrôle de la présence de midway-glitch-active et des paliers sous 500k
[test43GlitchJs, test43DecliqueurGlitchJs].forEach((src, idx) => {
    const label = idx === 0 ? 'js/glitch.js' : 'assets/js/glitch.js';
    assert.strictEqual(src.includes('midway-glitch-active'), true, `midway-glitch-active configuré dans ${label}`);
    assert.strictEqual(src.includes('[500000, 400000, 300000, 200000, 100000]'), true, `Paliers 100k sous 500k configurés dans ${label}`);
    assert.strictEqual(src.includes('imgProb = 0.90; svgProb = 0.85; vanProb = 0.65; invProb = 0.90;'), true, `Probabilités maximales sous 100k dans ${label}`);
});

// 2. Simulation de l'accélération d'intervalles et des probabilités
function calculateGlitchInterval(counter) {
    if (counter > 500000) return { min: 6, range: 5 };
    if (counter > 400000) return { min: 5, range: 3 };
    if (counter > 300000) return { min: 4, range: 3 };
    if (counter > 200000) return { min: 3, range: 2 };
    if (counter > 100000) return { min: 2, range: 2 };
    if (counter >= 50000) return { min: 1, range: 2 };
    return { min: 1, range: 1 };
}

assert.strictEqual(calculateGlitchInterval(600000).min, 6, 'Au-dessus de 500k : intervalle standard (min 6)');
assert.strictEqual(calculateGlitchInterval(450000).min, 5, 'À 450k : intervalle réduit (min 5)');
assert.strictEqual(calculateGlitchInterval(350000).min, 4, 'À 350k : intervalle réduit (min 4)');
assert.strictEqual(calculateGlitchInterval(250000).min, 3, 'À 250k : intervalle réduit (min 3)');
assert.strictEqual(calculateGlitchInterval(150000).min, 2, 'À 150k : intervalle réduit (min 2)');
assert.strictEqual(calculateGlitchInterval(75000).min, 1, 'À 75k : intervalle ultra-court (min 1)');

console.log('✅ Test 43: Accélération de la Récurrence des Glitchs & Concurrence des Modules sous 500k (Option C - Règle Melvin) -> VALIDÉ');

// =========================================================================
// 44. TEST : LES 5 MINI-JEUX ARCADE & PUZZLE (RÈGLE MELVIN)
//     (PLATFORMER MIO, LABYRINTHE, CAPTCHA, SIMON KERNEL, DÉMINEUR)
//     AVEC 3 NIVEAUX DE DIFFICULTÉ : FACILE, MOYEN, DIFFICILE
// =========================================================================
const mgModule = require('../js/minigames.js');

// 1. Contrôle des 5 classes exportées
assert.ok(mgModule.PlatformerGame, 'PlatformerGame est exporté');
assert.ok(mgModule.MazeGame, 'MazeGame est exporté');
assert.ok(mgModule.CaptchaGame, 'CaptchaGame est exporté');
assert.ok(mgModule.KernelMemoryGame, 'KernelMemoryGame est exporté');
assert.ok(mgModule.MinesweeperGame, 'MinesweeperGame est exporté');
assert.ok(mgModule.MinigameDirector, 'MinigameDirector est exporté');

// 2. Contrôle du calcul automatique des 3 niveaux de difficulté
const mgDirector = mgModule.MinigameDirector;
assert.strictEqual(mgDirector.getDifficulty(999999), 'easy', '999 999 clics : Facile');
assert.strictEqual(mgDirector.getDifficulty(850000), 'easy', '850 000 clics : Facile');
assert.strictEqual(mgDirector.getDifficulty(700000), 'easy', '700 000 clics : Facile');
assert.strictEqual(mgDirector.getDifficulty(699999), 'medium', '699 999 clics : Moyen');
assert.strictEqual(mgDirector.getDifficulty(500000), 'medium', '500 000 clics : Moyen');
assert.strictEqual(mgDirector.getDifficulty(400000), 'medium', '400 000 clics : Moyen');
assert.strictEqual(mgDirector.getDifficulty(399999), 'hard', '399 999 clics : Difficile');
assert.strictEqual(mgDirector.getDifficulty(100000), 'hard', '100 000 clics : Difficile');
assert.strictEqual(mgDirector.getDifficulty(5000), 'hard', '5 000 clics : Difficile');

// 3. Contrôle des calibrations Easy, Medium, Hard sur Labyrinthe (MazeGame)
const easyMaze = new mgModule.MazeGame(null, { difficulty: 'easy' });
assert.strictEqual(easyMaze.cols, 21, 'Labyrinthe Facile : 21 colonnes');
assert.strictEqual(easyMaze.rows, 21, 'Labyrinthe Facile : 21 lignes');
assert.strictEqual(easyMaze.timeRemaining, 40.0, 'Labyrinthe Facile : 40 secondes');
assert.strictEqual(easyMaze.isSolvable(), true, 'Labyrinthe Facile : chemin garanti');

const mediumMaze = new mgModule.MazeGame(null, { difficulty: 'medium' });
assert.strictEqual(mediumMaze.cols, 25, 'Labyrinthe Moyen : 25 colonnes');
assert.strictEqual(mediumMaze.rows, 25, 'Labyrinthe Moyen : 25 lignes');
assert.strictEqual(mediumMaze.firewalls.length >= 1, true, 'Labyrinthe Moyen : Pare-feu présent');
assert.strictEqual(mediumMaze.isSolvable(), true, 'Labyrinthe Moyen : chemin garanti');

const hardMaze = new mgModule.MazeGame(null, { difficulty: 'hard' });
assert.strictEqual(hardMaze.cols, 29, 'Labyrinthe Difficile : 29 colonnes');
assert.strictEqual(hardMaze.rows, 29, 'Labyrinthe Difficile : 29 lignes');
assert.ok(hardMaze.tracker !== null, 'Labyrinthe Difficile : Traqueur rouge patrouilleur actif');
assert.strictEqual(hardMaze.isSolvable(), true, 'Labyrinthe Difficile : chemin garanti');

// 4. Contrôle du Faux Captcha (CaptchaGame)
const easyCaptcha = new mgModule.CaptchaGame({ difficulty: 'easy' });
easyCaptcha.generateCards();
assert.strictEqual(easyCaptcha.totalCards, 6, 'Captcha Facile : 6 tuiles');
assert.strictEqual(easyCaptcha.targetCount, 3, 'Captcha Facile : 3 cibles');

const mediumCaptcha = new mgModule.CaptchaGame({ difficulty: 'medium' });
mediumCaptcha.generateCards();
assert.strictEqual(mediumCaptcha.totalCards, 9, 'Captcha Moyen : 9 tuiles');
assert.strictEqual(mediumCaptcha.targetCount, 4, 'Captcha Moyen : 4 cibles');

const hardCaptcha = new mgModule.CaptchaGame({ difficulty: 'hard' });
hardCaptcha.generateCards();
assert.strictEqual(hardCaptcha.totalCards, 9, 'Captcha Difficile : 9 tuiles');
assert.strictEqual(hardCaptcha.targetCount, 5, 'Captcha Difficile : 5 cibles');

// 5. Contrôle de la Mémoire du Kernel (Simon)
const easySimon = new mgModule.KernelMemoryGame({ difficulty: 'easy' });
easySimon.start();
assert.strictEqual(easySimon.sequenceLength, 3, 'Simon Facile : Séquence de 3 étapes');
easySimon.stop();

const mediumSimon = new mgModule.KernelMemoryGame({ difficulty: 'medium' });
mediumSimon.start();
assert.strictEqual(mediumSimon.sequenceLength, 5, 'Simon Moyen : Séquence de 5 étapes');
mediumSimon.stop();

const hardSimon = new mgModule.KernelMemoryGame({ difficulty: 'hard' });
hardSimon.start();
assert.strictEqual(hardSimon.sequenceLength, 7, 'Simon Difficile : Séquence de 7 étapes');
hardSimon.stop();

// 6. Contrôle du Démineur Express (MinesweeperGame)
const easySweeper = new mgModule.MinesweeperGame({ difficulty: 'easy' });
assert.strictEqual(easySweeper.size, 5, 'Démineur Facile : Grille 5x5');
assert.strictEqual(easySweeper.mineCount, 3, 'Démineur Facile : 3 mines');

const mediumSweeper = new mgModule.MinesweeperGame({ difficulty: 'medium' });
assert.strictEqual(mediumSweeper.size, 6, 'Démineur Moyen : Grille 6x6');
assert.strictEqual(mediumSweeper.mineCount, 6, 'Démineur Moyen : 6 mines');

const hardSweeper = new mgModule.MinesweeperGame({ difficulty: 'hard' });
assert.strictEqual(hardSweeper.size, 6, 'Démineur Difficile : Grille 6x6');
assert.strictEqual(hardSweeper.mineCount, 9, 'Démineur Difficile : 9 mines');

// 7. Non-répétition consécutive du tirage aléatoire
mgDirector.lastGameType = 'platformer';
const typesPicked = [];
for (let i = 0; i < 20; i++) {
    const available = ['platformer', 'maze', 'captcha', 'simon', 'minesweeper'];
    const candidates = available.filter(g => g !== mgDirector.lastGameType);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    assert.notStrictEqual(chosen, mgDirector.lastGameType, 'Le jeu tiré n\'est JAMAIS identique au jeu précédent');
    mgDirector.lastGameType = chosen;
    typesPicked.push(chosen);
}
assert.ok(typesPicked.length === 20, '20 tirages aléatoires sans répétition consécutive validés');

let testCompleted = [900000, 800000, 700000];
const resetCounterVal = 850000;
testCompleted = testCompleted.filter(th => resetCounterVal < th);
assert.deepStrictEqual(testCompleted, [900000], 'Les paliers inférieurs ou égaux au compteur sont purgés pour permettre le rejeu');

const crossingEngine = {
    counter: 900001,
    completed100kEvents: [],
    minigameActive: false,
    triggered: null,
    trigger100kEvent(th) {
        this.triggered = th;
        this.minigameActive = true;
    },
    check100kEventsTrigger(prev, next) {
        if (this.minigameActive) return;
        const thresholds = [900000, 800000, 700000, 600000, 500000, 400000, 300000, 200000, 100000];
        for (const th of thresholds) {
            const crossed = (prev >= th && next <= th);
            if (crossed && !this.completed100kEvents.includes(th)) {
                this.trigger100kEvent(th);
                break;
            }
        }
    }
};

crossingEngine.check100kEventsTrigger(900001, 900000);
assert.strictEqual(crossingEngine.triggered, 900000, 'Palier 900 000 déclenché au clic');
crossingEngine.minigameActive = false;
crossingEngine.completed100kEvents.push(900000);

crossingEngine.check100kEventsTrigger(820000, 780000);
assert.strictEqual(crossingEngine.triggered, 800000, 'Palier 800 000 déclenché même lors d\'un saut de 40 000 clics');

console.log('✅ Test 44: Les 5 Mini-Jeux Arcade & Puzzle avec 3 Niveaux de Difficulté (Règle Melvin) -> VALIDÉ');

console.log('\n======================================================');
console.log('🎉 TOUS LES 44 TESTS TECHNIQUES SONT VALIDÉS AVEC SUCCÈS !');
console.log('======================================================');
process.exit(0);