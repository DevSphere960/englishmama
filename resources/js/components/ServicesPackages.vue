<script setup>
import { ref, computed } from 'vue';
import { Link } from '@inertiajs/vue3';
import { useTranslations } from '../composables/useTranslations';
import { useCart } from '../composables/useCart';
import {
  PhCheck as Check,
} from '@phosphor-icons/vue';
import SectionTitle from './SectionTitle.vue';
import { categoryIcon, plain } from '../lib/ui';

const props = defineProps({
  packages: {
    type: Array,
    default: () => [],
  },
  showFilters: {
    type: Boolean,
    default: true,
  },
});

const { t, locale } = useTranslations();
const { addToCart } = useCart();

const selectedCategory = ref('all');
const selectedLevel = ref('all');
const maxPrice = ref(60);
const addedId = ref(null);

const categories = [
  { id: 'all', labelKey: 'services.filter_all' },
  { id: '1-to-1', labelKey: 'services.filter_1to1' },
  { id: 'group', labelKey: 'services.filter_group' },
  { id: 'conversational', labelKey: 'services.filter_conversational' },
  { id: 'business', labelKey: 'services.filter_business' },
];

const levels = ['all', 'A1-A2', 'A2-B2', 'B1-B2', 'B2-C1', 'All levels'];

const filteredPackages = computed(() => {
  return props.packages.filter(item => {
    const matchesCategory = selectedCategory.value === 'all' || item.category === selectedCategory.value;
    const matchesLevel = selectedLevel.value === 'all' || item.level === selectedLevel.value;
    const matchesPrice = Number(item.price) <= maxPrice.value;
    return matchesCategory && matchesLevel && matchesPrice;
  });
});

const handleAddToCart = (pkg) => {
  addToCart({
    id: pkg.id,
    slug: pkg.slug,
    name: locale.value === 'pl' && pkg.name_pl ? pkg.name_pl : pkg.name,
    price: Number(pkg.price),
    currency: pkg.currency || 'GBP',
    unit: pkg.unit,
    category: pkg.category,
    icon: pkg.icon,
    image: pkg.image_url,
  });
  addedId.value = pkg.id;
  setTimeout(() => {
    addedId.value = null;
  }, 1500);
};
</script>

<template>
  <section id="services" class="services-section section-wrap">
    <SectionTitle
      v-reveal
      :eyebrow="t('services.eyebrow')"
      :title="t('services.title')"
      :description="t('services.desc')"
      centered
    />

    <!-- Filter Bar (Requirement: Add to cart filter must be present) -->
    <div v-if="showFilters" v-reveal class="package-filters-box">
      <!-- Category Tabs -->
      <div class="category-filter-tabs">
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          class="cat-filter-btn"
          :class="{ active: selectedCategory === cat.id }"
          @click="selectedCategory = cat.id"
        >
          {{ t(cat.labelKey) }}
        </button>
      </div>

      <!-- Secondary Filters: Level & Price Slider -->
      <div class="secondary-filters-row">
        <div class="level-select-wrap">
          <label for="pkg-level" class="filter-label">{{ t('services.filter_level') }}</label>
          <select id="pkg-level" v-model="selectedLevel" class="level-dropdown">
            <option value="all">{{ locale === 'pl' ? 'Wszystkie poziomy' : 'Any level' }}</option>
            <option v-for="lvl in levels.filter(l => l !== 'all')" :key="lvl" :value="lvl">
              {{ lvl }}
            </option>
          </select>
        </div>

        <div class="price-slider-wrap">
          <label for="pkg-price" class="filter-label">{{ locale === 'pl' ? 'Maks. cena' : 'Max price' }}: <strong>£{{ maxPrice }}</strong></label>
          <input
            id="pkg-price"
            v-model.number="maxPrice"
            type="range"
            min="15"
            max="60"
            step="1"
            class="price-slider"
          />
        </div>

        <button
          v-if="selectedCategory !== 'all' || selectedLevel !== 'all' || maxPrice < 60"
          type="button"
          class="reset-filter-btn"
          @click="selectedCategory = 'all'; selectedLevel = 'all'; maxPrice = 60"
        >
          {{ locale === 'pl' ? 'Wyczyść filtry' : 'Reset filters' }}
        </button>
      </div>
    </div>

    <!-- Package Cards Grid -->
    <div id="shop" class="package-grid">
      <article
        v-for="(item, pIdx) in filteredPackages"
        :key="item.id"
        v-reveal="pIdx * 80"
        v-spotlight
        class="package-card spotlight"
        :class="{ featured: item.featured }"
      >
        <span v-if="item.featured" class="popular-label">{{ locale === 'pl' ? 'ULUBIONY PAKIET' : 'STUDENT FAVOURITE' }}</span>
        <div class="package-top-bar">
          <span class="icon-chip" :class="{ 'is-dark': item.featured }"><component :is="categoryIcon(item.category)" /></span>
          <span class="level-pill">{{ item.level }}</span>
        </div>

        <h3>{{ plain(locale === 'pl' && item.name_pl ? item.name_pl : item.name) }}</h3>
        <p>{{ plain(locale === 'pl' && item.description_pl ? item.description_pl : item.description) }}</p>

        <div class="package-price">
          £{{ Number(item.price).toFixed(0) }}
          <small>{{ item.unit }}</small>
        </div>

        <!-- Features list -->
        <ul>
          <li v-for="(feat, idx) in (locale === 'pl' && item.features_pl ? item.features_pl : item.features)" :key="idx">
            <Check /> <span>{{ plain(feat) }}</span>
          </li>
        </ul>

        <!-- Card Actions -->
        <div class="card-action-buttons">
          <button
            class="button button-primary add-cart-btn"
            type="button"
            @click="handleAddToCart(item)"
          >
            <template v-if="addedId === item.id">{{ locale === 'pl' ? 'Dodano!' : 'Added to cart' }}</template>
            <template v-else>{{ t('services.add_to_cart') }}</template>
          </button>

          <Link
            :href="`/package/${item.slug}`"
            class="details-link"
          >
            {{ t('services.view_details').replace(' →', '') }}
          </Link>
        </div>
      </article>
    </div>

    <div v-if="filteredPackages.length === 0" class="no-packages-found">
      <p>{{ locale === 'pl' ? 'Brak pakietów spełniających kryteria.' : 'No lesson packages match these filters.' }}</p>
      <button class="button button-outline button-small mt-2" type="button" @click="selectedCategory = 'all'; selectedLevel = 'all'; maxPrice = 60">
        {{ locale === 'pl' ? 'Pokaż wszystkie pakiety' : 'Show all packages' }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.package-filters-box {
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-sm);
  border-radius: 20px;
  padding: 16px 20px;
  margin-bottom: 28px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.category-filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cat-filter-btn {
  background: white;
  border: 1.5px solid var(--line);
  border-radius: 30px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 800;
  color: var(--ink-2);
  cursor: pointer;
  transition: background-color .25s var(--ease-out), color .2s, border-color .2s, box-shadow .25s;
}

.cat-filter-btn:hover {
  border-color: var(--pink);
  color: var(--pink);
}

.cat-filter-btn.active {
  background: var(--ink);
  color: white;
  border-color: var(--ink);
  box-shadow: 0 8px 18px rgba(23, 21, 27, .18);
}

.filter-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 800;
  color: var(--ink-2);
}

.secondary-filters-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
}

.level-select-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.level-dropdown {
  padding: 7px 12px;
  border-radius: 12px;
  border: 1.5px solid var(--line);
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  background: white;
  cursor: pointer;
}

.level-dropdown:focus {
  border-color: var(--pink);
}

.price-slider-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.price-slider {
  accent-color: var(--pink);
  cursor: pointer;
}

.reset-filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: 0;
  color: var(--pink);
  font-size: 12.5px;
  font-weight: 800;
  cursor: pointer;
  margin-left: auto;
}

.reset-filter-btn:hover svg {
  transform: rotate(-180deg);
}

.reset-filter-btn svg {
  transition: transform .4s var(--ease-out);
}

.package-top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.level-pill {
  background: var(--surface);
  color: var(--ink-2);
  font-size: 11px;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 12px;
  border: 1px solid var(--line);
}

.card-action-buttons {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.add-cart-btn {
  width: 100%;
  font-size: 12px;
  padding: 12px;
}

.details-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 4px;
  font-size: 12px;
  font-weight: 800;
  color: var(--muted);
  text-decoration: none;
  transition: color 0.2s;
}

.details-link svg {
  transition: transform .25s var(--ease-out);
}

.details-link:hover {
  color: var(--pink);
}

.details-link:hover svg {
  transform: translateX(3px);
}

.no-packages-found {
  text-align: center;
  padding: 40px;
  color: var(--muted);
}
</style>
