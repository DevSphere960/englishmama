<script setup>
import { ref } from 'vue';
import { useTranslations } from '../composables/useTranslations';
import InstagramStoryViewer from './InstagramStoryViewer.vue';

const props = defineProps({
  stories: {
    type: Array,
    default: () => [],
  },
  currentCategory: {
    type: String,
    default: 'all',
  },
  title: {
    type: String,
    default: '',
  },
});

const { t, locale } = useTranslations();
const activeStoryIndex = ref(null);

const openStory = (index) => {
  activeStoryIndex.value = index;
};

const closeStory = () => {
  activeStoryIndex.value = null;
};
</script>

<template>
  <div class="insta-stories-container">
    <div class="stories-header">
      <div class="stories-title-wrap">
        <span class="insta-gradient-badge">
          <span class="insta-icon">📷</span> {{ t('stories.eyebrow') }}
        </span>
        <h3 class="stories-title">
          {{ title || t('stories.title') }}
          <span class="live-dot"></span>
        </h3>
      </div>
      <span class="stories-hint">{{ t('stories.desc') }}</span>
    </div>

    <!-- Instagram Round Stories Carousel -->
    <div class="stories-scroll-track">
      <div
        v-for="(story, index) in stories"
        :key="story.id"
        class="story-bubble-wrap"
        @click="openStory(index)"
      >
        <div class="story-ring" :class="{ 'is-trending': story.is_trending }">
          <div class="story-avatar">
            <img :src="story.thumbnail_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80'" :alt="story.title" />
            <span class="type-badge" :class="story.type">
              {{ story.type === 'video' ? '▶' : 'PDF' }}
            </span>
          </div>
        </div>

        <div class="story-label-box">
          <span v-if="story.is_trending" class="trending-pill">🔥 {{ t('stories.trending') }}</span>
          <span class="story-label">{{ locale === 'pl' && story.title_pl ? story.title_pl : story.title }}</span>
        </div>
      </div>

      <!-- Add Story / Ask Mama button -->
      <a href="#contact" class="story-bubble-wrap ask-bubble">
        <div class="story-ring ask-ring">
          <div class="story-avatar ask-avatar">
            <span>＋</span>
          </div>
        </div>
        <div class="story-label-box">
          <span class="story-label font-bold text-pink-600">{{ t('stories.have_request') }}</span>
        </div>
      </a>
    </div>

    <!-- Fullscreen Instagram Story Viewer -->
    <InstagramStoryViewer
      v-if="activeStoryIndex !== null"
      :stories="stories"
      :initial-index="activeStoryIndex"
      @close="closeStory"
    />
  </div>
</template>

<style scoped>
.insta-stories-container {
  margin: 25px 0 35px;
  padding: 18px 24px;
  background: linear-gradient(135deg, #fff5fa 0%, #fffbf0 50%, #f6f0ff 100%);
  border-radius: 28px;
  border: 1px solid rgba(242, 11, 131, 0.12);
  box-shadow: 0 10px 30px rgba(242, 11, 131, 0.05);
}

.stories-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 18px;
}

.stories-title-wrap {
  display: flex;
  align-items: center;
  gap: 12px;
}

.insta-gradient-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888);
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.5px;
}

.stories-title {
  font-size: 20px;
  font-weight: 900;
  color: #17151b;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.live-dot {
  width: 8px;
  height: 8px;
  background-color: #f20b83;
  border-radius: 50%;
  animation: pulse-ring 1.5s infinite;
}

@keyframes pulse-ring {
  0% { transform: scale(0.9); opacity: 0.8; }
  50% { transform: scale(1.4); opacity: 1; }
  100% { transform: scale(0.9); opacity: 0.8; }
}

.stories-hint {
  font-size: 12px;
  font-weight: 700;
  color: #7b7482;
}

.stories-scroll-track {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  overflow-x: auto;
  padding: 6px 4px 14px;
  scrollbar-width: thin;
  scrollbar-color: #f20b83 transparent;
}

.stories-scroll-track::-webkit-scrollbar {
  height: 6px;
}
.stories-scroll-track::-webkit-scrollbar-thumb {
  background: #f20b83;
  border-radius: 10px;
}

.story-bubble-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 90px;
  flex: 0 0 90px;
  cursor: pointer;
  transition: transform 0.25s ease;
  user-select: none;
}

.story-bubble-wrap:hover {
  transform: translateY(-4px) scale(1.04);
}

.story-ring {
  width: 76px;
  height: 76px;
  border-radius: 50%;
  padding: 3px;
  background: linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 14px rgba(220, 39, 67, 0.25);
  position: relative;
}

.story-ring.is-trending {
  background: linear-gradient(135deg, #ff0055, #ff5500, #ffcc00, #ff007f);
  animation: rotate-gradient 3s linear infinite;
  box-shadow: 0 0 16px rgba(242, 11, 131, 0.4);
}

@keyframes rotate-gradient {
  0% { filter: hue-rotate(0deg); }
  100% { filter: hue-rotate(360deg); }
}

.story-avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 2px solid #ffffff;
  overflow: hidden;
  position: relative;
  background: #eee;
}

.story-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.type-badge {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  text-align: center;
  font-size: 9px;
  font-weight: 900;
  color: white;
  background: rgba(0, 0, 0, 0.7);
  padding: 1px 0;
  backdrop-filter: blur(2px);
}

.type-badge.pdf {
  background: #f20b83;
}

.story-label-box {
  margin-top: 8px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.trending-pill {
  font-size: 9px;
  font-weight: 900;
  background: #ffdf24;
  color: #17151b;
  padding: 1px 6px;
  border-radius: 12px;
  white-space: nowrap;
}

.story-label {
  font-size: 11px;
  font-weight: 700;
  color: #2b2531;
  line-height: 1.25;
  text-align: center;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.ask-ring {
  background: #f1e9f0;
  box-shadow: none;
}

.ask-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  color: #f20b83;
  font-size: 26px;
  font-weight: 900;
}
</style>
