<script setup>
import { defineAsyncComponent } from 'vue';
import { Link } from '@inertiajs/vue3';
import {
  PhBrain,
  PhArrowsLeftRight,
  PhCoffee,
  PhHandHeart,
  PhCertificate,
  PhBriefcase,
  PhStar,
  PhMagnifyingGlass,
  PhChatsCircle,
  PhTrendUp,
} from '@phosphor-icons/vue';
import SiteHeader from '../components/SiteHeader.vue';
import SiteFooter from '../components/SiteFooter.vue';
import InstagramStoriesBar from '../components/InstagramStoriesBar.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import SeoHead from '../components/SeoHead.vue';
import TopicMarquee from '../components/TopicMarquee.vue';
import { useTranslations } from '../composables/useTranslations';
import '../../css/english-coach.css';

const CartDrawer = defineAsyncComponent(() => import('../components/CartDrawer.vue'));

defineProps({
  seo: Object,
  settings: Object,
  stories: Array,
});

const { locale } = useTranslations();
const L = (en, pl) => (locale.value === 'pl' ? pl : en);

const stats = [
  { value: '8+', en: 'Years coaching', pl: 'Lat doświadczenia' },
  { value: '500+', en: 'Polish students', pl: 'Polskich uczniów' },
  { value: '140+', en: '5-star reviews', pl: 'Opinii 5★' },
];

const reasons = [
  {
    icon: PhBrain,
    en: ['No more brain freeze', 'We train your brain to react directly in English instead of translating whole Polish sentences in your head.'],
    pl: ['Koniec z blokadą', 'Uczymy mózg reagować od razu po angielsku, zamiast tłumaczyć całe zdania z polskiego.'],
  },
  {
    icon: PhArrowsLeftRight,
    en: ['Unmasking false friends', 'Master confusing pairs like actually / aktualnie, eventually / ewentualnie and sympathetic / sympatyczny.'],
    pl: ['Fałszywi przyjaciele', 'Opanuj mylące pary: actually / aktualnie, eventually / ewentualnie, sympathetic / sympatyczny.'],
  },
  {
    icon: PhCoffee,
    en: ['Real British culture', 'From polite disagreement at work to ordering in a London pub — the language people actually use.'],
    pl: ['Prawdziwa brytyjska kultura', 'Od uprzejmej dyskusji w pracy po zamówienie w londyńskim pubie — język, którego naprawdę się używa.'],
  },
  {
    icon: PhHandHeart,
    en: ['Warm & supportive', 'No red pens and no harsh grades. Every session is lively and designed to make you feel capable.'],
    pl: ['Ciepła atmosfera', 'Bez czerwonego długopisu i ocen. Każda lekcja daje energię i poczucie, że dasz radę.'],
  },
];

const method = [
  {
    icon: PhMagnifyingGlass,
    en: ['Diagnose', 'A free 20-minute call to hear you speak, find what blocks you and agree on clear goals.'],
    pl: ['Diagnoza', 'Darmowa 20-minutowa rozmowa: słucham, jak mówisz, szukamy blokad i ustalamy cele.'],
  },
  {
    icon: PhChatsCircle,
    en: ['Practise real situations', 'Meetings, interviews, small talk and travel — we rehearse the moments that matter to you.'],
    pl: ['Ćwiczymy realne sytuacje', 'Spotkania, rekrutacje, small talk i podróże — trenujemy to, co ważne dla Ciebie.'],
  },
  {
    icon: PhTrendUp,
    en: ['Build lasting confidence', 'PDF notes after every lesson and short videos between sessions keep your progress moving.'],
    pl: ['Trwała pewność siebie', 'Notatki PDF po każdej lekcji i krótkie filmy między zajęciami utrzymują postępy.'],
  },
];

const credentials = [
  {
    icon: PhCertificate,
    en: ['CELTA certified', 'Internationally accredited methodology adapted to adult learners and busy professionals.'],
    pl: ['Certyfikat CELTA', 'Międzynarodowo uznana metodyka dopasowana do dorosłych i zapracowanych.'],
  },
  {
    icon: PhBriefcase,
    en: ['Corporate & IT English', 'Developers, managers and designers coached for interviews, presentations and client calls.'],
    pl: ['Angielski korporacyjny i IT', 'Programiści, menedżerowie i projektanci przygotowani do rekrutacji, prezentacji i rozmów z klientami.'],
  },
  {
    icon: PhStar,
    en: ['Loved by students', 'A proven track record of turning shy speakers into confident communicators.'],
    pl: ['Polecana przez uczniów', 'Sprawdzony sposób na zamianę nieśmiałych osób w pewnych siebie rozmówców.'],
  },
];
</script>

<template>
  <SeoHead :seo="seo" default-title="About English Mama | Coach Background, UK Experience & Method" />

  <div class="english-coach-page">
    <SiteHeader />

    <main>
      <!-- Hero -->
      <section class="about-hero">
        <div class="about-hero-bg" aria-hidden="true"></div>
        <div class="section-wrap about-hero-grid">
          <div class="about-copy">
            <span class="eyebrow hero-in" style="--d: 0ms">{{ L('Meet your coach', 'Poznaj swoją trenerkę') }}</span>
            <h1 class="hero-in" style="--d: 80ms">
              {{ L('Hi, I’m', 'Cześć, jestem') }} <span class="hl">Mama Asia</span>.
              <span class="h1-sub">{{ L('Your UK English coach.', 'Twoja trenerka angielskiego z UK.') }}</span>
            </h1>
            <p class="about-lead hero-in" style="--d: 160ms">
              {{ L(
                'Certified English coach based in London. For over eight years I have helped Polish students, professionals and expats lose the fear of speaking and feel natural in British English.',
                'Certyfikowana trenerka angielskiego z Londynu. Od ponad ośmiu lat pomagam Polakom — studentom, profesjonalistom i emigrantom — pozbyć się strachu przed mówieniem i swobodnie używać brytyjskiego angielskiego.'
              ) }}
            </p>

            <dl class="stats hero-in" style="--d: 240ms">
              <div v-for="s in stats" :key="s.en" class="stat">
                <dt v-count-up>{{ s.value }}</dt>
                <dd>{{ L(s.en, s.pl) }}</dd>
              </div>
            </dl>

            <div class="about-actions hero-in" style="--d: 320ms">
              <Link class="button button-primary" href="/booking">{{ L('Book a free trial chat', 'Umów darmową rozmowę') }}</Link>
              <a href="https://wa.me/447700900077" target="_blank" rel="noopener noreferrer" class="button button-outline">
                {{ L('Ask on WhatsApp', 'Zapytaj na WhatsApp') }}
              </a>
            </div>
          </div>

          <div class="about-visual hero-in" style="--d: 200ms">
            <div class="photo-frame">
              <img src="/images/about-coach.jpg" alt="Mama Asia, English coach" width="506" height="900" fetchpriority="high" decoding="async" />
            </div>
            <div class="float-card fc-top">
              <span class="dot"></span>
              <div>
                <strong>{{ L('London-based', 'Z Londynu') }}</strong>
                <small>{{ L('Native-speed British English', 'Brytyjski angielski na co dzień') }}</small>
              </div>
            </div>
            <div class="float-card fc-bottom">
              <span class="dot dot-yellow"></span>
              <div>
                <strong>{{ L('Polish heart', 'Polskie serce') }}</strong>
                <small>{{ L('I know how Polish speakers think', 'Wiem, jak myślą Polacy') }}</small>
              </div>
            </div>
            <div class="signature">Mama Asia</div>
          </div>
        </div>
      </section>

      <TopicMarquee />

      <!-- Method -->
      <section class="section-wrap method">
        <div v-reveal class="section-head">
          <span class="eyebrow">{{ L('How I teach', 'Jak uczę') }}</span>
          <h2>{{ L('A simple method that gets you speaking', 'Prosta metoda, dzięki której zaczniesz mówić') }}</h2>
        </div>
        <ol class="method-list">
          <li v-for="(m, i) in method" :key="m.en[0]" v-reveal="i * 100" class="method-step">
            <span class="method-num">0{{ i + 1 }}</span>
            <span class="icon-chip is-dark"><component :is="m.icon" /></span>
            <h3>{{ L(m.en[0], m.pl[0]) }}</h3>
            <p>{{ L(m.en[1], m.pl[1]) }}</p>
          </li>
        </ol>
      </section>

      <!-- Why Polish learners -->
      <section class="why">
        <div class="section-wrap">
          <div v-reveal class="section-head centered">
            <span class="eyebrow">{{ L('Designed for Polish speakers', 'Dedykowane dla Polaków') }}</span>
            <h2>{{ L('Why Polish learners love this coaching', 'Dlaczego Polacy kochają te lekcje') }}</h2>
            <p>
              {{ L(
                'I understand exactly how the Polish mind translates English, where false friends hide and why school grammar makes students freeze in real life.',
                'Dokładnie wiem, jak Polacy tłumaczą angielski w głowie, gdzie czają się fałszywi przyjaciele i dlaczego szkolna gramatyka paraliżuje w prawdziwym życiu.'
              ) }}
            </p>
          </div>
          <div class="reasons">
            <article v-for="(r, i) in reasons" :key="r.en[0]" v-reveal="i * 80" v-spotlight class="reason-card spotlight">
              <span class="icon-chip"><component :is="r.icon" /></span>
              <h3>{{ L(r.en[0], r.pl[0]) }}</h3>
              <p>{{ L(r.en[1], r.pl[1]) }}</p>
            </article>
          </div>
        </div>
      </section>

      <!-- Credentials -->
      <section class="section-wrap creds-wrap">
        <div v-reveal class="creds">
          <div class="creds-intro">
            <span class="eyebrow eyebrow-light">{{ L('Experience', 'Doświadczenie') }}</span>
            <h2>{{ L('Qualified, experienced and on your side', 'Kwalifikacje, doświadczenie i wsparcie') }}</h2>
          </div>
          <div class="creds-list">
            <div v-for="c in credentials" :key="c.en[0]" class="cred-item">
              <span class="icon-chip is-dark"><component :is="c.icon" /></span>
              <div>
                <h4>{{ L(c.en[0], c.pl[0]) }}</h4>
                <p>{{ L(c.en[1], c.pl[1]) }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Stories -->
      <section v-reveal class="section-wrap">
        <InstagramStoriesBar :stories="stories || []" :title="L('Coaching moments & tips', 'Chwile z lekcji i porady')" />
      </section>

      <!-- CTA -->
      <section class="section-wrap cta-wrap">
        <div v-reveal class="cta-card">
          <div class="cta-glow" aria-hidden="true"></div>
          <h2>{{ L('Ready to say hello and break the barrier?', 'Gotowy/a, by przełamać barierę?') }}</h2>
          <p>
            {{ L(
              'Grab a coffee, book your free 20-minute chat and let’s find the best way forward together.',
              'Zrób sobie kawę, umów darmową 20-minutową rozmowę i razem znajdźmy najlepszą drogę.'
            ) }}
          </p>
          <div class="cta-actions">
            <Link class="button button-primary" href="/booking">{{ L('Book a free consultation', 'Umów darmową konsultację') }}</Link>
            <Link class="button cta-ghost" href="/services">{{ L('See packages', 'Zobacz pakiety') }}</Link>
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
/* Hero */
.about-hero {
  position: relative;
  overflow: hidden;
  margin-top: -80px;
  padding: 140px 0 72px;
}

.about-hero-bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(700px 420px at 85% 20%, rgba(255, 210, 31, .28), transparent 65%),
    radial-gradient(600px 400px at 10% 90%, rgba(224, 6, 122, .1), transparent 60%),
    var(--surface);
}

.about-hero-grid {
  position: relative;
  display: grid;
  grid-template-columns: 1.1fr .9fr;
  gap: 56px;
  align-items: center;
}

h1 {
  margin: 14px 0 18px;
  font-size: clamp(38px, 5.2vw, 62px);
  font-weight: 900;
  line-height: 1.02;
  letter-spacing: -2px;
}

.hl {
  background: linear-gradient(90deg, var(--pink), #ff5fae);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.h1-sub {
  display: block;
  margin-top: 8px;
  font-size: .5em;
  letter-spacing: -.8px;
  color: var(--ink-2);
}

.about-lead {
  margin: 0;
  max-width: 540px;
  font-size: 17px;
  line-height: 1.65;
  color: var(--muted);
}

.stats {
  display: flex;
  gap: 0;
  margin: 30px 0 30px;
  padding: 0;
}

.stat {
  padding: 4px 28px 4px 0;
  margin-right: 28px;
  border-right: 1px solid var(--line);
}

.stat:last-child {
  border-right: 0;
  margin-right: 0;
}

.stat dt {
  font-size: 36px;
  font-weight: 900;
  letter-spacing: -1.2px;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.stat dd {
  margin: 6px 0 0;
  font-size: 13px;
  font-weight: 700;
  color: var(--muted);
}

.about-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

/* Visual */
.about-visual {
  position: relative;
  justify-self: center;
  width: min(420px, 100%);
}

.photo-frame {
  position: relative;
  border-radius: 32px;
  overflow: hidden;
  aspect-ratio: 4 / 5;
  box-shadow: 0 40px 80px -30px rgba(23, 21, 27, .45);
  transform: rotate(2deg);
  transition: transform .8s var(--ease-out);
}

.about-visual:hover .photo-frame {
  transform: rotate(0deg) scale(1.01);
}

.photo-frame img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 15%;
}

.photo-frame::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: inset 0 0 0 8px rgba(255, 255, 255, .9);
}

.float-card {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 16px;
  background: rgba(255, 255, 255, .88);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, .9);
  box-shadow: 0 18px 40px -14px rgba(23, 21, 27, .3);
  animation: float-y 6s ease-in-out infinite alternate;
}

.float-card strong {
  display: block;
  font-size: 14px;
  font-weight: 900;
}

.float-card small {
  font-size: 12px;
  color: var(--muted);
}

.fc-top {
  top: 12%;
  left: -18%;
}

.fc-bottom {
  bottom: 14%;
  right: -14%;
  animation-delay: -3s;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--pink);
  box-shadow: 0 0 0 5px rgba(224, 6, 122, .14);
}

.dot-yellow {
  background: var(--yellow-dark);
  box-shadow: 0 0 0 5px rgba(255, 210, 31, .3);
}

@keyframes float-y {
  to { transform: translateY(-10px); }
}

.signature {
  position: absolute;
  bottom: -26px;
  left: 8%;
  font-family: 'Patrick Hand', cursive;
  font-size: 34px;
  color: var(--pink);
  transform: rotate(-6deg);
}

.hero-in {
  animation: about-in .9s var(--ease-out) both;
  animation-delay: var(--d, 0ms);
}

@keyframes about-in {
  from { opacity: 0; transform: translateY(18px); }
}

/* Section heads */
.section-head {
  max-width: 640px;
  margin-bottom: 36px;
}

.section-head.centered {
  margin-inline: auto;
  text-align: center;
}

.section-head h2 {
  margin: 10px 0 12px;
  font-size: clamp(28px, 3.6vw, 40px);
  font-weight: 900;
  line-height: 1.1;
  letter-spacing: -1.2px;
}

.section-head p {
  margin: 0;
  font-size: 15.5px;
  line-height: 1.65;
  color: var(--muted);
}

/* Method */
.method {
  padding: 96px 0 80px;
}

.method-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  counter-reset: m;
}

.method-step {
  position: relative;
  padding: 28px 26px;
  border-radius: 22px;
  background: #fff;
  border: 1px solid var(--line);
}

/* connector line between steps */
.method-step:not(:last-child)::after {
  content: "";
  position: absolute;
  top: 51px;
  right: -21px;
  width: 22px;
  height: 2px;
  background: repeating-linear-gradient(90deg, var(--pink) 0 4px, transparent 4px 8px);
}

.method-num {
  position: absolute;
  top: 24px;
  right: 24px;
  font-size: 44px;
  font-weight: 900;
  letter-spacing: -2px;
  line-height: 1;
  color: transparent;
  -webkit-text-stroke: 1.5px #e7dfe4;
}

.method-step h3 {
  margin: 20px 0 8px;
  font-size: 18px;
  font-weight: 900;
}

.method-step p {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--muted);
}

/* Why */
.why {
  padding: 88px 0;
  background: var(--surface);
  border-block: 1px solid var(--line);
}

.reasons {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.reason-card {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding: 26px 22px;
  border-radius: 20px;
  background: #fff;
  border: 1px solid var(--line);
  transition: transform .45s var(--ease-out), box-shadow .45s var(--ease-out);
}

.reason-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--shadow-lg);
}

.reason-card h3 {
  margin: 18px 0 8px;
  font-size: 16px;
  font-weight: 900;
}

.reason-card p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--muted);
}

/* Credentials */
.creds-wrap {
  padding: 88px 0 40px;
}

.creds {
  position: relative;
  overflow: hidden;
  display: grid;
  grid-template-columns: .8fr 1.2fr;
  gap: 40px;
  padding: 44px;
  border-radius: 28px;
  background: var(--ink);
  color: #fff;
}

.creds::before {
  content: "";
  position: absolute;
  width: 420px;
  height: 420px;
  left: -160px;
  bottom: -220px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(224, 6, 122, .45), transparent 70%);
}

.creds-intro {
  position: relative;
}

.eyebrow-light {
  color: var(--yellow);
}

.creds-intro h2 {
  margin: 12px 0 0;
  font-size: clamp(26px, 3vw, 34px);
  font-weight: 900;
  line-height: 1.15;
  letter-spacing: -1px;
}

.creds-list {
  position: relative;
  display: grid;
  gap: 4px;
}

.cred-item {
  display: flex;
  gap: 16px;
  padding: 16px;
  border-radius: 16px;
  transition: background-color .3s;
}

.cred-item:hover {
  background: rgba(255, 255, 255, .05);
}

.cred-item .icon-chip.is-dark {
  background: rgba(255, 255, 255, .06);
  border-color: rgba(255, 255, 255, .1);
}

.cred-item h4 {
  margin: 2px 0 4px;
  font-size: 16px;
  font-weight: 800;
}

.cred-item p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.55;
  color: rgba(255, 255, 255, .68);
}

/* CTA */
.cta-wrap {
  padding: 40px 0 96px;
}

.cta-card {
  position: relative;
  overflow: hidden;
  padding: 64px 32px;
  border-radius: 28px;
  background: var(--pink);
  color: #fff;
  text-align: center;
}

.cta-glow {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(500px 260px at 15% 0%, rgba(255, 255, 255, .22), transparent 60%),
    radial-gradient(500px 300px at 90% 110%, rgba(255, 210, 31, .35), transparent 60%);
}

.cta-card h2,
.cta-card p,
.cta-actions {
  position: relative;
}

.cta-card h2 {
  margin: 0 auto 12px;
  max-width: 640px;
  font-size: clamp(28px, 3.6vw, 42px);
  font-weight: 900;
  line-height: 1.1;
  letter-spacing: -1.2px;
}

.cta-card p {
  margin: 0 auto 26px;
  max-width: 520px;
  font-size: 16px;
  line-height: 1.6;
  color: rgba(255, 255, 255, .9);
}

.cta-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
}

.cta-card .button-primary {
  background: var(--ink);
}

.cta-ghost {
  background: rgba(255, 255, 255, .14);
  color: #fff;
  border: 1.5px solid rgba(255, 255, 255, .5);
}

.cta-ghost:hover {
  background: #fff;
  color: var(--pink);
}

/* Responsive */
@media (max-width: 1050px) {
  .reasons {
    grid-template-columns: repeat(2, 1fr);
  }

  .fc-top {
    left: -6%;
  }

  .fc-bottom {
    right: -4%;
  }
}

@media (max-width: 900px) {
  .about-hero-grid,
  .creds {
    grid-template-columns: 1fr;
  }

  .method-list {
    grid-template-columns: 1fr;
  }

  .method-step:not(:last-child)::after {
    display: none;
  }

  .about-visual {
    margin-top: 12px;
  }
}

@media (max-width: 600px) {
  .about-hero {
    padding: 120px 0 64px;
    margin-top: -76px;
  }

  .reasons {
    grid-template-columns: 1fr;
  }

  .stat {
    padding-right: 16px;
    margin-right: 16px;
  }

  .stat dt {
    font-size: 28px;
  }

  .creds {
    padding: 28px 20px;
  }

  .fc-top {
    left: -2%;
    top: 6%;
  }

  .fc-bottom {
    right: -2%;
  }

  .float-card small {
    display: none;
  }
}
</style>
