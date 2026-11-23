<script setup>
import { Link } from '@inertiajs/vue3';
import SiteHeader from '../components/SiteHeader.vue';
import SiteFooter from '../components/SiteFooter.vue';
import InstagramStoriesBar from '../components/InstagramStoriesBar.vue';
import CartDrawer from '../components/CartDrawer.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import SeoHead from '../components/SeoHead.vue';
import { useTranslations } from '../composables/useTranslations';
import '../../css/english-coach.css';

defineProps({
  seo: Object,
  settings: Object,
  stories: Array,
});

const { t, locale } = useTranslations();
</script>

<template>
  <SeoHead :seo="seo" default-title="About English Mama | Coach Background, UK Experience & Method" />

  <div class="english-coach-page">
    <SiteHeader />

    <main class="about-page-main">
      <!-- About Hero -->
      <section class="section-wrap about-hero">
        <div class="about-hero-copy">
          <span class="eyebrow">Meet Your Coach ✨ Poznaj Trenerkę</span>
          <h1>
            Hi, I'm <span class="text-pink-600">Mama Asia!</span><br>
            Your UK English Cheerleader 🇬🇧
          </h1>
          <p class="about-lead">
            Certified English coach based in London. For over 8 years, I have helped hundreds of Polish students, professionals, and expats ditch the fear of speaking and feel completely natural conversing in British English.
          </p>

          <div class="about-stat-strip">
            <div class="stat-bubble">
              <strong>8+</strong>
              <small>Years Coaching</small>
            </div>
            <div class="stat-bubble">
              <strong>500+</strong>
              <small>Polish Students</small>
            </div>
            <div class="stat-bubble">
              <strong>100%</strong>
              <small>Zero-Stress Zone</small>
            </div>
          </div>

          <div class="mt-6 flex flex-wrap gap-3">
            <Link class="button button-primary" href="/booking">
              Book a Free Trial Chat →
            </Link>
            <a href="https://wa.me/447700900077" target="_blank" class="button button-outline">
              💬 Ask on WhatsApp
            </a>
          </div>
        </div>

        <div class="about-hero-image-wrap">
          <div class="about-blob"></div>
          <img
            src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=85"
            alt="Mama Asia Coaching"
            class="about-coach-img"
          />
          <div class="about-badge-uk">
            🇬🇧 London Native Flow<br>
            <small>🇵🇱 Polish Heart & Understanding</small>
          </div>
        </div>
      </section>

      <!-- Stories strip on About Page -->
      <section class="section-wrap">
        <InstagramStoriesBar :stories="stories || []" title="Watch My Coaching Moments & Tips" />
      </section>

      <!-- Why Polish Students Choose English Mama -->
      <section class="section-wrap why-choose-section">
        <div class="text-center max-w-2xl mx-auto mb-10">
          <span class="eyebrow">Dedykowane dla Polaków</span>
          <h2 class="text-3xl font-black">Why Polish Learners Love This Coaching</h2>
          <p class="text-gray-600 mt-2 text-sm">
            I understand exactly how the Polish mind translates English, where false friends hide, and why school grammar taught in Poland makes students freeze in real life.
          </p>
        </div>

        <div class="reasons-grid">
          <div class="reason-card">
            <span class="reason-icon">🧠</span>
            <h3>No More Brain Freezing</h3>
            <p>We train your brain to react directly in English rather than translating whole Polish sentences in your head.</p>
          </div>
          <div class="reason-card">
            <span class="reason-icon">🚫</span>
            <h3>Unmasking "False Friends"</h3>
            <p>Master confusing words (actually vs aktualnie, eventually vs ewentualnie, sympathetic vs sympatyczny) effortlessly.</p>
          </div>
          <div class="reason-card">
            <span class="reason-icon">🇬🇧</span>
            <h3>Real British Culture & Slang</h3>
            <p>From polite workplace disagreement to buying a pint in a London pub — learn language people actually speak.</p>
          </div>
          <div class="reason-card">
            <span class="reason-icon">❤️</span>
            <h3>Warm, Funky & Supportive</h3>
            <p>No red pens, no harsh grades. Every session is lively, energising, and designed to make you feel capable.</p>
          </div>
        </div>
      </section>

      <!-- Credentials & Experience -->
      <section class="section-wrap credentials-section">
        <div class="credentials-card">
          <div class="cred-item">
            <span class="cred-badge">🎓</span>
            <div>
              <h4>CELTA Certified & UK Higher Education</h4>
              <p>Internationally accredited methodology adapted to adult learners and busy professionals.</p>
            </div>
          </div>
          <div class="cred-item">
            <span class="cred-badge">💼</span>
            <div>
              <h4>Corporate & IT English Specialist</h4>
              <p>Coached developers, managers, and designers for multinational interviews, presentations, and client calls.</p>
            </div>
          </div>
          <div class="cred-item">
            <span class="cred-badge">🌟</span>
            <div>
              <h4>Over 140+ 5-Star Student Reviews</h4>
              <p>Proven track record of turning shy speakers into confident, fluent communicators.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Bottom CTA Banner -->
      <section class="section-wrap text-center py-12">
        <div class="cta-bubble-box">
          <h2 class="text-2xl font-black text-ink mb-2">Ready to say hello and break the barrier?</h2>
          <p class="text-sm text-gray-600 mb-5 max-w-lg mx-auto">
            Grab a coffee or tea, book your free 20-minute chat, and let's find the best way forward together.
          </p>
          <Link class="button button-primary" href="/booking">
            Book Free Consultation Today →
          </Link>
        </div>
      </section>
    </main>

    <CartDrawer />
    <WhatsAppBubble />
    <SiteFooter />
  </div>
</template>

<style scoped>
.about-hero {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 40px;
  align-items: center;
  padding: 50px 0 30px;
}

.about-lead {
  font-size: 16px;
  line-height: 1.6;
  color: #48414e;
  font-weight: 700;
  margin: 16px 0 24px;
}

.about-stat-strip {
  display: flex;
  gap: 16px;
}

.stat-bubble {
  background: #fff8fc;
  border: 1px solid #ffd0e6;
  border-radius: 18px;
  padding: 12px 18px;
  text-align: center;
}

.stat-bubble strong {
  display: block;
  font-size: 24px;
  color: #f20b83;
  font-weight: 900;
}

.stat-bubble small {
  font-size: 11px;
  color: #726b78;
  font-weight: 700;
}

.about-hero-image-wrap {
  position: relative;
  display: flex;
  justify-content: center;
}

.about-blob {
  position: absolute;
  width: 90%;
  height: 90%;
  background: #ffdf24;
  border-radius: 40% 60% 60% 40% / 50% 40% 60% 50%;
  z-index: 1;
}

.about-coach-img {
  position: relative;
  z-index: 2;
  width: 80%;
  border-radius: 28px;
  box-shadow: 0 15px 35px rgba(0,0,0,0.12);
}

.about-badge-uk {
  position: absolute;
  bottom: -15px;
  left: 20px;
  z-index: 3;
  background: white;
  border-radius: 16px;
  padding: 10px 16px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.15);
  font-size: 13px;
  font-weight: 900;
  border: 1.5px solid #f20b83;
}

.why-choose-section {
  padding: 60px 0 40px;
}

.reasons-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.reason-card {
  background: white;
  border: 1px solid #f0e5ed;
  border-radius: 20px;
  padding: 24px 20px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.04);
  transition: transform 0.2s;
}

.reason-card:hover {
  transform: translateY(-5px);
}

.reason-icon {
  font-size: 32px;
  display: inline-block;
  margin-bottom: 12px;
}

.reason-card h3 {
  font-size: 16px;
  font-weight: 900;
  margin: 0 0 8px;
}

.reason-card p {
  font-size: 12px;
  color: #635d69;
  line-height: 1.5;
  margin: 0;
}

.credentials-card {
  background: #fff8fc;
  border: 2px dashed #ffbfe0;
  border-radius: 24px;
  padding: 30px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.cred-item {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}

.cred-badge {
  font-size: 26px;
}

.cred-item h4 {
  font-size: 14px;
  font-weight: 900;
  margin: 0 0 4px;
}

.cred-item p {
  font-size: 11px;
  color: #6b6470;
  line-height: 1.45;
  margin: 0;
}

.cta-bubble-box {
  background: linear-gradient(135deg, #fff0f8 0%, #fffbf0 100%);
  border: 1px solid #f3b9d7;
  border-radius: 24px;
  padding: 40px 24px;
}

@media(max-width: 900px) {
  .about-hero { grid-template-columns: 1fr; }
  .reasons-grid { grid-template-columns: 1fr 1fr; }
  .credentials-card { grid-template-columns: 1fr; }
}

@media(max-width: 600px) {
  .reasons-grid { grid-template-columns: 1fr; }
}
</style>
