<script setup>
import { ref } from 'vue';
import { useTranslations } from '../composables/useTranslations';

const { locale } = useTranslations();
const isOpen = ref(false);

const openWhatsApp = () => {
  const phone = '447700900077';
  const text = locale.value === 'pl'
    ? 'Cześć English Mama! Chciał(a)bym zapytać o lekcje angielskiego i przełamywanie bariery językowej 🇬🇧'
    : 'Hi English Mama! I would like to ask about your English lessons and free consultation 🇬🇧';
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
};
</script>

<template>
  <div class="whatsapp-floating-wrap">
    <!-- Popover quick preview -->
    <div v-if="isOpen" class="whatsapp-popover">
      <div class="whatsapp-popover-header">
        <div class="popover-avatar">
          <img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80" alt="English Mama" />
          <span class="online-indicator"></span>
        </div>
        <div>
          <strong>Mama Asia 🇬🇧</strong>
          <small>English Coach · Online now</small>
        </div>
        <button class="popover-close" type="button" @click="isOpen = false">✕</button>
      </div>
      <div class="whatsapp-popover-body">
        <p v-if="locale === 'pl'">
          Cześć! 👋 Masz pytanie o pakiety lekcji, terminy lub darmową konsultację? Napisz do mnie bezpośrednio na WhatsApp!
        </p>
        <p v-else>
          Hi there! 👋 Have a quick question about lesson packages or booking your free trial? Chat with me directly on WhatsApp!
        </p>
      </div>
      <button class="whatsapp-launch-btn" type="button" @click="openWhatsApp">
        <span class="wa-icon">💬</span> {{ locale === 'pl' ? 'Otwórz WhatsApp' : 'Open WhatsApp Chat' }}
      </button>
    </div>

    <!-- Floating Bubble Trigger -->
    <button
      class="whatsapp-bubble-btn"
      type="button"
      aria-label="Chat with English Mama on WhatsApp"
      @click="isOpen = !isOpen"
    >
      <span class="wa-badge">1</span>
      <span class="wa-logo">💬</span>
      <span class="wa-text">Chat with Mama</span>
    </button>
  </div>
</template>

<style scoped>
.whatsapp-floating-wrap {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 990;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.whatsapp-bubble-btn {
  background: #25d366;
  color: white;
  border: 0;
  border-radius: 50px;
  padding: 12px 18px 12px 14px;
  font-size: 13px;
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(37, 211, 102, 0.4);
  display: flex;
  align-items: center;
  gap: 8px;
  transition: transform 0.25s, box-shadow 0.25s;
  position: relative;
}

.whatsapp-bubble-btn:hover {
  transform: translateY(-4px) scale(1.03);
  box-shadow: 0 12px 30px rgba(37, 211, 102, 0.5);
}

.wa-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: #f20b83;
  color: white;
  font-size: 10px;
  font-weight: 900;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  border: 2px solid white;
}

.wa-logo {
  font-size: 20px;
}

.whatsapp-popover {
  width: 310px;
  background: white;
  border-radius: 20px;
  padding: 16px;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.2);
  margin-bottom: 12px;
  border: 1px solid #e5dce3;
  animation: pop-up 0.2s ease-out;
}

@keyframes pop-up {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.whatsapp-popover-header {
  display: flex;
  align-items: center;
  gap: 10px;
  border-bottom: 1px solid #f2ebf0;
  padding-bottom: 10px;
}

.popover-avatar {
  position: relative;
  width: 36px;
  height: 36px;
}

.popover-avatar img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.online-indicator {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 10px;
  height: 10px;
  background: #25d366;
  border-radius: 50%;
  border: 2px solid white;
}

.whatsapp-popover-header strong {
  display: block;
  font-size: 13px;
  color: #17151b;
}

.whatsapp-popover-header small {
  font-size: 10px;
  color: #25d366;
  font-weight: 800;
}

.popover-close {
  margin-left: auto;
  border: 0;
  background: none;
  font-size: 14px;
  cursor: pointer;
  color: #999;
}

.whatsapp-popover-body {
  padding: 12px 0;
}

.whatsapp-popover-body p {
  font-size: 12px;
  line-height: 1.45;
  color: #443e49;
  margin: 0;
}

.whatsapp-launch-btn {
  width: 100%;
  background: #25d366;
  color: white;
  border: 0;
  border-radius: 20px;
  padding: 10px;
  font-size: 12px;
  font-weight: 900;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: background 0.2s;
}

.whatsapp-launch-btn:hover {
  background: #1eb956;
}
</style>
