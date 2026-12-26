<script setup>
import SiteBreadcrumb from './SiteBreadcrumb.vue';

// Same bold look as the category pages: pink band, glossy bubbles,
// yellow tag, big white title and a dripping edge.
const bubbles = ['bb1', 'bb2', 'bb3', 'bb4', 'bb5', 'bb6'];

defineProps({
    eyebrow: { type: String, default: '' },
    title: { type: String, required: true },
    highlight: { type: String, default: '' },
    description: { type: String, default: '' },
    crumb: { type: String, default: '' },
    bigBubbles: { type: Boolean, default: false },
});
</script>

<template>
    <section class="page-hero" :class="{ big: bigBubbles }">
        <div class="page-hero-bg" aria-hidden="true">
            <span v-for="b in bubbles" :key="b" class="bubble" :class="b"></span>
            <span class="dots dots-yellow"></span>
            <span class="dots dots-white"></span>
        </div>
        <div class="section-wrap page-hero-inner">
            <SiteBreadcrumb
                v-if="crumb"
                class="crumbs hero-in"
                tone="dark"
                style="--d: 0ms"
                :items="[{ label: crumb }]"
            />
            <span v-if="eyebrow" class="eyebrow hero-in" style="--d: 60ms">{{
                eyebrow
            }}</span>
            <h1 class="hero-in" style="--d: 120ms">
                {{ title }}
                <span v-if="highlight" class="hl">{{ highlight }}</span>
            </h1>
            <p v-if="description" class="hero-in" style="--d: 180ms">
                {{ description }}
            </p>
            <div
                v-if="$slots.default"
                class="page-hero-actions hero-in"
                style="--d: 240ms"
            >
                <slot />
            </div>
        </div>
        <svg
            class="page-drip"
            viewBox="0 0 1440 110"
            preserveAspectRatio="none"
            aria-hidden="true"
        >
            <path
                d="M0 0h1440v26c-40 0-60 10-70 30s-8 44-24 44-16-24-16-42-20-30-60-30-110 6-170 6-70 0-80 20-6 56-24 56-20-32-20-52-30-30-90-30-140 2-200 2-80 4-86 24-4 38-20 38-18-20-18-38-40-24-110-24-110 8-170 6-60-4-76 16-10 50-28 50-22-32-22-50S70 28 0 26Z"
            />
        </svg>
    </section>
</template>

<style scoped>
.page-hero {
    position: relative;
    isolation: isolate;
    z-index: 1;
    margin-top: -80px;
    padding: 150px 0 64px;
    margin-bottom: 104px; /* room for the dripping edge */
    background: var(--pink);
    color: #fff;
}

.page-hero-bg {
    position: absolute;
    inset: 0;
    z-index: -1;
    overflow: hidden;
    pointer-events: none;
}

.page-drip {
    position: absolute;
    top: calc(100% - 1px);
    left: 0;
    width: 100%;
    height: 90px;
    fill: var(--pink);
    pointer-events: none;
}

.bubble {
    position: absolute;
    border-radius: 50%;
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
    animation: bubble-float 9s ease-in-out infinite;
}

.bb1 {
    width: 330px;
    height: 330px;
    left: 3%;
    top: 12%;
}
.bb2 {
    width: 120px;
    height: 120px;
    left: 20%;
    bottom: 8%;
    animation-delay: -3s;
}
.bb3 {
    width: 260px;
    height: 260px;
    right: 3%;
    top: 6%;
    animation-delay: -6s;
}
.bb4 {
    width: 70px;
    height: 70px;
    right: 24%;
    bottom: 14%;
    animation-delay: -2s;
}
.bb5 {
    width: 46px;
    height: 46px;
    left: 34%;
    top: 14%;
    animation-delay: -5s;
}
.bb6 {
    width: 150px;
    height: 150px;
    right: 12%;
    bottom: -40px;
    animation-delay: -7s;
}

/* extra-large bubbles (About page) */
.big .bb1 {
    width: 520px;
    height: 520px;
    left: -110px;
    top: 4%;
}
.big .bb2 {
    width: 200px;
    height: 200px;
    left: 17%;
    bottom: -20px;
}
.big .bb3 {
    width: 430px;
    height: 430px;
    right: -70px;
    top: -40px;
}
.big .bb4 {
    width: 120px;
    height: 120px;
    right: 26%;
    bottom: 8%;
}
.big .bb5 {
    width: 76px;
    height: 76px;
    left: 36%;
    top: 10%;
}
.big .bb6 {
    width: 270px;
    height: 270px;
    right: 8%;
    bottom: -110px;
}

@keyframes bubble-float {
    0%,
    100% {
        translate: 0 0;
    }
    50% {
        translate: 8px -20px;
    }
}

.dots {
    position: absolute;
    width: 200px;
    height: 120px;
    -webkit-mask-image: radial-gradient(closest-side, #000 45%, transparent);
    mask-image: radial-gradient(closest-side, #000 45%, transparent);
}

.dots-yellow {
    right: 30%;
    bottom: 24px;
    background: radial-gradient(
            circle,
            rgba(255, 210, 31, 0.95) 0 6px,
            transparent 7px
        )
        0 0 / 28px 28px;
}

.dots-white {
    left: 30%;
    top: 22px;
    background: radial-gradient(
            circle,
            rgba(255, 255, 255, 0.5) 0 5px,
            transparent 6px
        )
        0 0 / 26px 26px;
}

.page-hero-inner {
    position: relative;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.crumbs {
    margin-bottom: 22px;
}

.eyebrow {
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

h1 {
    margin: 18px 0 16px;
    max-width: 900px;
    font-size: clamp(36px, 5.4vw, 66px);
    font-weight: 900;
    line-height: 1.02;
    letter-spacing: -2px;
    text-transform: uppercase;
}

/* the highlighted words become a dark sticker with yellow text */
.hl {
    display: inline-block;
    margin-top: 8px;
    padding: 4px 16px 8px;
    border-radius: 16px;
    background: var(--ink);
    color: var(--yellow);
    rotate: -2deg;
}

p {
    margin: 0;
    max-width: 620px;
    color: rgba(255, 255, 255, 0.92);
    font-size: 17px;
    line-height: 1.6;
}

.page-hero-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
    margin-top: 26px;
}

/* buttons passed in by each page: keep them readable on pink */
.page-hero-actions :deep(.button-primary) {
    background: var(--yellow);
    color: var(--ink);
    border-color: var(--yellow);
}

.page-hero-actions :deep(.button-outline),
.page-hero-actions :deep(.button-ghost),
.page-hero-actions :deep(.button-secondary) {
    background: #fff;
    color: var(--ink);
    border-color: #fff;
}

.hero-in {
    animation: ph-in 0.8s var(--ease-out) both;
    animation-delay: var(--d, 0ms);
}

@keyframes ph-in {
    from {
        opacity: 0;
        transform: translateY(16px);
    }
}

@media (prefers-reduced-motion: reduce) {
    .bubble {
        animation: none;
    }
}

@media (max-width: 768px) {
    .page-hero {
        padding: 124px 0 48px;
        margin-top: -76px;
        margin-bottom: 62px;
    }

    .page-drip {
        height: 50px;
    }

    .bb1 {
        width: 190px;
        height: 190px;
        left: -60px;
    }
    .bb3 {
        width: 170px;
        height: 170px;
        right: -50px;
    }
    .big .bb1 {
        width: 300px;
        height: 300px;
        left: -110px;
    }
    .big .bb3 {
        width: 260px;
        height: 260px;
        right: -100px;
    }
    .bb5,
    .bb2,
    .bb6,
    .dots-yellow,
    .dots-white {
        display: none;
    }

    p {
        font-size: 15px;
    }
}
</style>
