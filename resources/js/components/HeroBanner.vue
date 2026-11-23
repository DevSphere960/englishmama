<script setup>
defineProps({ content: { type: Object, required: true } })
</script>

<template>
  <section id="home" class="hero section-wrap">
    <div class="hero-copy">
      <span class="eyebrow">Speak English with confidence! ✨</span>
      <h1>Learn English<br><span>the fun way!</span></h1>
      <p class="hero-lead">1-to-1 lessons, group classes and real conversations with a friendly UK-based English coach.</p>
      <div class="hero-points">
        <span>✓ Interactive lessons</span><span>✓ Real conversations</span><span>✓ Supportive coaching</span>
      </div>
      <div class="hero-actions">
        <a class="button button-primary" href="#booking">▦ Book a free consultation <span>→</span></a>
        <a class="button button-outline" href="#shorts">▷ Explore short videos</a>
      </div>
      <div class="hero-note"><span class="note-star">✦</span> Small steps. Big confidence. Your English journey starts here.</div>
    </div>
    <div class="hero-art">
      <div class="hero-sun"></div>
      <div class="hero-sticker sticker-one">Let's<br>Speak! <b>♡</b></div>
      <div class="hero-sticker sticker-two">🇬🇧</div>
      <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=90" alt="Smiling English coach" />
      <div class="hero-caption"><span>YOUR ENGLISH</span><strong>Glow-up starts now!</strong></div>
      <span class="doodle doodle-one">✳</span><span class="doodle doodle-two">〰</span>
    </div>
  </section>
</template>
