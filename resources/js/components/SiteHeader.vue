<script setup>
import { ref, watch, onBeforeUnmount } from 'vue';
import { Link, usePage } from '@inertiajs/vue3';
import { useTranslations } from '../composables/useTranslations';
import { useCart } from '../composables/useCart';

const { t, locale, toggleLocale } = useTranslations();
const { totalCount, openCart } = useCart();
const page = usePage();

const menuOpen = ref(false);
const categoriesOpen = ref(false);
const mobileCategoriesOpen = ref(false);

const navLinks = [
  { labelKey: 'nav.home', href: '/', icon: '🏠' },
  { labelKey: 'nav.about', href: '/about', icon: '✨' },
  { labelKey: 'nav.services', href: '/services', icon: '🎁' },
  { labelKey: 'nav.booking', href: '/booking', icon: '🗓️' },
  { labelKey: 'nav.contact', href: '/contact', icon: '💌' },
];

const categoryLinks = [
  { name: 'Conversational English', slug: 'conversational', icon: '💬' },
  { name: 'Business English', slug: 'business', icon: '💼' },
  { name: 'Grammar & False Friends', slug: 'grammar', icon: '✍️' },
  { name: 'British Listening Hub', slug: 'listening', icon: '🎧' },
  { name: 'Travel & Role-plays', slug: 'roleplays', icon: '🎭' },
];

const closeMenu = () => {
  menuOpen.value = false;
};

// Lock body scrolling when mobile drawer is open
watch(menuOpen, (isOpen) => {
  if (typeof document !== 'undefined') {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }
});

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }
});
</script>

<template>
  <header class="site-header">
    <div class="header-inner">
      <!-- Brand Logo -->
      <Link class="brand" href="/" aria-label="English Mama Home" @click="closeMenu">
        <span class="brand-sub">English</span>
        <strong class="brand-main">Mama<span class="brand-dot">.</span></strong>
        <span class="brand-flag">🇬🇧🇵🇱</span>
      </Link>

      <!-- Desktop Navigation Bar -->
      <nav class="main-nav desktop-nav">
        <Link
          v-for="link in navLinks"
          :key="link.href"
          :href="link.href"
          class="nav-item"
        >
          {{ t(link.labelKey) }}
        </Link>

        <!-- Category Dropdown on Desktop -->
        <div
          class="category-dropdown-wrap"
          @mouseenter="categoriesOpen = true"
          @mouseleave="categoriesOpen = false"
        >
          <button class="nav-item dropdown-trigger" type="button">
            Categories ▾
          </button>
          <div v-show="categoriesOpen" class="category-flyout">
            <Link
              v-for="cat in categoryLinks"
              :key="cat.slug"
              :href="`/category/${cat.slug}`"
              class="flyout-item"
              @click="categoriesOpen = false"
            >
              <span>{{ cat.icon }}</span> {{ cat.name }}
            </Link>
          </div>
        </div>

        <!-- Auth / Dashboard Link -->
        <template v-if="page.props.auth?.user">
          <Link href="/dashboard" class="nav-item dashboard-tag">
            ★ {{ t('nav.dashboard') }}
          </Link>
        </template>
        <template v-else>
          <Link href="/login" class="nav-item login-link">
            {{ t('nav.login') }}
          </Link>
        </template>
      </nav>

      <!-- Header Actions (Visible on both desktop & mobile) -->
      <div class="header-actions">
        <!-- Language Switcher -->
        <button
          class="language-switch"
          type="button"
          aria-label="Toggle language"
          @click="toggleLocale"
        >
          <span class="lang-active">{{ locale === 'en' ? '🇬🇧 EN' : '🇵🇱 PL' }}</span>
          <span class="language-divider">|</span>
          <span class="lang-alt">{{ locale === 'en' ? 'PL' : 'EN' }}</span>
        </button>

        <!-- Shopping Cart Trigger Button -->
        <button
          class="cart-trigger-btn"
          type="button"
          aria-label="Open Shopping Cart"
          @click="openCart"
        >
          <span>🛒</span>
          <span v-if="totalCount > 0" class="cart-count-badge">{{ totalCount }}</span>
        </button>

        <!-- Header Phone Callout Badge (Matches Reference Screenshot) -->
        <a
          href="tel:+447700900077"
          class="header-phone-badge desktop-only"
          aria-label="Call English Mama"
        >
          <span class="phone-icon">📞</span>
          <div class="phone-info">
            <span class="phone-label">Available @</span>
            <span class="phone-number">+44 7700 900077</span>
          </div>
        </a>

        <!-- CTA Book Button (Desktop only) -->
        <Link class="button button-primary button-small book-btn desktop-only" href="/booking">
          {{ t('nav.book_now') }}
        </Link>

        <!-- Mobile Menu Toggle Button (Mobile & Tablet) -->
        <button
          class="mobile-menu-btn"
          type="button"
          aria-label="Toggle Navigation Drawer"
          :class="{ 'is-active': menuOpen }"
          @click="menuOpen = !menuOpen"
        >
          <span class="menu-bar"></span>
          <span class="menu-bar"></span>
          <span class="menu-bar"></span>
        </button>
      </div>
    </div>

    <!-- Mobile Slide-over Drawer Backdrop & Drawer -->
    <div
      v-show="menuOpen"
      class="mobile-drawer-backdrop"
      @click="closeMenu"
    ></div>

    <aside
      class="mobile-drawer"
      :class="{ 'is-open': menuOpen }"
      aria-label="Mobile Navigation Drawer"
    >
      <div class="drawer-header">
        <Link class="brand" href="/" @click="closeMenu">
          <span class="brand-sub">English</span>
          <strong class="brand-main">Mama<span class="brand-dot">.</span></strong>
        </Link>
        <button class="drawer-close-btn" type="button" aria-label="Close menu" @click="closeMenu">
          ✕
        </button>
      </div>

      <div class="drawer-content">
        <!-- Main Navigation Links -->
        <div class="drawer-nav-list">
          <Link
            v-for="link in navLinks"
            :key="link.href"
            :href="link.href"
            class="drawer-nav-item"
            @click="closeMenu"
          >
            <span class="nav-icon">{{ link.icon }}</span>
            <span class="nav-text">{{ t(link.labelKey) }}</span>
            <span class="nav-arrow">›</span>
          </Link>
        </div>

        <!-- Collapsible Categories Accordion -->
        <div class="drawer-categories-block">
          <button
            class="drawer-cat-toggle"
            type="button"
            @click="mobileCategoriesOpen = !mobileCategoriesOpen"
          >
            <span>📚 Categories & Lessons</span>
            <span class="toggle-icon">{{ mobileCategoriesOpen ? '▲' : '▼' }}</span>
          </button>
          <div v-show="mobileCategoriesOpen" class="drawer-cat-list">
            <Link
              v-for="cat in categoryLinks"
              :key="cat.slug"
              :href="`/category/${cat.slug}`"
              class="drawer-cat-item"
              @click="closeMenu"
            >
              <span>{{ cat.icon }}</span> {{ cat.name }}
            </Link>
          </div>
        </div>

        <!-- Auth / Dashboard Section in Drawer -->
        <div class="drawer-auth-block">
          <template v-if="page.props.auth?.user">
            <Link href="/dashboard" class="drawer-auth-btn" @click="closeMenu">
              ★ Coach Dashboard ({{ page.props.auth.user.name || 'User' }})
            </Link>
          </template>
          <template v-else>
            <Link href="/login" class="drawer-auth-btn" @click="closeMenu">
              🔑 {{ t('nav.login') }} / Register
            </Link>
          </template>
        </div>

        <!-- Drawer Bottom Action Buttons -->
        <div class="drawer-actions">
          <Link href="/booking" class="button button-primary button-full-width" @click="closeMenu">
            🗓️ {{ t('nav.book_now') }} (Free 20-min Trial)
          </Link>
          <a
            href="https://wa.me/447700900077?text=Hi%20English%20Mama!"
            target="_blank"
            rel="noreferrer"
            class="button button-whatsapp button-full-width"
            @click="closeMenu"
          >
            💬 WhatsApp Quick Chat
          </a>
        </div>
      </div>
    </aside>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(240, 229, 237, 0.85);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
}

.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  height: 74px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

/* Brand */
.brand {
  display: flex;
  flex-direction: column;
  position: relative;
  text-decoration: none;
  flex-shrink: 0;
}

.brand-sub {
  font-size: 11px;
  font-weight: 900;
  color: #17151b;
  letter-spacing: 1.2px;
  text-transform: uppercase;
}

.brand-main {
  font-size: 26px;
  line-height: 0.9;
  font-weight: 1000;
  color: #f20b83;
  margin-left: 8px;
}

.brand-dot {
  color: #ffdf24;
}

.brand-flag {
  position: absolute;
  top: -6px;
  right: -22px;
  font-size: 12px;
}

/* Desktop Navigation */
.desktop-nav {
  display: flex;
  align-items: center;
  gap: 20px;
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

/* Header Actions */
.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.language-switch {
  background: white;
  border: 1px solid #ebdbe6;
  border-radius: 30px;
  padding: 7px 11px;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: border-color 0.2s, background 0.2s;
}

.language-switch:hover {
  border-color: #f20b83;
}

.lang-active {
  color: #17151b;
}

.lang-alt {
  color: #888;
  font-size: 10px;
}

.language-divider {
  color: #ddd;
}

.cart-trigger-btn {
  background: #fff8fc;
  border: 1px solid #f0e5ed;
  border-radius: 30px;
  padding: 7px 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  cursor: pointer;
  position: relative;
  transition: transform 0.2s;
}

.cart-trigger-btn:hover {
  transform: scale(1.05);
}

.cart-count-badge {
  background: #f20b83;
  color: white;
  font-size: 10px;
  font-weight: 900;
  padding: 2px 6px;
  border-radius: 12px;
}

/* Header Phone Badge (Matches Reference Screenshot) */
.header-phone-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f70077;
  color: white;
  padding: 7px 14px;
  border-radius: 8px;
  text-decoration: none;
  box-shadow: 0 4px 12px rgba(247, 0, 119, 0.25);
  transition: transform 0.2s, background 0.2s;
}

.header-phone-badge:hover {
  background: #df0068;
  transform: translateY(-1px);
}

.phone-icon {
  font-size: 15px;
}

.phone-info {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
  text-align: left;
}

.phone-label {
  font-size: 9px;
  font-weight: 800;
  opacity: 0.95;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.phone-number {
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.2px;
}

/* Mobile Menu Hamburger Button */
.mobile-menu-btn {
  display: none;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: #fff0f8;
  border: 1px solid #ffd0e6;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  padding: 0;
}

.menu-bar {
  width: 18px;
  height: 2px;
  background: #f20b83;
  border-radius: 2px;
  transition: transform 0.25s, opacity 0.25s;
}

.mobile-menu-btn.is-active .menu-bar:nth-child(1) {
  transform: translateY(6px) rotate(45deg);
}
.mobile-menu-btn.is-active .menu-bar:nth-child(2) {
  opacity: 0;
}
.mobile-menu-btn.is-active .menu-bar:nth-child(3) {
  transform: translateY(-6px) rotate(-45deg);
}

/* -------------------------------------------------------------
   Mobile Slide-over Drawer
-------------------------------------------------------------- */
.mobile-drawer-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 12, 19, 0.55);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  z-index: 998;
}

.mobile-drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(340px, 86vw);
  background: white;
  z-index: 999;
  box-shadow: -10px 0 35px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  transform: translateX(100%);
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  overflow-y: auto;
}

.mobile-drawer.is-open {
  transform: translateX(0);
}

.drawer-header {
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #f2e9f0;
}

.drawer-close-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 0;
  background: #f5edf3;
  color: #17151b;
  font-size: 18px;
  font-weight: 900;
  cursor: pointer;
  display: grid;
  place-items: center;
}

.drawer-content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
}

.drawer-nav-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.drawer-nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  font-size: 15px;
  font-weight: 800;
  color: #2b2531;
  text-decoration: none;
  transition: background 0.2s, color 0.2s;
}

.drawer-nav-item:hover,
.drawer-nav-item:active {
  background: #fff0f8;
  color: #f20b83;
}

.nav-icon {
  font-size: 18px;
}

.nav-text {
  flex: 1;
}

.nav-arrow {
  color: #bbb;
  font-size: 18px;
  font-weight: 900;
}

/* Drawer Categories Accordion */
.drawer-categories-block {
  border: 1px solid #f0e5ed;
  border-radius: 16px;
  overflow: hidden;
}

.drawer-cat-toggle {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 14px;
  background: #faf6f9;
  border: 0;
  font-size: 13px;
  font-weight: 900;
  color: #3b3440;
  cursor: pointer;
}

.toggle-icon {
  font-size: 10px;
  color: #999;
}

.drawer-cat-list {
  display: flex;
  flex-direction: column;
  background: white;
  padding: 6px 8px;
}

.drawer-cat-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  font-size: 13px;
  font-weight: 800;
  color: #4a4250;
  text-decoration: none;
  border-radius: 8px;
  transition: background 0.15s;
}

.drawer-cat-item:hover {
  background: #fff0f8;
  color: #f20b83;
}

.drawer-auth-btn {
  display: block;
  text-align: center;
  padding: 10px 14px;
  background: #fff0f8;
  color: #f20b83;
  font-size: 13px;
  font-weight: 900;
  border-radius: 14px;
  border: 1px solid #ffd0e6;
  text-decoration: none;
}

.drawer-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: auto;
  padding-top: 14px;
  border-top: 1px solid #f2e9f0;
}

.button-full-width {
  width: 100%;
  justify-content: center;
  text-align: center;
  padding: 13px 18px;
  font-size: 13px;
}

.button-whatsapp {
  background: #25d366;
  color: white;
  border: 0;
  border-radius: 999px;
  font-weight: 900;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

/* -------------------------------------------------------------
   Responsive Breakpoints
-------------------------------------------------------------- */
@media (max-width: 992px) {
  .desktop-nav,
  .desktop-only {
    display: none !important;
  }

  .mobile-menu-btn {
    display: flex;
  }

  .header-inner {
    height: 64px;
    padding: 0 14px;
  }

  .brand-sub {
    font-size: 10px;
  }

  .brand-main {
    font-size: 22px;
    margin-left: 6px;
  }

  .brand-flag {
    right: -20px;
    font-size: 11px;
  }

  .language-switch {
    padding: 5px 9px;
    font-size: 10px;
  }

  .cart-trigger-btn {
    padding: 5px 10px;
    font-size: 14px;
  }
}

@media (max-width: 380px) {
  .header-inner {
    padding: 0 10px;
    gap: 8px;
  }

  .brand-flag {
    display: none;
  }

  .language-switch .lang-alt,
  .language-switch .language-divider {
    display: none;
  }
}
</style>
