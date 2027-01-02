<script setup>
import { Link } from '@inertiajs/vue3';
import { PhCaretLeft, PhCaretRight } from '@phosphor-icons/vue';
import { useTranslations } from '../../composables/useTranslations';
import { useHeroSlider, COACH_SLIDES } from '../../composables/useHeroSlider';

defineProps({ content: { type: Object, default: () => ({}) } });

const { locale } = useTranslations();
const L = (en, pl) => (locale.value === 'pl' ? pl : en);

const slides = COACH_SLIDES;
const { current, paused, go, next, prev } = useHeroSlider(slides.length, 4500);

// 18 petals around the photo, alternating two golden tones
const petals = Array.from({ length: 18 }, (_, i) => i * 20);
</script>

<template>
    <section
        id="home"
        class="sun-hero"
        @mouseenter="paused = true"
        @mouseleave="paused = false"
    >
        <!-- 50/50 split: pink side for the copy, yellow side for the sunflower -->
        <div class="sun-bg" aria-hidden="true">
            <span class="sun-glow g1"></span>
            <span class="sun-bubble sb1"></span>
            <span class="sun-bubble sb2"></span>
            <span class="sun-bubble sb3"></span>
            <span class="sun-bubble sb4"></span>
            <span class="sun-bubble sb5"></span>
            <div class="sun-split">
                <span class="sun-glow g2"></span>
                <svg
                    class="seed-dots"
                    viewBox="0 0 200 200"
                    preserveAspectRatio="none"
                >
                    <circle
                        v-for="n in 40"
                        :key="n"
                        :cx="(n * 37) % 200"
                        :cy="(n * 53) % 200"
                        r="1.6"
                    />
                </svg>
            </div>
        </div>

        <div class="sun-inner">
            <div class="sun-copy">
                <span class="sun-eyebrow hero-in" style="--d: 0ms">
                    <span class="mini-flower" aria-hidden="true"></span>
                    English Mama ·
                    {{ L('Lessons with passion', 'Lekcje z pasją') }}
                </span>

                <h1 class="sun-heading hero-in" style="--d: 80ms">
                    {{
                        L(
                            'Let go of fear and barriers.',
                            'Odrzuć lęk i bariery.',
                        )
                    }}
                    <span class="sun-hl">
                        {{
                            L(
                                'Speak English with confidence!',
                                'Mów swobodnie po angielsku!',
                            )
                        }}
                        <svg
                            class="sun-underline"
                            viewBox="0 0 300 14"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                        >
                            <path
                                d="M3 9 Q 75 2 150 8 T 297 6"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="5"
                                stroke-linecap="round"
                            />
                        </svg>
                    </span>
                </h1>

                <p class="sun-sub hero-in" style="--d: 160ms">
                    {{
                        L(
                            'Private and group online lessons tailored to Polish speakers. Break through the block, master the British accent and speak confidently at work and in life.',
                            'Indywidualne i grupowe lekcje online dopasowane do polskich nawyków językowych. Przełam blokadę, opanuj brytyjski akcent i zacznij mówić z pewnością siebie w pracy i w życiu.',
                        )
                    }}
                </p>

                <div class="sun-actions hero-in" style="--d: 240ms">
                    <Link
                        v-magnetic
                        href="/booking"
                        class="sun-btn sun-btn-ink"
                    >
                        {{
                            L(
                                'Book a free consultation',
                                'Umów bezpłatną konsultację',
                            )
                        }}
                    </Link>
                    <a
                        href="https://wa.me/447700900077?text=Hi%20English%20Mama!"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="sun-btn sun-btn-light"
                    >
                        WhatsApp
                    </a>
                </div>

                <ul class="sun-trust hero-in" style="--d: 320ms">
                    <li>{{ L('Free 20-min trial', 'Darmowe 20 min') }}</li>
                    <li>Zoom · Google Meet</li>
                    <li>{{ L('15+ years in the UK', '15+ lat w UK') }}</li>
                </ul>
            </div>

            <!-- Sunflower slider: the photo is the flower's centre, petals turn slowly -->
            <div class="flower-side">
                <div class="flower-stage hero-in" style="--d: 200ms">
                    <svg
                        class="petals"
                        viewBox="-200 -200 400 400"
                        aria-hidden="true"
                    >
                        <g
                            v-for="(deg, i) in petals"
                            :key="deg"
                            :transform="`rotate(${deg})`"
                        >
                            <path
                                d="M0,-118 C26,-140 30,-178 0,-196 C-30,-178 -26,-140 0,-118 Z"
                                :fill="i % 2 ? '#f6a800' : '#ffc21a'"
                                stroke="#c97c00"
                                stroke-width="1.2"
                            />
                        </g>
                    </svg>

                    <div class="flower-face">
                        <transition-group
                            name="sun-fade"
                            tag="div"
                            class="flower-track"
                        >
                            <picture
                                v-for="(slide, idx) in slides"
                                v-show="current === idx"
                                :key="slide.webp"
                                class="flower-pic"
                            >
                                <source
                                    :srcset="slide.webp"
                                    type="image/webp"
                                />
                                <img
                                    :src="slide.png"
                                    :alt="slide.alt"
                                    :loading="idx === 0 ? 'eager' : 'lazy'"
                                    :fetchpriority="idx === 0 ? 'high' : 'auto'"
                                    decoding="async"
                                />
                            </picture>
                        </transition-group>
                    </div>

                    <transition name="bubble" mode="out-in">
                        <span :key="current" class="flower-bubble">{{
                            slides[current].tag
                        }}</span>
                    </transition>

                    <div class="flower-nav">
                        <button
                            type="button"
                            class="flower-arrow"
                            aria-label="Previous slide"
                            @click="prev"
                        >
                            <PhCaretLeft weight="bold" />
                        </button>
                        <button
                            v-for="(slide, idx) in slides"
                            :key="idx"
                            type="button"
                            class="flower-thumb"
                            :class="{ active: current === idx }"
                            :aria-label="`Slide ${idx + 1}`"
                            @click="go(idx)"
                        >
                            <img
                                :src="slide.webp"
                                alt=""
                                width="40"
                                height="40"
                                loading="lazy"
                                decoding="async"
                            />
                        </button>
                        <button
                            type="button"
                            class="flower-arrow"
                            aria-label="Next slide"
                            @click="next"
                        >
                            <PhCaretRight weight="bold" />
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <svg
            class="sun-wave"
            viewBox="0 0 1440 70"
            preserveAspectRatio="none"
            aria-hidden="true"
        >
            <path
                d="M0,40 C240,80 480,0 720,30 C960,60 1200,10 1440,36 L1440,70 L0,70 Z"
                fill="#fffaf0"
            />
        </svg>
    </section>
</template>

<style scoped>
.sun-hero {
    position: relative;
    overflow: hidden;
    margin-top: -80px;
    background:
        radial-gradient(
            600px 400px at 30% 110%,
            rgba(120, 0, 70, 0.3),
            transparent 60%
        ),
        var(--pink);
    color: #fff;
}

.sun-bg {
    position: absolute;
    inset: 0;
    pointer-events: none;
}

.sun-bubble {
    position: absolute;
    z-index: 1;
    border-radius: 50%;
    opacity: 0.55;
    background:
        radial-gradient(
            circle at 30% 26%,
            rgba(255, 255, 255, 0.7) 0 7%,
            transparent 19%
        ),
        radial-gradient(
            circle at 70% 80%,
            rgba(255, 255, 255, 0.2) 0 5%,
            transparent 16%
        ),
        radial-gradient(
            circle at 50% 50%,
            rgba(255, 255, 255, 0.02) 55%,
            rgba(255, 255, 255, 0.22) 100%
        );
    border: 1.5px solid rgba(255, 255, 255, 0.4);
    box-shadow: inset -8px -10px 22px rgba(255, 255, 255, 0.1);
    animation: sun-bubble-float 9s ease-in-out infinite;
    will-change: transform;
}
.sb1 {
    width: clamp(60px, 8vw, 118px);
    aspect-ratio: 1;
    left: 0.5%;
    bottom: 20%;
}
.sb2 {
    width: clamp(40px, 6vw, 88px);
    aspect-ratio: 1;
    left: 47%;
    top: 22%;
    animation-duration: 7s;
    animation-delay: -3s;
}
.sb3 {
    width: clamp(46px, 7vw, 104px);
    aspect-ratio: 1;
    right: 3%;
    bottom: 14%;
    animation-duration: 8s;
    animation-delay: -5s;
}
.sb4 {
    width: clamp(18px, 2.6vw, 38px);
    aspect-ratio: 1;
    left: 2.2%;
    top: 30%;
    animation-duration: 6s;
    animation-delay: -1s;
}
.sb5 {
    width: clamp(34px, 4.6vw, 68px);
    aspect-ratio: 1;
    left: 44%;
    bottom: 10%;
    animation-duration: 10s;
    animation-delay: -6s;
}
/* A slow drift up and sideways, with a gentle breathing squish, like a real bubble */
@keyframes sun-bubble-float {
    0% {
        transform: translate(0, 0) scale(1, 1);
    }
    25% {
        transform: translate(10px, -22px) scale(1.04, 0.97);
    }
    50% {
        transform: translate(-6px, -40px) scale(0.97, 1.04);
    }
    75% {
        transform: translate(8px, -20px) scale(1.03, 0.98);
    }
    100% {
        transform: translate(0, 0) scale(1, 1);
    }
}

.sun-split {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    width: 50%;
    overflow: hidden;
    background: linear-gradient(160deg, #ffe066 0%, #ffd21f 45%, #ffc400 100%);
    /* soft wave edge between the pink and yellow halves */
    clip-path: polygon(
        14% 0,
        100% 0,
        100% 100%,
        0 100%,
        6% 75%,
        2% 50%,
        9% 25%
    );
}

.sun-glow {
    position: absolute;
    border-radius: 50%;
    filter: blur(50px);
}

.g1 {
    width: 520px;
    height: 520px;
    left: -160px;
    top: -140px;
    background: rgba(255, 255, 255, 0.16);
}

.g2 {
    width: 420px;
    height: 420px;
    right: -120px;
    bottom: -160px;
    background: rgba(255, 255, 255, 0.5);
}

.seed-dots {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    fill: rgba(23, 21, 27, 0.08);
}

.sun-inner {
    position: relative;
    z-index: 2;
    max-width: 1200px;
    margin: 0 auto;
    padding: 130px 24px 96px;
    display: grid;
    grid-template-columns: 1.05fr 0.95fr;
    align-items: center;
    gap: 32px;
}

.sun-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 14px 7px 8px;
    border-radius: 30px;
    background: var(--ink);
    color: var(--yellow);
    font-size: 12px;
    font-weight: 800;
}

.mini-flower {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background:
        radial-gradient(circle, #e0067a 0 35%, transparent 36%),
        conic-gradient(
            from 0deg,
            #ffd21f 0 10%,
            transparent 10% 12.5%,
            #ffd21f 12.5% 22.5%,
            transparent 22.5% 25%,
            #ffd21f 25% 35%,
            transparent 35% 37.5%,
            #ffd21f 37.5% 47.5%,
            transparent 47.5% 50%,
            #ffd21f 50% 60%,
            transparent 60% 62.5%,
            #ffd21f 62.5% 72.5%,
            transparent 72.5% 75%,
            #ffd21f 75% 85%,
            transparent 85% 87.5%,
            #ffd21f 87.5% 97.5%,
            transparent 97.5%
        );
}

.sun-heading {
    margin: 16px 0 16px;
    font-size: clamp(32px, 4.2vw, 54px);
    line-height: 1.06;
    font-weight: 900;
    letter-spacing: -1.6px;
}

.sun-hl {
    position: relative;
    display: inline-block;
    color: var(--yellow);
}

.sun-underline {
    position: absolute;
    left: 0;
    right: 0;
    bottom: -8px;
    width: 100%;
    height: 14px;
    color: #fff;
}

.sun-sub {
    max-width: 480px;
    margin: 0 0 26px;
    font-size: 15.5px;
    line-height: 1.6;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.94);
}

.sun-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.sun-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 14px 24px;
    border-radius: 999px;
    font-size: 14px;
    font-weight: 800;
    white-space: nowrap;
    transition:
        transform 0.3s var(--ease-out),
        box-shadow 0.3s var(--ease-out);
}

.sun-btn:hover {
    transform: translateY(-3px);
}

.sun-btn-ink {
    background: var(--ink);
    color: #fff;
    box-shadow: 0 10px 24px -8px rgba(23, 21, 27, 0.5);
}

.sun-btn-ink:hover {
    box-shadow: 0 16px 30px -8px rgba(224, 6, 122, 0.55);
}

.sun-btn-light {
    background: #fff;
    color: var(--ink);
    border: 2px solid #fff;
}

.sun-trust {
    list-style: none;
    padding: 0;
    margin: 24px 0 0;
    display: flex;
    flex-wrap: wrap;
    gap: 8px 10px;
}

.sun-trust li {
    padding: 6px 12px;
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.16);
    font-size: 12.5px;
    font-weight: 800;
    color: #fff;
}

/* ---------- Sunflower slider ---------- */
.flower-side {
    display: grid;
    place-items: center;
}

.flower-stage {
    position: relative;
    justify-self: center;
    width: min(440px, 100%);
    aspect-ratio: 1;
    display: grid;
    place-items: center;
}

.petals {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    animation: petals-turn 60s linear infinite;
    filter: drop-shadow(0 14px 24px rgba(150, 80, 0, 0.28));
}

@keyframes petals-turn {
    to {
        transform: rotate(360deg);
    }
}

.flower-face {
    position: relative;
    width: 60%;
    aspect-ratio: 1;
    border-radius: 50%;
    overflow: hidden;
    border: 7px solid #ffffff;
    box-shadow:
        0 0 0 5px var(--pink),
        0 14px 32px rgba(224, 6, 122, 0.28);
    background: #ffffff;
}

.flower-track,
.flower-pic {
    position: absolute;
    inset: 0;
}

.flower-pic img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 30%;
}

.sun-fade-enter-active,
.sun-fade-leave-active {
    transition:
        opacity 0.6s ease,
        transform 0.8s var(--ease-out);
}

.sun-fade-enter-from {
    opacity: 0;
    transform: scale(1.12) rotate(-4deg);
}

.sun-fade-leave-to {
    opacity: 0;
}

.flower-bubble {
    position: absolute;
    top: 6%;
    right: -2%;
    z-index: 3;
    padding: 10px 18px;
    border-radius: 18px 18px 18px 4px;
    background: var(--pink);
    color: #fff;
    font-family: 'Patrick Hand', cursive;
    font-size: 22px;
    line-height: 1;
    box-shadow: 0 12px 24px -8px rgba(224, 6, 122, 0.6);
    transform: rotate(4deg);
}

.bubble-enter-active,
.bubble-leave-active {
    transition:
        opacity 0.3s,
        transform 0.45s var(--ease-spring);
}

.bubble-enter-from,
.bubble-leave-to {
    opacity: 0;
    transform: rotate(4deg) scale(0.6);
}

.flower-nav {
    position: absolute;
    bottom: -4%;
    left: 50%;
    transform: translateX(-50%);
    z-index: 3;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px;
    border-radius: 999px;
    background: #fffaf0;
    box-shadow: 0 12px 26px -10px rgba(60, 30, 0, 0.45);
}

.flower-thumb {
    width: 40px;
    height: 40px;
    padding: 0;
    border-radius: 50%;
    overflow: hidden;
    border: 3px solid transparent;
    background: #eee;
    cursor: pointer;
    opacity: 0.6;
    transition:
        opacity 0.25s,
        border-color 0.25s,
        transform 0.3s var(--ease-spring);
}

.flower-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.flower-thumb.active {
    opacity: 1;
    border-color: var(--yellow);
    transform: scale(1.08);
}

.flower-arrow {
    width: 34px;
    height: 34px;
    display: grid;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: var(--ink);
    color: var(--yellow);
    cursor: pointer;
    transition: transform 0.25s;
}

.flower-arrow:hover {
    transform: scale(1.1);
}

.sun-wave {
    position: absolute;
    left: 0;
    right: 0;
    bottom: -1px;
    z-index: 3;
    width: 100%;
    height: 60px;
    display: block;
}

.hero-in {
    animation: sun-in 0.8s var(--ease-out) both;
    animation-delay: var(--d, 0ms);
}

@keyframes sun-in {
    from {
        opacity: 0;
        transform: translateY(18px);
    }
}

/* Tablet/mobile: keep the SAME two-column header as desktop (copy on the
   pink left half, sunflower on the yellow right half) and just scale it down. */
@media (max-width: 900px) {
    .sun-inner {
        padding: 110px 18px 64px;
        gap: 20px;
    }

    .flower-stage {
        width: min(440px, 100%);
    }
}

@media (max-width: 768px) {
    .sun-hero {
        margin-top: -68px;
    }

    .sun-inner {
        grid-template-columns: 1fr 1fr;
        padding: 96px 12px 48px;
        gap: 8px;
    }

    .sun-heading {
        font-size: clamp(17px, 5.4vw, 30px);
        letter-spacing: -0.5px;
        margin: 10px 0;
    }

    .sun-eyebrow {
        font-size: 9px;
        padding: 5px 9px 5px 6px;
        gap: 5px;
    }

    .sun-sub {
        font-size: clamp(10.5px, 2.9vw, 13px);
        line-height: 1.45;
        margin-bottom: 14px;
    }

    .sun-actions {
        flex-direction: column;
        gap: 8px;
    }

    .sun-btn {
        width: 100%;
        padding: 10px 12px;
        font-size: 11.5px;
        white-space: normal;
        text-align: center;
    }

    .sun-trust {
        margin-top: 14px;
        gap: 5px;
    }

    .sun-trust li {
        padding: 4px 8px;
        font-size: 10px;
    }

    .flower-face {
        border-width: 4px;
        box-shadow:
            0 0 0 3px var(--pink),
            0 10px 22px rgba(224, 6, 122, 0.28);
    }

    .flower-bubble {
        font-size: 13px;
        padding: 5px 9px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .sun-bubble {
        animation: none;
    }

    .petals {
        animation: none;
    }
}
</style>
