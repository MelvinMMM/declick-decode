'use strict';

window.LeaderboardModule = (() => {
    async function show() {
        const modal = document.getElementById('leaderboard-modal');
        const content = document.getElementById('leaderboard-content');
        const closeBtn = document.getElementById('btn-close-leaderboard');

        content.innerHTML = '<p style="color:#8888aa;text-align:center;padding:20px;">Chargement…</p>';
        modal.classList.remove('hidden');

        closeBtn.onclick = () => modal.classList.add('hidden');
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.classList.add('hidden');
        });

        try {
            const res = await fetch('/decliqueur/api/get_leaderboard.php');
            const data = await res.json();

            if (!data.success || !data.leaderboard || data.leaderboard.length === 0) {
                content.innerHTML = '<p style="color:#8888aa;text-align:center;padding:20px;">Aucun score pour le moment.</p>';
                return;
            }

            const rows = data.leaderboard.map((row, i) => {
                const rank = i + 1;
                let rankClass = 'lb-rank';
                if (rank === 1) rankClass += ' gold';
                else if (rank === 2) rankClass += ' silver';
                else if (rank === 3) rankClass += ' bronze';

                const mins = Math.floor(row.time_seconds / 60);
                const secs = row.time_seconds % 60;
                const timeStr = `${mins}m ${secs}s`;

                const endingLabels = {
                    classic:     '💥 Classique',
                    bad:         '☠️ Bad Ending',
                    patient:     '🧘 Zen',
                    achievement: '🏆 Légende',
                };
                const endingLabel = endingLabels[row.ending_type] || row.ending_type;

                return `<tr>
                    <td class="${rankClass}">#${rank}</td>
                    <td>${escapeHtml(row.username)}</td>
                    <td>${row.composite_score.toLocaleString('fr-FR')}</td>
                    <td>${timeStr}</td>
                    <td>${row.total_clicks.toLocaleString('fr-FR')}</td>
                    <td>${row.total_malus}</td>
                    <td>${endingLabel}</td>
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
        } catch (e) {
            content.innerHTML = '<p style="color:#ff6b6b;text-align:center;padding:20px;">Erreur de chargement.</p>';
        }
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.appendChild(document.createTextNode(str));
        return div.innerHTML;
    }

    async function resetLeaderboard() {
        try {
            await fetch('/decliqueur/api/reset_leaderboard.php', { method: 'POST' });
        } catch (e) {}
        try {
            localStorage.removeItem('decodex_leaderboard_scores');
        } catch (e) {}
    }

    return { show, resetLeaderboard };
})();
