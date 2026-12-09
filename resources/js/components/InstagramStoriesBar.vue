<script setup>
import { ref, defineAsyncComponent } from 'vue';
import {
    PhPlay as Play,
    PhFilePdf as FileText,
    PhPlus as Plus,
} from '@phosphor-icons/vue';
import { useTranslations } from '../composables/useTranslations';
import { sizedImage, plain, imgFallback, PLACEHOLDER_IMAGE } from '../lib/ui';

// The fullscreen viewer is only needed after a click: load it on demand
const InstagramStoryViewer = defineAsyncComponent(
    () => import('./InstagramStoryViewer.vue'),
);

const props = defineProps({
    stories: {
        type: Array,
        default: () => [],
    },
    currentCategory: {
        type: String,
        default: 'all',
    },
    title: {
        type: String,
        default: '',
    },
});

const { t, locale } = useTranslations();
const activeStoryIndex = ref(null);

const openStory = (index) => {
    activeStoryIndex.value = index;
};

const closeStory = () => {
    activeStoryIndex.value = null;
};
</script>

<template>
    <div v-if="stories.length" class="insta-stories-container">
        <div class="stories-header">
            <div class="stories-title-wrap">
                <span class="insta-gradient-badge">
                    {{ t('stories.eyebrow') }}
                </span>
                <h3 class="stories-title">
                    {{ title || t('stories.title') }}
                    <span class="live-dot"></span>
                </h3>
            </div>
            <span class="stories-hint">{{ t('stories.desc') }}</span>
        </div>

        <!-- Instagram Round Stories Carousel -->
        <div class="stories-scroll-track">
            <button
                v-for="(story, index) in stories"
                :key="story.id"
                type="button"
                class="story-bubble-wrap"
                :aria-label="plain(story.title)"
                @click="openStory(index)"
            >
                <div
                    class="story-ring"
                    :class="{ 'is-trending': story.is_trending }"
                >
                    <div class="story-avatar">
                        <img
                            :src="
                                sizedImage(
                                    story.thumbnail_url,
                                    240,
                                    PLACEHOLDER_IMAGE,
                                )
                            "
                            :alt="story.title"
                            width="110"
                            height="110"
                            loading="lazy"
                            decoding="async"
                            @error="imgFallback"
                        />
                        <span class="type-badge" :class="story.type">
                            <Play v-if="story.type === 'video'" />
                            <FileText v-else />
                        </span>
                    </div>
                </div>

                <div class="story-label-box">
                    <span v-if="story.is_trending" class="trending-pill">{{
                        t('stories.trending')
                    }}</span>
                    <span class="story-label">{{
                        plain(
                            locale === 'pl' && story.title_pl
                                ? story.title_pl
                                : story.title,
                        )
                    }}</span>
                </div>
            </button>

            <!-- Add Story / Ask Mama button -->
            <a href="#contact" class="story-bubble-wrap ask-bubble">
                <div class="story-ring ask-ring">
                    <div class="story-avatar ask-avatar">
                        <Plus />
                    </div>
                </div>
                <div class="story-label-box">
                    <span class="story-label font-bold text-pink-600">{{
                        t('stories.have_request')
                    }}</span>
                </div>
            </a>
        </div>

        <!-- Fullscreen Instagram Story Viewer -->
        <InstagramStoryViewer
            v-if="activeStoryIndex !== null"
            :stories="stories"
            :initial-index="activeStoryIndex"
            @close="closeStory"
        />
    </div>
</template>

<style scoped>
.insta-stories-container {
    margin: 28px 0 36px;
    padding: 22px 26px;
    background: #fff;
    border-radius: 24px;
    border: 1px solid var(--line);
    box-shadow: var(--shadow-sm);
}

.stories-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 18px;
}

.stories-title-wrap {
    display: flex;
    align-items: center;
    gap: 12px;
}

.insta-gradient-badge {
    display: inline-flex;
    align-items: center;
    color: var(--pink);
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 1.2px;
    text-transform: uppercase;
}

.stories-title {
    font-size: 20px;
    font-weight: 900;
    color: var(--ink);
    margin: 0;
    display: flex;
    align-items: center;
    gap: 8px;
}

.live-dot {
    width: 8px;
    height: 8px;
    background-color: var(--pink);
    border-radius: 50%;
    animation: pulse-ring 1.5s infinite;
}

@keyframes pulse-ring {
    0% {
        transform: scale(0.9);
        opacity: 0.8;
    }
    50% {
        transform: scale(1.4);
        opacity: 1;
    }
    100% {
        transform: scale(0.9);
        opacity: 0.8;
    }
}

.stories-hint {
    font-size: 12px;
    font-weight: 700;
    color: #7b7482;
}

.stories-scroll-track {
    display: flex;
    align-items: flex-start;
    gap: 20px;
    overflow-x: auto;
    padding: 6px 4px 14px;
    scrollbar-width: thin;
    scrollbar-color: var(--pink) transparent;
}

.stories-scroll-track::-webkit-scrollbar {
    height: 6px;
}
.stories-scroll-track::-webkit-scrollbar-thumb {
    background: var(--pink);
    border-radius: 10px;
}

.story-bubble-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 124px;
    flex: 0 0 124px;
    cursor: pointer;
    transition: transform 0.35s var(--ease-spring);
    user-select: none;
    background: none;
    border: 0;
    padding: 4px 0 0;
    font: inherit;
    color: inherit;
}

.story-bubble-wrap:hover {
    transform: translateY(-4px);
}

.story-bubble-wrap:hover .story-avatar img {
    transform: scale(1.08);
}

.story-ring {
    width: 110px;
    height: 110px;
    border-radius: 50%;
    padding: 4px;
    background: linear-gradient(
        45deg,
        var(--yellow) 0%,
        var(--pink) 60%,
        #9b1fd1 100%
    );
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 6px 16px rgba(224, 6, 122, 0.2);
    position: relative;
    isolation: isolate;
    overflow: hidden;
}

/* Trending: the gradient border spins (only the ring, never the photo) */
.story-ring.is-trending::before {
    content: '';
    position: absolute;
    inset: -50%;
    z-index: -1;
    background: conic-gradient(
        var(--yellow),
        var(--pink),
        #9b1fd1,
        var(--pink),
        var(--yellow)
    );
    animation: ring-spin 3s linear infinite;
}

@keyframes ring-spin {
    to {
        transform: rotate(360deg);
    }
}

.story-avatar {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    border: 2px solid #ffffff;
    overflow: hidden;
    position: relative;
    background: #eee;
}

.story-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.5s var(--ease-out);
}

.type-badge {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: center;
    font-size: 10px;
    color: white;
    background: rgba(0, 0, 0, 0.6);
    padding: 2px 0 3px;
    backdrop-filter: blur(2px);
}

.type-badge.video svg {
    fill: currentColor;
}

.type-badge.pdf {
    background: var(--pink);
}

.story-label-box {
    margin-top: 8px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
}

.trending-pill {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    font-size: 9.5px;
    font-weight: 800;
    background: var(--yellow);
    color: var(--ink);
    padding: 1px 7px;
    border-radius: 12px;
    white-space: nowrap;
}

.story-label {
    font-size: 11px;
    font-weight: 700;
    color: #2b2531;
    line-height: 1.25;
    text-align: center;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.ask-ring {
    background: #f1e9f0;
    box-shadow: none;
}

.ask-avatar {
    display: flex;
    align-items: center;
    justify-content: center;
    background: #fff;
    color: var(--pink);
    font-size: 26px;
}

.ask-bubble:hover .ask-avatar {
    background: var(--pink);
    color: #fff;
}

.ask-avatar {
    transition:
        background-color 0.25s,
        color 0.25s;
}

@media (max-width: 600px) {
    .stories-title-wrap {
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
    }

    .story-bubble-wrap {
        width: 106px;
        flex: 0 0 106px;
    }

    .story-ring {
        width: 96px;
        height: 96px;
        padding: 3.5px;
    }
}
</style>
