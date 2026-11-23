<script setup>
import { ref } from 'vue';
import { Link } from '@inertiajs/vue3';
import SiteHeader from '../components/SiteHeader.vue';
import SiteFooter from '../components/SiteFooter.vue';
import InstagramStoriesBar from '../components/InstagramStoriesBar.vue';
import TestimonialsComments from '../components/TestimonialsComments.vue';
import CartDrawer from '../components/CartDrawer.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import SeoHead from '../components/SeoHead.vue';
import { useTranslations } from '../composables/useTranslations';
import { useCart } from '../composables/useCart';
import '../../css/english-coach.css';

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

const handleAddToCart = () => {
  addToCart({
    id: (props.itemType === 'material' ? 'mat-' : '') + props.item.id,
    slug: props.item.slug,
    name: locale.value === 'pl' && props.item.name_pl ? props.item.name_pl : props.item.name,
    price: Number(props.item.price),
    currency: props.item.currency || 'GBP',
    unit: props.item.unit,
    category: props.item.category,
    icon: props.item.icon || (props.itemType === 'material' ? '📄' : '👩‍🏫'),
    image: props.item.image_url,
  });
  addedToCart.value = true;
  setTimeout(() => { addedToCart.value = false; }, 2000);
};

const handleInstantBuy = () => {
  handleAddToCart();
  openCart();
};
</script>

<template>
  <SeoHead
    :seo="seo"
    :default-title="`${locale === 'pl' && item.name_pl ? item.name_pl : item.name} | English Mama`"
  />

  <div class="english-coach-page">
    <SiteHeader />

    <main class="py-8">
      <!-- Top Instagram Stories Carousel (User Requirement: on every detail page) -->
      <section class="section-wrap">
        <InstagramStoriesBar
          :stories="stories || []"
          :current-category="item.category"
          :title="`📷 Related Instagram Stories & Tips for ${locale === 'pl' && item.name_pl ? item.name_pl : item.name}`"
        />
      </section>

      <!-- Main Item Detail Layout -->
      <section class="section-wrap detail-hero-grid">
        <!-- Left: Media Preview (Short Video Trial Player & Image) -->
        <div class="detail-media-wrap">
          <!-- Short Video Trial Player (Cloudflare Stream) -->
          <div v-if="item.trial_video_url || item.video_url" class="video-container">
            <video
              :src="item.trial_video_url || item.video_url"
              controls
              playsinline
              class="detail-video-player"
            ></video>
            <div class="video-overlay-badge">
              <span>▶ Watch Short Video Trial (Cloudflare CDN)</span>
            </div>
            <div class="video-bottom-caption">
              🇬🇧 Sample audio & pronunciation lesson with Mama Asia
            </div>
          </div>
          <img
            v-else
            :src="item.image_url || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80'"
            :alt="item.name"
            class="detail-image"
          />

          <!-- Quick WhatsApp Ask -->
          <div class="ask-mama-box mt-4">
            <span class="text-2xl">💬</span>
            <div class="flex-1">
              <strong class="text-sm">Have questions before booking or purchasing?</strong>
              <p class="text-xs text-gray-600">Chat with Mama Asia directly on WhatsApp in Polish or English.</p>
            </div>
            <a
              href="https://wa.me/447700900077"
              target="_blank"
              class="button button-outline button-tiny text-xs whitespace-nowrap"
            >
              Ask on WA →
            </a>
          </div>

          <div class="mt-3 p-3 bg-pink-50/50 rounded-xl border border-pink-100 flex items-center gap-2 text-xs text-gray-600">
            <span class="text-pink-600 font-bold">✓ Direct Delivery:</span>
            <span>Purchased PDFs are sent instantly to your email & saved in Customer Billing History.</span>
          </div>
        </div>

        <!-- Right: Information, Pricing, & Add to Cart -->
        <div class="detail-info-wrap">
          <div class="flex items-center gap-2 mb-2 flex-wrap">
            <span class="detail-cat-pill">{{ item.category ? item.category.toUpperCase() : 'COACHING' }}</span>
            <span class="detail-level-pill">{{ item.level }}</span>
            <span v-if="item.featured" class="detail-fav-pill">★ POPULAR</span>
            <span class="text-xs text-gray-500 font-bold">⚡ Cloudflare High-Speed</span>
          </div>

          <h1 class="text-3xl md:text-4xl font-black text-ink">
            {{ locale === 'pl' && item.name_pl ? item.name_pl : item.name }}
          </h1>

          <div class="detail-price-box">
            <span class="currency-symbol">£</span>
            <span class="price-val">{{ Number(item.price).toFixed(2) }}</span>
            <span class="price-unit">GBP {{ item.unit }}</span>
            <span v-if="Number(item.price) === 0" class="free-tag-badge">100% FREE</span>
          </div>

          <p class="detail-lead">
            {{ locale === 'pl' && item.description_pl ? item.description_pl : item.description }}
          </p>

          <!-- Key Learning Outcomes / Features -->
          <div class="detail-features-box">
            <h4>What You Will Gain / Co Otrzymujesz:</h4>
            <ul>
              <li
                v-for="(feat, idx) in (locale === 'pl' && item.features_pl ? item.features_pl : item.features)"
                :key="idx"
              >
                <span class="feature-check">✓</span> {{ feat }}
              </li>
            </ul>
          </div>

          <!-- Add to Cart & Buy Buttons -->
          <div class="detail-actions-row">
            <button
              class="button button-primary button-large add-cart-main-btn"
              type="button"
              @click="handleAddToCart"
            >
              {{ addedToCart ? '✓ Added to Cart!' : (Number(item.price) === 0 ? 'Download Free 📥' : 'Add to Cart 🛒') }}
            </button>
            <button
              v-if="Number(item.price) > 0"
              class="button button-dark button-large"
              type="button"
              @click="handleInstantBuy"
            >
              Buy with PayPal / Card ⚡
            </button>
            <Link
              v-if="itemType === 'package'"
              href="/booking"
              class="button button-outline button-large"
            >
              Book Free Trial Session →
            </Link>
          </div>

          <div class="mt-4 flex flex-wrap items-center gap-3 text-xs text-gray-500">
            <span>🔒 Secure PayPal Sandbox & Stripe Checkout</span>
            <span>·</span>
            <span>📧 Instant Download via Email</span>
            <span>·</span>
            <span>🧾 Saved in Billing History</span>
            <span>·</span>
            <span>🇬🇧 UK Certified</span>
          </div>
        </div>
      </section>

      <!-- FREEMIUM PDF LOGIC SECTION (User Requirement: free small content display + blurred dummy locked content) -->
      <section v-if="item.free_preview_text || itemType === 'material'" class="section-wrap py-10">
        <div class="freemium-container">
          <div class="freemium-header mb-6">
            <div class="flex items-center gap-2">
              <span class="text-2xl">📄</span>
              <span class="text-xs font-black uppercase text-pink-600 tracking-wider">Freemium Worksheet Preview</span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black text-ink mt-1">
              Sample Lesson Excerpt & Full Material Preview
            </h2>
            <p class="text-sm text-gray-600 mt-1">
              Read the free sample below. Unlock the full multi-page worksheet, audio recordings, and solution keys.
            </p>
          </div>

          <!-- Box 1: Free Sample Excerpt -->
          <div class="free-sample-card mb-8">
            <div class="sample-badge-bar">
              <span class="sample-badge-tag">✓ Strona 1 - Próbka Gratis (Free Excerpt)</span>
              <span class="text-xs text-green-700 font-bold">100% Free to Read & Practice</span>
            </div>
            <div class="sample-content-body">
              <pre class="sample-text-pre">{{ item.free_preview_text || "FREE SAMPLE EXCERPT:\n1. 'As far as I'm concerned...' (Jeśli o mnie chodzi...)\n2. 'To be completely honest with you...' (Szczerze mówiąc...)\n3. 'That makes total sense!' (To ma absolutny sens!)\n\n[Exercise 1]: Complete the conversation with Mama Asia below using British natural conversational connectors." }}</pre>
            </div>
          </div>

          <!-- Box 2: Blurred Locked Content with Frosted Glassmorphism Overlay -->
          <div class="locked-preview-wrapper">
            <!-- Simulated blurred realistic document layout behind -->
            <div class="blurred-dummy-document" aria-hidden="true">
              <div class="dummy-doc-header">
                <div class="dummy-line w-1/3 h-5 bg-gray-400 mb-2"></div>
                <div class="dummy-line w-2/3 h-3 bg-gray-300"></div>
              </div>
              <div class="dummy-doc-grid">
                <div class="dummy-box">
                  <div class="dummy-line w-full h-3 bg-gray-300 mb-1"></div>
                  <div class="dummy-line w-5/6 h-3 bg-gray-300 mb-1"></div>
                  <div class="dummy-line w-3/4 h-3 bg-gray-300"></div>
                </div>
                <div class="dummy-box">
                  <div class="dummy-line w-full h-3 bg-gray-300 mb-1"></div>
                  <div class="dummy-line w-4/5 h-3 bg-gray-300 mb-1"></div>
                  <div class="dummy-line w-2/3 h-3 bg-gray-300"></div>
                </div>
              </div>
              <div class="dummy-doc-table mt-4">
                <div class="dummy-row h-6 bg-pink-100 rounded mb-2"></div>
                <div class="dummy-row h-4 bg-gray-200 rounded mb-1"></div>
                <div class="dummy-row h-4 bg-gray-200 rounded mb-1"></div>
                <div class="dummy-row h-4 bg-gray-200 rounded mb-1"></div>
                <div class="dummy-row h-4 bg-gray-200 rounded"></div>
              </div>
              <div class="dummy-doc-footer mt-4">
                <div class="dummy-line w-1/2 h-3 bg-gray-300"></div>
              </div>
            </div>

            <!-- Frosted Glassmorphism Overlay -->
            <div class="locked-overlay-card">
              <div class="locked-lock-icon">🔒</div>
              <h3 class="text-xl md:text-2xl font-black text-ink mt-2">
                Full 15-Page PDF Guide & Audio Pack Locked
              </h3>
              <p class="text-xs text-gray-500 font-bold uppercase tracking-wider mt-1">
                Strony 2–15 Zablokowane · Treść Płatna
              </p>
              <p class="locked-summary-text mt-3">
                {{ item.locked_content_summary || 'Unlock all 45 natural connectors, 8 interactive roleplay dialogues, complete answer keys, and audio MP3 pronunciation files recorded by native British speakers.' }}
              </p>

              <div class="locked-features-pills mt-4">
                <span class="locked-pill">⚡ Instant PDF Download</span>
                <span class="locked-pill">🎧 Audio Recordings MP3</span>
                <span class="locked-pill">📧 Emailed to Your Inbox</span>
                <span class="locked-pill">🧾 Permanent Billing Record</span>
              </div>

              <div class="locked-cta-row mt-6">
                <button
                  type="button"
                  class="button button-primary button-large"
                  @click="handleInstantBuy"
                >
                  Unlock for £{{ Number(item.price || 4.99).toFixed(2) }} (PayPal / Card) ⚡
                </button>
                <button
                  type="button"
                  class="button button-outline button-large"
                  @click="handleAddToCart"
                >
                  Add to Cart 🛒
                </button>
              </div>

              <p class="text-[11px] text-gray-500 mt-3">
                💳 Secure 256-bit encryption with PayPal Sandbox & Stripe. Invoices available in your dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- Interactive Comment & Review Section on Detail Page (User Requirement!) -->
      <section class="section-wrap py-12">
        <TestimonialsComments
          :initial-comments="comments || []"
          :commentable-type="itemType"
          :commentable-id="item.id"
        />
      </section>

      <!-- Related Offerings -->
      <section v-if="related && related.length > 0" class="section-wrap py-8">
        <h2 class="text-2xl font-black text-ink mb-6">Other Lessons & Worksheets You Might Like</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="rel in related"
            :key="rel.id"
            class="related-card"
          >
            <div class="flex justify-between items-center mb-2">
              <span class="text-xs font-bold text-pink-600">{{ rel.category }}</span>
              <strong class="text-ink">£{{ Number(rel.price).toFixed(2) }}</strong>
            </div>
            <h3 class="text-sm font-black mb-1">
              {{ locale === 'pl' && rel.name_pl ? rel.name_pl : (rel.name || rel.title) }}
            </h3>
            <p class="text-xs text-gray-600 mb-3 flex-1 line-clamp-2">
              {{ locale === 'pl' && rel.description_pl ? rel.description_pl : rel.description }}
            </p>
            <Link
              :href="itemType === 'material' ? `/material/${rel.slug}` : `/package/${rel.slug}`"
              class="button button-outline button-tiny w-full text-center"
            >
              View Details →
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

.video-container {
  position: relative;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 15px 35px rgba(0,0,0,0.1);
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
  background: rgba(242, 11, 131, 0.9);
  color: white;
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 800;
  backdrop-filter: blur(4px);
  box-shadow: 0 4px 10px rgba(0,0,0,0.3);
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
  border-radius: 24px;
  box-shadow: 0 15px 35px rgba(0,0,0,0.1);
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

.detail-cat-pill {
  background: #fff0f8;
  color: #f20b83;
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
}

.currency-symbol {
  font-size: 24px;
  font-weight: 900;
  color: #f20b83;
}

.price-val {
  font-size: 42px;
  font-weight: 1000;
  line-height: 1;
  color: #17151b;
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
  color: #17151b;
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
  box-shadow: 0 15px 35px rgba(0,0,0,0.03);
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
  padding: 20px 24px;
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
  background: #fff0f8;
  border: 2px solid #f20b83;
  color: #f20b83;
  display: grid;
  place-items: center;
  font-size: 26px;
  box-shadow: 0 8px 20px rgba(242, 11, 131, 0.2);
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
  border: 1px solid #f0e5ed;
  border-radius: 18px;
  padding: 18px;
  box-shadow: 0 8px 20px rgba(0,0,0,0.04);
  display: flex;
  flex-direction: column;
}

@media(max-width: 850px) {
  .detail-hero-grid { grid-template-columns: 1fr; }
  .freemium-container { padding: 20px; }
  .locked-preview-wrapper { min-height: 420px; }
}
</style>
