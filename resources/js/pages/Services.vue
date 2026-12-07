<script setup>
import { ref, defineAsyncComponent } from 'vue';
import { Link } from '@inertiajs/vue3';
import { PhPlus } from '@phosphor-icons/vue';
import SiteHeader from '../components/SiteHeader.vue';
import SiteFooter from '../components/SiteFooter.vue';
import ServicesPackages from '../components/ServicesPackages.vue';
import InstagramStoriesBar from '../components/InstagramStoriesBar.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import SeoHead from '../components/SeoHead.vue';
import SectionTitle from '../components/SectionTitle.vue';
import PageHero from '../components/PageHero.vue';
import { useCart } from '../composables/useCart';
import { useTranslations } from '../composables/useTranslations';
import { plain, sizedImage, imgFallback } from '../lib/ui';
import '../../css/english-coach.css';

const CartDrawer = defineAsyncComponent(
    () => import('../components/CartDrawer.vue'),
);

defineProps({
    packages: Array,
    materials: Array,
    seo: Object,
    settings: Object,
    stories: Array,
});

const { locale } = useTranslations();
const L = (en, pl) => (locale.value === 'pl' ? pl : en);
const { addToCart } = useCart();
const addedId = ref(null);

const downloadOrBuyMaterial = (mat) => {
    if (Number(mat.price) === 0) {
        window.open(
            mat.file_url ||
                'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            '_blank',
            'noopener',
        );
        return;
    }
    addToCart({
        id: 'mat-' + mat.id,
        name: plain(
            locale.value === 'pl' && mat.title_pl ? mat.title_pl : mat.title,
        ),
        price: Number(mat.price),
        type: 'PDF',
        category: mat.category,
    });
    addedId.value = mat.id;
    setTimeout(() => (addedId.value = null), 1600);
};

const faqs = [
    {
        q_en: 'How do online lessons work?',
        q_pl: 'Jak wyglądają lekcje online?',
        a_en: 'We meet on Zoom or Google Meet. Lessons are 100% interactive — we talk, listen and polish your pronunciation in a friendly atmosphere. After each lesson you receive PDF notes.',
        a_pl: 'Spotykamy się przez Zoom lub Google Meet. Lekcje są w 100% interaktywne — rozmawiamy, słuchamy, korygujemy wymowę w przyjaznej atmosferze. Po każdej lekcji otrzymujesz notatki w PDF.',
    },
    {
        q_en: 'Can I reschedule a lesson?',
        q_pl: 'Co jeśli muszę przełożyć lekcję?',
        a_en: 'Of course. Just let me know on WhatsApp 24 hours before the lesson and we will find a new slot that suits you.',
        a_pl: 'Oczywiście! Wystarczy dać znać 24 godziny przed terminem na WhatsApp, a bez problemu znajdziemy nowy dogodny slot.',
    },
    {
        q_en: 'Which payment methods do you accept?',
        q_pl: 'Jakie metody płatności są dostępne?',
        a_en: 'Secure debit/credit card payments via Stripe and instant PayPal transactions.',
        a_pl: 'Obsługujemy bezpieczne płatności kartą debetową/kredytową przez Stripe oraz natychmiastowe transakcje PayPal.',
    },
];
const openFaq = ref(0);
</script>

<template>
    <SeoHead
        :seo="seo"
        default-title="Lesson Packages & Pricing | 1-to-1, Group & Business English"
    />

    <div class="english-coach-page">
        <SiteHeader />

        <main>
            <PageHero
                :crumb="L('Packages & Shop', 'Pakiety & Sklep')"
                :eyebrow="L('Lessons & pricing', 'Lekcje i cennik')"
                :title="L('Find the plan that', 'Wybierz plan, który')"
                :highlight="L('fits your goals', 'pasuje do Ciebie')"
                :description="
                    L(
                        'Private coaching, small speaking clubs and self-study worksheets — transparent prices, no long contracts.',
                        'Indywidualny coaching, kameralne kluby konwersacyjne i materiały do samodzielnej nauki — przejrzyste ceny, bez długich umów.',
                    )
                "
            >
                <a href="#shop" class="button button-primary">{{
                    L('See packages', 'Zobacz pakiety')
                }}</a>
                <Link href="/booking" class="button button-outline">{{
                    L('Book a free consultation', 'Umów darmową konsultację')
                }}</Link>
            </PageHero>

            <div v-reveal class="section-wrap stories-wrap">
                <InstagramStoriesBar
                    :stories="stories || []"
                    :title="
                        L(
                            'Student favourites & reels',
                            'Ulubione rolki uczniów',
                        )
                    "
                />
            </div>

            <ServicesPackages :packages="packages || []" :show-filters="true" />

            <!-- Digital worksheets -->
            <section
                v-if="materials && materials.length"
                class="section-wrap shop-section"
            >
                <SectionTitle
                    v-reveal
                    :eyebrow="
                        L(
                            'Self-paced resources',
                            'Materiały do samodzielnej nauki',
                        )
                    "
                    :title="
                        L(
                            'Digital worksheets & guides',
                            'Karty pracy i poradniki PDF',
                        )
                    "
                    :description="
                        L(
                            'Download instantly to study on your tablet or print at home.',
                            'Pobierz od razu i ucz się na tablecie lub wydrukuj w domu.',
                        )
                    "
                    centered
                />

                <div class="shop-grid">
                    <article
                        v-for="(mat, i) in materials"
                        :key="mat.id"
                        v-reveal="(i % 4) * 70"
                        v-spotlight
                        class="shop-card spotlight"
                    >
                        <Link
                            :href="`/material/${mat.slug}`"
                            class="shop-media"
                        >
                            <img
                                :src="
                                    sizedImage(
                                        mat.preview_image,
                                        480,
                                        'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=480&q=70',
                                    )
                                "
                                :alt="plain(mat.title)"
                                width="480"
                                height="280"
                                loading="lazy"
                                decoding="async"
                                @error="imgFallback"
                            />
                            <span class="shop-type">{{
                                mat.type || 'PDF'
                            }}</span>
                        </Link>
                        <div class="shop-body">
                            <div class="shop-meta">
                                <span>{{ mat.category }}</span>
                                <span class="shop-level">{{ mat.level }}</span>
                            </div>
                            <Link
                                :href="`/material/${mat.slug}`"
                                class="shop-title"
                            >
                                {{
                                    plain(
                                        locale === 'pl' && mat.title_pl
                                            ? mat.title_pl
                                            : mat.title,
                                    )
                                }}
                            </Link>
                            <p>
                                {{
                                    plain(
                                        locale === 'pl' && mat.description_pl
                                            ? mat.description_pl
                                            : mat.description,
                                    )
                                }}
                            </p>
                            <div class="shop-foot">
                                <strong class="shop-price">{{
                                    Number(mat.price) === 0
                                        ? L('Free', 'Gratis')
                                        : `£${Number(mat.price).toFixed(2)}`
                                }}</strong>
                                <div class="shop-actions">
                                    <Link
                                        :href="`/material/${mat.slug}`"
                                        class="button button-outline button-tiny"
                                        >{{ L('Preview', 'Podgląd') }}</Link
                                    >
                                    <button
                                        class="button button-primary button-tiny"
                                        :class="{
                                            'is-added': addedId === mat.id,
                                        }"
                                        type="button"
                                        @click="downloadOrBuyMaterial(mat)"
                                    >
                                        <template
                                            v-if="Number(mat.price) === 0"
                                            >{{
                                                L('Download', 'Pobierz')
                                            }}</template
                                        >
                                        <template
                                            v-else-if="addedId === mat.id"
                                            >{{
                                                L('Added', 'Dodano')
                                            }}</template
                                        >
                                        <template v-else>{{
                                            L('Add to cart', 'Do koszyka')
                                        }}</template>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </article>
                </div>
            </section>

            <!-- FAQ -->
            <section class="section-wrap faq-section">
                <SectionTitle
                    v-reveal
                    :eyebrow="
                        L('Frequently asked questions', 'Najczęstsze pytania')
                    "
                    :title="
                        L(
                            'Questions before you start?',
                            'Masz pytania przed startem?',
                        )
                    "
                    centered
                />
                <div class="faq-list">
                    <div
                        v-for="(f, i) in faqs"
                        :key="i"
                        v-reveal="i * 70"
                        class="faq-item"
                        :class="{ open: openFaq === i }"
                    >
                        <button
                            type="button"
                            class="faq-q"
                            :aria-expanded="openFaq === i"
                            @click="openFaq = openFaq === i ? -1 : i"
                        >
                            <span>{{ L(f.q_en, f.q_pl) }}</span>
                            <span class="faq-toggle" aria-hidden="true"
                                ><PhPlus weight="bold"
                            /></span>
                        </button>
                        <div class="faq-a">
                            <div>
                                <p>{{ L(f.a_en, f.a_pl) }}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </main>

        <CartDrawer />
        <WhatsAppBubble />
        <SiteFooter />
    </div>
</template>

<style scoped>
.stories-wrap {
    margin-top: 8px;
}

.shop-section {
    padding: 24px 0 88px;
}

.shop-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 18px;
}

.shop-card {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #fff;
    border: 1px solid var(--line);
    border-radius: 20px;
    box-shadow: var(--shadow-xs);
    transition:
        transform 0.45s var(--ease-out),
        box-shadow 0.45s var(--ease-out),
        border-color 0.3s;
}

.shop-card:hover {
    transform: translateY(-6px);
    box-shadow: var(--shadow-lg);
    border-color: transparent;
}

.shop-media {
    position: relative;
    display: block;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    background: var(--surface);
}

.shop-media img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.7s var(--ease-out);
}

.shop-card:hover .shop-media img {
    transform: scale(1.06);
}

.shop-type {
    position: absolute;
    top: 12px;
    left: 12px;
    padding: 4px 10px;
    border-radius: 8px;
    background: rgba(23, 21, 27, 0.78);
    backdrop-filter: blur(6px);
    color: #fff;
    font-size: 10.5px;
    font-weight: 800;
    letter-spacing: 0.8px;
}

.shop-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 16px 18px 18px;
}

.shop-meta {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    color: var(--muted);
}

.shop-level {
    color: var(--pink);
}

.shop-title {
    margin: 8px 0 6px;
    font-size: 15px;
    font-weight: 800;
    line-height: 1.35;
    color: var(--ink);
    transition: color 0.2s;
}

.shop-title:hover {
    color: var(--pink);
}

.shop-body p {
    flex: 1;
    margin: 0 0 14px;
    font-size: 13px;
    line-height: 1.55;
    color: var(--muted);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.shop-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding-top: 14px;
    border-top: 1px solid var(--line);
}

.shop-price {
    font-size: 18px;
    font-weight: 900;
    letter-spacing: -0.3px;
}

.shop-actions {
    display: flex;
    gap: 6px;
}

.is-added {
    background: var(--success) !important;
}

/* FAQ accordion */
.faq-section {
    padding: 24px 0 96px;
}

.faq-list {
    max-width: 820px;
    margin: 0 auto;
    display: grid;
    gap: 12px;
}

.faq-item {
    background: #fff;
    border: 1px solid var(--line);
    border-radius: 18px;
    transition:
        box-shadow 0.35s,
        border-color 0.3s;
}

.faq-item.open {
    border-color: transparent;
    box-shadow: var(--shadow);
}

.faq-q {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 20px 22px;
    border: 0;
    background: none;
    font: inherit;
    font-size: 16px;
    font-weight: 800;
    color: var(--ink);
    text-align: left;
    cursor: pointer;
}

.faq-toggle {
    width: 34px;
    height: 34px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--surface);
    border: 1px solid var(--line);
    font-size: 13px;
    transition:
        transform 0.45s var(--ease-spring),
        background-color 0.25s,
        color 0.25s;
}

.faq-item.open .faq-toggle {
    transform: rotate(135deg);
    background: var(--ink);
    border-color: var(--ink);
    color: #fff;
}

.faq-a {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 0.45s var(--ease-out);
}

.faq-item.open .faq-a {
    grid-template-rows: 1fr;
}

.faq-a > div {
    overflow: hidden;
}

.faq-a p {
    margin: 0;
    padding: 0 22px 22px;
    font-size: 14.5px;
    line-height: 1.7;
    color: var(--muted);
}

@media (max-width: 1050px) {
    .shop-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media (max-width: 580px) {
    .shop-grid {
        grid-template-columns: 1fr;
    }
}
</style>
