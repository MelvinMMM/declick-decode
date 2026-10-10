'use strict';

window.LeaderboardModule = (() => {
    const STORAGE_KEY = 'decodex_leaderboard';

    const DEFAULT_LEADERBOARD = [
        { username: 'Imane Mohammed Seghir', time_seconds: 412, total_clicks: 999999, total_malus: 1, composite_score: 464, ending_type: 'classic', achieved_at: '2026-10-02' },
        { username: 'Yassir Sabbar', time_seconds: 530, total_clicks: 1002340, total_malus: 3, composite_score: 812, ending_type: 'classic', achieved_at: '2026-10-03' },
        { username: 'Thomas Cornu', time_seconds: 620, total_clicks: 1010000, total_malus: 5, composite_score: 1048, ending_type: 'classic', achieved_at: '2026-10-04' },
        { username: 'Avidan Benguigui', time_seconds: 780, total_clicks: 1025000, total_malus: 6, composite_score: 1212, ending_type: 'classic', achieved_at: '2026-10-05' },
    ];

    function getLocalScores() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_LEADERBOARD));
            return [...DEFAULT_LEADERBOARD];
        }
        try {
            return JSON.parse(stored);
        } catch (e) {
            return [...DEFAULT_LEADERBOARD];
        }
    }

    function saveScoreLocally(scoreObj) {
        const list = getLocalScores();
        list.push(scoreObj);
        list.sort((a, b) => a.composite_score - b.composite_score);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        updateWidget(list);
    }

    async function fetchScores() {
        try {
            const res = await fetch('/api/get_leaderboard.php');
            if (res.ok) {
                const data = await res.json();
                if (data.success && Array.isArray(data.leaderboard) && data.leaderboard.length > 0) {
                    return data.leaderboard;
                }
            }
        } catch (e) {}
        return getLocalScores();
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.appendChild(document.createTextNode(str || ''));
        return div.innerHTML;
    }

    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    }

    function updateWidget(scores) {
        const listEl = document.querySelector('.ranking-list');
        if (!listEl) return;

        const top = scores.slice(0, 4);
        listEl.innerHTML = top.map((row, i) => {
            const rank = i + 1;
            const timeStr = formatTime(row.time_seconds || 0);
            return `
                <div class="ranking-item">
                    <div class="ranking-badge">
                        <span style="font-weight:800;font-size:13px;color:#f59e0b;">#${rank}</span>
                    </div>
                    <div class="ranking-info">
                        <div class="ranking-name">${escapeHtml(row.username)}</div>
                        <div class="ranking-stats">SCORE : ${row.composite_score.toLocaleString('fr-FR')} • ${timeStr} • ${row.total_malus} MALUS</div>
                    </div>
                </div>
            `;
        }).join('');

        const footerRight = document.querySelector('.ranking-footer-right');
        if (footerRight) {
            const currentUser = window.GameState ? window.GameState.getUserName() : 'Flavie';
            const userIndex = scores.findIndex(s => s.username.toLowerCase() === currentUser.toLowerCase());
            if (userIndex !== -1) {
                footerRight.textContent = `#${userIndex + 1} (${scores[userIndex].composite_score} pts)`;
                footerRight.style.color = '#6C63FF';
                footerRight.style.fontWeight = '700';
            } else {
                footerRight.textContent = 'En cours...';
            }
        }
    }

    async function show() {
        const modal = document.getElementById('leaderboard-modal');
        const content = document.getElementById('leaderboard-content');
        const closeBtn = document.getElementById('btn-close-leaderboard');

        if (!modal || !content) return;

        content.innerHTML = '<p style="color:#6b7280;text-align:center;padding:24px;">Chargement du classement…</p>';
        modal.classList.remove('hidden');

        if (closeBtn) {
            closeBtn.onclick = () => modal.classList.add('hidden');
        }
        modal.onclick = (e) => {
            if (e.target === modal) modal.classList.add('hidden');
        };

        const scores = await fetchScores();
        updateWidget(scores);

        if (!scores || scores.length === 0) {
            content.innerHTML = '<p style="color:#6b7280;text-align:center;padding:24px;">Aucun score enregistré.</p>';
            return;
        }

        const endingLabels = {
            classic:     '💥 Classique',
            bad:         '☠️ Bad Ending',
            patient:     '🧘 Zen',
            achievement: '🏆 Légende',
        };

        const rows = scores.map((row, i) => {
            const rank = i + 1;
            let rankClass = 'lb-rank';
            if (rank === 1) rankClass += ' gold';
            else if (rank === 2) rankClass += ' silver';
            else if (rank === 3) rankClass += ' bronze';

            const timeStr = formatTime(row.time_seconds || 0);
            const ending = endingLabels[row.ending_type] || row.ending_type || 'Classique';

            return `<tr>
                <td class="${rankClass}">#${rank}</td>
                <td><strong>${escapeHtml(row.username)}</strong></td>
                <td>${(row.composite_score || 0).toLocaleString('fr-FR')}</td>
                <td>${timeStr}</td>
                <td>${(row.total_clicks || 0).toLocaleString('fr-FR')}</td>
                <td>${row.total_malus || 0}</td>
                <td>${ending}</td>
            </tr>`;
        }).join('');

        content.innerHTML = `
            <table class="lb-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Joueur</th>
                        <th>Score</th>
                        <th>Temps</th>
                        <th>Clics</th>
                        <th>Malus</th>
                        <th>Fin</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        `;
    }

    function init() {
        const scores = getLocalScores();
        updateWidget(scores);

        const rankingWidget = document.querySelector('.ranking-widget');
        if (rankingWidget) {
            rankingWidget.style.cursor = 'pointer';
            rankingWidget.title = 'Cliquez pour ouvrir le classement complet';
            rankingWidget.addEventListener('click', (e) => {
                show();
            });
        }
    }

    return { init, show, saveScoreLocally, fetchScores, updateWidget };
})();

document.addEventListener('DOMContentLoaded', () => window.LeaderboardModule.init());
