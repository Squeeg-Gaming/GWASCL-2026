import { fetchLeaderboard, fetchList } from '../content.js';
import { localize } from '../util.js';

import Spinner from '../components/Spinner.js';

export default {
    components: {
        Spinner,
    },
    data: () => ({
        leaderboard: [],
        list: [],
        loading: true,
        selected: 0,
        err: [],
        loadError: null,
    }),
    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>
        <main v-else class="page-leaderboard-container">
            <div class="page-leaderboard">
                <div class="error-container">
                    <p class="error" v-if="loadError">{{ loadError }}</p>
                    <p class="error" v-else-if="err.length > 0">
                        Leaderboard may be incorrect, as the following levels could not be loaded: {{ err.join(', ') }}
                    </p>
                </div>
                <div class="board-container">
                    <table class="board">
                        <tr v-for="(ientry, i) in leaderboard">
                            <td class="rank">
                                <p class="type-label-lg">#{{ i + 1 }}</p>
                            </td>
                            <td class="total">
                                <p class="type-label-lg">{{ localize(ientry.total) }}</p>
                            </td>
                            <td class="user" :class="{ 'active': selected == i }">
                                <button @click="selected = i">
                                    <span class="type-label-lg">{{ ientry.user }}</span>
                                    <span v-if="ientry.spamMethod" class="spam-method">{{ ientry.spamMethod }}</span>
                                </button>
                            </td>
                        </tr>
                    </table>
                    <p v-if="leaderboard.length === 0" class="type-body-lg">No leaderboard entries found.</p>
                </div>
                <div v-if="entry" class="player-container">
                    <div class="player">
                        <h1>#{{ selected + 1 }} - {{ entry.user }}</h1>
                        <h3>{{ entry.total }} - Hardest: {{ hardest?.level || 'None' }}</h3>
                        <h2 v-if="entry.verified.length > 0">Verified ({{ entry.verified.length}})</h2>
                        <table class="table">
                            <tr v-for="score in entry.verified">
                                <td class="rank">
                                    <p>#{{ score.rank }}</p>
                                </td>
                                <td class="level">
                                    <a class="type-label-lg" target="_blank" :href="score.link">{{ score.level }}</a>
                                </td>
                                <td class="score">
                                    <p>+{{ localize(score.score) }}</p>
                                </td>
                            </tr>
                        </table>
                        <h2 v-if="entry.completed.length > 0">Completed ({{ entry.completed.length }})</h2>
                        <table class="table">
                            <tr v-for="score in entry.completed">
                                <td class="rank">
                                    <p>#{{ score.rank }}</p>
                                </td>
                                <td class="level">
                                    <a class="type-label-lg" target="_blank" :href="score.link">{{ score.level }}</a>
                                </td>
                                <td class="score">
                                    <p>+{{ localize(score.score) }}</p>
                                </td>
                            </tr>
                        </table>
                        <h2 v-if="entry.progressed.length > 0">Progressed ({{entry.progressed.length}})</h2>
                        <table class="table">
                            <tr v-for="score in entry.progressed">
                                <td class="rank">
                                    <p>#{{ score.rank }}</p>
                                </td>
                                <td class="level">
                                    <a class="type-label-lg" target="_blank" :href="score.link">{{ score.percent }}% {{ score.level }}</a>
                                </td>
                                <td class="score">
                                    <p>+{{ localize(score.score) }}</p>
                                </td>
                            </tr>
                        </table>
                        <h2 v-if="uncompleted.length > 0">Uncompleted ({{ uncompleted.length }})</h2>
                        <table class="table">
                            <tr v-for="score in uncompleted" :key="score.name">
                                <td class="rank">
                                    <p>#{{ score.index + 1 }}</p>
                                </td>
                                <td class="level">
                                    <a v-if="score.link" class="type-label-lg" target="_blank" rel="noopener noreferrer" :href="score.link">{{ score.name }}</a>
                                    <p v-else class="type-label-lg">{{ score.name }}</p>
                                </td>
                            </tr>
                        </table>
                    </div>
                </div>
            </div>
        </main>
    `,
    computed: {
        entry() {
            return this.leaderboard[this.selected] || null;
        },
        hardest() {
            if (!this.entry) {
                return null;
            }

            return [
                ...this.entry.verified,
                ...this.entry.completed,
                ...this.entry.progressed,
            ].reduce(
                (hardest, current) => !hardest || current.rank < hardest.rank ? current : hardest,
                null,
            );
        },
        uncompleted() {
            if (!this.entry) {
                return [];
            }

            const completedLevels = new Set(
                [...this.entry.verified, ...this.entry.completed].map((score) => score.level),
            );

            return this.list.flatMap(([level], index) =>
                level?.name && !completedLevels.has(level.name)
                    ? [{ name: level.name, index, link: level.verification }]
                    : [],
            );
        },
    },
    async mounted() {
        try {
            const list = await fetchList();
            if (!Array.isArray(list)) {
                this.loadError = 'The leaderboard could not be loaded.';
                return;
            }

            this.list = list;
            const [leaderboard, err] = await fetchLeaderboard(list);
            this.leaderboard = leaderboard;
            this.err = err;
        } catch (error) {
            console.error('Failed to load leaderboard.', error);
            this.loadError = 'The leaderboard could not be loaded.';
        } finally {
            this.loading = false;
        }
    },
    methods: {
        localize,
    },
};
