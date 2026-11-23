<script setup>
defineProps({ content: { type: Object, required: true } })
</script>

<template>
  <section id="booking" class="booking-banner section-wrap">
    <div class="booking-illustration">🗓️<span>✦</span></div>
    <div class="booking-copy"><span class="eyebrow">No pressure. Just a friendly chat.</span><h2>Ready to start speaking?</h2><p>Book a free consultation and let's find the right lesson plan for you.</p></div>
    <a class="button button-dark" href="mailto:hello@example.com?subject=Free%20English%20consultation">Check availability →</a>
    <div class="meeting-tools"><span>Zoom</span><span>Google Meet</span><small>Demo integrations</small></div>
  </section>
</template>
