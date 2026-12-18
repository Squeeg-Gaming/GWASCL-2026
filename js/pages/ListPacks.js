import { getThumbnailImage, getYoutubeIdFromUrl } from '../util.js';
import { score } from '../score.js';

const packDefinitions = [
    {
        name: 'rookies pack',
        levels: ['Minusspam', 'alexspam', 'Sod', 'Jew'],
    },
    {
        name: 'Basics Pack 1',
        levels: ['daquavious II', 'gets easier', '30cc', 'loooookkk beat this'],
    },
    {
        name: 'Basics Pack 2',
        levels: ['tung spam', '32 fps spam real', 'kai gave me aids', 'just like in the movies'],
    },
    {
        name: 'Basics Pack 3',
        levels: ['Bobsfall', 'Antawhatica', 'Pretender To The Throne', 'we love wave control'],
    },
    {
        name: 'Tink pack',
        levels: ['The Big Tink', 'The Inverse Tink', 'The Dark Tink'],
    },
    {
        name: 'Tink Pack 2',
        levels: ['The Ruby Tink', 'The Big Tink Rebirth', 'The Black Tink'],
    },
    {
        name: 'Tink Pack 3',
        levels: ['The Golden Tink', 'The Emerald Tink', 'The Opal Tink'],
    },
    {
        name: 'Tink Pack 4',
        levels: ['The Communist Tink', 'the sapphire tink', 'The ultimate tink'],
    },
    {
        name: 'Tink Pack 5',
        levels: ['The Diamond Tink', 'The Absolute Tink', 'The Immortal Tink'],
    },
    {
        name: 'Tink Pack 6',
        levels: ['The Big Tink Infinity', 'The Obsidian Tink', 'The Zircon Tink'],
    },
    {
        name: 'Tink Pack 7',
        levels: ['The Weird Tink', 'Unnerfed The Absolute Tink', 'the SPEEDY tink'],
    },
    {
        name: 'SCL Classics pack',
        levels: ['efn', 'qsl easy', 'Crescent', 'Cataclysmic Bob'],
    },
    {
        name: 'Evnado slop pack',
        levels: ['Uranium', 'PENIS TUTORIAL', 'i murk cash monkey', 'Break Out The Moves', 'accept my records pls'],
    },
    {
        name: 'Vocaloid Control Pack',
        levels: ['looping', 'Mesmerized', 'Young Girl B'],
    },
    {
        name: 'EFN pack',
        levels: ['efn', 'efnx2', 'efnx3', 'THE EFN GOD', 'EFN Finale'],
    },
    {
        name: 'CORRIDOR pack',
        levels: ['Unnerfed KYS CORRIDOR', 'KYS CORRIDOR', 'Black Corridor', 'KMS CORRIDOR', 'KILLED CORRIDOR'],
    },
    {
        name: 'secret top 1 pack',
        levels: ['rogi clear', 'List Legal', 'Mesmerized'],
    },
    {
        name: 'gsscl spam',
        levels: ['Shitty KYS CORRIDOR', 'Shitty Double Trouble', 'Shitty For The Notorious B', 'Shitty Mirror GD challenge'],
    },
    {
        name: 'Hellcat And Friends pack',
        levels: ['Hellcat Tutorial', 'The Fallen', 'Infernal Machine', 'TAA Leaked', 'BLJ Never Clear', 'Final Exam', 'Black Hammer'],
    },
    {
        name: 'vny8 pack 1',
        levels: ['kaLLov1y uro v3n', 'Purple Roof (CBF Jitter)', 'rogi clear', 'kurnika', 'Naucalpan (Jitter)'],
    },
    {
        name: 'vny8 pack 2',
        levels: ['GARBANZO (Jitter)', 'Sonder (jitter)', 'The eye of rah (Jitter)', 'jitter ExAM (Jitter)'],
    },
    {
        name: 'ZeroFactorial pack',
        levels: ['1c34', 'Adultlike', 'Topi Always Clear', 'phideltnoclass', 'thirtyfive', 'Sakupen Spiral'],
    },
    {
        name: 'FlyHec pack',
        levels: ['cherry tree', 'the flesh i wear', 'Speed obsolete', 'TERMINUS'],
    },
    {
        name: '6015 pack 1',
        levels: ['Unpatchable', 'purple roof', 'nick girl', 'I AM HAM'],
    },
    {
        name: '6015 pack 2',
        levels: ['1ss', 'Empanada', 'i am lamb', 'i am lamb infinity'],
    },
    {
        name: '6015 pack 3',
        levels: ['Cloudy Skies', 'christmas spirit', 'MODERN VIP', 'Not Easy R'],
    },
    {
        name: '6015 pack 4',
        levels: ['Throwin Hands', 'noisypoopiecookie', 'End Credits', 'Savulohi'],
    },
    {
        name: '6015 pack 5',
        levels: ['Camman18 spam', 'Blades', 'Risk Money', 'modded minecraft cop'],
    },
    {
        name: '6015 pack 5',
        levels: ['Camman18 spam', 'Blades', 'Risk Money', 'modded minecraft cop'],
    },
    {
        name: '6015 pack 6',
        levels: ['Evil Plans', 'it will hurt v2', 'fardstep', 'trick no extend'],
    },
    {
        name: '6015 pack 7',
        levels: ['Easy For Look', 'SPINNIN IN CIRCLES', 'TriCk Extension', 'Red Death'],
    },
    {
        name: 'Crescent pack',
        levels: ['Crescent', 'Crescent Jitter', 'crescent version 61', 'Invisible Crescent'],
    },
    {
        name: 'Hyperwig pack',
        levels: ['Nessus XYZ', 'outbreak perfected ludwigging', 'death 2024 silent', 'the immortal tink ludwig'],
    },
    {
        name: 'Anchovies pack',
        levels: ['Blue Anchovies', 'Red Anchovies', 'Green Anchovies', 'pink anchovies'],
    },
    {
        name: 'Uncapped pack 1',
        levels: ['VISION', 'MeowPau Challenge Uncapped', 'drastic industries (UNCAPPED)', 'GARBANZO PEPINO (Uncapped)'],
    },
    {
        name: 'Uncapped pack 2',
        levels: ['UGOLSFRKYSS Uncapped', 'Dont Even', 'Cosmic Spam Uncapped', 'WINGs'],
    },
    {
        name: 'Chaos pack',
        levels: ['ywuchaos shall conquer', 'Chaos Circles Spam', 'chaos chal nerf', 'CHAOS'],
    },
    {
        name: 'Celestial pack',
        levels: ['Galaxyic raking', 'Intergalaxyic Raking', 'Cosmic Raking', 'Corners of Space'],
    },
    {
        name: 'Ludwigs Laboratory',
        levels: ['Aint Doin (Ludwig)', 'Salami Slap v2 (Ludwig)', 'Je Never Clear (Ludwig)', 'balloonboi esque lvl (Ludwig)'],
    },
    {
        name: 'Butterflys Wings',
        levels: ['Butterfly Spam', 'Butterfly Spam 2', 'Cowboy Butterfly Anthem', 'Butterfly Legend'],
    },
    {
        name: 'BBC pack',
        levels: ['Hammer of BBC', 'BBC REDUX', 'The Master of BBC', 'The Love of BBC'],
    },
    {
        name: 'BBC pack 2',
        levels: ['The Champion of BBC', 'Return To BBC', 'inst adam bbc', 'Appeal to BBC'],
    },
    {
        name: 'Spam Legend Pack',
        levels: ['Spam Legend', 'Spam Legend x0', 'Triple Spam Legend', 'Sextuple Spam Legend'],
    },
    {
        name: 'Spam Legend Pack 2',
        levels: ['Septuple Spam Legend', 'octuple spam legend', 'dectuple spam legend', 'Spam Legend x12'],
    },
    {
        name: 'Combo pack',
        levels: ['ULTRA GOOBER PEPINO', 'The Witch Queen', 'River Cocytus'],
    },
    {
        name: 'Goober pack',
        levels: ['Goober Pepino', 'vny pepino', 'chervyachok pepino', 'gooberest pepino'],
    },
    {
        name: 'Goober pack 2',
        levels: ['The Abyss Pepino', 'Jolly Pepino', 'Da Gooberest Pepino', 'Haunted Pepino'],
    },
    {
        name: 'Mythic pack',
        levels: ['I AM CLAM', 'Crescent Jitter', 'smelly 67 tutorial', 'cp tutorial', 'The Obsidian Tink'],
    },
    {
        name: 'I AM PACK',
        levels: ['I AM HAM', 'i am lamb', 'I AM SAM', 'I AM SPAM (30 FPS)'],
    },
    {
        name: 'I AM PACK 2',
        levels: ['I AM SAM (CBF)', 'I AM LAMB (CBF)', 'I AM SPAM', 'I AM SHAZAM'],
    },
    {
        name: 'Unpatchable Pack',
        levels: ['Unpatchable', 'Unpatchable v2', 'Yellow Unpatchable', 'Red Unpatchable', 'Black Unpatchable'],
    },
    {
        name: 'The Grayscale Trilogy',
        levels: ['Unnerfed The Abyss', 'Forgotten Forethought', '𝐵𝓁𝒶𝒸𝓀 𝐹𝓇𝒾𝒹𝒶𝓎'],
    },
    {
        name: 'The SomeDude Trilogy',
        levels: ['the big black', 'The Deep Dark', 'The Absolute Abyss'],
    },
    {
        name: 'Tower Takeover',
        levels: ['Tower C', 'Tower B', 'Tower Cart'],
    },
    {
        name: 'Mastery Pack',
        levels: ['SAKUPEN SPAM (jitter)', 'Perfection Rarity', 'LGT', 'jiter contrel', 'Camman18 Spam'],
    },
    {
        name: 'The Kings Pack',
        levels: ['the king of speed alternating', 'the king of cp', 'je is a king', 'Let king Usagi talk'],
    },
    {
        name: 'Salami Pack',
        levels: ['Salami Slap v2 (Ludwig)', 'Salami Slap Jitter', 'Salami Slap V2'],
    },
    {
        name: 'Sunrise Pack',
        levels: ['No Lieeee', 'no lieee v2', 'No Lieee v3 FR', 'Rise Up'],
    },
    {
        name: 'Rose Pack',
        levels: ['Roses', 'Garden of Roses', 'rose is so pretty (Jitter)', 'rose so pretty'],
    },
    {
        name: 'Fate Pack',
        levels: ['Dark Conviction', 'Black Corridor', 'tapdot33 challenge', 'tortore corridor'],
    },
    {
        name: 'The Destiny Pack',
        levels: ['The Sword of Crota', 'KingsFall', 'Outbreak Perfected', 'Osteo Striga'],
    },
    {
        name: 'Super Jitter Pack',
        levels: ['Fuel The Fire', 'Not like i like you', 'AP-Mars Deal Dough', 'Frozen Tears'],
    },
    {
        name: 'The Hate Pack',
        levels: ['I Fucking Hate Redvines', 'I FUCKING HATE MOUNDS BARS', 'I hate firetrucks', 'i really hate you'],
    },
    {
        name: 'Scroll Pack',
        levels: ['Chevy Corola Manual', 'GreenBean C', 'impossible spam', 'Nessus F'],
    },
    {
        name: 'Love Pack',
        levels: ['areyouinlove', 'Lovely Spam', 'IDK i love Crescent', 'i love firetrucks (LIP)'],
    },
    ];

function getPackPlayers(levels) {
    const playersByName = new Map();

    levels.forEach((level) => {
        level.records.forEach((record) => {
            if (Number(record.percent) !== 100 || !record.user) {
                return;
            }

            const key = String(record.user).toLowerCase();
            let player = playersByName.get(key);
            if (!player) {
                player = {
                    user: record.user,
                    levels: new Set(),
                    link: record.link,
                };
                playersByName.set(key, player);
            }
            player.levels.add(level.name);
            if (!player.link && record.link) {
                player.link = record.link;
            }
        });
    });

    return [...playersByName.values()]
        .map((player) => ({
            ...player,
            completed: player.levels.size,
        }))
        .sort((a, b) =>
            b.completed - a.completed ||
            a.user.localeCompare(b.user, undefined, { sensitivity: 'base' })
        );
}

function getPackCardStyle(levels) {
    const lowestRankedLevel = levels.reduce(
        (lowest, level) =>
            level.rank && (!lowest || level.rank > lowest.rank)
                ? level
                : lowest,
        null,
    );
    if (!lowestRankedLevel) {
        return {};
    }

    const backgrounds = [
        'linear-gradient(rgb(0 0 0 / 0.55), rgb(0 0 0 / 0.55))',
        `url("${lowestRankedLevel.thumbnail}")`,
    ];
    if (lowestRankedLevel.fallbackThumbnail) {
        backgrounds.push(`url("${lowestRankedLevel.fallbackThumbnail}")`);
    }

    return { backgroundImage: backgrounds.join(', ') };
}

export default {
    data: () => ({
        packs: packDefinitions.map(({ name, levels }) => ({
            name,
            levelNames: levels,
            levelCount: levels.length,
            difficulty: null,
            levels: [],
            players: [],
            backgroundStyle: {},
            loading: false,
            loaded: false,
            error: null,
        })),
        selectedPack: null,
    }),
    computed: {
        activePack() {
            return this.selectedPack;
        },
    },
    template: `
        <main class="page-packs">
            <section class="packs-content">
                <h1>Map Packs</h1>
                <div class="pack-grid">
                    <template v-for="(pack, index) in packs" :key="index">
                    <button
                        class="pack-card"
                        type="button"
                        :style="pack.backgroundStyle"
                        :aria-expanded="selectedPack === pack"
                        @click="togglePack(pack)"
                    >
                        <h2>{{ pack.name }}</h2>
                        <p>{{ pack.levelCount }} levels</p>
                        <p>Difficulty: {{ pack.difficulty === null ? '...' : pack.difficulty }}</p>
                    </button>
                    <section
                        v-if="selectedPack === pack"
                        class="pack-details"
                        :aria-label="activePack.name"
                    >
                        <h2>{{ activePack.name }}</h2>
                        <p v-if="activePack.loading">Loading pack records...</p>
                        <template v-else-if="activePack.error">
                            <p class="pack-error">{{ activePack.error }}</p>
                            <button class="btn" type="button" @click="loadPack(activePack)">
                                Retry loading pack
                            </button>
                        </template>
                        <template v-else>
                            <h3>Levels</h3>
                            <ol class="pack-levels">
                                <li v-for="level in activePack.levels" :key="level.name">
                                    <a
                                        v-if="level.rank"
                                        class="pack-level-link"
                                        :href="'/?selected=' + level.rank + '#/'"
                                    >
                                        <img
                                            class="pack-level-thumbnail"
                                            :src="level.thumbnail"
                                            alt=""
                                            @error="useThumbnailFallback($event, level)"
                                        >
                                        <span class="pack-rank">#{{ level.rank }}</span>
                                        <span>{{ level.name }}</span>
                                    </a>
                                    <div v-else class="pack-level-unranked">
                                        <img
                                            class="pack-level-thumbnail"
                                            :src="level.thumbnail"
                                            alt=""
                                            @error="useThumbnailFallback($event, level)"
                                        >
                                        <span class="pack-rank">Unranked</span>
                                        <span>{{ level.name }}</span>
                                    </div>
                                </li>
                            </ol>
                            <h3>Pack completions</h3>
                            <table class="pack-records">
                                <tbody>
                                    <tr v-for="player in activePack.players" :key="player.user">
                                        <td class="pack-user">
                                            <a
                                                v-if="player.link"
                                                :href="player.link"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >{{ player.user }}</a>
                                            <span v-else>{{ player.user }}</span>
                                        </td>
                                        <td class="pack-progress">{{ player.completed }}/{{ activePack.levelCount }}</td>
                                    </tr>
                                </tbody>
                            </table>
                            <p v-if="activePack.players.length === 0">No completions recorded yet.</p>
                        </template>
                    </section>
                    </template>
                </div>
            </section>
        </main>
    `,
    methods: {
        useThumbnailFallback(event, level) {
            if (event.target.dataset.fallbackApplied) {
                event.target.hidden = true;
                return;
            }

            event.target.dataset.fallbackApplied = 'true';
            if (level.fallbackThumbnail) {
                event.target.src = level.fallbackThumbnail;
            } else {
                event.target.hidden = true;
            }
        },
        togglePack(pack) {
            this.selectedPack = this.selectedPack === pack ? null : pack;
            if (this.selectedPack === pack && (!pack.loaded || pack.error)) {
                this.loadPack(pack);
            }
        },
        async loadPack(pack) {
            if (pack.loading) {
                return;
            }

            pack.loading = true;
            pack.error = null;
            try {
                const listResponse = await fetch('/data/_list.json');
                if (!listResponse.ok) {
                    throw new Error(`Could not load list ranks (HTTP ${listResponse.status}).`);
                }
                const list = await listResponse.json();
                if (!Array.isArray(list)) {
                    throw new Error('List data is not an array.');
                }

                const levels = await Promise.all(
                    pack.levelNames.map(async (name) => {
                        const rankIndex = list.findIndex(
                            (path) => path.toLowerCase() === name.toLowerCase(),
                        );
                        const path = rankIndex >= 0 ? list[rankIndex] : name;
                        const response = await fetch(
                            `/data/${encodeURIComponent(path)}.json`,
                        );
                        if (!response.ok) {
                            throw new Error(`Could not load ${name} (HTTP ${response.status}).`);
                        }
                        const level = await response.json();
                        if (!level || !Array.isArray(level.records)) {
                            throw new Error(`Records for ${name} are not available.`);
                        }

                        const isYoutubeVerification =
                            typeof level.verification === 'string' &&
                            /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be)\//i.test(level.verification);
                        const youtubeId = isYoutubeVerification
                            ? getYoutubeIdFromUrl(level.verification).split(/[?&]/, 1)[0]
                            : '';

                        return {
                            name: level.name || name,
                            rank: rankIndex + 1 || null,
                            percentToQualify: level.percentToQualify,
                            records: level.records,
                            thumbnail: getThumbnailImage(level.name || name),
                            fallbackThumbnail: youtubeId
                                ? `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg`
                                : null,
                        };
                    }),
                );
                pack.levels = levels.sort(
                    (a, b) => (a.rank || Infinity) - (b.rank || Infinity),
                );
                pack.players = getPackPlayers(pack.levels);
                pack.backgroundStyle = getPackCardStyle(pack.levels);
                const totalPoints = pack.levels.reduce(
                    (total, level) =>
                        total + (level.rank
                            ? score(level.rank, 100, level.percentToQualify)
                            : 0),
                    0,
                );
                pack.difficulty = Number((totalPoints / 10).toFixed(3));
                pack.loaded = true;
            } catch (error) {
                console.error(`Failed to load ${pack.name} data.`, error);
                pack.error = error.message || `Failed to load ${pack.name} data.`;
            } finally {
                pack.loading = false;
            }
        },
    },
    mounted() {
        this.packs.forEach((pack) => this.loadPack(pack));
    },
};
