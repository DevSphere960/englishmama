<script setup>
import { ref, onMounted } from 'vue';
import SiteHeader from '../components/SiteHeader.vue';
import SiteFooter from '../components/SiteFooter.vue';
import CartDrawer from '../components/CartDrawer.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import SeoHead from '../components/SeoHead.vue';
import { useTranslations } from '../composables/useTranslations';
import '../../css/english-coach.css';

const props = defineProps({
  seo: Object,
  settings: Object,
  packages: Array,
});

const { t, locale } = useTranslations();

// Booking Form State
const selectedDate = ref(new Date().toISOString().split('T')[0]);
const selectedSlot = ref('10:00 - 10:30');
const availableSlots = ref([
  '09:00 - 09:30',
  '10:00 - 10:30',
  '11:30 - 12:00',
  '13:00 - 13:30',
  '14:00 - 14:30',
  '15:30 - 16:00',
  '17:00 - 17:30',
  '18:30 - 19:00',
  '19:30 - 20:00',
]);

const studentName = ref('');
const studentEmail = ref('');
const studentPhone = ref('');
const timezone = ref('Poland (CET / GMT+1)');
const lessonType = ref('free_consultation');
const platform = ref('zoom'); // zoom or google_meet
const englishLevel = ref('Intermediate (B1-B2)');
const notes = ref('');

const isSubmitting = ref(false);
const bookingConfirmed = ref(null);
const errorMessage = ref('');

const loadSlots = async () => {
  try {
    const res = await fetch(`/api/booking/available-slots?date=${selectedDate.value}`);
    const data = await res.json();
    if (data.slots && data.slots.length > 0) {
      availableSlots.value = data.slots;
      if (!data.slots.includes(selectedSlot.value)) {
        selectedSlot.value = data.slots[0];
      }
    }
  } catch (e) {
    // keep default
  }
};

onMounted(() => {
  loadSlots();
});

const submitBooking = async () => {
  if (!studentName.value.trim() || !studentEmail.value.trim()) {
    errorMessage.value = 'Please provide your name and email.';
    return;
  }

  isSubmitting.value = true;
  errorMessage.value = '';

  try {
    const res = await fetch('/api/booking', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
      },
      body: JSON.stringify({
        student_name: studentName.value,
        student_email: studentEmail.value,
        student_phone: studentPhone.value,
        booking_date: selectedDate.value,
        time_slot: selectedSlot.value,
        timezone: timezone.value,
        lesson_type: lessonType.value,
        platform: platform.value,
        english_level: englishLevel.value,
        notes: notes.value,
      }),
    });

    const data = await res.json();
    if (data.success) {
      bookingConfirmed.value = data.booking;
    } else {
      errorMessage.value = data.message || 'Booking error. Please check your data.';
    }
  } catch (err) {
    console.error(err);
    errorMessage.value = 'Network error. Please try again or message on WhatsApp.';
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <SeoHead :seo="seo" default-title="Book Free Consultation or Trial Lesson | English Mama" />

  <div class="english-coach-page">
    <SiteHeader />

    <main class="py-10 section-wrap">
      <!-- Title & Intro -->
      <div class="text-center max-w-2xl mx-auto mb-10">
        <span class="eyebrow">Zero Pressure · 100% Free · 20 Minutes</span>
        <h1 class="text-4xl font-black text-ink mt-2">
          Book Your Free <span class="text-pink-600">Trial Lesson</span> 🗓️
        </h1>
        <p class="text-gray-600 text-sm mt-3">
          Select a time that suits your schedule. We will check your speaking level, discuss your goals, and give you 3 instant tips you can use right away!
        </p>
      </div>

      <!-- Confirmation Screen -->
      <div v-if="bookingConfirmed" class="booking-success-box">
        <span class="text-5xl mb-3 inline-block">🎉</span>
        <h2 class="text-2xl font-black text-ink mb-2">Booking Confirmed!</h2>
        <p class="text-sm text-gray-700 max-w-md mx-auto mb-6">
          Thank you, <strong>{{ bookingConfirmed.student_name }}</strong>! We have reserved your 20-minute session with Mama Asia.
        </p>

        <div class="confirmed-details-card">
          <div><span>🗓️ Date:</span> <strong>{{ bookingConfirmed.booking_date }}</strong></div>
          <div><span>⏰ Time Slot:</span> <strong>{{ bookingConfirmed.time_slot }} ({{ bookingConfirmed.timezone }})</strong></div>
          <div><span>💻 Platform:</span> <strong class="capitalize">{{ bookingConfirmed.platform }}</strong></div>
          <div><span>🔗 Meeting Link:</span> <a :href="bookingConfirmed.meeting_link" target="_blank" class="text-pink-600 font-bold underline">{{ bookingConfirmed.meeting_link }}</a></div>
        </div>

        <p class="text-xs text-gray-500 mt-4">We also sent a calendar invitation and confirmation to {{ bookingConfirmed.student_email }}.</p>

        <div class="mt-6 flex justify-center gap-3">
          <a :href="bookingConfirmed.meeting_link" target="_blank" class="button button-primary">
            Open Meeting Link ↗
          </a>
          <button class="button button-outline" type="button" @click="bookingConfirmed = null">
            Book Another Slot
          </button>
        </div>
      </div>

      <!-- Dedicated Booking Grid -->
      <div v-else class="booking-interface-grid">
        <!-- Left: Slot & Date Picker -->
        <div class="booking-step-card">
          <div class="step-header">
            <span class="step-num">1</span>
            <div>
              <h3>Choose Date & Time Slot</h3>
              <p>Synchronized with UK and Poland timezones</p>
            </div>
          </div>

          <div class="form-group mt-4">
            <label class="block text-xs font-bold text-gray-700 mb-1">Select Date:</label>
            <input
              v-model="selectedDate"
              type="date"
              :min="new Date().toISOString().split('T')[0]"
              class="booking-input"
              @change="loadSlots"
            />
          </div>

          <div class="form-group mt-4">
            <label class="block text-xs font-bold text-gray-700 mb-2">Available Time Slots:</label>
            <div class="slot-buttons-grid">
              <button
                v-for="slot in availableSlots"
                :key="slot"
                type="button"
                class="slot-btn"
                :class="{ active: selectedSlot === slot }"
                @click="selectedSlot = slot"
              >
                {{ slot }}
              </button>
            </div>
          </div>

          <div class="form-group mt-5">
            <label class="block text-xs font-bold text-gray-700 mb-1">Your Timezone:</label>
            <select v-model="timezone" class="booking-input">
              <option value="Poland (CET / GMT+1)">Poland (CET / GMT+1)</option>
              <option value="UK (GMT / London)">UK (GMT / London)</option>
              <option value="Western Europe (CET)">Western Europe (CET)</option>
            </select>
          </div>
        </div>

        <!-- Right: Student Details Form -->
        <div class="booking-step-card">
          <div class="step-header">
            <span class="step-num">2</span>
            <div>
              <h3>Your Contact & Goal Details</h3>
              <p>Where should we send the Zoom / Meet invitation?</p>
            </div>
          </div>

          <form class="mt-4 grid gap-3" @submit.prevent="submitBooking">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-gray-700 mb-1">Your Full Name *</label>
                <input
                  v-model="studentName"
                  type="text"
                  placeholder="Kasia Kowalska"
                  class="booking-input"
                  required
                />
              </div>
              <div>
                <label class="block text-xs font-bold text-gray-700 mb-1">Your Email Address *</label>
                <input
                  v-model="studentEmail"
                  type="email"
                  placeholder="kasia@example.pl"
                  class="booking-input"
                  required
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-gray-700 mb-1">Phone / WhatsApp</label>
                <input
                  v-model="studentPhone"
                  type="text"
                  placeholder="+48 ... or +44 ..."
                  class="booking-input"
                />
              </div>
              <div>
                <label class="block text-xs font-bold text-gray-700 mb-1">Preferred Platform *</label>
                <select v-model="platform" class="booking-input">
                  <option value="zoom">Zoom Video Call</option>
                  <option value="google_meet">Google Meet</option>
                  <option value="whatsapp">WhatsApp Video</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-gray-700 mb-1">Your Current English Level</label>
                <select v-model="englishLevel" class="booking-input">
                  <option value="Beginner (A1-A2)">Beginner (A1-A2) - I know basics</option>
                  <option value="Intermediate (B1-B2)">Intermediate (B1-B2) - I freeze when speaking</option>
                  <option value="Upper Intermediate (B2-C1)">Upper Intermediate (B2-C1) - Need polish & slang</option>
                  <option value="Not sure">Not sure - check my level!</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-gray-700 mb-1">Interested In</label>
                <select v-model="lessonType" class="booking-input">
                  <option value="free_consultation">Free 20-min Consultation</option>
                  <option value="1to1">1-to-1 Intensive Coaching</option>
                  <option value="conversational">Conversational English Club</option>
                  <option value="business">Business English for Career</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-gray-700 mb-1">What is your biggest English barrier? (Optional)</label>
              <textarea
                v-model="notes"
                rows="2"
                placeholder="e.g. Boję się mówić w pracy z native speakerami / I want to prepare for job interviews in London"
                class="booking-input"
              ></textarea>
            </div>

            <div v-if="errorMessage" class="text-xs font-bold text-red-600">
              {{ errorMessage }}
            </div>

            <button
              class="button button-primary button-bouncy w-full py-3 mt-2"
              type="submit"
              :disabled="isSubmitting"
            >
              {{ isSubmitting ? 'Confirming...' : 'Confirm Free Booking & Get Meeting Link 🚀' }}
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
.booking-interface-grid {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 30px;
}

.booking-step-card {
  background: white;
  border: 1px solid #f0e5ed;
  border-radius: 24px;
  padding: 26px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
}

.step-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid #f3e9f1;
}

.step-num {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #f20b83;
  color: white;
  display: grid;
  place-items: center;
  font-weight: 900;
  font-size: 14px;
}

.step-header h3 {
  font-size: 16px;
  font-weight: 900;
  margin: 0;
}

.step-header p {
  font-size: 11px;
  color: #7b7482;
  margin: 2px 0 0;
}

.booking-input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #ddd2dc;
  border-radius: 12px;
  font-size: 13px;
  background: #faf8fa;
  outline: none;
}

.booking-input:focus {
  border-color: #f20b83;
  background: white;
}

.slot-buttons-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.slot-btn {
  background: #fff8fc;
  border: 1px solid #ffd0e6;
  border-radius: 10px;
  padding: 8px 4px;
  font-size: 11px;
  font-weight: 800;
  color: #3b3442;
  cursor: pointer;
  transition: all 0.2s;
}

.slot-btn:hover {
  background: #fff0f8;
  border-color: #f20b83;
}

.slot-btn.active {
  background: #f20b83;
  color: white;
  border-color: #f20b83;
  box-shadow: 0 4px 12px rgba(242, 11, 131, 0.3);
}

.booking-success-box {
  background: #fff8fc;
  border: 2px solid #ffbfe0;
  border-radius: 28px;
  padding: 40px 24px;
  text-align: center;
  max-width: 600px;
  margin: 0 auto;
}

.confirmed-details-card {
  background: white;
  border: 1px solid #ffd0e6;
  border-radius: 16px;
  padding: 18px;
  text-align: left;
  font-size: 13px;
  display: grid;
  gap: 8px;
  max-width: 440px;
  margin: 0 auto;
}

@media(max-width: 850px) {
  .booking-interface-grid {
    grid-template-columns: 1fr;
  }
}
</style>
