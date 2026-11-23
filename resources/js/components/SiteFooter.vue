<script setup>
import { navLinks, siteContent } from '../data/home'
</script>

<template>
  <footer id="contact" class="site-footer">
    <div class="footer-main section-wrap">
      <div class="footer-brand"><a class="brand brand-light" href="#home"><span>English</span><strong>Coach<span class="brand-dot">.</span></strong></a><p>{{ siteContent.tagline }} 💗</p><small>{{ siteContent.location }}</small></div>
      <div class="footer-links"><h3>Explore</h3><a v-for="link in navLinks" :key="link.href" :href="link.href">{{ link.label }}</a></div>
      <div class="footer-contact"><h3>Let's talk</h3><a :href="`mailto:${siteContent.email}`">{{ siteContent.email }}</a><a :href="siteContent.whatsapp" target="_blank" rel="noreferrer">WhatsApp chat ↗</a><a href="#booking">Book a consultation</a></div>
      <div class="footer-newsletter"><h3>Little English boosts</h3><p>Friendly learning updates and new resources.</p><form @submit.prevent><input type="email" placeholder="Your email address" aria-label="Email address" /><button type="submit" aria-label="Subscribe">→</button></form><small>Demo form — connect your email platform.</small></div>
    </div>
    <div class="footer-bottom section-wrap"><span>© {{ new Date().getFullYear() }} English Coach. Demo website.</span><span>🇬🇧 English &nbsp; | &nbsp; 🇵🇱 Polski</span><a href="#home">Back to top ↑</a></div>
  </footer>
</template>
