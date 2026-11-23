<script setup>
import { ref } from 'vue';
import { Link } from '@inertiajs/vue3';
import SiteHeader from '../components/SiteHeader.vue';
import SiteFooter from '../components/SiteFooter.vue';
import ServicesPackages from '../components/ServicesPackages.vue';
import InstagramStoriesBar from '../components/InstagramStoriesBar.vue';
import CartDrawer from '../components/CartDrawer.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import SeoHead from '../components/SeoHead.vue';
import SectionTitle from '../components/SectionTitle.vue';
import { useCart } from '../composables/useCart';
import { useTranslations } from '../composables/useTranslations';
import '../../css/english-coach.css';

const props = defineProps({
  packages: Array,
  materials: Array,
  seo: Object,
  settings: Object,
  stories: Array,
});

const { t, locale } = useTranslations();
const { addToCart } = useCart();

const downloadOrBuyMaterial = (mat) => {
  if (mat.price == 0) {
    window.open(mat.file_url || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', '_blank');
  } else {
    addToCart({
      id: 'mat-' + mat.id,
      name: locale.value === 'pl' && mat.title_pl ? mat.title_pl : mat.title,
      price: Number(mat.price),
      type: 'PDF',
      category: mat.category,
      icon: '📄',
    });
  }
};
</script>

<template>
  <SeoHead :seo="seo" default-title="Lesson Packages & Pricing | 1-to-1, Group & Business English" />

  <div class="english-coach-page">
    <SiteHeader />

    <main class="py-8">
      <!-- Stories Bar -->
      <div class="section-wrap">
        <InstagramStoriesBar :stories="stories || []" title="Student Favourites & Video Reels" />
      </div>

      <!-- Packages Section with Add to Cart Filter -->
      <ServicesPackages :packages="packages || []" :show-filters="true" />

      <!-- Digital Learning Materials & PDF Shop Section -->
      <section class="section-wrap py-12">
        <SectionTitle
          eyebrow="Self-Paced Resources & Cheat Sheets"
          title="Digital Worksheets & Guides 📄"
          description="Download instantly to study on your tablet or print out at home."
          centered
        />

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          <div
            v-for="mat in (materials || [])"
            :key="mat.id"
            class="material-shop-card"
          >
            <Link :href="`/material/${mat.slug}`" class="material-img-wrap block">
              <img :src="mat.preview_image || 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=400&q=80'" :alt="mat.title" />
              <span class="type-tag">{{ mat.type || 'PDF' }}</span>
            </Link>
            <div class="p-4 flex flex-col flex-1">
              <div class="flex justify-between items-center text-xs text-gray-500 mb-1">
                <span>{{ mat.category?.toUpperCase() }}</span>
                <span class="font-bold text-pink-600">{{ mat.level }}</span>
              </div>
              <Link :href="`/material/${mat.slug}`">
                <h3 class="text-sm font-black mb-2 text-ink hover:text-pink-600 transition-colors">
                  {{ locale === 'pl' && mat.title_pl ? mat.title_pl : mat.title }}
                </h3>
              </Link>
              <p class="text-xs text-gray-600 mb-4 flex-1 line-clamp-2">
                {{ locale === 'pl' && mat.description_pl ? mat.description_pl : mat.description }}
              </p>
              <div class="flex items-center justify-between pt-3 border-t border-gray-100 gap-2">
                <span class="text-base font-black text-ink">
                  {{ Number(mat.price) === 0 ? 'FREE' : `£${Number(mat.price).toFixed(2)}` }}
                </span>
                <div class="flex gap-1">
                  <Link :href="`/material/${mat.slug}`" class="button button-outline button-tiny text-xs">
                    Preview 👁️
                  </Link>
                  <button
                    class="button button-primary button-tiny"
                    type="button"
                    @click="downloadOrBuyMaterial(mat)"
                  >
                    {{ Number(mat.price) === 0 ? 'Get 📥' : 'Cart 🛒' }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- FAQ Section -->
      <section class="section-wrap py-12">
        <SectionTitle
          eyebrow="Frequently Asked Questions"
          title="Got Questions Before You Start?"
          centered
        />
        <div class="max-w-3xl mx-auto mt-8 grid gap-4">
          <div class="faq-item">
            <h4>Jak wyglądają lekcje online? / How do online classes work?</h4>
            <p>Spotykamy się przez Zoom lub Google Meet. Lekcje są w 100% interaktywne — rozmawiamy, słuchamy, korygujemy wymowę w przyjaznej atmosferze. Po każdej lekcji otrzymujesz notatki w PDF.</p>
          </div>
          <div class="faq-item">
            <h4>Co jeśli muszę przełożyć lekcję? / Can I reschedule?</h4>
            <p>Oczywiście! Wystarczy dać znać 24 godziny przed terminem na WhatsApp, a bez problemu znajdziemy nowy dogodny slot.</p>
          </div>
          <div class="faq-item">
            <h4>Jakie metody płatności są dostępne? / Payment methods?</h4>
            <p>Obsługujemy bezpieczne płatności kartą debetową/kredytową przez Stripe oraz natychmiastowe transakcje PayPal.</p>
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
.material-shop-card {
  background: white;
  border: 1px solid #f0e5ed;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0,0,0,0.04);
  display: flex;
  flex-direction: column;
  transition: transform 0.2s;
}

.material-shop-card:hover {
  transform: translateY(-5px);
}

.material-img-wrap {
  height: 140px;
  position: relative;
  overflow: hidden;
}

.material-img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.type-tag {
  position: absolute;
  top: 10px;
  right: 10px;
  background: #f20b83;
  color: white;
  font-size: 9px;
  font-weight: 900;
  padding: 3px 8px;
  border-radius: 12px;
}

.faq-item {
  background: #fff8fc;
  border: 1px solid #ffd0e6;
  border-radius: 16px;
  padding: 18px 22px;
}

.faq-item h4 {
  font-size: 15px;
  font-weight: 900;
  color: #17151b;
  margin: 0 0 6px;
}

.faq-item p {
  font-size: 13px;
  color: #554e5b;
  margin: 0;
  line-height: 1.5;
}
</style>
