<script setup>
import { ref } from 'vue';
import { Link } from '@inertiajs/vue3';
import SiteHeader from '../components/SiteHeader.vue';
import SiteFooter from '../components/SiteFooter.vue';
import InstagramStoriesBar from '../components/InstagramStoriesBar.vue';
import ServicesPackages from '../components/ServicesPackages.vue';
import CartDrawer from '../components/CartDrawer.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import SeoHead from '../components/SeoHead.vue';
import { useTranslations } from '../composables/useTranslations';
import { useCart } from '../composables/useCart';
import '../../css/english-coach.css';

const props = defineProps({
  categorySlug: String,
  stories: Array,
  packages: Array,
  materials: Array,
  seo: Object,
  settings: Object,
});

const { t, locale } = useTranslations();
const { addToCart } = useCart();

// Video trial preview modal state
const activeTrial = ref(null);
const openTrialModal = (item) => {
  activeTrial.value = item;
};
const closeTrialModal = () => {
  activeTrial.value = null;
};

const categoryMeta = {
  conversational: {
    title: 'Conversational English & Real Slang',
    title_pl: 'Swobodne Konwersacje & Prawdziwy Slang Brytyjski',
    icon: '💬',
    desc: 'Break the silence and stop feeling intimidated. Practical dialogues, natural rhythm, and no grammar policing.',
    desc_pl: 'Przełam strach przed mówieniem. Praktyczne rozmowy, płynność i zero stresu przed ocenianiem.',
  },
  business: {
    title: 'Business & Career English',
    title_pl: 'Angielski w Biznesie, IT i Pracy',
    icon: '💼',
    desc: 'Lead meetings, prepare for corporate job interviews, and write flawless diplomatic emails in English.',
    desc_pl: 'Prowadź spotkania biznesowe, przygotuj się do rozmów rekrutacyjnych i pisz profesjonalne e-maile.',
  },
  grammar: {
    title: 'Grammar & Polish False Friends',
    title_pl: 'Gramatyka bez Bólu & Fałszywi Przyjaciele',
    icon: '✍️',
    desc: 'Clear, logical explanations of tenses and confusing English traps designed specifically for Polish minds.',
    desc_pl: 'Logiczne wyjaśnienia czasów i pułapek językowych stworzone specjalnie pod polskie nawyki.',
  },
  listening: {
    title: 'British Accent & Listening Hub',
    title_pl: 'Rozumienie ze Słuchu & Akcent Brytyjski',
    icon: '🎧',
    desc: 'Train your ears to understand fast native speakers at the train station, pub, or corporate office.',
    desc_pl: 'Trenuj ucho, aby rozumieć szybki język Brytyjczyków w pracy, na ulicy i w pubie.',
  },
  roleplays: {
    title: 'Travel & Real-Life Roleplays',
    title_pl: 'Podróże, Lotniska & Scenki z Życia',
    icon: '🎭',
    desc: 'Order food, ask for directions, handle emergencies, and feel like a London local.',
    desc_pl: 'Zamawiaj jedzenie, pytaj o drogę i radź sobie w każdej sytuacji podróżnej.',
  },
};

const currentCat = categoryMeta[props.categorySlug] || {
  title: props.categorySlug ? props.categorySlug.toUpperCase() + ' English' : 'English',
  title_pl: props.categorySlug ? props.categorySlug.toUpperCase() + ' Angielski' : 'Angielski',
  icon: '⭐',
  desc: 'Focused learning materials and live lessons with English Mama.',
  desc_pl: 'Dedykowane materiały i lekcje na żywo z English Mama.',
};

const downloadOrBuy = (mat) => {
  if (Number(mat.price) === 0) {
    if (typeof window !== 'undefined') {
      window.open(mat.file_url || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', '_blank');
    }
  } else {
    addToCart({
      id: 'mat-' + mat.id,
      slug: mat.slug,
      name: locale.value === 'pl' && mat.title_pl ? mat.title_pl : mat.title,
      price: Number(mat.price),
      type: 'PDF',
      category: props.categorySlug,
      icon: '📄',
    });
  }
};
</script>

<template>
  <SeoHead :seo="seo" :default-title="`${currentCat.title} | English Mama`" />

  <div class="english-coach-page">
    <SiteHeader />

    <main class="py-8">
      <!-- Category Header Hero -->
      <section class="section-wrap category-hero-banner">
        <div class="category-icon-circle">{{ currentCat.icon }}</div>
        <div>
          <span class="eyebrow">Category Feed & Hub · Dział Tematyczny</span>
          <h1 class="text-3xl md:text-4xl font-black text-ink mt-1">
            {{ locale === 'pl' && currentCat.title_pl ? currentCat.title_pl : currentCat.title }}
          </h1>
          <p class="text-sm text-gray-700 mt-2 max-w-2xl">
            {{ locale === 'pl' && currentCat.desc_pl ? currentCat.desc_pl : currentCat.desc }}
          </p>
          <div class="flex flex-wrap gap-2 mt-3 text-xs font-bold text-gray-600">
            <span class="badge-pill bg-pink-100 text-pink-700">⚡ Cloudflare High-Speed Video Stream</span>
            <span class="badge-pill bg-yellow-100 text-yellow-800">🇬🇧 UK Native Audio</span>
            <span class="badge-pill bg-blue-100 text-blue-800">🇵🇱 Tailored for Polish Students</span>
          </div>
        </div>
      </section>

      <!-- Instagram Section on every detail page of category (User Requirement!) -->
      <section class="section-wrap">
        <InstagramStoriesBar
          :stories="stories || []"
          :current-category="categorySlug"
          :title="`${currentCat.icon} ${locale === 'pl' ? 'Relacje & Rolki w tej kategorii' : 'Instagram Stories & Reels Feed'}`"
        />
      </section>

      <!-- Category Video Feed & Trending Lectures (User Requirement: Category's own feed) -->
      <section v-if="stories && stories.length > 0" class="section-wrap mb-12">
        <div class="flex justify-between items-center mb-6 flex-wrap gap-3">
          <div>
            <span class="text-xs font-black uppercase text-pink-600 tracking-wider">Dedicated Category Feed</span>
            <h2 class="text-2xl md:text-3xl font-black text-ink">
              {{ locale === 'pl' ? 'Wideo Lekcje i Rolki w tej Kategorii' : 'Trending Video Lectures & Reels' }}
            </h2>
          </div>
          <span class="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            🎬 {{ stories.filter(s => s.type === 'video').length }} Short Video Trials Available
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="feedItem in stories"
            :key="feedItem.id"
            class="feed-card"
          >
            <div class="feed-media-wrap">
              <img
                :src="feedItem.thumbnail_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80'"
                :alt="feedItem.title"
                class="feed-thumb"
              />
              <div v-if="feedItem.is_trending" class="feed-badge-trending">
                🔥 TRENDING
              </div>
              <div class="feed-duration-badge">
                ⏱ {{ feedItem.duration || '0:35' }}
              </div>
              <button
                type="button"
                class="feed-play-overlay-btn"
                aria-label="Play short video trial"
                @click="openTrialModal(feedItem)"
              >
                ▶
              </button>
            </div>

            <div class="feed-body">
              <div class="flex items-center gap-2 mb-1">
                <span class="feed-tag-pill">{{ feedItem.category.toUpperCase() }}</span>
                <span class="text-xs text-gray-400">⚡ Cloudflare</span>
              </div>
              <h3 class="font-black text-ink text-base leading-snug">
                {{ locale === 'pl' && feedItem.title_pl ? feedItem.title_pl : feedItem.title }}
              </h3>
              <p v-if="feedItem.caption" class="text-xs text-gray-600 mt-2 line-clamp-2">
                {{ feedItem.caption }}
              </p>

              <div class="feed-actions mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  class="button button-primary button-tiny flex-1"
                  @click="openTrialModal(feedItem)"
                >
                  ▶ Watch Short Trial
                </button>
                <Link
                  v-if="feedItem.category"
                  :href="`/category/${feedItem.category}`"
                  class="button button-outline button-tiny text-xs"
                >
                  Details →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Packages in this Category -->
      <section v-if="packages && packages.length > 0" class="section-wrap mb-12">
        <div class="flex justify-between items-center mb-6">
          <div>
            <span class="text-xs font-black uppercase text-pink-600 tracking-wider">Live Coaching</span>
            <h2 class="text-2xl font-black text-ink">Lesson Packages Available</h2>
          </div>
          <Link href="/services" class="text-xs font-bold text-pink-600 underline">View all packages →</Link>
        </div>
        <ServicesPackages :packages="packages" :show-filters="false" />
      </section>

      <!-- Worksheets & PDFs in this Category with Freemium Logic -->
      <section v-if="materials && materials.length > 0" class="section-wrap py-6">
        <div class="flex justify-between items-center mb-6">
          <div>
            <span class="text-xs font-black uppercase text-pink-600 tracking-wider">Study Guides & Worksheets</span>
            <h2 class="text-2xl font-black text-ink">Worksheets & Practice Guides</h2>
          </div>
          <span class="text-xs text-gray-500 font-bold">📄 Free Excerpts Available</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="mat in materials"
            :key="mat.id"
            class="cat-mat-card"
          >
            <div class="flex items-start gap-3">
              <div class="cat-mat-icon">📄</div>
              <div class="flex-1">
                <div class="flex items-center gap-2">
                  <span class="text-xs font-bold text-pink-600">{{ mat.level }} · {{ mat.type }}</span>
                  <span v-if="Number(mat.price) > 0" class="text-[10px] font-bold bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                    🔒 Freemium
                  </span>
                </div>
                <h3 class="text-sm font-black mt-1 text-ink">
                  {{ locale === 'pl' && mat.title_pl ? mat.title_pl : mat.title }}
                </h3>
                <p class="text-xs text-gray-600 mt-1 line-clamp-2">
                  {{ locale === 'pl' && mat.description_pl ? mat.description_pl : mat.description }}
                </p>
              </div>
            </div>

            <!-- Free Preview Teaser Box -->
            <div v-if="mat.free_preview_text" class="mat-free-teaser-box mt-3">
              <span class="text-[10px] font-black uppercase tracking-wider text-green-700">✓ Free Sample Excerpt:</span>
              <p class="text-[11px] text-gray-700 line-clamp-2 mt-0.5 font-mono">
                {{ mat.free_preview_text }}
              </p>
            </div>

            <div class="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 gap-2">
              <span class="text-sm font-black text-ink">
                {{ Number(mat.price) === 0 ? 'FREE 🎁' : `£${Number(mat.price).toFixed(2)}` }}
              </span>
              <div class="flex gap-2">
                <Link
                  :href="`/material/${mat.slug}`"
                  class="button button-outline button-tiny text-xs"
                >
                  Preview Excerpt 👁️
                </Link>
                <button
                  class="button button-primary button-tiny"
                  type="button"
                  @click="downloadOrBuy(mat)"
                >
                  {{ Number(mat.price) === 0 ? 'Download 📥' : 'Add to Cart 🛒' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Call to Action -->
      <section class="section-wrap py-10 text-center">
        <div class="cta-strip-box">
          <h3 class="text-xl md:text-2xl font-black text-ink">Want to practice {{ currentCat.title }} 1-on-1?</h3>
          <p class="text-sm text-gray-600 mt-1 mb-4">Book your free 20-minute consultation with Mama Asia today.</p>
          <Link href="/booking" class="button button-primary button-large">
            Book Free Trial Session →
          </Link>
        </div>
      </section>
    </main>

    <!-- Short Video Trial Modal -->
    <div
      v-if="activeTrial"
      class="trial-modal-backdrop"
      @click.self="closeTrialModal"
    >
      <div class="trial-modal-content">
        <div class="trial-modal-header">
          <div>
            <span class="text-xs font-bold text-pink-600">⚡ Cloudflare Fast Video Trial</span>
            <h4 class="text-base font-black text-ink mt-0.5">
              {{ locale === 'pl' && activeTrial.title_pl ? activeTrial.title_pl : activeTrial.title }}
            </h4>
          </div>
          <button
            type="button"
            class="trial-close-btn"
            aria-label="Close trial modal"
            @click="closeTrialModal"
          >
            ✕
          </button>
        </div>

        <div class="trial-video-player-wrap">
          <video
            :src="activeTrial.trial_video_url || activeTrial.media_url || 'https://www.w3schools.com/html/mov_bbb.mp4'"
            controls
            autoplay
            playsinline
            class="trial-video-elem"
          ></video>
        </div>

        <div class="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between flex-wrap gap-3">
          <p class="text-xs text-gray-600">
            🇬🇧 Enjoy this free sample lesson! Book a full 1-to-1 package for personalized accent coaching.
          </p>
          <div class="flex gap-2">
            <Link href="/booking" class="button button-primary button-small" @click="closeTrialModal">
              Book Free Trial Session →
            </Link>
          </div>
        </div>
      </div>
    </div>

    <CartDrawer />
    <WhatsAppBubble />
    <SiteFooter />
  </div>
</template>

<style scoped>
.category-hero-banner {
  background: linear-gradient(135deg, #fff0f8 0%, #fff8c9 100%);
  border: 1px solid #f2b9d7;
  border-radius: 28px;
  padding: 30px 36px;
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 24px;
}

.category-icon-circle {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: white;
  display: grid;
  place-items: center;
  font-size: 34px;
  box-shadow: 0 10px 25px rgba(242, 11, 131, 0.15);
  flex-shrink: 0;
}

.badge-pill {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 11px;
}

/* Feed Cards */
.feed-card {
  background: white;
  border: 1px solid #f0e5ed;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.04);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  display: flex;
  flex-direction: column;
}

.feed-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 32px rgba(242, 11, 131, 0.12);
}

.feed-media-wrap {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: #111;
}

.feed-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.feed-card:hover .feed-thumb {
  transform: scale(1.05);
}

.feed-badge-trending {
  position: absolute;
  top: 10px;
  left: 10px;
  background: linear-gradient(135deg, #ff0844 0%, #ffb199 100%);
  color: white;
  font-size: 10px;
  font-weight: 900;
  padding: 4px 10px;
  border-radius: 12px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.2);
}

.feed-duration-badge {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  font-size: 10px;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: 10px;
  backdrop-filter: blur(4px);
}

.feed-play-overlay-btn {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(242, 11, 131, 0.9);
  color: white;
  border: none;
  font-size: 20px;
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(242, 11, 131, 0.4);
  transition: transform 0.2s ease, background 0.2s ease;
}

.feed-play-overlay-btn:hover {
  transform: translate(-50%, -50%) scale(1.1);
  background: #f20b83;
}

.feed-body {
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.feed-tag-pill {
  font-size: 10px;
  font-weight: 900;
  color: #f20b83;
  background: #fff0f8;
  padding: 2px 8px;
  border-radius: 10px;
}

/* Material Cards & Freemium */
.cat-mat-card {
  background: white;
  border: 1px solid #f0e5ed;
  border-radius: 20px;
  padding: 18px;
  box-shadow: 0 8px 20px rgba(0,0,0,0.04);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.cat-mat-icon {
  width: 42px;
  height: 48px;
  background: #fff0f8;
  color: #f20b83;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 20px;
  flex-shrink: 0;
}

.mat-free-teaser-box {
  background: #f0faf4;
  border: 1px dashed #b7e3ca;
  border-radius: 10px;
  padding: 8px 10px;
}

.cta-strip-box {
  background: #fff8fc;
  border: 1px solid #f1d3e3;
  border-radius: 24px;
  padding: 36px 24px;
}

/* Video Trial Modal */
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

@media(max-width: 768px) {
  .category-hero-banner {
    flex-direction: column;
    text-align: center;
  }
}
</style>
