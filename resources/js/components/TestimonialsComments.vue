<script setup>
import { ref } from 'vue'
import SectionTitle from './SectionTitle.vue'

defineProps({ testimonials: { type: Array, default: () => [] }, initialComments: { type: Array, default: () => [] } })
const name = ref('')
const message = ref('')
const comments = ref([])
const submitComment = () => {
  if (!name.value.trim() || !message.value.trim()) return
  comments.value.unshift({ id: Date.now(), name: name.value.trim(), message: message.value.trim(), time: 'Just now', likes: 0 })
  name.value = ''
  message.value = ''
}
</script>

<template>
  <section class="social-proof section-wrap">
    <div class="testimonials-column">
      <SectionTitle eyebrow="Kind words from learners" title="A little progress, a lot of pride." />
      <div class="testimonial-list">
        <article v-for="item in testimonials" :key="item.id" class="testimonial-card">
          <img :src="item.avatar" :alt="item.name" />
          <div><div class="stars">{{ '★'.repeat(item.rating) }}</div><p>“{{ item.quote }}”</p><strong>{{ item.name }}</strong><small>{{ item.location }}</small></div>
        </article>
      </div>
    </div>
    <div class="comments-column">
      <div class="comments-heading"><span>💬</span><div><h2>Community comments</h2><p>Share a question or suggest our next video topic.</p></div></div>
      <form class="comment-form" @submit.prevent="submitComment">
        <input v-model="name" aria-label="Your name" placeholder="Your name" maxlength="40" required />
        <textarea v-model="message" aria-label="Your comment" placeholder="Write a comment..." rows="3" maxlength="500" required></textarea>
        <button class="button button-primary button-small" type="submit">Post comment →</button>
      </form>
      <div class="comment-list">
        <article v-for="item in [...comments, ...initialComments]" :key="item.id" class="comment-item">
          <div class="comment-avatar">{{ item.name.charAt(0).toUpperCase() }}</div>
          <div><strong>{{ item.name }}</strong><small>{{ item.time }}</small><p>{{ item.message }}</p></div><span class="comment-like">♡ {{ item.likes }}</span>
        </article>
      </div>
      <p class="demo-note">Comments are stored only in this page's temporary state. Add a Laravel endpoint and moderation before launch.</p>
    </div>
  </section>
</template>
