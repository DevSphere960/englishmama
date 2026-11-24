<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { Link } from '@inertiajs/vue3';
import { useTranslations } from '../composables/useTranslations';

defineProps({
  content: {
    type: Object,
    default: () => ({}),
  },
});

const { t } = useTranslations();
const showVideoIntro = ref(false);

// Generate list of all 31 user images from public/images/
const bannerImages = Array.from({ length: 31 }, (_, i) => {
  const num = i + 1;
  return {
    id: num,
    src: `/images/image-${num}.jpeg`,
    alt: `English Mama Coach Asia - Photo ${num}`,
  };
});

const currentSlide = ref(0);
const isPaused = ref(false);
let autoPlayTimer = null;

const nextSlide = () => {
  currentSlide.value = (currentSlide.value + 1) % bannerImages.length;
};

const prevSlide = () => {
  currentSlide.value = (currentSlide.value - 1 + bannerImages.length) % bannerImages.length;
};

const goToSlide = (index) => {
  currentSlide.value = index;
};

// Touch swipe support for mobile
let touchStartX = 0;
let touchEndX = 0;

const onTouchStart = (e) => {
  touchStartX = e.changedTouches[0].screenX;
};

const onTouchEnd = (e) => {
  touchEndX = e.changedTouches[0].screenX;
  const diff = touchStartX - touchEndX;
  if (Math.abs(diff) > 40) {
    if (diff > 0) {
      nextSlide();
    } else {
      prevSlide();
    }
  }
};

// Auto slide rotation every 3.8 seconds
const startAutoPlay = () => {
  stopAutoPlay();
  autoPlayTimer = setInterval(() => {
    if (!isPaused.value) {
      nextSlide();
    }
  }, 3800);
};

const stopAutoPlay = () => {
  if (autoPlayTimer) {
    clearInterval(autoPlayTimer);
    autoPlayTimer = null;
  }
};

// Only render active, previous, and next images to ensure fast mobile page load
const visibleIndices = computed(() => {
  const total = bannerImages.length;
  const curr = currentSlide.value;
  const prev = (curr - 1 + total) % total;
  const next = (curr + 1) % total;
  return new Set([prev, curr, next]);
});

onMounted(() => {
  startAutoPlay();
});

onBeforeUnmount(() => {
  stopAutoPlay();
});
</script>

<template>
  <section id="home" class="hero section-wrap">
    <!-- Left Column: Catchy Content & CTAs -->
    <div class="hero-copy">
      <!-- Funky Eyebrow Tag -->
      <div class="hero-tag-strip">
        <span class="eyebrow-funky">
          <span class="sparkle">✨</span> {{ t('hero.badge') }}
        </span>
      </div>

      <!-- Main Headline with Fluid Scaling -->
      <h1 class="hero-title">
        {{ t('hero.title_part1') }}<br>
        <span class="highlight-text">{{ t('hero.title_part2') }}</span>
      </h1>

      <!-- Subtitle Description -->
      <p class="hero-lead">
        {{ t('hero.lead') }}
      </p>

      <!-- Key Benefits Badges -->
      <div class="hero-points-list">
        <span class="point-badge">
          <span class="check-icon">✓</span> {{ t('hero.point1') }}
        </span>
        <span class="point-badge">
          <span class="check-icon">✓</span> {{ t('hero.point2') }}
        </span>
        <span class="point-badge">
          <span class="check-icon">✓</span> {{ t('hero.point3') }}
        </span>
      </div>

      <!-- Action Buttons -->
      <div class="hero-actions">
        <Link class="button button-primary button-bouncy hero-cta-btn" href="/booking">
          🗓️ {{ t('hero.book_cta') }}
        </Link>
        <button
          class="button button-outline button-video hero-video-btn"
          type="button"
          @click="showVideoIntro = true"
        >
          ▶ Watch Intro Video (1 min)
        </button>
      </div>

      <!-- Reassuring Note -->
      <div class="hero-note">
        <span class="note-star">✦</span> {{ t('hero.subtext') }}
      </div>
    </div>

    <!-- Right Column: Banner Slider Showcase (All 31 Images) -->
    <div
      class="hero-art"
      @mouseenter="isPaused = true"
      @mouseleave="isPaused = false"
      @touchstart.passive="onTouchStart"
      @touchend.passive="onTouchEnd"
    >
      <!-- Decorative Background Sun Blob -->
      <div class="hero-sun-shape"></div>

      <!-- Floating Playful Badges -->
      <div class="hero-sticker sticker-one float-anim-1">
        Let's<br>Speak! <b>♡</b>
      </div>
      <div class="hero-sticker sticker-two float-anim-2">
        🇬🇧 UK Native<br><small>+ Polish Soul 🇵🇱</small>
      </div>

      <!-- Slider Container with Strict Aspect Ratio (Prevents Layout Shift) -->
      <div class="slider-card">
        <!-- Slide Count Pill -->
        <div class="slider-counter">
          <span class="camera-icon">📷</span>
          <span>{{ currentSlide + 1 }} / {{ bannerImages.length }}</span>
        </div>

        <!-- Slides Wrapper -->
        <div class="slider-track">
          <template v-for="(img, idx) in bannerImages" :key="img.id">
            <div
              v-if="visibleIndices.has(idx)"
              v-show="currentSlide === idx"
              class="slide-frame"
            >
              <img
                :src="img.src"
                :alt="img.alt"
                class="banner-slide-img"
                :loading="idx === 0 ? 'eager' : 'lazy'"
                :fetchpriority="idx === 0 ? 'high' : 'auto'"
                decoding="async"
              />
            </div>
          </template>
        </div>

        <!-- Arrow Controls -->
        <button
          type="button"
          class="slider-arrow arrow-prev"
          aria-label="Previous image"
          @click="prevSlide"
        >
          ‹
        </button>
        <button
          type="button"
          class="slider-arrow arrow-next"
          aria-label="Next image"
          @click="nextSlide"
        >
          ›
        </button>

        <!-- Progress Bar Indicator at Bottom of Card -->
        <div class="slider-progress-bar">
          <div
            class="slider-progress-fill"
            :style="{ width: `${((currentSlide + 1) / bannerImages.length) * 100}%` }"
          ></div>
        </div>
      </div>

      <!-- Floating Review / Coach Highlight Card -->
      <div class="hero-caption glow-card">
        <span>🇬🇧 London English Coach</span>
        <strong>Mama Asia · 1-to-1 & Groups</strong>
        <div class="stars-mini">★★★★★ <span>(5.0 · 140+ student reviews)</span></div>
      </div>

      <span class="doodle doodle-one">✳</span>
    </div>

    <!-- Video Intro Modal -->
    <div v-if="showVideoIntro" class="video-intro-modal" @click.self="showVideoIntro = false">
      <div class="video-modal-box">
        <button class="modal-close-btn" type="button" @click="showVideoIntro = false">✕</button>
        <video
          src="https://www.w3schools.com/html/mov_bbb.mp4"
          controls
          autoplay
          playsinline
          class="intro-video-element"
        ></video>
        <div class="intro-caption">
          <h3>Welcome to English Mama! 🇬🇧🇵🇱</h3>
          <p>A quick 1-minute introduction from Mama Asia on why English doesn't have to be stressful for Polish speakers.</p>
          <Link href="/booking" class="button button-primary button-small mt-3" @click="showVideoIntro = false">
            Book Your Free Consultation Now →
          </Link>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  min-height: 520px;
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  align-items: center;
  gap: 32px;
  padding-top: 36px;
  padding-bottom: 48px;
  position: relative;
  overflow: hidden;
}

.hero-tag-strip {
  margin-bottom: 12px;
}

.eyebrow-funky {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #fff0f8;
  color: #f20b83;
  font-weight: 900;
  font-size: 13px;
  padding: 6px 14px;
  border-radius: 30px;
  border: 1px solid #ffd0e6;
  letter-spacing: 0.3px;
}

.hero-title {
  font-size: clamp(32px, 4.2vw, 54px);
  line-height: 1.08;
  letter-spacing: -2px;
  margin: 12px 0 16px;
  font-weight: 900;
  color: #17151b;
}

.highlight-text {
  color: #f20b83;
  position: relative;
  display: inline-block;
}

.highlight-text::after {
  content: "";
  position: absolute;
  bottom: 4px;
  left: 0;
  right: 0;
  height: 8px;
  background: rgba(255, 223, 36, 0.55);
  z-index: -1;
  border-radius: 4px;
}

.hero-lead {
  font-size: 16px;
  line-height: 1.6;
  max-width: 500px;
  color: #4a434e;
  font-weight: 700;
  margin: 0;
}

.hero-points-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 20px 0 24px;
}

.point-badge {
  background: #fff8fc;
  border: 1px solid #f1dce9;
  border-radius: 20px;
  padding: 6px 14px;
  font-size: 12px;
  font-weight: 800;
  color: #3f3645;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.check-icon {
  color: #25d366;
  font-weight: 900;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.button-bouncy {
  animation: gentle-bounce 3s infinite;
}

@keyframes gentle-bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

.button-video {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.hero-note {
  margin-top: 20px;
  font-size: 12px;
  color: #6d6874;
  font-weight: 800;
}

.note-star {
  color: #e8bd00;
  font-size: 18px;
  margin-right: 4px;
}

/* -------------------------------------------------------------
   Hero Art & Slider Showcase
-------------------------------------------------------------- */
.hero-art {
  height: 480px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
}

.hero-sun-shape {
  position: absolute;
  width: 82%;
  height: 82%;
  background: linear-gradient(135deg, #ffdf24 0%, #ff8c28 100%);
  border-radius: 48% 52% 44% 56% / 54% 43% 57% 46%;
  transform: rotate(-6deg);
  right: 4%;
  top: 6%;
  animation: float-sun 7s ease-in-out infinite alternate;
  z-index: 1;
}

@keyframes float-sun {
  0% { transform: rotate(-6deg) scale(0.98); }
  100% { transform: rotate(-2deg) scale(1.03); }
}

.slider-card {
  position: relative;
  z-index: 2;
  width: 85%;
  height: 100%;
  border-radius: 44% 44% 28% 28%;
  overflow: hidden;
  box-shadow: 0 16px 45px rgba(242, 11, 131, 0.16);
  background: #17151b;
}

.slider-track {
  width: 100%;
  height: 100%;
  position: relative;
}

.slide-frame {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0.35; transform: scale(1.03); }
  to { opacity: 1; transform: scale(1); }
}

.banner-slide-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 25%;
  display: block;
}

/* Counter Pill */
.slider-counter {
  position: absolute;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(17, 14, 21, 0.72);
  backdrop-filter: blur(8px);
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.5px;
  display: flex;
  align-items: center;
  gap: 5px;
  z-index: 5;
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
}

.camera-icon {
  font-size: 12px;
}

/* Arrow Navigation */
.slider-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  color: #17151b;
  border: 1px solid rgba(240, 229, 237, 0.9);
  font-size: 22px;
  line-height: 1;
  display: grid;
  place-items: center;
  cursor: pointer;
  z-index: 6;
  box-shadow: 0 6px 16px rgba(0,0,0,0.15);
  transition: all 0.2s;
  padding: 0;
}

.slider-arrow:hover {
  background: #f20b83;
  color: white;
  transform: translateY(-50%) scale(1.1);
}

.arrow-prev { left: 10px; }
.arrow-next { right: 10px; }

/* Progress Bar at Bottom of Slider Card */
.slider-progress-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: rgba(255, 255, 255, 0.25);
  z-index: 5;
}

.slider-progress-fill {
  height: 100%;
  background: #f20b83;
  transition: width 0.35s ease;
}

/* Floating Stickers */
.hero-sticker {
  position: absolute;
  z-index: 5;
  background: white;
  padding: 8px 14px;
  border-radius: 14px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
  font-weight: 900;
  border: 1.5px solid #f0e5ed;
  pointer-events: none;
}

.sticker-one {
  left: 0;
  top: 45px;
  font-family: 'Patrick Hand', cursive;
  font-size: 24px;
  transform: rotate(-10deg);
  color: #17151b;
}

.sticker-two {
  right: 0;
  top: 30px;
  font-size: 12px;
  transform: rotate(8deg);
  background: #ffdf24;
  color: #17151b;
}

.float-anim-1 { animation: float-1 4s ease-in-out infinite alternate; }
.float-anim-2 { animation: float-2 5s ease-in-out infinite alternate; }

@keyframes float-1 { 0% { transform: translateY(0) rotate(-10deg); } 100% { transform: translateY(-7px) rotate(-8deg); } }
@keyframes float-2 { 0% { transform: translateY(0) rotate(8deg); } 100% { transform: translateY(-8px) rotate(10deg); } }

.glow-card {
  position: absolute;
  z-index: 5;
  bottom: 12px;
  left: 0;
  background: white;
  border-radius: 16px;
  padding: 10px 16px;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.09);
  border: 2px solid #ffd0e6;
  display: flex;
  flex-direction: column;
}

.glow-card span {
  font-size: 9px;
  font-weight: 900;
  letter-spacing: 1.5px;
  color: #f20b83;
  text-transform: uppercase;
}

.glow-card strong {
  font-size: 14px;
  color: #17151b;
  margin-top: 1px;
}

.stars-mini {
  color: #eab308;
  font-size: 11px;
  margin-top: 3px;
}
.stars-mini span {
  color: #7b7482;
  font-size: 10px;
  font-weight: 700;
}

.doodle {
  position: absolute;
  color: #f20b83;
  font-size: 38px;
}
.doodle-one {
  right: 2%;
  bottom: 60px;
}

/* Video Modal */
.video-intro-modal {
  position: fixed;
  inset: 0;
  background: rgba(10, 8, 12, 0.85);
  backdrop-filter: blur(6px);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.video-modal-box {
  background: white;
  border-radius: 24px;
  max-width: 520px;
  width: 100%;
  padding: 20px;
  position: relative;
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.4);
}

.modal-close-btn {
  position: absolute;
  top: 14px;
  right: 14px;
  background: #f1e9f0;
  border: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  font-size: 16px;
  font-weight: 900;
  cursor: pointer;
  z-index: 2;
}

.intro-video-element {
  width: 100%;
  border-radius: 16px;
  max-height: 55vh;
  background: black;
}

.intro-caption {
  margin-top: 14px;
}

.intro-caption h3 {
  margin: 0 0 4px;
  font-size: 18px;
  font-weight: 900;
}

.intro-caption p {
  font-size: 12px;
  color: #6d6874;
  margin: 0;
}

/* -------------------------------------------------------------
   Mobile & Tablet Responsiveness
-------------------------------------------------------------- */
@media (max-width: 992px) {
  .hero {
    grid-template-columns: 1fr;
    gap: 28px;
    padding-top: 20px;
    padding-bottom: 32px;
    text-align: center;
  }

  .hero-lead {
    margin: 0 auto;
  }

  .hero-points-list {
    justify-content: center;
  }

  .hero-actions {
    justify-content: center;
  }

  .hero-art {
    height: 400px;
    width: 100%;
    max-width: 330px;
    margin: 0 auto;
  }

  .sticker-one { left: 4%; top: 15px; font-size: 20px; }
  .sticker-two { right: 4%; top: 15px; }
  .glow-card { left: 4%; bottom: 6px; }
}

@media (max-width: 600px) {
  .hero {
    padding-top: 14px;
    padding-bottom: 24px;
    gap: 20px;
  }

  .hero-title {
    font-size: clamp(26px, 8vw, 36px);
    letter-spacing: -1px;
    line-height: 1.15;
    margin: 10px 0 12px;
  }

  .hero-lead {
    font-size: 14px;
    line-height: 1.5;
  }

  .hero-points-list {
    gap: 6px;
    margin: 12px 0 16px;
  }

  .point-badge {
    padding: 5px 10px;
    font-size: 11px;
  }

  .hero-actions {
    flex-direction: column;
    width: 100%;
    gap: 10px;
  }

  .hero-cta-btn,
  .hero-video-btn {
    width: 100%;
    justify-content: center;
    padding: 13px 18px;
    font-size: 13px;
  }

  .hero-art {
    height: 340px;
    max-width: 280px;
  }

  .slider-card {
    border-radius: 38% 38% 24% 24%;
  }

  .slider-arrow {
    width: 32px;
    height: 32px;
    font-size: 18px;
  }

  .sticker-one {
    font-size: 16px;
    padding: 5px 8px;
    top: 8px;
    left: 2%;
  }

  .sticker-two {
    font-size: 10px;
    padding: 4px 8px;
    top: 8px;
    right: 2%;
  }

  .glow-card {
    padding: 8px 12px;
    bottom: 2px;
    left: 2%;
  }
  .glow-card strong {
    font-size: 12px;
  }
}
</style>
