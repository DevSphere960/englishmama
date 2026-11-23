<script setup>
import { ref } from 'vue';
import { Link } from '@inertiajs/vue3';
import { useTranslations } from '../composables/useTranslations';

defineProps({
  content: {
    type: Object,
    default: () => ({}),
  },
});

const { t, locale } = useTranslations();
const showVideoIntro = ref(false);
</script>

<template>
  <section id="home" class="hero section-wrap">
    <div class="hero-copy">
      <!-- Funky Animated Eyebrow -->
      <div class="hero-tag-strip">
        <span class="eyebrow-funky">
          <span class="sparkle">✨</span> {{ t('hero.badge') }}
        </span>
      </div>

      <!-- Main Catchy Title -->
      <h1>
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
        <Link class="button button-primary button-bouncy" href="/booking">
          🗓️ {{ t('hero.book_cta') }}
        </Link>
        <button class="button button-outline button-video" type="button" @click="showVideoIntro = true">
          ▶ Watch Intro Video (1 min)
        </button>
      </div>

      <!-- Encouraging note -->
      <div class="hero-note">
        <span class="note-star">✦</span> {{ t('hero.subtext') }}
      </div>
    </div>

    <!-- Right Animated Art & Character Composition -->
    <div class="hero-art">
      <div class="hero-sun-shape"></div>
      
      <!-- Funky Floating Stickers -->
      <div class="hero-sticker sticker-one float-anim-1">
        Let's<br>Speak! <b>♡</b>
      </div>
      <div class="hero-sticker sticker-two float-anim-2">
        🇬🇧 UK Native<br><small>+ Polish Soul 🇵🇱</small>
      </div>
      <div class="hero-sticker sticker-three float-anim-3">
        ☕ Cuppa Tea &<br>Real Talk!
      </div>

      <!-- Coach Main Photo -->
      <img
        src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1000&q=90"
        alt="English Mama Coach Asia"
        class="coach-photo"
      />

      <!-- Glow-up Floating Card -->
      <div class="hero-caption glow-card">
        <span>{{ t('hero.glow_title') }}</span>
        <strong>{{ t('hero.glow_sub') }}</strong>
        <div class="stars-mini">★★★★★ <span>(5.0 · 140+ reviews)</span></div>
      </div>

      <span class="doodle doodle-one">✳</span>
      <span class="doodle doodle-two">〰</span>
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
  min-height: 580px;
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  align-items: center;
  gap: 30px;
  padding-top: 40px;
  padding-bottom: 50px;
  position: relative;
}

.hero-tag-strip {
  margin-bottom: 14px;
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
  background: rgba(255, 223, 36, 0.5);
  z-index: -1;
  border-radius: 4px;
}

.hero-points-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 22px 0 28px;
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

.hero-sun-shape {
  position: absolute;
  width: 82%;
  height: 82%;
  background: linear-gradient(135deg, #ffdf24 0%, #ff8c28 100%);
  border-radius: 48% 52% 44% 56% / 54% 43% 57% 46%;
  transform: rotate(-6deg);
  right: 4%;
  top: 8%;
  animation: float-sun 7s ease-in-out infinite alternate;
  z-index: 1;
}

@keyframes float-sun {
  0% { transform: rotate(-6deg) scale(0.98); }
  100% { transform: rotate(-2deg) scale(1.04); }
}

.coach-photo {
  position: relative;
  z-index: 2;
  width: 85%;
  height: 100%;
  object-fit: cover;
  border-radius: 50% 50% 30% 30%;
  mask-image: linear-gradient(to bottom, #000 80%, transparent 100%);
  -webkit-mask-image: linear-gradient(to bottom, #000 80%, transparent 100%);
}

.hero-sticker {
  position: absolute;
  z-index: 5;
  background: white;
  padding: 10px 16px;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  font-weight: 900;
  border: 1.5px solid #f0e5ed;
}

.sticker-one {
  left: -10px;
  top: 70px;
  font-family: 'Patrick Hand', cursive;
  font-size: 26px;
  transform: rotate(-10deg);
  color: #17151b;
}

.sticker-two {
  right: -15px;
  top: 40px;
  font-size: 13px;
  transform: rotate(8deg);
  background: #ffdf24;
}

.sticker-three {
  left: 20px;
  bottom: 80px;
  font-size: 12px;
  transform: rotate(5deg);
  background: #fff0f8;
  color: #f20b83;
}

.float-anim-1 { animation: float-1 4s ease-in-out infinite alternate; }
.float-anim-2 { animation: float-2 5s ease-in-out infinite alternate; }
.float-anim-3 { animation: float-3 4.5s ease-in-out infinite alternate; }

@keyframes float-1 { 0% { transform: translateY(0) rotate(-10deg); } 100% { transform: translateY(-8px) rotate(-8deg); } }
@keyframes float-2 { 0% { transform: translateY(0) rotate(8deg); } 100% { transform: translateY(-10px) rotate(11deg); } }
@keyframes float-3 { 0% { transform: translateY(0) rotate(5deg); } 100% { transform: translateY(-7px) rotate(2deg); } }

.glow-card {
  z-index: 10;
  bottom: 10px;
  left: -20px;
  border: 2px solid #ffd0e6;
}

.stars-mini {
  color: #eab308;
  font-size: 11px;
  margin-top: 4px;
}
.stars-mini span {
  color: #7b7482;
  font-size: 10px;
  font-weight: 700;
}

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
</style>
