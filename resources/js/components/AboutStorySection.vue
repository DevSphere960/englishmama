<script setup>
import { Link } from '@inertiajs/vue3';
import { useTranslations } from '../composables/useTranslations';

const { locale } = useTranslations();
const L = (en, pl) => (locale.value === 'pl' ? pl : en);
</script>

<template>
    <section id="our-story" class="story">
        <span class="s-bubble sb1" aria-hidden="true"></span>
        <span class="s-bubble sb2" aria-hidden="true"></span>
        <span class="s-bubble sb3" aria-hidden="true"></span>
        <span class="s-dots" aria-hidden="true"></span>

        <div class="section-wrap story-grid">
            <!-- Photo with name stickers -->
            <div class="story-photo">
                <span class="photo-blob" aria-hidden="true"></span>
                <img
                    src="/images/banner-coach-2.png"
                    :alt="
                        L(
                            'Magda and Marta, your English Mama coaches',
                            'Magda i Marta, trenerki English Mama',
                        )
                    "
                    loading="lazy"
                    decoding="async"
                />
                <span class="name-tag tag-magda">Magda</span>
                <span class="name-tag tag-marta">Marta</span>
                <span class="photo-sticker">{{
                    L(
                        'Best friends. Real coaches.',
                        'Przyjaciółki. Prawdziwe trenerki.',
                    )
                }}</span>
            </div>

            <!-- Story as three speech bubbles -->
            <div class="story-copy">
                <span class="story-tag">{{
                    L('Our story', 'Nasza historia')
                }}</span>
                <h2>
                    {{ L('How', 'Jak powstało') }}
                    <span class="story-hl">English MaMa</span>
                    {{ L('began', '') }}
                </h2>

                <div v-if="locale === 'pl'" class="bubbles">
                    <p class="say say-1">
                        Jesteśmy Magda i Marta - poznałyśmy się tutaj w Wielkiej
                        Brytanii wiele lat temu! 💛
                    </p>
                    <p class="say say-2">
                        Szybko zauważyłyśmy, że mamy ten sam charakter i ten sam
                        luz, i wtedy wpadłyśmy na pomysł: a gdyby tak połączyć
                        siły i uczyć prawdziwego angielskiego? 🇬🇧
                    </p>
                    <p class="say say-3">
                        Mieszkamy tu na co dzień, więc znamy ten język nie tylko
                        z podręczników, wiemy, jak się naprawdę mówi, co się
                        słyszy na ulicy i co liczy w rozmowie. Wszystko u nas
                        jest na luzie, z przytupem i bez spiny. Bez stresu, bez
                        sztucznych zasad, po prostu prawdziwy angielski w miłej
                        atmosferze 😊
                    </p>
                </div>
                <div v-else class="bubbles">
                    <p class="say say-1">
                        We are Magda and Marta. We met here in the UK many years
                        ago! 💛
                    </p>
                    <p class="say say-2">
                        We quickly noticed we had the same character and the
                        same easy-going attitude, and then we had an idea: what
                        if we joined forces and taught real English? 🇬🇧
                    </p>
                    <p class="say say-3">
                        We live here every day, so we know the language from
                        real life, not only from textbooks. We know how people
                        really speak and what counts in a conversation.
                        Everything with us is relaxed, full of energy and
                        stress-free. No artificial rules, just real English in a
                        friendly atmosphere 😊
                    </p>
                </div>

                <div class="story-actions">
                    <Link href="/booking" class="story-btn primary">{{
                        L('Book Your Free Trial', 'Umów darmową lekcję')
                    }}</Link>
                    <Link href="/about" class="story-btn">{{
                        L('Meet Us', 'Poznaj nas')
                    }}</Link>
                </div>
            </div>
        </div>
    </section>
</template>

<style scoped>
.story {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    margin: 40px 0;
    padding: 70px 0;
    background: var(--pink);
    color: #fff;
}

.s-bubble {
    position: absolute;
    z-index: -1;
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
    animation: s-float 9s ease-in-out infinite;
}

.sb1 {
    width: 380px;
    height: 380px;
    left: -120px;
    top: -60px;
}
.sb2 {
    width: 240px;
    height: 240px;
    right: -60px;
    bottom: -70px;
    animation-delay: -4s;
}
.sb3 {
    width: 90px;
    height: 90px;
    right: 38%;
    top: 30px;
    animation-delay: -7s;
}

.s-dots {
    position: absolute;
    z-index: -1;
    left: 38%;
    bottom: 22px;
    width: 200px;
    height: 120px;
    background: radial-gradient(
            circle,
            rgba(255, 210, 31, 0.95) 0 6px,
            transparent 7px
        )
        0 0 / 28px 28px;
    -webkit-mask-image: radial-gradient(closest-side, #000 45%, transparent);
    mask-image: radial-gradient(closest-side, #000 45%, transparent);
}

@keyframes s-float {
    0%,
    100% {
        translate: 0 0;
    }
    50% {
        translate: 8px -18px;
    }
}

.story-grid {
    display: grid;
    grid-template-columns: 0.9fr 1.1fr;
    gap: 56px;
    align-items: center;
}

/* ---- photo ---- */
.story-photo {
    position: relative;
    display: grid;
    place-items: center;
    min-height: 420px;
}

.photo-blob {
    position: absolute;
    width: 86%;
    aspect-ratio: 1;
    border-radius: 48% 52% 44% 56% / 54% 43% 57% 46%;
    background: var(--yellow);
    rotate: -8deg;
    box-shadow: 0 30px 50px -28px rgba(60, 0, 35, 0.6);
}

.story-photo img {
    position: relative;
    z-index: 1;
    width: min(88%, 420px);
    height: auto;
    border-radius: 28px;
    rotate: 2.5deg;
    border: 5px solid #fff;
    box-shadow: 0 24px 40px -18px rgba(60, 0, 35, 0.6);
    object-fit: cover;
}

.name-tag {
    position: absolute;
    z-index: 2;
    padding: 9px 20px;
    border-radius: 999px;
    font-family: 'Patrick Hand', cursive;
    font-size: 26px;
    font-weight: 900;
    box-shadow: 0 8px 16px -8px rgba(0, 0, 0, 0.5);
}

.tag-magda {
    left: 2%;
    top: 12%;
    background: #fff;
    color: var(--pink);
    rotate: -9deg;
}

.tag-marta {
    right: 0;
    top: 24%;
    background: var(--ink);
    color: var(--yellow);
    rotate: 7deg;
}

.photo-sticker {
    position: absolute;
    z-index: 2;
    left: 6%;
    bottom: 4%;
    max-width: 220px;
    padding: 10px 16px;
    border-radius: 16px;
    background: var(--yellow);
    color: var(--ink);
    font-size: 13px;
    font-weight: 900;
    line-height: 1.25;
    rotate: -4deg;
    box-shadow: 0 10px 20px -10px rgba(0, 0, 0, 0.5);
}

/* ---- copy ---- */
.story-tag {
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

.story-copy h2 {
    margin: 18px 0 24px;
    font-size: clamp(32px, 4.6vw, 56px);
    font-weight: 900;
    line-height: 1.02;
    letter-spacing: -1.6px;
    text-transform: uppercase;
}

.story-hl {
    display: inline-block;
    padding: 2px 14px 6px;
    border-radius: 14px;
    background: var(--ink);
    color: var(--yellow);
    rotate: -2deg;
}

.bubbles {
    display: grid;
    gap: 14px;
}

.say {
    position: relative;
    margin: 0;
    max-width: 560px;
    padding: 16px 20px;
    border-radius: 22px;
    background: #fff;
    color: #2b2531;
    font-size: 15.5px;
    font-weight: 700;
    line-height: 1.6;
    box-shadow: 0 8px 0 -2px rgba(60, 0, 35, 0.35);
}

.say::after {
    content: '';
    position: absolute;
    left: 28px;
    bottom: -9px;
    width: 18px;
    height: 18px;
    background: inherit;
    rotate: 45deg;
    border-radius: 3px;
}

.say-1 {
    rotate: -1deg;
}
.say-2 {
    margin-left: 26px;
    background: var(--yellow);
    color: var(--ink);
    rotate: 1deg;
}
.say-3 {
    rotate: -0.6deg;
}

.story-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 28px;
}

.story-btn {
    padding: 14px 24px;
    border-radius: 999px;
    background: #fff;
    color: var(--ink);
    font-size: 14.5px;
    font-weight: 900;
    text-decoration: none;
    box-shadow: 0 5px 0 rgba(60, 0, 35, 0.4);
    transition:
        transform 0.15s,
        box-shadow 0.15s;
}

.story-btn.primary {
    background: var(--yellow);
}

.story-btn:hover {
    transform: translateY(2px);
    box-shadow: 0 3px 0 rgba(60, 0, 35, 0.4);
}

@media (max-width: 900px) {
    .story {
        padding: 54px 0;
    }

    .story-grid {
        grid-template-columns: 1fr;
        gap: 34px;
    }

    .story-photo {
        min-height: 340px;
    }

    .say-2 {
        margin-left: 0;
    }

    .sb1 {
        width: 240px;
        height: 240px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .s-bubble {
        animation: none;
    }
}
</style>
