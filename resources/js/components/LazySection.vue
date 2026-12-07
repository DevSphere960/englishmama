<script setup>
/**
 * Renders its slot only when the placeholder approaches the viewport.
 * Pair with defineAsyncComponent so below-the-fold JS/CSS is fetched on demand.
 */
import { ref, onMounted, onBeforeUnmount } from 'vue';

const props = defineProps({
    minHeight: { type: String, default: '600px' },
    rootMargin: { type: String, default: '800px 0px' },
});

const visible = ref(false);
const el = ref(null);
let io = null;

onMounted(() => {
    if (!('IntersectionObserver' in window)) {
        visible.value = true;
        return;
    }
    io = new IntersectionObserver(
        ([entry]) => {
            if (entry.isIntersecting) {
                visible.value = true;
                io.disconnect();
            }
        },
        { rootMargin: props.rootMargin },
    );
    io.observe(el.value);
});

onBeforeUnmount(() => io?.disconnect());
</script>

<template>
    <slot v-if="visible" />
    <div
        v-else
        ref="el"
        :style="{ minHeight: props.minHeight }"
        aria-hidden="true"
    ></div>
</template>
