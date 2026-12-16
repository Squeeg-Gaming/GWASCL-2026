import { fetchList } from '../content.js';
import { getThumbnailFromId, getYoutubeIdFromUrl } from '../util.js';
import Spinner from '../components/Spinner.js';

const easternDateFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
});

const easternDateTimeFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
});

function getEasternParts(timestamp) {
    return Object.fromEntries(
        easternDateTimeFormatter
            .formatToParts(new Date(timestamp))
            .filter(({ type }) => type !== 'literal')
            .map(({ type, value }) => [type, value]),
    );
}

function getEasternDay(timestamp) {
    const parts = easternDateFormatter.formatToParts(new Date(timestamp));
    const values = Object.fromEntries(
        parts.filter(({ type }) => type !== 'literal').map(({ type, value }) => [type, value]),
    );
    return `${values.year}-${values.month}-${values.day}`;
}

function getEasternOffset(timestamp) {
    const parts = getEasternParts(timestamp);
    const easternAsUtc = Date.UTC(
        Number(parts.year),
        Number(parts.month) - 1,
        Number(parts.day),
        Number(parts.hour),
        Number(parts.minute),
        Number(parts.second),
    );
    return easternAsUtc - Math.floor(timestamp / 1000) * 1000;
}

function getNextEasternMidnight(timestamp) {
    const parts = getEasternParts(timestamp);
    const nextDayAtUtc = Date.UTC(
        Number(parts.year),
        Number(parts.month) - 1,
        Number(parts.day) + 1,
    );
    const offset = getEasternOffset(nextDayAtUtc + 5 * 60 * 60 * 1000);
    return nextDayAtUtc - offset;
}

function hashDay(day) {
    let hash = 2166136261;
    for (let i = 0; i < day.length; i++) {
        hash = Math.imul(hash ^ day.charCodeAt(i), 16777619);
    }
    return hash >>> 0;
}

export default {
    components: { Spinner },
    template: `
        <main class="page-daily">
            <Spinner v-if="loading"></Spinner>
            <section v-else-if="error" class="daily-content">
                <h1>Daily Level</h1>
                <p class="daily-error">{{ error }}</p>
            </section>
            <section v-else-if="dailyLevel" class="daily-content">
                <h1>Daily Level</h1>
                <p class="daily-date">{{ formattedDate }}</p>
                <p class="daily-countdown" aria-live="polite">
                    Next level in <strong>{{ countdown }}</strong>
                </p>
                <article class="daily-level">
                    <img
                        :key="dayKey"
                        class="daily-thumbnail"
                        :src="'/assets/levels/' + encodeURIComponent(dailyLevel.name) + '.png'"
                        :alt="dailyLevel.name"
                        @error="onThumbnailError"
                    >
                    <p class="daily-rank">#{{ dailyLevel.rank }}</p>
                    <h2>
                        {{ dailyLevel.name }}
                        <span v-if="dailyLevel.id != null" class="daily-level-id">(ID: {{ dailyLevel.id }})</span>
                    </h2>
                    <p v-if="dailyLevel.verifier">Verified by {{ dailyLevel.verifier }}</p>
                    <a
                        v-if="dailyLevel.verification"
                        class="btn daily-verification"
                        :href="dailyLevel.verification"
                        target="_blank"
                        rel="noopener noreferrer"
                    >Watch verification</a>
                </article>
            </section>
        </main>
    `,
    data: () => ({
        loading: true,
        error: '',
        levels: [],
        now: Date.now(),
        clockInterval: null,
    }),
    computed: {
        dayKey() {
            return getEasternDay(this.now);
        },
        dailyLevel() {
            if (this.levels.length === 0) {
                return null;
            }
            return this.levels[hashDay(this.dayKey) % this.levels.length];
        },
        formattedDate() {
            return new Intl.DateTimeFormat('en-US', {
                timeZone: 'America/New_York',
                dateStyle: 'full',
            }).format(new Date(this.now));
        },
        countdown() {
            const secondsRemaining = Math.max(
                0,
                Math.ceil((getNextEasternMidnight(this.now) - this.now) / 1000),
            );
            const hours = Math.floor(secondsRemaining / 3600);
            const minutes = Math.floor((secondsRemaining % 3600) / 60);
            const seconds = secondsRemaining % 60;
            return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        },
    },
    methods: {
        onThumbnailError(event) {
            const image = event.currentTarget;
            if (image.dataset.fallbackAttempted) {
                image.hidden = true;
                return;
            }

            image.dataset.fallbackAttempted = 'true';
            const videoId = getYoutubeIdFromUrl(this.dailyLevel?.verification || '');
            if (!videoId) {
                image.hidden = true;
                return;
            }

            image.src = getThumbnailFromId(videoId);
        },
    },
    async mounted() {
        this.clockInterval = setInterval(() => {
            this.now = Date.now();
        }, 1000);

        try {
            const list = await fetchList();
            if (!Array.isArray(list)) {
                throw new Error('The level list could not be loaded.');
            }

            this.levels = list.flatMap(([level, err], index) =>
                level && !err ? [{ ...level, rank: index + 1 }] : [],
            );
            if (this.levels.length === 0) {
                throw new Error('No levels are currently available.');
            }
        } catch (error) {
            console.error('Failed to load the daily level.', error);
            this.error = 'The daily level could not be loaded. Please try again later.';
        } finally {
            this.loading = false;
        }
    },
    beforeUnmount() {
        clearInterval(this.clockInterval);
    },
};
