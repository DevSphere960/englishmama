<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useTranslations } from '../composables/useTranslations';
import { parseMediaUrl } from '../lib/media';

/**
 * One player for every kind of video: direct files and YouTube / Vimeo /
 * Instagram / TikTok / Snapchat / Cloudflare embeds.
 *
 * The video always sits inside a dark "stage" that adapts to its shape:
 *  - wide videos fill the stage,
 *  - tall (phone) videos are centred at full height with a soft blurred
 *    backdrop on both sides instead of ugly black bars,
 *  - square videos are centred the same way.
 * Nothing is ever stretched or cropped, and the stage never grows taller
 * than the screen.
 */
const props = withDefaults(
    defineProps<{
        src?: string | null;
        poster?: string | null;
        autoplay?: boolean;
        controls?: boolean;
        muted?: boolean;
        className?: string;
    }>(),
    {
        src: '',
        poster: '',
        autoplay: true,
        controls: true,
        muted: false,
        className: '',
    },
);

const { locale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);

const parsed = computed(() => parseMediaUrl(props.src));

/** Embeds that are made for phones are tall by nature. */
const embedIsTall = computed(() => {
    const p = parsed.value;
    if (p.kind !== 'iframe') return false;
    if (['instagram', 'tiktok', 'snapchat'].includes(p.provider)) return true;
    return p.provider === 'youtube' && /\/shorts\//i.test(p.originalUrl);
});

// width / height of the real video; learnt from the file once it loads.
const ratio = ref(16 / 9);
const ready = ref(false);
const failed = ref(false);

watch(
    () => props.src,
    () => {
        ratio.value = embedIsTall.value ? 9 / 16 : 16 / 9;
        ready.value = false;
        failed.value = false;
    },
    { immediate: true },
);

const shape = computed<'wide' | 'tall' | 'square'>(() => {
    if (parsed.value.kind === 'iframe')
        return embedIsTall.value ? 'tall' : 'wide';
    if (ratio.value < 0.85) return 'tall';
    if (ratio.value < 1.15) return 'square';
    return 'wide';
});

// Keep odd shapes sensible (very long banners, etc.).
const stageRatio = computed(() => Math.min(Math.max(ratio.value, 1), 2.4));

function onMeta(e: Event) {
    const v = e.target as HTMLVideoElement;
    if (v.videoWidth && v.videoHeight) {
        ratio.value = v.videoWidth / v.videoHeight;
    }
}

// The browser may already know the size before this page's scripts attach
// (server-rendered page), so also check once on mount and when frames load.
const videoEl = ref<HTMLVideoElement | null>(null);
onMounted(() => {
    const v = videoEl.value;
    if (!v) return;
    if (v.videoWidth) onMeta({ target: v } as unknown as Event);
    if (v.readyState >= 2) ready.value = true;
    if (v.error) failed.value = true;
});

const stageStyle = computed(() => ({
    '--mp-ratio': String(
        shape.value === 'wide' ? stageRatio.value : ratio.value,
    ),
}));

const backdrop = computed(() =>
    props.poster ? { backgroundImage: `url("${props.poster}")` } : {},
);
</script>

<template>
    <div
        v-if="parsed.src"
        class="mp-stage"
        :class="[
            `mp-${shape}`,
            { 'mp-ready': ready, 'mp-embed': parsed.kind === 'iframe' },
        ]"
        :style="stageStyle"
    >
        <!-- soft blurred picture behind the video, so empty space looks designed -->
        <div class="mp-backdrop" :style="backdrop" aria-hidden="true"></div>

        <iframe
            v-if="parsed.kind === 'iframe'"
            :key="parsed.src"
            :src="parsed.src"
            class="mp-frame"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowfullscreen
            loading="lazy"
            referrerpolicy="strict-origin-when-cross-origin"
            @load="ready = true"
        ></iframe>
        <video
            v-else
            :key="parsed.src"
            :src="parsed.src"
            :poster="poster || undefined"
            :controls="controls"
            :autoplay="autoplay"
            :muted="muted"
            playsinline
            preload="metadata"
            ref="videoEl"
            class="mp-video"
            @loadedmetadata="onMeta"
            @loadeddata="
                onMeta($event);
                ready = true;
            "
            @error="failed = true"
        ></video>

        <div v-if="!ready && !failed" class="mp-loading" aria-hidden="true">
            <span class="mp-spinner"></span>
        </div>

        <div v-if="failed" class="mp-error" role="alert">
            <strong>{{
                L(
                    "This video can't be played right now",
                    'Ten film nie jest teraz dostępny',
                )
            }}</strong>
            <span>{{
                L(
                    'Please try again in a moment.',
                    'Spróbuj ponownie za chwilę.',
                )
            }}</span>
        </div>
    </div>
</template>

<style scoped>
.mp-stage {
    --mp-max: min(72vh, 640px);
    position: relative;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    isolation: isolate;
    background: #0d0b12;
    container-type: size;
}

/* Wide videos take their own shape; capped so the modal always fits the screen. */
.mp-wide {
    aspect-ratio: var(--mp-ratio);
    max-height: var(--mp-max);
}

/* Phone-shaped and square videos use a fixed, comfortable height. */
.mp-tall {
    height: min(76vh, 680px);
}

.mp-square {
    aspect-ratio: 1;
    max-height: min(70vh, 560px);
    width: min(100%, 560px);
    margin-inline: auto;
}

.mp-backdrop {
    position: absolute;
    inset: -24px;
    z-index: -1;
    background:
        radial-gradient(
            circle at 25% 20%,
            rgba(224, 6, 122, 0.35),
            transparent 55%
        ),
        radial-gradient(
            circle at 80% 85%,
            rgba(255, 196, 0, 0.18),
            transparent 50%
        ),
        #15111d;
    background-size: cover;
    background-position: center;
    filter: blur(28px) saturate(1.3) brightness(0.7);
    transform: scale(1.1);
}

.mp-video {
    display: block;
    height: 100%;
    width: auto;
    max-width: 100%;
    max-height: 100%;
    flex: 0 1 auto;
    min-width: 0;
    aspect-ratio: var(--mp-ratio);
    object-fit: contain;
    background: transparent;
}

/* In a tall stage the box hugs the video so the controls match its width. */
.mp-tall .mp-video {
    border-radius: 0;
    box-shadow: 0 0 60px rgba(0, 0, 0, 0.45);
}

.mp-frame {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
    background: #000;
}

/* Tall embeds (Reels, TikTok, Shorts) stay phone-width and centred. */
.mp-tall .mp-frame {
    inset: 0 auto;
    left: 50%;
    width: min(100cqw, 400px);
    transform: translateX(-50%);
}

.mp-loading,
.mp-error {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    pointer-events: none;
}

.mp-loading {
    background: rgba(13, 11, 18, 0.35);
}

.mp-ready .mp-loading {
    display: none;
}

.mp-spinner {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 3px solid rgba(255, 255, 255, 0.25);
    border-top-color: #fff;
    animation: mp-spin 0.8s linear infinite;
}

.mp-error {
    align-content: center;
    gap: 6px;
    text-align: center;
    padding: 24px;
    color: #fff;
    background: rgba(13, 11, 18, 0.82);
}

.mp-error strong {
    font-size: 16px;
}

.mp-error span {
    font-size: 13px;
    opacity: 0.75;
}

@keyframes mp-spin {
    to {
        transform: rotate(360deg);
    }
}

@media (max-width: 640px) {
    .mp-tall {
        height: min(70vh, 560px);
    }
}

@media (prefers-reduced-motion: reduce) {
    .mp-spinner {
        animation-duration: 2.4s;
    }
}
</style>
