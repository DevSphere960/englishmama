<script setup>
import { computed, ref } from 'vue'
import SectionTitle from './SectionTitle.vue'

const props = defineProps({ tabs: { type: Array, default: () => [] } })
const activeTab = ref('listening')
const selectedTab = computed(() => props.tabs.find(tab => tab.id === activeTab.value) || props.tabs[0])
</script>

<template>
  <section id="learning" class="learning-section section-wrap">
    <div class="learning-intro">
      <span class="eyebrow">Learn a little every day</span>
      <h2>Your English<br><span>Learning Hub</span></h2>
      <p>Explore practical resources made to help you listen, learn new words and speak with confidence.</p>
      <div class="learning-doodle">🎧 <span>Learn at<br>your pace!</span></div>
    </div>
    <div class="learning-content">
      <div class="learning-tabs" role="tablist" aria-label="Learning material categories">
        <button v-for="tab in tabs" :key="tab.id" type="button" role="tab" :aria-selected="activeTab === tab.id" :class="{ active: activeTab === tab.id }" @click="activeTab = tab.id">
          <span>{{ tab.icon }}</span>{{ tab.label }}
        </button>
      </div>
      <div v-if="selectedTab" class="material-grid">
        <article v-for="material in selectedTab.materials" :key="material.id" class="material-card">
          <div class="pdf-icon">PDF</div>
          <div class="material-info"><h3>{{ material.title }}</h3><p>{{ material.level }} · {{ material.type }}</p></div>
          <div class="material-bottom"><strong>{{ material.price }}</strong><a :href="material.href" class="button button-primary button-tiny">{{ material.price === 'Free' ? 'Get PDF' : 'View in shop' }} →</a></div>
        </article>
      </div>
      <p class="demo-note">Demo resources only — connect these cards to your real downloadable files and shop products.</p>
    </div>
  </section>
</template>
