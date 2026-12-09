<script setup>
import { useTranslations } from '../composables/useTranslations';

const { locale } = useTranslations();
</script>

<template>
    <section id="our-story" class="story-origin-section section-wrap">
        <div class="story-origin-card">
            <div class="story-origin-accent" aria-hidden="true"></div>
            <div class="story-origin-content">
                <span class="story-origin-badge">
                    {{
                        locale === 'pl'
                            ? 'Poznaj nas bliżej · Magda i Marta'
                            : 'Meet Magda & Marta · Our Story'
                    }}
                </span>
                <h2 class="story-origin-title">✨ Jak powstało English MaMa</h2>

                <div class="story-origin-text">
                    <p>
                        Jesteśmy Magda i Marta - poznałyśmy się tutaj w Wielkiej
                        Brytanii wiele lat temu! 💛
                    </p>
                    <p>
                        Szybko zauważyłyśmy, że mamy ten sam charakter i ten sam
                        luz, i wtedy wpadłyśmy na pomysł: a gdyby tak połączyć
                        siły i uczyć prawdziwego angielskiego? 🇬🇧
                    </p>
                    <p>
                        Mieszkamy tu na co dzień, więc znamy ten język nie tylko
                        z podręczników, wiemy, jak się naprawdę mówi, co się
                        słyszy na ulicy i co liczy w rozmowie. A ponieważ
                        świetnie się dogadujemy i mamy taki sam życiowy vibe,
                        wszystko u nas jest na luzie, z przytupem i bez spiny.
                        Bez stresu, bez sztucznych zasad, po prostu prawdziwy
                        angielski w miłej atmosferze 😊
                    </p>
                </div>
            </div>
        </div>
    </section>
</template>

<style scoped>
.story-origin-section {
    margin: 26px auto 34px;
}

.story-origin-card {
    position: relative;
    overflow: hidden;
    border-radius: 28px;
    background: linear-gradient(135deg, #fffdf5 0%, #fff5fa 100%);
    border: 2px solid #ffe082;
    padding: 36px 40px;
    box-shadow: 0 18px 40px -20px rgba(224, 6, 122, 0.2);
}

.story-origin-accent {
    position: absolute;
    top: -60px;
    right: -60px;
    width: 220px;
    height: 220px;
    border-radius: 50%;
    background: radial-gradient(
        circle,
        rgba(255, 210, 31, 0.35) 0%,
        rgba(224, 6, 122, 0.12) 60%,
        transparent 75%
    );
    pointer-events: none;
}

.story-origin-content {
    position: relative;
    z-index: 1;
    max-width: 900px;
}

.story-origin-badge {
    display: inline-block;
    padding: 6px 14px;
    border-radius: 999px;
    background: var(--ink);
    color: var(--yellow);
    font-size: 11.5px;
    font-weight: 800;
    letter-spacing: 0.4px;
    text-transform: uppercase;
    margin-bottom: 14px;
}

.story-origin-title {
    font-size: clamp(24px, 3vw, 34px);
    font-weight: 900;
    color: var(--ink);
    letter-spacing: -0.8px;
    margin: 0 0 18px;
    line-height: 1.15;
}

.story-origin-text {
    display: grid;
    gap: 14px;
}

.story-origin-text p {
    margin: 0;
    font-size: 16px;
    line-height: 1.7;
    font-weight: 600;
    color: #2b2531;
}

@media (max-width: 640px) {
    .story-origin-card {
        padding: 24px 20px;
        border-radius: 22px;
    }

    .story-origin-text p {
        font-size: 14.5px;
        line-height: 1.65;
    }
}
</style>
