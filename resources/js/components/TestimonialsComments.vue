<script setup>
import {
    ref,
    computed,
    onMounted,
    onBeforeUnmount,
    watch,
    nextTick,
} from 'vue';
import {
    PhStar as Star,
    PhQuotes as Quote,
    PhCaretLeft as ChevronLeft,
    PhCaretRight as ChevronRight,
    PhPencilLine as PenLine,
    PhCircleNotch as LoaderCircle,
    PhCheckCircle as CircleCheck,
    PhWarningCircle as CircleAlert,
} from '@phosphor-icons/vue';
import { useTranslations } from '../composables/useTranslations';

const props = defineProps({
    testimonials: {
        type: Array,
        default: () => [],
    },
    initialComments: {
        type: Array,
        default: () => [],
    },
    commentableType: {
        type: String,
        default: 'home',
    },
    commentableId: {
        type: [Number, String],
        default: null,
    },
    // When set, the feed shows only this many latest comments (no "Show more").
    feedLimit: {
        type: Number,
        default: null,
    },
});

const { locale } = useTranslations();
const L = (en, pl) => (locale.value === 'pl' ? pl : en);

/* ------------------------------------------------------------------
   Data
------------------------------------------------------------------- */
// Shown only when there are no real reviews yet (replace with real student quotes).
const fallbackTestimonials = [
    {
        id: 'f1',
        name: 'Ania K.',
        location: 'Warszawa',
        rating: 5,
        quote_pl:
            'Lekcje z English Mama pozwoliły mi wreszcie zacząć mówić w pracy w Londynie bez paraliżu!',
        quote_en:
            'Lessons with English Mama finally let me speak up at work in London without freezing!',
    },
    {
        id: 'f2',
        name: 'Mateusz P.',
        location: 'Kraków',
        rating: 5,
        quote_pl:
            'Super energia, zero szkolnego nudziarstwa. Krótkie filmiki na Instagramie to złoto.',
        quote_en:
            'Great energy and nothing like boring school lessons. The short Instagram videos are gold.',
    },
    {
        id: 'f3',
        name: 'Kasia W.',
        location: 'Gdańsk',
        rating: 5,
        quote_pl:
            'Wreszcie ktoś wytłumaczył mi różnicę między Present Perfect a Past Simple po ludzku.',
        quote_en:
            'Finally someone explained Present Perfect vs Past Simple in a way that makes sense.',
    },
];

const commentsList = ref(props.initialComments.map((c) => ({ ...c })));

const quoteOf = (item) =>
    (locale.value === 'pl' ? item.quote_pl : item.quote_en) ||
    item.quote ||
    item.content ||
    item.message ||
    '';

// Featured carousel: explicit testimonials prop → best real reviews → fallback set.
const featured = computed(() => {
    if (props.testimonials.length) {
        return props.testimonials;
    }
    const real = commentsList.value
        .filter((c) => (c.rating || 5) >= 4 && (c.content || '').length >= 60)
        .sort((a, b) => (b.likes || 0) - (a.likes || 0))
        .slice(0, 6);
    return real.length ? real : fallbackTestimonials;
});

// Rating summary is computed from the reviews actually shown on the page.
const ratedItems = computed(() => {
    const source = commentsList.value.length
        ? commentsList.value
        : featured.value;
    return source.filter((c) => c.rating);
});
const reviewCount = computed(() => ratedItems.value.length);
const averageRating = computed(() => {
    if (!reviewCount.value) return 0;
    const sum = ratedItems.value.reduce((acc, c) => acc + Number(c.rating), 0);
    return Math.round((sum / reviewCount.value) * 10) / 10;
});
const distribution = computed(() =>
    [5, 4, 3, 2, 1].map((stars) => {
        const count = ratedItems.value.filter(
            (c) => Number(c.rating) === stars,
        ).length;
        return {
            stars,
            count,
            pct: reviewCount.value
                ? Math.round((count / reviewCount.value) * 100)
                : 0,
        };
    }),
);

/* ------------------------------------------------------------------
   Helpers
------------------------------------------------------------------- */
const initials = (name = '') =>
    name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p.charAt(0).toUpperCase())
        .join('') || '?';

// Stable, on-brand avatar colour per name
const avatarPalette = [
    ['#e0067a', '#ff5fae'],
    ['#17151b', '#4a4252'],
    ['#e6a100', '#ffd21f'],
    ['#7a2fd0', '#b57bff'],
    ['#0f8f6b', '#3ccf9e'],
];
const avatarStyle = (name = '') => {
    let h = 0;
    for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const [a, b] = avatarPalette[h % avatarPalette.length];
    return { background: `linear-gradient(135deg, ${a}, ${b})` };
};

const relativeTime = (item) => {
    if (item.time) return item.time;
    if (!item.created_at) return L('Just now', 'Przed chwilą');
    const diff = (new Date(item.created_at).getTime() - Date.now()) / 1000;
    const units = [
        ['year', 31536000],
        ['month', 2592000],
        ['week', 604800],
        ['day', 86400],
        ['hour', 3600],
        ['minute', 60],
    ];
    const rtf = new Intl.RelativeTimeFormat(
        locale.value === 'pl' ? 'pl' : 'en-GB',
        { numeric: 'auto' },
    );
    for (const [unit, secs] of units) {
        if (Math.abs(diff) >= secs)
            return rtf.format(Math.round(diff / secs), unit);
    }
    return L('Just now', 'Przed chwilą');
};

const csrfToken = () =>
    document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute('content') || '';

/* ------------------------------------------------------------------
   Carousel (auto-advance, pause on hover/focus, swipe, keyboard)
------------------------------------------------------------------- */
const AUTOPLAY_MS = 7000;
const current = ref(0);
const direction = ref('next');
const paused = ref(false);
const progressKey = ref(0);
let timer = null;

const go = (idx, dir) => {
    const n = featured.value.length;
    if (!n) return;
    direction.value = dir || (idx > current.value ? 'next' : 'prev');
    current.value = (idx + n) % n;
    restart();
};
const next = () => go(current.value + 1, 'next');
const prev = () => go(current.value - 1, 'prev');

const stop = () => {
    if (timer) {
        clearInterval(timer);
        timer = null;
    }
};
const restart = () => {
    stop();
    progressKey.value++;
    const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (featured.value.length > 1 && !reduced) {
        timer = setInterval(() => {
            if (!paused.value && !document.hidden) {
                direction.value = 'next';
                current.value = (current.value + 1) % featured.value.length;
                progressKey.value++;
            }
        }, AUTOPLAY_MS);
    }
};

watch(
    () => featured.value.length,
    (n) => {
        if (current.value >= n) current.value = 0;
    },
);

let touchX = null;
const onTouchStart = (e) => {
    touchX = e.touches[0].clientX;
};
const onTouchEnd = (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
    touchX = null;
};

onMounted(restart);
onBeforeUnmount(stop);

/* ------------------------------------------------------------------
   Review form
------------------------------------------------------------------- */
const name = ref('');
const email = ref('');
const message = ref('');
const rating = ref(5);
const hoverRating = ref(0);
const isSubmitting = ref(false);
const status = ref(null); // { type: 'success' | 'error', text }
const formRef = ref(null);
const nameInput = ref(null);

const ratingLabels = computed(() => ({
    1: L('Poor', 'Słabo'),
    2: L('Fair', 'Przeciętnie'),
    3: L('Good', 'Dobrze'),
    4: L('Very good', 'Bardzo dobrze'),
    5: L('Excellent', 'Doskonale'),
}));

const focusForm = async () => {
    formRef.value?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    await nextTick();
    nameInput.value?.focus({ preventScroll: true });
};

const submitComment = async () => {
    if (!name.value.trim() || !message.value.trim() || isSubmitting.value)
        return;

    isSubmitting.value = true;
    status.value = null;

    try {
        const res = await fetch('/api/comments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrfToken(),
            },
            body: JSON.stringify({
                name: name.value.trim(),
                email: email.value.trim() || null,
                content: message.value.trim(),
                rating: rating.value,
                commentable_type: props.commentableType,
                commentable_id: props.commentableId,
            }),
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok || !data.success) {
            const firstError = data.errors
                ? Object.values(data.errors)[0]?.[0]
                : null;
            throw new Error(
                firstError ||
                    (res.status === 419
                        ? L(
                              'Your session expired. Please refresh the page and try again.',
                              'Sesja wygasła. Odśwież stronę i spróbuj ponownie.',
                          )
                        : res.status === 429
                          ? L(
                                'Too many attempts. Please wait a minute.',
                                'Zbyt wiele prób. Odczekaj chwilę.',
                            )
                          : L(
                                'Something went wrong. Please try again.',
                                'Coś poszło nie tak. Spróbuj ponownie.',
                            )),
            );
        }

        commentsList.value.unshift(data.comment);
        status.value = {
            type: 'success',
            text: L(
                'Thank you! Your review is now live.',
                'Dziękujemy! Twoja opinia została opublikowana.',
            ),
        };
        name.value = '';
        email.value = '';
        message.value = '';
        rating.value = 5;
    } catch (err) {
        status.value = {
            type: 'error',
            text:
                err instanceof TypeError
                    ? L(
                          'No connection. Please check your internet and try again.',
                          'Brak połączenia. Sprawdź internet i spróbuj ponownie.',
                      )
                    : err.message,
        };
    } finally {
        isSubmitting.value = false;
    }
};

/* ------------------------------------------------------------------
   Likes (one per review per browser)
------------------------------------------------------------------- */
const LIKED_KEY = 'englishmama_liked_comments';
const liked = ref(new Set());

onMounted(() => {
    try {
        liked.value = new Set(
            JSON.parse(localStorage.getItem(LIKED_KEY) || '[]'),
        );
    } catch {
        liked.value = new Set();
    }
});

const likeComment = async (item) => {
    if (liked.value.has(item.id)) return;
    item.likes = (item.likes || 0) + 1;
    liked.value = new Set([...liked.value, item.id]);
    try {
        localStorage.setItem(LIKED_KEY, JSON.stringify([...liked.value]));
    } catch {
        // storage unavailable — like still counts for this visit
    }
    try {
        await fetch(`/api/comments/${item.id}/like`, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrfToken(),
            },
        });
    } catch {
        // ignore network glitch; optimistic count stays
    }
};

/* ------------------------------------------------------------------
   Feed pagination
------------------------------------------------------------------- */
const PAGE = 4;
const visibleCount = ref(PAGE);
const visibleComments = computed(() =>
    commentsList.value.slice(0, props.feedLimit ?? visibleCount.value),
);
</script>

<template>
    <section class="reviews-section" aria-labelledby="reviews-title">
        <div class="section-wrap">
            <!-- Heading -->
            <header v-reveal class="reviews-head">
                <div>
                    <span class="eyebrow">{{
                        L('Kind words from students', 'Opinie moich uczniów')
                    }}</span>
                    <h2 id="reviews-title" class="reviews-title">
                        {{ L('Real progress,', 'Prawdziwe postępy,') }}
                        <span class="title-accent">{{
                            L('real smiles.', 'prawdziwe uśmiechy.')
                        }}</span>
                    </h2>
                    <p class="reviews-sub">
                        {{
                            L(
                                'Honest feedback from Polish learners in the UK and across Europe who now speak English with confidence.',
                                'Szczere opinie Polaków z UK i całej Europy, którzy dziś mówią po angielsku z pewnością siebie.',
                            )
                        }}
                    </p>
                </div>
                <button
                    type="button"
                    class="button button-outline button-small"
                    @click="focusForm"
                >
                    {{ L('Write a review', 'Napisz opinię') }}
                </button>
            </header>

            <div class="reviews-grid">
                <!-- Rating summary -->
                <aside
                    v-reveal="80"
                    class="rating-panel"
                    aria-label="Rating summary"
                >
                    <div class="rating-score">
                        <span class="score-number">{{
                            averageRating.toFixed(1)
                        }}</span>
                        <span class="score-outof">/ 5</span>
                    </div>
                    <div
                        class="score-stars"
                        :aria-label="`${averageRating} out of 5 stars`"
                    >
                        <span v-for="s in 5" :key="s" class="star-slot">
                            <Star weight="fill" class="star-bg" />
                            <span
                                class="star-fill"
                                :style="{
                                    width: `${Math.max(0, Math.min(1, averageRating - (s - 1))) * 100}%`,
                                }"
                            >
                                <Star weight="fill" />
                            </span>
                        </span>
                    </div>
                    <p class="score-caption">
                        {{ L('Based on', 'Na podstawie') }}
                        <strong>{{ reviewCount }}</strong>
                        {{
                            L(
                                reviewCount === 1 ? 'review' : 'reviews',
                                'opinii',
                            )
                        }}
                    </p>

                    <ul class="dist-list">
                        <li
                            v-for="row in distribution"
                            :key="row.stars"
                            class="dist-row"
                        >
                            <span class="dist-label"
                                >{{ row.stars }} <Star weight="fill"
                            /></span>
                            <span class="dist-track"
                                ><span
                                    class="dist-fill"
                                    :style="{ '--w': `${row.pct}%` }"
                                ></span
                            ></span>
                            <span class="dist-count">{{ row.count }}</span>
                        </li>
                    </ul>

                    <div class="panel-coach">
                        <img
                            src="/images/coach-avatar.jpg"
                            alt=""
                            width="40"
                            height="40"
                            loading="lazy"
                            decoding="async"
                        />
                        <p>
                            {{
                                L(
                                    '“Every review is read personally. Thank you for learning with me!”',
                                    '„Czytam każdą opinię osobiście. Dziękuję, że uczysz się ze mną!”',
                                )
                            }}
                            <strong>— Mama Asia</strong>
                        </p>
                    </div>
                </aside>

                <!-- Featured testimonial carousel -->
                <div
                    v-reveal="160"
                    class="featured-card"
                    role="region"
                    aria-roledescription="carousel"
                    :aria-label="L('Student testimonials', 'Opinie uczniów')"
                    tabindex="0"
                    @mouseenter="paused = true"
                    @mouseleave="paused = false"
                    @focusin="paused = true"
                    @focusout="paused = false"
                    @keydown.left.prevent="prev"
                    @keydown.right.prevent="next"
                    @touchstart.passive="onTouchStart"
                    @touchend.passive="onTouchEnd"
                >
                    <span class="fc-ring r1" aria-hidden="true"></span>
                    <span class="fc-ring r2" aria-hidden="true"></span>
                    <span class="fc-ring r3" aria-hidden="true"></span>
                    <span class="fc-dot d1" aria-hidden="true"></span>
                    <span class="fc-dot d2" aria-hidden="true"></span>

                    <div class="fc-top">
                        <span class="fc-tag">{{
                            L('Student stories', 'Historie uczniów')
                        }}</span>
                        <span
                            v-if="featured.length > 1"
                            class="fc-count"
                            aria-hidden="true"
                        >
                            <strong>{{
                                String(current + 1).padStart(2, '0')
                            }}</strong>
                            / {{ String(featured.length).padStart(2, '0') }}
                        </span>
                    </div>

                    <div class="featured-stage" aria-live="polite">
                        <transition :name="`slide-${direction}`" mode="out-in">
                            <figure
                                v-if="featured[current]"
                                :key="featured[current].id"
                                class="featured-slide"
                            >
                                <div class="fc-bubble">
                                    <span class="quote-badge" aria-hidden="true"
                                        ><Quote weight="fill"
                                    /></span>
                                    <div
                                        class="slide-stars"
                                        :aria-label="`${featured[current].rating || 5} out of 5 stars`"
                                    >
                                        <Star
                                            weight="fill"
                                            v-for="s in 5"
                                            :key="s"
                                            :class="{
                                                off:
                                                    s >
                                                    (featured[current].rating ||
                                                        5),
                                            }"
                                        />
                                    </div>
                                    <blockquote class="featured-quote">
                                        {{ quoteOf(featured[current]) }}
                                    </blockquote>
                                </div>
                                <figcaption class="featured-author">
                                    <span
                                        class="avatar avatar-lg"
                                        :style="
                                            avatarStyle(featured[current].name)
                                        "
                                        aria-hidden="true"
                                    >
                                        {{ initials(featured[current].name) }}
                                    </span>
                                    <span class="author-meta">
                                        <strong>{{
                                            featured[current].name
                                        }}</strong>
                                        <small>
                                            {{
                                                featured[current].location ||
                                                L(
                                                    'English Mama student',
                                                    'Uczeń English Mama',
                                                )
                                            }}
                                        </small>
                                    </span>
                                </figcaption>
                            </figure>
                        </transition>
                    </div>

                    <div v-if="featured.length > 1" class="carousel-controls">
                        <div class="carousel-dots" role="tablist">
                            <button
                                v-for="(item, idx) in featured"
                                :key="item.id"
                                type="button"
                                role="tab"
                                class="dot"
                                :class="{ active: idx === current }"
                                :aria-selected="idx === current"
                                :aria-label="`${L('Show testimonial', 'Pokaż opinię')} ${idx + 1}`"
                                @click="go(idx)"
                            >
                                <span
                                    v-if="idx === current"
                                    :key="progressKey"
                                    class="dot-progress"
                                    :class="{ paused }"
                                    :style="{
                                        animationDuration: `${AUTOPLAY_MS}ms`,
                                    }"
                                ></span>
                            </button>
                        </div>
                        <div class="carousel-arrows">
                            <button
                                type="button"
                                class="arrow-btn"
                                :aria-label="
                                    L(
                                        'Previous testimonial',
                                        'Poprzednia opinia',
                                    )
                                "
                                @click="prev"
                            >
                                <ChevronLeft />
                            </button>
                            <button
                                type="button"
                                class="arrow-btn"
                                :aria-label="
                                    L('Next testimonial', 'Następna opinia')
                                "
                                @click="next"
                            >
                                <ChevronRight />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Review form + feed -->
            <div class="community-grid">
                <form
                    ref="formRef"
                    v-reveal
                    class="review-form"
                    novalidate
                    @submit.prevent="submitComment"
                >
                    <div class="form-head">
                        <span class="icon-chip"><PenLine /></span>
                        <div>
                            <h3>
                                {{
                                    L(
                                        'Share your experience',
                                        'Podziel się wrażeniami',
                                    )
                                }}
                            </h3>
                            <p>
                                {{
                                    L(
                                        'Ask a question, leave a review or suggest the next topic.',
                                        'Zadaj pytanie, zostaw opinię lub zaproponuj kolejny temat.',
                                    )
                                }}
                            </p>
                        </div>
                    </div>

                    <fieldset class="rating-field">
                        <legend>{{ L('Your rating', 'Twoja ocena') }}</legend>
                        <div class="rating-input" @mouseleave="hoverRating = 0">
                            <button
                                v-for="s in 5"
                                :key="s"
                                type="button"
                                class="rate-star"
                                :class="{ on: s <= (hoverRating || rating) }"
                                :aria-label="`${s} / 5`"
                                :aria-pressed="s === rating"
                                @mouseenter="hoverRating = s"
                                @click="rating = s"
                            >
                                <Star weight="fill" />
                            </button>
                            <span class="rating-word">{{
                                ratingLabels[hoverRating || rating]
                            }}</span>
                        </div>
                    </fieldset>

                    <div class="field-row">
                        <label class="field">
                            <span
                                >{{ L('Name', 'Imię') }}
                                <em aria-hidden="true">*</em></span
                            >
                            <input
                                ref="nameInput"
                                v-model="name"
                                type="text"
                                autocomplete="given-name"
                                :placeholder="L('e.g. Kasia', 'np. Kasia')"
                                maxlength="60"
                                required
                            />
                        </label>
                        <label class="field">
                            <span
                                >{{ L('Email', 'Email') }}
                                <small
                                    >({{
                                        L(
                                            'optional, never shown',
                                            'opcjonalnie, niewidoczny',
                                        )
                                    }})</small
                                ></span
                            >
                            <input
                                v-model="email"
                                type="email"
                                autocomplete="email"
                                placeholder="you@example.com"
                                maxlength="120"
                            />
                        </label>
                    </div>

                    <label class="field">
                        <span
                            >{{ L('Your review', 'Twoja opinia') }}
                            <em aria-hidden="true">*</em></span
                        >
                        <textarea
                            v-model="message"
                            rows="4"
                            maxlength="1000"
                            required
                            :placeholder="
                                L(
                                    'What changed for you since you started?',
                                    'Co zmieniło się u Ciebie od początku nauki?',
                                )
                            "
                        ></textarea>
                        <small class="char-count"
                            >{{ message.length }}/1000</small
                        >
                    </label>

                    <div class="form-foot">
                        <transition name="fade">
                            <p
                                v-if="status"
                                class="form-status"
                                :class="status.type"
                                role="status"
                            >
                                <CircleCheck v-if="status.type === 'success'" />
                                <CircleAlert v-else />
                                {{ status.text }}
                            </p>
                        </transition>
                        <button
                            class="button button-primary"
                            type="submit"
                            :disabled="
                                isSubmitting || !name.trim() || !message.trim()
                            "
                        >
                            <LoaderCircle v-if="isSubmitting" class="spin" />
                            {{
                                isSubmitting
                                    ? L('Posting…', 'Publikowanie…')
                                    : L('Post review', 'Opublikuj opinię')
                            }}
                        </button>
                    </div>
                </form>

                <div v-reveal="100" class="feed">
                    <div class="feed-head">
                        <h3>
                            {{
                                L(
                                    'Latest from the community',
                                    'Najnowsze od społeczności',
                                )
                            }}
                        </h3>
                        <span v-if="!feedLimit" class="feed-count">{{
                            commentsList.length
                        }}</span>
                    </div>

                    <p v-if="!commentsList.length" class="feed-empty">
                        {{
                            L(
                                'No comments yet — be the first to share!',
                                'Brak komentarzy — bądź pierwszy!',
                            )
                        }}
                    </p>

                    <transition-group name="feed" tag="ul" class="feed-list">
                        <li
                            v-for="item in visibleComments"
                            :key="item.id"
                            class="feed-item"
                        >
                            <span
                                class="avatar"
                                :style="avatarStyle(item.name)"
                                aria-hidden="true"
                                >{{ initials(item.name) }}</span
                            >
                            <div class="feed-body">
                                <div class="feed-meta">
                                    <strong>{{ item.name }}</strong>
                                    <span
                                        v-if="item.rating"
                                        class="mini-stars"
                                        :aria-label="`${item.rating} / 5`"
                                    >
                                        <Star
                                            weight="fill"
                                            v-for="s in 5"
                                            :key="s"
                                            :class="{ off: s > item.rating }"
                                        />
                                    </span>
                                    <time :datetime="item.created_at">{{
                                        relativeTime(item)
                                    }}</time>
                                </div>
                                <p>{{ item.content || item.message }}</p>
                                <button
                                    type="button"
                                    class="like-btn"
                                    :class="{ liked: liked.has(item.id) }"
                                    :aria-pressed="liked.has(item.id)"
                                    :aria-label="L('Helpful', 'Pomocne')"
                                    @click="likeComment(item)"
                                >
                                    {{ L('Helpful', 'Pomocne') }} ·
                                    {{ item.likes || 0 }}
                                </button>
                            </div>
                        </li>
                    </transition-group>

                    <button
                        v-if="!feedLimit && commentsList.length > visibleCount"
                        type="button"
                        class="show-more"
                        @click="visibleCount += PAGE"
                    >
                        {{ L('Show more', 'Pokaż więcej') }}
                    </button>
                </div>
            </div>
        </div>
    </section>
</template>

<style scoped>
.reviews-section {
    position: relative;
    padding: 96px 0 104px;
    background:
        radial-gradient(
            900px 420px at 100% 0%,
            rgba(224, 6, 122, 0.07),
            transparent 60%
        ),
        radial-gradient(
            700px 380px at 0% 100%,
            rgba(255, 210, 31, 0.12),
            transparent 60%
        ),
        var(--surface);
    border-top: 1px solid var(--line);
}

/* Heading */
.reviews-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    margin-bottom: 36px;
}

.reviews-title {
    font-size: clamp(30px, 3.8vw, 44px);
    font-weight: 900;
    letter-spacing: -1.4px;
    line-height: 1.08;
    margin: 10px 0 12px;
}

.title-accent {
    background: linear-gradient(90deg, var(--pink), #ff5fae);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
}

.reviews-sub {
    margin: 0;
    max-width: 560px;
    color: var(--muted);
    font-size: 15px;
    line-height: 1.6;
}

/* Top grid */
.reviews-grid {
    display: grid;
    grid-template-columns: 340px 1fr;
    gap: 24px;
    margin-bottom: 24px;
}

/* Rating panel */
.rating-panel {
    position: relative;
    overflow: hidden;
    background: var(--ink);
    color: #fff;
    border-radius: var(--radius);
    padding: 30px 28px;
    box-shadow: var(--shadow-lg);
}

.rating-panel::before {
    content: '';
    position: absolute;
    width: 260px;
    height: 260px;
    right: -110px;
    top: -110px;
    border-radius: 50%;
    background: radial-gradient(
        circle,
        rgba(224, 6, 122, 0.45),
        transparent 70%
    );
    pointer-events: none;
}

.rating-score {
    display: flex;
    align-items: baseline;
    gap: 6px;
}

.score-number {
    font-size: 64px;
    font-weight: 900;
    letter-spacing: -2px;
    line-height: 1;
}

.score-outof {
    font-size: 18px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.55);
}

.score-stars {
    display: flex;
    gap: 4px;
    margin: 12px 0 8px;
    font-size: 22px;
}

.star-slot {
    position: relative;
    display: inline-flex;
}

.star-slot .star-bg {
    color: rgba(255, 255, 255, 0.22);
    fill: rgba(255, 255, 255, 0.22);
}

.star-fill {
    position: absolute;
    inset: 0 auto 0 0;
    overflow: hidden;
    display: inline-flex;
    color: var(--yellow);
}

.star-fill svg {
    fill: var(--yellow);
}

.score-caption {
    margin: 0 0 22px;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.72);
}

.score-caption strong {
    color: #fff;
}

.dist-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 9px;
}

.dist-row {
    display: grid;
    grid-template-columns: 34px 1fr 22px;
    align-items: center;
    gap: 10px;
    font-size: 12px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.8);
}

.dist-label {
    display: inline-flex;
    align-items: center;
    gap: 3px;
}

.dist-label svg {
    width: 12px;
    height: 12px;
    color: var(--yellow);
    fill: var(--yellow);
}

.dist-track {
    height: 6px;
    border-radius: 6px;
    background: rgba(255, 255, 255, 0.12);
    overflow: hidden;
}

.dist-fill {
    display: block;
    height: 100%;
    width: 0;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--yellow), #ffb000);
    transition: width 1.2s var(--ease-out) 0.25s;
}

/* bars grow when the panel scrolls into view */
.rating-panel.is-visible .dist-fill,
.rating-panel:not(.reveal) .dist-fill {
    width: var(--w);
}

.dist-count {
    text-align: right;
    color: rgba(255, 255, 255, 0.6);
}

.panel-coach {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    margin-top: 26px;
    padding-top: 20px;
    border-top: 1px solid rgba(255, 255, 255, 0.12);
}

.panel-coach img {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid var(--yellow);
    flex-shrink: 0;
}

.panel-coach p {
    margin: 0;
    font-size: 12.5px;
    line-height: 1.5;
    color: rgba(255, 255, 255, 0.78);
}

.panel-coach strong {
    display: block;
    margin-top: 4px;
    color: #fff;
}

/* Featured carousel */
.featured-card {
    position: relative;
    isolation: isolate;
    background:
        radial-gradient(
            420px 260px at 85% 0%,
            rgba(255, 255, 255, 0.55),
            transparent 65%
        ),
        var(--yellow);
    border-radius: 28px;
    padding: 30px 40px 26px;
    box-shadow: 0 22px 50px -22px rgba(230, 161, 0, 0.55);
    display: flex;
    flex-direction: column;
    min-height: 380px;
    overflow: hidden;
    outline: none;
}

.featured-card:focus-visible {
    box-shadow:
        0 0 0 3px #fff,
        0 0 0 6px var(--pink);
}

/* funky outline bubbles */
.fc-ring,
.fc-dot {
    position: absolute;
    border-radius: 50%;
    pointer-events: none;
    z-index: -1;
}

.fc-ring.r1 {
    width: 220px;
    height: 220px;
    right: -70px;
    bottom: -90px;
    border: 3px dashed rgba(224, 6, 122, 0.45);
    animation: fc-spin 40s linear infinite;
}

.fc-ring.r2 {
    width: 120px;
    height: 120px;
    right: 60px;
    top: -50px;
    border: 3px solid #fff;
}

.fc-ring.r3 {
    width: 64px;
    height: 64px;
    left: 46%;
    bottom: 18px;
    border: 3px solid rgba(23, 21, 27, 0.14);
}

.fc-dot.d1 {
    width: 18px;
    height: 18px;
    right: 34px;
    top: 92px;
    background: var(--pink);
    animation: fc-bob 5s ease-in-out infinite;
}

.fc-dot.d2 {
    width: 10px;
    height: 10px;
    left: 30px;
    bottom: 96px;
    background: #fff;
    animation: fc-bob 6s ease-in-out infinite reverse;
}

@keyframes fc-spin {
    to {
        rotate: 360deg;
    }
}
@keyframes fc-bob {
    50% {
        translate: 0 -10px;
    }
}

.fc-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 18px;
}

.fc-tag {
    display: inline-flex;
    align-items: center;
    padding: 7px 14px;
    border-radius: 999px;
    background: var(--ink);
    color: #fff;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.6px;
    text-transform: uppercase;
}

.fc-count {
    font-size: 14px;
    font-weight: 800;
    color: rgba(23, 21, 27, 0.55);
    font-variant-numeric: tabular-nums;
}

.fc-count strong {
    font-size: 26px;
    font-weight: 900;
    color: var(--pink);
    letter-spacing: -0.5px;
}

/* white speech bubble that holds the quote */
.fc-bubble {
    position: relative;
    background: #fff;
    border-radius: 24px 24px 24px 6px;
    padding: 32px 32px 26px 40px;
    margin: 0 0 26px 4px;
    box-shadow: 0 14px 30px -16px rgba(23, 21, 27, 0.35);
    rotate: -1deg;
}

.fc-bubble::after {
    content: '';
    position: absolute;
    left: 26px;
    bottom: -16px;
    width: 30px;
    height: 18px;
    background: #fff;
    clip-path: polygon(0 0, 100% 0, 0 100%);
}

.quote-badge {
    position: absolute;
    top: -18px;
    left: -14px;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--pink);
    color: #fff;
    font-size: 22px;
    box-shadow: 0 0 0 5px var(--yellow);
    rotate: 8deg;
}

.featured-stage {
    position: relative;
    flex: 1;
    display: flex;
    align-items: center;
}

.featured-slide {
    margin: 0;
    width: 100%;
}

.slide-stars {
    display: flex;
    gap: 3px;
    font-size: 18px;
    color: var(--yellow-dark);
    margin-bottom: 18px;
}

.slide-stars svg {
    fill: var(--yellow);
    color: var(--yellow-dark);
}

.slide-stars svg.off,
.mini-stars svg.off {
    fill: #e6dfe4;
    color: #e6dfe4;
}

.featured-quote {
    margin: 0;
    font-size: clamp(18px, 2vw, 23px);
    line-height: 1.55;
    font-weight: 700;
    letter-spacing: -0.2px;
    color: var(--ink);
    max-width: 680px;
}

.featured-quote::before {
    content: '“';
}

.featured-quote::after {
    content: '”';
}

.featured-author {
    display: flex;
    align-items: center;
    gap: 14px;
}

.author-meta {
    display: flex;
    flex-direction: column;
    line-height: 1.3;
}

.author-meta strong {
    font-size: 15px;
    font-weight: 800;
}

.author-meta small {
    font-size: 12.5px;
    color: var(--muted);
    font-weight: 600;
}

.carousel-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-top: 22px;
    padding-top: 16px;
    border-top: 2px dashed rgba(23, 21, 27, 0.16);
}

.carousel-dots {
    display: flex;
    gap: 0;
}

.dot {
    /* the button is a 34px-tall tap area; the visible dot is drawn by ::before */
    position: relative;
    width: 10px;
    height: 10px;
    box-sizing: content-box;
    padding: 12px 4px;
    border: 0;
    background: none;
    cursor: pointer;
    transition: width 0.4s var(--ease-out);
}

.dot::before {
    content: '';
    position: absolute;
    inset: 12px 4px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.75);
    transition: background-color 0.25s;
}

.dot:hover::before {
    background: #fff;
}

.dot.active {
    width: 44px;
}

.dot.active::before {
    background: #fff;
}

.dot-progress {
    position: absolute;
    inset: 12px 4px;
    border-radius: 10px;
    background: var(--pink);
    transform-origin: left;
    animation: dot-progress linear forwards;
}

.dot-progress.paused {
    animation-play-state: paused;
}

@keyframes dot-progress {
    from {
        transform: scaleX(0);
    }
    to {
        transform: scaleX(1);
    }
}

.carousel-arrows {
    display: flex;
    gap: 8px;
}

.arrow-btn {
    width: 46px;
    height: 46px;
    border-radius: 50%;
    border: 0;
    background: #fff;
    color: var(--pink);
    display: grid;
    place-items: center;
    font-size: 18px;
    cursor: pointer;
    transition:
        background-color 0.2s,
        color 0.2s,
        border-color 0.2s,
        transform 0.25s var(--ease-out);
}

.arrow-btn:last-child {
    background: var(--pink);
    color: #fff;
}

.arrow-btn:hover {
    background: var(--ink);
    color: #fff;
    transform: scale(1.08) rotate(-6deg);
}

/* Slide transitions */
.slide-next-enter-active,
.slide-next-leave-active,
.slide-prev-enter-active,
.slide-prev-leave-active {
    transition:
        opacity 0.4s var(--ease-out),
        transform 0.45s var(--ease-out);
}

.slide-next-enter-from,
.slide-prev-leave-to {
    opacity: 0;
    transform: translateX(40px) rotate(2deg) scale(0.96);
}

.slide-next-leave-to,
.slide-prev-enter-from {
    opacity: 0;
    transform: translateX(-40px) rotate(-2deg) scale(0.96);
}

@media (prefers-reduced-motion: reduce) {
    .fc-ring.r1,
    .fc-dot {
        animation: none;
    }
}

/* Avatars */
.avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    color: #fff;
    font-size: 14px;
    font-weight: 800;
    letter-spacing: 0.5px;
    flex-shrink: 0;
    box-shadow:
        0 0 0 3px #fff,
        0 4px 10px rgba(23, 21, 27, 0.15);
}

.avatar-lg {
    width: 52px;
    height: 52px;
    font-size: 17px;
}

/* Community grid */
.community-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    align-items: start;
}

.review-form,
.feed {
    background: #fff;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    padding: 28px;
    box-shadow: var(--shadow-sm);
}

.form-head {
    display: flex;
    gap: 14px;
    align-items: flex-start;
    margin-bottom: 22px;
}

.form-head h3,
.feed-head h3 {
    margin: 0 0 4px;
    font-size: 18px;
    font-weight: 900;
    letter-spacing: -0.3px;
}

.form-head p {
    margin: 0;
    font-size: 13px;
    color: var(--muted);
    line-height: 1.5;
}

.rating-field {
    border: 0;
    padding: 0;
    margin: 0 0 16px;
}

.rating-field legend,
.field > span {
    display: block;
    font-size: 12.5px;
    font-weight: 800;
    color: var(--ink-2);
    margin-bottom: 7px;
}

.field > span em {
    color: var(--pink);
    font-style: normal;
}

.field > span small {
    font-weight: 600;
    color: var(--muted);
}

.rating-input {
    display: flex;
    align-items: center;
    gap: 2px;
}

.rate-star {
    background: none;
    border: 0;
    padding: 3px;
    cursor: pointer;
    font-size: 24px;
    color: #d9d2d8;
    display: inline-flex;
    transition:
        transform 0.2s var(--ease-spring),
        color 0.15s;
}

.rate-star:hover {
    transform: scale(1.18);
}

.rate-star.on {
    color: var(--yellow-dark);
}

.rate-star.on svg {
    fill: var(--yellow);
}

.rating-word {
    margin-left: 10px;
    font-size: 12.5px;
    font-weight: 800;
    color: var(--ink-2);
    min-width: 80px;
}

.field-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
}

.field {
    position: relative;
    display: block;
    margin-bottom: 14px;
}

.field input,
.field textarea {
    width: 100%;
    border: 1.5px solid #e6dce3;
    border-radius: 12px;
    background: #fff;
    padding: 11px 14px;
    font-size: 14px;
    color: var(--ink);
    transition:
        border-color 0.2s,
        box-shadow 0.2s;
    resize: vertical;
}

.field input::placeholder,
.field textarea::placeholder {
    color: #a59ca3;
}

.field input:focus,
.field textarea:focus {
    outline: none;
    border-color: var(--pink);
    box-shadow: 0 0 0 4px rgba(224, 6, 122, 0.12);
}

.char-count {
    position: absolute;
    right: 12px;
    bottom: 10px;
    font-size: 11px;
    color: #a59ca3;
    pointer-events: none;
}

.form-foot {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 14px;
    flex-wrap: wrap;
}

.form-status {
    margin: 0 auto 0 0;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 13px;
    font-weight: 700;
}

.form-status.success {
    color: var(--success);
}

.form-status.error {
    color: #c0262d;
}

.spin {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

/* Feed */
.feed-head {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 14px;
}

.feed-count {
    font-size: 12px;
    font-weight: 800;
    color: var(--pink);
    background: var(--pink-soft);
    border-radius: 20px;
    padding: 2px 9px;
}

.feed-empty {
    color: var(--muted);
    font-size: 14px;
}

.feed-list {
    list-style: none;
    margin: 0;
    padding: 0;
}

.feed-item {
    display: flex;
    gap: 14px;
    padding: 16px 0;
    border-top: 1px solid var(--line);
}

.feed-item:first-child {
    border-top: 0;
    padding-top: 4px;
}

.feed-body {
    flex: 1;
    min-width: 0;
}

.feed-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px 10px;
}

.feed-meta strong {
    font-size: 14px;
    font-weight: 800;
}

.feed-meta time {
    font-size: 12px;
    color: var(--muted);
    margin-left: auto;
}

.mini-stars {
    display: inline-flex;
    gap: 1px;
    font-size: 11px;
}

.mini-stars svg {
    color: var(--yellow-dark);
    fill: var(--yellow);
}

.feed-body p {
    margin: 6px 0 8px;
    font-size: 13.5px;
    line-height: 1.6;
    color: var(--ink-2);
    overflow-wrap: anywhere;
}

.like-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border: 1px solid var(--line);
    background: #fff;
    border-radius: 20px;
    padding: 4px 11px;
    font-size: 12px;
    font-weight: 700;
    color: var(--muted);
    cursor: pointer;
    transition:
        color 0.2s,
        border-color 0.2s,
        background-color 0.2s;
}

.like-btn:hover {
    color: var(--pink);
    border-color: var(--pink-line);
}

.like-btn.liked {
    color: var(--pink);
    background: var(--pink-soft);
    border-color: var(--pink-line);
    cursor: default;
}

.like-btn.liked svg {
    fill: var(--pink);
    animation: pop 0.4s var(--ease-spring);
}

@keyframes pop {
    50% {
        transform: scale(1.35);
    }
}

.show-more {
    width: 100%;
    margin-top: 8px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 11px;
    border: 1.5px dashed #e3d7df;
    border-radius: 12px;
    background: none;
    font-size: 13px;
    font-weight: 800;
    color: var(--ink-2);
    cursor: pointer;
    transition:
        border-color 0.2s,
        color 0.2s;
}

.show-more:hover {
    border-color: var(--pink);
    color: var(--pink);
}

.feed-enter-active {
    transition:
        opacity 0.5s var(--ease-out),
        transform 0.5s var(--ease-out);
}

.feed-enter-from {
    opacity: 0;
    transform: translateY(-10px);
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

/* Responsive */
@media (max-width: 992px) {
    .reviews-grid,
    .community-grid {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 640px) {
    .reviews-section {
        padding: 64px 0 72px;
    }

    .reviews-head {
        flex-direction: column;
        align-items: flex-start;
    }

    .featured-card {
        padding: 32px 22px 22px;
        min-height: 0;
    }

    .fc-bubble {
        padding: 26px 20px 20px;
    }

    .fc-ring.r2,
    .fc-ring.r3 {
        display: none;
    }

    .review-form,
    .feed,
    .rating-panel {
        padding: 22px 18px;
    }

    .field-row {
        grid-template-columns: 1fr;
        gap: 0;
    }

    .feed-meta time {
        margin-left: 0;
        width: 100%;
    }
}
</style>
