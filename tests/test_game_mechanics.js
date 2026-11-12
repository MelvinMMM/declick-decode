// Test suite technique automatisée pour Décliqueur (Leaderboard & Game State)
const assert = require('assert');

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
    return `CLICS : ${clicsCount} • ${timeStr.toUpperCase()} • ${row.total_malus || 0} MALUS`;
}

const statsLine1 = formatRankingStats(mockScores[0]);
assert.strictEqual(statsLine1, 'CLICS : 464 • 6M 52S • 1 MALUS');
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

// Simuler un joueur qui clique 150 fois en 3 secondes (50 clics/sec via multi-touch ou auto-click)
registerClicks(150);
assert.strictEqual(state.counter, 999999 - 150);
assert.strictEqual(state.totalClicks, 150);
assert.strictEqual(state.clicksBuffer, 150);

// Flush buffer (envoi serveur simulé)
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

console.log('\n=========================================');
console.log('🎉 TOUS LES TESTS TECHNIQUES SONT VALIDÉS !');
console.log('=========================================');

