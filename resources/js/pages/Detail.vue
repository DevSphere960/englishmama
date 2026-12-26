<script setup>
import { ref, defineAsyncComponent } from 'vue';
import { PhChatsCircle, PhFilePdf, PhLockSimple } from '@phosphor-icons/vue';
import { Link, usePage } from '@inertiajs/vue3';

const hasCategoryPage = (slug) =>
    (usePage().props.navCategories || []).some((c) => c.slug === slug);
import SiteHeader from '../components/SiteHeader.vue';
import SiteFooter from '../components/SiteFooter.vue';
import InstagramStoriesBar from '../components/InstagramStoriesBar.vue';
import TestimonialsComments from '../components/TestimonialsComments.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import SeoHead from '../components/SeoHead.vue';
import MediaPlayer from '../components/MediaPlayer.vue';
import { useTranslations } from '../composables/useTranslations';
import { useCart } from '../composables/useCart';
import '../../css/english-coach.css';

const CartDrawer = defineAsyncComponent(
    () => import('../components/CartDrawer.vue'),
);

const props = defineProps({
    item: Object,
    itemType: {
        type: String,
        default: 'package',
    },
    stories: Array,
    comments: Array,
    seo: Object,
    related: Array,
    settings: Object,
});

const { t, locale } = useTranslations();
const { addToCart, openCart } = useCart();
const addedToCart = ref(false);

// Mode switcher for materials:'document'(worksheet cover) or'video'(short trial clip)
const mediaViewMode = ref(props.itemType === 'material' ? 'document' : 'video');

const handleAddToCart = () => {
    addToCart({
        id: (props.itemType === 'material' ? 'mat-' : '') + props.item.id,
        slug: props.item.slug,
        name:
            locale.value === 'pl' && props.item.name_pl
                ? props.item.name_pl
                : props.item.name || props.item.title,
        price: Number(props.item.price),
        currency: props.item.currency || 'GBP',
        unit: props.item.unit,
        category: props.item.category,
        icon: props.item.icon || (props.itemType === 'material' ? '' : ''),
        image: props.item.image_url,
    });
    addedToCart.value = true;
    setTimeout(() => {
        addedToCart.value = false;
    }, 2000);
};

const handleInstantBuy = () => {
    handleAddToCart();
    openCart();
};

const handleFreeDownload = () => {
    if (typeof window !== 'undefined') {
        window.open(
            props.item.file_url ||
                'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            '_blank',
        );
    }
};
</script>

<template>
    <SeoHead
        :seo="seo"
        :default-title="`${locale === 'pl' && item.name_pl ? item.name_pl : item.name || item.title} | English Mama`"
    />

    <div class="english-coach-page">
        <SiteHeader />

        <main class="detail-main">
            <!-- Top Instagram Stories Carousel (On every detail page) -->
            <section class="section-wrap mb-4">
                <InstagramStoriesBar
                    :stories="stories || []"
                    :current-category="item.category"
                    :title="
                        locale === 'pl'
                            ? 'Powiązane relacje i porady'
                            : 'Related stories & tips'
                    "
                />
            </section>

            <!-- Breadcrumbs navigation -->
            <nav
                class="section-wrap detail-crumbs mb-4 flex items-center gap-2 text-xs text-gray-500"
            >
                <Link href="/" class="text-gray-700 hover:underline">Home</Link>
                <span>/</span>
                <Link
                    v-if="itemType === 'material'"
                    href="/services"
                    class="text-gray-700 hover:underline"
                    >Worksheets & Guides</Link
                >
                <Link
                    v-else
                    href="/services"
                    class="text-gray-700 hover:underline"
                    >Coaching Packages</Link
                >
                <span>/</span>
                <Link
                    v-if="hasCategoryPage(item.category)"
                    :href="`/category/${item.category}`"
                    class="font-bold text-brand uppercase hover:underline"
                    >{{ item.category }}</Link
                >
                <span v-else class="font-bold text-brand uppercase">{{
                    item.category
                }}</span>
                <span>/</span>
                <span class="max-w-xs truncate font-bold text-ink">{{
                    locale === 'pl' && item.name_pl
                        ? item.name_pl
                        : item.name || item.title
                }}</span>
            </nav>

            <!-- Main Item Detail Layout -->
            <section class="section-wrap detail-hero-grid">
                <!-- Left Column: Media Presentation -->
                <div class="detail-media-wrap">
                    <!-- Toggle switcher if item is material and has both PDF and video teaser -->
                    <div
                        v-if="
                            itemType === 'material' &&
                            (item.trial_video_url || item.video_url)
                        "
                        class="media-toggle-tabs mb-3"
                    >
                        <button
                            type="button"
                            class="media-tab-btn"
                            :class="{ active: mediaViewMode === 'document' }"
                            @click="mediaViewMode = 'document'"
                        >
                            Worksheet Cover & Info
                        </button>
                        <button
                            type="button"
                            class="media-tab-btn"
                            :class="{ active: mediaViewMode === 'video' }"
                            @click="mediaViewMode = 'video'"
                        >
                            ▶ Watch 30s Video Teaser
                        </button>
                    </div>

                    <!-- Document Cover Mockup (For PDF Materials) -->
                    <div
                        v-if="
                            itemType === 'material' &&
                            mediaViewMode === 'document'
                        "
                        class="doc-cover-mockup"
                    >
                        <div class="doc-cover-inner">
                            <img
                                :src="
                                    item.image_url ||
                                    'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80'
                                "
                                :alt="item.name || item.title"
                                class="doc-cover-img"
                            />
                            <div class="doc-badge-ribbon">
                                PRINTABLE 15-PAGE PDF + MP3 AUDIO
                            </div>
                            <div class="doc-cover-overlay">
                                <span class="doc-level-pill">{{
                                    item.level
                                }}</span>
                                <span class="doc-pages-pill"
                                    >15 Pages · A4 Printable</span
                                >
                            </div>
                        </div>
                        <div
                            class="doc-cover-footer flex items-center justify-between border-t border-gray-100 bg-gray-50 p-3 text-xs"
                        >
                            <span class="font-bold text-gray-700"
                                >British English Mama Worksheet</span
                            >
                            <a
                                href="#freemium-section"
                                class="font-bold text-brand underline"
                                >Read Free Sample Excerpt
                            </a>
                        </div>
                    </div>

                    <!-- Video Player (When in video mode or for live packages) -->
                    <div
                        v-else-if="item.trial_video_url || item.video_url"
                        class="video-container"
                    >
                        <MediaPlayer
                            :src="item.trial_video_url || item.video_url"
                            :autoplay="false"
                            controls
                            class-name="detail-video-player"
                        />
                        <div class="video-overlay-badge">
                            <span>Free video preview</span>
                        </div>
                        <div class="video-bottom-caption">
                            Sample audio & pronunciation lesson with Mama Asia
                        </div>
                    </div>

                    <!-- Fallback Image -->
                    <img
                        v-else
                        :src="
                            item.image_url ||
                            'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80'
                        "
                        :alt="item.name || item.title"
                        class="detail-image"
                    />

                    <!-- Quick WhatsApp Ask -->
                    <div class="ask-mama-box mt-4">
                        <span class="icon-chip"><PhChatsCircle /></span>
                        <div class="flex-1">
                            <strong class="text-sm"
                                >Have questions before booking or
                                downloading?</strong
                            >
                            <p class="text-xs text-gray-600">
                                Chat with Mama Asia directly on WhatsApp in
                                Polish or English.
                            </p>
                        </div>
                        <a
                            href="https://wa.me/447700900077"
                            target="_blank"
                            class="button button-outline button-tiny text-xs whitespace-nowrap"
                        >
                            Ask on WA
                        </a>
                    </div>

                    <div
                        class="mt-3 flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs text-gray-600"
                    >
                        <span class="font-bold text-brand"
                            >After purchase:</span
                        >
                        <span
                            >Your receipt is saved in your account dashboard.
                            Questions? Message Mama Asia on WhatsApp.</span
                        >
                    </div>
                </div>

                <!-- Right Column: Information, Pricing, & Add to Cart -->
                <div class="detail-info-wrap">
                    <div class="mb-2 flex flex-wrap items-center gap-2">
                        <span class="detail-cat-pill">{{
                            item.category
                                ? item.category.toUpperCase()
                                : 'WORKSHEET'
                        }}</span>
                        <span class="detail-level-pill">{{ item.level }}</span>
                        <span
                            v-if="itemType === 'material'"
                            class="detail-format-pill"
                            >PDF + AUDIO</span
                        >
                        <span v-if="item.featured" class="detail-fav-pill"
                            >POPULAR</span
                        >
                    </div>

                    <h1 class="text-3xl font-black text-ink md:text-4xl">
                        {{
                            locale === 'pl' && item.name_pl
                                ? item.name_pl
                                : item.name || item.title
                        }}
                    </h1>

                    <div class="detail-price-box">
                        <span class="currency-symbol">£</span>
                        <span class="price-val">{{
                            Number(item.price).toFixed(2)
                        }}</span>
                        <span class="price-unit"
                            >GBP {{ item.unit || 'Download' }}</span
                        >
                        <span
                            v-if="Number(item.price) === 0"
                            class="free-tag-badge"
                            >100% FREE DIGITAL DOWNLOAD
                        </span>
                    </div>

                    <p class="detail-lead">
                        {{
                            locale === 'pl' && item.description_pl
                                ? item.description_pl
                                : item.description
                        }}
                    </p>

                    <!-- What's Included / Outcomes -->
                    <div class="detail-features-box">
                        <h4>
                            {{
                                itemType === 'material'
                                    ? "What's Included in this PDF Pack / Zawartość:"
                                    : 'What You Will Gain / Co Otrzymujesz:'
                            }}
                        </h4>
                        <ul>
                            <li
                                v-for="(feat, idx) in locale === 'pl' &&
                                item.features_pl
                                    ? item.features_pl
                                    : item.features"
                                :key="idx"
                            >
                                <span
                                    class="feature-check"
                                    aria-hidden="true"
                                ></span
                                >{{ feat }}
                            </li>
                        </ul>
                    </div>

                    <!-- Action Buttons -->
                    <div class="detail-actions-row">
                        <!-- If Free PDF -->
                        <button
                            v-if="Number(item.price) === 0"
                            class="button button-primary button-large add-cart-main-btn"
                            type="button"
                            @click="handleFreeDownload"
                        >
                            Download Free PDF
                        </button>

                        <!-- If Paid Item -->
                        <template v-else>
                            <button
                                class="button button-primary button-large add-cart-main-btn"
                                type="button"
                                @click="handleAddToCart"
                            >
                                {{
                                    addedToCart
                                        ? 'Added to Cart!'
                                        : 'Add to Cart'
                                }}
                            </button>
                            <button
                                class="button button-dark button-large"
                                type="button"
                                @click="handleInstantBuy"
                            >
                                Buy now
                            </button>
                        </template>

                        <!-- If Package, allow booking consultation -->
                        <Link
                            v-if="itemType === 'package'"
                            href="/booking"
                            class="button button-outline button-large"
                        >
                            Book Free Trial Session
                        </Link>
                    </div>

                    <div
                        class="mt-4 flex flex-wrap items-center gap-3 text-xs text-gray-500"
                    >
                        <span>Secure PayPal & Stripe checkout</span>
                        <span>·</span>
                        <span>Receipt saved in your dashboard</span>
                        <template v-if="itemType === 'material'">
                            <span>·</span>
                            <span>Tablet, iPad & printer friendly</span>
                        </template>
                    </div>
                </div>
            </section>

            <!-- FREEMIUM PDF LOGIC SECTION -->
            <section
                id="freemium-section"
                v-if="itemType === 'material'"
                class="section-wrap py-10"
            >
                <div class="freemium-container">
                    <div class="freemium-header mb-6">
                        <div class="flex items-center gap-2">
                            <span class="icon-chip"><PhFilePdf /></span>
                            <span
                                class="text-xs font-black tracking-wider text-brand uppercase"
                                >Freemium Worksheet Preview</span
                            >
                        </div>
                        <h2
                            class="mt-1 text-2xl font-black text-ink md:text-3xl"
                        >
                            Sample Lesson Excerpt & Full Material Preview
                        </h2>
                        <p class="mt-1 text-sm text-gray-600">
                            Read the free sample worksheet below. Unlock the
                            full 15-page workbook, audio recordings, and
                            solution keys.
                        </p>
                    </div>

                    <!-- Box 1: Free Sample Excerpt -->
                    <div class="free-sample-card mb-8">
                        <div class="sample-badge-bar">
                            <div class="flex items-center gap-2">
                                <span class="sample-badge-tag"
                                    >Strona 1 - Próbka Gratis (Free
                                    Excerpt)</span
                                >
                                <span
                                    class="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-800"
                                    >100% Free</span
                                >
                            </div>
                            <span class="text-xs font-bold text-green-700"
                                >Level: {{ item.level }}</span
                            >
                        </div>
                        <div class="sample-content-body">
                            <div class="sample-paper-sheet">
                                <div class="paper-header">
                                    <div>
                                        <span
                                            class="text-xs font-bold text-brand uppercase"
                                            >English Mama UK · Practical English
                                            Worksheets</span
                                        >
                                        <h3
                                            class="mt-0.5 text-base font-black text-ink"
                                        >
                                            {{
                                                locale === 'pl' && item.name_pl
                                                    ? item.name_pl
                                                    : item.name || item.title
                                            }}
                                        </h3>
                                    </div>
                                    <span
                                        class="page-count font-mono text-xs font-bold text-gray-400"
                                        >Page 1 / 15</span
                                    >
                                </div>
                                <hr class="my-3 border-gray-200" />
                                <pre class="sample-text-pre">{{
                                    item.free_preview_text ||
                                    "FREE SAMPLE EXCERPT:\n1.'As far as I'm concerned...'(Jeśli o mnie chodzi...)\n2.'To be completely honest with you...'(Szczerze mówiąc...)\n3.'That makes total sense!'(To ma absolutny sens!)\n\n[Exercise 1]: Complete the conversation with Mama Asia below using British natural conversational connectors."
                                }}</pre>
                            </div>
                        </div>
                    </div>

                    <!-- Box 2: Blurred Locked Content with Frosted Glassmorphism Overlay -->
                    <div class="locked-preview-wrapper">
                        <!-- Simulated blurred realistic document layout behind -->
                        <div class="blurred-dummy-document" aria-hidden="true">
                            <div class="dummy-doc-header">
                                <div
                                    class="dummy-line mb-2 h-5 w-1/3 bg-gray-400"
                                ></div>
                                <div
                                    class="dummy-line h-3 w-2/3 bg-gray-300"
                                ></div>
                            </div>
                            <div class="dummy-doc-grid">
                                <div class="dummy-box">
                                    <div
                                        class="dummy-line mb-1 h-3 w-full bg-gray-300"
                                    ></div>
                                    <div
                                        class="dummy-line mb-1 h-3 w-5/6 bg-gray-300"
                                    ></div>
                                    <div
                                        class="dummy-line h-3 w-3/4 bg-gray-300"
                                    ></div>
                                </div>
                                <div class="dummy-box">
                                    <div
                                        class="dummy-line mb-1 h-3 w-full bg-gray-300"
                                    ></div>
                                    <div
                                        class="dummy-line mb-1 h-3 w-4/5 bg-gray-300"
                                    ></div>
                                    <div
                                        class="dummy-line h-3 w-2/3 bg-gray-300"
                                    ></div>
                                </div>
                            </div>
                            <div class="dummy-doc-table mt-4">
                                <div
                                    class="dummy-row mb-2 h-6 rounded bg-brand-soft"
                                ></div>
                                <div
                                    class="dummy-row mb-1 h-4 rounded bg-gray-200"
                                ></div>
                                <div
                                    class="dummy-row mb-1 h-4 rounded bg-gray-200"
                                ></div>
                                <div
                                    class="dummy-row mb-1 h-4 rounded bg-gray-200"
                                ></div>
                                <div
                                    class="dummy-row h-4 rounded bg-gray-200"
                                ></div>
                            </div>
                            <div class="dummy-doc-footer mt-4">
                                <div
                                    class="dummy-line h-3 w-1/2 bg-gray-300"
                                ></div>
                            </div>
                        </div>

                        <!-- Frosted Glassmorphism Overlay -->
                        <div class="locked-overlay-card">
                            <div class="locked-lock-icon"><PhLockSimple /></div>
                            <h3
                                class="mt-2 text-xl font-black text-ink md:text-2xl"
                            >
                                Full 15-Page PDF Guide & Audio Pack Locked
                            </h3>
                            <p
                                class="mt-1 text-xs font-bold tracking-wider text-gray-500 uppercase"
                            >
                                Strony 2–15 Zablokowane · Treść Płatna
                            </p>
                            <p class="locked-summary-text mt-3">
                                {{
                                    item.locked_content_summary ||
                                    'Unlock all 45 natural connectors, 8 interactive roleplay dialogues, complete answer keys, and audio MP3 pronunciation files recorded by native British speakers.'
                                }}
                            </p>

                            <div class="locked-features-pills mt-4">
                                <span class="locked-pill"
                                    >Instant PDF Download</span
                                >
                                <span class="locked-pill"
                                    >Audio Recordings MP3</span
                                >
                                <span class="locked-pill"
                                    >Receipt in your dashboard</span
                                >
                                <span class="locked-pill">Printable PDF</span>
                            </div>

                            <div class="locked-cta-row mt-6">
                                <button
                                    type="button"
                                    class="button button-primary button-large"
                                    @click="handleInstantBuy"
                                >
                                    Unlock for £{{
                                        Number(item.price || 4.99).toFixed(2)
                                    }}
                                    (PayPal / Card)
                                </button>
                                <button
                                    type="button"
                                    class="button button-outline button-large"
                                    @click="handleAddToCart"
                                >
                                    Add to Cart
                                </button>
                            </div>

                            <p class="mt-3 text-[11px] text-gray-500">
                                Secure, encrypted checkout with PayPal and
                                Stripe. Receipts are available in your
                                dashboard.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Interactive Comment & Review Section on Detail Page -->
            <TestimonialsComments
                class="my-12"
                :initial-comments="comments || []"
                :commentable-type="itemType"
                :commentable-id="item.id"
            />

            <!-- Related Offerings -->
            <section
                v-if="related && related.length > 0"
                class="section-wrap py-8"
            >
                <h2 class="mb-6 text-2xl font-black text-ink">
                    Other Lessons & Worksheets You Might Like
                </h2>
                <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
                    <div
                        v-for="rel in related"
                        :key="rel.id"
                        class="related-card"
                    >
                        <div class="mb-2 flex items-center justify-between">
                            <span class="text-xs font-bold text-brand">{{
                                rel.category
                            }}</span>
                            <strong class="text-ink"
                                >£{{ Number(rel.price).toFixed(2) }}</strong
                            >
                        </div>
                        <h3 class="mb-1 text-sm font-black">
                            {{
                                locale === 'pl' && rel.name_pl
                                    ? rel.name_pl
                                    : rel.name || rel.title
                            }}
                        </h3>
                        <p
                            class="mb-3 line-clamp-2 flex-1 text-xs text-gray-600"
                        >
                            {{
                                locale === 'pl' && rel.description_pl
                                    ? rel.description_pl
                                    : rel.description
                            }}
                        </p>
                        <Link
                            :href="
                                itemType === 'material'
                                    ? `/material/${rel.slug}`
                                    : `/package/${rel.slug}`
                            "
                            class="button button-outline button-tiny w-full text-center"
                        >
                            View Details
                        </Link>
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
.detail-main {
    padding: 24px 0 40px;
}

/* breadcrumbs: one line that scrolls instead of wrapping word by word */
.detail-crumbs {
    white-space: nowrap;
    overflow-x: auto;
    scrollbar-width: none;
    padding-bottom: 2px;
}

.detail-crumbs::-webkit-scrollbar {
    display: none;
}

.detail-crumbs > * {
    flex-shrink: 0;
}

.page-count {
    flex-shrink: 0;
    white-space: nowrap;
}

.detail-hero-grid {
    display: grid;
    grid-template-columns: 1fr 1.1fr;
    gap: 40px;
    align-items: start;
    margin-top: 10px;
}

.detail-media-wrap {
    position: relative;
}

/* Media toggle switcher */
.media-toggle-tabs {
    display: flex;
    gap: 8px;
}

.media-tab-btn {
    background: white;
    border: 1px solid #e1d3de;
    border-radius: 12px;
    padding: 6px 14px;
    font-size: 11px;
    font-weight: 800;
    color: #554e5a;
    cursor: pointer;
    transition: all 0.2s;
}

.media-tab-btn:hover {
    border-color: var(--pink);
    color: var(--pink);
}

.media-tab-btn.active {
    background: var(--pink);
    color: white;
    border-color: var(--pink);
}

/* Document Cover Mockup */
.doc-cover-mockup {
    background: white;
    border: 1px solid #e8d7e4;
    border-radius: 22px;
    overflow: hidden;
    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.08);
}

.doc-cover-inner {
    position: relative;
    aspect-ratio: 4 / 3;
    overflow: hidden;
    background: #111;
}

.doc-cover-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.doc-badge-ribbon {
    position: absolute;
    top: 14px;
    left: 14px;
    background: linear-gradient(135deg, var(--pink), #e8006f);
    color: white;
    font-size: 10px;
    font-weight: 900;
    padding: 4px 12px;
    border-radius: 14px;
    box-shadow: 0 4px 12px rgba(224, 6, 122, 0.4);
}

.doc-cover-overlay {
    position: absolute;
    bottom: 12px;
    left: 12px;
    right: 12px;
    display: flex;
    justify-content: space-between;
}

.doc-level-pill {
    background: rgba(0, 0, 0, 0.75);
    color: var(--yellow);
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 800;
    backdrop-filter: blur(4px);
}

.doc-pages-pill {
    background: rgba(0, 0, 0, 0.75);
    color: white;
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 800;
    backdrop-filter: blur(4px);
}

.video-container {
    position: relative;
    border-radius: 22px;
    overflow: hidden;
    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
    background: black;
}

.detail-video-player {
    width: 100%;
    max-height: 420px;
    display: block;
}

.video-overlay-badge {
    position: absolute;
    top: 12px;
    left: 12px;
    background: rgba(224, 6, 122, 0.9);
    color: white;
    padding: 5px 12px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 800;
    backdrop-filter: blur(4px);
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
}

.video-bottom-caption {
    padding: 8px 14px;
    background: #111;
    color: #ccc;
    font-size: 11px;
    text-align: center;
}

.detail-image {
    width: 100%;
    border-radius: 22px;
    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
    max-height: 420px;
    object-fit: cover;
}

.ask-mama-box {
    background: #f0faf3;
    border: 1px solid #c9ebd4;
    border-radius: 16px;
    padding: 14px 18px;
    display: flex;
    align-items: center;
    gap: 12px;
}

/* phones: icon + text on one row, button full width underneath */
@media (max-width: 560px) {
    .ask-mama-box {
        flex-wrap: wrap;
        align-items: flex-start;
    }

    .ask-mama-box > .flex-1 {
        flex: 1 1 calc(100% - 64px);
    }

    .ask-mama-box > :last-child {
        width: 100%;
        justify-content: center;
    }
}

.detail-cat-pill {
    background: var(--pink-soft);
    color: var(--pink);
    font-size: 10px;
    font-weight: 900;
    padding: 3px 10px;
    border-radius: 14px;
}

.detail-level-pill {
    background: #fff8c9;
    color: #7b6200;
    font-size: 10px;
    font-weight: 900;
    padding: 3px 10px;
    border-radius: 14px;
}

.detail-format-pill {
    background: #f0f7ff;
    color: #0369a1;
    font-size: 10px;
    font-weight: 900;
    padding: 3px 10px;
    border-radius: 14px;
}

.detail-fav-pill {
    background: #ff5500;
    color: white;
    font-size: 10px;
    font-weight: 900;
    padding: 3px 10px;
    border-radius: 14px;
}

.detail-price-box {
    margin: 16px 0;
    display: flex;
    align-items: baseline;
    gap: 4px;
    flex-wrap: wrap;
}

.currency-symbol {
    font-size: 24px;
    font-weight: 900;
    color: var(--pink);
}

.price-val {
    font-size: 42px;
    font-weight: 900;
    line-height: 1;
    color: var(--ink);
}

.price-unit {
    font-size: 13px;
    color: #726b78;
    font-weight: 700;
    margin-left: 6px;
}

.free-tag-badge {
    background: #25d366;
    color: white;
    font-size: 11px;
    font-weight: 900;
    padding: 4px 10px;
    border-radius: 12px;
    margin-left: 10px;
}

.detail-lead {
    font-size: 15px;
    color: #4a4350;
    line-height: 1.6;
    margin-bottom: 20px;
}

.detail-features-box {
    background: #faf7f9;
    border: 1px solid #ede3eb;
    border-radius: 18px;
    padding: 18px 22px;
    margin-bottom: 24px;
}

.detail-features-box h4 {
    font-size: 13px;
    font-weight: 900;
    margin: 0 0 10px;
    color: var(--ink);
}

.detail-features-box ul {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 8px;
}

.detail-features-box li {
    font-size: 13px;
    color: #443e48;
    display: flex;
    align-items: center;
    gap: 8px;
}

.feature-check {
    color: #25d366;
    font-weight: 900;
}

.detail-actions-row {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
}

.add-cart-main-btn {
    flex: 1;
    min-width: 180px;
}

/* FREEMIUM PDF LOGIC STYLES */
.freemium-container {
    background: #ffffff;
    border: 1px solid #f0e2ec;
    border-radius: 28px;
    padding: 32px;
    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.03);
}

.free-sample-card {
    background: #fafbfc;
    border: 1px solid #e1e8ed;
    border-radius: 18px;
    overflow: hidden;
}

.sample-badge-bar {
    background: #edf7f0;
    border-bottom: 1px solid #c9ebd4;
    padding: 10px 18px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.sample-badge-tag {
    font-size: 12px;
    font-weight: 900;
    color: #1c7c42;
}

.sample-content-body {
    padding: 24px;
}

.sample-paper-sheet {
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    padding: 24px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.03);
}

.paper-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
}

.sample-text-pre {
    font-family: inherit;
    font-size: 13px;
    line-height: 1.7;
    color: #2d3748;
    white-space: pre-wrap;
    margin: 0;
}

/* Blurred locked content */
.locked-preview-wrapper {
    position: relative;
    border-radius: 22px;
    overflow: hidden;
    min-height: 340px;
    border: 1px solid #e8d7e4;
    background: #fdfafd;
}

.blurred-dummy-document {
    filter: blur(6px);
    opacity: 0.45;
    user-select: none;
    pointer-events: none;
    padding: 30px;
}

.dummy-doc-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-top: 16px;
}

.dummy-box {
    padding: 16px;
    background: #eee;
    border-radius: 12px;
}

.locked-overlay-card {
    position: absolute;
    inset: 0;
    background: rgba(255, 255, 255, 0.88);
    backdrop-filter: blur(8px);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 24px 32px;
    z-index: 2;
}

.locked-lock-icon {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: var(--pink-soft);
    border: 2px solid var(--pink);
    color: var(--pink);
    display: grid;
    place-items: center;
    font-size: 26px;
    box-shadow: 0 8px 20px rgba(224, 6, 122, 0.2);
}

.locked-summary-text {
    font-size: 13px;
    color: #554e5a;
    max-width: 580px;
    line-height: 1.6;
}

.locked-features-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: center;
}

.locked-pill {
    background: #f4eef5;
    color: #684a6e;
    font-size: 11px;
    font-weight: 800;
    padding: 4px 10px;
    border-radius: 12px;
}

.locked-cta-row {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    justify-content: center;
}

.related-card {
    background: white;
    border: 1px solid var(--line);
    border-radius: 18px;
    padding: 18px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.04);
    display: flex;
    flex-direction: column;
}

@media (max-width: 850px) {
    .detail-hero-grid {
        grid-template-columns: 1fr;
    }
    .freemium-container {
        padding: 20px;
    }
    .locked-preview-wrapper {
        min-height: 420px;
    }
}
</style>
