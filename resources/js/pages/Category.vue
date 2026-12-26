<script setup>
import {
    ref,
    computed,
    watch,
    onBeforeUnmount,
    defineAsyncComponent,
} from 'vue';
import { Link } from '@inertiajs/vue3';
import {
    PhPlay,
    PhClock,
    PhX,
    PhFilePdf,
    PhCaretRight,
    PhCheck,
    PhShoppingCartSimple,
    PhArrowRight,
    PhFire,
    PhPlus,
    PhCircleNotch,
} from '@phosphor-icons/vue';
import SiteHeader from '../components/SiteHeader.vue';
import SiteFooter from '../components/SiteFooter.vue';
import InstagramStoriesBar from '../components/InstagramStoriesBar.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import SeoHead from '../components/SeoHead.vue';
import MediaPlayer from '../components/MediaPlayer.vue';
import { useTranslations } from '../composables/useTranslations';
import { useCart } from '../composables/useCart';
import {
    categoryIcon,
    plain,
    sizedImage,
    imgFallback,
    PLACEHOLDER_IMAGE,
} from '../lib/ui';
import '../../css/english-coach.css';

const CartDrawer = defineAsyncComponent(
    () => import('../components/CartDrawer.vue'),
);

const props = defineProps({
    categorySlug: String,
    category: { type: Object, default: null },
    stories: Array,
    videos: { type: Array, default: () => [] },
    videosHasMore: { type: Boolean, default: false },
    videosTotal: { type: Number, default: 0 },
    packages: Array,
    materials: Array,
    seo: Object,
    settings: Object,
});

const { locale } = useTranslations();
const L = (en, pl) => (locale.value === 'pl' ? pl : en);
const { addToCart } = useCart();

const categoryMeta = {
    conversational: {
        title: 'Conversational English',
        title_pl: 'Swobodne konwersacje',
        hl: '& real slang',
        hl_pl: 'i brytyjski slang',
        desc: 'Break the silence and stop feeling intimidated. Practical dialogues, natural rhythm and no grammar policing.',
        desc_pl:
            'Przełam strach przed mówieniem. Praktyczne rozmowy, płynność i zero stresu przed ocenianiem.',
    },
    business: {
        title: 'Business &',
        title_pl: 'Angielski w biznesie',
        hl: 'career English',
        hl_pl: 'i karierze',
        desc: 'Lead meetings, prepare for job interviews and write flawless diplomatic emails in English.',
        desc_pl:
            'Prowadź spotkania, przygotuj się do rozmów rekrutacyjnych i pisz profesjonalne e-maile.',
    },
    grammar: {
        title: 'Grammar &',
        title_pl: 'Gramatyka',
        hl: 'Polish false friends',
        hl_pl: 'i fałszywi przyjaciele',
        desc: 'Clear, logical explanations of tenses and confusing traps designed specifically for Polish speakers.',
        desc_pl:
            'Logiczne wyjaśnienia czasów i pułapek językowych stworzone pod polskie nawyki.',
    },
    listening: {
        title: 'British accent &',
        title_pl: 'Akcent brytyjski',
        hl: 'listening',
        hl_pl: 'i słuchanie',
        desc: 'Train your ears to understand fast native speakers at the station, in the pub or at the office.',
        desc_pl:
            'Trenuj ucho, aby rozumieć szybki język Brytyjczyków w pracy, na ulicy i w pubie.',
    },
    roleplays: {
        title: 'Travel &',
        title_pl: 'Podróże',
        hl: 'real-life role-plays',
        hl_pl: 'i scenki z życia',
        desc: 'Order food, ask for directions, handle emergencies and feel like a London local.',
        desc_pl:
            'Zamawiaj jedzenie, pytaj o drogę i radź sobie w każdej sytuacji w podróży.',
    },
};

const cat = computed(() => {
    if (props.category) {
        return {
            title: props.category.name,
            title_pl: props.category.name_pl || props.category.name,
            hl: '',
            hl_pl: '',
            desc:
                props.category.description ||
                'Focused learning materials and live lessons with English Mama.',
            desc_pl:
                props.category.description_pl ||
                props.category.description ||
                'Dedykowane materiały i lekcje na żywo z English Mama.',
        };
    }

    return (
        categoryMeta[props.categorySlug] || {
            title: props.categorySlug
                ? `${props.categorySlug.charAt(0).toUpperCase()}${props.categorySlug.slice(1)}`
                : 'English',
            title_pl: props.categorySlug || 'Angielski',
            hl: 'English',
            hl_pl: '',
            desc: 'Focused learning materials and live lessons with English Mama.',
            desc_pl: 'Dedykowane materiały i lekcje na żywo z English Mama.',
        }
    );
});

// Video lessons: 4 at first, "View more lessons" loads the next 4 from the server
const videoList = ref([...props.videos]);
const hasMoreVideos = ref(props.videosHasMore);
const loadingVideos = ref(false);
const loadMoreError = ref(false);
watch(
    () => props.categorySlug,
    () => {
        videoList.value = [...props.videos];
        hasMoreVideos.value = props.videosHasMore;
    },
);
const loadMoreVideos = async () => {
    if (loadingVideos.value) return;
    loadingVideos.value = true;
    loadMoreError.value = false;
    try {
        const res = await fetch(
            `/category/${encodeURIComponent(props.categorySlug)}/videos?offset=${videoList.value.length}`,
            {
                headers: { Accept: 'application/json' },
            },
        );
        if (!res.ok) throw new Error(String(res.status));
        const data = await res.json();
        const seen = new Set(videoList.value.map((v) => v.id));
        videoList.value.push(...data.videos.filter((v) => !seen.has(v.id)));
        hasMoreVideos.value = data.hasMore;
    } catch {
        loadMoreError.value = true;
    } finally {
        loadingVideos.value = false;
    }
};
const categoryLabel = (slug) => {
    const m = categoryMeta[slug];
    return m
        ? L(`${m.title} ${m.hl}`, `${m.title_pl} ${m.hl_pl}`).replace(
              /\s*&\s*$/,
              '',
          )
        : slug;
};

// Hero art: a coach cutout in a liquid blob, with a category-specific speech bubble
const heroArt = {
    conversational: {
        img: 'asia',
        en: 'Let’s just chat!',
        pl: 'Po prostu pogadajmy!',
    },
    business: {
        img: 'co',
        en: 'Ready for the meeting?',
        pl: 'Gotowy na spotkanie?',
    },
    grammar: { img: 'asia', en: 'Tenses? Easy!', pl: 'Czasy? Łatwizna!' },
    listening: {
        img: 'co',
        en: 'Pardon? Not any more!',
        pl: 'Pardon? Już nie!',
    },
    roleplays: {
        img: 'asia',
        en: 'One cuppa, please!',
        pl: 'Jedną herbatkę, proszę!',
    },
};
const art = computed(
    () => heroArt[props.categorySlug] || heroArt.conversational,
);
const coachImg = computed(() =>
    art.value.img === 'co'
        ? { src: '/images/coaches/co-coach-cutout.webp', w: 493, h: 720 }
        : { src: '/images/coaches/asia-cutout.webp', w: 431, h: 620 },
);

const pkgName = (p) =>
    plain(locale.value === 'pl' && p.name_pl ? p.name_pl : p.name);
const pkgFeatures = (p) =>
    (locale.value === 'pl' && p.features_pl ? p.features_pl : p.features) || [];
const addedPkg = ref(null);
const addPackage = (pkg) => {
    addToCart({
        id: pkg.id,
        slug: pkg.slug,
        name: pkgName(pkg),
        price: Number(pkg.price),
        currency: pkg.currency || 'GBP',
        unit: pkg.unit,
        category: pkg.category,
        icon: pkg.icon,
        image: pkg.image_url,
    });
    addedPkg.value = pkg.id;
    setTimeout(() => (addedPkg.value = null), 1500);
};

/* trial modal */
const activeTrial = ref(null);
const onKey = (e) => {
    if (e.key === 'Escape') activeTrial.value = null;
};
watch(activeTrial, (v) => {
    document.body.style.overflow = v ? 'hidden' : '';
    if (v) {
        window.addEventListener('keydown', onKey);
    } else {
        window.removeEventListener('keydown', onKey);
    }
});
onBeforeUnmount(() => {
    document.body.style.overflow = '';
    window.removeEventListener('keydown', onKey);
});

const addedId = ref(null);
const downloadOrBuy = (mat) => {
    if (Number(mat.price) === 0) {
        window.open(
            mat.file_url ||
                'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            '_blank',
            'noopener',
        );
        return;
    }
    addToCart({
        id: 'mat-' + mat.id,
        slug: mat.slug,
        name: plain(
            locale.value === 'pl' && mat.title_pl ? mat.title_pl : mat.title,
        ),
        price: Number(mat.price),
        type: 'PDF',
        category: props.categorySlug,
    });
    addedId.value = mat.id;
    setTimeout(() => (addedId.value = null), 1600);
};
</script>

<template>
    <SeoHead
        :seo="seo"
        :default-title="`${cat.title} ${cat.hl} | English Mama`"
    />

    <div class="english-coach-page">
        <SiteHeader />

        <main>
            <!-- Vibrant category hero: pink band, liquid blob + coach, dripping edge -->
            <section class="cat-hero">
                <span class="soap h1" aria-hidden="true"></span>
                <span class="soap h2" aria-hidden="true"></span>
                <span class="soap h3" aria-hidden="true"></span>
                <span class="hero-dots" aria-hidden="true"></span>

                <div class="section-wrap cat-hero-grid">
                    <div class="cat-hero-copy">
                        <nav class="cat-crumbs" aria-label="Breadcrumb">
                            <Link href="/">{{ L('Home', 'Start') }}</Link>
                            <PhCaretRight weight="bold" aria-hidden="true" />
                            <span aria-current="page">{{
                                L(
                                    cat.title + ' ' + cat.hl,
                                    cat.title_pl + ' ' + cat.hl_pl,
                                )
                            }}</span>
                        </nav>
                        <span class="cat-eyebrow">{{
                            L('Lesson category', 'Kategoria lekcji')
                        }}</span>
                        <h1>
                            {{ L(cat.title, cat.title_pl) }}
                            <span class="cat-hl">{{
                                L(cat.hl, cat.hl_pl)
                            }}</span>
                        </h1>
                        <p>{{ L(cat.desc, cat.desc_pl) }}</p>

                        <ul class="cat-stats">
                            <li class="st-yellow">
                                <strong>{{ videosTotal }}</strong>
                                {{ L('Video Lessons', 'Lekcje Wideo') }}
                            </li>
                            <li class="st-white">
                                <strong>{{ (materials || []).length }}</strong>
                                {{ L('Worksheets', 'Materiały') }}
                            </li>
                            <li class="st-ink">
                                <strong>{{ (packages || []).length }}</strong>
                                {{
                                    L(
                                        (packages || []).length === 1
                                            ? 'Package'
                                            : 'Packages',
                                        'Pakiety',
                                    )
                                }}
                            </li>
                        </ul>

                        <div class="cat-actions">
                            <a
                                v-if="videoList.length"
                                href="#videos"
                                class="button cat-btn-yellow"
                                ><PhPlay weight="fill" />
                                {{
                                    L(
                                        'Watch a free lesson',
                                        'Obejrzyj darmową lekcję',
                                    )
                                }}</a
                            >
                            <Link
                                prefetch
                                href="/booking"
                                class="button cat-btn-white"
                                >{{
                                    L(
                                        'Book free consultation',
                                        'Umów konsultację',
                                    )
                                }}</Link
                            >
                        </div>
                    </div>

                    <div class="cat-hero-art">
                        <span class="hero-ring" aria-hidden="true"></span>
                        <span class="hero-blob" aria-hidden="true"></span>
                        <img
                            :src="coachImg.src"
                            alt=""
                            :width="coachImg.w"
                            :height="coachImg.h"
                            decoding="async"
                            class="hero-coach"
                        />
                        <span class="hero-icon" aria-hidden="true"
                            ><component
                                :is="categoryIcon(categorySlug)"
                                weight="duotone"
                        /></span>
                        <span class="hero-say" aria-hidden="true">{{
                            L(art.en, art.pl)
                        }}</span>
                    </div>
                </div>

                <svg
                    class="cat-drip"
                    viewBox="0 0 1440 110"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                >
                    <path
                        d="M0 0h1440v26c-40 0-60 10-70 30s-8 44-24 44-16-24-16-42-20-30-60-30-110 6-170 6-70 0-80 20-6 56-24 56-20-32-20-52-30-30-90-30-140 2-200 2-80 4-86 24-4 38-20 38-18-20-18-38-40-24-110-24-110 8-170 6-60-4-76 16-10 50-28 50-22-32-22-50S70 28 0 26Z"
                    />
                </svg>
            </section>

            <div v-reveal class="section-wrap stories-wrap">
                <InstagramStoriesBar
                    :stories="stories || []"
                    :current-category="categorySlug"
                    :title="
                        L(
                            'Stories & reels in this category',
                            'Relacje i rolki w tej kategorii',
                        )
                    "
                />
            </div>

            <!-- Video lessons -->
            <section
                v-if="videoList.length"
                id="videos"
                class="section-wrap block"
            >
                <div v-reveal class="block-head">
                    <div>
                        <span class="eyebrow">{{
                            L('Video lessons', 'Lekcje wideo')
                        }}</span>
                        <h2>
                            {{ L('Watch a', 'Obejrzyj') }}
                            <span class="h-sticker">{{
                                L('free', 'darmową')
                            }}</span>
                            {{ L('trial lesson', 'lekcję próbną') }}
                        </h2>
                    </div>
                </div>
                <div class="video-grid">
                    <article
                        v-for="(v, i) in videoList"
                        :key="v.id"
                        v-reveal="(i % 4) * 80"
                        class="video-card"
                        :class="`v${i % 4}`"
                    >
                        <button
                            type="button"
                            class="video-media"
                            :aria-label="`${L('Play', 'Odtwórz')}: ${plain(v.title)}`"
                            @click="activeTrial = v"
                        >
                            <img
                                :src="
                                    sizedImage(
                                        v.thumbnail_url,
                                        520,
                                        PLACEHOLDER_IMAGE,
                                    )
                                "
                                :alt="plain(v.title)"
                                width="520"
                                height="325"
                                loading="lazy"
                                decoding="async"
                                @error="imgFallback"
                            />
                            <span class="shade" aria-hidden="true"></span>
                            <span
                                v-if="v.category !== categorySlug"
                                class="tag-cat"
                                >{{ categoryLabel(v.category) }}</span
                            >
                            <span v-else-if="v.is_trending" class="tag-trending"
                                ><PhFire weight="fill" />
                                {{ L('Trending', 'Na czasie') }}</span
                            >
                            <span class="tag-duration"
                                ><PhClock /> {{ v.duration || '0:35' }}</span
                            >
                            <span class="play" aria-hidden="true"
                                ><PhPlay weight="fill"
                            /></span>
                        </button>
                        <div class="video-body">
                            <h3>
                                {{
                                    plain(
                                        locale === 'pl' && v.title_pl
                                            ? v.title_pl
                                            : v.title,
                                    )
                                }}
                            </h3>
                            <p v-if="v.caption">{{ plain(v.caption) }}</p>
                            <button
                                type="button"
                                class="button button-outline button-small"
                                @click="activeTrial = v"
                            >
                                {{ L('Watch trial', 'Oglądaj') }}
                            </button>
                        </div>
                    </article>
                </div>
                <div v-if="hasMoreVideos || loadMoreError" class="more-wrap">
                    <button
                        type="button"
                        class="button more-btn"
                        :disabled="loadingVideos"
                        @click="loadMoreVideos"
                    >
                        <PhCircleNotch v-if="loadingVideos" class="spin" />
                        <PhPlus v-else weight="bold" />
                        {{
                            loadingVideos
                                ? L('Loading…', 'Ładowanie…')
                                : L('View more lessons', 'Zobacz więcej lekcji')
                        }}
                    </button>
                    <p v-if="loadMoreError" class="more-error" role="alert">
                        {{
                            L(
                                'Couldn’t load more lessons. Please try again.',
                                'Nie udało się wczytać lekcji. Spróbuj ponownie.',
                            )
                        }}
                    </p>
                </div>
            </section>

            <!-- Package spotlight: full-width, one card per package -->
            <section
                v-if="packages && packages.length"
                class="section-wrap pkg-block block"
            >
                <div v-reveal class="block-head">
                    <div>
                        <span class="eyebrow">{{
                            L(
                                'Your package for this topic',
                                'Pakiet dla tego tematu',
                            )
                        }}</span>
                        <h2>
                            {{ L('Ready to', 'Gotowy, by') }}
                            <span class="h-sticker is-yellow">{{
                                L('start speaking?', 'zacząć mówić?')
                            }}</span>
                        </h2>
                    </div>
                    <Link prefetch href="/services" class="text-link">{{
                        L('All packages', 'Wszystkie pakiety')
                    }}</Link>
                </div>

                <article
                    v-for="pkg in packages"
                    :key="pkg.id"
                    v-reveal
                    class="pkg-spot"
                >
                    <span class="soap p1" aria-hidden="true"></span>
                    <span class="soap p2" aria-hidden="true"></span>
                    <span class="pkg-dots" aria-hidden="true"></span>

                    <div class="pkg-info">
                        <div class="pkg-tags">
                            <span class="pkg-icon"
                                ><component
                                    :is="categoryIcon(pkg.category)"
                                    weight="duotone"
                            /></span>
                            <span class="pkg-level">{{ pkg.level }}</span>
                            <span v-if="pkg.featured" class="pkg-fav">{{
                                L('Student favourite', 'Ulubiony pakiet')
                            }}</span>
                        </div>
                        <h3>{{ pkgName(pkg) }}</h3>
                        <p>
                            {{
                                plain(
                                    locale === 'pl' && pkg.description_pl
                                        ? pkg.description_pl
                                        : pkg.description,
                                )
                            }}
                        </p>
                        <figure class="pkg-fun" aria-hidden="true">
                            <img
                                src="/images/fun/coach-england-tea.webp"
                                alt=""
                                width="520"
                                height="650"
                                loading="lazy"
                                decoding="async"
                            />
                            <img
                                src="/images/fun/coaches-pulling-faces.webp"
                                alt=""
                                width="520"
                                height="650"
                                loading="lazy"
                                decoding="async"
                            />
                            <figcaption>
                                {{
                                    L(
                                        'We can’t wait to meet you!',
                                        'Nie możemy się doczekać!',
                                    )
                                }}
                            </figcaption>
                        </figure>
                    </div>

                    <ul class="pkg-feats">
                        <li v-for="(feat, idx) in pkgFeatures(pkg)" :key="idx">
                            <span class="tick" aria-hidden="true"
                                ><PhCheck weight="bold"
                            /></span>
                            {{ plain(feat) }}
                        </li>
                    </ul>

                    <div class="pkg-buy">
                        <div class="pkg-price">
                            <span class="price-ring" aria-hidden="true"></span>
                            <strong>£{{ Number(pkg.price).toFixed(0) }}</strong>
                            <small>{{ pkg.unit }}</small>
                        </div>
                        <button
                            type="button"
                            class="button pkg-cart"
                            :class="{ added: addedPkg === pkg.id }"
                            @click="addPackage(pkg)"
                        >
                            <PhShoppingCartSimple weight="bold" />
                            {{
                                addedPkg === pkg.id
                                    ? L('Added to cart', 'Dodano!')
                                    : L('Add to cart', 'Dodaj do koszyka')
                            }}
                        </button>
                        <Link
                            prefetch
                            :href="`/package/${pkg.slug}`"
                            class="pkg-more"
                        >
                            {{
                                L(
                                    'View details & stories',
                                    'Szczegóły i relacje',
                                )
                            }}
                            <PhArrowRight weight="bold" />
                        </Link>
                    </div>
                </article>
            </section>

            <!-- Worksheets -->
            <section
                v-if="materials && materials.length"
                class="section-wrap block"
            >
                <div v-reveal class="block-head">
                    <div>
                        <span class="eyebrow">{{
                            L('Worksheets & guides', 'Materiały i poradniki')
                        }}</span>
                        <h2>
                            {{
                                L(
                                    'Practise at your own pace',
                                    'Ćwicz we własnym tempie',
                                )
                            }}
                        </h2>
                    </div>
                    <Link prefetch href="/services" class="text-link">{{
                        L('All worksheets', 'Wszystkie materiały')
                    }}</Link>
                </div>
                <div class="mat-grid">
                    <article
                        v-for="(m, i) in materials"
                        :key="m.id"
                        v-reveal="(i % 3) * 80"
                        v-spotlight
                        class="mat-card spotlight"
                    >
                        <div class="mat-top">
                            <span class="icon-chip"><PhFilePdf /></span>
                            <span class="mat-level">{{ m.level }}</span>
                        </div>
                        <Link
                            prefetch
                            :href="`/material/${m.slug}`"
                            class="mat-title"
                        >
                            {{
                                plain(
                                    locale === 'pl' && m.title_pl
                                        ? m.title_pl
                                        : m.title,
                                )
                            }}
                        </Link>
                        <p>
                            {{
                                plain(
                                    locale === 'pl' && m.description_pl
                                        ? m.description_pl
                                        : m.description,
                                )
                            }}
                        </p>
                        <blockquote
                            v-if="m.free_preview_text"
                            class="mat-excerpt"
                        >
                            <span>{{
                                L('Free excerpt', 'Darmowy fragment')
                            }}</span>
                            {{ m.free_preview_text }}
                        </blockquote>
                        <div class="mat-foot">
                            <strong>{{
                                Number(m.price) === 0
                                    ? L('Free', 'Gratis')
                                    : `£${Number(m.price).toFixed(2)}`
                            }}</strong>
                            <div class="mat-actions">
                                <Link
                                    prefetch
                                    :href="`/material/${m.slug}`"
                                    class="button button-outline button-tiny"
                                    >{{ L('Preview', 'Podgląd') }}</Link
                                >
                                <button
                                    type="button"
                                    class="button button-primary button-tiny"
                                    :class="{ added: addedId === m.id }"
                                    @click="downloadOrBuy(m)"
                                >
                                    <template v-if="Number(m.price) === 0">{{
                                        L('Download', 'Pobierz')
                                    }}</template>
                                    <template v-else-if="addedId === m.id">{{
                                        L('Added', 'Dodano')
                                    }}</template>
                                    <template v-else>{{
                                        L('Add to cart', 'Do koszyka')
                                    }}</template>
                                </button>
                            </div>
                        </div>
                    </article>
                </div>
            </section>

            <!-- CTA -->
            <section class="section-wrap cta-wrap">
                <div v-reveal class="cta-card">
                    <span class="cta-blob" aria-hidden="true"></span>
                    <span class="soap c1" aria-hidden="true"></span>
                    <span class="soap c2" aria-hidden="true"></span>
                    <span class="soap c3" aria-hidden="true"></span>
                    <span class="soap c4" aria-hidden="true"></span>
                    <span class="cta-ring r1" aria-hidden="true"></span>
                    <span class="cta-ring r2" aria-hidden="true"></span>
                    <span class="cta-dots" aria-hidden="true"></span>

                    <div class="cta-copy">
                        <span class="cta-eyebrow">{{
                            L(
                                '1-to-1 with a real coach',
                                'Indywidualnie z trenerką',
                            )
                        }}</span>
                        <h2>
                            {{
                                L('Want to practise this', 'Chcesz ćwiczyć to')
                            }}
                            <span class="cta-hl">{{
                                L('1-to-1?', 'indywidualnie?')
                            }}</span>
                        </h2>
                        <p>
                            {{
                                L(
                                    'Book a free 20-minute consultation with Mama Asia. No pressure, no grammar policing, just a friendly chat in English.',
                                    'Umów darmową 20-minutową konsultację z Mamą Asią. Bez stresu i bez oceniania, po prostu miła rozmowa po angielsku.',
                                )
                            }}
                        </p>
                        <div class="cta-actions">
                            <Link
                                v-magnetic
                                prefetch
                                href="/booking"
                                class="button cat-btn-yellow"
                                >{{
                                    L(
                                        'Book free consultation',
                                        'Umów konsultację',
                                    )
                                }}
                                <PhArrowRight weight="bold"
                            /></Link>
                            <Link
                                prefetch
                                href="/contact"
                                class="button cat-btn-white"
                                >{{
                                    L('Ask a question', 'Zadaj pytanie')
                                }}</Link
                            >
                        </div>
                    </div>

                    <div class="cta-art" aria-hidden="true">
                        <span class="cta-badge"
                            ><strong>{{ L('FREE', 'GRATIS') }}</strong
                            >20 min</span
                        >
                        <figure class="cta-coach k1">
                            <span class="cta-coach-blob"></span>
                            <img
                                src="/images/coaches/asia-cutout.webp"
                                alt=""
                                width="431"
                                height="620"
                                loading="lazy"
                                decoding="async"
                            />
                        </figure>
                        <figure class="cta-coach k2">
                            <span class="cta-coach-blob"></span>
                            <img
                                src="/images/coaches/co-coach-cutout.webp"
                                alt=""
                                width="493"
                                height="720"
                                loading="lazy"
                                decoding="async"
                            />
                        </figure>
                        <span class="cta-say">{{
                            L('See you soon!', 'Do zobaczenia!')
                        }}</span>
                    </div>
                </div>
            </section>
        </main>

        <!-- Trial modal -->
        <transition name="modal">
            <div
                v-if="activeTrial"
                class="modal-backdrop"
                role="dialog"
                aria-modal="true"
                @click.self="activeTrial = null"
            >
                <div class="modal">
                    <div class="modal-head">
                        <div>
                            <span class="eyebrow">{{
                                L('Free trial lesson', 'Darmowa lekcja')
                            }}</span>
                            <h4>
                                {{
                                    plain(
                                        locale === 'pl' && activeTrial.title_pl
                                            ? activeTrial.title_pl
                                            : activeTrial.title,
                                    )
                                }}
                            </h4>
                        </div>
                        <button
                            type="button"
                            class="modal-close"
                            :aria-label="L('Close', 'Zamknij')"
                            @click="activeTrial = null"
                        >
                            <PhX weight="bold" />
                        </button>
                    </div>
                    <MediaPlayer
                        :src="
                            activeTrial.trial_video_url ||
                            activeTrial.media_url
                        "
                        :poster="sizedImage(activeTrial.thumbnail_url, 960)"
                        autoplay
                        controls
                    />
                    <div class="modal-foot">
                        <p>
                            {{
                                L(
                                    'Enjoyed it? Book a full 1-to-1 session to master natural pronunciation.',
                                    'Podobało się? Zarezerwuj pełną lekcję 1:1.',
                                )
                            }}
                        </p>
                        <Link
                            prefetch
                            href="/booking"
                            class="button button-primary button-small"
                            @click="activeTrial = null"
                            >{{ L('Book free trial', 'Umów lekcję') }}</Link
                        >
                    </div>
                </div>
            </div>
        </transition>

        <CartDrawer />
        <WhatsAppBubble />
        <SiteFooter />
    </div>
</template>

<style scoped>
/* ---------- Hero ---------- */
.cat-hero {
    position: relative;
    isolation: isolate;
    z-index: 1;
    margin-top: -80px;
    padding: 150px 0 40px;
    background: var(--pink);
    color: #fff;
}

.cat-drip {
    position: absolute;
    top: calc(100% - 1px);
    left: 0;
    width: 100%;
    height: 90px;
    fill: var(--pink);
    pointer-events: none;
}

.cat-hero-grid {
    position: relative;
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    gap: 40px;
    align-items: center;
}

.cat-crumbs {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 18px;
    font-size: 13px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.8);
}

.cat-crumbs a {
    color: #fff;
    text-decoration: underline;
    text-underline-offset: 3px;
}
.cat-crumbs svg {
    font-size: 11px;
}

.cat-eyebrow {
    display: inline-block;
    padding: 8px 16px;
    border-radius: 999px;
    background: var(--yellow);
    color: var(--ink);
    font-size: 12.5px;
    font-weight: 900;
    letter-spacing: 1.2px;
    text-transform: uppercase;
    rotate: -3deg;
}

.cat-hero h1 {
    margin: 18px 0 16px;
    font-size: clamp(38px, 5.4vw, 70px);
    font-weight: 900;
    line-height: 1;
    letter-spacing: -2px;
    text-transform: uppercase;
}

.cat-hl {
    display: inline-block;
    margin-top: 8px;
    padding: 4px 16px 8px;
    border-radius: 16px;
    background: var(--ink);
    color: var(--yellow);
    rotate: -2deg;
}

.cat-hero-copy > p {
    max-width: 540px;
    margin: 0 0 24px;
    font-size: 17px;
    line-height: 1.6;
    color: rgba(255, 255, 255, 0.9);
}

.cat-stats {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin: 0 0 28px;
    padding: 0;
}

.cat-stats li {
    padding: 9px 16px;
    border-radius: 18px 18px 18px 4px;
    font-size: 14px;
    font-weight: 700;
    box-shadow: 0 8px 18px -10px rgba(80, 0, 40, 0.6);
}

.cat-stats strong {
    font-size: 18px;
    font-weight: 900;
    margin-right: 3px;
}
.st-yellow {
    background: var(--yellow);
    color: var(--ink);
    rotate: -2deg;
}
.st-white {
    background: #fff;
    color: var(--ink);
    rotate: 1.5deg;
}
.st-white strong {
    color: var(--pink);
}
.st-ink {
    background: var(--ink);
    color: #fff;
    rotate: -1deg;
}
.st-ink strong {
    color: var(--yellow);
}

.cat-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.cat-btn-yellow,
.cat-btn-white {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border: 2.5px solid var(--ink);
    box-shadow: 0 5px 0 var(--ink);
    font-weight: 900;
    transition:
        translate 0.2s var(--ease-out),
        box-shadow 0.2s var(--ease-out);
}

.cat-btn-yellow {
    background: var(--yellow);
    color: var(--ink);
}
.cat-btn-white {
    background: #fff;
    color: var(--ink);
}

.cat-btn-yellow:hover,
.cat-btn-white:hover {
    translate: 0 -3px;
    box-shadow: 0 8px 0 var(--ink);
}

/* art: coach rising out of a liquid blob */
.cat-hero-art {
    position: relative;
    height: 440px;
    display: grid;
    place-items: end center;
}

.hero-blob,
.hero-ring {
    position: absolute;
    left: 50%;
    bottom: 4%;
    translate: -50% 0;
}

.hero-blob {
    z-index: 0;
    width: 86%;
    aspect-ratio: 1 / 1.02;
    background: var(--yellow);
    box-shadow: inset -18px -24px 0 rgba(230, 161, 0, 0.35);
    animation: liquid 11s ease-in-out infinite;
}

.hero-ring {
    z-index: 0;
    width: 100%;
    aspect-ratio: 1;
    border: 3px dashed rgba(255, 255, 255, 0.7);
    animation: liquid 15s ease-in-out infinite reverse;
}

.hero-coach {
    position: absolute;
    z-index: 1;
    left: 50%;
    bottom: 0;
    translate: -50% 0;
    height: 92%;
    max-width: 100%;
    object-fit: contain;
    object-position: bottom;
    width: auto;
    filter: drop-shadow(0 18px 24px rgba(80, 0, 40, 0.35));
    -webkit-mask-image: linear-gradient(180deg, #000 72%, transparent 97%);
    mask-image: linear-gradient(180deg, #000 72%, transparent 97%);
}

.hero-icon {
    position: absolute;
    z-index: 2;
    left: 4%;
    bottom: 18%;
    width: 74px;
    height: 74px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: #fff;
    color: var(--pink);
    font-size: 36px;
    border: 3px solid var(--ink);
    box-shadow: 0 5px 0 var(--ink);
    rotate: -10deg;
}

.hero-say {
    position: absolute;
    z-index: 2;
    top: 6%;
    right: 0;
    padding: 12px 18px;
    border-radius: 20px 20px 20px 4px;
    background: #fff;
    color: var(--pink);
    font-size: 17px;
    font-weight: 900;
    rotate: 6deg;
    box-shadow: 0 12px 24px -10px rgba(80, 0, 40, 0.5);
}

@keyframes liquid {
    0%,
    100% {
        border-radius: 64% 36% 27% 73% / 55% 30% 70% 45%;
    }
    25% {
        border-radius: 33% 67% 70% 30% / 64% 28% 72% 36%;
    }
    50% {
        border-radius: 72% 28% 45% 55% / 34% 62% 38% 66%;
    }
    75% {
        border-radius: 38% 62% 30% 70% / 70% 46% 54% 30%;
    }
}

/* glossy soap bubbles */
.soap {
    position: absolute;
    z-index: 0;
    border-radius: 50%;
    pointer-events: none;
    background:
        radial-gradient(
            circle at 30% 26%,
            rgba(255, 255, 255, 1) 0 7%,
            rgba(255, 255, 255, 0) 14%
        ),
        radial-gradient(
            circle at 70% 78%,
            rgba(255, 255, 255, 0.5) 0 3%,
            rgba(255, 255, 255, 0) 7%
        ),
        radial-gradient(
            circle at 50% 50%,
            rgba(255, 255, 255, 0) 56%,
            rgba(255, 255, 255, 0.3) 66%,
            rgba(186, 230, 255, 0.7) 74%,
            rgba(255, 220, 90, 0.65) 82%,
            rgba(255, 255, 255, 1) 90%,
            rgba(255, 255, 255, 0) 93%
        );
    animation: soap-float 9s ease-in-out infinite;
}

@keyframes soap-float {
    0%,
    100% {
        translate: 0 0;
    }
    50% {
        translate: 6px -16px;
    }
}

.soap.h1 {
    width: 340px;
    height: 340px;
    top: 60px;
    left: 38%;
}
.soap.h2 {
    width: 180px;
    height: 180px;
    bottom: 10px;
    left: 0%;
    animation-delay: -3s;
}
.soap.h3 {
    width: 240px;
    height: 240px;
    top: 34%;
    right: -2%;
    animation-delay: -6s;
    z-index: 2;
}

.hero-dots {
    position: absolute;
    z-index: 0;
    right: 34%;
    bottom: 30px;
    width: 200px;
    height: 130px;
    background: radial-gradient(
            circle,
            rgba(255, 210, 31, 0.9) 0 6px,
            transparent 7px
        )
        0 0 / 28px 28px;
    -webkit-mask-image: radial-gradient(closest-side, #000 45%, transparent);
    mask-image: radial-gradient(closest-side, #000 45%, transparent);
    rotate: -12deg;
}

.h-sticker {
    display: inline-block;
    padding: 0 12px 4px;
    border-radius: 12px;
    background: var(--pink);
    color: #fff;
    rotate: -2deg;
}

.h-sticker.is-yellow {
    background: var(--yellow);
    color: var(--ink);
    box-shadow: 0 5px 0 var(--ink);
}

.block {
    padding: 32px 0 56px;
}

.stories-wrap {
    padding-top: 120px;
}

#videos {
    padding-top: 48px;
    scroll-margin-top: 20px;
}

.block-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 24px;
}

.block-head h2 {
    margin: 10px 0 0;
    font-size: clamp(26px, 3vw, 34px);
    font-weight: 900;
    letter-spacing: -1px;
}

.text-link {
    font-size: 14px;
    font-weight: 800;
    color: var(--pink);
    background: linear-gradient(currentColor, currentColor) 0 100% / 0 2px
        no-repeat;
    transition: background-size 0.35s var(--ease-out);
}

.text-link:hover {
    background-size: 100% 2px;
}

/* Video cards */
.video-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 24px;
}

.video-card {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #fff;
    border: 2.5px solid var(--ink);
    border-radius: 24px;
    box-shadow: 0 6px 0 var(--ink);
    transition:
        rotate 0.4s var(--ease-out),
        translate 0.4s var(--ease-out),
        box-shadow 0.4s var(--ease-out);
}

.video-card.v0 {
    rotate: -1.5deg;
}
.video-card.v1 {
    rotate: 1deg;
    background: var(--yellow);
}
.video-card.v2 {
    rotate: -0.8deg;
}
.video-card.v3 {
    rotate: 1.5deg;
    background: var(--yellow);
}

.video-card:hover {
    rotate: 0deg;
    translate: 0 -8px;
    box-shadow: 0 12px 0 var(--ink);
}

.video-card .button {
    border: 2px solid var(--ink);
    background: var(--ink);
    color: #fff;
}

.video-card .button:hover {
    background: var(--pink);
    border-color: var(--pink);
}

.video-media {
    position: relative;
    display: block;
    border-bottom: 2.5px solid var(--ink) !important;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    border: 0;
    padding: 0;
    background: #1d1a21;
    cursor: pointer;
}

.video-media img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition:
        transform 0.7s var(--ease-out),
        opacity 0.6s;
}

.video-card:hover .video-media img {
    transform: scale(1.06);
}

.shade {
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, transparent 45%, rgba(0, 0, 0, 0.5));
}

.tag-trending,
.tag-duration {
    position: absolute;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 11.5px;
    font-weight: 800;
    color: #fff;
}

.tag-trending {
    top: 12px;
    left: 12px;
    background: var(--yellow);
    color: var(--ink);
    border: 2px solid var(--ink);
    rotate: -4deg;
}

.tag-duration {
    right: 12px;
    bottom: 12px;
    background: rgba(0, 0, 0, 0.55);
    backdrop-filter: blur(6px);
}

.play {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 56px;
    height: 56px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--pink);
    color: #fff;
    font-size: 22px;
    border: 3px solid #fff;
    transform: translate(-50%, -50%);
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.3);
    transition:
        transform 0.4s var(--ease-spring),
        background-color 0.2s,
        color 0.2s;
}

.video-card:hover .play {
    transform: translate(-50%, -50%) scale(1.15) rotate(-8deg);
    background: var(--yellow);
    color: var(--ink);
}

.video-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding: 18px 20px 20px;
}

.video-body h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 800;
    line-height: 1.35;
}

.video-body p {
    flex: 1;
    margin: 0 0 6px;
    font-size: 13.5px;
    line-height: 1.55;
    color: rgba(23, 21, 27, 0.7);
}

/* ---------- Package spotlight (full row) ---------- */
.pkg-block {
    padding-top: 40px;
}

.pkg-spot {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    display: grid;
    grid-template-columns: 1.15fr 1fr 290px;
    gap: 36px;
    align-items: center;
    padding: 40px 44px;
    border-radius: 32px;
    background:
        radial-gradient(
            520px 300px at 0% 0%,
            rgba(255, 255, 255, 0.45),
            transparent 60%
        ),
        var(--yellow);
    border: 3px solid var(--ink);
    box-shadow: 0 10px 0 var(--ink);
}

.pkg-spot + .pkg-spot {
    margin-top: 28px;
}

.soap.p1 {
    width: 300px;
    height: 300px;
    top: -90px;
    left: 40%;
}
.soap.p2 {
    width: 160px;
    height: 160px;
    bottom: 0;
    left: 32%;
    animation-delay: -4s;
}

.pkg-dots {
    position: absolute;
    z-index: -1;
    right: 250px;
    top: -10px;
    width: 220px;
    height: 140px;
    background: radial-gradient(
            circle,
            rgba(224, 6, 122, 0.5) 0 6px,
            transparent 7px
        )
        0 0 / 28px 28px;
    -webkit-mask-image: radial-gradient(closest-side, #000 45%, transparent);
    mask-image: radial-gradient(closest-side, #000 45%, transparent);
}

.pkg-tags {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
}

.pkg-icon {
    width: 58px;
    height: 58px;
    display: grid;
    place-items: center;
    border-radius: 46% 54% 40% 60% / 55% 45% 55% 45%;
    background: var(--pink);
    color: #fff;
    font-size: 28px;
    border: 2.5px solid var(--ink);
    rotate: -8deg;
}

.pkg-level,
.pkg-fav {
    padding: 6px 12px;
    border-radius: 999px;
    font-size: 12.5px;
    font-weight: 900;
}

.pkg-level {
    background: var(--ink);
    color: var(--yellow);
}
.pkg-fav {
    background: #fff;
    color: var(--pink);
    border: 2px solid var(--ink);
    rotate: 3deg;
}

.pkg-info h3 {
    margin: 18px 0 10px;
    font-size: clamp(26px, 2.8vw, 38px);
    font-weight: 900;
    line-height: 1.05;
    letter-spacing: -1px;
    color: var(--ink);
}

.pkg-info > p {
    margin: 0;
    font-size: 15.5px;
    line-height: 1.6;
    color: rgba(23, 21, 27, 0.78);
}

.pkg-fun {
    display: flex;
    align-items: center;
    margin: 22px 0 0;
}

.pkg-fun img {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid #fff;
    box-shadow: 0 0 0 2.5px var(--ink);
}

.pkg-fun img + img {
    margin-left: -14px;
}

.pkg-fun figcaption {
    position: relative;
    margin-left: 16px;
    padding: 8px 14px;
    border-radius: 16px 16px 16px 4px;
    background: #fff;
    color: var(--pink);
    font-size: 14px;
    font-weight: 900;
    rotate: -3deg;
}

.pkg-feats {
    list-style: none;
    display: grid;
    gap: 10px;
    margin: 0;
    padding: 22px;
    border-radius: 24px;
    background: #fff;
    border: 2.5px solid var(--ink);
    rotate: 1deg;
}

.pkg-feats li {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-size: 14.5px;
    font-weight: 700;
    line-height: 1.45;
    color: var(--ink);
}

.pkg-feats .tick {
    flex: none;
    width: 22px;
    height: 22px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--pink);
    color: #fff;
    font-size: 12px;
}

.pkg-feats li:nth-child(even) .tick {
    background: var(--yellow);
    color: var(--ink);
    box-shadow: inset 0 0 0 2px var(--ink);
}

.pkg-buy {
    display: grid;
    justify-items: center;
    gap: 16px;
    text-align: center;
}

.pkg-price {
    position: relative;
    width: 170px;
    height: 170px;
    display: grid;
    place-content: center;
    border-radius: 50%;
    background: var(--pink);
    color: #fff;
    border: 3px solid var(--ink);
    box-shadow: 0 6px 0 var(--ink);
    rotate: -6deg;
}

.pkg-price strong {
    font-size: 54px;
    font-weight: 900;
    line-height: 1;
    letter-spacing: -2px;
}

.pkg-price small {
    font-size: 14px;
    font-weight: 800;
    color: var(--yellow);
}

.price-ring {
    position: absolute;
    inset: -14px;
    border-radius: 50%;
    border: 3px dashed var(--ink);
    animation: spin 24s linear infinite;
}

@keyframes spin {
    to {
        rotate: 360deg;
    }
}

.pkg-cart {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    background: var(--ink);
    color: #fff;
    border: 2.5px solid var(--ink);
    box-shadow: 0 5px 0 var(--pink);
    font-weight: 900;
    transition:
        translate 0.2s var(--ease-out),
        box-shadow 0.2s var(--ease-out),
        background-color 0.2s;
}

.pkg-cart:hover {
    translate: 0 -3px;
    box-shadow: 0 8px 0 var(--pink);
}

.pkg-cart.added {
    background: var(--pink);
    border-color: var(--pink);
    box-shadow: 0 5px 0 var(--ink);
}

.pkg-more {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    font-weight: 900;
    color: var(--ink);
    text-decoration: underline;
    text-decoration-thickness: 2px;
    text-underline-offset: 4px;
}

.pkg-more:hover {
    color: var(--pink);
}

/* Worksheet cards */
.mat-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
}

.mat-card {
    display: flex;
    flex-direction: column;
    padding: 22px;
    background: #fff;
    border: 1px solid var(--line);
    border-radius: 20px;
    transition:
        transform 0.45s var(--ease-out),
        box-shadow 0.45s var(--ease-out);
}

.mat-card:hover {
    transform: translateY(-6px);
    box-shadow: var(--shadow-lg);
}

.mat-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
}

.mat-level {
    padding: 4px 10px;
    border-radius: 20px;
    background: var(--surface);
    border: 1px solid var(--line);
    font-size: 11.5px;
    font-weight: 800;
}

.mat-title {
    font-size: 16px;
    font-weight: 800;
    line-height: 1.35;
    color: var(--ink);
    transition: color 0.2s;
}

.mat-title:hover {
    color: var(--pink);
}

.mat-card p {
    flex: 1;
    margin: 8px 0 14px;
    font-size: 13.5px;
    line-height: 1.55;
    color: var(--muted);
}

.mat-excerpt {
    margin: 0 0 16px;
    padding: 12px 14px;
    border-left: 3px solid var(--yellow);
    border-radius: 0 12px 12px 0;
    background: var(--surface);
    font-size: 12.5px;
    line-height: 1.55;
    color: var(--ink-2);
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.mat-excerpt span {
    display: block;
    margin-bottom: 4px;
    font-size: 10.5px;
    font-weight: 800;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: var(--success);
}

.mat-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding-top: 14px;
    border-top: 1px solid var(--line);
}

.mat-foot strong {
    font-size: 18px;
    font-weight: 900;
}

.mat-actions {
    display: flex;
    gap: 6px;
}

.added {
    background: var(--success) !important;
}

/* CTA */
.cta-wrap {
    padding: 40px 0 110px;
}

.cta-card {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    align-items: center;
    gap: 24px;
    min-height: 400px;
    padding: 52px 0 0 56px;
    border-radius: 36px;
    background: var(--pink);
    color: #fff;
    border: 3px solid var(--ink);
    box-shadow: 0 10px 0 var(--ink);
}

.cta-blob {
    position: absolute;
    z-index: -1;
    width: 520px;
    aspect-ratio: 1;
    right: -120px;
    bottom: -220px;
    background: var(--yellow);
    animation: liquid 12s ease-in-out infinite;
}

.cta-ring {
    position: absolute;
    z-index: -1;
    border-radius: 50%;
    pointer-events: none;
}

.cta-ring.r1 {
    width: 180px;
    height: 180px;
    left: -60px;
    bottom: -70px;
    border: 3px dashed rgba(255, 255, 255, 0.6);
    animation: spin 30s linear infinite;
}
.cta-ring.r2 {
    width: 70px;
    height: 70px;
    left: 44%;
    top: 22px;
    border: 3px solid var(--yellow);
}

.cta-dots {
    position: absolute;
    z-index: -1;
    left: 34%;
    bottom: 20px;
    width: 200px;
    height: 120px;
    background: radial-gradient(
            circle,
            rgba(255, 210, 31, 0.9) 0 6px,
            transparent 7px
        )
        0 0 / 28px 28px;
    -webkit-mask-image: radial-gradient(closest-side, #000 45%, transparent);
    mask-image: radial-gradient(closest-side, #000 45%, transparent);
    rotate: 12deg;
}

.soap.c1 {
    width: 290px;
    height: 290px;
    top: -80px;
    left: 24%;
}
.soap.c2 {
    width: 160px;
    height: 160px;
    bottom: 10px;
    left: 0%;
    animation-delay: -4s;
}
.soap.c3 {
    width: 210px;
    height: 210px;
    top: 10px;
    right: 3%;
    animation-delay: -2s;
    z-index: 3;
}
.soap.c4 {
    width: 120px;
    height: 120px;
    top: 44%;
    left: 52%;
    animation-delay: -6s;
}

.cta-copy {
    position: relative;
    padding-bottom: 52px;
}

.cta-eyebrow {
    display: inline-block;
    padding: 8px 16px;
    border-radius: 999px;
    background: var(--ink);
    color: var(--yellow);
    font-size: 12.5px;
    font-weight: 900;
    letter-spacing: 1px;
    text-transform: uppercase;
    rotate: -3deg;
}

.cta-card h2 {
    margin: 18px 0 14px;
    font-size: clamp(32px, 4.2vw, 54px);
    font-weight: 900;
    line-height: 1.02;
    letter-spacing: -1.6px;
    text-transform: uppercase;
}

.cta-hl {
    display: inline-block;
    margin-top: 6px;
    padding: 2px 14px 6px;
    border-radius: 14px;
    background: var(--yellow);
    color: var(--ink);
    rotate: -2deg;
    box-shadow: 0 5px 0 var(--ink);
}

.cta-card p {
    max-width: 500px;
    margin: 0 0 26px;
    font-size: 16.5px;
    line-height: 1.6;
    color: rgba(255, 255, 255, 0.92);
}

.cta-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.cta-art {
    position: relative;
    align-self: end;
    height: 360px;
}

.cta-coach {
    position: absolute;
    bottom: 0;
    margin: 0;
    display: grid;
    place-items: end center;
}

.cta-coach img {
    position: relative;
    z-index: 1;
    height: 100%;
    width: auto;
    filter: drop-shadow(0 14px 20px rgba(80, 0, 40, 0.35));
    -webkit-mask-image: linear-gradient(180deg, #000 80%, transparent);
    mask-image: linear-gradient(180deg, #000 80%, transparent);
}

.cta-coach.k1 {
    left: 0;
    width: 52%;
    height: 86%;
}
.cta-coach.k2 {
    right: 4%;
    width: 52%;
    height: 74%;
}

.cta-coach-blob {
    position: absolute;
    left: 50%;
    bottom: 6%;
    translate: -50% 0;
    width: 120%;
    aspect-ratio: 1;
    animation: liquid 10s ease-in-out infinite;
}

.k1 .cta-coach-blob {
    background: #fff;
}
.k2 .cta-coach-blob {
    background: var(--pink);
    border: 3px solid #fff;
    animation-delay: -4s;
}

.cta-badge {
    position: absolute;
    z-index: 3;
    top: 0;
    left: 38%;
    width: 96px;
    height: 96px;
    display: grid;
    place-content: center;
    text-align: center;
    border-radius: 50%;
    background: var(--ink);
    color: #fff;
    font-size: 13px;
    font-weight: 800;
    line-height: 1.1;
    box-shadow: 0 0 0 4px var(--yellow);
    rotate: 12deg;
    animation: wobble 3s ease-in-out infinite;
}

.cta-badge strong {
    font-size: 22px;
    font-weight: 900;
    color: var(--yellow);
}

@keyframes wobble {
    0%,
    100% {
        rotate: 12deg;
        scale: 1;
    }
    50% {
        rotate: -4deg;
        scale: 1.08;
    }
}

.cta-say {
    position: absolute;
    z-index: 3;
    top: 18%;
    right: 2%;
    padding: 10px 16px;
    border-radius: 18px 18px 4px 18px;
    background: #fff;
    color: var(--pink);
    font-size: 15px;
    font-weight: 900;
    rotate: 7deg;
    box-shadow: 0 10px 20px -8px rgba(80, 0, 40, 0.5);
}

/* Load more lessons */
.more-wrap {
    display: grid;
    justify-items: center;
    gap: 10px;
    margin-top: 40px;
}

.more-btn {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 15px 30px;
    font-size: 16px;
    font-weight: 900;
    background: var(--pink);
    color: #fff;
    border: 2.5px solid var(--ink);
    box-shadow: 0 6px 0 var(--ink);
    rotate: -1deg;
    transition:
        translate 0.2s var(--ease-out),
        box-shadow 0.2s var(--ease-out),
        rotate 0.2s;
}

.more-btn:hover:not(:disabled) {
    translate: 0 -3px;
    rotate: 0deg;
    box-shadow: 0 9px 0 var(--ink);
}

.more-btn:disabled {
    opacity: 0.75;
    cursor: progress;
}

.more-error {
    margin: 0;
    font-size: 14px;
    font-weight: 700;
    color: var(--pink);
}

.spin {
    animation: spin 1s linear infinite;
}

.tag-cat {
    position: absolute;
    top: 12px;
    left: 12px;
    max-width: calc(100% - 24px);
    padding: 4px 10px;
    border-radius: 20px;
    background: #fff;
    color: var(--ink);
    border: 2px solid var(--ink);
    font-size: 11.5px;
    font-weight: 800;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    rotate: -3deg;
}

/* Modal */
.modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: grid;
    place-items: center;
    padding: 16px;
    background: rgba(15, 12, 19, 0.82);
    backdrop-filter: blur(8px);
}

.modal {
    width: 100%;
    max-width: 760px;
    overflow: hidden;
    border-radius: 22px;
    background: #fff;
    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.45);
}

.modal-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 16px 20px;
}

.modal-head h4 {
    margin: 4px 0 0;
    font-size: 17px;
    font-weight: 900;
}

.modal-close {
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: var(--surface);
    cursor: pointer;
    transition:
        transform 0.35s var(--ease-spring),
        background-color 0.2s;
}

.modal-close:hover {
    transform: rotate(90deg);
    background: var(--pink-soft);
    color: var(--pink);
}

.modal video {
    display: block;
    width: 100%;
    max-height: 440px;
    background: #000;
}

.modal-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    padding: 16px 20px;
    background: var(--surface);
}

.modal-foot p {
    margin: 0;
    max-width: 440px;
    font-size: 13px;
    color: var(--muted);
}

.modal-enter-active,
.modal-leave-active {
    transition: opacity 0.3s;
}

.modal-enter-active .modal,
.modal-leave-active .modal {
    transition: transform 0.4s var(--ease-out);
}

.modal-enter-from,
.modal-leave-to {
    opacity: 0;
}

.modal-enter-from .modal,
.modal-leave-to .modal {
    transform: translateY(24px) scale(0.97);
}

@media (max-width: 1050px) {
    .video-grid,
    .mat-grid {
        grid-template-columns: repeat(2, 1fr);
    }

    .pkg-spot {
        grid-template-columns: 1fr 1fr;
    }

    .pkg-buy {
        grid-column: 1 / -1;
        grid-template-columns: auto 1fr;
        justify-items: start;
        align-items: center;
        column-gap: 36px;
        text-align: left;
    }

    .pkg-price {
        grid-row: span 2;
    }
}

@media (max-width: 860px) {
    .cta-card {
        grid-template-columns: 1fr;
        padding: 40px 28px 0;
    }
    .cta-copy {
        padding-bottom: 0;
    }
    .cta-art {
        height: 300px;
        max-width: 420px;
        width: 100%;
        margin: 0 auto;
    }
    .cat-hero-grid {
        grid-template-columns: 1fr;
        gap: 10px;
    }
    .cat-hero-art {
        height: 360px;
        max-width: 420px;
        width: 100%;
        margin: 0 auto;
    }
}

@media (prefers-reduced-motion: reduce) {
    .hero-blob,
    .hero-ring,
    .soap,
    .price-ring,
    .cta-blob,
    .cta-ring,
    .cta-coach-blob,
    .cta-badge,
    .spin {
        animation: none;
    }
}

@media (max-width: 640px) {
    .video-grid,
    .mat-grid {
        grid-template-columns: 1fr;
    }

    .block-head {
        flex-direction: column;
        align-items: flex-start;
    }

    .cat-hero {
        padding: 130px 0 24px;
    }
    .cta-badge {
        left: 2%;
        top: 4px;
        width: 84px;
        height: 84px;
    }
    .cta-say {
        top: 4%;
    }
    .cat-drip {
        height: 50px;
    }
    .cat-hero-art {
        height: 320px;
    }
    .hero-icon {
        width: 58px;
        height: 58px;
        font-size: 28px;
    }
    .hero-say {
        font-size: 14px;
    }
    .soap.h1 {
        left: 62%;
        top: 70px;
        width: 190px;
        height: 190px;
    }
    .soap.h2 {
        width: 130px;
        height: 130px;
        left: -4%;
        bottom: 20px;
    }
    .soap.h3 {
        width: 140px;
        height: 140px;
        top: auto;
        bottom: 14px;
        right: -6%;
        z-index: 0;
    }
    .hero-dots {
        display: none;
    }
    .stories-wrap {
        padding-top: 70px;
    }
    #videos {
        padding-top: 32px;
    }

    .pkg-spot {
        grid-template-columns: 1fr;
        padding: 28px 22px;
        gap: 26px;
    }

    .pkg-buy {
        grid-template-columns: 1fr;
        justify-items: center;
        text-align: center;
    }

    .pkg-price {
        grid-row: auto;
        width: 150px;
        height: 150px;
    }
    .pkg-price strong {
        font-size: 46px;
    }
    .pkg-dots {
        display: none;
    }
}
</style>
