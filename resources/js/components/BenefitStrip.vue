<script setup>
defineProps({ benefits: { type: Array, default: () => [] } })
</script>

<template>
  <section id="about" class="benefit-strip section-wrap">
    <article v-for="item in benefits" :key="item.title" class="benefit-item">
      <span class="benefit-icon">{{ item.icon }}</span>
      <div><h3>{{ item.title }}</h3><p>{{ item.text }}</p></div>
    </article>
  </section>
</template>
