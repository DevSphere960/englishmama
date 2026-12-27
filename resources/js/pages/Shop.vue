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

type Tab = 'all' | 'lessons' | 'free' | 'paid';

const props = defineProps<{
    items: Item[];
    packages: Pkg[];
    owned: number[];
    seo?: Record<string, any> | null;
    settings?: Record<string, any>;
    q?: string;
}>();

const { locale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);
const { addToCart } = useCart();

/* ---------- Search, filters, sorting ---------- */
const query = ref(props.q || '');
const tab = ref<Tab>('all');
const category = ref('');
const level = ref('');
const sort = ref<'new' | 'popular' | 'low' | 'high'>('new');
const symbol = (c?: string) => ({ GBP: '£', EUR: '€', PLN: 'zł', USD: '$' })[c || 'GBP'] || '£';
const money = (n: number, c?: string) => `${symbol(c)}${n % 1 ? n.toFixed(2) : n.toFixed(0)}`;
const searchBox = ref<HTMLInputElement | null>(null);

// Lower-case and drop accents, so "zwiazki" finds "związki" and "Cafe" finds "café".
const norm = (s: unknown) =>
    String(s ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/ł/g, 'l');

const titleOf = (m: Item) => (locale.value === 'pl' && m.title_pl ? m.title_pl : m.title);
const descOf = (m: Item) =>
    (locale.value === 'pl' && m.description_pl ? m.description_pl : m.description) || '';
const nice = (s?: string | null) =>
    (s || '').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const haystack = (m: Item) =>
    norm(
        [m.title, m.title_pl, m.description, m.description_pl, m.category, m.level, m.type, m.is_free ? 'free gratis' : 'premium']
            .filter(Boolean)
            .join(' '),
    );
const index = computed(() => new Map(props.items.map((m) => [m.id, haystack(m)])));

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

const showLessons = computed(() => tab.value === 'all' || tab.value === 'lessons');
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
const pkgName = (p: Pkg) => plain(locale.value === 'pl' && p.name_pl ? p.name_pl : p.name) as string;
const pkgDesc = (p: Pkg) =>
    plain((locale.value === 'pl' && p.description_pl ? p.description_pl : p.description) || '') as string;
const pkgFeatures = (p: Pkg) =>
    ((locale.value === 'pl' && p.features_pl?.length ? p.features_pl : p.features) || []).map((f) => plain(f) as string);
const pkgIndex = computed(
    () =>
        new Map(
            props.packages.map((p) => [
                p.id,
                norm([p.name, p.name_pl, p.description, p.description_pl, p.category, p.level, 'lesson lessons coaching package', ...(p.features || []), ...(p.features_pl || [])].filter(Boolean).join(' ')),
            ]),
        ),
);
const pkgResults = computed(() => {
    if (!showLessons.value) return [];

    const list = props.packages.filter((p) => {
        if (category.value && p.category !== category.value) return false;
        if (level.value && p.level !== level.value) return false;

        return terms.value.every((t) => (pkgIndex.value.get(p.id) || '').includes(t));
    });

    if (sort.value === 'low') return [...list].sort((a, b) => a.price - b.price);
    if (sort.value === 'high') return [...list].sort((a, b) => b.price - a.price);

    // Best sellers first, then the cheapest way in
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || a.price - b.price);
});
const total = computed(() => results.value.length + pkgResults.value.length);
const lessonCount = computed(() => props.packages.length);
const cheapestLesson = computed(() => (props.packages.length ? Math.min(...props.packages.map((p) => p.price)) : 0));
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
    () => [...new Set([...props.packages.map((p) => p.category), ...props.items.map((m) => m.category)].filter(Boolean))] as string[],
);
const levels = computed(
    () => [...new Set([...props.packages.map((p) => p.level), ...props.items.map((m) => m.level)].filter(Boolean))] as string[],
);

const filtersOn = computed(() => !!(terms.value.length || tab.value !== 'all' || category.value || level.value));

// Clicking the open path again goes back to everything
const pick = (t: Tab) => {
    tab.value = tab.value === t ? 'all' : t;
    document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
const clearAll = () => {
    query.value = '';
    tab.value = 'all';
    category.value = '';
    level.value = '';
    sort.value = 'new';
};

// Highlight the searched words inside a text (escaped first, so it is safe).
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const mark = (text: string) => {
    const safe = esc(text);
    if (!terms.value.length) return safe;
    const words = terms.value.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    // Match on the plain text; accents are kept because we only highlight exact typed letters.
    return safe.replace(new RegExp(`(${words.join('|')})`, 'gi'), '<mark>$1</mark>');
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
const coverClass = (m: Item) => covers[(m.id + (m.category?.length ?? 0)) % covers.length];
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
        else if (document.activeElement === searchBox.value) searchBox.value?.blur();
    } else if (e.key === '/' && !typing) {
        e.preventDefault();
        searchBox.value?.focus();
    }
};
const mounted = ref(false); // the quick view is created in the browser only
onMounted(() => {
    mounted.value = true;
    const wanted = new URLSearchParams(window.location.search).get('tab');
    if (wanted && ['lessons', 'free', 'paid'].includes(wanted)) tab.value = wanted as Tab;
    window.addEventListener('keydown', onKey);
});
onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKey);
    if (typeof document !== 'undefined') document.body.style.overflow = '';
});
watch(quick, (v) => {
    if (typeof document !== 'undefined') document.body.style.overflow = v ? 'hidden' : '';
});

const goFree = () => pick('free');
const goLessons = () => pick('lessons');

/* ---------- Questions people ask before buying ---------- */
const faqs = [
    {
        q: L('How do online lessons work?', 'Jak wyglądają lekcje online?'),
        a: L(
            'We meet on Zoom or Google Meet. Lessons are friendly and 100% interactive: we talk, listen and polish your pronunciation. After each lesson you get PDF notes.',
            'Spotykamy się przez Zoom lub Google Meet. Lekcje są przyjazne i w 100% interaktywne: rozmawiamy, słuchamy i szlifujemy wymowę. Po każdej lekcji dostajesz notatki w PDF.',
        ),
    },
    {
        q: L('What if I need to move a lesson?', 'Co jeśli muszę przełożyć lekcję?'),
        a: L(
            'No problem. Message us on WhatsApp 24 hours before and we will find a new time that suits you.',
            'Bez problemu. Napisz do nas na WhatsApp 24 godziny wcześniej, a znajdziemy nowy, dogodny termin.',
        ),
    },
    {
        q: L('How do I pay, and is it safe?', 'Jak zapłacić i czy to bezpieczne?'),
        a: L(
            'Checkout is handled by PayPal, so we never see your card details. You will need a free student account, which takes less than a minute.',
            'Płatność obsługuje PayPal, więc nie widzimy danych Twojej karty. Potrzebujesz darmowego konta ucznia, co zajmuje mniej niż minutę.',
        ),
    },
    {
        q: L('When do I get my PDF?', 'Kiedy dostanę swój PDF?'),
        a: L(
            'Free PDFs download straight away. Premium PDFs unlock in your student account as soon as your payment is complete.',
            'Darmowe PDF-y pobierzesz od razu. Płatne PDF-y odblokują się na Twoim koncie ucznia zaraz po opłaceniu zamówienia.',
        ),
    },
];
const openFaq = ref<number | null>(0);
</script>

<template>
    <SeoHead
        :seo="seo"
        default-title="PDF Shop | Free & Premium English Worksheets | English Mama"
    />

    <div class="english-coach-page">
        <SiteHeader />

        <main>
            <PageHero
                big-bubbles
                :crumb="L('Shop', 'Sklep')"
                :eyebrow="L('Worksheets · Guides · Workbooks', 'Karty pracy · Poradniki · Zeszyty ćwiczeń')"
                :title="L('Study smarter with', 'Ucz się mądrzej z')"
                :highlight="L('our PDF shop', 'naszym sklepem PDF')"
                :description="
                    L(
                        'Free downloads to get you started and premium guides when you want to go deeper. Made by your English Mama coaches, ready to print or study on your tablet.',
                        'Darmowe materiały na start i płatne poradniki, gdy chcesz pójść głębiej. Przygotowane przez Wasze trenerki English Mama, gotowe do wydruku lub nauki na tablecie.',
                    )
                "
            >
                <button type="button" class="button button-primary" @click="goFree">
                    <PhGift weight="fill" /> {{ L('Grab a free PDF', 'Weź darmowy PDF') }}
                </button>
                <Link href="/booking" class="button button-outline">
                    {{ L('Try a free lesson', 'Darmowa lekcja próbna') }}
                </Link>
            </PageHero>

            <!-- Finder: search + filters -->
            <section id="finder" class="finder" :aria-label="L('Find a PDF', 'Znajdź PDF')">
                <div class="finder-inner">
                    <div class="stats" aria-hidden="true">
                        <span><strong>{{ freeCount }}</strong> {{ L('free', 'darmowe') }}</span>
                        <i></i>
                        <span><strong>{{ paidCount }}</strong> {{ L('premium', 'premium') }}</span>
                        <template v-if="totalDownloads > 0">
                            <i></i>
                            <span><strong>{{ totalDownloads }}</strong> {{ L('downloads', 'pobrań') }}</span>
                        </template>
                    </div>

                    <label class="search" :class="{ on: query }">
                        <PhMagnifyingGlass weight="bold" class="s-ico" />
                        <input
                            ref="searchBox"
                            v-model="query"
                            type="search"
                            inputmode="search"
                            autocomplete="off"
                            :placeholder="L('Search PDFs: speaking, grammar, interview…', 'Szukaj PDF: mówienie, gramatyka, rozmowa…')"
                            :aria-label="L('Search the shop', 'Szukaj w sklepie')"
                        />
                        <button v-if="query" type="button" class="s-clear" :aria-label="L('Clear search', 'Wyczyść')" @click="query = ''">
                            <PhX weight="bold" />
                        </button>
                        <kbd v-else class="s-key">/</kbd>
                    </label>

                    <div class="tabs" role="tablist">
                        <button type="button" role="tab" class="tab" :class="{ on: tab === 'all' }" :aria-selected="tab === 'all'" @click="tab = 'all'">
                            <PhSparkle weight="fill" /> {{ L('Everything', 'Wszystko') }}
                            <em>{{ items.length }}</em>
                        </button>
                        <button type="button" role="tab" class="tab free" :class="{ on: tab === 'free' }" :aria-selected="tab === 'free'" @click="tab = 'free'">
                            <PhGift weight="fill" /> {{ L('Free downloads', 'Za darmo') }}
                            <em>{{ freeCount }}</em>
                        </button>
                        <button type="button" role="tab" class="tab paid" :class="{ on: tab === 'paid' }" :aria-selected="tab === 'paid'" @click="tab = 'paid'">
                            <PhFilePdf weight="fill" /> {{ L('Premium guides', 'Poradniki premium') }}
                            <em>{{ paidCount }}</em>
                        </button>
                    </div>

                    <div v-if="categories.length > 1 || levels.length > 1" class="chips">
                        <template v-if="categories.length > 1">
                            <button type="button" class="chip" :class="{ on: !category }" @click="category = ''">{{ L('All topics', 'Wszystkie tematy') }}</button>
                            <button
                                v-for="c in categories"
                                :key="c"
                                type="button"
                                class="chip"
                                :class="{ on: category === c }"
                                @click="category = category === c ? '' : c"
                            >{{ nice(c) }}</button>
                        </template>
                        <template v-if="levels.length > 1">
                            <span class="chips-sep" aria-hidden="true"></span>
                            <button
                                v-for="lv in levels"
                                :key="lv"
                                type="button"
                                class="chip lvl"
                                :class="{ on: level === lv }"
                                @click="level = level === lv ? '' : lv"
                            >{{ lv }}</button>
                        </template>
                    </div>
                </div>
            </section>

            <!-- Results -->
            <section class="results" aria-live="polite">
                <div class="results-bar">
                    <p>
                        <template v-if="results.length">
                            <strong>{{ results.length }}</strong>
                            {{ results.length === 1 ? L('PDF', 'PDF') : L('PDFs', 'PDF-ów') }}
                            <template v-if="terms.length">
                                {{ L('for', 'dla') }} <b class="q">“{{ query.trim() }}”</b>
                            </template>
                        </template>
                        <template v-else>{{ L('Nothing found', 'Nic nie znaleziono') }}</template>
                    </p>
                    <div class="results-tools">
                        <button v-if="filtersOn" type="button" class="reset" @click="clearAll">
                            <PhX weight="bold" /> {{ L('Clear all', 'Wyczyść wszystko') }}
                        </button>
                        <label class="sort">
                            <span>{{ L('Sort', 'Sortuj') }}</span>
                            <select v-model="sort">
                                <option value="new">{{ terms.length ? L('Best match', 'Najlepsze dopasowanie') : L('Newest', 'Najnowsze') }}</option>
                                <option value="popular">{{ L('Most downloaded', 'Najczęściej pobierane') }}</option>
                                <option value="low">{{ L('Price: low to high', 'Cena: rosnąco') }}</option>
                                <option value="high">{{ L('Price: high to low', 'Cena: malejąco') }}</option>
                            </select>
                        </label>
                    </div>
                </div>

                <TransitionGroup v-if="results.length" name="shop" tag="div" class="grid">
                    <article v-for="m in results" :key="m.id" class="card" :class="{ owned: isOwned(m) }">
                        <button type="button" class="cover" :class="coverClass(m)" :aria-label="`${L('Peek inside', 'Zajrzyj')}: ${titleOf(m)}`" @click="quick = m">
                            <img v-if="showImage(m)" :src="m.preview_image!" :alt="titleOf(m)" loading="lazy" @error="failedImg.add(m.id)" />
                            <span v-else class="cover-art" aria-hidden="true">
                                <PhFilePdf weight="duotone" />
                                <b>{{ titleOf(m).slice(0, 26) }}</b>
                            </span>
                            <span class="type-tag">{{ m.type }}</span>
                            <span v-if="isOwned(m)" class="sticker own"><PhCheckCircle weight="fill" /> {{ L('Yours', 'Twoje') }}</span>
                            <span v-else-if="m.is_free" class="sticker free">{{ L('FREE', 'GRATIS') }}</span>
                            <span v-else class="sticker price">£{{ m.price.toFixed(2) }}</span>
                            <span class="peek">{{ L('Peek inside', 'Zajrzyj do środka') }} <PhArrowRight weight="bold" /></span>
                        </button>

                        <div class="body">
                            <div class="meta">
                                <span v-if="m.category">{{ nice(m.category) }}</span>
                                <span v-if="m.level" class="lv">{{ m.level }}</span>
                            </div>
                            <h3 v-html="mark(titleOf(m))"></h3>
                            <p v-html="mark(descOf(m))"></p>

                            <div class="foot">
                                <a v-if="isOwned(m) || m.is_free" class="btn go free-btn" :href="`/shop/download/${m.slug}`">
                                    <PhDownloadSimple weight="bold" />
                                    {{ isOwned(m) ? L('Download', 'Pobierz') : L('Free download', 'Pobierz za darmo') }}
                                </a>
                                <button v-else type="button" class="btn go" :class="{ added: addedId === m.id }" @click="add(m)">
                                    <template v-if="addedId === m.id"><PhCheckCircle weight="fill" /> {{ L('Added!', 'Dodano!') }}</template>
                                    <template v-else><PhShoppingBagOpen weight="bold" /> {{ L('Add to cart', 'Do koszyka') }}</template>
                                </button>
                                <button type="button" class="btn ghost" @click="quick = m">{{ L('Details', 'Szczegóły') }}</button>
                            </div>
                        </div>
                    </article>
                </TransitionGroup>

                <!-- Nothing matched -->
                <div v-else-if="items.length" class="empty">
                    <span class="empty-bubble" aria-hidden="true"><PhMagnifyingGlass weight="duotone" /></span>
                    <h3>
                        <template v-if="terms.length">{{ L('We could not find', 'Nie znaleźliśmy') }} “{{ query.trim() }}”</template>
                        <template v-else>{{ L('No PDFs match these filters', 'Brak PDF dla tych filtrów') }}</template>
                    </h3>
                    <p>{{ L('Try another word, or browse a topic below. New PDFs are added all the time.', 'Spróbuj innego słowa lub wybierz temat poniżej. Nowe PDF dodajemy cały czas.') }}</p>
                    <div class="empty-chips">
                        <button v-for="c in categories.slice(0, 6)" :key="c" type="button" class="chip" @click="clearAll(); category = c">{{ nice(c) }}</button>
                    </div>
                    <div class="empty-actions">
                        <button type="button" class="btn go" @click="clearAll">{{ L('Show everything', 'Pokaż wszystko') }}</button>
                        <Link href="/contact" class="btn ghost">{{ L('Ask us for a PDF', 'Poproś nas o PDF') }}</Link>
                    </div>
                </div>

                <!-- The shop is still empty -->
                <div v-else class="empty">
                    <span class="empty-bubble" aria-hidden="true"><PhGift weight="duotone" /></span>
                    <h3>{{ L('Fresh PDFs are on their way', 'Nowe PDF już wkrótce') }}</h3>
                    <p>{{ L('Our coaches are preparing worksheets and guides. Book a free lesson while you wait.', 'Nasze trenerki przygotowują karty pracy i poradniki. Umów darmową lekcję w międzyczasie.') }}</p>
                    <div class="empty-actions"><Link href="/booking" class="btn go">{{ L('Book a free lesson', 'Umów darmową lekcję') }}</Link></div>
                </div>
            </section>

            <!-- Closing call to action -->
            <section class="cta">
                <span class="cta-b b1" aria-hidden="true"></span>
                <span class="cta-b b2" aria-hidden="true"></span>
                <div class="cta-inner">
                    <h2>{{ L('Want to learn with a real coach?', 'Chcesz uczyć się z prawdziwą trenerką?') }}</h2>
                    <p>{{ L('PDFs are great. A friendly 20-minute chat with us is even better, and it is free.', 'PDF-y są świetne. Przyjazna 20-minutowa rozmowa z nami jest jeszcze lepsza, i jest za darmo.') }}</p>
                    <div class="cta-actions">
                        <Link href="/booking" class="cta-btn">{{ L('Book my free trial', 'Zarezerwuj darmową lekcję') }} <PhArrowRight weight="bold" /></Link>
                        <Link href="/contact" class="cta-link">{{ L('Or send us a message', 'Lub napisz do nas') }}</Link>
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
            <div v-if="quick" class="qv" role="dialog" aria-modal="true" :aria-label="titleOf(quick)" @click.self="quick = null">
                <div class="qv-card">
                    <button type="button" class="qv-x" :aria-label="L('Close', 'Zamknij')" @click="quick = null"><PhX weight="bold" /></button>
                    <div class="qv-cover" :class="coverClass(quick)">
                        <img v-if="showImage(quick)" :src="quick.preview_image!" :alt="titleOf(quick)" />
                        <span v-else class="cover-art" aria-hidden="true"><PhFilePdf weight="duotone" /><b>{{ titleOf(quick).slice(0, 30) }}</b></span>
                        <span v-if="quick.is_free" class="sticker free">{{ L('FREE', 'GRATIS') }}</span>
                        <span v-else class="sticker price">£{{ quick.price.toFixed(2) }}</span>
                    </div>
                    <div class="qv-info">
                        <div class="meta">
                            <span v-if="quick.category">{{ nice(quick.category) }}</span>
                            <span v-if="quick.level" class="lv">{{ quick.level }}</span>
                            <span>{{ quick.type }}</span>
                        </div>
                        <h3>{{ titleOf(quick) }}</h3>
                        <p v-if="descOf(quick)" class="qv-desc">{{ descOf(quick) }}</p>

                        <div v-if="quick.free_preview_text" class="qv-box">
                            <strong><PhSparkle weight="fill" /> {{ L('A little taste', 'Mały przedsmak') }}</strong>
                            <p>{{ quick.free_preview_text }}</p>
                        </div>
                        <div v-if="quick.locked_content_summary && !quick.is_free && !isOwned(quick)" class="qv-box lock">
                            <strong><PhLockSimple weight="fill" /> {{ L('Unlocked after purchase', 'Po zakupie otrzymasz') }}</strong>
                            <p>{{ quick.locked_content_summary }}</p>
                        </div>
                        <p v-if="quick.downloads_count > 0" class="qv-dl"><PhDownloadSimple weight="bold" /> {{ quick.downloads_count }} {{ L('downloads', 'pobrań') }}</p>

                        <div class="qv-actions">
                            <a v-if="isOwned(quick) || quick.is_free" class="btn go big free-btn" :href="`/shop/download/${quick.slug}`">
                                <PhDownloadSimple weight="bold" />
                                {{ isOwned(quick) ? L('Download my PDF', 'Pobierz mój PDF') : L('Download free PDF', 'Pobierz darmowy PDF') }}
                            </a>
                            <button v-else type="button" class="btn go big" @click="add(quick)">
                                <PhShoppingBagOpen weight="bold" /> {{ L('Add to cart', 'Do koszyka') }} · £{{ quick.price.toFixed(2) }}
                            </button>
                            <Link :href="`/material/${quick.slug}`" class="btn ghost big">{{ L('Full details', 'Pełne szczegóły') }}</Link>
                        </div>
                    </div>
                </div>
            </div>
        </transition>
    </Teleport>
</template>

<style scoped>
/* ---------- Finder ---------- */
.finder {
    position: relative;
    z-index: 5;
    margin-top: -34px;
    padding: 0 16px;
}
.finder-inner {
    max-width: 1100px;
    margin: 0 auto;
    padding: 22px 24px 20px;
    border-radius: 28px;
    background: #fff;
    border: 3px solid #17151b;
    box-shadow: 8px 8px 0 #17151b;
}
.stats {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin-bottom: 14px;
    font-size: 14px;
    font-weight: 700;
    color: #6b6573;
}
.stats strong { color: #e0067a; font-size: 18px; font-weight: 900; }
.stats i { width: 5px; height: 5px; border-radius: 50%; background: #ffd21f; border: 1px solid #17151b; }

.search {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    height: 64px;
    padding: 0 18px;
    border-radius: 999px;
    background: #fff7d6;
    border: 3px solid #17151b;
    transition: box-shadow 0.2s, background 0.2s;
}
.search:focus-within, .search.on { background: #fff; box-shadow: 0 0 0 5px rgba(224, 6, 122, 0.2); }
.s-ico { font-size: 26px; color: #e0067a; flex: none; }
.search input {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: 0;
    outline: 0;
    background: transparent;
    font: inherit;
    font-size: 18px;
    font-weight: 700;
    color: #17151b;
}
.search input::placeholder { color: #8c8594; font-weight: 600; }
.search input::-webkit-search-cancel-button { display: none; }
.s-clear {
    display: grid; place-items: center; flex: none;
    width: 34px; height: 34px; border: 0; border-radius: 50%; cursor: pointer;
    background: #17151b; color: #ffd21f;
}
.s-key {
    flex: none; padding: 3px 11px; border-radius: 8px; border: 2px solid #17151b;
    background: #fff; font-weight: 900; font-size: 14px; box-shadow: 0 2px 0 #17151b;
}

.tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 16px; }
.tab {
    display: flex; align-items: center; justify-content: center; gap: 8px;
    min-height: 54px; padding: 8px 12px; border-radius: 18px; cursor: pointer;
    border: 3px solid #17151b; background: #fff; color: #17151b;
    font: inherit; font-weight: 800; font-size: 15px;
    transition: transform 0.15s, box-shadow 0.15s, background 0.15s;
}
.tab svg { font-size: 20px; }
.tab em {
    font-style: normal; min-width: 26px; padding: 2px 8px; border-radius: 999px;
    background: #17151b; color: #fff; font-size: 12.5px; font-weight: 900; text-align: center;
}
.tab:hover { transform: translateY(-2px); box-shadow: 0 4px 0 #17151b; }
.tab.on { background: #17151b; color: #fff; box-shadow: 0 4px 0 #000; }
.tab.on em { background: #ffd21f; color: #17151b; }
.tab.free.on { background: #ffd21f; color: #17151b; }
.tab.free.on em { background: #17151b; color: #ffd21f; }
.tab.paid.on { background: #e0067a; color: #fff; }
.tab.paid.on em { background: #fff; color: #e0067a; }

.chips { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 14px; }
.chip {
    padding: 8px 16px; border-radius: 999px; cursor: pointer;
    border: 2px solid #17151b; background: #fff; color: #17151b;
    font: inherit; font-size: 13.5px; font-weight: 800;
    transition: background 0.15s, transform 0.15s;
}
.chip:hover { background: #ffe3f1; transform: translateY(-1px); }
.chip.on { background: #e0067a; color: #fff; border-color: #e0067a; }
.chip.lvl { border-style: dashed; }
.chip.lvl.on { background: #17151b; border-color: #17151b; border-style: solid; }
.chips-sep { width: 2px; height: 22px; background: #17151b; opacity: 0.2; margin: 0 4px; }

/* ---------- Results ---------- */
.results { max-width: 1180px; margin: 0 auto; padding: 34px 16px 20px; }
.results-bar {
    display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
    margin-bottom: 20px;
}
.results-bar p { margin: 0; font-size: 18px; font-weight: 700; }
.results-bar strong { color: #e0067a; font-size: 24px; font-weight: 900; }
.q { color: #e0067a; }
.results-tools { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.reset {
    display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 999px; cursor: pointer;
    border: 2px solid #17151b; background: #ffd21f; font: inherit; font-weight: 800; font-size: 13.5px;
}
.sort { display: inline-flex; align-items: center; gap: 8px; font-weight: 800; font-size: 14px; }
.sort select {
    padding: 9px 14px; border-radius: 999px; border: 2px solid #17151b; background: #fff;
    font: inherit; font-weight: 700; font-size: 14px; cursor: pointer;
}

.grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 26px; }

/* card = a sheet of paper */
.card {
    display: flex; flex-direction: column; overflow: hidden; border-radius: 24px;
    background: #fff; border: 3px solid #17151b; box-shadow: 6px 6px 0 #17151b;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.card:nth-child(3n + 1) { transform: rotate(-0.7deg); }
.card:nth-child(3n + 3) { transform: rotate(0.7deg); }
.card:hover { transform: translate(-3px, -4px) rotate(0); box-shadow: 10px 10px 0 #17151b; }
.card.owned { border-color: #0b8a4b; box-shadow: 6px 6px 0 #0b8a4b; }

.cover {
    position: relative; display: block; width: 100%; padding: 0; cursor: pointer; overflow: hidden;
    aspect-ratio: 4 / 3; border: 0; border-bottom: 3px solid #17151b;
}
.cover img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease; }
.card:hover .cover img { transform: scale(1.06); }
.c1 { background: linear-gradient(140deg, #e0067a, #ff7ab8); }
.c2 { background: linear-gradient(140deg, #ffd21f, #ff9f43); }
.c3 { background: linear-gradient(140deg, #7b3fe4, #e0067a); }
.c4 { background: linear-gradient(140deg, #0fb5ae, #ffd21f); }
.cover-art {
    position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 10px; padding: 20px; text-align: center; color: #fff;
    background-image:
        radial-gradient(circle at 24% 22%, rgba(255, 255, 255, 0.55) 0 5%, transparent 12%),
        radial-gradient(rgba(255, 255, 255, 0.2) 2px, transparent 2.5px);
    background-size: auto, 20px 20px;
}
.c2 .cover-art { color: #17151b; }
.cover-art svg { font-size: 64px; }
.cover-art b { font-size: 17px; line-height: 1.2; font-weight: 900; text-transform: uppercase; letter-spacing: 0.02em; }
.type-tag {
    position: absolute; left: 12px; bottom: 12px; padding: 4px 11px; border-radius: 8px;
    background: #17151b; color: #fff; font-size: 11px; font-weight: 900; letter-spacing: 0.08em;
}
.sticker {
    position: absolute; right: 12px; top: 12px; z-index: 2;
    display: inline-flex; align-items: center; justify-content: center; gap: 5px;
    padding: 8px 14px; border-radius: 999px; border: 2px solid #17151b;
    font-weight: 900; font-size: 14px; transform: rotate(6deg); box-shadow: 0 3px 0 #17151b;
}
.sticker.free { background: #ffd21f; color: #17151b; letter-spacing: 0.05em; }
.sticker.price { background: #fff; color: #e0067a; font-size: 16px; }
.sticker.own { background: #0b8a4b; color: #fff; }
.peek {
    position: absolute; left: 0; right: 0; bottom: 0; z-index: 3;
    display: flex; align-items: center; justify-content: center; gap: 8px;
    padding: 12px; background: rgba(23, 21, 27, 0.88); color: #ffd21f;
    font-weight: 800; font-size: 14px; transform: translateY(100%); transition: transform 0.25s ease;
}
.card:hover .peek, .cover:focus-visible .peek { transform: translateY(0); }

.body { display: flex; flex: 1; flex-direction: column; gap: 8px; padding: 16px 18px 18px; }
.meta { display: flex; flex-wrap: wrap; gap: 8px; }
.meta span {
    padding: 3px 11px; border-radius: 999px; background: #ffe3f1; color: #e0067a;
    font-size: 11.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em;
}
.meta .lv { background: #fff3b0; color: #7a5b00; }
.body h3 { margin: 2px 0 0; font-size: 20px; line-height: 1.15; font-weight: 900; }
.body p {
    margin: 0; font-size: 14px; line-height: 1.5; color: #5a5463;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
:deep(mark) { background: #ffd21f; color: #17151b; border-radius: 4px; padding: 0 2px; }
.foot { display: flex; gap: 8px; margin-top: auto; padding-top: 12px; }

.btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 7px; cursor: pointer;
    padding: 11px 16px; border-radius: 999px; text-decoration: none;
    font: inherit; font-weight: 800; font-size: 14px; line-height: 1;
    transition: transform 0.15s, box-shadow 0.15s;
}
.btn.go { flex: 1; border: 0; background: #e0067a; color: #fff; box-shadow: 0 4px 0 #a10458; }
.btn.go.free-btn { background: #ffd21f; color: #17151b; box-shadow: 0 4px 0 #b89300; }
.btn.go.added { background: #0b8a4b; box-shadow: 0 4px 0 #076a38; }
.btn.go:hover { transform: translateY(-2px); }
.btn.go:active { transform: translateY(3px); box-shadow: 0 1px 0 #a10458; }
.btn.ghost { border: 2px solid #17151b; background: #fff; color: #17151b; }
.btn.ghost:hover { background: #fff3b0; }
.btn.big { padding: 15px 22px; font-size: 16px; }

/* TransitionGroup */
.shop-enter-active, .shop-leave-active { transition: opacity 0.3s ease, transform 0.3s ease; }
.shop-enter-from, .shop-leave-to { opacity: 0; transform: translateY(14px) scale(0.96); }
.shop-leave-active { position: absolute; }
.shop-move { transition: transform 0.35s ease; }

/* ---------- Empty ---------- */
.empty { max-width: 560px; margin: 20px auto 10px; padding: 34px 24px; text-align: center; }
.empty-bubble {
    display: inline-grid; place-items: center; width: 120px; height: 120px; margin-bottom: 14px; border-radius: 50%; font-size: 52px; color: #e0067a;
    background:
        radial-gradient(circle at 30% 26%, rgba(255, 255, 255, 0.95) 0 6%, transparent 13%),
        radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.4) 55%, rgba(224, 6, 122, 0.22) 78%, rgba(255, 255, 255, 0.8) 92%);
    border: 2px solid rgba(224, 6, 122, 0.25);
    animation: shop-float 4s ease-in-out infinite;
}
@keyframes shop-float { 50% { transform: translateY(-10px); } }
.empty h3 { margin: 0 0 8px; font-size: 26px; font-weight: 900; }
.empty p { margin: 0 0 16px; font-size: 16px; line-height: 1.5; color: #5a5463; }
.empty-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-bottom: 18px; }
.empty-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
.empty-actions .btn.go { flex: none; }

/* ---------- CTA ---------- */
.cta { position: relative; isolation: isolate; overflow: hidden; margin: 40px 0 0; padding: 70px 18px; background: #e0067a; color: #fff; text-align: center; }
.cta-b {
    position: absolute; z-index: -1; border-radius: 50%; pointer-events: none;
    background:
        radial-gradient(circle at 30% 26%, rgba(255, 255, 255, 0.9) 0 5%, transparent 11%),
        radial-gradient(circle at 50% 50%, transparent 56%, rgba(255, 255, 255, 0.28) 70%, rgba(255, 210, 31, 0.5) 82%, rgba(255, 255, 255, 0.8) 91%, transparent 94%);
    animation: shop-float 9s ease-in-out infinite;
}
.b1 { width: 320px; height: 320px; left: -90px; top: -90px; }
.b2 { width: 230px; height: 230px; right: -60px; bottom: -70px; animation-delay: -4s; }
.cta-inner { max-width: 720px; margin: 0 auto; }
.cta h2 { margin: 0 0 10px; font-size: clamp(28px, 4.4vw, 44px); line-height: 1.05; font-weight: 900; text-transform: uppercase; }
.cta p { margin: 0 0 24px; font-size: 18px; line-height: 1.5; font-weight: 600; }
.cta-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 18px; }
.cta-btn {
    display: inline-flex; align-items: center; gap: 8px; padding: 16px 28px; border-radius: 999px;
    background: #ffd21f; color: #17151b; text-decoration: none; font-weight: 900; font-size: 17px; box-shadow: 0 5px 0 #17151b;
    transition: transform 0.15s;
}
.cta-btn:hover { transform: translateY(-2px); }
.cta-link { color: #fff; font-weight: 800; text-decoration: underline; text-underline-offset: 4px; }

/* ---------- Quick view ---------- */
.qv {
    position: fixed; inset: 0; z-index: 9999; display: grid; place-items: center; padding: 16px; overflow-y: auto;
    background: rgba(20, 17, 26, 0.82); backdrop-filter: blur(6px);
}
.qv-card {
    position: relative; display: grid; grid-template-columns: 0.9fr 1.1fr; width: 100%; max-width: 900px; overflow: hidden;
    border-radius: 28px; background: #fff; border: 3px solid #17151b; box-shadow: 0 30px 80px rgba(0, 0, 0, 0.5);
}
.qv-x {
    position: absolute; right: 12px; top: 12px; z-index: 5; display: grid; place-items: center; width: 40px; height: 40px;
    border: 0; border-radius: 50%; background: #ffd21f; color: #17151b; font-size: 18px; cursor: pointer;
}
.qv-cover { position: relative; min-height: 280px; border-right: 3px solid #17151b; overflow: hidden; }
.qv-cover img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.qv-info { display: flex; flex-direction: column; gap: 12px; padding: 28px 26px; }
.qv-info h3 { margin: 0; font-size: 28px; line-height: 1.1; font-weight: 900; }
.qv-desc { margin: 0; font-size: 15.5px; line-height: 1.55; color: #4a4553; }
.qv-box { padding: 12px 14px; border-radius: 16px; background: #fff7d6; border: 2px solid #17151b; }
.qv-box.lock { background: #ffe3f1; }
.qv-box strong { display: flex; align-items: center; gap: 6px; margin-bottom: 4px; font-size: 14px; }
.qv-box p { margin: 0; font-size: 14px; line-height: 1.5; color: #3b3644; }
.qv-dl { display: flex; align-items: center; gap: 6px; margin: 0; font-size: 13.5px; font-weight: 700; color: #6b6573; }
.qv-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: auto; padding-top: 6px; }
.qv-actions .btn.go { flex: 1 1 220px; }
.qv-enter-active, .qv-leave-active { transition: opacity 0.25s ease; }
.qv-enter-from, .qv-leave-to { opacity: 0; }

/* ---------- Responsive ---------- */
@media (max-width: 980px) {
    .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
}
@media (max-width: 720px) {
    .finder { margin-top: -26px; }
    .finder-inner { padding: 16px 14px; border-radius: 22px; box-shadow: 5px 5px 0 #17151b; }
    .search { height: 56px; }
    .search input { font-size: 16px; }
    .s-key { display: none; }
    .tabs { gap: 8px; }
    .tab { flex-direction: column; gap: 3px; min-height: 66px; padding: 8px 4px; font-size: 12.5px; line-height: 1.15; text-align: center; border-radius: 16px; }
    .tab svg { font-size: 20px; }
    .tab em { padding: 1px 7px; font-size: 11.5px; }
    .chips { flex-wrap: nowrap; overflow-x: auto; padding-bottom: 6px; margin-right: -14px; scrollbar-width: none; }
    .chips::-webkit-scrollbar { display: none; }
    .chip { flex: none; }
    .grid { grid-template-columns: 1fr; }
    .card:nth-child(n) { transform: none; }
    .qv-card { grid-template-columns: 1fr; }
    .qv-cover { min-height: 0; aspect-ratio: 16 / 9; border-right: 0; border-bottom: 3px solid #17151b; }
    .qv-info { padding: 20px 18px 22px; }
}
@media (prefers-reduced-motion: reduce) {
    .empty-bubble, .cta-b { animation: none; }
    .card, .shop-enter-active, .shop-leave-active, .shop-move { transition: none; }
}
</style>
