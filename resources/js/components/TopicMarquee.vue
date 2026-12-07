<script setup>
import { computed } from 'vue';
import { useTranslations } from '../composables/useTranslations';

const props = defineProps({
    dark: { type: Boolean, default: false },
});

const { locale } = useTranslations();

const topics = computed(() =>
    locale.value === 'pl'
        ? [
              'Pewność w mówieniu',
              'Brytyjski akcent',
              'Angielski biznesowy',
              'Fałszywi przyjaciele',
              'Rozmowy rekrutacyjne',
              'Small talk',
              'Słuchanie ze zrozumieniem',
              'Prezentacje',
              'Slang z Londynu',
          ]
        : [
              'Speaking confidence',
              'British accent',
              'Business English',
              'False friends',
              'Job interviews',
              'Small talk',
              'Listening skills',
              'Presentations',
              'London slang',
          ],
);
</script>

<template>
    <div class="marquee" :class="{ dark: props.dark }" aria-hidden="true">
        <div class="marquee-track">
            <template v-for="n in 2" :key="n">
                <span
                    v-for="topic in topics"
                    :key="`${n}-${topic}`"
                    class="marquee-item"
                    >{{ topic }}</span
                >
            </template>
        </div>
    </div>
</template>

<style scoped>
.marquee {
    position: relative;
    overflow: hidden;
    padding: 18px 0;
    border-block: 1px solid var(--line);
    background: #fff;
    mask-image: linear-gradient(
        90deg,
        transparent,
        #000 8%,
        #000 92%,
        transparent
    );
    -webkit-mask-image: linear-gradient(
        90deg,
        transparent,
        #000 8%,
        #000 92%,
        transparent
    );
}

.marquee.dark {
    background: var(--ink);
    border-color: var(--ink);
}

.marquee-track {
    display: flex;
    width: max-content;
    animation: marquee 38s linear infinite;
}

.marquee:hover .marquee-track {
    animation-play-state: paused;
}

.marquee-item {
    display: inline-flex;
    align-items: center;
    gap: 28px;
    padding-right: 28px;
    font-size: clamp(16px, 2vw, 22px);
    font-weight: 900;
    letter-spacing: -0.4px;
    color: var(--ink);
    white-space: nowrap;
}

.dark .marquee-item {
    color: #fff;
}

/* decorative separator between topics */
.marquee-item::after {
    content: '';
    width: 9px;
    height: 9px;
    border-radius: 3px;
    background: var(--pink);
    transform: rotate(45deg);
}

.marquee-item:nth-child(3n)::after {
    background: var(--yellow);
}

@keyframes marquee {
    to {
        transform: translateX(-50%);
    }
}
</style>
