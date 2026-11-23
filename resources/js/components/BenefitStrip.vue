<script setup>
import { useTranslations } from '../composables/useTranslations';

const { t } = useTranslations();

const benefits = [
  { icon: '🚀', titleKey: 'benefit.confidence_title', textKey: 'benefit.confidence_desc' },
  { icon: '💬', titleKey: 'benefit.conversations_title', textKey: 'benefit.conversations_desc' },
  { icon: '🇬🇧', titleKey: 'benefit.false_friends_title', textKey: 'benefit.false_friends_desc' },
  { icon: '🗓️', titleKey: 'benefit.flexible_title', textKey: 'benefit.flexible_desc' },
  { icon: '💗', titleKey: 'benefit.warm_title', textKey: 'benefit.warm_desc' },
];
</script>

<template>
  <section id="about" class="benefit-strip section-wrap">
    <article v-for="(item, idx) in benefits" :key="idx" class="benefit-item">
      <span class="benefit-icon">{{ item.icon }}</span>
      <div>
        <h3>{{ t(item.titleKey) }}</h3>
        <p>{{ t(item.textKey) }}</p>
      </div>
    </article>
  </section>
</template>
