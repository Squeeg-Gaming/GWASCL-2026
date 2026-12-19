import { store } from "../main.js";
import { embed, getEngineSelect, doStuff, getThumbnailImage, incVisits, getYoutubeIdFromUrl, getLevelThumbnail, listLevelNameFilter, getFpsSelect } from "../util.js";
import { score } from "../score.js";
import { fetchChangelog, fetchEditors, fetchListPage, getSpamMethods } from "../content.js";

import Spinner from "../components/Spinner.js";
import LevelAuthors from "../components/List/LevelAuthors.js";

const roleIconMap = {
    owner: "crown",
    admin: "user-gear",
    helper: "user-shield",
    dev: "code",
    trial: "user-lock",
};

export default {
    components: { Spinner, LevelAuthors },
    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>
        <main v-else class="page-list">
            <div class="list-container">
		<div style="display: grid;">
			<input v-model="searchQuery" placeholder="Input text to Filter! here..." class="btn" type="text" id="filterForLevelName"/>
		</div>
                <table class="list" v-if="list && list.length">
                    <tr v-for="(item, i) in filteredListDisplay" :key="item.originalIndex">
                                <td class="rank">
                                    <p v-if="item.originalIndex + 1 <= 5000" class="type-label-lg">#{{ item.originalIndex + 1 }}</p>
                                    <p v-else class="type-label-lg">Legacy</p>
                                </td>
                                <td class="level" :class="{ 'active': selected === item.originalIndex, 'error': !item.level }">
                                    <button id="levelThumbnailReal" :disabled="!item.level" @click="selected = item.originalIndex" style="background-color: rgb(255 0 0 / 0); width: 90%; margin: 0.5em;" :style="item.level ? getLevelThumbnail(item.originalIndex, list) : {}" :class="{ 'active': selected === item.originalIndex, 'error': !item.level }">
                                        <span class="type-label-lg
                                        ">{{ item.level?.name || \`Error (\${item.err}.json)\` }}</span>
                                        <span class="type-label-sm">Verified by {{ item.level?.verifier }}</span>
                                        <span v-if="item.level && topOneTimer(item.level.path)" class="type-label-sm top-one-tenure">
                                            {{ topOneTimer(item.level.path) }}
                                        </span>
                                    </button>
                                </td>
                    </tr>
                </table>
                <p v-if="list && list.length > 0 && filteredListDisplay && filteredListDisplay.length === 0" class="type-body-lg">
					<br>
                    No levels found matching your search.
                </p>
                <button
                    v-if="list && list.length < totalLevels"
                    class="btn"
                    :disabled="loadingMore"
                    @click="loadMore()"
                >
                    {{ loadingMore ? 'Loading...' : 'Show More (' + Math.min(500, totalLevels - list.length) + ')' }}
                </button>
            </div>
            <div class="level-container">
			<a v-if="level" @click="selected = null">back</a>
                <div class="level" v-if="level">
					<div style="display: flex; flex-direction: column; gap: 1rem; width: 100%; justify-self: center;">
                    <div class="button-holder" style="gap: 1em; ">
                        <h1>{{ level.name }}</h1>
                    </div>
                    <h1 style="border-bottom: 1px solid #808080;padding-bottom: 8px;"></h1>
					<p class="desc" v-if="level.description" v-html="level.description"></p>
					</div>
                    <LevelAuthors :author="level.author" :creators="level.creators" :verifier="level.verifier" :engine="level.engine"></LevelAuthors>
                    <iframe class="video" id="videoframe" :src="video" frameborder="0" allowfullscreen scrolling="no" allow="encrypted-media *; fullscreen *;" style="border-radius: 1rem;"></iframe>
                    <ul class="stats">
                        <li>
                            <div class="type-title-sm">Points when completed</div>
                            <p>{{ score(selected + 1, 100, level.percentToQualify) }}</p>
                        </li>
                        <li>
                            <div class="type-title-sm">ID</div>
                            <p>{{ level.id }}</p>
                        </li>
                        <li>
                            <div class="type-title-sm">Method</div>
                            <p>{{ level.password || 'Free to Copy' }}</p>
                        </li>
                    </ul>
                    <h2>Records ({{ level.records.length }})</h2>
                    <p v-if="selected + 1 <= 200"><strong>{{ level.percentToQualify }}%</strong> or better to qualify</p>
                    <p v-else-if="selected +1 <= 500"><strong>100%</strong> or better to qualify</p>
                    <p v-else>This level does not accept new records.</p>
                    <p v-if="level.legacy">This level should be beaten with legacy hitboxes</p>
                    <p v-else-if="level.legacy == false">This level must be beaten using the new hitboxes</p>
                    <p v-if="level.twoplayer">This level must be beaten solo to qualify</p>
                    <table class="records">
                        <tr v-for="record in level.records" class="record">
                            <td class="percent">
                                <p>{{ record.percent }}%</p>
                            </td>
                            <td class="user">
                                <a :href="record.link" target="_blank" class="type-label-lg">{{ record.user }}</a>
                            </td>
                            <td class="mobile">
                                <img v-if="record.mobile" :src="\`/assets/phone-landscape\${store.dark ? '-dark' : ''}.svg\`" alt="Mobile">
                            </td>
                            <td class="hz">
                                <p>{{ record.hz }}</p>
                            </td>
                        </tr>
                    </table>
                </div>
                    <div v-else-if="selected == null" class="level" style="height: 100%; display: flex; justify-content: center; align-items: center; text-align: center;">
                    <h2>Welcome to the Spam Challenge List!</h2>
                    <p>Click the levels on the left side to see information about them!</p>
                    <p>For more information about the submission rules check the right side!</p>
                    <button class="btn" @click="selectRandomLevel()">
                    	<span class="type-label-lg">I'm feeling lucky</span>
					</button>
                    <h2>Filter levels:</h2>
            <form action="#" class="type-label-lg">
                <div style="display: flex; align-items: center; gap: 15px; flex-wrap: wrap;">
                    <div style="display: flex; gap: 12px; align-items: center;">
                       <label style="cursor: pointer;">
                         <input type="radio" name="method" value="All" v-model="engineSelected" checked> Any Method
                           </label>
                       <label style="cursor: pointer;">
                         <input type="radio" name="method" value="Alternating" v-model="engineSelected"> Alternating
                           </label>
                       <label style="cursor: pointer;">
                         <input type="radio" name="method" value="Jitter" v-model="engineSelected"> Jitter
                           </label>
                       <label style="cursor: pointer;">
                         <input type="radio" name="method" value='["Altjitter","Alterjitter","Ludwig"]' v-model="engineSelected"> Alterjitter/Ludwig
                           </label>
                       <label style="cursor: pointer;">
                         <input type="radio" name="method" value="Rake" v-model="engineSelected"> Rake
                           </label>
                       </div>
                       <button class="btn" type="button" @click="showMoreFilters = !showMoreFilters">
                           {{ showMoreFilters ? 'Hide More Filters' : 'Show More Filters' }}
                       </button>
                       <div v-if="showMoreFilters" style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap;">
                           <label v-for="method in additionalSpamMethods" :key="method" style="cursor: pointer;">
                               <input type="radio" name="method" :value="method" v-model="engineSelected"> {{ method }}
                           </label>
                       </div>
 
                         <input type="text" class="btn" v-model="fpsSelected" id="FPS" name="FPS" placeholder="Enter FPS" autocomplete="off">
 
                         <button class="btn" type="button" @click="applyFilters()">Filter</button>
                </div>
            </form>
                    <a class="nav__icon" href="https://discord.gg/qAaaDRQkJm">
                        <img src="../assets/discord.svg" alt="Discord Logo" />
                    </a>
                    <p>
                    	<a href="https://discord.gg/qAaaDRQkJm">
                        	join our discord please
                        </a>
                    </p>
					<h2>Changelog</h2>

                    <main class="changelog-history">
                        <div v-for="group in changelog" :key="group.date">
                            <h2>{{ formatChangelogDate(group.date) }}</h2>
                            <p v-for="change in group.changes" :key="change.id" class="cl">
                                - <span class="clw">{{ change.level }}</span><span v-if="change.type === 'moved'">&nbsp;moved from <span class="clw">#{{ change.from }}</span> to <span class="clw">#{{ change.to }}</span></span>
                                <span v-else-if="change.type === 'placed'">&nbsp;has been placed at <span class="clw">#{{ change.to }}</span></span>
                                <span v-else>&nbsp;has been removed from <span class="clw">#{{ change.from }}</span></span>
                            </p>
                        </div>
                        <p v-if="changelog.length === 0" class="cl">No list changes have been recorded yet.</p>
                    </main>
                </div>
            </div>
            <div class="meta-container">
                <div class="meta">
                    <div class="errors" v-show="errors.length > 0">
                        <p class="error" v-for="error of errors">{{ error }}</p>
                    </div>
                    <div class="og">
                        <p class="type-label-md">Website layout made by <a href="https://tsl.pages.dev" style="text-decoration: underline;" target="_blank">TheShittyList</a>. <br> UI inspired by <a href="https://aredl.net" style="text-decoration: underline;" target="_blank">The All Rated Extreme Demons List</a>. <br> Points equation stolen from <a href="https://list-calc.finite-weeb.xyz" style="text-decoration: underline;" target="_blank">this peak website</a> and <a href="https://www.pointercrate.com" style="text-decoration: underline;" target="_blank">Pointercrate</a>.</p>
		    </div>
                    <template v-if="editors">
                        <h2>List Moderators</h2>
                        <ol class="editors">
                            <li v-for="editor in editors">
                                <img :src="\`/assets/\${roleIconMap[editor.role]}\${store.dark ? '-dark' : ''}.svg\`" :alt="editor.role">
                                <a v-if="editor.link" class="type-label-lg link" target="_blank" :href="editor.link">{{ editor.name }}</a>
                                <p v-else>{{ editor.name }}</p>
                            </li>
                        </ol>
                    </template>
                    <h2>Submission Requirements</h2>
                    <h3 style="font-weight: 550;">
                        Record submission:
                    </h3>
                    <p>
                        - Achieved the record without using hacks. CBF and physics bypass are allowed. (Handcam is optional, but advised for methods with low audio like Hyperwig and Jitter). Use of bots or autoclickers will result in being placed on the player blacklist unless they can prove to us that they are trustworthy
                    </p>
                    <p>
                        - levels must be beaten with the method/fps they were verified with, If a challenge shows a method that says "No RT", that means rapid trigger must be off when you complete that level. Must show proof that you did have it disabled during the completion attempt.
                    </p>
                    <p>
                        - The maximum overtap allowed for Rake is 7.5/6 if you use 3 fingers 1 hand 2 keys, or 3.75/3 if you use 6 fingers 2 hands 2 keys
                    </p>
                    <p>
                        - Uncapped devices have a debounce delay of 10ms or less, please also double check that the CPS cap mod is off before playing frame aligned/uncapped challenges
                    </p>
                    <h3 style="font-weight: 550;">
                        Level requirement:
                    </h3>
                    <p>
                        - Decoration is not required, but don't repeatedly submit slop or your levels will be denied. Boring remakes will be denied unless they are part of an inside joke in the Discord server
                    </p>
                    <p>
			- levels do not have a time limit, make them as short or as long as you want. 
                    </p>
                    <p>
                        - Levels must require at LEAST an average of 8.5 CPS to qualify as a "spam challenge"
                    </p>
                </div>
            </div>
        </main>
    `,
    data: () => ({
        list: [],
        totalLevels: 0,
        editors: [],
        changelog: [],
        loading: true,
        loadingMore: false,
        selected: null,
        engineAsked: getEngineSelect(),
        fpsAsked: getFpsSelect(),
        engineSelected: "All",
        fpsSelected: "",
        showMoreFilters: false,
		grat: "../assets/levels/",
        fileFormat: "h",
        sdhfkjsdbhfkjs: "assets/levels/B R A I N S P A C E.png",
        levelSearch: null,
        searchQuery: '',
        ii: 0,
        blt: 0,
        topOneHistory: null,
        currentTime: Date.now(),
        topOneTimerInterval: null,
        errors: [],
        roleIconMap,
        store,
    }),
    computed: {
        additionalSpamMethods() {
            const existing = new Set([
                "alternating",
                "jitter",
                "ludwig",
                "altjitter",
                "alterjitter",
                "rake",
            ]);
            const found = new Map();

            for (const entry of this.list || []) {
                const level = entry?.[0];
                if (!level) continue;

                for (const method of getSpamMethods(level.password)) {
                    const key = method.toLowerCase();
                    if (existing.has(key)) continue;
                    if (!found.has(key)) found.set(key, method);
                }
            }

            return [...found.values()].sort((a, b) =>
                a.localeCompare(b, undefined, { sensitivity: "base" })
            );
        },
        getDemonDifficulty() {
            if (this.selected == null) {
                return 0;
            } else {
                const level = this.list[this.selected]?.[0];
                if (!level) {
                    return 0;
                }
                if (level.demonDifficulty == "Iraq Demon") {
                    this.fileFormat = '.svg';
                } else {
                    this.fileFormat = '.png';
                }
                if (level.demonDifficulty == "PETA Demon") {
                    return "https://www.peta.org/wp-content/themes/peta/src/assets/images/svgs/peta-logo.svg";
                } else if (level.demonDifficulty == "Poopy Demon") {
                    return "https://raw.githubusercontent.com/twitter/twemoji/a6f943b958d94b2b82f886aa540b915d9a694a75/assets/svg/1f4a9.svg";
                } else if (level.demonDifficulty == "love Demon") {
                    return "https://upload.wikimedia.org/wikipedia/commons/c/c8/Twemoji15.0.2_1fa77.svg";
                } else if (level.demonDifficulty == "Top 14 Very Hard Timing Map Very Demon") {
                    return "https://media.tenor.com/ejuK2N9toPMAAAAe/gd-geometry-dash.png";
                } else if (level.name == "Lucid Dreaming") {
                    return "https://upload.wikimedia.org/wikipedia/commons/7/72/Twemoji_1f634.svg";
                }
                // Playstation Vita credit: https://image.ceneostatic.pl/data/products/13107195/i-sony-playstation-vita-wifi.jpg can we even use this legally idk don't sue
                return encodeURI(`assets/difficulties/${level.demonDifficulty}${this.fileFormat}`);
            }
        },
        level() {
            if (this.selected == null) {
                return 0;
            } else {
                return this.list[this.selected]?.[0] || null;
            }
        },
        originalListWithIndex() {
            return (this.list || []).map(([level, err], index) => ({
                level,
                err,
                originalIndex: index,
            }));
        },
        filteredListDisplay() {
    let filtered = this.originalListWithIndex;
    if (this.searchQuery.trim()) {
        const searchTerm = this.searchQuery.toLowerCase();
        filtered = filtered.filter(item => 
            item.level?.name?.toLowerCase().includes(searchTerm)
        );
    }
    if (this.engineAsked && this.engineAsked !== "All") {
        const engineFilter = Array.isArray(this.engineAsked) ? this.engineAsked : [this.engineAsked];
        filtered = filtered.filter(item =>
            (item.level?.password || '')
                .split('/')
                .map(s => s.trim())
                .some(pwd => engineFilter.some(filter =>
                    pwd.toLowerCase() === String(filter).toLowerCase()
                ))
        );
    }
    if (this.fpsAsked && this.fpsAsked.trim() !== "") {
        const fpsLower = this.fpsAsked.toLowerCase();
        filtered = filtered.filter(item =>
            (item.level?.password || '')
                .split('/')
                .map(s => s.trim().replace(/fps/i, '').toLowerCase())
                .some(pwd => pwd === fpsLower)
        );
    }

    return filtered;
},
		originalPacksWithIndex() {
            console.error(this.packs);
            return this.packs;
        },
        video() {
            if (!this.level) {
                return "";
            }
            if (!this.level.showcase) {
				console.warn("! Level Names:");
				for (let i = 0; i < this.list.length; i++) {
                    console.warn(this.list[i]?.[0]?.name);
                }
				console.warn("! Level Info:");
				for (let i = 0; i < this.list.length; i++) {
                    const level = this.list[i]?.[0];
                    if (level) {
                        console.warn(level.name + "⓪" + level.verifier + "⓪" + level.author + "⓪" + level.engine + "⓪");
                    }
                }
				console.warn("! Level URL's:");
                for (let i = 0; i < this.list.length; i++) {
                    const level = this.list[i]?.[0];
                    if (level) {
                        console.warn(level.id + "⓪" + level.itchLink + "⓪" + level.itchLink2 + "⓪");
                    }
                }
				console.warn("! Level Videos:");
                for (let i = 0; i < this.list.length; i++) {
                    const level = this.list[i]?.[0];
                    if (level) {
                        console.warn(getYoutubeIdFromUrl(level.verification));
                    }
                }
				
                return embed(this.level.verification);
            }

            return embed(
                this.toggledShowcase
                    ? this.level.showcase
                    : this.level.verification
            );
        },
    },
    watch: {
        filteredListDisplay: {
            handler(newList) {
                if (newList.length === 0) {
                    this.selected = null;
                }
            },
        },
    },
    async mounted() {
        try {
            const [firstPage, editors] = await Promise.all([
                fetchListPage(0),
                fetchEditors(),
            ]);
            try {
                this.changelog = await fetchChangelog();
            } catch (error) {
                console.error("Failed to load changelog.", error);
                this.errors.push(`Failed to load changelog: ${error.message || "Invalid changelog data."}`);
            }
            const listName = new URLSearchParams(document.location.search).get("list");
            const isMainList = !["challenge", "nsgdc", "maybenew"].includes(listName);
            this.list = firstPage.list;
            this.totalLevels = firstPage.total;
            this.editors = editors;
            if (isMainList) {
                try {
                    const response = await fetch("/data/_top1-history.json", {
                        cache: "no-store",
                    });
                    if (!response.ok) {
                        throw new Error(`Could not load top #1 history (HTTP ${response.status}).`);
                    }
                    const topOneHistory = await response.json();
                    this.validateTopOneHistory(topOneHistory);
                    this.topOneHistory = topOneHistory;
                    clearInterval(this.topOneTimerInterval);
                    this.topOneTimerInterval = setInterval(() => {
                        this.currentTime = Date.now();
                    }, 1000);
                } catch (error) {
                    console.error("Failed to load top #1 history.", error);
                    this.errors.push(`Failed to load top #1 timer: ${error.message || "Invalid history data."}`);
                }
            }

            this.errors.push(
                ...this.list
                    .filter(([_, err]) => err)
                    .map(([_, err]) => `Failed to load level. (${err}.json)`)
            );
            if (!this.editors) {
                this.errors.push("Failed to load list editors.");
            }

            const selectedRank = Number(
                new URLSearchParams(document.location.search).get("selected")
            );
            const requestedIndex = selectedRank - 1;
            if (
                Number.isInteger(selectedRank) &&
                selectedRank >= 1 &&
                selectedRank <= this.totalLevels
            ) {
                while (this.list.length <= requestedIndex) {
                    if (!(await this.loadMore())) break;
                }
                this.selected = this.list[requestedIndex]?.[0]
                    ? requestedIndex
                    : null;
            }
        } catch (error) {
            console.error("Failed to initialize list page.", error);
            this.list = null;
            this.errors = [
                "Failed to load list. Retry in a few minutes or notify list staff.",
            ];
        } finally {
            this.loading = false;
        }
    },
    beforeUnmount() {
        clearInterval(this.topOneTimerInterval);
    },
    methods: {
    parseTopOneTimestamp(value) {
        if (typeof value !== "string") {
            return NaN;
        }

        const match = value.match(
            /^(\d{4})-(\d{2})-(\d{1,3})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(Z|([+-])(\d{2}):(\d{2}))?)?$/
        );
        if (!match) {
            return NaN;
        }

        const year = Number(match[1]);
        const month = Number(match[2]);
        const day = Number(match[3]);
        const hour = match[4] === undefined ? 0 : Number(match[4]);
        const minute = match[5] === undefined ? 0 : Number(match[5]);
        const second = match[6] === undefined ? 0 : Number(match[6]);
        const millisecond = match[7] === undefined ? 0 : Number(match[7].padEnd(3, "0"));
        const normalized = new Date(Date.UTC(year, month - 1, day, hour, minute, second, millisecond));

        if (
            normalized.getUTCFullYear() !== year ||
            normalized.getUTCMonth() !== month - 1 ||
            normalized.getUTCDate() !== day ||
            hour > 23 ||
            minute > 59 ||
            second > 59
        ) {
            return NaN;
        }

        let timestamp = normalized.getTime();
        if (match[8] && match[8] !== "Z") {
            const offsetHours = Number(match[10]);
            const offsetMinutes = Number(match[11]);
            if (offsetHours > 23 || offsetMinutes > 59) {
                return NaN;
            }
            const offset = (offsetHours * 60 + offsetMinutes) * 60 * 1000;
            timestamp += match[9] === "+" ? -offset : offset;
        }

        return timestamp;
    },
    validateTopOneHistory(history) {
        if (
            !history ||
            typeof history !== "object" ||
            !history.current ||
            typeof history.current.path !== "string" ||
            !history.current.path.trim() ||
            typeof history.current.since !== "string" ||
            !Number.isFinite(this.parseTopOneTimestamp(history.current.since))
        ) {
            throw new Error("Top #1 history data is invalid.");
        }
    },
    formatChangelogDate(date) {
        const parsedDate = new Date(`${date}T00:00:00Z`);
        if (!Number.isFinite(parsedDate.getTime())) {
            return date;
        }

        return parsedDate.toLocaleDateString("en-US", {
            day: "numeric",
            month: "numeric",
            timeZone: "UTC",
            year: "2-digit",
        });
    },
    topOneTimer(path) {
        if (!this.topOneHistory || !path) {
            return "";
        }

        const formatDuration = (milliseconds) => {
            const seconds = Math.max(0, Math.floor(milliseconds / 1000));
            const days = Math.floor(seconds / 86400);
            const hours = Math.floor((seconds % 86400) / 3600);
            const minutes = Math.floor((seconds % 3600) / 60);
            const remainingSeconds = seconds % 60;
            return `${days}d ${hours}h ${minutes}m ${remainingSeconds}s`;
        };
        const current = this.topOneHistory.current;
        if (current.path === path) {
            const since = this.parseTopOneTimestamp(current.since);
            return `#1 for ${formatDuration(this.currentTime - since)}`;
        }
        return "";
    },
    async loadMore() {
        if (this.loadingMore || this.list.length >= this.totalLevels) {
            return false;
        }

        this.loadingMore = true;
        try {
            const page = await fetchListPage(this.list.length);
            this.list.push(...page.list);
            this.totalLevels = page.total;
            this.errors.push(
                ...page.list
                    .filter(([_, err]) => err)
                    .map(([_, err]) => `Failed to load level. (${err}.json)`)
            );
            return true;
        } catch (error) {
            console.error("Failed to load more levels.", error);
            this.errors.push("Failed to load more levels. Please try again.");
            return false;
        } finally {
            this.loadingMore = false;
        }
    },
    selectRandomLevel() {
        const availableIndices = (this.list || [])
            .map(([level], index) => level ? index : -1)
            .filter(index => index !== -1);
        this.selected = availableIndices.length
            ? availableIndices[Math.floor(Math.random() * availableIndices.length)]
            : null;
    },
    applyFilters() {
        this.engineAsked = this.engineSelected;
        this.fpsAsked = this.fpsSelected.trim() || null;
        try {
            const parsed = JSON.parse(this.engineAsked);
            if (Array.isArray(parsed)) this.engineAsked = parsed;
        } catch (e) {
        }
    },
        embed,
        score,
        getLevelThumbnail,
        getThumbnailImage,
        listLevelNameFilter,
    },
};
