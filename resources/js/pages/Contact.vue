<script setup>
import { ref } from 'vue';
import SiteHeader from '../components/SiteHeader.vue';
import SiteFooter from '../components/SiteFooter.vue';
import CartDrawer from '../components/CartDrawer.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import SeoHead from '../components/SeoHead.vue';
import SectionTitle from '../components/SectionTitle.vue';
import { useTranslations } from '../composables/useTranslations';
import '../../css/english-coach.css';

defineProps({
  seo: Object,
  settings: Object,
});

const { t, locale } = useTranslations();

const name = ref('');
const email = ref('');
const phone = ref('');
const message = ref('');
const sent = ref(false);

const sendMessage = () => {
  sent.value = true;
};
</script>

<template>
  <SeoHead :seo="seo" default-title="Contact English Mama | WhatsApp Chat & Direct Enquiries" />

  <div class="english-coach-page">
    <SiteHeader />

    <main class="py-12 section-wrap">
      <SectionTitle
        eyebrow="Get In Touch · Napisz do Mnie"
        title="Let's Chat About Your English Journey 💌"
        description="Whether you have questions about lesson plans, custom corporate packages, or just want to say hi, I am here to help!"
        centered
      />

      <div class="contact-grid-wrap mt-10">
        <!-- Contact Information & WhatsApp Launcher -->
        <div class="contact-info-card">
          <h3>Direct Channels</h3>
          <p class="text-xs text-gray-600 mb-6">Based in London, United Kingdom. Coaching Polish students online across the globe.</p>

          <div class="contact-channels-list">
            <a href="https://wa.me/447700900077" target="_blank" class="channel-row whatsapp-channel">
              <span class="channel-icon">💬</span>
              <div>
                <strong>WhatsApp Direct Chat</strong>
                <small>Fastest response · Online daily</small>
              </div>
              <span class="channel-arrow">→</span>
            </a>

            <a href="mailto:hello@englishmama.co.uk" class="channel-row">
              <span class="channel-icon">✉️</span>
              <div>
                <strong>Email Address</strong>
                <small>hello@englishmama.co.uk</small>
              </div>
              <span class="channel-arrow">→</span>
            </a>

            <div class="channel-row static-row">
              <span class="channel-icon">🇬🇧</span>
              <div>
                <strong>UK Location</strong>
                <small>London, UK (GMT timezone)</small>
              </div>
            </div>
          </div>

          <div class="coach-speech-bubble mt-6">
            <p>“Nie wstydź się zapytać! Każdy z nas kiedyś zaczynał. Napisz do mnie po polsku lub po angielsku — zrobimy plan dopasowany do Ciebie!” 💗</p>
            <small>— Mama Asia</small>
          </div>
        </div>

        <!-- Contact Message Form -->
        <div class="contact-form-card">
          <h3>Send a Quick Enquiry</h3>
          <div v-if="sent" class="message-sent-banner">
            <span>🎉</span>
            <h4>Wiadomość wysłana! / Message Sent!</h4>
            <p class="text-xs text-gray-600">Dziękujemy! Odpowiemy w ciągu kilku godzin.</p>
          </div>
          <form v-else class="grid gap-3 mt-4" @submit.prevent="sendMessage">
            <div>
              <label class="block text-xs font-bold text-gray-700 mb-1">Your Name *</label>
              <input v-model="name" type="text" placeholder="Jan Kowalski" class="contact-input" required />
            </div>
            <div>
              <label class="block text-xs font-bold text-gray-700 mb-1">Your Email Address *</label>
              <input v-model="email" type="email" placeholder="jan@example.pl" class="contact-input" required />
            </div>
            <div>
              <label class="block text-xs font-bold text-gray-700 mb-1">Phone / WhatsApp (Optional)</label>
              <input v-model="phone" type="text" placeholder="+48 / +44" class="contact-input" />
            </div>
            <div>
              <label class="block text-xs font-bold text-gray-700 mb-1">Your Message or Question *</label>
              <textarea v-model="message" rows="4" placeholder="How can I help you?" class="contact-input" required></textarea>
            </div>
            <button class="button button-primary py-3" type="submit">
              Send Message Now →
            </button>
          </form>
        </div>
      </div>
    </main>

    <CartDrawer />
    <WhatsAppBubble />
    <SiteFooter />
  </div>
</template>

<style scoped>
.contact-grid-wrap {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
}

.contact-info-card, .contact-form-card {
  background: white;
  border: 1px solid #f0e5ed;
  border-radius: 24px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.04);
}

.contact-info-card h3, .contact-form-card h3 {
  font-size: 18px;
  font-weight: 900;
  margin: 0 0 6px;
}

.contact-channels-list {
  display: grid;
  gap: 12px;
}

.channel-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 16px;
  background: #faf7f9;
  border: 1px solid #ede4eb;
  border-radius: 16px;
  text-decoration: none;
  color: #17151b;
  transition: transform 0.2s, border-color 0.2s;
}

.channel-row:hover {
  transform: translateY(-2px);
  border-color: #f20b83;
}

.whatsapp-channel {
  background: #f0faf3;
  border-color: #c9ebd4;
}

.channel-icon {
  font-size: 24px;
}

.channel-row strong {
  display: block;
  font-size: 13px;
}

.channel-row small {
  font-size: 11px;
  color: #726b78;
}

.channel-arrow {
  margin-left: auto;
  font-weight: 900;
  color: #f20b83;
}

.coach-speech-bubble {
  background: #fff8fc;
  border: 1px dashed #f2b9d7;
  border-radius: 16px;
  padding: 16px;
}

.coach-speech-bubble p {
  font-size: 12px;
  color: #48414e;
  line-height: 1.5;
  margin: 0 0 6px;
  font-style: italic;
}

.coach-speech-bubble small {
  font-weight: 900;
  color: #f20b83;
}

.contact-input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #ddd2dc;
  border-radius: 12px;
  font-size: 13px;
  background: #faf8fa;
  outline: none;
}
.contact-input:focus {
  border-color: #f20b83;
  background: white;
}

.message-sent-banner {
  background: #f0faf3;
  border: 1px solid #a3e6b9;
  border-radius: 16px;
  padding: 24px;
  text-align: center;
}

@media(max-width: 800px) {
  .contact-grid-wrap { grid-template-columns: 1fr; }
}
</style>
