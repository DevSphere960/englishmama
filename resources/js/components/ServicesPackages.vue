<script setup>
import { ref, computed } from 'vue';
import { Link } from '@inertiajs/vue3';
import { useTranslations } from '../composables/useTranslations';
import { useCart } from '../composables/useCart';
import { PhCheck as Check } from '@phosphor-icons/vue';
import SectionTitle from './SectionTitle.vue';
import { categoryIcon, plain } from '../lib/ui';

const props = defineProps({
    packages: {
        type: Array,
        default: () => [],
    },
    showFilters: {
        type: Boolean,
        default: true,
    },
});

const { t, locale } = useTranslations();
const { addToCart } = useCart();

const selectedCategory = ref('all');
const selectedLevel = ref('all');
const addedId = ref(null);

/* The filters are built from the packages that exist, so adding a package in
   the coach panel adds its type, level and price range here automatically. */
const KNOWN_TYPES = {
    '1-to-1': 'services.filter_1to1',
    group: 'services.filter_group',
    conversational: 'services.filter_conversational',
    business: 'services.filter_business',
};
const categories = computed(() => [
    { id: 'all', labelKey: 'services.filter_all' },
    ...[...new Set(props.packages.map((p) => p.category).filter(Boolean))].map(
        (id) => ({
            id,
            labelKey: KNOWN_TYPES[id] || null,
            label: id.charAt(0).toUpperCase() + id.slice(1),
        }),
    ),
]);
const levels = computed(() => [
    'all',
    ...new Set(props.packages.map((p) => p.level).filter(Boolean)),
]);
const priceMin = computed(() =>
    Math.max(
        0,
        Math.floor(Math.min(...props.packages.map((p) => Number(p.price)), 0)),
    ),
);
const priceCeil = computed(() =>
    Math.max(
        1,
        Math.ceil(Math.max(...props.packages.map((p) => Number(p.price)), 1)),
    ),
);
const maxPrice = ref(priceCeil.value);
const symbolFor = (c) =>
    ({ GBP: '£', EUR: '€', PLN: 'zł', USD: '$' })[c || 'GBP'] || '£';
const currencySymbol = computed(
    () =>
        ({ GBP: '£', EUR: '€', PLN: 'zł', USD: '$' })[
            props.packages[0]?.currency || 'GBP'
        ] || '£',
);

const filteredPackages = computed(() => {
    return props.packages.filter((item) => {
        const matchesCategory =
            selectedCategory.value === 'all' ||
            item.category === selectedCategory.value;
        const matchesLevel =
            selectedLevel.value === 'all' || item.level === selectedLevel.value;
        const matchesPrice = Number(item.price) <= maxPrice.value;
        return matchesCategory && matchesLevel && matchesPrice;
    });
});

// Playful photos of the coaches around the pricing title, with speech-bubble captions
const funPhotos = [
    {
        src: '/images/fun/coach-framing.webp',
        alt: 'Coach framing the shot with her hands',
        en: 'Picture-perfect plans',
        pl: 'Plan jak z obrazka',
        side: 'left',
        tone: 'pink',
    },
    {
        src: '/images/fun/coach-england-tea.webp',
        alt: 'Coach in an England T-shirt with a cup of tea',
        en: 'Tea first, then tenses',
        pl: 'Najpierw herbata, potem czasy',
        side: 'left',
        tone: 'yellow',
    },
    {
        src: '/images/fun/coach-glasses-peek.webp',
        alt: 'Coach peeking over her glasses',
        en: 'Spotted: a good deal!',
        pl: 'Wypatrzyłam okazję!',
        side: 'right',
        tone: 'yellow',
    },
    {
        src: '/images/fun/coaches-pulling-faces.webp',
        alt: 'Both coaches pulling a funny face',
        en: 'Still translating in your head?',
        pl: 'Wciąż tłumaczysz w głowie?',
        side: 'right',
        tone: 'pink',
    },
];

const handleAddToCart = (pkg) => {
    addToCart({
        id: pkg.id,
        slug: pkg.slug,
        name: locale.value === 'pl' && pkg.name_pl ? pkg.name_pl : pkg.name,
        price: Number(pkg.price),
        currency: pkg.currency || 'GBP',
        unit: pkg.unit,
        category: pkg.category,
        icon: pkg.icon,
        image: pkg.image_url,
    });
    addedId.value = pkg.id;
    setTimeout(() => {
        addedId.value = null;
    }, 1500);
};
</script>

<template>
    <section
        v-if="packages && packages.length"
        id="services"
        class="services-section section-wrap"
    >
        <!-- Funky outline bubbles floating behind the section -->
        <span class="bubble-o b1" aria-hidden="true"></span>
        <span class="bubble-o b2" aria-hidden="true"></span>
        <span class="bubble-o b3" aria-hidden="true"></span>
        <span class="bubble-o b4" aria-hidden="true"></span>
        <span class="bubble-o b5" aria-hidden="true"></span>

        <div class="pkg-head">
            <div class="fun-stack left">
                <figure
                    v-for="(ph, i) in funPhotos.filter(
                        (p) => p.side === 'left',
                    )"
                    :key="ph.src"
                    v-reveal="i * 120"
                    class="fun-photo"
                    :class="[`tone-${ph.tone}`, `n${i}`]"
                >
                    <span class="fun-ring" aria-hidden="true"></span>
                    <img
                        :src="ph.src"
                        :alt="ph.alt"
                        width="520"
                        height="650"
                        loading="lazy"
                        decoding="async"
                    />
                    <figcaption class="fun-bubble">
                        {{ locale === 'pl' ? ph.pl : ph.en }}
                    </figcaption>
                </figure>
            </div>

            <SectionTitle
                v-reveal
                :eyebrow="t('services.eyebrow')"
                :title="t('services.title')"
                :description="t('services.desc')"
                centered
            />

            <div class="fun-stack right">
                <figure
                    v-for="(ph, i) in funPhotos.filter(
                        (p) => p.side === 'right',
                    )"
                    :key="ph.src"
                    v-reveal="i * 120 + 60"
                    class="fun-photo"
                    :class="[`tone-${ph.tone}`, `n${i}`]"
                >
                    <span class="fun-ring" aria-hidden="true"></span>
                    <img
                        :src="ph.src"
                        :alt="ph.alt"
                        width="520"
                        height="650"
                        loading="lazy"
                        decoding="async"
                    />
                    <figcaption class="fun-bubble">
                        {{ locale === 'pl' ? ph.pl : ph.en }}
                    </figcaption>
                </figure>
            </div>
        </div>

        <!-- Filter Bar (Requirement: Add to cart filter must be present) -->
        <div v-if="showFilters" v-reveal class="package-filters-box">
            <!-- Category Tabs -->
            <div class="category-filter-tabs">
                <button
                    v-for="cat in categories"
                    :key="cat.id"
                    type="button"
                    class="cat-filter-btn"
                    :class="{ active: selectedCategory === cat.id }"
                    @click="selectedCategory = cat.id"
                >
                    {{ cat.labelKey ? t(cat.labelKey) : cat.label }}
                </button>
            </div>

            <!-- Secondary Filters: Level & Price Slider -->
            <div class="secondary-filters-row">
                <div class="level-select-wrap">
                    <label for="pkg-level" class="filter-label">{{
                        t('services.filter_level')
                    }}</label>
                    <select
                        id="pkg-level"
                        v-model="selectedLevel"
                        class="level-dropdown"
                    >
                        <option value="all">
                            {{
                                locale === 'pl'
                                    ? 'Wszystkie poziomy'
                                    : 'Any level'
                            }}
                        </option>
                        <option
                            v-for="lvl in levels.filter((l) => l !== 'all')"
                            :key="lvl"
                            :value="lvl"
                        >
                            {{ lvl }}
                        </option>
                    </select>
                </div>

                <div class="price-slider-wrap">
                    <label for="pkg-price" class="filter-label"
                        >{{ locale === 'pl' ? 'Maks. cena' : 'Max price' }}:
                        <strong
                            >{{ currencySymbol }}{{ maxPrice }}</strong
                        ></label
                    >
                    <input
                        id="pkg-price"
                        v-model.number="maxPrice"
                        type="range"
                        :min="priceMin"
                        :max="priceCeil"
                        step="1"
                        class="price-slider"
                    />
                </div>

                <button
                    v-if="
                        selectedCategory !== 'all' ||
                        selectedLevel !== 'all' ||
                        maxPrice < priceCeil
                    "
                    type="button"
                    class="reset-filter-btn"
                    @click="
                        selectedCategory = 'all';
                        selectedLevel = 'all';
                        maxPrice = priceCeil;
                    "
                >
                    {{ locale === 'pl' ? 'Wyczyść filtry' : 'Reset filters' }}
                </button>
            </div>
        </div>

        <!-- Package Cards Grid -->
        <div id="shop" class="package-grid">
            <article
                v-for="(item, pIdx) in filteredPackages"
                :key="item.id"
                v-reveal="pIdx * 80"
                v-spotlight
                class="package-card spotlight"
                :class="{ featured: item.featured }"
            >
                <span v-if="item.featured" class="popular-label">{{
                    locale === 'pl' ? 'ULUBIONY PAKIET' : 'STUDENT FAVOURITE'
                }}</span>
                <div class="package-top-bar">
                    <span
                        class="icon-chip"
                        :class="{ 'is-dark': item.featured }"
                        ><component :is="categoryIcon(item.category)"
                    /></span>
                    <span class="level-pill">{{ item.level }}</span>
                </div>

                <h3>
                    {{
                        plain(
                            locale === 'pl' && item.name_pl
                                ? item.name_pl
                                : item.name,
                        )
                    }}
                </h3>
                <p>
                    {{
                        plain(
                            locale === 'pl' && item.description_pl
                                ? item.description_pl
                                : item.description,
                        )
                    }}
                </p>

                <div class="package-price">
                    {{ symbolFor(item.currency)
                    }}{{
                        Number(item.price) % 1
                            ? Number(item.price).toFixed(2)
                            : Number(item.price).toFixed(0)
                    }}
                    <small>{{ item.unit }}</small>
                </div>

                <!-- Features list -->
                <ul>
                    <li
                        v-for="(feat, idx) in locale === 'pl' &&
                        item.features_pl
                            ? item.features_pl
                            : item.features"
                        :key="idx"
                    >
                        <Check /> <span>{{ plain(feat) }}</span>
                    </li>
                </ul>

                <!-- Card Actions -->
                <div class="card-action-buttons">
                    <button
                        class="button button-primary add-cart-btn"
                        type="button"
                        @click="handleAddToCart(item)"
                    >
                        <template v-if="addedId === item.id">{{
                            locale === 'pl' ? 'Dodano!' : 'Added to cart'
                        }}</template>
                        <template v-else>{{
                            t('services.add_to_cart')
                        }}</template>
                    </button>

                    <Link :href="`/package/${item.slug}`" class="details-link">
                        {{ t('services.view_details').replace(' →', '') }}
                    </Link>
                </div>
            </article>
        </div>

        <div v-if="filteredPackages.length === 0" class="no-packages-found">
            <p>
                {{
                    locale === 'pl'
                        ? 'Brak pakietów spełniających kryteria.'
                        : 'No lesson packages match these filters.'
                }}
            </p>
            <button
                class="button button-outline button-small mt-2"
                type="button"
                @click="
                    selectedCategory = 'all';
                    selectedLevel = 'all';
                    maxPrice = priceCeil;
                "
            >
                {{
                    locale === 'pl'
                        ? 'Pokaż wszystkie pakiety'
                        : 'Show all packages'
                }}
            </button>
        </div>
    </section>
</template>

<style scoped>
/* ---------- Funky header: coach photo stickers + outline bubbles ---------- */
.services-section {
    position: relative;
    isolation: isolate;
}

.bubble-o {
    position: absolute;
    z-index: -1;
    border-radius: 50%;
    border: 3px solid var(--pink);
    pointer-events: none;
    animation: bubble-float 9s ease-in-out infinite alternate;
}

.bubble-o.b1 {
    width: 74px;
    height: 74px;
    top: 4%;
    left: 1%;
}
.bubble-o.b2 {
    width: 26px;
    height: 26px;
    top: 30%;
    left: 9%;
    border-color: var(--yellow);
    border-width: 4px;
    animation-delay: -3s;
}
.bubble-o.b3 {
    width: 110px;
    height: 110px;
    top: 2%;
    right: -1%;
    border-color: var(--yellow);
    border-style: dashed;
    animation-delay: -5s;
}
.bubble-o.b4 {
    width: 18px;
    height: 18px;
    top: 34%;
    right: 12%;
    background: var(--pink);
    animation-delay: -2s;
}
.bubble-o.b5 {
    width: 46px;
    height: 46px;
    top: 9%;
    left: 30%;
    border-style: dashed;
    animation-delay: -6s;
}

@keyframes bubble-float {
    to {
        transform: translateY(-16px) rotate(20deg);
    }
}

.pkg-head {
    display: grid;
    grid-template-columns: 220px minmax(0, 1fr) 220px;
    align-items: center;
    gap: 20px;
    margin-bottom: 12px;
}

.pkg-head :deep(.section-title) {
    margin-bottom: 32px;
}

.fun-stack {
    position: relative;
    height: 300px;
}

.fun-photo {
    position: absolute;
    margin: 0;
    width: 132px;
    height: 132px;
}

.fun-photo img {
    position: relative;
    z-index: 1;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 20%;
    border-radius: 50%;
    border: 5px solid #fff;
    box-shadow: 0 14px 30px -12px rgba(23, 21, 27, 0.45);
    transition: transform 0.35s
        var(--ease-spring, cubic-bezier(0.34, 1.56, 0.64, 1));
}

.fun-photo:hover img {
    transform: scale(1.06) rotate(-4deg);
}

/* outline ring offset from the photo, alternating pink / yellow */
.fun-ring {
    position: absolute;
    inset: -12px;
    border-radius: 50%;
    border: 3px dashed var(--pink);
    animation: ring-spin 22s linear infinite;
}

.fun-photo.tone-yellow .fun-ring {
    border-color: var(--yellow);
    border-style: solid;
    inset: -9px -14px -15px -8px;
    border-radius: 46% 54% 60% 40% / 45% 40% 60% 55%;
    animation-direction: reverse;
}

@keyframes ring-spin {
    to {
        transform: rotate(360deg);
    }
}

/* positions: a loose, tilted cluster on each side */
.left .n0 {
    top: 0;
    left: 18px;
    rotate: -8deg;
}
.left .n1 {
    top: 156px;
    left: 86px;
    rotate: 7deg;
}
.right .n0 {
    top: 6px;
    right: 26px;
    rotate: 8deg;
}
.right .n1 {
    top: 160px;
    right: 92px;
    rotate: -6deg;
}

/* speech bubble caption */
.fun-bubble {
    position: absolute;
    z-index: 2;
    bottom: -10px;
    left: 50%;
    translate: -50% 0;
    width: max-content;
    max-width: 150px;
    padding: 5px 11px;
    border-radius: 14px;
    font-size: 11.5px;
    font-weight: 900;
    line-height: 1.25;
    text-align: center;
    background: var(--pink);
    color: #fff;
    box-shadow: 0 6px 14px -6px rgba(23, 21, 27, 0.4);
}

.fun-bubble::before {
    content: '';
    position: absolute;
    top: -6px;
    left: 50%;
    width: 12px;
    height: 12px;
    background: inherit;
    transform: translateX(-50%) rotate(45deg);
    border-radius: 2px;
    z-index: -1;
}

.fun-photo.tone-yellow .fun-bubble {
    background: var(--yellow);
    color: var(--ink);
}

@media (max-width: 1100px) {
    .pkg-head {
        grid-template-columns: 170px minmax(0, 1fr) 170px;
    }
    .fun-photo {
        width: 108px;
        height: 108px;
    }
    .left .n1 {
        top: 140px;
        left: 54px;
    }
    .right .n1 {
        top: 144px;
        right: 58px;
    }
}

/* phones & tablets: one row of small round photos above the title */
@media (max-width: 860px) {
    .pkg-head {
        grid-template-columns: repeat(2, auto);
        justify-content: center;
        gap: 14px 22px;
    }

    .pkg-head :deep(.section-title) {
        grid-column: 1 / -1;
        grid-row: 2;
        margin-top: 18px;
    }

    .fun-stack {
        display: flex;
        gap: 22px;
        height: auto;
    }

    .fun-photo,
    .left .n0,
    .left .n1,
    .right .n0,
    .right .n1 {
        position: relative;
        inset: auto;
        width: 76px;
        height: 76px;
    }

    .fun-bubble {
        display: none;
    }
    /* keep the text clear on small screens */
    .bubble-o.b1,
    .bubble-o.b2,
    .bubble-o.b4,
    .bubble-o.b5 {
        display: none;
    }
    .bubble-o.b3 {
        width: 70px;
        height: 70px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .bubble-o,
    .fun-ring {
        animation: none;
    }
}

.package-filters-box {
    background: #fff;
    border: 1px solid var(--line);
    box-shadow: var(--shadow-sm);
    border-radius: 20px;
    padding: 16px 20px;
    margin-bottom: 28px;
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.category-filter-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.cat-filter-btn {
    background: white;
    border: 1.5px solid var(--line);
    border-radius: 30px;
    padding: 8px 16px;
    font-size: 13px;
    font-weight: 800;
    color: var(--ink-2);
    cursor: pointer;
    transition:
        background-color 0.25s var(--ease-out),
        color 0.2s,
        border-color 0.2s,
        box-shadow 0.25s;
}

.cat-filter-btn:hover {
    border-color: var(--pink);
    color: var(--pink);
}

.cat-filter-btn.active {
    background: var(--ink);
    color: white;
    border-color: var(--ink);
    box-shadow: 0 8px 18px rgba(23, 21, 27, 0.18);
}

.filter-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12.5px;
    font-weight: 800;
    color: var(--ink-2);
}

.secondary-filters-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 20px;
    padding-top: 10px;
    border-top: 1px solid var(--line);
}

.level-select-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
}

.level-dropdown {
    padding: 7px 12px;
    border-radius: 12px;
    border: 1.5px solid var(--line);
    font-size: 13px;
    font-weight: 700;
    color: var(--ink);
    background: white;
    cursor: pointer;
}

.level-dropdown:focus {
    border-color: var(--pink);
}

.price-slider-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
}

.price-slider {
    accent-color: var(--pink);
    cursor: pointer;
}

.reset-filter-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: none;
    border: 0;
    color: var(--pink);
    font-size: 12.5px;
    font-weight: 800;
    cursor: pointer;
    margin-left: auto;
}

.reset-filter-btn:hover svg {
    transform: rotate(-180deg);
}

.reset-filter-btn svg {
    transition: transform 0.4s var(--ease-out);
}

.package-top-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
}

.level-pill {
    background: var(--surface);
    color: var(--ink-2);
    font-size: 11px;
    font-weight: 800;
    padding: 4px 10px;
    border-radius: 12px;
    border: 1px solid var(--line);
}

.card-action-buttons {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.add-cart-btn {
    width: 100%;
    font-size: 12px;
    padding: 12px;
}

.details-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    padding: 4px;
    font-size: 12px;
    font-weight: 800;
    color: var(--muted);
    text-decoration: none;
    transition: color 0.2s;
}

.details-link svg {
    transition: transform 0.25s var(--ease-out);
}

.details-link:hover {
    color: var(--pink);
}

.details-link:hover svg {
    transform: translateX(3px);
}

.no-packages-found {
    text-align: center;
    padding: 40px;
    color: var(--muted);
}
</style>
