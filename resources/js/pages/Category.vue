<script setup>
import { ref, computed, watch, onBeforeUnmount, defineAsyncComponent } from 'vue';
import { Link } from '@inertiajs/vue3';
import { PhPlay, PhClock, PhX, PhFilePdf } from '@phosphor-icons/vue';
import SiteHeader from '../components/SiteHeader.vue';
import SiteFooter from '../components/SiteFooter.vue';
import InstagramStoriesBar from '../components/InstagramStoriesBar.vue';
import ServicesPackages from '../components/ServicesPackages.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import SeoHead from '../components/SeoHead.vue';
import PageHero from '../components/PageHero.vue';
import { useTranslations } from '../composables/useTranslations';
import { useCart } from '../composables/useCart';
import { categoryIcon, plain, sizedImage, imgFallback, PLACEHOLDER_IMAGE } from '../lib/ui';
import '../../css/english-coach.css';

const CartDrawer = defineAsyncComponent(() => import('../components/CartDrawer.vue'));

const props = defineProps({
  categorySlug: String,
  stories: Array,
  packages: Array,
  materials: Array,
  seo: Object,
  settings: Object,
});

const { locale } = useTranslations();
const L = (en, pl) => (locale.value === 'pl' ? pl : en);
const { addToCart } = useCart();

const categoryMeta = {
  conversational: {
    title: 'Conversational English', title_pl: 'Swobodne konwersacje',
    hl: '& real slang', hl_pl: 'i brytyjski slang',
    desc: 'Break the silence and stop feeling intimidated. Practical dialogues, natural rhythm and no grammar policing.',
    desc_pl: 'Przełam strach przed mówieniem. Praktyczne rozmowy, płynność i zero stresu przed ocenianiem.',
  },
  business: {
    title: 'Business &', title_pl: 'Angielski w biznesie',
    hl: 'career English', hl_pl: 'i karierze',
    desc: 'Lead meetings, prepare for job interviews and write flawless diplomatic emails in English.',
    desc_pl: 'Prowadź spotkania, przygotuj się do rozmów rekrutacyjnych i pisz profesjonalne e-maile.',
  },
  grammar: {
    title: 'Grammar &', title_pl: 'Gramatyka',
    hl: 'Polish false friends', hl_pl: 'i fałszywi przyjaciele',
    desc: 'Clear, logical explanations of tenses and confusing traps designed specifically for Polish speakers.',
    desc_pl: 'Logiczne wyjaśnienia czasów i pułapek językowych stworzone pod polskie nawyki.',
  },
  listening: {
    title: 'British accent &', title_pl: 'Akcent brytyjski',
    hl: 'listening', hl_pl: 'i słuchanie',
    desc: 'Train your ears to understand fast native speakers at the station, in the pub or at the office.',
    desc_pl: 'Trenuj ucho, aby rozumieć szybki język Brytyjczyków w pracy, na ulicy i w pubie.',
  },
  roleplays: {
    title: 'Travel &', title_pl: 'Podróże',
    hl: 'real-life role-plays', hl_pl: 'i scenki z życia',
    desc: 'Order food, ask for directions, handle emergencies and feel like a London local.',
    desc_pl: 'Zamawiaj jedzenie, pytaj o drogę i radź sobie w każdej sytuacji w podróży.',
  },
};

const cat = computed(
  () =>
    categoryMeta[props.categorySlug] || {
      title: props.categorySlug ? `${props.categorySlug.charAt(0).toUpperCase()}${props.categorySlug.slice(1)}` : 'English',
      title_pl: props.categorySlug || 'Angielski',
      hl: 'English', hl_pl: '',
      desc: 'Focused learning materials and live lessons with English Mama.',
      desc_pl: 'Dedykowane materiały i lekcje na żywo z English Mama.',
    },
);

const videos = computed(() => (props.stories || []).filter((s) => s.type === 'video'));

/* trial modal */
const activeTrial = ref(null);
const onKey = (e) => {
  if (e.key === 'Escape') activeTrial.value = null;
};
watch(activeTrial, (v) => {
  document.body.style.overflow = v ? 'hidden' : '';
  if (v) {
    window.addEventListener('keydown', onKey);
  } else {
    window.removeEventListener('keydown', onKey);
  }
});
onBeforeUnmount(() => {
  document.body.style.overflow = '';
  window.removeEventListener('keydown', onKey);
});

const addedId = ref(null);
const downloadOrBuy = (mat) => {
  if (Number(mat.price) === 0) {
    window.open(mat.file_url || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', '_blank', 'noopener');
    return;
  }
  addToCart({
    id: 'mat-' + mat.id,
    slug: mat.slug,
    name: plain(locale.value === 'pl' && mat.title_pl ? mat.title_pl : mat.title),
    price: Number(mat.price),
    type: 'PDF',
    category: props.categorySlug,
  });
  addedId.value = mat.id;
  setTimeout(() => (addedId.value = null), 1600);
};
</script>

<template>
  <SeoHead :seo="seo" :default-title="`${cat.title} ${cat.hl} | English Mama`" />

  <div class="english-coach-page">
    <SiteHeader />

    <main>
      <PageHero
        :crumb="L(cat.title + ' ' + cat.hl, cat.title_pl + ' ' + cat.hl_pl)"
        :eyebrow="L('Lesson category', 'Kategoria lekcji')"
        :title="L(cat.title, cat.title_pl)"
        :highlight="L(cat.hl, cat.hl_pl)"
        :description="L(cat.desc, cat.desc_pl)"
      >
        <div class="hero-meta">
          <span class="icon-chip is-dark"><component :is="categoryIcon(categorySlug)" /></span>
          <span><strong>{{ videos.length }}</strong> {{ L('video lessons', 'lekcji wideo') }}</span>
          <span class="sep"></span>
          <span><strong>{{ (materials || []).length }}</strong> {{ L('worksheets', 'materiałów') }}</span>
          <span class="sep"></span>
          <span><strong>{{ (packages || []).length }}</strong> {{ L('packages', 'pakietów') }}</span>
        </div>
      </PageHero>

      <div v-reveal class="section-wrap">
        <InstagramStoriesBar
          :stories="stories || []"
          :current-category="categorySlug"
          :title="L('Stories & reels in this category', 'Relacje i rolki w tej kategorii')"
        />
      </div>

      <!-- Video lessons -->
      <section v-if="videos.length" class="section-wrap block">
        <div v-reveal class="block-head">
          <div>
            <span class="eyebrow">{{ L('Video lessons', 'Lekcje wideo') }}</span>
            <h2>{{ L('Watch a free trial lesson', 'Obejrzyj darmową lekcję') }}</h2>
          </div>
        </div>
        <div class="video-grid">
          <article
            v-for="(v, i) in videos"
            :key="v.id"
            v-reveal="(i % 3) * 80"
            v-spotlight
            class="video-card spotlight"
          >
            <button type="button" class="video-media" :aria-label="`${L('Play', 'Odtwórz')}: ${plain(v.title)}`" @click="activeTrial = v">
              <img
                :src="sizedImage(v.thumbnail_url, 520, PLACEHOLDER_IMAGE)"
                :alt="plain(v.title)"
                width="520"
                height="325"
                loading="lazy"
                decoding="async"
                @error="imgFallback"
              />
              <span class="shade" aria-hidden="true"></span>
              <span v-if="v.is_trending" class="tag-trending">{{ L('Trending', 'Na czasie') }}</span>
              <span class="tag-duration"><PhClock /> {{ v.duration || '0:35' }}</span>
              <span class="play" aria-hidden="true"><PhPlay weight="fill" /></span>
            </button>
            <div class="video-body">
              <h3>{{ plain(locale === 'pl' && v.title_pl ? v.title_pl : v.title) }}</h3>
              <p v-if="v.caption">{{ plain(v.caption) }}</p>
              <button type="button" class="button button-outline button-small" @click="activeTrial = v">
                {{ L('Watch trial', 'Oglądaj') }}
              </button>
            </div>
          </article>
        </div>
      </section>

      <!-- Packages -->
      <section v-if="packages && packages.length" class="block packages-block">
        <ServicesPackages :packages="packages" :show-filters="false" />
      </section>

      <!-- Worksheets -->
      <section v-if="materials && materials.length" class="section-wrap block">
        <div v-reveal class="block-head">
          <div>
            <span class="eyebrow">{{ L('Worksheets & guides', 'Materiały i poradniki') }}</span>
            <h2>{{ L('Practise at your own pace', 'Ćwicz we własnym tempie') }}</h2>
          </div>
          <Link prefetch href="/services" class="text-link">{{ L('All worksheets', 'Wszystkie materiały') }}</Link>
        </div>
        <div class="mat-grid">
          <article
            v-for="(m, i) in materials"
            :key="m.id"
            v-reveal="(i % 3) * 80"
            v-spotlight
            class="mat-card spotlight"
          >
            <div class="mat-top">
              <span class="icon-chip"><PhFilePdf /></span>
              <span class="mat-level">{{ m.level }}</span>
            </div>
            <Link prefetch :href="`/material/${m.slug}`" class="mat-title">
              {{ plain(locale === 'pl' && m.title_pl ? m.title_pl : m.title) }}
            </Link>
            <p>{{ plain(locale === 'pl' && m.description_pl ? m.description_pl : m.description) }}</p>
            <blockquote v-if="m.free_preview_text" class="mat-excerpt">
              <span>{{ L('Free excerpt', 'Darmowy fragment') }}</span>
              {{ m.free_preview_text }}
            </blockquote>
            <div class="mat-foot">
              <strong>{{ Number(m.price) === 0 ? L('Free', 'Gratis') : `£${Number(m.price).toFixed(2)}` }}</strong>
              <div class="mat-actions">
                <Link prefetch :href="`/material/${m.slug}`" class="button button-outline button-tiny">{{ L('Preview', 'Podgląd') }}</Link>
                <button type="button" class="button button-primary button-tiny" :class="{ added: addedId === m.id }" @click="downloadOrBuy(m)">
                  <template v-if="Number(m.price) === 0">{{ L('Download', 'Pobierz') }}</template>
                  <template v-else-if="addedId === m.id">{{ L('Added', 'Dodano') }}</template>
                  <template v-else>{{ L('Add to cart', 'Do koszyka') }}</template>
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      <!-- CTA -->
      <section class="section-wrap cta-wrap">
        <div v-reveal class="cta-card">
          <h2>{{ L('Want to practise this 1-to-1?', 'Chcesz ćwiczyć to indywidualnie?') }}</h2>
          <p>{{ L('Book a free 20-minute consultation with Mama Asia.', 'Umów darmową 20-minutową konsultację z Mamą Asią.') }}</p>
          <Link v-magnetic prefetch href="/booking" class="button button-primary">{{ L('Book free consultation', 'Umów konsultację') }}</Link>
        </div>
      </section>
    </main>

    <!-- Trial modal -->
    <transition name="modal">
      <div v-if="activeTrial" class="modal-backdrop" role="dialog" aria-modal="true" @click.self="activeTrial = null">
        <div class="modal">
          <div class="modal-head">
            <div>
              <span class="eyebrow">{{ L('Free trial lesson', 'Darmowa lekcja') }}</span>
              <h4>{{ plain(locale === 'pl' && activeTrial.title_pl ? activeTrial.title_pl : activeTrial.title) }}</h4>
            </div>
            <button type="button" class="modal-close" :aria-label="L('Close', 'Zamknij')" @click="activeTrial = null"><PhX weight="bold" /></button>
          </div>
          <video
            :src="activeTrial.trial_video_url || activeTrial.media_url || 'https://www.w3schools.com/html/mov_bbb.mp4'"
            :poster="sizedImage(activeTrial.thumbnail_url, 960)"
            controls
            autoplay
            playsinline
            preload="metadata"
          ></video>
          <div class="modal-foot">
            <p>{{ L('Enjoyed it? Book a full 1-to-1 session to master natural pronunciation.', 'Podobało się? Zarezerwuj pełną lekcję 1:1.') }}</p>
            <Link prefetch href="/booking" class="button button-primary button-small" @click="activeTrial = null">{{ L('Book free trial', 'Umów lekcję') }}</Link>
          </div>
        </div>
      </div>
    </transition>

    <CartDrawer />
    <WhatsAppBubble />
    <SiteFooter />
  </div>
</template>

<style scoped>
.hero-meta {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px;
  padding: 8px 18px 8px 8px;
  border-radius: 18px;
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-sm);
  font-size: 14px;
  color: var(--muted);
}

.hero-meta strong {
  color: var(--ink);
  font-weight: 900;
}

.hero-meta .sep {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #d5ccd2;
}

.block {
  padding: 32px 0 56px;
}

.packages-block {
  padding-top: 8px;
}

.block-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

.block-head h2 {
  margin: 10px 0 0;
  font-size: clamp(26px, 3vw, 34px);
  font-weight: 900;
  letter-spacing: -1px;
}

.text-link {
  font-size: 14px;
  font-weight: 800;
  color: var(--pink);
  background: linear-gradient(currentColor, currentColor) 0 100% / 0 2px no-repeat;
  transition: background-size .35s var(--ease-out);
}

.text-link:hover {
  background-size: 100% 2px;
}

/* Video cards */
.video-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.video-card {
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 20px;
  transition: transform .45s var(--ease-out), box-shadow .45s var(--ease-out);
}

.video-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--shadow-lg);
}

.video-media {
  position: relative;
  display: block;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border: 0;
  padding: 0;
  background: #1d1a21;
  cursor: pointer;
}

.video-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform .7s var(--ease-out), opacity .6s;
}

.video-card:hover .video-media img {
  transform: scale(1.06);
}

.shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 45%, rgba(0, 0, 0, .5));
}

.tag-trending,
.tag-duration {
  position: absolute;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11.5px;
  font-weight: 800;
  color: #fff;
}

.tag-trending {
  top: 12px;
  left: 12px;
  background: var(--pink);
}

.tag-duration {
  right: 12px;
  bottom: 12px;
  background: rgba(0, 0, 0, .55);
  backdrop-filter: blur(6px);
}

.play {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, .95);
  color: var(--pink);
  font-size: 20px;
  transform: translate(-50%, -50%);
  box-shadow: 0 10px 26px rgba(0, 0, 0, .3);
  transition: transform .4s var(--ease-spring), background-color .2s, color .2s;
}

.video-card:hover .play {
  transform: translate(-50%, -50%) scale(1.1);
  background: var(--pink);
  color: #fff;
}

.video-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 18px 20px 20px;
}

.video-body h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  line-height: 1.35;
}

.video-body p {
  flex: 1;
  margin: 0 0 6px;
  font-size: 13.5px;
  line-height: 1.55;
  color: var(--muted);
}

/* Worksheet cards */
.mat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.mat-card {
  display: flex;
  flex-direction: column;
  padding: 22px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 20px;
  transition: transform .45s var(--ease-out), box-shadow .45s var(--ease-out);
}

.mat-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--shadow-lg);
}

.mat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.mat-level {
  padding: 4px 10px;
  border-radius: 20px;
  background: var(--surface);
  border: 1px solid var(--line);
  font-size: 11.5px;
  font-weight: 800;
}

.mat-title {
  font-size: 16px;
  font-weight: 800;
  line-height: 1.35;
  color: var(--ink);
  transition: color .2s;
}

.mat-title:hover {
  color: var(--pink);
}

.mat-card p {
  flex: 1;
  margin: 8px 0 14px;
  font-size: 13.5px;
  line-height: 1.55;
  color: var(--muted);
}

.mat-excerpt {
  margin: 0 0 16px;
  padding: 12px 14px;
  border-left: 3px solid var(--yellow);
  border-radius: 0 12px 12px 0;
  background: var(--surface);
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--ink-2);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.mat-excerpt span {
  display: block;
  margin-bottom: 4px;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: var(--success);
}

.mat-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
}

.mat-foot strong {
  font-size: 18px;
  font-weight: 900;
}

.mat-actions {
  display: flex;
  gap: 6px;
}

.added {
  background: var(--success) !important;
}

/* CTA */
.cta-wrap {
  padding: 24px 0 96px;
}

.cta-card {
  padding: 56px 28px;
  border-radius: 28px;
  text-align: center;
  background:
    radial-gradient(500px 260px at 85% 0%, rgba(224, 6, 122, .5), transparent 65%),
    var(--ink);
  color: #fff;
}

.cta-card h2 {
  margin: 0 0 10px;
  font-size: clamp(26px, 3.4vw, 38px);
  font-weight: 900;
  letter-spacing: -1px;
}

.cta-card p {
  margin: 0 0 24px;
  color: rgba(255, 255, 255, .75);
}

/* Modal */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(15, 12, 19, .82);
  backdrop-filter: blur(8px);
}

.modal {
  width: 100%;
  max-width: 760px;
  overflow: hidden;
  border-radius: 22px;
  background: #fff;
  box-shadow: 0 30px 80px rgba(0, 0, 0, .45);
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 20px;
}

.modal-head h4 {
  margin: 4px 0 0;
  font-size: 17px;
  font-weight: 900;
}

.modal-close {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: var(--surface);
  cursor: pointer;
  transition: transform .35s var(--ease-spring), background-color .2s;
}

.modal-close:hover {
  transform: rotate(90deg);
  background: var(--pink-soft);
  color: var(--pink);
}

.modal video {
  display: block;
  width: 100%;
  max-height: 440px;
  background: #000;
}

.modal-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 16px 20px;
  background: var(--surface);
}

.modal-foot p {
  margin: 0;
  max-width: 440px;
  font-size: 13px;
  color: var(--muted);
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity .3s;
}

.modal-enter-active .modal,
.modal-leave-active .modal {
  transition: transform .4s var(--ease-out);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal,
.modal-leave-to .modal {
  transform: translateY(24px) scale(.97);
}

@media (max-width: 1050px) {
  .video-grid,
  .mat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .video-grid,
  .mat-grid {
    grid-template-columns: 1fr;
  }

  .block-head {
    flex-direction: column;
    align-items: flex-start;
  }

  .hero-meta {
    font-size: 13px;
  }
}
</style>
