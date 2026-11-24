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
  { name: 'Conversational', slug: 'conversational', icon: '💬' },
  { name: 'Business English', slug: 'business', icon: '💼' },
  { name: 'Grammar & Friends', slug: 'grammar', icon: '✍️' },
  { name: 'Listening Hub', slug: 'listening', icon: '🎧' },
  { name: 'Travel & Roleplays', slug: 'roleplays', icon: '🎭' },
];
</script>

<template>
  <footer id="contact" class="site-footer">
    <div class="footer-main section-wrap">
      <!-- Footer Brand Column -->
      <div class="footer-brand">
        <Link class="brand brand-light" href="/" aria-label="English Mama Home">
          <span class="brand-sub-light">English</span>
          <strong class="brand-main-light">Mama<span class="brand-dot">.</span></strong>
        </Link>
        <p class="footer-tagline">{{ t('footer.tagline') }}</p>
        <p class="footer-desc">
          London, United Kingdom · Coaching Polish speakers & expats online across Poland, UK and Europe.
        </p>

        <div class="footer-social-strip">
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            class="social-badge"
          >
            📷 @englishmama.uk
          </a>
          <a
            href="https://tiktok.com"
            target="_blank"
            rel="noreferrer"
            class="social-badge"
          >
            🎵 TikTok
          </a>
        </div>
      </div>

      <!-- Quick Navigation Column -->
      <div class="footer-col footer-links-col">
        <h3>Explore Pages</h3>
        <div class="footer-links-list">
          <Link v-for="link in navLinks" :key="link.href" :href="link.href" class="footer-link">
            {{ t(link.labelKey) }}
          </Link>
          <Link href="/dashboard" class="footer-link">
            Coach Dashboard
          </Link>
        </div>
      </div>

      <!-- Categories Links Column -->
      <div class="footer-col footer-cats-col">
        <h3>Categories</h3>
        <div class="footer-links-list">
          <Link
            v-for="cat in categoryLinks"
            :key="cat.slug"
            :href="`/category/${cat.slug}`"
            class="footer-link"
          >
            <span class="mr-1">{{ cat.icon }}</span> {{ cat.name }}
          </Link>
        </div>
      </div>

      <!-- Contact & Chat Column -->
      <div class="footer-col footer-contact-col">
        <h3>Direct Contact</h3>
        <div class="footer-contact-list">
          <a href="mailto:hello@englishmama.co.uk" class="contact-link">
            ✉️ hello@englishmama.co.uk
          </a>
          <a href="tel:+447700900077" class="contact-link">
            🇬🇧 +44 7700 900077 (UK)
          </a>
          <a
            href="https://wa.me/447700900077?text=Hi%20English%20Mama!"
            target="_blank"
            rel="noreferrer"
            class="whatsapp-pill"
          >
            💬 WhatsApp Quick Chat ↗
          </a>
          <Link href="/booking" class="trial-pill">
            🗓️ Book Free 20-min Trial →
          </Link>
        </div>
      </div>
    </div>

    <!-- Bottom Strip -->
    <div class="footer-bottom section-wrap">
      <div class="footer-bottom-inner">
        <span class="copyright-text">
          © {{ new Date().getFullYear() }} English Mama Coaching. {{ t('footer.rights') }}
        </span>
        <div class="footer-bottom-actions">
          <button class="footer-lang-btn" type="button" @click="toggleLocale">
            {{ locale === 'en' ? '🇬🇧 English (Switch to 🇵🇱 Polski)' : '🇵🇱 Polski (Przełącz na 🇬🇧 English)' }}
          </button>
          <a href="#home" class="back-top-link">Back to top ↑</a>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: #17151b;
  color: #f1ecf2;
  padding: 55px 0 24px;
  position: relative;
  overflow: hidden;
}

.site-footer:before {
  content: "";
  position: absolute;
  top: -25px;
  left: 0;
  right: 0;
  height: 50px;
  background: linear-gradient(175deg, transparent 48%, #17151b 50%);
}

.footer-main {
  display: grid;
  grid-template-columns: 1.35fr 0.8fr 0.95fr 1.15fr;
  gap: 36px;
  padding-bottom: 40px;
}

/* Brand */
.brand-light {
  display: flex;
  flex-direction: column;
  text-decoration: none;
}

.brand-sub-light {
  font-size: 12px;
  font-weight: 900;
  color: #ddd;
  letter-spacing: 1px;
  text-transform: uppercase;
}

.brand-main-light {
  font-size: 28px;
  line-height: 0.9;
  font-weight: 1000;
  color: #f20b83;
  margin-left: 10px;
}

.brand-dot {
  color: #ffdf24;
}

.footer-tagline {
  font-family: 'Patrick Hand', cursive;
  color: #ffdf24;
  font-size: 20px;
  margin: 10px 0 6px;
}

.footer-desc {
  color: #aaa4af;
  font-size: 12px;
  line-height: 1.5;
  margin: 0 0 14px;
}

.footer-social-strip {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.social-badge {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: white;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 800;
  text-decoration: none;
  transition: all 0.2s;
}

.social-badge:hover {
  background: #f20b83;
  border-color: #f20b83;
  transform: translateY(-2px);
}

/* Columns */
.footer-col h3 {
  font-size: 14px;
  font-weight: 900;
  color: white;
  margin: 0 0 14px;
  letter-spacing: 0.3px;
}

.footer-links-list,
.footer-contact-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.footer-link {
  font-size: 12px;
  color: #c9c4cc;
  text-decoration: none;
  transition: color 0.2s;
  padding: 2px 0;
}

.footer-link:hover {
  color: #f20b83;
}

.contact-link {
  font-size: 12px;
  color: #c9c4cc;
  text-decoration: none;
  transition: color 0.2s;
}

.contact-link:hover {
  color: #ffdf24;
}

.whatsapp-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(37, 211, 102, 0.14);
  border: 1px solid rgba(37, 211, 102, 0.35);
  color: #4ade80;
  padding: 8px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 900;
  text-decoration: none;
  width: fit-content;
  transition: all 0.2s;
  margin-top: 4px;
}

.whatsapp-pill:hover {
  background: #25d366;
  color: white;
  transform: translateY(-2px);
}

.trial-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(242, 11, 131, 0.14);
  border: 1px solid rgba(242, 11, 131, 0.35);
  color: #ff70ba;
  padding: 8px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 900;
  text-decoration: none;
  width: fit-content;
  transition: all 0.2s;
}

.trial-pill:hover {
  background: #f20b83;
  color: white;
  transform: translateY(-2px);
}

/* Footer Bottom Strip */
.footer-bottom {
  border-top: 1px solid #2e2a33;
  padding-top: 20px;
}

.footer-bottom-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.copyright-text {
  color: #99939f;
  font-size: 11px;
}

.footer-bottom-actions {
  display: flex;
  align-items: center;
  gap: 18px;
}

.footer-lang-btn {
  background: none;
  border: 0;
  color: #ffdf24;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
  text-decoration: underline;
  padding: 0;
}

.footer-lang-btn:hover {
  color: white;
}

.back-top-link {
  color: #ffdf24;
  font-size: 11px;
  font-weight: 800;
  text-decoration: none;
}

.back-top-link:hover {
  text-decoration: underline;
}

/* -------------------------------------------------------------
   Mobile & Tablet Responsiveness
-------------------------------------------------------------- */
@media (max-width: 900px) {
  .footer-main {
    grid-template-columns: 1fr 1fr;
    gap: 32px;
  }
}

@media (max-width: 640px) {
  .site-footer {
    padding: 40px 0 20px;
  }

  .footer-main {
    grid-template-columns: 1fr;
    gap: 28px;
    padding-bottom: 30px;
  }

  .footer-links-col,
  .footer-cats-col {
    display: inline-block;
  }

  /* Two column mini-grid for links on mobile to save vertical scrolling */
  .footer-links-list {
    display: grid;
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .footer-bottom-inner {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .footer-bottom-actions {
    flex-wrap: wrap;
    gap: 12px;
  }
}
</style>
