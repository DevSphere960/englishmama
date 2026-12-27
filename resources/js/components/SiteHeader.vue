<script setup>
import {
    ref,
    computed,
    watch,
    nextTick,
    onMounted,
    onBeforeUnmount,
} from 'vue';
import { Link, usePage } from '@inertiajs/vue3';
import {
    PhHouse,
    PhUserCircle,
    PhPackage,
    PhCalendarCheck,
    PhEnvelopeSimple,
    PhCaretDown,
    PhCaretRight,
    PhSquaresFour,
    PhShoppingBagOpen,
    PhX,
    PhArrowRight,
} from '@phosphor-icons/vue';
import { useTranslations } from '../composables/useTranslations';
import { useCart } from '../composables/useCart';
import { categoryIcon, categoryLinks } from '../lib/ui';

const { t, locale, setLocale } = useTranslations();
const { totalCount, openCart } = useCart();
const page = usePage();

const dynamicCategories = computed(() => {
    const list = page.props.navCategories;
    return Array.isArray(list) && list.length ? list : categoryLinks;
});
const siteSettings = computed(() => page.props.siteSettings || {});
const brandSub = computed(() => siteSettings.value.brand_sub || 'English');
const brandMain = computed(() => siteSettings.value.brand_main || 'Mama');
const siteLogo = computed(() => siteSettings.value.site_logo || '');

const menuOpen = ref(false);
const megaOpen = ref(false);
const mobileCategoriesOpen = ref(false);
const scrolled = ref(false);
const hidden = ref(false);
const progress = ref(0);

const navLinks = [
    { labelKey: 'nav.home', href: '/', icon: PhHouse },
    { labelKey: 'nav.about', href: '/about', icon: PhUserCircle },
    { labelKey: 'nav.services', href: '/services', icon: PhPackage },
    { labelKey: 'nav.shop', href: '/shop', icon: PhShoppingBagOpen },
    { labelKey: 'nav.booking', href: '/booking', icon: PhCalendarCheck },
    { labelKey: 'nav.contact', href: '/contact', icon: PhEnvelopeSimple },
];

const currentPath = computed(() => (page.url || '/').split('?')[0]);
const isActive = (href) =>
    href === '/'
        ? currentPath.value === '/'
        : currentPath.value.startsWith(href);
const L = (en, pl) => (locale.value === 'pl' ? pl : en);

/* ---------------- Sliding pill indicator ---------------- */
const navRef = ref(null);
const pill = ref({ x: 0, w: 0, visible: false });

const moveTo = (el) => {
    if (!el || !navRef.value) return;
    const navBox = navRef.value.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    pill.value = { x: box.left - navBox.left, w: box.width, visible: true };
};

const resetPill = () => {
    const active = navRef.value?.querySelector('.nav-item.is-active');
    if (active) moveTo(active);
    else pill.value = { ...pill.value, visible: false };
};

/* ---------------- Mega menu ---------------- */
let megaTimer = null;
const openMega = () => {
    clearTimeout(megaTimer);
    megaOpen.value = true;
};
const closeMega = (delay = 120) => {
    clearTimeout(megaTimer);
    megaTimer = setTimeout(() => (megaOpen.value = false), delay);
};

const closeMenu = () => {
    menuOpen.value = false;
};

/* ---------------- Scroll behaviour ---------------- */
let lastY = 0;
let ticking = false;
const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        scrolled.value = y > 12;
        progress.value = max > 0 ? Math.min(1, y / max) : 0;
        // hide when scrolling down past the hero, show again on any scroll up
        if (!menuOpen.value && !megaOpen.value) {
            if (y > 420 && y > lastY + 4) hidden.value = true;
            else if (y < lastY - 4 || y <= 420) hidden.value = false;
        }
        lastY = y;
        ticking = false;
    });
};

const onKeydown = (e) => {
    if (e.key === 'Escape') {
        menuOpen.value = false;
        megaOpen.value = false;
    }
};

watch(menuOpen, (isOpen) => {
    if (typeof document !== 'undefined') {
        document.body.style.overflow = isOpen ? 'hidden' : '';
    }
});

watch(locale, () => nextTick(resetPill));

onMounted(() => {
    // Back from sign up / log in: show the cart again, ready to pay.
    const url = new URL(window.location.href);
    if (url.searchParams.get('cart') === 'open') {
        openCart();
        url.searchParams.delete('cart');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKeydown);
    window.addEventListener('resize', resetPill);
    // wait for webfonts so the pill matches the final link widths
    (document.fonts?.ready || Promise.resolve()).then(() =>
        nextTick(resetPill),
    );
});

onBeforeUnmount(() => {
    clearTimeout(megaTimer);
    document.body.style.overflow = '';
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('keydown', onKeydown);
    window.removeEventListener('resize', resetPill);
});
</script>

<template>
    <header
        class="site-header"
        :class="{ 'is-scrolled': scrolled, 'is-hidden': hidden }"
    >
        <div class="header-shell">
            <!-- Brand -->
            <Link
                prefetch
                class="brand"
                href="/"
                :aria-label="`${brandSub} ${brandMain} — home`"
                @click="closeMenu"
            >
                <img
                    v-if="siteLogo"
                    :src="siteLogo"
                    :alt="`${brandSub} ${brandMain}`"
                    class="brand-mark brand-custom-logo"
                />
                <svg
                    v-else
                    class="brand-mark"
                    viewBox="0 0 64 64"
                    aria-hidden="true"
                >
                    <defs>
                        <linearGradient
                            id="hdr-logo-g"
                            x1="0"
                            y1="0"
                            x2="1"
                            y2="1"
                        >
                            <stop offset="0" stop-color="#ff2d95" />
                            <stop offset=".55" stop-color="#e0067a" />
                            <stop offset="1" stop-color="#b80064" />
                        </linearGradient>
                    </defs>
                    <rect
                        width="64"
                        height="64"
                        rx="15"
                        fill="url(#hdr-logo-g)"
                    />
                    <path
                        d="M13 46V19l16 17 16-17v27"
                        fill="none"
                        stroke="#fff"
                        stroke-width="7"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    />
                    <circle cx="54" cy="45.5" r="4.6" fill="#ffd21f" />
                </svg>
                <span class="brand-text">
                    <span class="brand-sub">{{ brandSub }}</span>
                    <strong class="brand-main"
                        >{{ brandMain }}<span class="brand-dot">.</span></strong
                    >
                </span>
            </Link>

            <!-- Desktop navigation with sliding pill -->
            <nav
                ref="navRef"
                class="desktop-nav"
                aria-label="Main"
                @mouseleave="resetPill"
            >
                <span
                    class="nav-pill"
                    :class="{ visible: pill.visible }"
                    :style="{
                        transform: `translateX(${pill.x}px)`,
                        width: `${pill.w}px`,
                    }"
                    aria-hidden="true"
                ></span>

                <Link
                    prefetch
                    v-for="link in navLinks"
                    :key="link.href"
                    :href="link.href"
                    class="nav-item"
                    :class="{ 'is-active': isActive(link.href) }"
                    :aria-current="isActive(link.href) ? 'page' : undefined"
                    @mouseenter="moveTo($event.currentTarget)"
                    @focus="moveTo($event.currentTarget)"
                >
                    {{ t(link.labelKey) }}
                </Link>

                <div
                    class="mega-wrap"
                    @mouseenter="openMega"
                    @mouseleave="closeMega()"
                >
                    <button
                        class="nav-item"
                        :class="{
                            'is-active': currentPath.startsWith('/category'),
                        }"
                        type="button"
                        aria-haspopup="true"
                        :aria-expanded="megaOpen"
                        @mouseenter="moveTo($event.currentTarget)"
                        @focus="moveTo($event.currentTarget)"
                        @click="megaOpen ? closeMega(0) : openMega()"
                    >
                        {{ L('Lessons', 'Lekcje') }}
                    </button>

                    <transition name="mega">
                        <div
                            v-show="megaOpen"
                            class="mega-panel"
                            @focusout="
                                (e) => {
                                    if (
                                        !e.currentTarget.contains(
                                            e.relatedTarget,
                                        )
                                    )
                                        closeMega(0);
                                }
                            "
                        >
                            <div class="mega-list">
                                <Link
                                    prefetch
                                    v-for="(cat, i) in dynamicCategories"
                                    :key="cat.slug"
                                    :href="`/category/${cat.slug}`"
                                    class="mega-item"
                                    :style="{ '--i': i }"
                                    @click="closeMega(0)"
                                >
                                    <span class="icon-chip"
                                        ><component
                                            :is="categoryIcon(cat.slug)"
                                    /></span>
                                    <span class="mega-copy">
                                        <strong>{{
                                            locale === 'pl' && cat.name_pl
                                                ? cat.name_pl
                                                : cat.name
                                        }}</strong>
                                        <small>{{
                                            locale === 'pl' &&
                                            (cat.description_pl || cat.desc_pl)
                                                ? cat.description_pl ||
                                                  cat.desc_pl
                                                : cat.description ||
                                                  cat.desc ||
                                                  ''
                                        }}</small>
                                    </span>
                                    <PhArrowRight
                                        weight="bold"
                                        class="mega-arrow"
                                    />
                                </Link>
                            </div>
                            <Link
                                prefetch
                                href="/booking"
                                class="mega-promo"
                                @click="closeMega(0)"
                            >
                                <span class="promo-badge">{{
                                    L('Free', 'Gratis')
                                }}</span>
                                <strong>{{
                                    L(
                                        'Not sure where to start?',
                                        'Nie wiesz, od czego zacząć?',
                                    )
                                }}</strong>
                                <p>
                                    {{
                                        L(
                                            'Book a free 20-minute call and get a personal learning plan.',
                                            'Umów darmową 20-minutową rozmowę i otrzymaj plan nauki.',
                                        )
                                    }}
                                </p>
                                <span class="promo-cta">{{
                                    L('Book free trial', 'Umów lekcję')
                                }}</span>
                            </Link>
                        </div>
                    </transition>
                </div>
            </nav>

            <!-- Actions -->
            <div class="header-actions">
                <div class="lang-switch" role="group" aria-label="Language">
                    <span
                        class="lang-thumb"
                        :class="{ right: locale === 'pl' }"
                        aria-hidden="true"
                    ></span>
                    <button
                        type="button"
                        :class="{ active: locale === 'en' }"
                        :aria-pressed="locale === 'en'"
                        @click="setLocale('en')"
                    >
                        EN
                    </button>
                    <button
                        type="button"
                        :class="{ active: locale === 'pl' }"
                        :aria-pressed="locale === 'pl'"
                        @click="setLocale('pl')"
                    >
                        PL
                    </button>
                </div>

                <button
                    class="cart-pill"
                    :class="{ 'has-items': totalCount > 0 }"
                    type="button"
                    :aria-label="`${L('My Cart', 'Mój Koszyk')} (${totalCount})`"
                    @click="openCart"
                >
                    <PhShoppingBagOpen weight="bold" />
                    <span class="cart-pill-label">{{
                        L('My Cart', 'Mój Koszyk')
                    }}</span>
                    <transition name="badge">
                        <span
                            v-if="totalCount > 0"
                            :key="totalCount"
                            class="cart-count-badge"
                            >{{ totalCount }}</span
                        >
                    </transition>
                </button>

                <!-- One call to action: visitors Enroll Now, students My Dashboard. -->
                <Link
                    v-magnetic="6"
                    prefetch
                    class="book-btn desktop-only"
                    :href="page.props.auth?.user ? '/dashboard' : '/register'"
                >
                    <PhSquaresFour
                        v-if="page.props.auth?.user"
                        weight="bold"
                    />
                    <span>{{
                        page.props.auth?.user
                            ? t('nav.dashboard')
                            : t('nav.enroll')
                    }}</span>
                </Link>

                <button
                    class="burger"
                    type="button"
                    aria-label="Toggle navigation menu"
                    :aria-expanded="menuOpen"
                    :class="{ 'is-active': menuOpen }"
                    @click="menuOpen = !menuOpen"
                >
                    <span></span><span></span>
                </button>
            </div>

            <!-- Scroll progress -->
            <span
                class="scroll-progress"
                :style="{ transform: `scaleX(${progress})` }"
                aria-hidden="true"
            ></span>
        </div>

        <!-- Mobile drawer -->
        <transition name="fade">
            <div
                v-show="menuOpen"
                class="drawer-backdrop"
                @click="closeMenu"
            ></div>
        </transition>

        <aside
            class="drawer"
            :class="{ 'is-open': menuOpen }"
            aria-label="Mobile navigation"
            :inert="!menuOpen"
        >
            <div class="drawer-header">
                <Link prefetch class="brand" href="/" @click="closeMenu">
                    <img
                        v-if="siteLogo"
                        :src="siteLogo"
                        :alt="`${brandSub} ${brandMain}`"
                        class="brand-mark brand-custom-logo"
                    />
                    <svg
                        v-else
                        class="brand-mark"
                        viewBox="0 0 64 64"
                        aria-hidden="true"
                    >
                        <defs>
                            <linearGradient
                                id="hdr-logo-g"
                                x1="0"
                                y1="0"
                                x2="1"
                                y2="1"
                            >
                                <stop offset="0" stop-color="#ff2d95" />
                                <stop offset=".55" stop-color="#e0067a" />
                                <stop offset="1" stop-color="#b80064" />
                            </linearGradient>
                        </defs>
                        <rect
                            width="64"
                            height="64"
                            rx="15"
                            fill="url(#hdr-logo-g)"
                        />
                        <path
                            d="M13 46V19l16 17 16-17v27"
                            fill="none"
                            stroke="#fff"
                            stroke-width="7"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        />
                        <circle cx="54" cy="45.5" r="4.6" fill="#ffd21f" />
                    </svg>
                    <span class="brand-text">
                        <span class="brand-sub">{{ brandSub }}</span>
                        <strong class="brand-main"
                            >{{ brandMain }}<span class="brand-dot">.</span></strong
                        >
                    </span>
                </Link>
                <button
                    class="icon-btn"
                    type="button"
                    aria-label="Close menu"
                    @click="closeMenu"
                >
                    <PhX weight="bold" />
                </button>
            </div>

            <div class="drawer-content">
                <nav class="drawer-nav" aria-label="Mobile main">
                    <Link
                        prefetch
                        v-for="(link, i) in navLinks"
                        :key="link.href"
                        :href="link.href"
                        class="drawer-link"
                        :class="{ 'is-active': isActive(link.href) }"
                        :style="{ '--i': i }"
                        @click="closeMenu"
                    >
                        <span class="icon-chip"
                            ><component :is="link.icon"
                        /></span>
                        <span class="drawer-link-text">{{
                            t(link.labelKey)
                        }}</span>
                        <PhCaretRight weight="bold" class="drawer-caret" />
                    </Link>
                </nav>

                <div class="drawer-cats" :style="{ '--i': navLinks.length }">
                    <button
                        class="drawer-cats-toggle"
                        type="button"
                        :aria-expanded="mobileCategoriesOpen"
                        @click="mobileCategoriesOpen = !mobileCategoriesOpen"
                    >
                        <span>{{
                            L('Lessons by category', 'Lekcje według kategorii')
                        }}</span>
                        <PhCaretDown
                            weight="bold"
                            class="chev"
                            :class="{ open: mobileCategoriesOpen }"
                        />
                    </button>
                    <div
                        class="drawer-cats-list"
                        :class="{ open: mobileCategoriesOpen }"
                    >
                        <div>
                            <Link
                                prefetch
                                v-for="cat in dynamicCategories"
                                :key="cat.slug"
                                :href="`/category/${cat.slug}`"
                                class="drawer-cat"
                                @click="closeMenu"
                            >
                                {{
                                    locale === 'pl' && cat.name_pl
                                        ? cat.name_pl
                                        : cat.name
                                }}
                            </Link>
                        </div>
                    </div>
                </div>

                <div
                    class="drawer-footer"
                    :style="{ '--i': navLinks.length + 1 }"
                >
                    <Link
                        prefetch
                        v-if="page.props.auth?.user"
                        href="/dashboard"
                        class="drawer-secondary"
                        @click="closeMenu"
                    >
                        {{ t('nav.dashboard') }}
                    </Link>
                    <Link
                        prefetch
                        v-if="!page.props.auth?.user"
                        href="/register"
                        class="button button-dark drawer-cta"
                        @click="closeMenu"
                    >
                        {{
                            L(
                                'Enroll Now: Create Free Account',
                                'Zapisz się: darmowe konto',
                            )
                        }}
                    </Link>
                    <a href="tel:+447700900077" class="drawer-secondary"
                        >+44 7700 900077</a
                    >
                    <Link
                        prefetch
                        href="/booking"
                        class="button button-primary drawer-cta"
                        @click="closeMenu"
                    >
                        {{
                            L(
                                'Free 20-min trial lesson',
                                'Darmowa lekcja próbna (20 min)',
                            )
                        }}
                    </Link>
                    <a
                        href="https://wa.me/447700900077?text=Hi%20English%20Mama!"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="button drawer-wa"
                        @click="closeMenu"
                    >
                        WhatsApp
                    </a>
                </div>
            </div>
        </aside>
    </header>
</template>

<style scoped>
/* Floating glass header */
.site-header {
    position: sticky;
    top: 0;
    z-index: 60;
    padding: 12px 16px 0;
    transition:
        transform 0.45s var(--ease-out),
        padding 0.35s var(--ease-out);
}

.site-header.is-scrolled {
    padding-top: 8px;
}

.site-header.is-hidden {
    transform: translateY(calc(-100% - 12px));
}

.header-shell {
    position: relative;
    max-width: 1240px;
    margin: 0 auto;
    height: 68px;
    padding: 0 10px 0 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    background: rgba(255, 255, 255, 0.82);
    backdrop-filter: saturate(1.8) blur(16px);
    -webkit-backdrop-filter: saturate(1.8) blur(16px);
    border: 1px solid rgba(23, 21, 27, 0.07);
    border-radius: 20px;
    box-shadow:
        0 1px 2px rgba(23, 21, 27, 0.04),
        0 8px 24px -12px rgba(23, 21, 27, 0.12);
    transition:
        height 0.35s var(--ease-out),
        box-shadow 0.35s,
        background-color 0.35s,
        max-width 0.45s var(--ease-out);
}

.is-scrolled .header-shell {
    height: 60px;
    max-width: 1180px;
    background: rgba(255, 255, 255, 0.92);
    box-shadow:
        0 1px 2px rgba(23, 21, 27, 0.05),
        0 18px 40px -14px rgba(23, 21, 27, 0.22);
}

.scroll-progress {
    position: absolute;
    left: 18px;
    right: 18px;
    bottom: -1px;
    height: 2px;
    border-radius: 2px;
    background: linear-gradient(90deg, var(--pink), var(--yellow));
    transform-origin: left;
    transform: scaleX(0);
    opacity: 0;
    transition: opacity 0.3s;
}

.is-scrolled .scroll-progress {
    opacity: 1;
}

/* Brand */
.brand {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
}

.brand-mark {
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    border-radius: 12px;
    box-shadow: 0 6px 14px -4px rgba(224, 6, 122, 0.55);
    transition: transform 0.5s var(--ease-spring);
}

.brand:hover .brand-mark {
    transform: rotate(-8deg) scale(1.06);
}

.brand-text {
    display: flex;
    flex-direction: column;
    line-height: 1;
}

.brand-sub {
    font-size: 10px;
    font-weight: 800;
    color: var(--muted);
    letter-spacing: 2px;
    text-transform: uppercase;
}

.brand-main {
    font-size: 21px;
    font-weight: 900;
    color: var(--ink);
    letter-spacing: -0.6px;
}

.brand-dot {
    color: var(--pink);
}

/* Desktop nav + sliding pill */
.desktop-nav {
    position: relative;
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 4px;
    border-radius: 14px;
    background: rgba(23, 21, 27, 0.035);
}

.nav-pill {
    position: absolute;
    left: 0;
    top: 4px;
    bottom: 4px;
    border-radius: 10px;
    background: #fff;
    box-shadow:
        0 1px 2px rgba(23, 21, 27, 0.08),
        0 4px 12px -4px rgba(23, 21, 27, 0.14);
    opacity: 0;
    transition:
        transform 0.45s var(--ease-out),
        width 0.45s var(--ease-out),
        opacity 0.25s;
    pointer-events: none;
}

.nav-pill.visible {
    opacity: 1;
}

.nav-item {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 9px 13px;
    border: 0;
    background: none;
    border-radius: 10px;
    font: inherit;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--ink-2);
    white-space: nowrap;
    cursor: pointer;
    transition: color 0.25s;
}

.nav-item:hover,
.nav-item.is-active {
    color: var(--ink);
}

.nav-item.is-active::after {
    content: '';
    position: absolute;
    left: 50%;
    bottom: 3px;
    width: 4px;
    height: 4px;
    margin-left: -2px;
    border-radius: 50%;
    background: var(--pink);
}

.chev {
    font-size: 12px;
    transition: transform 0.3s var(--ease-out);
}

.chev.open {
    transform: rotate(180deg);
}

/* Mega menu */
.mega-wrap {
    position: relative;
}

.mega-panel {
    position: absolute;
    top: calc(100% + 14px);
    left: 50%;
    width: 640px;
    margin-left: -320px;
    display: grid;
    grid-template-columns: 1fr 220px;
    gap: 10px;
    padding: 10px;
    background: #fff;
    border: 1px solid var(--line);
    border-radius: 20px;
    box-shadow:
        0 30px 60px -20px rgba(23, 21, 27, 0.28),
        0 2px 6px rgba(23, 21, 27, 0.05);
    transform-origin: top center;
}

/* hover bridge so the panel doesn't close while moving into it */
.mega-panel::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    top: -16px;
    height: 16px;
}

.mega-list {
    display: grid;
    gap: 2px;
}

.mega-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 9px 10px;
    border-radius: 14px;
    transition: background-color 0.2s;
    animation: mega-item-in 0.4s var(--ease-out) both;
    animation-delay: calc(var(--i) * 40ms + 60ms);
}

@keyframes mega-item-in {
    from {
        opacity: 0;
        transform: translateY(6px);
    }
}

.mega-item .icon-chip {
    width: 40px;
    height: 40px;
    font-size: 18px;
    border-radius: 12px;
}

.mega-item:hover {
    background: var(--surface);
}

.mega-item:hover .icon-chip {
    background: linear-gradient(180deg, #2a2630, var(--ink));
    border-color: #000;
}

.mega-item:hover .icon-chip svg {
    color: var(--yellow);
}

.mega-copy {
    flex: 1;
    display: flex;
    flex-direction: column;
    line-height: 1.3;
}

.mega-copy strong {
    font-size: 13.5px;
    font-weight: 800;
    color: var(--ink);
}

.mega-copy small {
    font-size: 12px;
    color: var(--muted);
}

.mega-arrow {
    font-size: 14px;
    color: var(--pink);
    opacity: 0;
    transform: translateX(-6px);
    transition:
        opacity 0.25s,
        transform 0.3s var(--ease-out);
}

.mega-item:hover .mega-arrow {
    opacity: 1;
    transform: none;
}

.mega-promo {
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 20px 18px;
    border-radius: 14px;
    background: var(--ink);
    color: #fff;
}

.mega-promo::after {
    content: '';
    position: absolute;
    width: 220px;
    height: 220px;
    right: -90px;
    bottom: -110px;
    border-radius: 50%;
    background: radial-gradient(
        circle,
        rgba(224, 6, 122, 0.55),
        transparent 70%
    );
    transition: transform 0.6s var(--ease-out);
}

.mega-promo:hover::after {
    transform: scale(1.25);
}

.promo-badge {
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 9px;
    border-radius: 20px;
    background: var(--yellow);
    color: var(--ink);
    font-size: 11px;
    font-weight: 800;
}

.mega-promo strong {
    font-size: 16px;
    line-height: 1.25;
}

.mega-promo p {
    margin: 0;
    font-size: 12.5px;
    line-height: 1.5;
    color: rgba(255, 255, 255, 0.72);
}

.promo-cta {
    position: relative;
    z-index: 1;
    margin-top: auto;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    font-weight: 800;
    color: var(--yellow);
}

.mega-enter-active,
.mega-leave-active {
    transition:
        opacity 0.25s,
        transform 0.35s var(--ease-out);
}

.mega-enter-from,
.mega-leave-to {
    opacity: 0;
    transform: translateY(8px) scale(0.98);
}

/* Actions */
.header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
}

.lang-switch {
    position: relative;
    display: grid;
    grid-template-columns: 1fr 1fr;
    padding: 3px;
    border-radius: 11px;
    background: rgba(23, 21, 27, 0.05);
}

.lang-switch button {
    position: relative;
    z-index: 1;
    width: 34px;
    height: 28px;
    border: 0;
    background: none;
    font: inherit;
    font-size: 11.5px;
    font-weight: 800;
    color: var(--muted);
    cursor: pointer;
    transition: color 0.25s;
}

.lang-switch button.active {
    color: var(--ink);
}

.lang-thumb {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 34px;
    height: 28px;
    border-radius: 8px;
    background: #fff;
    box-shadow:
        0 1px 2px rgba(23, 21, 27, 0.1),
        0 3px 8px -3px rgba(23, 21, 27, 0.2);
    transition: transform 0.4s var(--ease-spring);
}

.lang-thumb.right {
    transform: translateX(34px);
}

.icon-btn {
    position: relative;
    width: 40px;
    height: 40px;
    display: grid;
    place-items: center;
    border-radius: 12px;
    border: 1px solid transparent;
    background: none;
    color: var(--ink-2);
    font-size: 17px;
    cursor: pointer;
    transition:
        background-color 0.2s,
        color 0.2s,
        border-color 0.2s,
        transform 0.3s var(--ease-spring);
}

.icon-btn:hover {
    background: #fff;
    border-color: var(--line);
    color: var(--pink);
    transform: translateY(-1px);
}

.cart-count-badge {
    position: absolute;
    top: -9px;
    right: -9px;
    min-width: 24px;
    height: 24px;
    display: grid;
    place-items: center;
    padding: 0 6px;
    border-radius: 999px;
    border: 2px solid #fff;
    background: var(--pink);
    color: #fff;
    font-size: 12px;
    font-weight: 900;
    rotate: 8deg;
    box-shadow: 0 6px 14px -4px rgba(224, 6, 122, 0.7);
}

.badge-enter-active {
    animation: badge-pop 0.5s var(--ease-spring);
}

@keyframes badge-pop {
    from {
        transform: scale(0);
    }
}

.cart-pill {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 44px;
    padding: 0 16px;
    border-radius: 14px;
    border: 1.5px solid var(--line);
    background: #fff;
    color: var(--ink);
    font-size: 13.5px;
    font-weight: 800;
    cursor: pointer;
    transition:
        border-color 0.2s,
        background-color 0.2s,
        transform 0.2s;
}

.cart-pill svg {
    font-size: 18px;
}

.cart-pill:hover,
.cart-pill.has-items {
    border-color: var(--pink);
    background: var(--pink-soft);
}

.cart-pill:hover {
    transform: translateY(-1px);
}

.book-btn {
    position: relative;
    overflow: hidden;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    height: 44px;
    padding: 0 20px;
    border-radius: 14px;
    background: var(--ink);
    color: #fff;
    font-size: 13.5px;
    font-weight: 800;
    white-space: nowrap;
    transition:
        box-shadow 0.3s,
        transform 0.3s var(--ease-out);
}

.book-btn::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(110deg, var(--pink), #ff3d9e);
    transform: translateX(-101%);
    transition: transform 0.5s var(--ease-out);
}

.book-btn > * {
    position: relative;
}

.book-btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 12px 26px -8px rgba(224, 6, 122, 0.55);
}

.book-btn:hover::before {
    transform: none;
}

.book-btn-icon {
    width: 32px;
    height: 32px;
    display: grid;
    place-items: center;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.14);
    font-size: 14px;
    overflow: hidden;
}

.book-btn:hover .book-btn-icon svg {
    animation: arrow-loop 0.5s var(--ease-out);
}

@keyframes arrow-loop {
    49% {
        transform: translateX(120%);
    }
    50% {
        transform: translateX(-120%);
    }
    100% {
        transform: none;
    }
}

/* Burger: two bars morph into an X */
.burger {
    display: none;
    position: relative;
    width: 42px;
    height: 42px;
    border-radius: 12px;
    border: 1px solid var(--line);
    background: #fff;
    cursor: pointer;
}

.burger span {
    position: absolute;
    left: 12px;
    right: 12px;
    height: 2px;
    border-radius: 2px;
    background: var(--ink);
    transition:
        transform 0.4s var(--ease-spring),
        top 0.3s,
        right 0.3s;
}

.burger span:first-child {
    top: 16px;
}
.burger span:last-child {
    top: 23px;
    right: 16px;
}

.burger.is-active span:first-child {
    top: 20px;
    transform: rotate(45deg);
}

.burger.is-active span:last-child {
    top: 20px;
    right: 12px;
    transform: rotate(-45deg);
}

/* Mobile drawer */
.drawer-backdrop {
    position: fixed;
    inset: 0;
    z-index: 998;
    background: rgba(15, 12, 19, 0.45);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
}

.drawer {
    position: fixed;
    top: 8px;
    right: 8px;
    bottom: 8px;
    z-index: 999;
    width: min(360px, calc(100vw - 16px));
    display: flex;
    flex-direction: column;
    background: #fff;
    border-radius: 22px;
    box-shadow: 0 30px 70px rgba(0, 0, 0, 0.25);
    transform: translateX(calc(100% + 16px));
    transition: transform 0.5s var(--ease-out);
    overflow-y: auto;
}

.drawer.is-open {
    transform: none;
}

.drawer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 16px 12px 20px;
}

.drawer-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 4px 16px 18px;
}

/* staggered entrance */
.drawer-link,
.drawer-cats,
.drawer-footer {
    opacity: 0;
    transform: translateX(24px);
    transition:
        opacity 0.4s,
        transform 0.5s var(--ease-out);
}

.drawer.is-open :is(.drawer-link, .drawer-cats, .drawer-footer) {
    opacity: 1;
    transform: none;
    transition-delay: calc(var(--i) * 45ms + 120ms);
}

.drawer-nav {
    display: grid;
    gap: 4px;
}

.drawer-link {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 10px 8px 8px;
    border-radius: 14px;
    font-size: 15px;
    font-weight: 800;
    color: var(--ink);
}

.drawer-link .icon-chip {
    width: 40px;
    height: 40px;
    font-size: 17px;
}

.drawer-link.is-active,
.drawer-link:active {
    background: var(--surface);
}

.drawer-link.is-active .icon-chip {
    background: linear-gradient(180deg, #2a2630, var(--ink));
    border-color: #000;
}

.drawer-link.is-active .icon-chip svg {
    color: var(--yellow);
}

.drawer-link-text {
    flex: 1;
}

.drawer-caret {
    font-size: 13px;
    color: #b9b0b6;
}

.drawer-cats {
    border: 1px solid var(--line);
    border-radius: 16px;
    overflow: hidden;
}

.drawer-cats-toggle {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 13px 14px;
    border: 0;
    background: var(--surface);
    font: inherit;
    font-size: 13.5px;
    font-weight: 800;
    color: var(--ink);
    cursor: pointer;
}

.drawer-cats-toggle > span {
    display: inline-flex;
    align-items: center;
    gap: 8px;
}

/* smooth height animation via grid rows */
.drawer-cats-list {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 0.4s var(--ease-out);
}

.drawer-cats-list.open {
    grid-template-rows: 1fr;
}

.drawer-cats-list > div {
    overflow: hidden;
}

.drawer-cat {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 11px 16px;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--ink-2);
    border-top: 1px solid var(--line);
}

.drawer-cat svg {
    color: var(--pink);
}

.drawer-footer {
    margin-top: auto;
    display: grid;
    gap: 8px;
}

.drawer-secondary {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--ink-2);
    border-radius: 12px;
}

.drawer-secondary:active {
    background: var(--surface);
}

.drawer-cta,
.drawer-wa {
    width: 100%;
    padding: 14px 18px;
}

.drawer-wa {
    background: var(--whatsapp);
    color: #fff;
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.35s;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

/* Responsive */
@media (max-width: 1200px) {
    .nav-item {
        padding: 9px 10px;
    }
}

@media (max-width: 1080px) {
    .desktop-nav,
    .desktop-only {
        display: none !important;
    }

    .burger {
        display: block;
    }

    .header-shell {
        height: 60px;
        padding: 0 8px 0 12px;
    }

    .site-header {
        padding: 8px 10px 0;
    }
}

@media (max-width: 1080px) {
    .lang-switch button,
    .lang-thumb {
        height: 34px;
    }
}

@media (max-width: 380px) {
    .brand-text {
        display: none;
    }
}

@media (max-width: 640px) {
    .cart-pill {
        padding: 0 13px;
    }

    .cart-pill-label {
        display: none;
    }
}
</style>
