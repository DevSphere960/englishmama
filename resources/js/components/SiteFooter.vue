<script setup>
import { Link } from '@inertiajs/vue3';
import { useTranslations } from '../composables/useTranslations';

const { t, locale, toggleLocale } = useTranslations();

const navLinks = [
  { labelKey: 'nav.home', href: '/' },
  { labelKey: 'nav.about', href: '/about' },
  { labelKey: 'nav.services', href: '/services' },
  { labelKey: 'nav.booking', href: '/booking' },
  { labelKey: 'nav.contact', href: '/contact' },
];

const categoryLinks = [
  { name: 'Conversational English', slug: 'conversational' },
  { name: 'Business English', slug: 'business' },
  { name: 'Grammar & False Friends', slug: 'grammar' },
  { name: 'Listening Practice Hub', slug: 'listening' },
  { name: 'Travel & Roleplays', slug: 'roleplays' },
];
</script>

<template>
  <footer id="contact" class="site-footer">
    <div class="footer-main section-wrap">
      <!-- Footer Brand Column -->
      <div class="footer-brand">
        <Link class="brand brand-light" href="/">
          <span>English</span>
          <strong>Mama<span class="brand-dot">.</span></strong>
        </Link>
        <p class="footer-tagline">{{ t('footer.tagline') }}</p>
        <small class="text-gray-400">London, United Kingdom (Coaching students online across Poland, UK & Europe)</small>
        
        <div class="footer-social-strip mt-3">
          <a href="https://instagram.com" target="_blank" rel="noreferrer" class="social-badge">📷 @englishmama.uk</a>
          <a href="https://tiktok.com" target="_blank" rel="noreferrer" class="social-badge">🎵 TikTok</a>
        </div>
      </div>

      <!-- Quick Navigation -->
      <div class="footer-links">
        <h3>Explore Pages</h3>
        <Link v-for="link in navLinks" :key="link.href" :href="link.href">
          {{ t(link.labelKey) }}
        </Link>
        <Link href="/dashboard">Coach Dashboard</Link>
      </div>

      <!-- Categories Links -->
      <div class="footer-links">
        <h3>Categories</h3>
        <Link v-for="cat in categoryLinks" :key="cat.slug" :href="`/category/${cat.slug}`">
          {{ cat.name }}
        </Link>
      </div>

      <!-- Contact & Chat -->
      <div class="footer-contact">
        <h3>Direct Contact</h3>
        <a href="mailto:hello@englishmama.co.uk">hello@englishmama.co.uk</a>
        <a href="tel:+447700900077">+44 7700 900077 (UK)</a>
        <a
          href="https://wa.me/447700900077?text=Hi%20English%20Mama!"
          target="_blank"
          rel="noreferrer"
          class="whatsapp-link font-bold text-green-400"
        >
          💬 WhatsApp Quick Chat ↗
        </a>
        <Link href="/booking" class="font-bold text-pink-400">
          Book Free 20-min Trial →
        </Link>
      </div>
    </div>

    <!-- Bottom strip -->
    <div class="footer-bottom section-wrap">
      <span>© {{ new Date().getFullYear() }} English Mama Coaching. {{ t('footer.rights') }}</span>
      <button class="footer-lang-btn" type="button" @click="toggleLocale">
        {{ locale === 'en' ? '🇬🇧 English (Switch to 🇵🇱 Polski)' : '🇵🇱 Polski (Przełącz na 🇬🇧 English)' }}
      </button>
      <a href="#home">Back to top ↑</a>
    </div>
  </footer>
</template>

<style scoped>
.footer-tagline {
  font-family: 'Patrick Hand', cursive;
  color: #ffdf24;
  font-size: 20px;
  margin: 8px 0;
}

.footer-social-strip {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.social-badge {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 800;
  text-decoration: none;
}
.social-badge:hover {
  background: #f20b83;
}

.footer-lang-btn {
  background: none;
  border: 0;
  color: #ffdf24;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
  text-decoration: underline;
}
</style>
