<script setup>
import { ref } from 'vue';
import { Link, usePage } from '@inertiajs/vue3';
import { useTranslations } from '../composables/useTranslations';
import { useCart } from '../composables/useCart';

const { t, locale, toggleLocale } = useTranslations();
const { totalCount, openCart } = useCart();
const page = usePage();

const menuOpen = ref(false);
const categoriesOpen = ref(false);

const navLinks = [
  { labelKey: 'nav.home', href: '/' },
  { labelKey: 'nav.about', href: '/about' },
  { labelKey: 'nav.services', href: '/services' },
  { labelKey: 'nav.booking', href: '/booking' },
  { labelKey: 'nav.contact', href: '/contact' },
];

const categoryLinks = [
  { name: 'Conversational English', slug: 'conversational', icon: '💬' },
  { name: 'Business English', slug: 'business', icon: '💼' },
  { name: 'Grammar & False Friends', slug: 'grammar', icon: '✍️' },
  { name: 'British Listening Hub', slug: 'listening', icon: '🎧' },
  { name: 'Travel & Role-plays', slug: 'roleplays', icon: '🎭' },
];
</script>

<template>
  <header class="site-header">
    <!-- Brand Logo -->
    <Link class="brand" href="/" aria-label="English Mama Home">
      <span class="brand-sub">English</span>
      <strong class="brand-main">Mama<span class="brand-dot">.</span></strong>
      <span class="brand-flag">🇬🇧🇵🇱</span>
    </Link>

    <!-- Mobile Menu Hamburger -->
    <button
      class="mobile-menu"
      type="button"
      aria-label="Toggle navigation"
      @click="menuOpen = !menuOpen"
    >
      {{ menuOpen ? '✕' : '☰' }}
    </button>

    <!-- Navigation Bar -->
    <nav class="main-nav" :class="{ 'nav-open': menuOpen }">
      <Link
        v-for="link in navLinks"
        :key="link.href"
        :href="link.href"
        class="nav-item"
        @click="menuOpen = false"
      >
        {{ t(link.labelKey) }}
      </Link>

      <!-- Category Dropdown -->
      <div class="category-dropdown-wrap" @mouseenter="categoriesOpen = true" @mouseleave="categoriesOpen = false">
        <button class="nav-item dropdown-trigger" type="button">
          Categories ▾
        </button>
        <div v-show="categoriesOpen" class="category-flyout">
          <Link
            v-for="cat in categoryLinks"
            :key="cat.slug"
            :href="`/category/${cat.slug}`"
            class="flyout-item"
            @click="categoriesOpen = false; menuOpen = false"
          >
            <span>{{ cat.icon }}</span> {{ cat.name }}
          </Link>
        </div>
      </div>

      <!-- Auth Link -->
      <template v-if="page.props.auth?.user">
        <Link href="/dashboard" class="nav-item dashboard-tag" @click="menuOpen = false">
          ★ {{ t('nav.dashboard') }}
        </Link>
      </template>
      <template v-else>
        <Link href="/login" class="nav-item login-link" @click="menuOpen = false">
          {{ t('nav.login') }}
        </Link>
      </template>
    </nav>

    <!-- Header Actions -->
    <div class="header-actions">
      <!-- Language Switcher -->
      <button class="language-switch" type="button" @click="toggleLocale">
        <span>{{ locale === 'en' ? '🇬🇧 EN' : '🇵🇱 PL' }}</span>
        <span class="language-divider">|</span>
        <span class="text-xs text-gray-500">{{ locale === 'en' ? 'PL 🇵🇱' : 'EN 🇬🇧' }}</span>
      </button>

      <!-- Shopping Cart Button with Badge -->
      <button class="cart-trigger-btn" type="button" aria-label="Open Shopping Cart" @click="openCart">
        <span>🛒</span>
        <span v-if="totalCount > 0" class="cart-count-badge">{{ totalCount }}</span>
      </button>

      <!-- CTA Book Button -->
      <Link class="button button-primary button-small book-btn" href="/booking">
        {{ t('nav.book_now') }}
      </Link>
    </div>
  </header>
</template>

<style scoped>
.brand {
  display: flex;
  flex-direction: column;
  position: relative;
  text-decoration: none;
}

.brand-sub {
  font-size: 13px;
  font-weight: 900;
  color: #17151b;
  letter-spacing: 1px;
  text-transform: uppercase;
}

.brand-main {
  font-size: 28px;
  line-height: 0.9;
  font-weight: 1000;
  color: #f20b83;
  margin-left: 12px;
}

.brand-dot {
  color: #ffdf24;
}

.brand-flag {
  position: absolute;
  top: -8px;
  right: -24px;
  font-size: 13px;
}

.nav-item {
  font-size: 13px;
  font-weight: 800;
  color: #2b2531;
  text-decoration: none;
  transition: color 0.2s;
  padding: 6px 0;
}

.nav-item:hover {
  color: #f20b83;
}

.category-dropdown-wrap {
  position: relative;
}

.dropdown-trigger {
  background: none;
  border: 0;
  cursor: pointer;
}

.category-flyout {
  position: absolute;
  top: 100%;
  left: -20px;
  width: 230px;
  background: white;
  border-radius: 16px;
  padding: 10px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.12);
  border: 1px solid #f0e5ed;
  display: grid;
  gap: 4px;
  z-index: 50;
  animation: flyout-in 0.15s ease-out;
}

@keyframes flyout-in {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

.flyout-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 800;
  color: #3b3440;
  text-decoration: none;
  border-radius: 10px;
  transition: background 0.2s, color 0.2s;
}

.flyout-item:hover {
  background: #fff0f8;
  color: #f20b83;
}

.dashboard-tag {
  background: #fff0f8;
  color: #f20b83;
  padding: 4px 10px;
  border-radius: 20px;
  border: 1px solid #ffbfe0;
}

.cart-trigger-btn {
  background: #fff8fc;
  border: 1px solid #f0e5ed;
  border-radius: 30px;
  padding: 8px 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 16px;
  cursor: pointer;
  position: relative;
  transition: transform 0.2s;
}

.cart-trigger-btn:hover {
  transform: scale(1.06);
}

.cart-count-badge {
  background: #f20b83;
  color: white;
  font-size: 10px;
  font-weight: 900;
  padding: 2px 6px;
  border-radius: 12px;
}
</style>
