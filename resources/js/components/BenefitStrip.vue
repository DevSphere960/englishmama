<script setup>
import {
    PhRocketLaunch,
    PhChatsCircle,
    PhArrowsLeftRight,
    PhClockCountdown,
    PhHandHeart,
} from '@phosphor-icons/vue';
import { useTranslations } from '../composables/useTranslations';

const { t, locale } = useTranslations();

const benefits = [
    {
        icon: PhRocketLaunch,
        titleKey: 'benefit.confidence_title',
        textKey: 'benefit.confidence_desc',
    },
    {
        icon: PhChatsCircle,
        titleKey: 'benefit.conversations_title',
        textKey: 'benefit.conversations_desc',
    },
    {
        icon: PhArrowsLeftRight,
        titleKey: 'benefit.false_friends_title',
        textKey: 'benefit.false_friends_desc',
    },
    {
        icon: PhClockCountdown,
        titleKey: 'benefit.flexible_title',
        textKey: 'benefit.flexible_desc',
    },
    {
        icon: PhHandHeart,
        titleKey: 'benefit.warm_title',
        textKey: 'benefit.warm_desc',
    },
];
</script>

<template>
    <section
        id="about"
        class="benefits-section section-wrap"
        aria-labelledby="benefits-title"
    >
        <div v-reveal class="benefits-head">
            <div>
                <span class="eyebrow">{{
                    locale === 'pl'
                        ? 'Dlaczego English Mama'
                        : 'Why English Mama'
                }}</span>
                <h2 id="benefits-title">
                    {{
                        locale === 'pl'
                            ? 'Nauka, która naprawdę działa'
                            : 'Coaching built around how you learn'
                    }}
                </h2>
            </div>
            <p>
                {{
                    locale === 'pl'
                        ? 'Pięć zasad, które sprawiają, że Polacy zaczynają mówić swobodnie — bez stresu i wkuwania.'
                        : 'Five principles that help Polish speakers start talking naturally — without stress or rote memorising.'
                }}
            </p>
        </div>

        <div class="benefit-grid">
            <article
                v-for="(item, idx) in benefits"
                :key="idx"
                v-reveal="idx * 80"
                v-spotlight
                class="benefit-card"
            >
                <span class="benefit-num">0{{ idx + 1 }}</span>
                <span class="icon-chip"><component :is="item.icon" /></span>
                <h3>{{ t(item.titleKey) }}</h3>
                <p>{{ t(item.textKey) }}</p>
            </article>
        </div>
    </section>
</template>
