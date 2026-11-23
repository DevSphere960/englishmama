<script setup>
import SectionTitle from './SectionTitle.vue'
defineProps({ packages: { type: Array, default: () => [] } })
</script>

<template>
  <section id="services" class="services-section section-wrap">
    <SectionTitle eyebrow="Find your perfect fit" title="Lessons & packages" description="Choose the learning experience that matches your goals, schedule and confidence level." centered />
    <div id="shop" class="package-grid">
      <article v-for="item in packages" :key="item.id" class="package-card" :class="{ featured: item.featured }">
        <span v-if="item.featured" class="popular-label">STUDENT FAVOURITE</span>
        <div class="package-icon">{{ item.icon }}</div>
        <h3>{{ item.name }}</h3><p>{{ item.description }}</p>
        <div class="package-price">{{ item.price }} <small>{{ item.unit }}</small></div>
        <ul><li v-for="feature in item.features" :key="feature">✓ {{ feature }}</li></ul>
        <a class="button" :class="item.featured ? 'button-primary' : 'button-dark'" href="#booking">Choose package →</a>
      </article>
    </div>
  </section>
</template>
