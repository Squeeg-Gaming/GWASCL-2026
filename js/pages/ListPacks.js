export default {
    data: () => ({
        packs: [
            { name: 'Coming Soon', levels: [] },
        ],
    }),
    template: `
        <main class="page-packs">
            <section class="packs-content">
                <h1>Map Packs</h1>
                <div class="pack-grid">
                    <article v-for="pack in packs" :key="pack.name" class="pack-card">
                        <h2>{{ pack.name }}</h2>
                        <p>{{ pack.levels.length }} levels</p>
                    </article>
                </div>
            </section>
        </main>
    `,
};
