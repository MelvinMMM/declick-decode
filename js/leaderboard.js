'use strict';

window.LeaderboardModule = (() => {
    const STORAGE_KEY = 'decodex_leaderboard_scores';

    const DEFAULT_SCORES = [];

    function sortScores(list) {
        if (!Array.isArray(list)) return [];
        return [...list].sort((a, b) => {
            const scoreA = (typeof a.composite_score === 'number' && !isNaN(a.composite_score))
                ? a.composite_score
                : ((a.time_seconds || 0) + (a.total_clicks || 0));
            const scoreB = (typeof b.composite_score === 'number' && !isNaN(b.composite_score))
                ? b.composite_score
                : ((b.time_seconds || 0) + (b.total_clicks || 0));
            return scoreA - scoreB;
        });
    }

    function getLocalScores() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw !== null) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) {
                    return sortScores(parsed);
                }
            }
        } catch (e) {}
        return [];
    }

    function saveLocalScore(scoreObj) {
        let scores = getLocalScores();
        const username = scoreObj.username || 'Joueur';
        const existingIdx = scores.findIndex(s => s.username && s.username.toLowerCase() === username.toLowerCase());

        const newEntry = {
            username: username,
            time_seconds: Math.max(1, parseInt(scoreObj.time_seconds, 10) || 1),
            total_clicks: Math.max(0, parseInt(scoreObj.total_clicks, 10) || 0),
            total_malus: Math.max(0, parseInt(scoreObj.total_malus, 10) || 0),
            composite_score: (typeof scoreObj.composite_score === 'number' && !isNaN(scoreObj.composite_score))
                ? scoreObj.composite_score
                : Math.round(((scoreObj.time_seconds || 1) * 0.4) + ((scoreObj.total_clicks || 0) * 0.3) + ((scoreObj.total_malus || 0) * 100)),
            ending_type: scoreObj.ending_type || 'classic',
            achieved_at: scoreObj.achieved_at || new Date().toISOString().split('T')[0]
        };

        if (existingIdx !== -1) {
            scores[existingIdx] = { ...scores[existingIdx], ...newEntry };
        } else {
            scores.push(newEntry);
        }

        scores = sortScores(scores);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
        } catch (e) {}
        return scores;
    }

    function mergeScores(remoteScores, localScores) {
        const map = new Map();
        localScores.forEach(s => {
            if (s && s.username) map.set(s.username.toLowerCase(), s);
        });
        remoteScores.forEach(s => {
            if (s && s.username) {
                const key = s.username.toLowerCase();
                if (!map.has(key)) {
                    map.set(key, s);
                } else {
                    const existing = map.get(key);
                    if ((s.composite_score || 999999) < (existing.composite_score || 999999)) {
                        map.set(key, s);
                    }
                }
            }
        });
        return sortScores(Array.from(map.values()));
    }

    function isAdminUser() {
        try {
            if (window.UserManager && typeof window.UserManager.isAdmin === 'function' && window.UserManager.isAdmin()) {
                return true;
            }
            const raw = sessionStorage.getItem('decodex_user') || localStorage.getItem('decodex_user');
            if (raw) {
                const u = JSON.parse(raw);
                if (u && u.role === 'admin') return true;
            }
        } catch (e) {}
        return false;
    }

    async function fetchScores() {
        try {
            if (window.DecodexApi && typeof window.DecodexApi.request === 'function') {
                const data = await window.DecodexApi.request('get_leaderboard.php', { cache: 'no-store' });
                if (data && Array.isArray(data.leaderboard)) {
                    const sorted = sortScores(data.leaderboard);
                    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(sorted)); } catch (e) {}
                    return sorted;
                }
            }
        } catch (e) {
            if (e && (e.status === 401 || e.status === 403)) {
                return [];
            }
        }
        return getLocalScores();
    }

    async function saveScore(scoreObj) {
        if (isAdminUser() || scoreObj?.role === 'admin') {
            return await fetchScores();
        }

        const updatedScores = saveLocalScore(scoreObj);
        updateWidget(updatedScores);

        try {
            if (typeof BroadcastChannel !== 'undefined') {
                const bc = new BroadcastChannel('decodex_leaderboard_channel');
                bc.postMessage({ type: 'LEADERBOARD_UPDATE', scores: updatedScores });
                bc.close();
            }
        } catch (e) {}

        try {
            if (window.DecodexApi && typeof window.DecodexApi.request === 'function') {
                await window.DecodexApi.request('save_score.php', {
                    method: 'POST',
                    body: scoreObj
                });
            }
        } catch (e) {
            console.warn('Mode local autonome : score persisté dans le stockage du navigateur.', e);
        }

        return updatedScores;
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.appendChild(document.createTextNode(str || ''));
        return div.innerHTML;
    }

    function formatTime(seconds) {
        const s = Math.max(0, parseInt(seconds, 10) || 0);
        const mins = Math.floor(s / 60);
        const secs = s % 60;
        return `${mins}m ${secs}s`;
    }

    function updateWidget(scores) {
        const listEl = document.querySelector('.ranking-list');
        if (!listEl) return;

        const effectiveScores = Array.isArray(scores) ? scores : getLocalScores();

        if (effectiveScores.length === 0) {
            listEl.innerHTML = `
                <div class="empty-state text-gray" style="text-align: center; padding: 24px 12px; font-size: 13px; color: #94a3b8; font-style: italic;">
                    Aucun score dans le classement général pour le moment.
                </div>
            `;
            const footerRight = document.querySelector('.ranking-footer-right');
            if (footerRight) {
                footerRight.textContent = '-';
                footerRight.style.color = '';
                footerRight.style.fontWeight = '';
            }
            return;
        }

        const top = effectiveScores.slice(0, 4);

        listEl.innerHTML = top.map((row, i) => {
            const rank = i + 1;
            const timeStr = formatTime(row.time_seconds || 0);
            const clicsCount = (row.composite_score || row.total_clicks || 0).toLocaleString('fr-FR');
            return `
                <div class="ranking-item">
                    <div class="ranking-badge">
                        <span class="rank-number">#${rank}</span>
                    </div>
                    <div class="ranking-info">
                        <div class="ranking-name">${escapeHtml(row.username)}</div>
                        <div class="ranking-stats">CLICS : ${clicsCount} • ${timeStr}</div>
                    </div>
                </div>
            `;
        }).join('');

        const footerRight = document.querySelector('.ranking-footer-right');
        if (footerRight) {
            const currentUser = (window.GameState && typeof window.GameState.getUserName === 'function')
                ? window.GameState.getUserName()
                : (window.UserManager && typeof window.UserManager.getCurrentUser === 'function' ? (window.UserManager.getCurrentUser()?.name || 'Melvin') : 'Melvin');
            const userIndex = effectiveScores.findIndex(s => s.username && s.username.toLowerCase() === currentUser.toLowerCase());
            if (userIndex !== -1) {
                footerRight.textContent = `#${userIndex + 1}`;
                footerRight.style.color = '#6C63FF';
                footerRight.style.fontWeight = '700';
            } else {
                footerRight.textContent = 'En cours...';
                footerRight.style.color = '';
                footerRight.style.fontWeight = '';
            }
        }
    }

    async function show(onClose) {
        const modal = document.getElementById('leaderboard-modal');
        const content = document.getElementById('leaderboard-content');
        const closeBtn = document.getElementById('btn-close-leaderboard');

        if (!modal || !content) return;

        content.innerHTML = '<p style="color:#6b7280;text-align:center;padding:24px;">Chargement du classement…</p>';
        modal.classList.remove('hidden');

        const closeModal = () => {
            modal.classList.add('hidden');
            if (typeof onClose === 'function') {
                try { onClose(); } catch (err) {}
            }
        };

        if (closeBtn) {
            closeBtn.onclick = closeModal;
        }
        modal.onclick = (e) => {
            if (e.target === modal) closeModal();
        };

        let scores;
        try {
            scores = await fetchScores();
        } catch (error) {
            scores = getLocalScores();
        }
        updateWidget(scores);

        if (!scores || scores.length === 0) {
            content.innerHTML = '<p style="color:#6b7280;text-align:center;padding:24px;">Aucun score enregistré.</p>';
            return;
        }

        const rows = scores.map((row, i) => {
            const rank = i + 1;
            let rankClass = 'lb-rank';
            if (rank === 1) rankClass += ' gold';
            else if (rank === 2) rankClass += ' silver';
            else if (rank === 3) rankClass += ' bronze';

            const timeStr = formatTime(row.time_seconds || 0);

            return `<tr>
                <td class="${rankClass}">#${rank}</td>
                <td><strong>${escapeHtml(row.username)}</strong></td>
                <td>${(row.composite_score || 0).toLocaleString('fr-FR')}</td>
                <td>${timeStr}</td>
            </tr>`;
        }).join('');

        content.innerHTML = `
            <table class="lb-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Joueur</th>
                        <th>Clics</th>
                        <th>Temps</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        `;
    }

    function init() {
        const rankingWidget = document.querySelector('.ranking-widget');
        if (rankingWidget) {
            rankingWidget.style.cursor = 'pointer';
            rankingWidget.title = 'Cliquez pour ouvrir le classement complet';
            rankingWidget.addEventListener('click', () => show());
        }

        const refreshFromServer = () => {
            fetchScores().then(updateWidget).catch(() => {
                updateWidget(getLocalScores());
            });
        };
        refreshFromServer();

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                fetchScores().then(updateWidget).catch(() => {});
            }
        });

        if (typeof BroadcastChannel !== 'undefined') {
            try {
                const bc = new BroadcastChannel('decodex_leaderboard_channel');
                bc.onmessage = (msg) => {
                    if (msg && msg.data && msg.data.type === 'LEADERBOARD_UPDATE' && Array.isArray(msg.data.scores)) {
                        updateWidget(msg.data.scores);
                    }
                };
            } catch (e) {}
        }
    }

    function resetLeaderboard() {
        const fresh = [];
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
            if (typeof BroadcastChannel !== 'undefined') {
                const bc = new BroadcastChannel('decodex_leaderboard_channel');
                bc.postMessage({ type: 'LEADERBOARD_UPDATE', scores: fresh });
                bc.close();
            }
        } catch (e) {}
        updateWidget(fresh);
        return fresh;
    }

    return { init, show, saveScore, fetchScores, updateWidget, getLocalScores, resetLeaderboard, DEFAULT_SCORES };
})();

document.addEventListener('DOMContentLoaded', () => window.LeaderboardModule.init());
