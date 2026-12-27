<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { Link } from '@inertiajs/vue3';
import {
    PhCaretLeft as ChevronLeft,
    PhCaretRight as ChevronRight,
} from '@phosphor-icons/vue';
import { useTranslations } from '../composables/useTranslations';

defineProps({
    content: {
        type: Object,
        default: () => ({}),
    },
});

const { locale } = useTranslations();
const L = (en, pl) => (locale.value === 'pl' ? pl : en);
const showVideoIntro = ref(false);

// 3 ultra-fast transparent cutout coach images (WebP format, ~85KB each)
const transparentSlides = [
    {
        webp: '/images/banner-coach-1.webp',
        png: '/images/banner-coach-1.png',
        alt: 'Mama Asia - Coach English Mama',
        tag: 'Ja Cię nauczę!',
    },
    {
        webp: '/images/banner-coach-2.webp',
        png: '/images/banner-coach-2.png',
        alt: 'Mama Asia - Speaking Confidence',
        tag: 'Bez stresu i lęku!',
    },
    {
        webp: '/images/banner-coach-3.webp',
        png: '/images/banner-coach-3.png',
        alt: 'Mama Asia - London Slang & Work Meetings',
        tag: 'Prawdziwy Angielski!',
    },
];

const currentSlide = ref(0);
const isPaused = ref(false);
let sliderTimer = null;

const nextSlide = () => {
    currentSlide.value = (currentSlide.value + 1) % transparentSlides.length;
};

const prevSlide = () => {
    currentSlide.value =
        (currentSlide.value - 1 + transparentSlides.length) %
        transparentSlides.length;
};

const setSlide = (idx) => {
    currentSlide.value = idx;
};

const startTimer = () => {
    stopTimer();
    sliderTimer = setInterval(() => {
        if (!isPaused.value && !document.hidden) {
            nextSlide();
        }
    }, 4000);
};

const stopTimer = () => {
    if (sliderTimer) {
        clearInterval(sliderTimer);
        sliderTimer = null;
    }
};

onMounted(() => {
    if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        startTimer();
    }
});

onBeforeUnmount(() => {
    stopTimer();
    cancelAnimationFrame(parallaxFrame);
});

/* Mouse parallax: shapes, photo and badge drift at different depths (desktop only) */
const heroRef = ref(null);
let parallaxFrame = 0;
const onHeroMove = (e) => {
    if (!heroRef.value || !window.matchMedia('(pointer: fine)').matches) return;
    cancelAnimationFrame(parallaxFrame);
    parallaxFrame = requestAnimationFrame(() => {
        const r = heroRef.value.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        heroRef.value.style.setProperty('--px', x.toFixed(3));
        heroRef.value.style.setProperty('--py', y.toFixed(3));
    });
};
const onHeroLeave = () => {
    heroRef.value?.style.setProperty('--px', '0');
    heroRef.value?.style.setProperty('--py', '0');
};
</script>

<template>
    <div class="popart-banner-wrapper">
        <!-- Pop-Art Banner Main Container -->
        <section
            id="home"
            ref="heroRef"
            class="popart-banner"
            @mouseenter="isPaused = true"
            @mouseleave="
                isPaused = false;
                onHeroLeave();
            "
            @pointermove="onHeroMove"
        >
            <!-- Background Split: Hot Pink Left + Sunshine Yellow Right -->
            <div class="banner-bg-split">
                <div class="bg-pink-half"></div>
                <div class="bg-yellow-half"></div>
            </div>

            <!-- Playful Memphis Floating Shapes & 3D Books -->
            <div class="memphis-layer" aria-hidden="true">
                <!-- Outlined Diamonds -->
                <span class="m-shape m-diamond d1 float-s1"></span>
                <span class="m-shape m-diamond d2 float-s2"></span>

                <!-- Outlined Circles -->
                <span class="m-shape m-circle c1 float-s3"></span>
                <!-- Glossy soap bubbles on the pink side -->
                <span class="m-bubble mb1"></span>
                <span class="m-bubble mb2"></span>
                <span class="m-shape m-circle c2 float-s1"></span>

                <!-- Zigzag Lightning Squiggles -->
                <svg
                    class="m-shape m-zigzag z1 float-s2"
                    viewBox="0 0 50 20"
                    fill="none"
                >
                    <path
                        d="M2,18 L14,4 L26,16 L38,4 L48,16"
                        stroke="#17151b"
                        stroke-width="3"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    />
                </svg>
                <svg
                    class="m-shape m-zigzag z2 float-s3"
                    viewBox="0 0 50 20"
                    fill="none"
                >
                    <path
                        d="M2,18 L14,4 L26,16 L38,4 L48,16"
                        stroke="#17151b"
                        stroke-width="3"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    />
                </svg>

                <!-- Corner Geometric Brackets (Matches Reference Screenshot) -->
                <div class="m-shape m-bracket b-left-bottom"></div>
                <div class="m-shape m-bracket b-right-top"></div>

                <!-- Floating 3D Book on Left (Isometric Blue) -->
                <div class="floating-book book-left float-book-1">
                    <div class="book-spine"></div>
                    <div class="book-cover"></div>
                    <div class="book-pages"></div>
                </div>

                <!-- Floating 3D Book on Right (Isometric Yellow/Lime) -->
                <div class="floating-book book-right float-book-2">
                    <div class="book-spine book-spine-yellow"></div>
                    <div class="book-cover book-cover-yellow"></div>
                    <div class="book-pages"></div>
                </div>

                <!-- Corner Geometric Lines -->
                <div class="memphis-grid-dots"></div>
            </div>

            <!-- Banner Foreground Content -->
            <div class="banner-inner">
                <!-- Left Side: Copy, Headline & CTAs -->
                <div class="banner-copy">
                    <div class="banner-badge-strip hero-in" style="--d: 0ms">
                        <span class="banner-eyebrow">
                            English Mama ·
                            {{ L('Lessons with passion', 'Lekcje z pasją') }}
                        </span>
                    </div>

                    <h1 class="banner-heading hero-in" style="--d: 80ms">
                        {{
                            L(
                                'Let go of fear and barriers.',
                                'Odrzuć lęk i bariery.',
                            )
                        }}<br />
                        <span class="pop-highlight">{{
                            L(
                                'Speak English with confidence!',
                                'Mów swobodnie po angielsku!',
                            )
                        }}</span>
                    </h1>

                    <p class="banner-subtext hero-in" style="--d: 160ms">
                        {{
                            L(
                                'Private and group online lessons tailored to Polish speakers. Break through the block, master the British accent and speak confidently at work and in life.',
                                'Indywidualne i grupowe lekcje online dopasowane do polskich nawyków językowych. Przełam blokadę, opanuj brytyjski akcent i zacznij mówić z pewnością siebie w pracy i w życiu.',
                            )
                        }}
                    </p>

                    <div class="banner-actions hero-in" style="--d: 240ms">
                        <Link
                            v-magnetic
                            href="/booking"
                            class="btn-pop btn-pop-dark"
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
                            class="btn-pop btn-pop-wa"
                        >
                            WhatsApp
                        </a>
                    </div>

                    <ul class="hero-trust hero-in" style="--d: 320ms">
                        <li>{{ L('Free 20-min trial', 'Darmowe 20 min') }}</li>
                        <li>Zoom · Google Meet</li>
                        <li>{{ L('15+ years in the UK', '15+ lat w UK') }}</li>
                    </ul>
                </div>

                <!-- Center / Right: Transparent Coach Image Slider (Hidden on Mobile for Fast Speed) -->
                <div class="banner-center-stage desktop-only-stage">
                    <!-- The Transparent Coach Slider (2-3 Cutout Images) -->
                    <div class="coach-slider-container">
                        <transition-group
                            name="coach-fade"
                            tag="div"
                            class="coach-slider-track"
                        >
                            <picture
                                v-for="(slide, idx) in transparentSlides"
                                v-show="currentSlide === idx"
                                :key="slide.webp"
                                class="coach-slide-picture"
                            >
                                <source
                                    :srcset="slide.webp"
                                    type="image/webp"
                                />
                                <img
                                    :src="slide.png"
                                    :alt="slide.alt"
                                    class="coach-cutout-img"
                                    :loading="idx === 0 ? 'eager' : 'lazy'"
                                    :fetchpriority="idx === 0 ? 'high' : 'auto'"
                                    decoding="async"
                                />
                            </picture>
                        </transition-group>

                        <!-- Slider Arrows (Previous & Next) -->
                        <button
                            type="button"
                            class="coach-arrow coach-arrow-prev"
                            aria-label="Previous coach slide"
                            @click="prevSlide"
                        >
                            <ChevronLeft />
                        </button>
                        <button
                            type="button"
                            class="coach-arrow coach-arrow-next"
                            aria-label="Next coach slide"
                            @click="nextSlide"
                        >
                            <ChevronRight />
                        </button>

                        <!-- Slider Dot Indicators -->
                        <div class="coach-dots">
                            <button
                                v-for="(_, idx) in transparentSlides"
                                :key="idx"
                                type="button"
                                class="coach-dot"
                                :class="{ active: currentSlide === idx }"
                                :aria-label="`Slide ${idx + 1}`"
                                @click="setSlide(idx)"
                            ></button>
                        </div>
                    </div>

                    <!-- Iconic Pastel Box: "Ja Cię nauczę!" (Matches Reference Screenshot) -->
                    <div class="ja-cie-card hero-in" style="--d: 400ms">
                        <span class="ja-cie-top">Ja Cię</span>
                        <strong class="ja-cie-bottom">nauczę!</strong>
                    </div>
                </div>

                <!-- Mobile-Only "Ja Cię nauczę!" Badge (Zero Image Download for Ultra-Fast Mobile Speed) -->
                <div class="mobile-only-badge">
                    <div class="ja-cie-card ja-cie-mobile">
                        <span class="ja-cie-top">Ja Cię</span>
                        <strong class="ja-cie-bottom">nauczę!</strong>
                    </div>
                </div>
            </div>

            <!-- Torn / Ripped Paper Bottom Border (Authentic SVG Cut) -->
            <div class="torn-paper-edge" aria-hidden="true">
                <svg
                    viewBox="0 0 1200 48"
                    preserveAspectRatio="none"
                    class="torn-svg"
                >
                    <path
                        d="M0,0 L0,26 Q25,12 55,27 Q85,42 115,22 Q145,8 175,26 Q205,40 235,20 Q265,9 295,28 Q325,43 355,21 Q385,8 415,27 Q445,41 475,20 Q505,10 535,30 Q565,44 595,23 Q625,9 655,28 Q685,42 715,21 Q745,10 775,31 Q805,45 835,24 Q865,8 895,28 Q925,41 955,20 Q985,10 1015,30 Q1045,43 1075,22 Q1105,7 1135,27 Q1165,40 1200,24 L1200,48 L0,48 Z"
                        fill="#ffffff"
                    />
                </svg>
            </div>
        </section>

        <!-- Brushstroke Ribbon Below Torn Paper (Matches Reference Screenshot) -->
        <div class="sub-banner-strip section-wrap">
            <div class="brush-highlight-pill">
                <span>{{
                    L(
                        'Take advantage of my lessons, start speaking today!',
                        'Skorzystaj z moich lekcji, zostań moim uczniem!',
                    )
                }}</span>
            </div>
        </div>
    </div>
</template>

<style scoped>
.popart-banner-wrapper {
    position: relative;
    /* slide under the floating glass header */
    margin-top: -80px;
    width: 100%;
    background: white;
    overflow: hidden;
}

/* -------------------------------------------------------------
   Main Pop-Art Banner with Diagonal Color Split
-------------------------------------------------------------- */
.popart-banner {
    position: relative;
    width: 100%;
    min-height: 480px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: center;
}

/* Diagonal Background Split */
.banner-bg-split {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: 1;
}

.bg-pink-half {
    position: absolute;
    inset: 0;
    background:
        radial-gradient(
            800px 500px at 15% 20%,
            rgba(255, 255, 255, 0.14),
            transparent 60%
        ),
        radial-gradient(
            600px 400px at 30% 110%,
            rgba(120, 0, 70, 0.35),
            transparent 60%
        ),
        var(--pink);
}

.bg-yellow-half {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    width: 50%;
    background-color: var(--yellow);
    background-image: radial-gradient(
        rgba(150, 90, 0, 0.16) 16%,
        transparent 17%
    );
    background-size: 15px 15px;
    clip-path: polygon(22% 0%, 100% 0%, 100% 100%, 0% 100%);
    -webkit-clip-path: polygon(22% 0%, 100% 0%, 100% 100%, 0% 100%);
}

/* -------------------------------------------------------------
   Memphis Floating Shapes (Diamonds, Circles, Squiggles, Books)
-------------------------------------------------------------- */
.memphis-layer {
    position: absolute;
    inset: 0;
    transform: translate3d(
        calc(var(--px, 0) * -26px),
        calc(var(--py, 0) * -18px),
        0
    );
    transition: transform 0.8s var(--ease-out);
    z-index: 2;
    pointer-events: none;
    overflow: hidden;
}

.m-shape {
    position: absolute;
}

/* Outlined Diamonds */
.m-diamond {
    width: 22px;
    height: 22px;
    border: 3px solid #17151b;
    transform: rotate(45deg);
}
.d1 {
    top: 18%;
    right: 40%;
}
.d2 {
    bottom: 34%;
    left: 3%;
    border-color: #ffffff;
}

/* Outlined Circles */
.m-circle {
    width: 22px;
    height: 22px;
    border: 3px solid #17151b;
    border-radius: 50%;
}
.c1 {
    top: 14%;
    left: 4%;
    border-color: #ffffff;
}
.c2 {
    bottom: 32%;
    right: 42%;
}

/* Glossy soap bubbles (pink side) */
.m-bubble {
    position: absolute;
    border-radius: 50%;
    background:
        radial-gradient(circle at 30% 26%, rgba(255, 255, 255, 0.95) 0 9%, transparent 22%),
        radial-gradient(circle at 70% 78%, rgba(255, 255, 255, 0.35) 0 6%, transparent 18%),
        radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.04) 52%, rgba(255, 255, 255, 0.4) 100%);
    border: 2px solid rgba(255, 255, 255, 0.7);
    box-shadow:
        inset -10px -12px 26px rgba(255, 255, 255, 0.22),
        0 14px 30px -12px rgba(120, 0, 60, 0.45);
    animation: bubble-bob 6s ease-in-out infinite alternate;
}
.mb1 {
    width: 150px;
    height: 150px;
    left: 1.5%;
    bottom: 9%;
}
.mb2 {
    width: 84px;
    height: 84px;
    left: 17%;
    top: 9%;
    animation-duration: 4.6s;
    animation-delay: -2s;
}
@keyframes bubble-bob {
    0% { transform: translateY(0) translateX(0); }
    100% { transform: translateY(-16px) translateX(6px); }
}
@media (max-width: 1100px) {
    .mb1 { width: 110px; height: 110px; }
    .mb2 { display: none; }
}
@media (prefers-reduced-motion: reduce) {
    .m-bubble { animation: none; }
}

/* Zigzag Squiggles */
.m-zigzag {
    width: 44px;
    height: 18px;
}
.z1 {
    top: 7%;
    left: 40%;
}
.z2 {
    bottom: 25%;
    right: 8%;
}

/* Corner Brackets (from Pop-Art Reference) */
.m-bracket {
    width: 28px;
    height: 28px;
    position: absolute;
}
.b-left-bottom {
    bottom: 12%;
    left: 2.5%;
    border-bottom: 4px solid rgba(255, 255, 255, 0.85);
    border-left: 4px solid rgba(255, 255, 255, 0.85);
}
.b-right-top {
    top: 14%;
    right: 6%;
    border-top: 4px solid #17151b;
    border-right: 4px solid #17151b;
}

/* Floating 3D Isometric Books */
.floating-book {
    position: absolute;
    width: 48px;
    height: 60px;
    transform: rotate(-18deg) skew(-4deg);
}

.book-left {
    top: 40%;
    left: 3%;
}

.book-right {
    top: 14%;
    right: 12%;
    transform: rotate(18deg) skew(4deg);
}

.book-cover {
    position: absolute;
    inset: 0;
    background: #2b1754;
    border-radius: 4px;
    box-shadow: 4px 6px 14px rgba(0, 0, 0, 0.25);
}

.book-cover-yellow {
    background: #ffeb3b;
    border: 2px solid #17151b;
}

.book-spine {
    position: absolute;
    left: -5px;
    top: 0;
    bottom: 0;
    width: 8px;
    background: #190c33;
    border-radius: 3px 0 0 3px;
}

.book-spine-yellow {
    background: #fbc02d;
}

.book-pages {
    position: absolute;
    right: -4px;
    top: 4px;
    bottom: 4px;
    width: 7px;
    background: white;
    border-radius: 0 2px 2px 0;
    border: 1px solid #ddd;
}

/* Floating Animations */
.float-s1 {
    animation: float-anim-1 5s ease-in-out infinite alternate;
}
.float-s2 {
    animation: float-anim-2 4.2s ease-in-out infinite alternate;
}
.float-s3 {
    animation: float-anim-3 6s ease-in-out infinite alternate;
}
.float-book-1 {
    animation: float-book 5.5s ease-in-out infinite alternate;
}
.float-book-2 {
    animation: float-book 4.8s ease-in-out infinite alternate-reverse;
}

@keyframes float-anim-1 {
    0% {
        transform: translateY(0) rotate(45deg);
    }
    100% {
        transform: translateY(-8px) rotate(52deg);
    }
}

@keyframes float-anim-2 {
    0% {
        transform: translateY(0);
    }
    100% {
        transform: translateY(-10px);
    }
}

@keyframes float-anim-3 {
    0% {
        transform: translateY(0) scale(0.95);
    }
    100% {
        transform: translateY(-7px) scale(1.05);
    }
}

@keyframes float-book {
    0% {
        transform: translateY(0) rotate(-18deg);
    }
    100% {
        transform: translateY(-12px) rotate(-14deg);
    }
}

/* -------------------------------------------------------------
   Banner Foreground Grid
-------------------------------------------------------------- */
.banner-inner {
    position: relative;
    z-index: 10;
    max-width: 1200px;
    width: 100%;
    margin: 0 auto;
    padding: 116px 24px 70px;
    display: grid;
    grid-template-columns: 1.05fr 0.95fr;
    align-items: center;
    gap: 20px;
}

/* Copy Column */
.banner-copy {
    color: white;
}

.banner-badge-strip {
    margin-bottom: 12px;
}

.banner-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: rgba(255, 255, 255, 0.94);
    color: #17151b;
    font-weight: 800;
    font-size: 12px;
    padding: 6px 14px;
    border-radius: 30px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.banner-heading {
    font-size: clamp(32px, 4vw, 52px);
    line-height: 1.06;
    font-weight: 900;
    letter-spacing: -1.5px;
    margin: 10px 0 16px;
    color: white;
    text-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);
}

.pop-highlight {
    color: var(--yellow);
    text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.banner-subtext {
    font-size: 15px;
    line-height: 1.55;
    color: rgba(255, 255, 255, 0.94);
    max-width: 480px;
    font-weight: 600;
    margin: 0 0 24px;
}

.banner-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.btn-pop {
    position: relative;
    overflow: hidden;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 13px 22px;
    font-weight: 800;
    font-size: 14px;
    border-radius: 999px;
    text-decoration: none;
    cursor: pointer;
    transition:
        transform 0.3s var(--ease-out),
        box-shadow 0.3s var(--ease-out),
        background-color 0.2s;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
    white-space: nowrap;
}

.btn-pop:hover {
    transform: translateY(-3px);
    box-shadow: 0 14px 30px rgba(0, 0, 0, 0.28);
}

.btn-pop::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(
        110deg,
        transparent 30%,
        rgba(255, 255, 255, 0.3) 50%,
        transparent 70%
    );
    transform: translateX(-120%);
    transition: transform 0.7s var(--ease-out);
}

.btn-pop:hover::after {
    transform: translateX(120%);
}

/* Trust row under the CTAs */
.hero-trust {
    list-style: none;
    padding: 0;
    margin: 22px 0 0;
    display: flex;
    flex-wrap: wrap;
    gap: 8px 20px;
}

.hero-trust li {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 13px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.92);
}

.hero-trust svg {
    color: var(--yellow);
}

/* Staggered entrance */
.hero-in {
    animation: hero-in 0.8s var(--ease-out) both;
    animation-delay: var(--d, 0ms);
}

@keyframes hero-in {
    from {
        opacity: 0;
        transform: translateY(18px);
    }
}

.btn-pop-dark {
    background: var(--ink);
    color: #fff;
    border: 2px solid var(--ink);
}

.btn-pop-dark svg {
    color: var(--yellow);
}

.btn-pop-wa {
    background: #fff;
    color: var(--ink);
    border: 2px solid #fff;
}

.btn-pop-wa svg {
    color: var(--whatsapp);
}

/* -------------------------------------------------------------
   Center / Right Stage: Transparent Coach Slider + "Ja Cię nauczę!"
-------------------------------------------------------------- */
.banner-center-stage {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 400px;
}

.coach-slider-container {
    transform: translate3d(
        calc(var(--px, 0) * 14px),
        calc(var(--py, 0) * 10px),
        0
    );
    transition: transform 0.9s var(--ease-out);
    position: relative;
    width: 320px;
    height: 380px;
    display: flex;
    align-items: flex-end;
    justify-content: center;
}

.coach-slider-track {
    width: 100%;
    height: 100%;
    position: relative;
}

.coach-slide-picture {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 100%;
    display: flex;
    align-items: flex-end;
    justify-content: center;
}

.coach-cutout-img {
    max-height: 370px;
    width: auto;
    object-fit: cover;
    border-radius: 24px;
    border: 6px solid #fff;
    box-shadow: 0 24px 50px rgba(80, 40, 0, 0.28);
    transform: rotate(-2deg);
}

/* Slider Fade Transition */
.coach-fade-enter-active,
.coach-fade-leave-active {
    transition:
        opacity 0.35s ease,
        transform 0.35s ease;
}

.coach-fade-enter-from {
    opacity: 0;
    transform: scale(0.96);
}

.coach-fade-leave-to {
    opacity: 0;
    transform: scale(1.02);
}

/* Arrow Navigation */
.coach-arrow {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.92);
    border: 1px solid rgba(0, 0, 0, 0.1);
    color: #17151b;
    font-size: 18px;
    line-height: 1;
    display: grid;
    place-items: center;
    cursor: pointer;
    z-index: 20;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    transition: all 0.2s;
    padding: 0;
}

.coach-arrow:hover {
    background: var(--pink);
    color: white;
    transform: translateY(-50%) scale(1.1);
}

.coach-arrow-prev {
    left: -14px;
}
.coach-arrow-next {
    right: -14px;
}

/* Dot Indicators */
.coach-dots {
    position: absolute;
    bottom: 6px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    gap: 6px;
    z-index: 20;
    background: rgba(0, 0, 0, 0.4);
    backdrop-filter: blur(4px);
    padding: 4px 8px;
    border-radius: 20px;
}

.coach-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    border: 0;
    background: rgba(255, 255, 255, 0.6);
    cursor: pointer;
    padding: 0;
    transition: all 0.2s;
}

.coach-dot.active {
    background: var(--yellow);
    width: 16px;
    border-radius: 4px;
}

/* -------------------------------------------------------------
   Iconic Pastel Card: "Ja Cię nauczę!" (Matches Reference Screenshot)
-------------------------------------------------------------- */
.ja-cie-card {
    position: absolute;
    right: -14px;
    top: 34%;
    background: #fedbe5;
    border: 1px solid #fabccf;
    border-radius: 6px;
    padding: 14px 28px;
    box-shadow: 0 18px 36px rgba(0, 0, 0, 0.16);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    z-index: 25;
    transform: rotate(3deg);
}

.ja-cie-card:not(.ja-cie-mobile) {
    animation:
        hero-in 0.8s var(--ease-out) both,
        card-bob 5s ease-in-out 1s infinite alternate;
}

@keyframes card-bob {
    from {
        transform: rotate(3deg) translateY(0);
    }
    to {
        transform: rotate(1deg) translateY(-8px);
    }
}

.ja-cie-top {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 26px;
    font-weight: 700;
    color: #17151b;
    line-height: 1.12;
}

.ja-cie-bottom {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 28px;
    font-weight: 900;
    color: #17151b;
    line-height: 1.12;
}

.mobile-only-badge {
    display: none;
}

/* -------------------------------------------------------------
   Torn / Ripped Paper Bottom Edge (Realistic White Cut)
-------------------------------------------------------------- */
.torn-paper-edge {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    width: 100%;
    height: 48px;
    z-index: 30;
    pointer-events: none;
}

.torn-svg {
    width: 100%;
    height: 100%;
    display: block;
}

/* -------------------------------------------------------------
   Sub-Banner Ribbon Below Torn Edge (Matches Reference Screenshot)
-------------------------------------------------------------- */
.sub-banner-strip {
    padding: 18px 0 22px;
    display: flex;
    justify-content: flex-start;
}

.brush-highlight-pill {
    background: var(--yellow);
    color: #17151b;
    padding: 8px 26px;
    border-radius: 20px;
    font-size: 14px;
    font-weight: 800;
    letter-spacing: -0.2px;
    box-shadow: 0 6px 18px rgba(230, 184, 0, 0.35);
    display: inline-flex;
    align-items: center;
    transform: skewX(-5deg);
}
.brush-highlight-pill > span {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    transform: skewX(5deg);
}

/* -------------------------------------------------------------
   Responsive Mobile Behavior
   "orin mobile no image required and banner must be responsive"
-------------------------------------------------------------- */
/* Narrower screens have no side margin: hide the decorations that would sit on the copy */
@media (max-width: 1320px) {
    .c1,
    .d2,
    .b-left-bottom,
    .book-left {
        display: none;
    }
}

@media (max-width: 900px) {
    .banner-inner {
        grid-template-columns: 1fr 1fr;
        gap: 16px;
        padding-top: 30px;
    }

    .ja-cie-card {
        right: 0;
        top: 25%;
        padding: 10px 16px;
    }
}

@media (max-width: 768px) {
    /* On mobile: NO IMAGE REQUIRED as requested -> 0 seconds load, ultra-fast! */
    .desktop-only-stage {
        display: none !important;
    }

    .popart-banner {
        min-height: auto;
    }

    /* Centred text on mobile: no floating shapes over the copy */
    .memphis-layer {
        display: none;
    }

    /* Centred white text on mobile: keep the background solid pink for contrast */
    .bg-yellow-half {
        display: none;
    }

    .hero-trust {
        justify-content: center;
    }

    .popart-banner-wrapper {
        margin-top: -68px;
    }

    .banner-inner {
        grid-template-columns: 1fr;
        text-align: center;
        padding: 96px 16px 54px;
        gap: 20px;
    }

    .banner-copy {
        display: flex;
        flex-direction: column;
        align-items: center;
    }

    .banner-heading {
        font-size: clamp(26px, 7.5vw, 36px);
        letter-spacing: -1px;
        margin: 8px 0 12px;
    }

    .banner-subtext {
        font-size: 13px;
        line-height: 1.5;
        margin: 0 0 20px;
    }

    .banner-actions {
        width: 100%;
        flex-direction: column;
        gap: 10px;
    }

    .btn-pop {
        width: 100%;
        padding: 13px 18px;
        font-size: 13px;
    }

    /* Show "Ja Cię nauczę!" prominently on mobile */
    .mobile-only-badge {
        display: flex;
        justify-content: center;
        width: 100%;
        margin-top: 6px;
    }

    .ja-cie-mobile {
        position: static;
        transform: rotate(-1deg);
        padding: 10px 24px;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
    }

    .sub-banner-strip {
        justify-content: center;
        text-align: center;
        padding: 10px 14px 16px;
    }

    .brush-highlight-pill {
        font-size: 12px;
        padding: 7px 16px;
    }
}
</style>
