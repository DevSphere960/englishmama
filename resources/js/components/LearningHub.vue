<script setup>
import { computed, ref } from 'vue';
import { Link } from '@inertiajs/vue3';
import { useTranslations } from '../composables/useTranslations';
import { useCart } from '../composables/useCart';

const props = defineProps({
  tabs: {
    type: Array,
    default: () => [],
  },
});

const { t, locale } = useTranslations();
const { addToCart } = useCart();
const activeTab = ref('listening');
const selectedTab = computed(() => props.tabs.find(tab => tab.id === activeTab.value) || props.tabs[0]);

const handleMaterialAction = (material) => {
  if (material.price === 'Free' || material.price == 0) {
    window.open(material.file_url || material.href || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', '_blank');
  } else {
    addToCart({
      id: 'mat-' + material.id,
      name: locale.value === 'pl' && material.title_pl ? material.title_pl : material.title,
      price: Number(material.price.toString().replace(/[^0-9.]/g, '')),
      type: 'PDF',
      category: material.category || activeTab.value,
      icon: '📄',
    });
  }
};
</script>

<template>
  <section id="learning" class="learning-section section-wrap">
    <div class="learning-intro">
      <span class="eyebrow">{{ t('hub.eyebrow') }}</span>
      <h2>
        English Mama's<br>
        <span>Learning Hub 📚</span>
      </h2>
      <p>{{ t('hub.desc') }}</p>
      <div class="learning-doodle">
        🎧 <span>Zero Stress<br>Learning!</span>
      </div>
    </div>

    <div class="learning-content">
      <div class="learning-tabs" role="tablist" aria-label="Learning material categories">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="activeTab === tab.id"
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          <span>{{ tab.icon }}</span>{{ tab.label }}
        </button>
      </div>

      <div v-if="selectedTab" class="material-grid">
        <article
          v-for="material in selectedTab.materials"
          :key="material.id"
          class="material-card"
        >
          <Link :href="`/material/${material.slug}`" class="pdf-icon block text-center">
            {{ material.type === 'PDF' || !material.type ? 'PDF' : material.type }}
          </Link>
          <div class="material-info">
            <Link :href="`/material/${material.slug}`" class="hover:text-pink-600 transition-colors">
              <h3 class="font-black text-ink">{{ locale === 'pl' && material.title_pl ? material.title_pl : material.title }}</h3>
            </Link>
            <p>{{ material.level }} · {{ material.type || 'PDF' }} <span v-if="material.free_preview_text" class="text-[10px] text-green-700 font-bold ml-1">✓ Sample Inside</span></p>
          </div>
          <div class="material-bottom flex items-center justify-between gap-2">
            <strong>
              {{ material.price === 'Free' || material.price == 0 ? 'Free' : (typeof material.price === 'number' ? `£${material.price.toFixed(2)}` : material.price) }}
            </strong>
            <div class="flex gap-1">
              <Link :href="`/material/${material.slug}`" class="button button-outline button-tiny text-xs">
                Preview 👁️
              </Link>
              <button
                class="button button-primary button-tiny"
                type="button"
                @click="handleMaterialAction(material)"
              >
                {{ (material.price === 'Free' || material.price == 0) ? 'Get 📥' : 'Cart 🛒' }}
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.learning-section {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 45px;
  align-items: center;
  padding-bottom: 90px;
}
</style>
