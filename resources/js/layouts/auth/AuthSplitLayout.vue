<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { useTranslations } from '@/composables/useTranslations';

const { t, locale, toggleLocale } = useTranslations();

defineProps<{
    title?: string;
    description?: string;
}>();
</script>

<template>
    <div class="split-auth-container">
        <!-- Left Column: English Mama Brand, Energy & Community -->
        <div class="split-left-hero">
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
                            ? 'Switch to Polski'
                            : 'Switch to English'
                    }}
                </button>
            </div>

            <!-- Center Artwork & Floating Stickers -->
            <div class="hero-center-art">
                <div class="hero-glow-blob"></div>

                <!-- Floating stickers matching homepage -->
                <div class="auth-sticker sticker-1">Let's<br />Speak!</div>
                <div class="auth-sticker sticker-2">
                    UK London Flow<br />
                    <small>Polish Heart</small>
                </div>
                <div class="auth-sticker sticker-3">
                    Cuppa Tea &<br />Zero Stress!
                </div>

                <!-- Coach Image -->
                <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=85"
                    alt="English Mama Coach"
                    class="auth-coach-img"
                />

                <div class="auth-floating-badge">
                    <span>OVER 500+ STUDENTS</span>
                    <strong>Speaking Fearless English! </strong>
                    <div class="stars-gold">★★★★★ <span>(5.0 Rated)</span></div>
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
            <div class="form-card-box">
                <!-- Mobile Logo Header -->
                <div class="mobile-logo-bar lg:hidden">
                    <Link href="/" class="auth-brand">
                        <span>English</span>
                        <strong class="text-pink-600">Mama.</strong>
                    </Link>
                </div>

                <!-- Form Heading -->
                <div class="form-header-text">
                    <span class="auth-eyebrow">Student & Coach Portal</span>
                    <h1 v-if="title" class="auth-form-title">{{ title }}</h1>
                    <p v-if="description" class="auth-form-desc">
                        {{ description }}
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
                        Back to English Mama Website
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

/* Left Brand Hero */
.split-left-hero {
    background: linear-gradient(145deg, #fff0f8 0%, #fff9d6 50%, #f4e8ff 100%);
    border-right: 1px solid rgba(242, 11, 131, 0.15);
    padding: 36px 48px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    overflow: hidden;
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
    color: #17151b;
    letter-spacing: 1.5px;
    text-transform: uppercase;
}

.auth-brand-main {
    font-size: 26px;
    line-height: 0.9;
    font-weight: 1000;
    color: #f20b83;
    margin-left: 10px;
}

.auth-brand-dot {
    color: #ffdf24;
}

.auth-flags {
    position: absolute;
    top: -6px;
    right: -24px;
    font-size: 12px;
}

.auth-lang-btn {
    background: white;
    border: 1px solid #ffd0e6;
    border-radius: 20px;
    padding: 6px 14px;
    font-size: 11px;
    font-weight: 800;
    color: #3b3442;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(242, 11, 131, 0.08);
}

.hero-center-art {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 30px 0;
}

.hero-glow-blob {
    position: absolute;
    width: 320px;
    height: 320px;
    background: #ffdf24;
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

.auth-coach-img {
    position: relative;
    z-index: 2;
    width: 290px;
    height: 360px;
    object-fit: cover;
    border-radius: 40% 40% 25% 25%;
    border: 3px solid white;
    box-shadow: 0 15px 35px rgba(242, 11, 131, 0.15);
}

.auth-sticker {
    position: absolute;
    z-index: 5;
    background: white;
    padding: 8px 14px;
    border-radius: 14px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    font-weight: 900;
    border: 1.5px solid #f0e5ed;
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
    background: #ffdf24;
}

.sticker-3 {
    left: 40px;
    bottom: 30px;
    font-size: 11px;
    transform: rotate(6deg);
    background: #fff0f8;
    color: #f20b83;
}

.auth-floating-badge {
    position: absolute;
    bottom: -15px;
    right: 20px;
    z-index: 6;
    background: white;
    border: 2px solid #ffd0e6;
    border-radius: 18px;
    padding: 12px 18px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.auth-floating-badge span {
    font-size: 9px;
    font-weight: 900;
    letter-spacing: 1px;
    color: #f20b83;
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
    background: rgba(255, 255, 255, 0.85);
    backdrop-filter: blur(8px);
    border: 1px dashed #f2b9d7;
    border-radius: 18px;
    padding: 14px 20px;
    position: relative;
    z-index: 10;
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
    color: #f20b83;
}

/* Right Form Panel */
.split-right-form {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px 24px;
    background: #ffffff;
}

.form-card-box {
    width: min(420px, 100%);
}

.mobile-logo-bar {
    margin-bottom: 24px;
    text-align: center;
}

.form-header-text {
    margin-bottom: 24px;
    text-align: center;
}

.auth-eyebrow {
    display: inline-block;
    background: #fff0f8;
    color: #f20b83;
    font-size: 11px;
    font-weight: 900;
    padding: 4px 12px;
    border-radius: 20px;
    margin-bottom: 8px;
}

.auth-form-title {
    font-size: 26px;
    font-weight: 900;
    color: #17151b;
    margin: 0 0 6px;
    letter-spacing: -0.5px;
}

.auth-form-desc {
    font-size: 13px;
    color: #726b78;
    margin: 0;
}

@media (max-width: 1024px) {
    .split-auth-container {
        grid-template-columns: 1fr;
    }
    .split-left-hero {
        display: none;
    }
    .split-right-form {
        padding: 40px 20px;
    }
}
</style>
