<script setup>
import { Link } from '@inertiajs/vue3';
import { PhCaretRight } from '@phosphor-icons/vue';

defineProps({
    eyebrow: { type: String, default: '' },
    title: { type: String, required: true },
    highlight: { type: String, default: '' },
    description: { type: String, default: '' },
    crumb: { type: String, default: '' },
});
</script>

<template>
    <section class="page-hero">
        <div class="page-hero-bg" aria-hidden="true">
            <span class="orb orb-pink"></span>
            <span class="orb orb-yellow"></span>
            <span class="grid-lines"></span>
        </div>
        <div class="section-wrap page-hero-inner">
            <nav
                v-if="crumb"
                class="crumbs hero-in"
                style="--d: 0ms"
                aria-label="Breadcrumb"
            >
                <Link href="/">Home</Link>
                <PhCaretRight weight="bold" aria-hidden="true" />
                <span aria-current="page">{{ crumb }}</span>
            </nav>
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
    </section>
</template>

<style scoped>
.page-hero {
    position: relative;
    overflow: hidden;
    padding: 64px 0 56px;
    margin-top: -80px;
    padding-top: 144px;
    background: var(--surface);
    border-bottom: 1px solid var(--line);
}

.page-hero-bg {
    position: absolute;
    inset: 0;
    pointer-events: none;
}

.orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(60px);
    opacity: 0.55;
    animation: orb-drift 14s ease-in-out infinite alternate;
}

.orb-pink {
    width: 420px;
    height: 420px;
    right: -80px;
    top: -120px;
    background: rgba(224, 6, 122, 0.28);
}

.orb-yellow {
    width: 360px;
    height: 360px;
    left: -120px;
    bottom: -200px;
    background: rgba(255, 210, 31, 0.45);
    animation-delay: -6s;
}

@keyframes orb-drift {
    to {
        transform: translate(40px, 30px) scale(1.08);
    }
}

.grid-lines {
    position: absolute;
    inset: 0;
    background-image:
        linear-gradient(rgba(23, 21, 27, 0.04) 1px, transparent 1px),
        linear-gradient(90deg, rgba(23, 21, 27, 0.04) 1px, transparent 1px);
    background-size: 48px 48px;
    mask-image: radial-gradient(ellipse at 50% 30%, #000 20%, transparent 70%);
    -webkit-mask-image: radial-gradient(
        ellipse at 50% 30%,
        #000 20%,
        transparent 70%
    );
}

.page-hero-inner {
    position: relative;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.crumbs {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 18px;
    padding: 6px 14px;
    border-radius: 30px;
    background: #fff;
    border: 1px solid var(--line);
    font-size: 12.5px;
    font-weight: 700;
    color: var(--muted);
}

.crumbs svg {
    font-size: 10px;
    color: #c3bac0;
}

.crumbs a:hover {
    color: var(--pink);
}

.crumbs span {
    color: var(--ink);
}

h1 {
    margin: 12px 0 14px;
    max-width: 820px;
    font-size: clamp(34px, 5vw, 56px);
    font-weight: 900;
    line-height: 1.04;
    letter-spacing: -1.8px;
}

.hl {
    background: linear-gradient(90deg, var(--pink), #ff5fae);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
}

p {
    margin: 0;
    max-width: 620px;
    color: var(--muted);
    font-size: 16.5px;
    line-height: 1.6;
}

.page-hero-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
    margin-top: 26px;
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

@media (max-width: 768px) {
    .page-hero {
        padding: 128px 0 40px;
        margin-top: -76px;
    }

    p {
        font-size: 15px;
    }
}
</style>
