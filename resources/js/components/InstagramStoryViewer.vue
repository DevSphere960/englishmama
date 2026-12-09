<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import {
    PhSpeakerSlash,
    PhSpeakerHigh,
    PhPlay,
    PhPause,
    PhX,
    PhFilePdf,
} from '@phosphor-icons/vue';
import { useTranslations } from '../composables/useTranslations';
import { parseMediaUrl } from '../lib/media';

const props = defineProps({
    stories: {
        type: Array,
        required: true,
    },
    initialIndex: {
        type: Number,
        default: 0,
    },
});

const emit = defineEmits(['close']);
const { t, locale } = useTranslations();

const currentIndex = ref(props.initialIndex);
const progress = ref(0);
const isPaused = ref(false);
// Browsers only autoplay video without sound; the speaker button turns sound on.
const isMuted = ref(true);
const isLoading = ref(false);
const failed = ref(false);
const videoRef = ref(null);
let timer = null;
let skipTimer = null;

const currentStory = () => props.stories[currentIndex.value];
const isVideo = () => currentStory()?.type === 'video';
const parsedStoryMedia = computed(() =>
    parseMediaUrl(
        currentStory()?.media_url || currentStory()?.trial_video_url,
    ),
);
const isIframeStory = () =>
    isVideo() && parsedStoryMedia.value.kind === 'iframe';

/** PDF stories (and videos whose length is unknown) advance on a timer. */
const startTimer = (duration) => {
    clearInterval(timer);
    const interval = 50;
    const step = (interval / duration) * 100;
    timer = setInterval(() => {
        if (!isPaused.value) {
            progress.value = Math.min(100, progress.value + step);
            if (progress.value >= 100) nextStory();
        }
    }, interval);
};

const resetStory = () => {
    clearInterval(timer);
    clearTimeout(skipTimer);
    progress.value = 0;
    isPaused.value = false;
    failed.value = false;
    isLoading.value = isVideo() && !isIframeStory();
    if (!isVideo()) startTimer(7000);
    else if (isIframeStory()) startTimer(15000);
};

const nextStory = () => {
    if (currentIndex.value < props.stories.length - 1) {
        currentIndex.value++;
        resetStory();
    } else {
        emit('close');
    }
};

const prevStory = () => {
    if (currentIndex.value > 0) {
        currentIndex.value--;
        resetStory();
    }
};

/* ---------- Video events: progress follows the real video ---------- */
const playVideo = async () => {
    const v = videoRef.value;
    if (!v) return;
    v.muted = isMuted.value;
    try {
        await v.play();
    } catch (err) {
        // Sound not allowed yet: retry muted
        if (err?.name === 'NotAllowedError' && !v.muted) {
            isMuted.value = true;
            v.muted = true;
            try {
                await v.play();
            } catch {
                /* still blocked: the user can tap play */
                isPaused.value = true;
            }
        }
    }
};

const onLoaded = () => {
    isLoading.value = false;
    const v = videoRef.value;
    if (v && !Number.isFinite(v.duration)) startTimer(15000);
    if (!isPaused.value) playVideo();
};

const onTimeUpdate = () => {
    const v = videoRef.value;
    if (v && Number.isFinite(v.duration) && v.duration > 0) {
        progress.value = (v.currentTime / v.duration) * 100;
    }
};

const onVideoError = () => {
    isLoading.value = false;
    failed.value = true;
    // Show the message briefly, then move on
    skipTimer = setTimeout(nextStory, 4000);
};

const togglePause = () => {
    if (failed.value) return;
    isPaused.value = !isPaused.value;
    const v = videoRef.value;
    if (v) {
        if (isPaused.value) v.pause();
        else playVideo();
    }
};

const toggleMute = () => {
    isMuted.value = !isMuted.value;
    if (videoRef.value) {
        videoRef.value.muted = isMuted.value;
        if (!isMuted.value && videoRef.value.paused && !isPaused.value)
            playVideo();
    }
};

onMounted(() => {
    document.body.style.overflow = 'hidden';
    resetStory();
    window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
    document.body.style.overflow = '';
    clearInterval(timer);
    clearTimeout(skipTimer);
    window.removeEventListener('keydown', handleKeydown);
});

const handleKeydown = (e) => {
    if (e.key === 'Escape') emit('close');
    if (e.key === 'ArrowRight') nextStory();
    if (e.key === 'ArrowLeft') prevStory();
    if (e.key === ' ') togglePause();
};
</script>

<template>
    <!-- Rendered on <body>: the stories section is animated with a CSS transform,
         which would otherwise trap this full-screen overlay inside it. -->
    <Teleport to="body">
        <div
            class="story-modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Story"
            @click.self="$emit('close')"
        >
            <div class="story-modal-card">
                <!-- Top Progress Bars -->
                <div class="story-progress-strip">
                    <div
                        v-for="(story, idx) in stories"
                        :key="story.id"
                        class="progress-track"
                    >
                        <div
                            class="progress-fill"
                            :style="{
                                width:
                                    idx < currentIndex
                                        ? '100%'
                                        : idx === currentIndex
                                          ? `${progress}%`
                                          : '0%',
                            }"
                        ></div>
                    </div>
                </div>

                <!-- Story Header -->
                <div class="story-header-bar">
                    <div class="story-author-info">
                        <img
                            src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80"
                            alt="English Mama"
                            class="author-avatar"
                        />
                        <div>
                            <strong>English Mama </strong>
                            <small
                                >{{ currentStory()?.category?.toUpperCase() }} ·
                                {{
                                    currentStory()?.type === 'video'
                                        ? 'Reel'
                                        : 'PDF Guide'
                                }}</small
                            >
                        </div>
                    </div>
                    <div class="story-header-actions">
                        <button
                            v-if="currentStory()?.type === 'video'"
                            class="action-btn"
                            type="button"
                            :aria-label="isMuted ? 'Turn sound on' : 'Mute'"
                            @click.stop="toggleMute"
                        >
                            <PhSpeakerSlash v-if="isMuted" weight="fill" />
                            <PhSpeakerHigh v-else weight="fill" />
                        </button>
                        <button
                            class="action-btn"
                            type="button"
                            @click="togglePause"
                        >
                            <PhPlay v-if="isPaused" weight="fill" />
                            <PhPause v-else weight="fill" />
                        </button>
                        <button
                            class="action-btn close-btn"
                            type="button"
                            @click="$emit('close')"
                        >
                            <PhX weight="bold" />
                        </button>
                    </div>
                </div>

                <!-- Left / Right Click Nav Zones -->
                <div class="nav-zone nav-left" @click="prevStory"></div>
                <div class="nav-zone nav-right" @click="nextStory"></div>

                <!-- Main Story Media Content -->
                <div class="story-body" @click="togglePause">
                    <!-- Video Story -->
                    <template v-if="currentStory()?.type === 'video'">
                        <iframe
                            v-if="isIframeStory()"
                            :key="`iframe-${currentStory()?.id}`"
                            :src="parsedStoryMedia.src"
                            class="story-video"
                            style="border:0;width:100%;height:100%;"
                            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                            allowfullscreen
                            @click.stop
                        ></iframe>
                        <video
                            v-else
                            :key="currentStory()?.id"
                            ref="videoRef"
                            :src="parsedStoryMedia.src"
                            :poster="currentStory()?.thumbnail_url || undefined"
                            autoplay
                            muted
                            playsinline
                            preload="auto"
                            class="story-video"
                            @loadedmetadata="onLoaded"
                            @timeupdate="onTimeUpdate"
                            @waiting="isLoading = true"
                            @playing="isLoading = false"
                            @ended="nextStory"
                            @error="onVideoError"
                        ></video>
                        <div
                            v-if="isLoading && !failed"
                            class="story-state"
                            aria-live="polite"
                        >
                            <span
                                class="story-spinner"
                                aria-hidden="true"
                            ></span>
                            <span>Loading video…</span>
                        </div>
                        <div v-if="failed" class="story-state" role="alert">
                            <strong
                                >This video can't be played right now</strong
                            >
                            <span>Skipping to the next story…</span>
                        </div>
                        <div
                            v-else-if="isPaused && !isLoading"
                            class="story-state paused"
                            aria-hidden="true"
                        >
                            <PhPlay weight="fill" />
                        </div>
                    </template>

                    <!-- PDF Story -->
                    <template v-else>
                        <div class="story-pdf-card">
                            <div class="pdf-stamp">PDF GUIDE</div>
                            <div class="pdf-icon-huge"><PhFilePdf /></div>
                            <h3>
                                {{
                                    locale === 'pl' && currentStory()?.title_pl
                                        ? currentStory()?.title_pl
                                        : currentStory()?.title
                                }}
                            </h3>
                            <p>{{ currentStory()?.caption }}</p>
                            <a
                                :href="currentStory()?.media_url"
                                target="_blank"
                                download
                                class="pdf-download-btn"
                                @click.stop
                            >
                                Download PDF Worksheet
                            </a>
                        </div>
                    </template>
                </div>

                <!-- Bottom Caption & Actions -->
                <div class="story-footer">
                    <div class="story-caption-box">
                        <span
                            v-if="currentStory()?.is_trending"
                            class="trending-tag"
                            >TRENDING STORY</span
                        >
                        <h4>
                            {{
                                locale === 'pl' && currentStory()?.title_pl
                                    ? currentStory()?.title_pl
                                    : currentStory()?.title
                            }}
                        </h4>
                        <p>{{ currentStory()?.caption }}</p>
                    </div>
                    <div class="story-cta-row">
                        <a
                            href="#booking"
                            class="story-cta-btn"
                            @click="$emit('close')"
                        >
                            Book Free Trial
                        </a>
                        <a
                            href="#services"
                            class="story-cta-outline"
                            @click="$emit('close')"
                        >
                            View Lessons
                        </a>
                    </div>
                </div>
            </div>
        </div>
    </Teleport>
</template>

<style scoped>
.story-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.88);
    backdrop-filter: blur(8px);
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
}

.story-modal-card {
    position: relative;
    width: min(420px, 100%);
    height: min(720px, 94vh);
    background: #110e14;
    border-radius: 28px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 25px 60px rgba(0, 0, 0, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.1);
}

.story-progress-strip {
    position: absolute;
    top: 12px;
    left: 12px;
    right: 12px;
    display: flex;
    gap: 5px;
    z-index: 20;
}

.progress-track {
    flex: 1;
    height: 3px;
    background: rgba(255, 255, 255, 0.35);
    border-radius: 4px;
    overflow: hidden;
}

.progress-fill {
    height: 100%;
    background: #ffffff;
    transition: width 0.05s linear;
}

.story-header-bar {
    position: absolute;
    top: 24px;
    left: 12px;
    right: 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    z-index: 20;
    color: white;
}

.story-author-info {
    display: flex;
    align-items: center;
    gap: 10px;
}

.author-avatar {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    border: 2px solid var(--pink);
}

.story-author-info strong {
    display: block;
    font-size: 13px;
    font-weight: 800;
}

.story-author-info small {
    font-size: 10px;
    color: rgba(255, 255, 255, 0.7);
}

.story-header-actions {
    display: flex;
    gap: 8px;
}

.action-btn {
    background: rgba(0, 0, 0, 0.4);
    border: 0;
    color: white;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 14px;
    cursor: pointer;
    backdrop-filter: blur(4px);
}

.close-btn {
    font-weight: 900;
    font-size: 16px;
}

.nav-zone {
    position: absolute;
    top: 70px;
    bottom: 120px;
    width: 30%;
    z-index: 10;
    cursor: pointer;
}

.nav-left {
    left: 0;
}
.nav-right {
    right: 0;
}

.story-body {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    background: #000;
    cursor: pointer;
}

.story-video {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.story-pdf-card {
    padding: 30px 24px;
    background: linear-gradient(135deg, #1f1b24, #2a2233);
    border-radius: 20px;
    margin: 20px;
    text-align: center;
    color: white;
    border: 1px solid rgba(224, 6, 122, 0.3);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}

.pdf-stamp {
    display: inline-block;
    background: var(--pink);
    color: white;
    font-size: 10px;
    font-weight: 900;
    padding: 3px 10px;
    border-radius: 20px;
    margin-bottom: 15px;
}

.pdf-icon-huge {
    font-size: 54px;
    margin-bottom: 12px;
}

.story-pdf-card h3 {
    font-size: 18px;
    font-weight: 800;
    margin: 0 0 8px;
}

.story-pdf-card p {
    font-size: 12px;
    color: #ccc;
    line-height: 1.5;
    margin-bottom: 20px;
}

.pdf-download-btn {
    display: inline-block;
    background: var(--yellow);
    color: var(--ink);
    font-weight: 900;
    font-size: 12px;
    padding: 10px 20px;
    border-radius: 30px;
    text-decoration: none;
    transition: transform 0.2s;
}

.pdf-download-btn:hover {
    transform: scale(1.05);
}

.story-footer {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 20px 16px 18px;
    background: linear-gradient(
        to top,
        rgba(0, 0, 0, 0.95) 0%,
        rgba(0, 0, 0, 0.6) 70%,
        transparent 100%
    );
    color: white;
    z-index: 20;
}

.trending-tag {
    background: #ff5500;
    color: white;
    font-size: 9px;
    font-weight: 900;
    padding: 2px 7px;
    border-radius: 10px;
    display: inline-block;
    margin-bottom: 4px;
}

.story-caption-box h4 {
    font-size: 14px;
    margin: 2px 0 4px;
    font-weight: 800;
}

.story-caption-box p {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.8);
    margin: 0 0 12px;
    line-height: 1.35;
}

.story-cta-row {
    display: flex;
    gap: 10px;
}

.story-cta-btn {
    flex: 1;
    background: var(--pink);
    color: white;
    font-size: 12px;
    font-weight: 900;
    padding: 10px;
    border-radius: 30px;
    text-align: center;
    text-decoration: none;
}

.story-cta-outline {
    flex: 1;
    background: rgba(255, 255, 255, 0.15);
    color: white;
    border: 1px solid rgba(255, 255, 255, 0.4);
    font-size: 12px;
    font-weight: 800;
    padding: 10px;
    border-radius: 30px;
    text-align: center;
    text-decoration: none;
}

.story-state {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 10px;
    padding: 24px;
    text-align: center;
    color: #fff;
    font-size: 14px;
    background: rgba(17, 14, 20, 0.45);
    pointer-events: none;
    z-index: 5;
}

.story-state strong {
    font-size: 16px;
}

.story-state.paused {
    background: transparent;
    font-size: 56px;
    opacity: 0.85;
}

.story-spinner {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 3px solid rgba(255, 255, 255, 0.3);
    border-top-color: #ffd21f;
    animation: story-spin 0.8s linear infinite;
}

@keyframes story-spin {
    to {
        transform: rotate(360deg);
    }
}

@media (prefers-reduced-motion: reduce) {
    .story-spinner {
        animation-duration: 2s;
    }
}
</style>
