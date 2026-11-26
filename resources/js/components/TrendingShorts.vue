<script setup>
import { ref } from 'vue';
import SectionTitle from './SectionTitle.vue';

defineProps({ videos: { type: Array, default: () => [] } });
const activeVideo = ref(null);
const closeVideo = () => {
    activeVideo.value = null;
};
</script>

<template>
    <section id="shorts" class="shorts-section section-wrap">
        <div class="shorts-heading">
            <div>
                <span class="eyebrow">Fresh, fun & snackable</span>
                <h2>Trending <span>Shorts</span><i></i></h2>
                <p>
                    Quick English tips you can watch, save and practise anytime.
                </p>
            </div>
            <a href="#learning" class="text-link">Explore learning hub </a>
        </div>
        <div class="shorts-track">
            <button
                v-for="video in videos"
                :key="video.id"
                class="short-card"
                type="button"
                @click="activeVideo = video"
            >
                <img :src="video.image" :alt="video.title" />
                <span class="short-gradient"></span>
                <span class="short-category">{{ video.category }}</span>
                <span class="play-button">▶</span>
                <span class="short-card-title">{{ video.title }}</span>
                <span class="short-duration">{{ video.duration }}</span>
            </button>
            <a class="upload-card" href="#contact"
                ><span>＋</span><strong>Have a topic<br />request?</strong
                ><small>Tell us what to learn next</small></a
            >
        </div>
        <div v-if="activeVideo" class="video-modal" @click.self="closeVideo">
            <div class="video-modal-content">
                <button
                    class="modal-close"
                    type="button"
                    aria-label="Close video"
                    @click="closeVideo"
                >
                    ×
                </button>
                <video
                    :src="activeVideo.videoUrl"
                    controls
                    autoplay
                    playsinline
                ></video>
                <h3>{{ activeVideo.title }}</h3>
                <p>{{ activeVideo.category }} · Demo video link</p>
            </div>
        </div>
    </section>
</template>
