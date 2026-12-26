<script setup>
import {
    ref,
    computed,
    watch,
    onBeforeUnmount,
    defineAsyncComponent,
} from 'vue';
import { Link, usePage } from '@inertiajs/vue3';

const hasCategoryPage = (slug) =>
    (usePage().props.navCategories || []).some((c) => c.slug === slug);
import { PhPlay as Play, PhX as X } from '@phosphor-icons/vue';
import SiteHeader from '../components/SiteHeader.vue';
import HeroSunflower from '../components/heroes/HeroSunflower.vue';
import InstagramStoriesBar from '../components/InstagramStoriesBar.vue';
import AboutStorySection from '../components/AboutStorySection.vue';
import YellowCreativeSection from '../components/YellowCreativeSection.vue';
import BenefitStrip from '../components/BenefitStrip.vue';
import LearningHub from '../components/LearningHub.vue';
import ServicesPackages from '../components/ServicesPackages.vue';
import BookingBanner from '../components/BookingBanner.vue';
import LazySection from '../components/LazySection.vue';
import SiteFooter from '../components/SiteFooter.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import SeoHead from '../components/SeoHead.vue';
import TopicMarquee from '../components/TopicMarquee.vue';
import MediaPlayer from '../components/MediaPlayer.vue';
import { useTranslations } from '../composables/useTranslations';
import {
    categoryIcon,
    sizedImage,
    plain,
    imgFallback,
    PLACEHOLDER_IMAGE,
} from '../lib/ui';

import '../../css/english-coach.css';

// Not needed for first paint: split into their own chunks
const CartDrawer = defineAsyncComponent(
    () => import('../components/CartDrawer.vue'),
);
const TestimonialsComments = defineAsyncComponent(
    () => import('../components/TestimonialsComments.vue'),
);

const props = defineProps({
    stories: {
        type: Array,
        default: () => [],
    },
    packages: {
        type: Array,
        default: () => [],
    },
    categoryVideos: {
        type: Array,
        default: () => [],
    },
    learningTabs: {
        type: Array,
        default: () => [],
    },
    comments: {
        type: Array,
        default: () => [],
    },
    seo: {
        type: Object,
        default: () => null,
    },
    settings: {
        type: Object,
        default: () => ({}),
    },
    // Up to 12 trending videos for the default "Trending" view
    trendingVideos: {
        type: Array,
        default: () => [],
    },
});

const { locale } = useTranslations();
const L = (en, pl) => (locale.value === 'pl' ? pl : en);

// Short lessons by category: max 12 videos. "Trending" by default; a category filter swaps the videos.
const MAX_VIDEOS = 12;
const selectedCatFilter = ref('all');

// Only show categories that actually have videos (avoids empty "(0)" filters)
const categoriesWithVideos = computed(() =>
    props.categoryVideos.filter((c) => c.videos && c.videos.length),
);

const selectedCategory = computed(
    () =>
        categoriesWithVideos.value.find(
            (c) => c.slug === selectedCatFilter.value,
        ) || null,
);

const shownVideos = computed(() => {
    const list = selectedCategory.value
        ? selectedCategory.value.videos
        : props.trendingVideos;
    return (list || []).slice(0, MAX_VIDEOS);
});

// Modal state for playing short video trials
const activeTrialVideo = ref(null);
const openTrial = (video) => {
    activeTrialVideo.value = video;
};
const closeTrial = () => {
    activeTrialVideo.value = null;
};

const onKeydown = (e) => {
    if (e.key === 'Escape') closeTrial();
};

watch(activeTrialVideo, (video) => {
    if (typeof document === 'undefined') return;
    document.body.style.overflow = video ? 'hidden' : '';
    if (video) {
        window.addEventListener('keydown', onKeydown);
    } else {
        window.removeEventListener('keydown', onKeydown);
    }
});

onBeforeUnmount(() => {
    if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', onKeydown);
    }
});
</script>

<template>
    <SeoHead :seo="seo" />

    <div class="english-coach-page">
        <SiteHeader />

        <main>
            <HeroSunflower :content="settings" />

            <TopicMarquee />

            <!-- Instagram-style stories carousel -->
            <div v-reveal class="section-wrap">
                <InstagramStoriesBar :stories="stories" />
            </div>

            <AboutStorySection v-reveal />

            <YellowCreativeSection :content="settings" />

            <BenefitStrip />

            <!-- Category-wise video gallery -->
            <section
                v-if="trendingVideos.length || categoriesWithVideos.length"
                class="section-wrap video-gallery"
            >
                <div v-reveal class="gallery-head">
                    <div>
                        <span class="eyebrow">{{
                            L('Video lessons', 'Lekcje wideo')
                        }}</span>
                        <h2 class="gallery-title">
                            {{
                                L(
                                    'Short lessons by category',
                                    'Krótkie lekcje według kategorii',
                                )
                            }}
                        </h2>
                        <p class="gallery-sub">
                            {{
                                L(
                                    'Watch free trial lessons in every category: real UK slang, executive communication and grammar tricks with Mama Asia.',
                                    'Obejrzyj darmowe lekcje próbne w każdej kategorii: brytyjski slang, komunikacja w biznesie i triki gramatyczne z Mamą Asią.',
                                )
                            }}
                        </p>
                    </div>
                </div>

                <!-- Category Selector Tabs -->
                <div v-reveal class="cat-video-filter-bar" role="tablist">
                    <button
                        type="button"
                        role="tab"
                        class="cat-filter-btn"
                        :class="{ active: selectedCatFilter === 'all' }"
                        :aria-selected="selectedCatFilter === 'all'"
                        @click="selectedCatFilter = 'all'"
                    >
                        {{ L('Trending', 'Na czasie') }}
                        <span class="count-pill">{{
                            Math.min(trendingVideos.length, MAX_VIDEOS)
                        }}</span>
                    </button>
                    <button
                        v-for="cat in categoriesWithVideos"
                        :key="cat.slug"
                        type="button"
                        role="tab"
                        class="cat-filter-btn"
                        :class="{ active: selectedCatFilter === cat.slug }"
                        :aria-selected="selectedCatFilter === cat.slug"
                        @click="selectedCatFilter = cat.slug"
                    >
                        {{
                            locale === 'pl' && cat.title_pl
                                ? cat.title_pl
                                : cat.title
                        }}
                        <span class="count-pill">{{
                            Math.min(cat.videos.length, MAX_VIDEOS)
                        }}</span>
                    </button>
                </div>

                <!-- One grid of at most 12 videos: trending, or the chosen category -->
                <div class="cat-group-container">
                    <div class="cat-group-header">
                        <div class="cat-group-heading">
                            <span class="icon-chip is-dark">
                                <component
                                    :is="
                                        selectedCategory
                                            ? categoryIcon(
                                                  selectedCategory.slug,
                                              )
                                            : Play
                                    "
                                />
                            </span>
                            <div>
                                <h3 v-if="selectedCategory">
                                    {{
                                        locale === 'pl' &&
                                        selectedCategory.title_pl
                                            ? selectedCategory.title_pl
                                            : selectedCategory.title
                                    }}
                                </h3>
                                <h3 v-else>
                                    {{
                                        L(
                                            'Trending short lessons',
                                            'Najpopularniejsze krótkie lekcje',
                                        )
                                    }}
                                </h3>
                                <p v-if="selectedCategory">
                                    {{
                                        locale === 'pl' &&
                                        selectedCategory.desc_pl
                                            ? selectedCategory.desc_pl
                                            : selectedCategory.desc
                                    }}
                                </p>
                                <p v-else>
                                    {{
                                        L(
                                            'The most-watched videos right now. Pick a category above to see its lessons.',
                                            'Najchętniej oglądane filmy. Wybierz dział powyżej, aby zobaczyć jego lekcje.',
                                        )
                                    }}
                                </p>
                            </div>
                        </div>
                        <Link
                            v-if="selectedCategory"
                            :href="`/category/${selectedCategory.slug}`"
                            class="cat-view-all-link"
                        >
                            {{ L('Explore category', 'Zobacz dział') }}
                        </Link>
                    </div>

                    <div
                        :key="selectedCatFilter"
                        class="video-grid"
                        aria-live="polite"
                    >
                        <article
                            v-for="(video, vIdx) in shownVideos"
                            :key="video.id"
                            v-reveal="(vIdx % 4) * 70"
                            v-spotlight
                            class="home-video-card spotlight"
                        >
                            <button
                                type="button"
                                class="home-video-thumb-wrap"
                                :aria-label="`${L('Play', 'Odtwórz')}: ${plain(video.title)}`"
                                @click="openTrial(video)"
                            >
                                <img
                                    :src="
                                        sizedImage(
                                            video.thumbnail_url,
                                            480,
                                            PLACEHOLDER_IMAGE,
                                        )
                                    "
                                    :alt="video.title"
                                    class="home-video-thumb"
                                    width="480"
                                    height="300"
                                    loading="lazy"
                                    decoding="async"
                                    @error="imgFallback"
                                />
                                <span
                                    class="thumb-shade"
                                    aria-hidden="true"
                                ></span>
                                <span
                                    v-if="video.is_trending"
                                    class="home-video-trending-badge"
                                >
                                    {{ L('Trending', 'Na czasie') }}
                                </span>
                                <span class="home-video-duration-badge">
                                    {{ video.duration || '0:40' }}
                                </span>
                                <span
                                    class="home-video-play-btn"
                                    aria-hidden="true"
                                    ><Play
                                /></span>
                            </button>

                            <div class="video-card-body">
                                <span class="video-cat-tag">{{
                                    video.category
                                }}</span>
                                <h4>
                                    {{
                                        plain(
                                            locale === 'pl' && video.title_pl
                                                ? video.title_pl
                                                : video.title,
                                        )
                                    }}
                                </h4>
                                <p v-if="video.caption">
                                    {{ plain(video.caption) }}
                                </p>

                                <div class="video-card-actions">
                                    <button
                                        type="button"
                                        class="button button-primary button-tiny"
                                        @click="openTrial(video)"
                                    >
                                        {{ L('Watch trial', 'Oglądaj') }}
                                    </button>
                                    <Link
                                        v-if="hasCategoryPage(video.category)"
                                        :href="`/category/${video.category}`"
                                        class="button button-outline button-tiny"
                                    >
                                        {{ L('Details', 'Szczegóły') }}
                                    </Link>
                                </div>
                            </div>
                        </article>
                        <p v-if="!shownVideos.length" class="video-empty">
                            {{
                                L(
                                    'No videos here yet.',
                                    'Brak filmów w tym dziale.',
                                )
                            }}
                        </p>
                    </div>
                </div>
            </section>

            <LearningHub :tabs="learningTabs" />

            <ServicesPackages :packages="packages" />

            <BookingBanner :content="settings" />

            <LazySection min-height="900px">
                <TestimonialsComments
                    :initial-comments="comments"
                    commentable-type="home"
                    :feed-limit="3"
                />
            </LazySection>
        </main>

        <!-- Short video trial player modal -->
        <transition name="modal">
            <div
                v-if="activeTrialVideo"
                class="trial-modal-backdrop"
                role="dialog"
                aria-modal="true"
                :aria-label="activeTrialVideo.title"
                @click.self="closeTrial"
            >
                <div class="trial-modal-content">
                    <div class="trial-modal-header">
                        <div>
                            <span class="eyebrow">{{
                                L('Free trial lesson', 'Darmowa lekcja próbna')
                            }}</span>
                            <h4>
                                {{
                                    plain(
                                        locale === 'pl' &&
                                            activeTrialVideo.title_pl
                                            ? activeTrialVideo.title_pl
                                            : activeTrialVideo.title,
                                    )
                                }}
                            </h4>
                        </div>
                        <button
                            type="button"
                            class="trial-close-btn"
                            :aria-label="L('Close', 'Zamknij')"
                            @click="closeTrial"
                        >
                            <X />
                        </button>
                    </div>

                    <div class="trial-video-player-wrap">
                        <MediaPlayer
                            :src="
                                activeTrialVideo.trial_video_url ||
                                activeTrialVideo.media_url
                            "
                            :poster="
                                sizedImage(activeTrialVideo.thumbnail_url, 960)
                            "
                            autoplay
                            controls
                            class-name="trial-video-elem"
                        />
                    </div>

                    <div class="trial-modal-footer">
                        <p>
                            {{
                                L(
                                    'Enjoyed this sample? Book a full 1-to-1 session with Mama Asia to master natural pronunciation and slang.',
                                    'Podobała Ci się lekcja? Zarezerwuj pełną sesję 1:1 z Mamą Asią i opanuj naturalną wymowę oraz slang.',
                                )
                            }}
                        </p>
                        <Link
                            href="/booking"
                            class="button button-primary button-small"
                            @click="closeTrial"
                        >
                            {{ L('Book free trial', 'Umów darmową lekcję') }}
                        </Link>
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
.video-gallery {
    padding: 8px 0 72px;
}

.gallery-head {
    margin-bottom: 24px;
}

.gallery-title {
    font-size: clamp(28px, 3.4vw, 38px);
    font-weight: 900;
    letter-spacing: -1.2px;
    line-height: 1.12;
    margin: 10px 0 10px;
}

.gallery-sub {
    margin: 0;
    max-width: 640px;
    font-size: 15px;
    line-height: 1.6;
    color: var(--muted);
}

/* Category Filter Bar */
.cat-video-filter-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 28px;
}

.cat-filter-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    background: white;
    border: 1.5px solid var(--line);
    border-radius: 30px;
    padding: 9px 16px;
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

.count-pill {
    font-size: 11px;
    min-width: 20px;
    padding: 1px 6px;
    border-radius: 10px;
    background: var(--surface);
    color: var(--muted);
}

.cat-filter-btn.active .count-pill {
    background: rgba(255, 255, 255, 0.16);
    color: #fff;
}

/* Category Group Containers */
.cat-group-container {
    background: white;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    padding: 24px;
    box-shadow: var(--shadow-sm);
}

.cat-group-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid var(--line);
    padding-bottom: 18px;
    margin-bottom: 20px;
    flex-wrap: wrap;
    gap: 12px;
}

.cat-group-heading {
    display: flex;
    align-items: center;
    gap: 14px;
}

.cat-group-heading h3 {
    margin: 0;
    font-size: 19px;
    font-weight: 900;
    letter-spacing: -0.3px;
}

.cat-group-heading p {
    margin: 3px 0 0;
    font-size: 13px;
    color: var(--muted);
}

.cat-view-all-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    font-weight: 800;
    color: var(--pink);
    white-space: nowrap;
}

.cat-view-all-link svg {
    transition: transform 0.25s var(--ease-out);
}

.cat-view-all-link:hover svg {
    transform: translateX(4px);
}

/* Video cards */
.video-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 18px;
}

.video-empty {
    grid-column: 1 / -1;
    margin: 0;
    padding: 24px;
    text-align: center;
    color: var(--muted);
}

.home-video-card {
    background: white;
    border: 1px solid var(--line);
    border-radius: 18px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    transition:
        transform 0.35s var(--ease-out),
        box-shadow 0.35s var(--ease-out);
}

.home-video-card:hover {
    transform: translateY(-5px);
    box-shadow: var(--shadow-lg);
}

.home-video-thumb-wrap {
    position: relative;
    display: block;
    width: 100%;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    background: #1d1a21;
    border: 0;
    padding: 0;
    cursor: pointer;
}

.home-video-thumb {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.6s var(--ease-out);
}

.thumb-shade {
    position: absolute;
    inset: 0;
    background: linear-gradient(
        180deg,
        rgba(0, 0, 0, 0) 45%,
        rgba(0, 0, 0, 0.45)
    );
}

.home-video-card:hover .home-video-thumb {
    transform: scale(1.06);
}

.home-video-trending-badge,
.home-video-duration-badge {
    position: absolute;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    font-weight: 800;
    border-radius: 20px;
    padding: 4px 9px;
}

.home-video-trending-badge {
    top: 10px;
    left: 10px;
    background: var(--pink);
    color: white;
}

.home-video-duration-badge {
    bottom: 10px;
    right: 10px;
    background: rgba(0, 0, 0, 0.6);
    color: white;
    backdrop-filter: blur(6px);
}

.home-video-play-btn {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.95);
    color: var(--pink);
    font-size: 20px;
    display: grid;
    place-items: center;
    transform: translate(-50%, -50%);
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.25);
    transition:
        transform 0.35s var(--ease-spring),
        background-color 0.2s,
        color 0.2s;
}

.home-video-play-btn svg {
    fill: currentColor;
    margin-left: 3px;
}

.home-video-play-btn::before {
    content: '';
    position: absolute;
    inset: -6px;
    border-radius: 50%;
    border: 2px solid rgba(255, 255, 255, 0.7);
    animation: ring-pulse 2.2s var(--ease-out) infinite;
}

@keyframes ring-pulse {
    from {
        transform: scale(0.9);
        opacity: 1;
    }
    to {
        transform: scale(1.35);
        opacity: 0;
    }
}

.home-video-card:hover .home-video-play-btn {
    transform: translate(-50%, -50%) scale(1.1);
    background: var(--pink);
    color: #fff;
}

.video-card-body {
    padding: 14px 16px 16px;
    display: flex;
    flex-direction: column;
    flex: 1;
}

.video-cat-tag {
    align-self: flex-start;
    font-size: 10.5px;
    font-weight: 800;
    letter-spacing: 0.6px;
    text-transform: uppercase;
    color: var(--pink);
    background: var(--pink-soft);
    padding: 3px 9px;
    border-radius: 20px;
    margin-bottom: 8px;
}

.video-card-body h4 {
    margin: 0;
    font-size: 14.5px;
    font-weight: 800;
    line-height: 1.35;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.video-card-body p {
    margin: 6px 0 0;
    font-size: 12.5px;
    line-height: 1.5;
    color: var(--muted);
    flex: 1;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.video-card-actions {
    display: flex;
    gap: 8px;
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px solid var(--line);
}

.video-card-actions .button-primary {
    flex: 1;
}

/* Modal */
.trial-modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(15, 12, 19, 0.82);
    backdrop-filter: blur(8px);
    z-index: 9999;
    display: grid;
    place-items: center;
    padding: 16px;
}

.trial-modal-content {
    background: white;
    border-radius: 22px;
    max-width: 760px;
    width: 100%;
    overflow: hidden;
    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.45);
}

.trial-modal-header {
    padding: 16px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
}

.trial-modal-header h4 {
    margin: 4px 0 0;
    font-size: 17px;
    font-weight: 900;
}

.trial-close-btn {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    border: 0;
    background: var(--surface);
    color: var(--ink);
    display: grid;
    place-items: center;
    font-size: 18px;
    cursor: pointer;
    flex-shrink: 0;
    transition:
        background-color 0.2s,
        transform 0.3s var(--ease-spring);
}

.trial-close-btn:hover {
    background: var(--pink-soft);
    color: var(--pink);
    transform: rotate(90deg);
}

.trial-video-player-wrap {
    background: black;
}

.trial-video-elem {
    width: 100%;
    max-height: 440px;
    display: block;
}

.trial-modal-footer {
    padding: 16px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    flex-wrap: wrap;
    background: var(--surface);
}

.trial-modal-footer p {
    margin: 0;
    max-width: 440px;
    font-size: 13px;
    line-height: 1.5;
    color: var(--muted);
}

.modal-enter-active,
.modal-leave-active {
    transition: opacity 0.3s var(--ease-out);
}

.modal-enter-active .trial-modal-content,
.modal-leave-active .trial-modal-content {
    transition: transform 0.4s var(--ease-out);
}

.modal-enter-from,
.modal-leave-to {
    opacity: 0;
}

.modal-enter-from .trial-modal-content,
.modal-leave-to .trial-modal-content {
    transform: translateY(24px) scale(0.97);
}

@media (max-width: 1050px) {
    .video-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media (max-width: 580px) {
    /* Phones: one swipeable row per category instead of a very long stack */
    .video-grid {
        grid-template-columns: none;
        grid-auto-flow: column;
        grid-auto-columns: 80%;
        gap: 14px;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        scroll-padding-inline: 16px;
        margin-inline: -16px;
        padding: 4px 16px 10px;
        scrollbar-width: none;
    }

    .video-grid::-webkit-scrollbar {
        display: none;
    }

    .home-video-card {
        scroll-snap-align: start;
    }

    .cat-group-container {
        padding: 18px 16px;
    }

    .cat-video-filter-bar {
        flex-wrap: nowrap;
        overflow-x: auto;
        scrollbar-width: none;
        margin-inline: -10px;
        padding-inline: 10px;
    }

    .cat-filter-btn {
        white-space: nowrap;
    }
}
</style>
