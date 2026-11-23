<script setup>
import { Link } from '@inertiajs/vue3';
import { useTranslations } from '../composables/useTranslations';

defineProps({
  content: {
    type: Object,
    default: () => ({}),
  },
});

const { t } = useTranslations();
</script>

<template>
  <section id="booking" class="booking-banner section-wrap">
    <div class="booking-illustration">
      🗓️<span>✦</span>
    </div>
    <div class="booking-copy">
      <span class="eyebrow">{{ t('booking.eyebrow') }}</span>
      <h2>{{ t('booking.title') }}</h2>
      <p>{{ t('booking.desc') }}</p>
    </div>
    <Link class="button button-dark button-booking-pulse" href="/booking">
      {{ t('booking.btn') }}
    </Link>
    <div class="meeting-tools">
      <span>Zoom</span>
      <span>Google Meet</span>
      <small>Free 20-min session</small>
    </div>
  </section>
</template>

<style scoped>
.button-booking-pulse {
  white-space: nowrap;
  animation: pulse-cta 2.5s infinite;
}

@keyframes pulse-cta {
  0%, 100% { box-shadow: 0 4px 14px rgba(0,0,0,0.2); }
  50% { box-shadow: 0 8px 24px rgba(242, 11, 131, 0.45); }
}
</style>
