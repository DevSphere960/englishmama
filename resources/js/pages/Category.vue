<script setup>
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
  title: props.categorySlug?.toUpperCase() + ' English',
  title_pl: props.categorySlug?.toUpperCase() + ' Angielski',
  icon: '⭐',
  desc: 'Focused learning materials and live lessons with English Mama.',
  desc_pl: 'Dedykowane materiały i lekcje na żywo z English Mama.',
};

const downloadOrBuy = (mat) => {
  if (mat.price == 0) {
    window.open(mat.file_url || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', '_blank');
  } else {
    addToCart({
      id: 'mat-' + mat.id,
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
          <span class="eyebrow">Category Detail · Dział Tematyczny</span>
          <h1 class="text-3xl md:text-4xl font-black text-ink mt-1">
            {{ locale === 'pl' && currentCat.title_pl ? currentCat.title_pl : currentCat.title }}
          </h1>
          <p class="text-sm text-gray-700 mt-2 max-w-2xl">
            {{ locale === 'pl' && currentCat.desc_pl ? currentCat.desc_pl : currentCat.desc }}
          </p>
        </div>
      </section>

      <!-- Instagram Section on every detail page of category (User Requirement!) -->
      <section class="section-wrap">
        <InstagramStoriesBar
          :stories="stories || []"
          :current-category="categorySlug"
          :title="`${currentCat.icon} ${locale === 'pl' ? 'Relacje & Rolki w tej kategorii' : 'Instagram Stories in this Category'}`"
        />
      </section>

      <!-- Packages in this Category -->
      <section v-if="packages && packages.length > 0" class="section-wrap mb-12">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-2xl font-black text-ink">Lesson Packages Available</h2>
          <Link href="/services" class="text-xs font-bold text-pink-600 underline">View all packages →</Link>
        </div>
        <ServicesPackages :packages="packages" :show-filters="false" />
      </section>

      <!-- Worksheets & PDFs in this Category -->
      <section v-if="materials && materials.length > 0" class="section-wrap py-6">
        <h2 class="text-2xl font-black text-ink mb-6">Worksheets & Practice Guides</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            v-for="mat in materials"
            :key="mat.id"
            class="cat-mat-card"
          >
            <div class="flex items-start gap-3">
              <div class="cat-mat-icon">📄</div>
              <div>
                <span class="text-xs font-bold text-pink-600">{{ mat.level }} · PDF</span>
                <h3 class="text-sm font-black mt-1">{{ locale === 'pl' && mat.title_pl ? mat.title_pl : mat.title }}</h3>
                <p class="text-xs text-gray-600 mt-1">{{ locale === 'pl' && mat.description_pl ? mat.description_pl : mat.description }}</p>
              </div>
            </div>
            <div class="flex justify-between items-center mt-4 pt-3 border-t border-gray-100">
              <span class="text-sm font-black">{{ Number(mat.price) === 0 ? 'FREE' : `£${Number(mat.price).toFixed(2)}` }}</span>
              <button class="button button-primary button-tiny" type="button" @click="downloadOrBuy(mat)">
                {{ Number(mat.price) === 0 ? 'Download 📥' : 'Add to Cart 🛒' }}
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Call to Action -->
      <section class="section-wrap py-10 text-center">
        <div class="cta-strip-box">
          <h3 class="text-xl font-black text-ink">Want to practice {{ currentCat.title }} 1-on-1?</h3>
          <p class="text-xs text-gray-600 mt-1 mb-4">Book your free 20-minute consultation with Mama Asia today.</p>
          <Link href="/booking" class="button button-primary">
            Book Free Trial Session →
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

.cat-mat-card {
  background: white;
  border: 1px solid #f0e5ed;
  border-radius: 18px;
  padding: 18px;
  box-shadow: 0 8px 20px rgba(0,0,0,0.04);
}

.cat-mat-icon {
  width: 38px;
  height: 44px;
  background: #fff0f8;
  color: #f20b83;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-size: 18px;
  flex-shrink: 0;
}

.cta-strip-box {
  background: #fff8fc;
  border: 1px solid #f1d3e3;
  border-radius: 20px;
  padding: 30px 20px;
}

@media(max-width: 650px) {
  .category-hero-banner {
    flex-direction: column;
    text-align: center;
  }
}
</style>
