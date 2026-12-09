<script setup lang="ts">
import { computed } from 'vue';
import { parseMediaUrl } from '../lib/media';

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
        className: 'trial-video-elem',
    },
);

const parsed = computed(() => parseMediaUrl(props.src));
</script>

<template>
    <iframe
        v-if="parsed.kind === 'iframe' && parsed.src"
        :key="parsed.src"
        :src="parsed.src"
        :class="className"
        style="width: 100%; aspect-ratio: 16 / 9; border: 0; min-height: 320px; background: #000;"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowfullscreen
        loading="lazy"
        referrerpolicy="strict-origin-when-cross-origin"
    ></iframe>
    <video
        v-else-if="parsed.src"
        :key="parsed.src"
        :src="parsed.src"
        :poster="poster || undefined"
        :controls="controls"
        :autoplay="autoplay"
        :muted="muted"
        playsinline
        preload="metadata"
        :class="className"
    ></video>
</template>
