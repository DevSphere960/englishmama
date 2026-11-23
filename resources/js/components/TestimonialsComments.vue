<script setup>
import { ref } from 'vue';
import { useTranslations } from '../composables/useTranslations';
import SectionTitle from './SectionTitle.vue';

const props = defineProps({
  testimonials: {
    type: Array,
    default: () => [],
  },
  initialComments: {
    type: Array,
    default: () => [],
  },
  commentableType: {
    type: String,
    default: 'home',
  },
  commentableId: {
    type: [Number, String],
    default: null,
  },
});

const { t, locale } = useTranslations();

const name = ref('');
const email = ref('');
const message = ref('');
const rating = ref(5);
const isSubmitting = ref(false);
const submitMessage = ref('');
const commentsList = ref([...props.initialComments]);

const defaultTestimonials = [
  { id: 1, name: 'Ania K.', location: 'Warszawa 🇵🇱', quote: 'Lekcje z English Mama pozwoliły mi wreszcie zacząć mówić w pracy w Londynie bez paraliżu!', rating: 5, avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80' },
  { id: 2, name: 'Mateusz P.', location: 'Kraków 🇵🇱', quote: 'Super energia, zero szkolnego nudziarstwa. Krótkie filmiki na Instagramie to złoto.', rating: 5, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80' },
  { id: 3, name: 'Kasia W.', location: 'Gdańsk 🇵🇱', quote: 'Wreszcie ktoś wytłumaczył mi różnicę między Present Perfect a Past Simple po ludzku.', rating: 5, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80' },
];

const submitComment = async () => {
  if (!name.value.trim() || !message.value.trim()) return;

  isSubmitting.value = true;
  submitMessage.value = '';

  try {
    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
      },
      body: JSON.stringify({
        name: name.value.trim(),
        email: email.value.trim() || null,
        content: message.value.trim(),
        rating: rating.value,
        commentable_type: props.commentableType,
        commentable_id: props.commentableId,
      }),
    });

    const data = await res.json();
    if (data.success && data.comment) {
      commentsList.value.unshift(data.comment);
      submitMessage.value = locale.value === 'pl' ? 'Komentarz dodany pomyślnie! Dziękujemy 💗' : 'Comment posted successfully! Thank you 💗';
      name.value = '';
      email.value = '';
      message.value = '';
    }
  } catch (err) {
    console.error(err);
    // Local fallback
    commentsList.value.unshift({
      id: Date.now(),
      name: name.value.trim(),
      content: message.value.trim(),
      rating: rating.value,
      time: 'Just now',
      likes: 0,
    });
    name.value = '';
    message.value = '';
  } finally {
    isSubmitting.value = false;
  }
};

const likeComment = async (item) => {
  item.likes = (item.likes || 0) + 1;
  try {
    if (item.id && typeof item.id === 'number' && item.id < 100000000000) {
      await fetch(`/api/comments/${item.id}/like`, {
        method: 'POST',
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
      });
    }
  } catch (e) {
    // Ignore network glitch
  }
};
</script>

<template>
  <section class="social-proof section-wrap">
    <!-- Testimonials Column -->
    <div class="testimonials-column">
      <SectionTitle
        eyebrow="Kind words from students"
        title="Real progress, real smiles. 💬"
      />
      <div class="testimonial-list">
        <article
          v-for="item in (testimonials.length ? testimonials : defaultTestimonials)"
          :key="item.id"
          class="testimonial-card"
        >
          <img :src="item.avatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80'" :alt="item.name" />
          <div>
            <div class="stars">{{ '★'.repeat(item.rating || 5) }}</div>
            <p>“{{ item.quote || item.content }}”</p>
            <strong>{{ item.name }}</strong>
            <small>{{ item.location || 'London UK / Poland' }}</small>
          </div>
        </article>
      </div>
    </div>

    <!-- Interactive Comments & Review Form -->
    <div class="comments-column">
      <div class="comments-heading">
        <span>💬</span>
        <div>
          <h2>{{ locale === 'pl' ? 'Komentarze & Opinie' : 'Student Comments & Q&A' }}</h2>
          <p>{{ locale === 'pl' ? 'Zadaj pytanie, podziel się wrażeniem lub zaproponuj kolejną rolkę!' : 'Ask a question, share your experience or suggest the next topic!' }}</p>
        </div>
      </div>

      <form class="comment-form" @submit.prevent="submitComment">
        <div class="grid grid-cols-2 gap-2">
          <input
            v-model="name"
            aria-label="Your name"
            :placeholder="locale === 'pl' ? 'Twoje Imię (np. Kasia)' : 'Your Name'"
            maxlength="40"
            required
          />
          <input
            v-model="email"
            type="email"
            aria-label="Your email"
            :placeholder="locale === 'pl' ? 'Email (opcjonalnie)' : 'Email (optional)'"
            maxlength="80"
          />
        </div>

        <!-- Rating selection -->
        <div class="rating-picker">
          <span class="text-xs font-bold text-gray-700">Rating:</span>
          <div class="star-buttons">
            <button
              v-for="star in 5"
              :key="star"
              type="button"
              class="star-btn"
              :class="{ selected: star <= rating }"
              @click="rating = star"
            >
              ★
            </button>
          </div>
        </div>

        <textarea
          v-model="message"
          aria-label="Your comment"
          :placeholder="locale === 'pl' ? 'Napisz komentarz lub opinię...' : 'Write your comment or review...'"
          rows="3"
          maxlength="500"
          required
        ></textarea>

        <div class="form-bottom-row">
          <span v-if="submitMessage" class="text-xs font-bold text-pink-600">{{ submitMessage }}</span>
          <button
            class="button button-primary button-small ml-auto"
            type="submit"
            :disabled="isSubmitting"
          >
            {{ isSubmitting ? 'Posting...' : (locale === 'pl' ? 'Opublikuj komentarz →' : 'Post comment →') }}
          </button>
        </div>
      </form>

      <!-- Comments Stream -->
      <div class="comment-list">
        <article
          v-for="item in commentsList"
          :key="item.id"
          class="comment-item"
        >
          <div class="comment-avatar">
            {{ item.name.charAt(0).toUpperCase() }}
          </div>
          <div class="comment-body-wrap">
            <div class="flex items-center gap-2">
              <strong>{{ item.name }}</strong>
              <div v-if="item.rating" class="comment-stars">{{ '★'.repeat(item.rating) }}</div>
              <small>{{ item.time || 'Recent' }}</small>
            </div>
            <p>{{ item.content || item.message }}</p>
          </div>
          <button
            class="comment-like-btn"
            type="button"
            @click="likeComment(item)"
          >
            ♡ {{ item.likes || 0 }}
          </button>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.rating-picker {
  display: flex;
  align-items: center;
  gap: 8px;
}

.star-buttons {
  display: flex;
  gap: 2px;
}

.star-btn {
  background: none;
  border: 0;
  font-size: 18px;
  color: #ccc;
  cursor: pointer;
  padding: 0 2px;
  transition: transform 0.15s;
}

.star-btn:hover {
  transform: scale(1.2);
}

.star-btn.selected {
  color: #f2bf00;
}

.form-bottom-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.comment-stars {
  color: #f2bf00;
  font-size: 11px;
}

.comment-body-wrap {
  flex: 1;
}

.comment-like-btn {
  background: none;
  border: 0;
  cursor: pointer;
  color: #f20b83;
  font-weight: 800;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 12px;
  transition: transform 0.2s;
}

.comment-like-btn:hover {
  transform: scale(1.15);
  background: #fff0f8;
}
</style>
