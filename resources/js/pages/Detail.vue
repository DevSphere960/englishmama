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
    id: props.item.id,
    slug: props.item.slug,
    name: locale.value === 'pl' && props.item.name_pl ? props.item.name_pl : props.item.name,
    price: Number(props.item.price),
    currency: props.item.currency || 'GBP',
    unit: props.item.unit,
    category: props.item.category,
    icon: props.item.icon || '👩‍🏫',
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
          :title="`📷 Related Instagram Stories & Tips for ${locale === 'pl' && item.name_pl ? item.name_pl : item.name}`"
        />
      </section>

      <!-- Main Item Detail Layout -->
      <section class="section-wrap detail-hero-grid">
        <!-- Left: Media Preview (Video player or Photo) -->
        <div class="detail-media-wrap">
          <div v-if="item.video_url" class="video-container">
            <video
              :src="item.video_url"
              controls
              autoplay
              muted
              playsinline
              class="detail-video-player"
            ></video>
            <div class="video-overlay-badge">
              ▶ Video Preview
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
            <span class="text-xl">💬</span>
            <div class="flex-1">
              <strong>Have questions before booking?</strong>
              <p class="text-xs text-gray-600">Chat with Mama Asia directly on WhatsApp.</p>
            </div>
            <a
              href="https://wa.me/447700900077"
              target="_blank"
              class="button button-outline button-tiny"
            >
              Ask on WA →
            </a>
          </div>
        </div>

        <!-- Right: Information, Pricing, & Add to Cart -->
        <div class="detail-info-wrap">
          <div class="flex items-center gap-2 mb-2">
            <span class="detail-cat-pill">{{ item.category?.toUpperCase() }}</span>
            <span class="detail-level-pill">{{ item.level }}</span>
            <span v-if="item.featured" class="detail-fav-pill">★ POPULAR</span>
          </div>

          <h1 class="text-3xl font-black text-ink">
            {{ locale === 'pl' && item.name_pl ? item.name_pl : item.name }}
          </h1>

          <div class="detail-price-box">
            <span class="currency-symbol">£</span>
            <span class="price-val">{{ Number(item.price).toFixed(0) }}</span>
            <span class="price-unit">GBP {{ item.unit }}</span>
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
              {{ addedToCart ? '✓ Added to Cart!' : 'Add to Cart 🛒' }}
            </button>
            <button
              class="button button-dark button-large"
              type="button"
              @click="handleInstantBuy"
            >
              Buy with PayPal / Card ⚡
            </button>
          </div>

          <div class="mt-4 flex items-center gap-4 text-xs text-gray-500">
            <span>🔒 Secure PayPal & Stripe Checkout</span>
            <span>·</span>
            <span>🗓️ Flexible Rescheduling</span>
            <span>·</span>
            <span>🇬🇧 UK Certified</span>
          </div>
        </div>
      </section>

      <!-- Interactive Comment & Review Section on Detail Page (User Requirement!) -->
      <section class="section-wrap py-12">
        <TestimonialsComments
          :initial-comments="comments || []"
          commentable-type="package"
          :commentable-id="item.id"
        />
      </section>

      <!-- Related Offerings -->
      <section v-if="related && related.length > 0" class="section-wrap py-8">
        <h2 class="text-2xl font-black text-ink mb-6">Other Lessons You Might Like</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            v-for="rel in related"
            :key="rel.id"
            class="related-card"
          >
            <div class="flex justify-between items-center mb-2">
              <span class="text-xs font-bold text-pink-600">{{ rel.category }}</span>
              <strong class="text-ink">£{{ Number(rel.price).toFixed(0) }}</strong>
            </div>
            <h3 class="text-sm font-black mb-1">
              {{ locale === 'pl' && rel.name_pl ? rel.name_pl : rel.name }}
            </h3>
            <p class="text-xs text-gray-600 mb-3 flex-1">
              {{ locale === 'pl' && rel.description_pl ? rel.description_pl : rel.description }}
            </p>
            <Link :href="`/package/${rel.slug}`" class="button button-outline button-tiny w-full">
              View Package →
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
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 800;
  backdrop-filter: blur(4px);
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
}
</style>
