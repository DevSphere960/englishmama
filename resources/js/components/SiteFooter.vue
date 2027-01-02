<script setup>
import { computed } from 'vue';
import { Link, usePage } from '@inertiajs/vue3';
import { PhEnvelopeSimple as Mail } from '@phosphor-icons/vue';
import { useTranslations } from '../composables/useTranslations';
import { categoryIcon, categoryLinks } from '../lib/ui';
import BrandIcon from './BrandIcon.vue';

const { t, locale, toggleLocale } = useTranslations();
const page = usePage();

const dynamicCategories = computed(() => {
    const list = page.props.navCategories;
    return Array.isArray(list) && list.length ? list : categoryLinks;
});
const siteSettings = computed(() => page.props.siteSettings || {});
const brandSub = computed(() => siteSettings.value.brand_sub || 'English');
const brandMain = computed(() => siteSettings.value.brand_main || 'Mama');
const siteLogo = computed(() => siteSettings.value.site_logo || '');
const contactEmail = computed(
    () => siteSettings.value.contact_email || 'support@englishmama.network',
);
const contactPhone = computed(
    () => siteSettings.value.phone || '+44 7700 900077',
);
const whatsappNum = computed(() =>
    String(siteSettings.value.whatsapp_number || '447700900077').replace(
        /\D/g,
        '',
    ),
);
const instagramUrl = computed(
    () => siteSettings.value.instagram_url || 'https://instagram.com',
);
const tiktokUrl = computed(
    () => siteSettings.value.tiktok_url || 'https://tiktok.com',
);

const navLinks = [
    { labelKey: 'nav.home', href: '/' },
    { labelKey: 'nav.about', href: '/about' },
    { labelKey: 'nav.shop', href: '/shop' },
    { labelKey: 'nav.booking', href: '/booking' },
    { labelKey: 'nav.contact', href: '/contact' },
];

// "#home" only existed on the home page: scroll to top on every page instead
const backToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
const year = new Date().getFullYear();
</script>

<template>
    <footer id="contact" class="site-footer">
        <div class="footer-main section-wrap">
            <div class="footer-brand">
                <Link
                    prefetch
                    class="brand brand-light"
                    href="/"
                    :aria-label="`${brandSub} ${brandMain} Home`"
                >
                    <img
                        v-if="siteLogo"
                        :src="siteLogo"
                        :alt="`${brandSub} ${brandMain}`"
                        style="
                            height: 44px;
                            width: auto;
                            object-fit: contain;
                            margin-bottom: 6px;
                            border-radius: 10px;
                        "
                    />
                    <template v-else>
                        <span class="brand-sub-light">{{ brandSub }}</span>
                        <strong class="brand-main-light"
                            >{{ brandMain
                            }}<span class="brand-dot">.</span></strong
                        >
                    </template>
                </Link>
                <p class="footer-tagline">
                    {{ siteSettings.tagline || t('footer.tagline') }}
                </p>
                <p class="footer-desc">
                    {{
                        locale === 'pl'
                            ? 'Londyn, Wielka Brytania · Coaching online dla Polaków w Polsce, UK i całej Europie.'
                            : 'London, United Kingdom · Coaching Polish speakers & expats online across Poland, the UK and Europe.'
                    }}
                </p>

                <div class="footer-social-strip">
                    <a
                        :href="instagramUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="social-badge"
                        aria-label="Instagram"
                    >
                        <BrandIcon name="instagram" />
                    </a>
                    <a
                        :href="tiktokUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="social-badge"
                        aria-label="TikTok"
                    >
                        <BrandIcon name="tiktok" />
                    </a>
                    <a
                        :href="`https://wa.me/${whatsappNum}?text=Hi%20English%20Mama!`"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="social-badge"
                        aria-label="WhatsApp"
                    >
                        <BrandIcon name="whatsapp" />
                    </a>
                    <a
                        :href="`mailto:${contactEmail}`"
                        class="social-badge"
                        aria-label="Email"
                    >
                        <Mail />
                    </a>
                </div>
            </div>

            <nav class="footer-col footer-links-col" aria-label="Footer">
                <h3>{{ locale === 'pl' ? 'Strony' : 'Explore' }}</h3>
                <div class="footer-links-list">
                    <Link
                        prefetch
                        v-for="link in navLinks"
                        :key="link.href"
                        :href="link.href"
                        class="footer-link"
                    >
                        {{ t(link.labelKey) }}
                    </Link>
                    <Link prefetch href="/dashboard" class="footer-link">
                        {{
                            locale === 'pl'
                                ? 'Panel trenera'
                                : 'Coach dashboard'
                        }}
                    </Link>
                </div>
            </nav>

            <div class="footer-col footer-cats-col">
                <h3>{{ locale === 'pl' ? 'Kategorie' : 'Categories' }}</h3>
                <div class="footer-links-list">
                    <Link
                        prefetch
                        v-for="cat in dynamicCategories"
                        :key="cat.slug"
                        :href="`/category/${cat.slug}`"
                        class="footer-link"
                    >
                        {{
                            locale === 'pl' && cat.name_pl
                                ? cat.name_pl
                                : cat.name
                        }}
                    </Link>
                </div>
            </div>

            <div class="footer-col footer-contact-col">
                <h3>{{ locale === 'pl' ? 'Kontakt' : 'Get in touch' }}</h3>
                <div class="footer-contact-list">
                    <a :href="`mailto:${contactEmail}`" class="contact-link">
                        {{ contactEmail }}
                    </a>
                    <a
                        :href="`tel:${contactPhone.replace(/\s+/g, '')}`"
                        class="contact-link"
                    >
                        {{ contactPhone }}
                    </a>
                    <a
                        :href="`https://wa.me/${whatsappNum}?text=Hi%20English%20Mama!`"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="whatsapp-pill"
                    >
                        {{ t('footer.whatsapp_cta') }}
                    </a>
                    <Link prefetch href="/booking" class="trial-pill">
                        {{
                            locale === 'pl'
                                ? 'Darmowa lekcja 20 min'
                                : 'Book free 20-min trial'
                        }}
                    </Link>
                </div>
            </div>
        </div>

        <div class="footer-bottom section-wrap">
            <div class="footer-bottom-inner">
                <span class="copyright-text">
                    © {{ year }} English Mama Coaching. {{ t('footer.rights') }}
                    <span class="credit">
                        {{ t('footer.credit') }}
                        <a
                            href="https://facilesol.co.uk"
                            target="_blank"
                            rel="noopener"
                            >Facilesol Group Ltd</a
                        >
                    </span>
                </span>
                <div class="footer-bottom-actions">
                    <button
                        class="footer-lang-btn"
                        type="button"
                        @click="toggleLocale"
                    >
                        {{
                            locale === 'en'
                                ? 'English · Przełącz na polski'
                                : 'Polski · Switch to English'
                        }}
                    </button>
                    <button
                        type="button"
                        class="back-top-link"
                        @click="backToTop"
                    >
                        {{ locale === 'pl' ? 'Do góry' : 'Back to top' }}
                    </button>
                </div>
            </div>
        </div>
    </footer>
</template>

<style scoped>
.site-footer {
    background: var(--ink);
    color: #f1ecf2;
    padding: 55px 0 24px;
    position: relative;
    overflow: hidden;
}

.site-footer:before {
    content: '';
    position: absolute;
    top: -25px;
    left: 0;
    right: 0;
    height: 50px;
    background: linear-gradient(175deg, transparent 48%, var(--ink) 50%);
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
    font-weight: 900;
    color: var(--pink);
    margin-left: 10px;
}

.brand-dot {
    color: var(--yellow);
}

.footer-tagline {
    font-family: 'Patrick Hand', cursive;
    color: var(--yellow);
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
    background: var(--pink);
    border-color: var(--pink);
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
    color: var(--pink);
}

.contact-link {
    font-size: 12px;
    color: #c9c4cc;
    text-decoration: none;
    transition: color 0.2s;
}

.contact-link:hover {
    color: var(--yellow);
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
    background: rgba(224, 6, 122, 0.14);
    border: 1px solid rgba(224, 6, 122, 0.35);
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
    background: var(--pink);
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
    font-size: 12px;
    line-height: 1.6;
}

.credit {
    margin-left: 6px;
    padding-left: 10px;
    border-left: 1px solid #3a3440;
}

.credit a {
    color: #fff;
    font-weight: 800;
    background: linear-gradient(var(--pink), var(--pink)) 0 100% / 0 1.5px
        no-repeat;
    transition:
        background-size 0.35s var(--ease-out),
        color 0.2s;
}

.credit a:hover {
    color: var(--yellow);
    background-size: 100% 1.5px;
}

@media (max-width: 640px) {
    .credit {
        display: block;
        margin: 4px 0 0;
        padding: 0;
        border: 0;
    }
}

.footer-bottom-actions {
    display: flex;
    align-items: center;
    gap: 18px;
}

.footer-lang-btn {
    background: none;
    border: 0;
    color: var(--yellow);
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
    color: var(--yellow);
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

/* icon alignment & effects (redesign) */
.social-badge {
    width: 38px;
    height: 38px;
    padding: 0 !important;
    display: inline-grid !important;
    place-items: center;
    font-size: 16px !important;
    border-radius: 12px !important;
    transition:
        transform 0.3s var(--ease-spring),
        background-color 0.2s,
        border-color 0.2s;
}

.social-badge:hover {
    transform: translateY(-3px);
}

.footer-link,
.contact-link,
.whatsapp-pill,
.trial-pill,
.footer-lang-btn,
.back-top-link {
    display: inline-flex !important;
    align-items: center;
    gap: 8px;
}

.footer-link {
    transition:
        color 0.2s,
        transform 0.25s var(--ease-out);
}

.footer-link:hover {
    transform: translateX(3px);
}

.footer-link svg,
.contact-link svg {
    opacity: 0.7;
}

.whatsapp-pill {
    color: #6ee7a0 !important;
}

.whatsapp-pill:hover {
    background: var(--whatsapp) !important;
    color: #fff !important;
}

.back-top-link {
    background: none;
    border: 0;
    padding: 0;
    cursor: pointer;
    font-family: inherit;
    font-weight: 800;
}

.back-top-link svg {
    transition: transform 0.25s var(--ease-out);
}

.back-top-link:hover svg {
    transform: translateY(-3px);
}
</style>
