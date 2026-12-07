<script setup>
import { Link } from '@inertiajs/vue3';
import {
    PhCalendarCheck as CalendarDays,
    PhSparkle as Sparkles,
} from '@phosphor-icons/vue';
import { useTranslations } from '../composables/useTranslations';

defineProps({
    content: {
        type: Object,
        default: () => ({}),
    },
});

const { t, locale } = useTranslations();
</script>

<template>
    <section id="booking" v-reveal class="booking-banner section-wrap">
        <div class="booking-illustration" aria-hidden="true">
            <CalendarDays />
            <Sparkles class="spark" />
        </div>
        <div class="booking-copy">
            <span class="eyebrow">{{ t('booking.eyebrow') }}</span>
            <h2>{{ t('booking.title') }}</h2>
            <p>{{ t('booking.desc') }}</p>
        </div>
        <Link
            v-magnetic
            class="button button-dark button-booking-pulse"
            href="/booking"
        >
            {{ t('booking.btn') }}
        </Link>
        <div class="meeting-tools">
            <span>Zoom · Google Meet</span>
            <small>{{
                locale === 'pl' ? 'Darmowa sesja 20 min' : 'Free 20-min session'
            }}</small>
        </div>
    </section>
</template>

<style scoped>
.button-booking-pulse {
    white-space: nowrap;
    animation: pulse-cta 2.8s ease-in-out infinite;
}

.button-booking-pulse .cta-arrow {
    transition: transform 0.3s var(--ease-out);
}

.button-booking-pulse:hover .cta-arrow {
    transform: translateX(4px);
}

.meeting-tools small {
    display: inline-flex;
    align-items: center;
    gap: 5px;
}

@keyframes pulse-cta {
    0%,
    100% {
        box-shadow: 0 6px 16px rgba(23, 21, 27, 0.2);
    }
    50% {
        box-shadow:
            0 0 0 8px rgba(23, 21, 27, 0.08),
            0 10px 24px rgba(23, 21, 27, 0.25);
    }
}
</style>
