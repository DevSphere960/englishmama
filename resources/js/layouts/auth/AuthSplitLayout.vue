<script setup lang="ts">
import { Link, usePage } from '@inertiajs/vue3';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useTranslations } from '@/composables/useTranslations';

const { locale, toggleLocale } = useTranslations();
const page = usePage();
const onRegister = computed(() => page.url.startsWith('/register'));

const slides = [
    { src: '/images/banner-coach-3.png', pos: 'center 20%' },
    { src: '/images/banner-coach-1.png', pos: 'center 28%' },
    { src: '/images/banner-coach-2.png', pos: 'center 22%' },
];
const slide = ref(0);
let timer: ReturnType<typeof setInterval> | undefined;
const play = () => {
    stop();
    timer = setInterval(() => {
        slide.value = (slide.value + 1) % slides.length;
    }, 4000);
};
const stop = () => {
    if (timer) clearInterval(timer);
};
const goTo = (i: number) => {
    slide.value = i;
    play();
};
onMounted(play);
onBeforeUnmount(stop);

const props = defineProps<{
    title?: string;
    description?: string;
    titlePl?: string;
    descriptionPl?: string;
}>();

const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);
const shownTitle = computed(() =>
    locale.value === 'pl' && props.titlePl ? props.titlePl : props.title,
);
const shownDescription = computed(() =>
    locale.value === 'pl' && props.descriptionPl
        ? props.descriptionPl
        : props.description,
);
</script>

<template>
    <div class="split-auth-container">
        <!-- Left Column: English Mama Brand, Energy & Community -->
        <div class="split-left-hero">
            <span class="auth-bubble ab1" aria-hidden="true"></span>
            <span class="auth-bubble ab2" aria-hidden="true"></span>
            <span class="auth-bubble ab3" aria-hidden="true"></span>
            <span class="auth-dots" aria-hidden="true"></span>
            <!-- Top brand bar -->
            <div class="hero-top-nav">
                <Link
                    href="/"
                    class="auth-brand"
                    aria-label="English Mama Home"
                >
                    <span class="auth-brand-sub">English</span>
                    <strong class="auth-brand-main"
                        >Mama<span class="auth-brand-dot">.</span></strong
                    >
                </Link>

                <button
                    class="auth-lang-btn"
                    type="button"
                    @click="toggleLocale"
                >
                    {{
                        locale === 'en'
                            ? 'Przełącz na polski'
                            : 'Switch to English'
                    }}
                </button>
            </div>

            <!-- Center Artwork & Floating Stickers -->
            <div class="hero-center-art">
                <div class="hero-glow-blob"></div>

                <!-- Floating stickers matching homepage -->
                <div class="auth-sticker sticker-1">
                    {{ L("Let's", 'Mówmy') }}<br />{{ L('Speak!', 'razem!') }}
                </div>
                <div class="auth-sticker sticker-2">
                    {{ L('UK London Flow', 'Londyński luz') }}<br />
                    <small>{{ L('Polish Heart', 'Polskie serce') }}</small>
                </div>
                <div class="auth-sticker sticker-3">
                    {{ L('Cuppa Tea &', 'Herbatka i') }}<br />{{
                        L('Zero Stress!', 'zero stresu!')
                    }}
                </div>

                <!-- Coach Image -->
                <div class="auth-slider" @mouseenter="stop" @mouseleave="play">
                    <img
                        v-for="(s, i) in slides"
                        :key="s.src"
                        :src="s.src"
                        :alt="
                            L(
                                'Magda and Marta, your English Mama coaches',
                                'Magda i Marta, Twoje trenerki English Mama',
                            )
                        "
                        class="auth-coach-img"
                        :class="{ active: i === slide }"
                        :style="{ objectPosition: s.pos }"
                    />
                    <div class="auth-slider-dots">
                        <button
                            v-for="(s, i) in slides"
                            :key="s.src"
                            type="button"
                            :class="{ active: i === slide }"
                            :aria-label="`Photo ${i + 1}`"
                            @click="goTo(i)"
                        ></button>
                    </div>
                </div>

                <div class="auth-floating-badge">
                    <span>{{
                        L('OVER 500+ STUDENTS', 'PONAD 500 UCZNIÓW')
                    }}</span>
                    <strong>{{
                        L(
                            'Speaking Fearless English!',
                            'Mówią po angielsku bez lęku!',
                        )
                    }}</strong>
                    <div class="stars-gold">
                        ★★★★★
                        <span>{{ L('(5.0 Rated)', '(ocena 5.0)') }}</span>
                    </div>
                </div>
            </div>

            <!-- Bottom Student Quote -->
            <div class="hero-bottom-quote">
                <p>
                    “Przez lata bałam się mówić po angielsku w pracy w Londynie.
                    Z English Mama przełamałam barierę z uśmiechem w zaledwie
                    kilka tygodni!”
                </p>
                <small>— Ania K., Warszawa & London Expats Community</small>
            </div>
        </div>

        <!-- Right Column: Clean Form Container -->
        <div class="split-right-form">
            <span class="form-bubble fb1" aria-hidden="true"></span>
            <span class="form-bubble fb2" aria-hidden="true"></span>
            <span class="form-bubble fb3" aria-hidden="true"></span>
            <div class="form-card-box">
                <!-- Mobile Logo Header -->
                <div class="mobile-logo-bar lg:hidden">
                    <Link href="/" class="auth-brand">
                        <span>English</span>
                        <strong class="text-pink-600">Mama.</strong>
                    </Link>
                </div>

                <p v-if="page.props.checkoutNotice" class="auth-note">
                    <strong>{{
                        L('Your cart is saved.', 'Twój koszyk jest zapisany.')
                    }}</strong>
                    {{
                        L(
                            'Create your free account (or log in) and we will take you straight back to finish your payment.',
                            'Załóż darmowe konto (lub zaloguj się), a od razu wrócisz, by dokończyć płatność.',
                        )
                    }}
                </p>

                <!-- Log In / Enroll switch -->
                <div class="auth-tabs" role="tablist">
                    <Link
                        href="/login"
                        role="tab"
                        :aria-selected="!onRegister"
                        :class="{ on: !onRegister }"
                        >{{ L('Log In', 'Zaloguj się') }}</Link
                    >
                    <Link
                        href="/register"
                        role="tab"
                        :aria-selected="onRegister"
                        :class="{ on: onRegister }"
                        >{{ L('Enroll Now', 'Dołącz teraz') }}</Link
                    >
                </div>

                <!-- Form Heading -->
                <div class="form-header-text">
                    <span class="auth-eyebrow">{{
                        L('English Mama Portal', 'Portal English Mama')
                    }}</span>
                    <h1 v-if="shownTitle" class="auth-form-title">
                        {{ shownTitle }}
                    </h1>
                    <p v-if="shownDescription" class="auth-form-desc">
                        {{ shownDescription }}
                    </p>
                </div>

                <!-- Main Form (Slot) -->
                <slot />

                <!-- Back to Homepage Link -->
                <div class="mt-8 border-t border-gray-100 pt-4 text-center">
                    <Link
                        href="/"
                        class="flex items-center justify-center gap-1 text-xs font-bold text-gray-500 transition hover:text-pink-600"
                    >
                        {{
                            L(
                                'Back to English Mama Website',
                                'Wróć na stronę English Mama',
                            )
                        }}
                    </Link>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.split-auth-container {
    min-height: 100vh;
    display: grid;
    grid-template-columns: 1.1fr 0.9fr;
    background: #ffffff;
    font-family: 'Nunito', sans-serif;
}

/* ---------- Left: bold pink brand panel ---------- */
.split-left-hero {
    background: #e0067a;
    padding: 36px 48px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    overflow: hidden;
    isolation: isolate;
}

.auth-bubble,
.form-bubble {
    position: absolute;
    border-radius: 50%;
    pointer-events: none;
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
    animation: auth-float 9s ease-in-out infinite;
}

.ab1 {
    width: 300px;
    height: 300px;
    left: -90px;
    top: 90px;
    z-index: 0;
}
.ab2 {
    width: 190px;
    height: 190px;
    right: -50px;
    top: 38%;
    animation-delay: -4s;
    z-index: 4;
}
.ab3 {
    width: 110px;
    height: 110px;
    left: 18%;
    bottom: 120px;
    animation-delay: -7s;
    z-index: 0;
}

.auth-dots {
    position: absolute;
    right: 40px;
    bottom: 150px;
    width: 190px;
    height: 120px;
    z-index: 0;
    background: radial-gradient(
            circle,
            rgba(255, 210, 31, 0.95) 0 6px,
            transparent 7px
        )
        0 0 / 28px 28px;
    -webkit-mask-image: radial-gradient(closest-side, #000 45%, transparent);
    mask-image: radial-gradient(closest-side, #000 45%, transparent);
}

@keyframes auth-float {
    0%,
    100% {
        translate: 0 0;
    }
    50% {
        translate: 8px -20px;
    }
}

.hero-top-nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    z-index: 10;
}

.auth-brand {
    display: flex;
    flex-direction: column;
    text-decoration: none;
    position: relative;
}

.auth-brand-sub {
    font-size: 11px;
    font-weight: 900;
    color: #fff;
    letter-spacing: 1.5px;
    text-transform: uppercase;
}

.auth-brand-main {
    font-size: 28px;
    line-height: 0.9;
    font-weight: 900;
    color: #fff;
    margin-left: 10px;
}

.auth-brand-dot {
    color: #ffd21f;
}

.auth-lang-btn {
    background: rgba(255, 255, 255, 0.18);
    border: 1px solid rgba(255, 255, 255, 0.4);
    border-radius: 999px;
    padding: 7px 15px;
    font-size: 11px;
    font-weight: 800;
    color: #fff;
    cursor: pointer;
    transition: background-color 0.2s;
}

.auth-lang-btn:hover {
    background: rgba(255, 255, 255, 0.3);
}

.hero-center-art {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 30px 0;
    z-index: 2;
}

.hero-glow-blob {
    position: absolute;
    width: 340px;
    height: 340px;
    background: #ffd21f;
    border-radius: 48% 52% 44% 56% / 54% 43% 57% 46%;
    transform: rotate(-8deg);
    z-index: 1;
    animation: blob-float 6s ease-in-out infinite alternate;
}

@keyframes blob-float {
    0% {
        transform: rotate(-8deg) scale(0.98);
    }
    100% {
        transform: rotate(-3deg) scale(1.04);
    }
}

.auth-slider {
    position: relative;
    z-index: 2;
    width: 290px;
    height: 360px;
}

.auth-coach-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 40% 40% 25% 25%;
    border: 4px solid #fff;
    box-shadow: 0 20px 45px rgba(60, 0, 35, 0.35);
    opacity: 0;
    transform: scale(1.04);
    transition:
        opacity 0.9s ease,
        transform 4.5s ease;
}

.auth-coach-img.active {
    opacity: 1;
    transform: scale(1);
}

.auth-slider-dots {
    position: absolute;
    left: 0;
    right: 0;
    bottom: -26px;
    display: flex;
    justify-content: center;
    gap: 8px;
}

.auth-slider-dots button {
    width: 10px;
    height: 10px;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.55);
    cursor: pointer;
    transition:
        width 0.3s ease,
        background 0.3s ease;
}

.auth-slider-dots button.active {
    width: 28px;
    background: #ffd21f;
}

.auth-sticker {
    position: absolute;
    z-index: 5;
    background: white;
    padding: 8px 14px;
    border-radius: 14px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.18);
    font-weight: 900;
    border: 0;
}

.sticker-1 {
    left: 20px;
    top: 20px;
    font-family: 'Patrick Hand', cursive;
    font-size: 24px;
    transform: rotate(-10deg);
    color: #17151b;
}

.sticker-2 {
    right: 20px;
    top: 30px;
    font-size: 11px;
    transform: rotate(8deg);
    background: #ffd21f;
    color: #17151b;
}

.sticker-3 {
    left: 40px;
    bottom: 30px;
    font-size: 11px;
    transform: rotate(6deg);
    background: #17151b;
    color: #ffd21f;
}

.auth-floating-badge {
    position: absolute;
    bottom: -15px;
    right: 20px;
    z-index: 6;
    background: white;
    border-radius: 18px;
    padding: 12px 18px;
    box-shadow: 0 14px 34px rgba(0, 0, 0, 0.2);
}

.auth-floating-badge span {
    font-size: 9px;
    font-weight: 900;
    letter-spacing: 1px;
    color: #e0067a;
    display: block;
}

.auth-floating-badge strong {
    font-size: 13px;
    color: #17151b;
}

.stars-gold {
    color: #eab308;
    font-size: 11px;
    margin-top: 2px;
}
.stars-gold span {
    color: #7b7482;
    font-size: 10px;
    font-weight: 700;
}

.hero-bottom-quote {
    background: rgba(255, 255, 255, 0.96);
    border-radius: 18px;
    padding: 14px 20px;
    position: relative;
    z-index: 10;
    box-shadow: 0 14px 34px rgba(60, 0, 35, 0.25);
}

.hero-bottom-quote p {
    font-size: 12px;
    font-style: italic;
    color: #4a4350;
    margin: 0 0 4px;
    line-height: 1.45;
}

.hero-bottom-quote small {
    font-size: 10px;
    font-weight: 800;
    color: #e0067a;
}

/* ---------- Right: form panel ---------- */
.split-right-form {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px 24px;
    background: linear-gradient(160deg, #fff 0%, #fff7fb 55%, #fffbe0 100%);
}

.fb1 {
    width: 220px;
    height: 220px;
    right: -70px;
    top: -50px;
    opacity: 0.75;
    z-index: -1;
}
.fb2 {
    width: 120px;
    height: 120px;
    left: -30px;
    bottom: 90px;
    opacity: 0.75;
    animation-delay: -3s;
    z-index: -1;
}
.fb3 {
    width: 56px;
    height: 56px;
    right: 14%;
    bottom: 60px;
    opacity: 0.8;
    animation-delay: -6s;
    z-index: -1;
}

.form-card-box {
    width: min(440px, 100%);
    padding: 30px 30px 24px;
    background: rgba(255, 255, 255, 0.92);
    border-radius: 28px;
    border: 1.5px solid #fbd3e6;
    box-shadow:
        0 30px 60px -30px rgba(224, 6, 122, 0.35),
        0 8px 0 -2px #ffd21f;
    backdrop-filter: blur(6px);
}

.mobile-logo-bar {
    margin-bottom: 18px;
    text-align: center;
}

.mobile-logo-bar .auth-brand {
    align-items: center;
}

.mobile-logo-bar .auth-brand span {
    font-size: 11px;
    font-weight: 900;
    letter-spacing: 1.5px;
    text-transform: uppercase;
}

/* Log In / Enroll Now switch */
.auth-note {
    margin: 0 0 16px;
    padding: 12px 14px;
    border-radius: 16px;
    background: #fff7cc;
    border: 1.5px dashed #e6b800;
    font-size: 12.5px;
    line-height: 1.5;
    color: #4a4350;
}

.auth-note strong {
    display: block;
    color: #17151b;
    font-size: 13.5px;
}

.auth-tabs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px;
    margin-bottom: 22px;
    padding: 5px;
    border-radius: 999px;
    background: #fff0f7;
}

.auth-tabs a {
    padding: 10px 12px;
    border-radius: 999px;
    text-align: center;
    font-size: 13.5px;
    font-weight: 900;
    color: #7a6b76;
    text-decoration: none;
    transition:
        background-color 0.2s,
        color 0.2s;
}

.auth-tabs a:hover {
    color: #e0067a;
}

.auth-tabs a.on {
    background: #e0067a;
    color: #fff;
    box-shadow: 0 8px 16px -8px rgba(224, 6, 122, 0.7);
}

.form-header-text {
    margin-bottom: 22px;
    text-align: center;
}

.auth-eyebrow {
    display: inline-block;
    background: #ffd21f;
    color: #17151b;
    font-size: 11px;
    font-weight: 900;
    letter-spacing: 1.1px;
    text-transform: uppercase;
    padding: 5px 13px;
    border-radius: 999px;
    margin-bottom: 10px;
    rotate: -2deg;
}

.auth-form-title {
    font-size: 28px;
    font-weight: 900;
    color: #17151b;
    margin: 0 0 6px;
    letter-spacing: -0.8px;
}

.auth-form-desc {
    font-size: 13.5px;
    line-height: 1.5;
    color: #726b78;
    margin: 0;
}

/* ---- things the pages put in the slot ---- */
.form-card-box :deep(label) {
    font-size: 12.5px;
    font-weight: 800;
    color: #3b3442;
}

.form-card-box :deep(input[type='text']),
.form-card-box :deep(input[type='email']),
.form-card-box :deep(input[type='password']) {
    height: 46px;
    border-radius: 14px;
    border: 1.5px solid #eadde5;
    background: #fff;
    padding-inline: 16px;
    font-size: 14px;
    transition:
        border-color 0.2s,
        box-shadow 0.2s;
}

.form-card-box :deep(input:focus) {
    border-color: #e0067a;
    box-shadow: 0 0 0 4px rgba(224, 6, 122, 0.14);
    outline: none;
}

.form-card-box :deep(.auth-google) {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    width: 100%;
    height: 52px;
    border-radius: 999px;
    border: 2px solid #17151b;
    background: #fff;
    color: #17151b;
    font-size: 15px;
    font-weight: 800;
    text-decoration: none;
    box-shadow: 0 4px 0 #17151b;
    transition:
        transform 0.15s ease,
        box-shadow 0.15s ease;
}

.form-card-box :deep(.auth-google:hover) {
    transform: translateY(-2px);
    box-shadow: 0 6px 0 #17151b;
}

.form-card-box :deep(.auth-divider) {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 18px 0 4px;
    color: #a1949d;
    font-size: 11.5px;
    font-weight: 800;
    letter-spacing: 0.4px;
    white-space: nowrap;
}

.form-card-box :deep(.auth-divider::before),
.form-card-box :deep(.auth-divider::after) {
    content: '';
    flex: 1;
    height: 1.5px;
    background: #f0e5ed;
}

.form-card-box :deep(.auth-submit) {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    width: 100%;
    height: 52px;
    margin-top: 10px;
    border: 0;
    border-radius: 999px;
    background: #e0067a;
    color: #fff;
    font-size: 15px;
    font-weight: 900;
    cursor: pointer;
    box-shadow: 0 5px 0 #ffd21f;
    transition:
        transform 0.15s,
        box-shadow 0.15s,
        background-color 0.2s;
}

.form-card-box :deep(.auth-submit i) {
    font-style: normal;
    font-size: 18px;
    transition: transform 0.2s;
}

.form-card-box :deep(.auth-submit:hover) {
    background: #c40068;
}

.form-card-box :deep(.auth-submit:hover i) {
    transform: translateX(4px);
}

.form-card-box :deep(.auth-submit:active) {
    transform: translateY(3px);
    box-shadow: 0 2px 0 #ffd21f;
}

.form-card-box :deep(.auth-submit:disabled) {
    opacity: 0.7;
    cursor: wait;
}

@media (prefers-reduced-motion: reduce) {
    .auth-bubble,
    .form-bubble,
    .hero-glow-blob {
        animation: none;
    }
}

@media (max-width: 1024px) {
    .split-auth-container {
        grid-template-columns: 1fr;
    }
    .split-left-hero {
        display: none;
    }
    .split-right-form {
        min-height: 100vh;
        padding: 32px 16px;
    }
    .form-card-box {
        padding: 24px 20px 20px;
    }
}
</style>
