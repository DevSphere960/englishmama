<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

defineOptions({
    inheritAttrs: false,
});

type Props = {
    className?: HTMLAttributes['class'];
};

defineProps<Props>();
</script>

<template>
    <!-- English Mama brand mark (same artwork as public/favicon.svg) -->
    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        :class="className"
        v-bind="$attrs"
    >
        <defs>
            <linearGradient id="em-logo-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#ff2d95" />
                <stop offset=".55" stop-color="#e0067a" />
                <stop offset="1" stop-color="#b80064" />
            </linearGradient>
        </defs>
        <rect width="64" height="64" rx="15" fill="url(#em-logo-g)" />
        <path
            d="M13 46V19l16 17 16-17v27"
            fill="none"
            stroke="#fff"
            stroke-width="7"
            stroke-linecap="round"
            stroke-linejoin="round"
        />
        <circle cx="54" cy="45.5" r="4.6" fill="#ffd21f" />
    </svg>
</template>
