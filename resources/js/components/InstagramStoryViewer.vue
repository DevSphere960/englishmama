<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import {
    PhSpeakerSlash,
    PhSpeakerHigh,
    PhPlay,
    PhPause,
    PhX,
    PhFilePdf,
} from '@phosphor-icons/vue';
import { useTranslations } from '../composables/useTranslations';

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
const isMuted = ref(false);
const videoRef = ref(null);
let timer = null;

const currentStory = () => props.stories[currentIndex.value];

const startStoryTimer = () => {
    clearInterval(timer);
    progress.value = 0;

    const duration = currentStory()?.type === 'video' ? 15000 : 7000;
    const interval = 50;
    const step = (interval / duration) * 100;

    timer = setInterval(() => {
        if (!isPaused.value) {
            progress.value += step;
            if (progress.value >= 100) {
                nextStory();
            }
        }
    }, interval);
};

const nextStory = () => {
    if (currentIndex.value < props.stories.length - 1) {
        currentIndex.value++;
        startStoryTimer();
    } else {
        emit('close');
    }
};

const prevStory = () => {
    if (currentIndex.value > 0) {
        currentIndex.value--;
        startStoryTimer();
    }
};

const togglePause = () => {
    isPaused.value = !isPaused.value;
    if (videoRef.value) {
        if (isPaused.value) videoRef.value.pause();
        else videoRef.value.play();
    }
};

const toggleMute = () => {
    isMuted.value = !isMuted.value;
    if (videoRef.value) {
        videoRef.value.muted = isMuted.value;
    }
};

watch(
    () => currentIndex.value,
    () => {
        progress.value = 0;
    },
);

onMounted(() => {
    startStoryTimer();
    window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
    clearInterval(timer);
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
    <div class="story-modal-overlay" @click.self="$emit('close')">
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
                        @click="toggleMute"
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
                    <video
                        ref="videoRef"
                        :src="currentStory()?.media_url"
                        autoplay
                        playsinline
                        loop
                        :muted="isMuted"
                        class="story-video"
                    ></video>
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
</style>
