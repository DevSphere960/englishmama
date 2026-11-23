<script setup>
import { ref, computed } from 'vue';
import { Link } from '@inertiajs/vue3';
import { useTranslations } from '../composables/useTranslations';
import { useCart } from '../composables/useCart';
import SectionTitle from './SectionTitle.vue';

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
      :eyebrow="t('services.eyebrow')"
      :title="t('services.title')"
      :description="t('services.desc')"
      centered
    />

    <!-- Filter Bar (Requirement: Add to cart filter must be present) -->
    <div v-if="showFilters" class="package-filters-box">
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
          <label class="text-xs font-extrabold text-gray-700">{{ t('services.filter_level') }}</label>
          <select v-model="selectedLevel" class="level-dropdown">
            <option value="all">Any Level (Wszystkie)</option>
            <option v-for="lvl in levels.filter(l => l !== 'all')" :key="lvl" :value="lvl">
              {{ lvl }}
            </option>
          </select>
        </div>

        <div class="price-slider-wrap">
          <span class="text-xs font-extrabold text-gray-700">Max Price: <strong>£{{ maxPrice }}</strong></span>
          <input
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
          Reset Filters ↺
        </button>
      </div>
    </div>

    <!-- Package Cards Grid -->
    <div id="shop" class="package-grid">
      <article
        v-for="item in filteredPackages"
        :key="item.id"
        class="package-card"
        :class="{ featured: item.featured }"
      >
        <span v-if="item.featured" class="popular-label">STUDENT FAVOURITE ★</span>
        <div class="package-top-bar">
          <div class="package-icon">{{ item.icon || '👩‍🏫' }}</div>
          <span class="level-pill">{{ item.level }}</span>
        </div>

        <h3>{{ locale === 'pl' && item.name_pl ? item.name_pl : item.name }}</h3>
        <p>{{ locale === 'pl' && item.description_pl ? item.description_pl : item.description }}</p>

        <div class="package-price">
          £{{ Number(item.price).toFixed(0) }}
          <small>{{ item.unit }}</small>
        </div>

        <!-- Features list -->
        <ul>
          <li v-for="(feat, idx) in (locale === 'pl' && item.features_pl ? item.features_pl : item.features)" :key="idx">
            ✓ {{ feat }}
          </li>
        </ul>

        <!-- Card Actions -->
        <div class="card-action-buttons">
          <button
            class="button button-primary add-cart-btn"
            type="button"
            @click="handleAddToCart(item)"
          >
            {{ addedId === item.id ? '✓ Added to Cart!' : t('services.add_to_cart') }}
          </button>

          <Link
            :href="`/package/${item.slug}`"
            class="details-link"
          >
            {{ t('services.view_details') }}
          </Link>
        </div>
      </article>
    </div>

    <div v-if="filteredPackages.length === 0" class="no-packages-found">
      <p>No lesson packages found matching these filter criteria.</p>
      <button class="button button-outline button-small mt-2" type="button" @click="selectedCategory = 'all'; selectedLevel = 'all'; maxPrice = 60">
        Show All Packages
      </button>
    </div>
  </section>
</template>

<style scoped>
.package-filters-box {
  background: #fff8fc;
  border: 1px solid #f2dbe9;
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
  border: 1px solid #e7d8e4;
  border-radius: 30px;
  padding: 8px 16px;
  font-size: 12px;
  font-weight: 800;
  color: #3b3442;
  cursor: pointer;
  transition: all 0.2s;
}

.cat-filter-btn:hover {
  border-color: #f20b83;
  color: #f20b83;
}

.cat-filter-btn.active {
  background: #f20b83;
  color: white;
  border-color: #f20b83;
  box-shadow: 0 4px 12px rgba(242, 11, 131, 0.25);
}

.secondary-filters-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
  padding-top: 10px;
  border-top: 1px solid #ebdbe6;
}

.level-select-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.level-dropdown {
  padding: 6px 12px;
  border-radius: 12px;
  border: 1px solid #ddd;
  font-size: 12px;
  font-weight: 700;
  background: white;
  outline: none;
}

.price-slider-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.price-slider {
  accent-color: #f20b83;
  cursor: pointer;
}

.reset-filter-btn {
  background: none;
  border: 0;
  color: #f20b83;
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
  text-decoration: underline;
  margin-left: auto;
}

.package-top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.level-pill {
  background: #fff0f8;
  color: #f20b83;
  font-size: 10px;
  font-weight: 900;
  padding: 3px 8px;
  border-radius: 12px;
  border: 1px solid #ffcae3;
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
  font-size: 11px;
  font-weight: 800;
  color: #7b7482;
  text-align: center;
  text-decoration: none;
  transition: color 0.2s;
}

.details-link:hover {
  color: #f20b83;
}

.no-packages-found {
  text-align: center;
  padding: 40px;
  color: #666;
}
</style>
