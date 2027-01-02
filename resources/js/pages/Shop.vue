<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import {
    PhArrowRight,
    PhCalendarCheck,
    PhCaretDown,
    PhCheckCircle,
    PhDownloadSimple,
    PhFilePdf,
    PhGift,
    PhGraduationCap,
    PhLightning,
    PhLockSimple,
    PhMagnifyingGlass,
    PhShieldCheck,
    PhShoppingBagOpen,
    PhSparkle,
    PhStar,
    PhX,
} from '@phosphor-icons/vue';
import {
    computed,
    defineAsyncComponent,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
} from 'vue';
import PageHero from '../components/PageHero.vue';
import SeoHead from '../components/SeoHead.vue';
import SiteFooter from '../components/SiteFooter.vue';
import SiteHeader from '../components/SiteHeader.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import { useCart } from '../composables/useCart';
import { useTranslations } from '../composables/useTranslations';
import { categoryIcon, plain } from '../lib/ui';
import '../../css/english-coach.css';

const CartDrawer = defineAsyncComponent(
    () => import('../components/CartDrawer.vue'),
);

type Item = {
    id: number;
    slug: string;
    title: string;
    title_pl?: string | null;
    category?: string | null;
    level?: string | null;
    type: string;
    price: number;
    is_free: boolean;
    preview_image?: string | null;
    description?: string | null;
    description_pl?: string | null;
    free_preview_text?: string | null;
    locked_content_summary?: string | null;
    downloads_count: number;
    has_file: boolean;
};

type Pkg = {
    id: number;
    slug: string;
    name: string;
    name_pl?: string | null;
    category?: string | null;
    level?: string | null;
    price: number;
    currency: string;
    unit?: string | null;
    description?: string | null;
    description_pl?: string | null;
    features: string[];
    features_pl: string[];
    icon?: string | null;
    image_url?: string | null;
    featured: boolean;
};

type Txt = { en: string; pl: string };
type Content = {
    hero: Record<'eyebrow' | 'title' | 'highlight' | 'description', Txt>;
    lessons: Record<'title' | 'description', Txt>;
    pdfs: Record<'title' | 'description', Txt>;
    promises: Array<{ title: Txt; text: Txt }>;
    nudge: Record<'title' | 'text' | 'button', Txt>;
    faq_title: Txt;
    faq: Array<{ q: Txt; a: Txt }>;
    cta: Record<'title' | 'text' | 'button', Txt>;
};

type Tab = 'all' | 'lessons' | 'free' | 'paid';

const props = defineProps<{
    items: Item[];
    packages: Pkg[];
    content: Content;
    owned: number[];
    seo?: Record<string, any> | null;
    settings?: Record<string, any>;
    q?: string;
}>();

const { locale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);
const { addToCart } = useCart();
// Text written by the coach in Website > Shop Page Text, in the visitor's language
const T = (t?: { en: string; pl: string }) =>
    locale.value === 'pl' && t?.pl ? t.pl : t?.en || '';
const promiseIcons = [PhCalendarCheck, PhSparkle, PhShieldCheck, PhLightning];

/* ---------- Search, filters, sorting ---------- */
const query = ref(props.q || '');
const tab = ref<Tab>('all');
const category = ref('');
const level = ref('');
const sort = ref<'new' | 'popular' | 'low' | 'high'>('new');
const symbol = (c?: string) =>
    ({ GBP: '£', EUR: '€', PLN: 'zł', USD: '$' })[c || 'GBP'] || '£';
const money = (n: number, c?: string) =>
    `${symbol(c)}${n % 1 ? n.toFixed(2) : n.toFixed(0)}`;
const searchBox = ref<HTMLInputElement | null>(null);

// Lower-case and drop accents, so "zwiazki" finds "związki" and "Cafe" finds "café".
const norm = (s: unknown) =>
    String(s ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/ł/g, 'l');

const titleOf = (m: Item) =>
    locale.value === 'pl' && m.title_pl ? m.title_pl : m.title;
const descOf = (m: Item) =>
    (locale.value === 'pl' && m.description_pl
        ? m.description_pl
        : m.description) || '';
const nice = (s?: string | null) =>
    /^\d+-to-\d+$/.test(s || '')
        ? (s as string)
        : (s || '').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const haystack = (m: Item) =>
    norm(
        [
            m.title,
            m.title_pl,
            m.description,
            m.description_pl,
            m.category,
            m.level,
            m.type,
            m.is_free ? 'free gratis' : 'premium',
        ]
            .filter(Boolean)
            .join(' '),
    );
const index = computed(
    () => new Map(props.items.map((m) => [m.id, haystack(m)])),
);

const terms = computed(() => norm(query.value).split(/\s+/).filter(Boolean));

const matchesSearch = (m: Item) => {
    const hay = index.value.get(m.id) || '';
    return terms.value.every((t) => hay.includes(t));
};

// Titles that match count more than words buried in the description.
const score = (m: Item) => {
    const title = norm(`${m.title} ${m.title_pl ?? ''}`);
    return terms.value.reduce((n, t) => n + (title.includes(t) ? 3 : 1), 0);
};

const showLessons = computed(
    () => tab.value === 'all' || tab.value === 'lessons',
);
const showPdfs = computed(() => tab.value !== 'lessons');

const results = computed(() => {
    if (!showPdfs.value) return [];

    let list = props.items.filter((m) => {
        if (tab.value === 'free' && !m.is_free) return false;
        if (tab.value === 'paid' && m.is_free) return false;
        if (category.value && m.category !== category.value) return false;
        if (level.value && m.level !== level.value) return false;

        return terms.value.length ? matchesSearch(m) : true;
    });

    list = [...list];
    if (terms.value.length && sort.value === 'new') {
        list.sort((a, b) => score(b) - score(a));
    } else if (sort.value === 'popular') {
        list.sort((a, b) => b.downloads_count - a.downloads_count);
    } else if (sort.value === 'low') {
        list.sort((a, b) => a.price - b.price);
    } else if (sort.value === 'high') {
        list.sort((a, b) => b.price - a.price);
    }

    return list;
});

/* ---------- Lesson packages ---------- */
const pkgName = (p: Pkg) =>
    plain(locale.value === 'pl' && p.name_pl ? p.name_pl : p.name) as string;
const pkgDesc = (p: Pkg) =>
    plain(
        (locale.value === 'pl' && p.description_pl
            ? p.description_pl
            : p.description) || '',
    ) as string;
const pkgFeatures = (p: Pkg) =>
    (
        (locale.value === 'pl' && p.features_pl?.length
            ? p.features_pl
            : p.features) || []
    ).map((f) => plain(f) as string);
const pkgIndex = computed(
    () =>
        new Map(
            props.packages.map((p) => [
                p.id,
                norm(
                    [
                        p.name,
                        p.name_pl,
                        p.description,
                        p.description_pl,
                        p.category,
                        p.level,
                        'lesson lessons coaching package',
                        ...(p.features || []),
                        ...(p.features_pl || []),
                    ]
                        .filter(Boolean)
                        .join(' '),
                ),
            ]),
        ),
);
const pkgResults = computed(() => {
    if (!showLessons.value) return [];

    const list = props.packages.filter((p) => {
        if (category.value && p.category !== category.value) return false;
        if (level.value && p.level !== level.value) return false;

        return terms.value.every((t) =>
            (pkgIndex.value.get(p.id) || '').includes(t),
        );
    });

    if (sort.value === 'low')
        return [...list].sort((a, b) => a.price - b.price);
    if (sort.value === 'high')
        return [...list].sort((a, b) => b.price - a.price);

    // Best sellers first, then the cheapest way in
    return [...list].sort(
        (a, b) => Number(b.featured) - Number(a.featured) || a.price - b.price,
    );
});
const total = computed(() => results.value.length + pkgResults.value.length);
const lessonCount = computed(() => props.packages.length);
const cheapestLesson = computed(() =>
    props.packages.length ? Math.min(...props.packages.map((p) => p.price)) : 0,
);
const lessonCurrency = computed(() => props.packages[0]?.currency || 'GBP');
const cheapestPdf = computed(() => {
    const paid = props.items.filter((m) => !m.is_free).map((m) => m.price);

    return paid.length ? Math.min(...paid) : 0;
});
const addedPkg = ref<number | null>(null);
const addPackage = (p: Pkg) => {
    addToCart({
        id: p.id,
        slug: p.slug,
        name: pkgName(p),
        price: p.price,
        currency: p.currency || 'GBP',
        unit: p.unit,
        category: p.category,
        icon: p.icon,
        image: p.image_url,
    } as any);
    addedPkg.value = p.id;
    setTimeout(() => (addedPkg.value = null), 1600);
};

const freeCount = computed(() => props.items.filter((m) => m.is_free).length);
const paidCount = computed(() => props.items.length - freeCount.value);
const categories = computed(
    () =>
        [
            ...new Set(
                [
                    ...props.packages.map((p) => p.category),
                    ...props.items.map((m) => m.category),
                ].filter(Boolean),
            ),
        ] as string[],
);
const levels = computed(
    () =>
        [
            ...new Set(
                [
                    ...props.packages.map((p) => p.level),
                    ...props.items.map((m) => m.level),
                ].filter(Boolean),
            ),
        ] as string[],
);

const filtersOn = computed(
    () =>
        !!(
            terms.value.length ||
            tab.value !== 'all' ||
            category.value ||
            level.value
        ),
);

// Clicking the open path again goes back to everything
const pick = (t: Tab) => {
    tab.value = tab.value === t ? 'all' : t;
    document
        .getElementById('results')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
const clearAll = () => {
    query.value = '';
    tab.value = 'all';
    category.value = '';
    level.value = '';
    sort.value = 'new';
};

// Highlight the searched words inside a text (escaped first, so it is safe).
const esc = (s: string) =>
    s.replace(
        /[&<>"']/g,
        (c) =>
            ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;',
            })[c]!,
    );
const mark = (text: string) => {
    const safe = esc(text);
    if (!terms.value.length) return safe;
    const words = terms.value.map((t) =>
        t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    );
    // Match on the plain text; accents are kept because we only highlight exact typed letters.
    return safe.replace(
        new RegExp(`(${words.join('|')})`, 'gi'),
        '<mark>$1</mark>',
    );
};

// Keep the address in step with the search, so a search can be shared.
watch(query, (v) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (v.trim()) url.searchParams.set('q', v.trim());
    else url.searchParams.delete('q');
    window.history.replaceState(window.history.state, '', url);
});

/* ---------- Cards, cover art, quick view ---------- */
const failedImg = ref<Set<number>>(new Set());
const covers = ['c1', 'c2', 'c3', 'c4'];
const coverClass = (m: Item) =>
    covers[(m.id + (m.category?.length ?? 0)) % covers.length];
const showImage = (m: Item) => !!m.preview_image && !failedImg.value.has(m.id);

const isOwned = (m: Item) => props.owned.includes(m.id);

const quick = ref<Item | null>(null);
const addedId = ref<number | null>(null);

const add = (m: Item) => {
    addToCart({
        id: 'mat-' + m.id,
        name: titleOf(m),
        price: m.price,
        type: 'PDF',
        category: m.category || '',
    });
    addedId.value = m.id;
    quick.value = null;
    setTimeout(() => (addedId.value = null), 1800);
};

const onKey = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement;
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName);
    if (e.key === 'Escape') {
        if (quick.value) quick.value = null;
        else if (document.activeElement === searchBox.value)
            searchBox.value?.blur();
    } else if (e.key === '/' && !typing) {
        e.preventDefault();
        searchBox.value?.focus();
    }
};
const mounted = ref(false); // the quick view is created in the browser only
onMounted(() => {
    mounted.value = true;
    const wanted = new URLSearchParams(window.location.search).get('tab');
    if (wanted && ['lessons', 'free', 'paid'].includes(wanted))
        tab.value = wanted as Tab;
    window.addEventListener('keydown', onKey);
});
onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKey);
    if (typeof document !== 'undefined') document.body.style.overflow = '';
});
watch(quick, (v) => {
    if (typeof document !== 'undefined')
        document.body.style.overflow = v ? 'hidden' : '';
});

const goFree = () => pick('free');
const goLessons = () => pick('lessons');

const openFaq = ref<number | null>(0);
</script>

<template>
    <SeoHead
        :seo="seo ?? undefined"
        default-title="PDF Shop | Free & Premium English Worksheets | English Mama"
    />

    <div class="english-coach-page">
        <SiteHeader />

        <main>
            <PageHero
                :crumb="L('Packages & Shop', 'Pakiety i Sklep')"
                :eyebrow="T(content.hero.eyebrow)"
                :title="T(content.hero.title)"
                :highlight="T(content.hero.highlight)"
                :description="T(content.hero.description)"
            >
                <button
                    type="button"
                    class="button button-primary"
                    @click="goLessons"
                >
                    <PhGraduationCap weight="fill" />
                    {{ L('Find my lesson plan', 'Znajdź mój plan lekcji') }}
                </button>
                <button
                    type="button"
                    class="button button-outline"
                    @click="goFree"
                >
                    <PhGift weight="fill" />
                    {{ L('Grab a free PDF', 'Weź darmowy PDF') }}
                </button>
            </PageHero>

            <!-- Three clear paths + search -->
            <section
                id="finder"
                class="finder"
                :aria-label="
                    L('Find what you need', 'Znajdź to, czego potrzebujesz')
                "
            >
                <div class="finder-inner">
                    <label class="search" :class="{ on: query }">
                        <PhMagnifyingGlass weight="bold" class="s-ico" />
                        <input
                            ref="searchBox"
                            v-model="query"
                            type="search"
                            inputmode="search"
                            autocomplete="off"
                            :placeholder="
                                L(
                                    'Search lessons and PDFs: speaking, business, interview…',
                                    'Szukaj lekcji i PDF: mówienie, biznes, rozmowa…',
                                )
                            "
                            :aria-label="
                                L('Search the shop', 'Szukaj w sklepie')
                            "
                        />
                        <button
                            v-if="query"
                            type="button"
                            class="s-clear"
                            :aria-label="L('Clear search', 'Wyczyść')"
                            @click="query = ''"
                        >
                            <PhX weight="bold" />
                        </button>
                        <kbd v-else class="s-key">/</kbd>
                    </label>

                    <div
                        class="types"
                        role="tablist"
                        :aria-label="
                            L('What are you looking for?', 'Czego szukasz?')
                        "
                    >
                        <button
                            type="button"
                            role="tab"
                            :class="{ on: tab === 'all' }"
                            :aria-selected="tab === 'all'"
                            @click="tab = 'all'"
                        >
                            {{ L('Everything', 'Wszystko') }}
                        </button>
                        <button
                            v-if="lessonCount"
                            type="button"
                            role="tab"
                            :class="{ on: tab === 'lessons' }"
                            :aria-selected="tab === 'lessons'"
                            @click="tab = 'lessons'"
                        >
                            {{ L('Lessons', 'Lekcje') }}
                            <em>{{ lessonCount }}</em>
                        </button>
                        <button
                            type="button"
                            role="tab"
                            :class="{ on: tab === 'free' }"
                            :aria-selected="tab === 'free'"
                            @click="tab = 'free'"
                        >
                            {{ L('Free PDFs', 'Darmowe PDF') }}
                            <em>{{ freeCount }}</em>
                        </button>
                        <button
                            type="button"
                            role="tab"
                            :class="{ on: tab === 'paid' }"
                            :aria-selected="tab === 'paid'"
                            @click="tab = 'paid'"
                        >
                            {{ L('Premium PDFs', 'PDF premium') }}
                            <em>{{ paidCount }}</em>
                        </button>
                    </div>

                    <div
                        v-if="categories.length > 1 || levels.length > 1"
                        class="filters"
                    >
                        <div
                            v-if="categories.length > 1"
                            class="chips"
                            role="group"
                            :aria-label="L('Topic', 'Temat')"
                        >
                            <button
                                type="button"
                                class="chip"
                                :class="{ on: !category }"
                                @click="category = ''"
                            >
                                {{ L('All topics', 'Wszystkie tematy') }}
                            </button>
                            <button
                                v-for="c in categories"
                                :key="c"
                                type="button"
                                class="chip"
                                :class="{ on: category === c }"
                                @click="category = category === c ? '' : c"
                            >
                                {{ nice(c) }}
                            </button>
                        </div>
                        <label v-if="levels.length > 1" class="level-pick">
                            <span>{{ L('Level', 'Poziom') }}</span>
                            <select v-model="level">
                                <option value="">
                                    {{ L('Any level', 'Dowolny') }}
                                </option>
                                <option
                                    v-for="lv in levels"
                                    :key="lv"
                                    :value="lv"
                                >
                                    {{ lv }}
                                </option>
                            </select>
                        </label>
                    </div>
                </div>
            </section>

            <!-- Why trust us: four short promises -->
            <ul
                v-if="content.promises.length"
                class="trust"
                :aria-label="L('Our promises', 'Nasze obietnice')"
            >
                <li v-for="(pr, i) in content.promises" :key="i">
                    <component
                        :is="promiseIcons[i % promiseIcons.length]"
                        weight="duotone"
                    />
                    <span
                        ><b>{{ T(pr.title) }}</b
                        ><small>{{ T(pr.text) }}</small></span
                    >
                </li>
            </ul>

            <!-- Results -->
            <section id="results" class="results" aria-live="polite">
                <div class="results-bar">
                    <p>
                        <template v-if="total">
                            <strong>{{ total }}</strong>
                            {{
                                total === 1
                                    ? L('result', 'wynik')
                                    : L('results', 'wyników')
                            }}
                            <template v-if="terms.length">
                                {{ L('for', 'dla') }}
                                <b class="q">“{{ query.trim() }}”</b>
                            </template>
                        </template>
                        <template v-else>{{
                            L('Nothing found', 'Nic nie znaleziono')
                        }}</template>
                    </p>
                    <div class="results-tools">
                        <button
                            v-if="filtersOn"
                            type="button"
                            class="reset"
                            @click="clearAll"
                        >
                            <PhX weight="bold" />
                            {{ L('Show everything', 'Pokaż wszystko') }}
                        </button>
                        <label class="sort">
                            <span>{{ L('Sort', 'Sortuj') }}</span>
                            <select v-model="sort">
                                <option value="new">
                                    {{
                                        terms.length
                                            ? L(
                                                  'Best match',
                                                  'Najlepsze dopasowanie',
                                              )
                                            : L('Recommended', 'Polecane')
                                    }}
                                </option>
                                <option value="popular">
                                    {{
                                        L(
                                            'Most downloaded',
                                            'Najczęściej pobierane',
                                        )
                                    }}
                                </option>
                                <option value="low">
                                    {{
                                        L('Price: low to high', 'Cena: rosnąco')
                                    }}
                                </option>
                                <option value="high">
                                    {{
                                        L(
                                            'Price: high to low',
                                            'Cena: malejąco',
                                        )
                                    }}
                                </option>
                            </select>
                        </label>
                    </div>
                </div>

                <!-- Lesson packages -->
                <div v-if="pkgResults.length" class="block">
                    <header class="block-head">
                        <span class="block-ico pink"
                            ><PhGraduationCap weight="duotone"
                        /></span>
                        <div>
                            <h2>{{ T(content.lessons.title) }}</h2>
                            <p>{{ T(content.lessons.description) }}</p>
                        </div>
                    </header>

                    <TransitionGroup name="shop" tag="div" class="plans">
                        <article
                            v-for="p in pkgResults"
                            :key="'p' + p.id"
                            class="plan"
                            :class="{ star: p.featured }"
                        >
                            <span v-if="p.featured" class="ribbon"
                                ><PhStar weight="fill" />
                                {{
                                    L('Most popular', 'Najpopularniejszy')
                                }}</span
                            >
                            <div class="plan-kind">
                                <span class="plan-ico"
                                    ><component :is="categoryIcon(p.category)"
                                /></span>
                                <span
                                    >{{ nice(p.category)
                                    }}<template v-if="p.level">
                                        · {{ p.level }}</template
                                    ></span
                                >
                            </div>
                            <h3 v-html="mark(pkgName(p))"></h3>
                            <p class="plan-desc" v-html="mark(pkgDesc(p))"></p>
                            <div class="plan-price">
                                <b>{{ money(p.price, p.currency) }}</b>
                                <small v-if="p.unit">{{ p.unit }}</small>
                            </div>
                            <ul v-if="pkgFeatures(p).length" class="plan-list">
                                <li
                                    v-for="(f, i) in pkgFeatures(p).slice(0, 4)"
                                    :key="i"
                                >
                                    <PhCheckCircle weight="fill" />
                                    <span>{{ f }}</span>
                                </li>
                            </ul>
                            <div class="plan-foot">
                                <button
                                    type="button"
                                    class="btn go block"
                                    :class="{ added: addedPkg === p.id }"
                                    @click="addPackage(p)"
                                >
                                    <template v-if="addedPkg === p.id"
                                        ><PhCheckCircle weight="fill" />
                                        {{
                                            L(
                                                'Added to cart',
                                                'Dodano do koszyka',
                                            )
                                        }}</template
                                    >
                                    <template v-else
                                        ><PhShoppingBagOpen weight="bold" />
                                        {{
                                            L('Add to cart', 'Do koszyka')
                                        }}</template
                                    >
                                </button>
                                <Link :href="`/package/${p.slug}`" class="more"
                                    >{{
                                        L(
                                            'See full details',
                                            'Zobacz szczegóły',
                                        )
                                    }}
                                    <PhArrowRight weight="bold"
                                /></Link>
                            </div>
                        </article>
                    </TransitionGroup>
                </div>

                <!-- Gentle nudge for anyone who is not sure -->
                <aside
                    v-if="pkgResults.length && tab !== 'lessons'"
                    class="nudge"
                >
                    <span class="nudge-b" aria-hidden="true"></span>
                    <div>
                        <strong>{{ T(content.nudge.title) }}</strong>
                        <p>{{ T(content.nudge.text) }}</p>
                    </div>
                    <Link href="/booking" class="nudge-btn"
                        >{{ T(content.nudge.button) }}
                        <PhArrowRight weight="bold"
                    /></Link>
                </aside>

                <!-- PDFs -->
                <div v-if="results.length" class="block">
                    <header class="block-head">
                        <span class="block-ico yellow"
                            ><PhFilePdf weight="duotone"
                        /></span>
                        <div>
                            <h2>{{ T(content.pdfs.title) }}</h2>
                            <p>{{ T(content.pdfs.description) }}</p>
                        </div>
                    </header>

                    <TransitionGroup name="shop" tag="div" class="grid">
                        <article
                            v-for="m in results"
                            :key="m.id"
                            class="card"
                            :class="{ owned: isOwned(m) }"
                        >
                            <button
                                type="button"
                                class="cover"
                                :class="coverClass(m)"
                                :aria-label="`${L('Peek inside', 'Zajrzyj')}: ${titleOf(m)}`"
                                @click="quick = m"
                            >
                                <template v-if="showImage(m)">
                                    <img
                                        class="cover-blur"
                                        :src="m.preview_image!"
                                        alt=""
                                        aria-hidden="true"
                                        loading="lazy"
                                    />
                                    <img
                                        class="cover-img"
                                        :src="m.preview_image!"
                                        :alt="titleOf(m)"
                                        loading="lazy"
                                        @error="failedImg.add(m.id)"
                                    />
                                </template>
                                <span
                                    v-else
                                    class="cover-art"
                                    aria-hidden="true"
                                >
                                    <PhFilePdf weight="duotone" />
                                    <b>{{ titleOf(m).slice(0, 26) }}</b>
                                </span>
                                <span class="type-tag">{{ m.type }}</span>
                                <span v-if="isOwned(m)" class="sticker own"
                                    ><PhCheckCircle weight="fill" />
                                    {{ L('Yours', 'Twoje') }}</span
                                >
                                <span
                                    v-else-if="m.is_free"
                                    class="sticker free"
                                    >{{ L('FREE', 'GRATIS') }}</span
                                >
                                <span v-else class="sticker price"
                                    >£{{ m.price.toFixed(2) }}</span
                                >
                                <span class="peek"
                                    >{{ L('Peek inside', 'Zajrzyj do środka') }}
                                    <PhArrowRight weight="bold"
                                /></span>
                            </button>

                            <div class="body">
                                <div class="meta">
                                    <span v-if="m.category">{{
                                        nice(m.category)
                                    }}</span>
                                    <span v-if="m.level" class="lv">{{
                                        m.level
                                    }}</span>
                                </div>
                                <h3 v-html="mark(titleOf(m))"></h3>
                                <p v-html="mark(descOf(m))"></p>

                                <div class="foot">
                                    <a
                                        v-if="isOwned(m) || m.is_free"
                                        class="btn go free-btn"
                                        :href="`/shop/download/${m.slug}`"
                                    >
                                        <PhDownloadSimple weight="bold" />
                                        {{
                                            isOwned(m)
                                                ? L('Download', 'Pobierz')
                                                : L(
                                                      'Free download',
                                                      'Pobierz za darmo',
                                                  )
                                        }}
                                    </a>
                                    <button
                                        v-else
                                        type="button"
                                        class="btn go"
                                        :class="{ added: addedId === m.id }"
                                        @click="add(m)"
                                    >
                                        <template v-if="addedId === m.id"
                                            ><PhCheckCircle weight="fill" />
                                            {{
                                                L('Added!', 'Dodano!')
                                            }}</template
                                        >
                                        <template v-else
                                            ><PhShoppingBagOpen weight="bold" />
                                            {{
                                                L('Add to cart', 'Do koszyka')
                                            }}</template
                                        >
                                    </button>
                                    <button
                                        type="button"
                                        class="btn ghost"
                                        @click="quick = m"
                                    >
                                        {{ L('Details', 'Szczegóły') }}
                                    </button>
                                </div>
                            </div>
                        </article>
                    </TransitionGroup>
                </div>

                <!-- Nothing matched -->
                <div
                    v-if="!total && (items.length || packages.length)"
                    class="empty"
                >
                    <span class="empty-bubble" aria-hidden="true"
                        ><PhMagnifyingGlass weight="duotone"
                    /></span>
                    <h3>
                        <template v-if="terms.length"
                            >{{ L('We could not find', 'Nie znaleźliśmy') }} “{{
                                query.trim()
                            }}”</template
                        >
                        <template v-else>{{
                            L(
                                'Nothing matches these filters',
                                'Nic nie pasuje do tych filtrów',
                            )
                        }}</template>
                    </h3>
                    <p>
                        {{
                            L(
                                'Try another word, or browse a topic below. New lessons and PDFs are added all the time.',
                                'Spróbuj innego słowa lub wybierz temat poniżej. Nowe lekcje i PDF dodajemy cały czas.',
                            )
                        }}
                    </p>
                    <div class="empty-chips">
                        <button
                            v-for="c in categories.slice(0, 6)"
                            :key="c"
                            type="button"
                            class="chip"
                            @click="
                                clearAll();
                                category = c;
                            "
                        >
                            {{ nice(c) }}
                        </button>
                    </div>
                    <div class="empty-actions">
                        <button type="button" class="btn go" @click="clearAll">
                            {{ L('Show everything', 'Pokaż wszystko') }}
                        </button>
                        <Link href="/contact" class="btn ghost">{{
                            L('Ask us for something', 'Napisz do nas')
                        }}</Link>
                    </div>
                </div>

                <!-- The shop is still empty -->
                <div v-else-if="!total" class="empty">
                    <span class="empty-bubble" aria-hidden="true"
                        ><PhGift weight="duotone"
                    /></span>
                    <h3>
                        {{
                            L(
                                'Fresh things are on their way',
                                'Nowości już wkrótce',
                            )
                        }}
                    </h3>
                    <p>
                        {{
                            L(
                                'Our coaches are preparing new lessons and guides. Book a free lesson while you wait.',
                                'Nasze trenerki przygotowują nowe lekcje i poradniki. Umów darmową lekcję w międzyczasie.',
                            )
                        }}
                    </p>
                    <div class="empty-actions">
                        <Link href="/booking" class="btn go">{{
                            L('Book a free lesson', 'Umów darmową lekcję')
                        }}</Link>
                    </div>
                </div>
            </section>

            <!-- Questions people ask before they buy -->
            <section
                v-if="content.faq.length"
                class="faq"
                :aria-label="L('Questions', 'Pytania')"
            >
                <div class="faq-inner">
                    <h2>{{ T(content.faq_title) }}</h2>
                    <div
                        v-for="(f, i) in content.faq"
                        :key="i"
                        class="faq-item"
                        :class="{ open: openFaq === i }"
                    >
                        <button
                            type="button"
                            class="faq-q"
                            :aria-expanded="openFaq === i"
                            @click="openFaq = openFaq === i ? null : i"
                        >
                            <span>{{ T(f.q) }}</span>
                            <PhCaretDown weight="bold" />
                        </button>
                        <div class="faq-a">
                            <p>{{ T(f.a) }}</p>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Closing call to action -->
            <section class="cta">
                <span class="cta-b b1" aria-hidden="true"></span>
                <span class="cta-b b2" aria-hidden="true"></span>
                <div class="cta-inner">
                    <h2>{{ T(content.cta.title) }}</h2>
                    <p>{{ T(content.cta.text) }}</p>
                    <div class="cta-actions">
                        <Link href="/booking" class="cta-btn"
                            >{{ T(content.cta.button) }}
                            <PhArrowRight weight="bold"
                        /></Link>
                        <Link href="/contact" class="cta-link">{{
                            L('Or send us a message', 'Lub napisz do nas')
                        }}</Link>
                    </div>
                </div>
            </section>
        </main>

        <CartDrawer />
        <WhatsAppBubble />
        <SiteFooter />
    </div>

    <!-- Quick view -->
    <Teleport v-if="mounted" to="body">
        <transition name="qv">
            <div
                v-if="quick"
                class="qv"
                role="dialog"
                aria-modal="true"
                :aria-label="titleOf(quick)"
                @click.self="quick = null"
            >
                <div class="qv-card">
                    <button
                        type="button"
                        class="qv-x"
                        :aria-label="L('Close', 'Zamknij')"
                        @click="quick = null"
                    >
                        <PhX weight="bold" />
                    </button>
                    <div class="qv-cover" :class="coverClass(quick)">
                        <template v-if="showImage(quick)">
                            <img
                                class="cover-blur"
                                :src="quick.preview_image!"
                                alt=""
                                aria-hidden="true"
                            />
                            <img
                                class="cover-img"
                                :src="quick.preview_image!"
                                :alt="titleOf(quick)"
                            />
                        </template>
                        <span v-else class="cover-art" aria-hidden="true"
                            ><PhFilePdf weight="duotone" /><b>{{
                                titleOf(quick).slice(0, 30)
                            }}</b></span
                        >
                        <span v-if="quick.is_free" class="sticker free">{{
                            L('FREE', 'GRATIS')
                        }}</span>
                        <span v-else class="sticker price"
                            >£{{ quick.price.toFixed(2) }}</span
                        >
                    </div>
                    <div class="qv-info">
                        <div class="meta">
                            <span v-if="quick.category">{{
                                nice(quick.category)
                            }}</span>
                            <span v-if="quick.level" class="lv">{{
                                quick.level
                            }}</span>
                            <span>{{ quick.type }}</span>
                        </div>
                        <h3>{{ titleOf(quick) }}</h3>
                        <p v-if="descOf(quick)" class="qv-desc">
                            {{ descOf(quick) }}
                        </p>

                        <div v-if="quick.free_preview_text" class="qv-box">
                            <strong
                                ><PhSparkle weight="fill" />
                                {{
                                    L('A little taste', 'Mały przedsmak')
                                }}</strong
                            >
                            <p>{{ quick.free_preview_text }}</p>
                        </div>
                        <div
                            v-if="
                                quick.locked_content_summary &&
                                !quick.is_free &&
                                !isOwned(quick)
                            "
                            class="qv-box lock"
                        >
                            <strong
                                ><PhLockSimple weight="fill" />
                                {{
                                    L(
                                        'Unlocked after purchase',
                                        'Po zakupie otrzymasz',
                                    )
                                }}</strong
                            >
                            <p>{{ quick.locked_content_summary }}</p>
                        </div>
                        <p v-if="quick.downloads_count > 0" class="qv-dl">
                            <PhDownloadSimple weight="bold" />
                            {{ quick.downloads_count }}
                            {{ L('downloads', 'pobrań') }}
                        </p>

                        <div class="qv-actions">
                            <a
                                v-if="isOwned(quick) || quick.is_free"
                                class="btn go big free-btn"
                                :href="`/shop/download/${quick.slug}`"
                            >
                                <PhDownloadSimple weight="bold" />
                                {{
                                    isOwned(quick)
                                        ? L(
                                              'Download my PDF',
                                              'Pobierz mój PDF',
                                          )
                                        : L(
                                              'Download free PDF',
                                              'Pobierz darmowy PDF',
                                          )
                                }}
                            </a>
                            <button
                                v-else
                                type="button"
                                class="btn go big"
                                @click="add(quick)"
                            >
                                <PhShoppingBagOpen weight="bold" />
                                {{ L('Add to cart', 'Do koszyka') }} · £{{
                                    quick.price.toFixed(2)
                                }}
                            </button>
                            <Link
                                :href="`/material/${quick.slug}`"
                                class="btn ghost big"
                                >{{
                                    L('Full details', 'Pełne szczegóły')
                                }}</Link
                            >
                        </div>
                    </div>
                </div>
            </div>
        </transition>
    </Teleport>
</template>

<style scoped>
/* The shop is a clean white page */
html.em-site .english-coach-page {
    background: #fff;
}

/* One calm design language: white surfaces, hairline borders, soft shadows,
   and brand pink / yellow used only where the eye should go. */
.finder,
.trust,
.results,
.faq,
.cta,
.qv {
    --line: #ebe7ee;
    --ink: #17151b;
    --muted: #6b6573;
    --pink: #e0067a;
    --soft:
        0 1px 2px rgba(23, 21, 27, 0.04),
        0 16px 32px -20px rgba(23, 21, 27, 0.28);
    --lift:
        0 2px 4px rgba(23, 21, 27, 0.05),
        0 26px 48px -22px rgba(120, 0, 70, 0.38);
}

/* ---------- Search + filters ---------- */
.finder {
    position: relative;
    z-index: 5;
    padding: 44px 16px 0;
}
.finder-inner {
    max-width: 1100px;
    margin: 0 auto;
    padding: 14px;
    border-radius: 22px;
    background: #fff;
    border: 1px solid var(--line);
    box-shadow:
        0 1px 2px rgba(23, 21, 27, 0.04),
        0 18px 40px -24px rgba(23, 21, 27, 0.3);
}
.search {
    display: flex;
    align-items: center;
    gap: 12px;
    height: 60px;
    padding: 0 14px 0 20px;
    border-radius: 16px;
    background: #f8f4f7;
    border: 2px solid transparent;
    transition:
        background 0.2s,
        border-color 0.2s,
        box-shadow 0.2s;
}
.search:hover {
    background: #f3edf1;
}
.search:focus-within,
.search.on {
    background: #fff;
    border-color: var(--pink);
    box-shadow: 0 0 0 5px rgba(224, 6, 122, 0.1);
}
.s-ico {
    flex: none;
    font-size: 22px;
    color: var(--pink);
}
.search input {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: 0;
    outline: 0;
    background: transparent;
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    color: var(--ink);
}
.search input::placeholder {
    color: #9a92a3;
    font-weight: 500;
}
.search input::-webkit-search-cancel-button {
    display: none;
}
.s-clear {
    display: grid;
    place-items: center;
    flex: none;
    width: 30px;
    height: 30px;
    border: 0;
    border-radius: 50%;
    cursor: pointer;
    background: #ece4ea;
    color: #5a5463;
    transition:
        background 0.15s,
        color 0.15s;
}
.s-clear:hover {
    background: var(--pink);
    color: #fff;
}
.s-key {
    flex: none;
    padding: 3px 10px;
    border-radius: 8px;
    border: 1px solid #e0d6dc;
    background: #fff;
    color: #8c8594;
    font: inherit;
    font-weight: 700;
    font-size: 13px;
}

.types {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 12px 0 0;
    padding: 4px;
    width: fit-content;
    max-width: 100%;
    border-radius: 999px;
    background: #f4eef2;
}
.types button {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 9px 18px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: #4a4553;
    cursor: pointer;
    font: inherit;
    font-size: 14px;
    font-weight: 700;
    transition:
        background 0.15s,
        color 0.15s,
        box-shadow 0.15s;
}
.types button:hover {
    color: var(--pink);
}
.types button.on {
    background: #fff;
    color: var(--ink);
    box-shadow: 0 2px 8px -2px rgba(23, 21, 27, 0.25);
}
.types em {
    font-style: normal;
    min-width: 22px;
    padding: 1px 7px;
    border-radius: 999px;
    background: #e7dde4;
    color: #4a4553;
    font-size: 12px;
    font-weight: 800;
    text-align: center;
}
.types button.on em {
    background: var(--pink);
    color: #fff;
}
.filters {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-top: 12px;
    padding: 0 2px;
}
.chips {
    display: flex;
    flex: 1;
    min-width: 0;
    gap: 8px;
    overflow-x: auto;
    padding: 2px 0 4px;
    scrollbar-width: none;
}
.chips::-webkit-scrollbar {
    display: none;
}
.chip {
    flex: none;
    padding: 8px 16px;
    border-radius: 999px;
    cursor: pointer;
    border: 1.5px solid transparent;
    background: #f4eef2;
    color: #3b3644;
    font: inherit;
    font-size: 13.5px;
    font-weight: 700;
    transition:
        background 0.15s,
        color 0.15s;
}
.chip:hover {
    background: #ffe3f1;
    color: var(--pink);
}
.chip.on {
    background: var(--pink);
    color: #fff;
}
.level-pick {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 700;
    color: var(--muted);
}
.level-pick select {
    padding: 9px 34px 9px 14px;
    border-radius: 999px;
    border: 1.5px solid var(--line);
    background: #fff;
    color: var(--ink);
    cursor: pointer;
    font: inherit;
    font-size: 13.5px;
    font-weight: 700;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b6573' stroke-width='3'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 13px center;
}
.level-pick select:focus {
    outline: 0;
    border-color: var(--pink);
}

/* ---------- Promises: one tidy strip. Icon, heading and text sit close together
   (they belong together); the space between the groups is clearly larger. ---------- */
.trust {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
    gap: 1px;
    overflow: hidden;
    max-width: 1100px;
    margin: 24px auto 0;
    padding: 0;
    list-style: none;
    border: 1px solid var(--line);
    border-radius: 20px;
    background: var(--line);
    box-shadow:
        0 1px 2px rgba(23, 21, 27, 0.04),
        0 14px 30px -22px rgba(23, 21, 27, 0.25);
}
.trust li {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 22px 18px;
    background: #fff;
}
.trust svg {
    flex: none;
    box-sizing: content-box;
    width: 26px;
    height: 26px;
    padding: 11px;
    border-radius: 50%;
    background: #fff0f8;
    color: var(--pink);
}
.trust span {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
}
.trust b {
    font-size: 14.5px;
    line-height: 1.25;
    font-weight: 800;
    color: var(--ink);
}
.trust small {
    font-size: 13px;
    line-height: 1.35;
    font-weight: 500;
    color: var(--muted);
}

/* ---------- Results ---------- */
.results {
    max-width: 1180px;
    margin: 0 auto;
    padding: 34px 16px 20px;
}
.results-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 30px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--line);
}
.results-bar p {
    margin: 0;
    font-size: 15.5px;
    font-weight: 600;
    color: var(--muted);
}
.results-bar strong {
    color: var(--ink);
    font-size: 18px;
    font-weight: 800;
}
.q {
    color: var(--pink);
}
.results-tools {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
}
.reset {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border-radius: 999px;
    cursor: pointer;
    border: 1.5px solid var(--line);
    background: #fff;
    font: inherit;
    font-weight: 700;
    font-size: 13px;
    color: var(--ink);
}
.reset:hover {
    border-color: var(--pink);
    color: var(--pink);
}
.sort {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-weight: 700;
    font-size: 13px;
    color: var(--muted);
}
.sort select {
    padding: 9px 34px 9px 14px;
    border-radius: 999px;
    border: 1.5px solid var(--line);
    background: #fff;
    color: var(--ink);
    cursor: pointer;
    font: inherit;
    font-weight: 700;
    font-size: 13.5px;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b6573' stroke-width='3'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 13px center;
}
.sort select:focus {
    outline: 0;
    border-color: var(--pink);
}

.block {
    margin-bottom: 54px;
}
.block-head {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 26px;
}
.block-ico {
    display: grid;
    place-items: center;
    flex: none;
    width: 52px;
    height: 52px;
    border-radius: 16px;
    font-size: 28px;
}
.block-ico.pink {
    background: #ffe9f4;
    color: var(--pink);
}
.block-ico.yellow {
    background: #fff4c2;
    color: #8a6700;
}
.block-head h2 {
    margin: 0 0 3px;
    font-size: clamp(24px, 2.8vw, 31px);
    line-height: 1.1;
    font-weight: 800;
    letter-spacing: -0.01em;
}
.block-head p {
    margin: 0;
    max-width: 640px;
    font-size: 15px;
    line-height: 1.5;
    color: var(--muted);
}

/* ---------- Lesson plans ---------- */
.plans {
    position: relative;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 24px;
    align-items: stretch;
}
.plan {
    position: relative;
    display: flex;
    flex-direction: column;
    padding: 26px 24px 24px;
    border-radius: 22px;
    background: #fff;
    border: 1px solid var(--line);
    box-shadow:
        0 1px 2px rgba(23, 21, 27, 0.04),
        0 12px 28px -18px rgba(23, 21, 27, 0.2);
    transition:
        transform 0.22s ease,
        box-shadow 0.22s ease,
        border-color 0.22s ease;
}
.plan:hover {
    transform: translateY(-5px);
    box-shadow: var(--lift);
    border-color: #f4b5d6;
}
.plan.star:hover {
    border-color: var(--pink);
}
.plan.star {
    border: 2px solid var(--pink);
    background: #fff;
    box-shadow:
        0 0 0 6px rgba(224, 6, 122, 0.07),
        0 24px 44px -24px rgba(224, 6, 122, 0.45);
}
.ribbon {
    position: absolute;
    left: 24px;
    top: -14px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px;
    border-radius: 999px;
    background: var(--pink);
    color: #fff;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    box-shadow: 0 8px 18px -8px rgba(224, 6, 122, 0.7);
}
.plan-kind {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: #8a8393;
}
.plan-ico {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #fff0f8;
    color: var(--pink);
}
.plan-ico :deep(svg) {
    width: 20px;
    height: 20px;
}
.plan h3 {
    margin: 16px 0 6px;
    font-size: 25px;
    line-height: 1.15;
    font-weight: 800;
    letter-spacing: -0.01em;
}
.plan-desc {
    margin: 0;
    min-height: 44px;
    font-size: 14.5px;
    line-height: 1.55;
    color: var(--muted);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
.plan-price {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 8px;
    margin: 18px 0 0;
    padding: 14px 18px;
    border-radius: 16px;
    background: #f8f5fa;
}
.plan.star .plan-price {
    background: #fff0f8;
}
.plan-price b {
    font-size: 40px;
    line-height: 1;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: var(--ink);
}
.plan.star .plan-price b {
    color: var(--pink);
}
.plan-price small {
    font-size: 14px;
    font-weight: 600;
    color: var(--muted);
}
.plan-list {
    display: flex;
    flex-direction: column;
    gap: 11px;
    margin: 20px 0 0;
    padding: 0;
    list-style: none;
}
.plan-list li {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-size: 14.5px;
    font-weight: 600;
    line-height: 1.4;
}
.plan-list svg {
    flex: none;
    margin-top: 1px;
    font-size: 19px;
    color: #0b8a4b;
}
.plan-foot {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
    margin-top: auto;
    padding-top: 24px;
}
.more {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 14px;
    font-weight: 700;
    color: var(--muted);
    text-decoration: none;
    transition: color 0.15s;
}
.more:hover {
    color: var(--pink);
}
.more svg {
    transition: transform 0.15s;
}
.more:hover svg {
    transform: translateX(3px);
}

/* ---------- Buttons ---------- */
.btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    cursor: pointer;
    padding: 12px 18px;
    border-radius: 14px;
    text-decoration: none;
    font: inherit;
    font-weight: 800;
    font-size: 14.5px;
    line-height: 1;
    transition:
        transform 0.15s,
        box-shadow 0.15s,
        background 0.15s;
}
.btn.go {
    flex: 1;
    border: 0;
    background: var(--pink);
    color: #fff;
    box-shadow: 0 10px 20px -10px rgba(224, 6, 122, 0.7);
}
.btn.go.block {
    flex: none;
    margin: 0;
    width: 100%;
    padding: 15px 18px;
    font-size: 15.5px;
}
.btn.go:hover {
    transform: translateY(-2px);
    box-shadow: 0 14px 24px -10px rgba(224, 6, 122, 0.8);
}
.btn.go:active {
    transform: translateY(1px);
}
.btn.go.free-btn {
    background: #ffd21f;
    color: var(--ink);
    box-shadow: 0 10px 20px -10px rgba(190, 150, 0, 0.8);
}
.btn.go.added {
    background: #0b8a4b;
    box-shadow: 0 10px 20px -10px rgba(11, 138, 75, 0.7);
}
.btn.ghost {
    border: 1.5px solid var(--line);
    background: #fff;
    color: var(--ink);
}
.btn.ghost:hover {
    border-color: var(--ink);
}
.btn.big {
    padding: 15px 22px;
    font-size: 16px;
}

/* ---------- "Not sure?" ---------- */
.nudge {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    display: flex;
    align-items: center;
    gap: 20px;
    flex-wrap: wrap;
    margin: 0 0 54px;
    padding: 26px 30px;
    border-radius: 24px;
    background: linear-gradient(110deg, #fff0f8 0%, #fff7d6 100%);
    border: 1.5px solid #f6d6e6;
}
.nudge > div {
    flex: 1 1 280px;
}
.nudge strong {
    display: block;
    font-size: 21px;
    line-height: 1.2;
    font-weight: 800;
}
.nudge p {
    margin: 4px 0 0;
    font-size: 15px;
    font-weight: 500;
    color: #4a4553;
}
.nudge-b {
    position: absolute;
    z-index: -1;
    right: 22%;
    top: -46px;
    width: 140px;
    height: 140px;
    border-radius: 50%;
    opacity: 0.7;
    background:
        radial-gradient(
            circle at 30% 26%,
            rgba(255, 255, 255, 0.95) 0 6%,
            transparent 14%
        ),
        radial-gradient(
            circle at 50% 50%,
            transparent 55%,
            rgba(224, 6, 122, 0.12) 80%,
            transparent 92%
        );
    animation: shop-float 7s ease-in-out infinite;
}
.nudge-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 14px 24px;
    border-radius: 14px;
    background: var(--ink);
    color: #fff;
    text-decoration: none;
    font-weight: 800;
    font-size: 15px;
    transition: transform 0.15s;
}
.nudge-btn:hover {
    transform: translateY(-2px);
}

/* ---------- PDF cards ---------- */
.grid {
    position: relative;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 24px;
}
.card {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: 22px;
    background: #fff;
    border: 1px solid var(--line);
    box-shadow:
        0 1px 2px rgba(23, 21, 27, 0.04),
        0 12px 28px -18px rgba(23, 21, 27, 0.2);
    transition:
        transform 0.22s ease,
        box-shadow 0.22s ease,
        border-color 0.22s ease;
}
.card:hover {
    transform: translateY(-5px);
    box-shadow: var(--lift);
    border-color: #f4b5d6;
}
.card.owned {
    border-color: #0b8a4b;
}
.cover {
    position: relative;
    display: block;
    width: 100%;
    padding: 0;
    cursor: pointer;
    overflow: hidden;
    aspect-ratio: 16 / 11;
    border: 0;
    border-bottom: 1px solid var(--line);
}
.cover-blur {
    position: absolute;
    inset: -14%;
    width: 128%;
    height: 128%;
    object-fit: cover;
    filter: blur(20px) saturate(1.15);
    opacity: 0.95;
}
.cover-img {
    position: relative;
    z-index: 1;
    width: 100%;
    height: 100%;
    padding: 8px;
    object-fit: contain;
    transition: transform 0.5s ease;
}
.card:hover .cover-img {
    transform: scale(1.04);
}
.c1 {
    background: linear-gradient(140deg, #e0067a, #ff7ab8);
}
.c2 {
    background: linear-gradient(140deg, #ffd21f, #ff9f43);
}
.c3 {
    background: linear-gradient(140deg, #7b3fe4, #e0067a);
}
.c4 {
    background: linear-gradient(140deg, #0fb5ae, #ffd21f);
}
.cover-art {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 20px;
    text-align: center;
    color: #fff;
    background-image:
        radial-gradient(
            circle at 24% 22%,
            rgba(255, 255, 255, 0.55) 0 5%,
            transparent 12%
        ),
        radial-gradient(rgba(255, 255, 255, 0.2) 2px, transparent 2.5px);
    background-size:
        auto,
        20px 20px;
}
.c2 .cover-art {
    color: var(--ink);
}
.cover-art svg {
    font-size: 56px;
}
.cover-art b {
    font-size: 16px;
    line-height: 1.2;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.03em;
}
.type-tag {
    position: absolute;
    left: 12px;
    bottom: 12px;
    padding: 4px 10px;
    border-radius: 8px;
    background: rgba(23, 21, 27, 0.85);
    color: #fff;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.08em;
}
.sticker {
    position: absolute;
    right: 12px;
    top: 12px;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    padding: 7px 14px;
    border-radius: 999px;
    font-weight: 800;
    font-size: 14px;
    box-shadow: 0 8px 18px -8px rgba(0, 0, 0, 0.45);
}
.sticker.free {
    background: #ffd21f;
    color: var(--ink);
    letter-spacing: 0.05em;
}
.sticker.price {
    background: #fff;
    color: var(--pink);
    font-size: 15px;
}
.sticker.own {
    background: #0b8a4b;
    color: #fff;
}
.peek {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 12px;
    background: rgba(23, 21, 27, 0.88);
    color: #ffd21f;
    font-weight: 700;
    font-size: 14px;
    transform: translateY(100%);
    transition: transform 0.25s ease;
}
.card:hover .peek,
.cover:focus-visible .peek {
    transform: translateY(0);
}
.body {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 8px;
    padding: 18px 20px 20px;
}
.meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}
.meta span {
    padding: 3px 10px;
    border-radius: 999px;
    background: #ffe9f4;
    color: var(--pink);
    font-size: 11px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.06em;
}
.meta .lv {
    background: #fff4c2;
    color: #7a5b00;
}
.body h3 {
    margin: 2px 0 0;
    font-size: 19px;
    line-height: 1.2;
    font-weight: 800;
}
.body p {
    margin: 0;
    font-size: 14px;
    line-height: 1.5;
    color: var(--muted);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
:deep(mark) {
    background: #ffe680;
    color: var(--ink);
    border-radius: 4px;
    padding: 0 2px;
}
.foot {
    display: flex;
    gap: 8px;
    margin-top: auto;
    padding-top: 14px;
}

/* TransitionGroup */
.shop-enter-active,
.shop-leave-active {
    transition:
        opacity 0.3s ease,
        transform 0.3s ease;
}
.shop-enter-from,
.shop-leave-to {
    opacity: 0;
    transform: translateY(14px) scale(0.97);
}
.shop-leave-active {
    position: absolute;
}
.shop-move {
    transition: transform 0.35s ease;
}

/* ---------- Empty ---------- */
.empty {
    max-width: 560px;
    margin: 20px auto 10px;
    padding: 34px 24px;
    text-align: center;
}
.empty-bubble {
    display: inline-grid;
    place-items: center;
    width: 110px;
    height: 110px;
    margin-bottom: 14px;
    border-radius: 50%;
    font-size: 48px;
    color: var(--pink);
    background:
        radial-gradient(
            circle at 30% 26%,
            rgba(255, 255, 255, 0.95) 0 6%,
            transparent 13%
        ),
        radial-gradient(
            circle at 50% 50%,
            rgba(255, 255, 255, 0.4) 55%,
            rgba(224, 6, 122, 0.18) 78%,
            rgba(255, 255, 255, 0.8) 92%
        );
    border: 2px solid rgba(224, 6, 122, 0.2);
    animation: shop-float 4s ease-in-out infinite;
}
@keyframes shop-float {
    50% {
        transform: translateY(-10px);
    }
}
.empty h3 {
    margin: 0 0 8px;
    font-size: 25px;
    font-weight: 800;
}
.empty p {
    margin: 0 0 16px;
    font-size: 16px;
    line-height: 1.5;
    color: var(--muted);
}
.empty-chips {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    margin-bottom: 18px;
}
.empty-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
}
.empty-actions .btn.go {
    flex: none;
}

/* ---------- Questions ---------- */
.faq {
    padding: 50px 16px 10px;
}
.faq-inner {
    max-width: 820px;
    margin: 0 auto;
}
.faq h2 {
    margin: 0 0 22px;
    text-align: center;
    font-size: clamp(26px, 3.4vw, 36px);
    line-height: 1.1;
    font-weight: 800;
    letter-spacing: -0.01em;
}
.faq-item {
    margin-bottom: 10px;
    border-radius: 18px;
    border: 1px solid var(--line);
    background: #fff;
    overflow: hidden;
    transition:
        box-shadow 0.2s ease,
        border-color 0.2s ease;
}
.faq-item.open {
    border-color: #f4b5d6;
    box-shadow: var(--soft);
}
.faq-q {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    width: 100%;
    padding: 18px 22px;
    cursor: pointer;
    border: 0;
    background: transparent;
    color: var(--ink);
    font: inherit;
    font-size: 16.5px;
    font-weight: 700;
    text-align: left;
}
.faq-q svg {
    flex: none;
    color: var(--pink);
    transition: transform 0.25s ease;
}
.faq-item.open .faq-q svg {
    transform: rotate(180deg);
}
.faq-a {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 0.3s ease;
}
.faq-item.open .faq-a {
    grid-template-rows: 1fr;
}
.faq-a p {
    overflow: hidden;
    margin: 0;
    padding: 0 22px;
    font-size: 15.5px;
    line-height: 1.65;
    color: #4a4553;
}
.faq-item.open .faq-a p {
    padding-bottom: 20px;
}

/* ---------- CTA ---------- */
.cta {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    margin: 50px 0 0;
    padding: 72px 18px;
    background: var(--pink);
    color: #fff;
    text-align: center;
}
.cta-b {
    position: absolute;
    z-index: -1;
    border-radius: 50%;
    pointer-events: none;
    background:
        radial-gradient(
            circle at 30% 26%,
            rgba(255, 255, 255, 0.9) 0 5%,
            transparent 11%
        ),
        radial-gradient(
            circle at 50% 50%,
            transparent 56%,
            rgba(255, 255, 255, 0.28) 70%,
            rgba(255, 210, 31, 0.5) 82%,
            rgba(255, 255, 255, 0.8) 91%,
            transparent 94%
        );
    animation: shop-float 9s ease-in-out infinite;
}
.cta-b.b1 {
    width: 320px;
    height: 320px;
    left: -90px;
    top: -90px;
}
.cta-b.b2 {
    width: 230px;
    height: 230px;
    right: -60px;
    bottom: -70px;
    animation-delay: -4s;
}
.cta-inner {
    max-width: 720px;
    margin: 0 auto;
}
.cta h2 {
    margin: 0 0 10px;
    font-size: clamp(28px, 4.2vw, 42px);
    line-height: 1.1;
    font-weight: 800;
    letter-spacing: -0.01em;
}
.cta p {
    margin: 0 0 26px;
    font-size: 18px;
    line-height: 1.5;
    font-weight: 500;
    opacity: 0.95;
}
.cta-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 18px;
}
.cta-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 16px 28px;
    border-radius: 14px;
    background: #ffd21f;
    color: var(--ink);
    text-decoration: none;
    font-weight: 800;
    font-size: 17px;
    box-shadow: 0 14px 26px -12px rgba(0, 0, 0, 0.5);
    transition: transform 0.15s;
}
.cta-btn:hover {
    transform: translateY(-2px);
}
.cta-link {
    color: #fff;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
}

/* ---------- Quick view ---------- */
.qv {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: grid;
    place-items: center;
    padding: 16px;
    overflow-y: auto;
    background: rgba(20, 17, 26, 0.7);
    backdrop-filter: blur(6px);
}
.qv-card {
    position: relative;
    display: grid;
    grid-template-columns: 0.9fr 1.1fr;
    width: 100%;
    max-width: 900px;
    overflow: hidden;
    border-radius: 26px;
    background: #fff;
    box-shadow: 0 40px 90px rgba(0, 0, 0, 0.5);
}
.qv-x {
    position: absolute;
    right: 12px;
    top: 12px;
    z-index: 5;
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border: 0;
    border-radius: 50%;
    background: #fff;
    color: var(--ink);
    font-size: 16px;
    cursor: pointer;
    box-shadow: 0 6px 16px -6px rgba(0, 0, 0, 0.4);
}
.qv-cover {
    position: relative;
    min-height: 280px;
    overflow: hidden;
}
.qv-cover .cover-blur {
    position: absolute;
    inset: -14%;
    width: 128%;
    height: 128%;
    object-fit: cover;
    filter: blur(22px) saturate(1.15);
}
.qv-cover .cover-img {
    position: absolute;
    inset: 0;
    z-index: 1;
    width: 100%;
    height: 100%;
    padding: 14px;
    object-fit: contain;
}
.qv-info {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 30px 28px;
}
.qv-info h3 {
    margin: 0;
    font-size: 27px;
    line-height: 1.15;
    font-weight: 800;
}
.qv-desc {
    margin: 0;
    font-size: 15.5px;
    line-height: 1.6;
    color: #4a4553;
}
.qv-box {
    padding: 12px 14px;
    border-radius: 14px;
    background: #fff7d6;
}
.qv-box.lock {
    background: #ffe9f4;
}
.qv-box strong {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 4px;
    font-size: 14px;
}
.qv-box p {
    margin: 0;
    font-size: 14px;
    line-height: 1.5;
    color: #3b3644;
}
.qv-dl {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    font-size: 13.5px;
    font-weight: 600;
    color: var(--muted);
}
.qv-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: auto;
    padding-top: 6px;
}
.qv-actions .btn.go {
    flex: 1 1 220px;
}
.qv-enter-active,
.qv-leave-active {
    transition: opacity 0.25s ease;
}
.qv-enter-from,
.qv-leave-to {
    opacity: 0;
}

/* ---------- Responsive ---------- */
@media (max-width: 720px) {
    .finder {
        padding-top: 30px;
    }
    .types {
        width: 100%;
        overflow-x: auto;
        flex-wrap: nowrap;
        scrollbar-width: none;
    }
    .types button {
        flex: none;
        padding: 9px 14px;
    }
    .finder-inner {
        padding: 10px;
        border-radius: 18px;
    }
    .search {
        height: 54px;
        padding-left: 16px;
    }
    .search input {
        font-size: 16px;
    }
    .s-key {
        display: none;
    }
    .filters {
        flex-direction: column;
        align-items: stretch;
        gap: 10px;
    }
    .chips {
        margin-right: -10px;
    }
    .level-pick {
        justify-content: space-between;
    }
    .trust {
        grid-template-columns: 1fr 1fr;
        margin-left: 16px;
        margin-right: 16px;
    }
    .trust li {
        flex-direction: column;
        align-items: flex-start;
        gap: 10px;
        padding: 18px 16px;
    }
    .results-bar {
        margin-bottom: 24px;
    }
    .block-head {
        align-items: flex-start;
    }
    .block-ico {
        width: 46px;
        height: 46px;
        font-size: 24px;
    }
    .plans,
    .grid {
        grid-template-columns: 1fr;
        gap: 28px;
    }
    .plan {
        padding: 26px 20px 22px;
    }
    .plan-price b {
        font-size: 40px;
    }
    .nudge {
        padding: 20px 18px;
    }
    .qv-card {
        grid-template-columns: 1fr;
    }
    .qv-cover {
        min-height: 0;
        aspect-ratio: 16 / 9;
    }
    .qv-info {
        padding: 20px 18px 22px;
    }
}
@media (prefers-reduced-motion: reduce) {
    .empty-bubble,
    .cta-b,
    .nudge-b {
        animation: none;
    }
    .plan,
    .card,
    .faq-a,
    .shop-enter-active,
    .shop-leave-active,
    .shop-move {
        transition: none;
    }
}
</style>
