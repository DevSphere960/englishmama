<script setup>
import { ref, computed } from 'vue';
import { Link } from '@inertiajs/vue3';
import SiteHeader from '../components/SiteHeader.vue';
import HeroBanner from '../components/HeroBanner.vue';
import InstagramStoriesBar from '../components/InstagramStoriesBar.vue';
import YellowCreativeSection from '../components/YellowCreativeSection.vue';
import BenefitStrip from '../components/BenefitStrip.vue';
import LearningHub from '../components/LearningHub.vue';
import ServicesPackages from '../components/ServicesPackages.vue';
import BookingBanner from '../components/BookingBanner.vue';
import TestimonialsComments from '../components/TestimonialsComments.vue';
import SiteFooter from '../components/SiteFooter.vue';
import CartDrawer from '../components/CartDrawer.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import SeoHead from '../components/SeoHead.vue';
import { useTranslations } from '../composables/useTranslations';

import '../../css/english-coach.css';

const props = defineProps({
  stories: {
    type: Array,
    default: () => [],
  },
  packages: {
    type: Array,
    default: () => [],
  },
  categoryVideos: {
    type: Array,
    default: () => [],
  },
  learningTabs: {
    type: Array,
    default: () => [],
  },
  comments: {
    type: Array,
    default: () => [],
  },
  seo: {
    type: Object,
    default: () => null,
  },
  settings: {
    type: Object,
    default: () => ({}),
  },
});

const { locale } = useTranslations();

// Category Video Gallery active filter
const selectedCatFilter = ref('all');

const filteredCategories = computed(() => {
  if (selectedCatFilter.value === 'all') {
    return props.categoryVideos;
  }
  return props.categoryVideos.filter(c => c.slug === selectedCatFilter.value);
});

// Modal state for playing short video trials
const activeTrialVideo = ref(null);
const openTrial = (video) => {
  activeTrialVideo.value = video;
};
const closeTrial = () => {
  activeTrialVideo.value = null;
};
</script>

<template>
  <SeoHead :seo="seo" />

  <div class="english-coach-page">
    <SiteHeader />

    <main>
      <!-- Hero with Coach Introduction, UK/PL Stickers, Intro Video Modal -->
      <HeroBanner :content="settings" />

      <!-- Instagram Round Stories Carousel (Video & PDF, Trending badges) -->
      <div class="section-wrap">
        <InstagramStoriesBar :stories="stories" />
      </div>

      <!-- Yellow Creative Showcase Section (Client Reference: Fluid Yellow Blob + Hi There! + Skill Bars + 4 Minimalist Tiles) -->
      <YellowCreativeSection :content="settings" />

      <!-- High-Energy Benefits tailored for Polish Students -->
      <BenefitStrip />

      <!-- CATEGORY-WISE VIDEO GALLERY (User Requirement: 4 videos per category with thumbnails) -->
      <section v-if="categoryVideos && categoryVideos.length > 0" class="section-wrap py-10">
        <div class="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
          <div>
            <span class="eyebrow">🎬 High-Speed Video Lessons · Oglądaj i Ucz Się</span>
            <h2 class="text-3xl md:text-4xl font-black text-ink mt-1">
              Video Lessons & Reels by Category
            </h2>
            <p class="text-sm text-gray-600 mt-1 max-w-2xl">
              Watch 4 short trial lessons in every category. Real UK slang, executive communication, and grammar tricks with Mama Asia.
            </p>
          </div>
          <span class="text-xs font-bold bg-pink-100 text-pink-700 px-3 py-1.5 rounded-full whitespace-nowrap">
            ⚡ Ultra-Fast Cloudflare Streaming
          </span>
        </div>

        <!-- Category Selector Tabs -->
        <div class="cat-video-filter-bar mb-8">
          <button
            type="button"
            class="cat-filter-btn"
            :class="{ active: selectedCatFilter === 'all' }"
            @click="selectedCatFilter = 'all'"
          >
            ✨ {{ locale === 'pl' ? 'Wszystkie Działy' : 'All Categories' }}
          </button>
          <button
            v-for="cat in categoryVideos"
            :key="cat.slug"
            type="button"
            class="cat-filter-btn"
            :class="{ active: selectedCatFilter === cat.slug }"
            @click="selectedCatFilter = cat.slug"
          >
            <span>{{ cat.icon }}</span> {{ locale === 'pl' && cat.title_pl ? cat.title_pl : cat.title }} ({{ cat.videos.length }})
          </button>
        </div>

        <!-- Category Groups: Each displaying 4 videos with thumbnails -->
        <div class="space-y-12">
          <div
            v-for="catGroup in filteredCategories"
            :key="catGroup.slug"
            class="cat-group-container"
          >
            <!-- Category Group Header -->
            <div class="cat-group-header">
              <div class="flex items-center gap-3">
                <span class="cat-group-icon">{{ catGroup.icon }}</span>
                <div>
                  <h3 class="text-xl font-black text-ink">
                    {{ locale === 'pl' && catGroup.title_pl ? catGroup.title_pl : catGroup.title }}
                  </h3>
                  <p class="text-xs text-gray-600 mt-0.5">
                    {{ locale === 'pl' && catGroup.desc_pl ? catGroup.desc_pl : catGroup.desc }}
                  </p>
                </div>
              </div>
              <Link :href="`/category/${catGroup.slug}`" class="cat-view-all-link">
                {{ locale === 'pl' ? 'Zobacz Dział' : 'Explore Category' }} →
              </Link>
            </div>

            <!-- 4 Videos Grid for this Category -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-4">
              <div
                v-for="video in catGroup.videos"
                :key="video.id"
                class="home-video-card"
              >
                <!-- Video Thumbnail Wrap -->
                <div class="home-video-thumb-wrap">
                  <img
                    :src="video.thumbnail_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80'"
                    :alt="video.title"
                    class="home-video-thumb"
                  />
                  <div v-if="video.is_trending" class="home-video-trending-badge">
                    🔥 TRENDING
                  </div>
                  <div class="home-video-duration-badge">
                    ⏱ {{ video.duration || '0:40' }}
                  </div>
                  <button
                    type="button"
                    class="home-video-play-btn"
                    aria-label="Play video trial"
                    @click="openTrial(video)"
                  >
                    ▶
                  </button>
                </div>

                <!-- Video Card Content -->
                <div class="p-3.5 flex flex-col flex-1">
                  <div class="flex items-center gap-2 mb-1.5">
                    <span class="text-[10px] font-black uppercase text-pink-600 bg-pink-50 px-2 py-0.5 rounded-full">
                      {{ video.category }}
                    </span>
                    <span class="text-[10px] text-gray-400">⚡ Cloudflare</span>
                  </div>
                  <h4 class="text-sm font-black text-ink line-clamp-1">
                    {{ locale === 'pl' && video.title_pl ? video.title_pl : video.title }}
                  </h4>
                  <p v-if="video.caption" class="text-xs text-gray-600 mt-1 line-clamp-2 flex-1">
                    {{ video.caption }}
                  </p>

                  <div class="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      class="button button-primary button-tiny text-xs flex-1"
                      @click="openTrial(video)"
                    >
                      ▶ Watch Trial
                    </button>
                    <Link
                      :href="`/category/${video.category}`"
                      class="button button-outline button-tiny text-xs"
                    >
                      Details →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Interactive Learning Hub with Free PDFs & Audio -->
      <LearningHub :tabs="learningTabs" />

      <!-- Services & Packages with Add-to-Cart Filter (Level, Category, Price) -->
      <ServicesPackages :packages="packages" />

      <!-- Booking Free Consultation Call-to-Action -->
      <BookingBanner :content="settings" />

      <!-- Student Reviews & Live Interactive Comment Section -->
      <TestimonialsComments :initial-comments="comments" commentable-type="home" />
    </main>

    <!-- Short Video Trial Player Modal -->
    <div
      v-if="activeTrialVideo"
      class="trial-modal-backdrop"
      @click.self="closeTrial"
    >
      <div class="trial-modal-content">
        <div class="trial-modal-header">
          <div>
            <span class="text-xs font-bold text-pink-600">⚡ Cloudflare Fast Streaming Trial</span>
            <h4 class="text-base font-black text-ink mt-0.5">
              {{ locale === 'pl' && activeTrialVideo.title_pl ? activeTrialVideo.title_pl : activeTrialVideo.title }}
            </h4>
          </div>
          <button
            type="button"
            class="trial-close-btn"
            aria-label="Close trial modal"
            @click="closeTrial"
          >
            ✕
          </button>
        </div>

        <div class="trial-video-player-wrap">
          <video
            :src="activeTrialVideo.trial_video_url || activeTrialVideo.media_url || 'https://www.w3schools.com/html/mov_bbb.mp4'"
            controls
            autoplay
            playsinline
            class="trial-video-elem"
          ></video>
        </div>

        <div class="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between flex-wrap gap-3">
          <p class="text-xs text-gray-600 max-w-md">
            🇬🇧 Enjoy this free sample lesson! Book a full 1-to-1 session with Mama Asia to master natural pronunciation and slang.
          </p>
          <div class="flex gap-2">
            <Link href="/booking" class="button button-primary button-small" @click="closeTrial">
              Book Free Trial Session →
            </Link>
          </div>
        </div>
      </div>
    </div>

    <!-- Global Cart Slide-over Drawer with PayPal & Stripe Checkout -->
    <CartDrawer />

    <!-- Floating WhatsApp Direct Chat Widget -->
    <WhatsAppBubble />

    <SiteFooter />
  </div>
</template>

<style scoped>
/* Category Filter Bar */
.cat-video-filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  background: #fff8fc;
  border: 1px solid #f3d4e4;
  border-radius: 20px;
  padding: 8px;
}

.cat-filter-btn {
  background: white;
  border: 1px solid #ebd4e3;
  border-radius: 30px;
  padding: 8px 16px;
  font-size: 12px;
  font-weight: 800;
  color: #4a414f;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
}

.cat-filter-btn:hover {
  border-color: #f20b83;
  color: #f20b83;
}

.cat-filter-btn.active {
  background: #f20b83;
  color: white;
  border-color: #f20b83;
  box-shadow: 0 4px 14px rgba(242, 11, 131, 0.3);
}

/* Category Group Containers */
.cat-group-container {
  background: white;
  border: 1px solid #f0e2ec;
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.03);
}

.cat-group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #f4e8f1;
  padding-bottom: 16px;
  flex-wrap: wrap;
  gap: 12px;
}

.cat-group-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #fff0f8;
  display: grid;
  place-items: center;
  font-size: 22px;
  flex-shrink: 0;
}

.cat-view-all-link {
  font-size: 12px;
  font-weight: 800;
  color: #f20b83;
  text-decoration: underline;
  white-space: nowrap;
}

/* 4-Video Grid Cards */
.home-video-card {
  background: white;
  border: 1px solid #f0e5ed;
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  transition: transform 0.2s, box-shadow 0.2s;
}

.home-video-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 14px 28px rgba(242, 11, 131, 0.12);
}

.home-video-thumb-wrap {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: #111;
}

.home-video-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.home-video-card:hover .home-video-thumb {
  transform: scale(1.05);
}

.home-video-trending-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  background: linear-gradient(135deg, #ff0844 0%, #ffb199 100%);
  color: white;
  font-size: 9px;
  font-weight: 900;
  padding: 3px 8px;
  border-radius: 10px;
  box-shadow: 0 3px 8px rgba(0,0,0,0.25);
}

.home-video-duration-badge {
  position: absolute;
  bottom: 8px;
  right: 8px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  font-size: 9px;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 8px;
  backdrop-filter: blur(4px);
}

.home-video-play-btn {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(242, 11, 131, 0.9);
  color: white;
  border: none;
  font-size: 18px;
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(242, 11, 131, 0.4);
  transition: transform 0.2s, background 0.2s;
}

.home-video-play-btn:hover {
  transform: translate(-50%, -50%) scale(1.1);
  background: #f20b83;
}

/* Modal Styles */
.trial-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(6px);
  z-index: 9999;
  display: grid;
  place-items: center;
  padding: 16px;
}

.trial-modal-content {
  background: white;
  border-radius: 20px;
  max-width: 680px;
  width: 100%;
  overflow: hidden;
  box-shadow: 0 25px 60px rgba(0,0,0,0.4);
}

.trial-modal-header {
  padding: 14px 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #eee;
}

.trial-close-btn {
  background: none;
  border: none;
  font-size: 18px;
  font-weight: 800;
  cursor: pointer;
  color: #666;
  padding: 4px;
}

.trial-close-btn:hover {
  color: #111;
}

.trial-video-player-wrap {
  background: black;
  position: relative;
  width: 100%;
  max-height: 400px;
}

.trial-video-elem {
  width: 100%;
  max-height: 400px;
  display: block;
}
</style>
