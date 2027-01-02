<script setup>
import { ref, computed, onMounted, defineAsyncComponent } from 'vue';
import SiteHeader from '../components/SiteHeader.vue';
import SiteFooter from '../components/SiteFooter.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import SeoHead from '../components/SeoHead.vue';
import PageHero from '../components/PageHero.vue';
import DemoLessonsShowcase from '../components/DemoLessonsShowcase.vue';
import { PhTimer, PhHandHeart, PhLightbulb } from '@phosphor-icons/vue';
import { useTranslations } from '../composables/useTranslations';
import '../../css/english-coach.css';

const CartDrawer = defineAsyncComponent(
    () => import('../components/CartDrawer.vue'),
);

defineProps({
    seo: Object,
    settings: Object,
    packages: Array,
    demoLessons: { type: Array, default: () => [] },
});

const { locale } = useTranslations();
const L = (en, pl) => (locale.value === 'pl' ? pl : en);

/* ---------- Date strip: next 14 days ---------- */
const toISO = (d) => {
    const off = d.getTimezoneOffset();
    return new Date(d.getTime() - off * 60000).toISOString().split('T')[0];
};
const days = computed(() => {
    const fmtLocale = locale.value === 'pl' ? 'pl-PL' : 'en-GB';
    return Array.from({ length: 14 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i);
        return {
            iso: toISO(d),
            weekday: d.toLocaleDateString(fmtLocale, { weekday: 'short' }),
            day: d.getDate(),
            month: d.toLocaleDateString(fmtLocale, { month: 'short' }),
        };
    });
});

const selectedDate = ref(toISO(new Date()));
const selectedSlot = ref('');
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
const slotsLoading = ref(false);

const studentName = ref('');
const studentEmail = ref('');
const studentPhone = ref('');
const timezone = ref('Poland (CET / GMT+1)');
const lessonType = ref('free_consultation');
const platform = ref('zoom');
const englishLevel = ref('Intermediate (B1-B2)');
const notes = ref('');

const isSubmitting = ref(false);
const bookingConfirmed = ref(null);
const errorMessage = ref('');

const platforms = [
    { id: 'zoom', label: 'Zoom' },
    { id: 'google_meet', label: 'Google Meet' },
    { id: 'whatsapp', label: 'WhatsApp' },
];

const lessonTypes = computed(() => [
    {
        id: 'free_consultation',
        label: L('Free 20-min consultation', 'Darmowa konsultacja 20 min'),
    },
    {
        id: '1to1',
        label: L('1-to-1 intensive coaching', 'Intensywny coaching 1:1'),
    },
    {
        id: 'conversational',
        label: L('Conversational club', 'Klub konwersacyjny'),
    },
    { id: 'business', label: L('Business English', 'Angielski biznesowy') },
]);

const prettyDate = computed(() => {
    const d = new Date(`${selectedDate.value}T12:00:00`);
    return d.toLocaleDateString(locale.value === 'pl' ? 'pl-PL' : 'en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });
});

const step = computed(() => {
    if (!selectedSlot.value) return 1;
    if (!studentName.value.trim() || !studentEmail.value.trim()) return 2;
    return 3;
});

const loadSlots = async () => {
    slotsLoading.value = true;
    try {
        const res = await fetch(
            `/api/booking/available-slots?date=${selectedDate.value}`,
            { headers: { Accept: 'application/json' } },
        );
        const data = await res.json();
        if (Array.isArray(data.slots)) {
            availableSlots.value = data.slots;
            if (!data.slots.includes(selectedSlot.value))
                selectedSlot.value = '';
        }
    } catch {
        // keep the default list
    } finally {
        slotsLoading.value = false;
    }
};

const pickDate = (iso) => {
    selectedDate.value = iso;
    loadSlots();
};

onMounted(loadSlots);

const submitBooking = async () => {
    errorMessage.value = '';
    if (!selectedSlot.value) {
        errorMessage.value = L(
            'Please choose a time slot.',
            'Wybierz godzinę spotkania.',
        );
        return;
    }
    if (!studentName.value.trim() || !studentEmail.value.trim()) {
        errorMessage.value = L(
            'Please provide your name and email.',
            'Podaj imię i adres email.',
        );
        return;
    }

    isSubmitting.value = true;
    try {
        const res = await fetch('/api/booking', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-CSRF-TOKEN':
                    document
                        .querySelector('meta[name="csrf-token"]')
                        ?.getAttribute('content') || '',
            },
            body: JSON.stringify({
                student_name: studentName.value.trim(),
                student_email: studentEmail.value.trim(),
                student_phone: studentPhone.value.trim(),
                booking_date: selectedDate.value,
                time_slot: selectedSlot.value,
                timezone: timezone.value,
                lesson_type: lessonType.value,
                platform: platform.value,
                english_level: englishLevel.value,
                notes: notes.value,
            }),
        });

        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success) {
            bookingConfirmed.value = data.booking;
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            const first = data.errors
                ? Object.values(data.errors)[0]?.[0]
                : null;
            errorMessage.value =
                first ||
                (res.status === 419
                    ? L(
                          'Your session expired. Please refresh the page and try again.',
                          'Sesja wygasła. Odśwież stronę i spróbuj ponownie.',
                      )
                    : data.message ||
                      L(
                          'Booking error. Please check your details.',
                          'Błąd rezerwacji. Sprawdź dane.',
                      ));
        }
    } catch {
        errorMessage.value = L(
            'Network error. Please try again or message me on WhatsApp.',
            'Błąd sieci. Spróbuj ponownie lub napisz na WhatsApp.',
        );
    } finally {
        isSubmitting.value = false;
    }
};

const resetBooking = () => {
    bookingConfirmed.value = null;
    selectedSlot.value = '';
};
</script>

<template>
    <SeoHead
        :seo="seo"
        default-title="Book Free Consultation or Trial Lesson | English Mama"
    />

    <div class="english-coach-page">
        <SiteHeader />

        <main>
            <PageHero
                :crumb="L('Free trial', 'Darmowa lekcja')"
                :eyebrow="
                    L(
                        'Zero pressure · Free · 20 minutes',
                        'Zero presji · Gratis · 20 minut',
                    )
                "
                :title="L('Book your free', 'Zarezerwuj darmową')"
                :highlight="L('trial lesson', 'lekcję próbną')"
                :description="
                    L(
                        'Pick a time that suits you. We will check your speaking level, talk about your goals and you will leave with three tips you can use straight away.',
                        'Wybierz dogodny termin. Sprawdzimy Twój poziom, porozmawiamy o celach i dostaniesz trzy wskazówki do natychmiastowego użycia.',
                    )
                "
            />

            <DemoLessonsShowcase :lessons="demoLessons" tuck />

            <section class="section-wrap booking-section">
                <span class="bk-bubble bk1" aria-hidden="true"></span>
                <span class="bk-bubble bk2" aria-hidden="true"></span>

                <!-- Why book: three quick reasons, shown before the form -->
                <ul v-if="!bookingConfirmed" class="bk-perks">
                    <li class="perk perk-pink">
                        <span class="perk-icon"><PhTimer weight="fill" /></span>
                        <div>
                            <strong>{{
                                L(
                                    '20 Minutes. Totally Free.',
                                    '20 minut. Całkiem za darmo.',
                                )
                            }}</strong>
                            <small>{{
                                L(
                                    'Short, friendly and no strings attached.',
                                    'Krótko, miło i bez zobowiązań.',
                                )
                            }}</small>
                        </div>
                    </li>
                    <li class="perk perk-yellow">
                        <span class="perk-icon"
                            ><PhHandHeart weight="fill"
                        /></span>
                        <div>
                            <strong>{{
                                L(
                                    'No Card. No Pressure.',
                                    'Bez karty. Bez presji.',
                                )
                            }}</strong>
                            <small>{{
                                L(
                                    'We never ask for payment details.',
                                    'Nie prosimy o dane płatnicze.',
                                )
                            }}</small>
                        </div>
                    </li>
                    <li class="perk perk-dark">
                        <span class="perk-icon"
                            ><PhLightbulb weight="fill"
                        /></span>
                        <div>
                            <strong>{{
                                L(
                                    'Leave With 3 Tips',
                                    'Wyjdziesz z 3 wskazówkami',
                                )
                            }}</strong>
                            <small>{{
                                L(
                                    'Use them in your very next conversation.',
                                    'Użyjesz ich już w najbliższej rozmowie.',
                                )
                            }}</small>
                        </div>
                    </li>
                </ul>

                <!-- Confirmation -->
                <transition name="swap" mode="out-in">
                    <div
                        v-if="bookingConfirmed"
                        key="done"
                        class="success-card"
                    >
                        <svg
                            class="success-check"
                            viewBox="0 0 52 52"
                            aria-hidden="true"
                        >
                            <circle cx="26" cy="26" r="24" />
                            <path d="M15 27 l7 7 l15 -16" />
                        </svg>
                        <h2>
                            {{
                                L(
                                    'Your session is booked',
                                    'Twoja sesja jest zarezerwowana',
                                )
                            }}
                        </h2>
                        <p class="success-lead">
                            {{ L('Thank you', 'Dziękuję') }},
                            <strong>{{ bookingConfirmed.student_name }}</strong
                            >.
                            {{
                                L(
                                    'Your 20-minute session with Mama Asia is reserved.',
                                    'Twoja 20-minutowa sesja z Mamą Asią jest zarezerwowana.',
                                )
                            }}
                        </p>

                        <dl class="success-details">
                            <div>
                                <dt>{{ L('Date', 'Data') }}</dt>
                                <dd>{{ bookingConfirmed.booking_date }}</dd>
                            </div>
                            <div>
                                <dt>{{ L('Time', 'Godzina') }}</dt>
                                <dd>
                                    {{ bookingConfirmed.time_slot }} ·
                                    {{ bookingConfirmed.timezone }}
                                </dd>
                            </div>
                            <div>
                                <dt>{{ L('Platform', 'Platforma') }}</dt>
                                <dd class="capitalize">
                                    {{
                                        String(
                                            bookingConfirmed.platform,
                                        ).replace('_', ' ')
                                    }}
                                </dd>
                            </div>
                            <div>
                                <dt>
                                    {{ L('Meeting link', 'Link do spotkania') }}
                                </dt>
                                <dd>
                                    {{
                                        bookingConfirmed.platform === 'whatsapp'
                                            ? L(
                                                  'We will message you on WhatsApp',
                                                  'Napiszemy do Ciebie na WhatsApp',
                                              )
                                            : L(
                                                  'We will email it to you before the lesson',
                                                  'Wyślemy go e-mailem przed lekcją',
                                              )
                                    }}
                                </dd>
                            </div>
                        </dl>

                        <p class="success-note">
                            {{
                                L(
                                    'Please save these details. If anything changes, Mama Asia will contact you at',
                                    'Zapisz te dane. W razie zmian Mama Asia skontaktuje się z Tobą pod adresem',
                                )
                            }}
                            {{ bookingConfirmed.student_email }}.
                        </p>

                        <div class="success-actions">
                            <button
                                class="button button-outline"
                                type="button"
                                @click="resetBooking"
                            >
                                {{
                                    L(
                                        'Book another slot',
                                        'Zarezerwuj kolejny termin',
                                    )
                                }}
                            </button>
                        </div>
                    </div>

                    <!-- Booking flow -->
                    <div v-else key="form" class="booking-layout">
                        <div class="booking-main">
                            <!-- Stepper -->
                            <ol class="stepper" aria-label="Booking progress">
                                <li
                                    :class="{
                                        done: step > 1,
                                        current: step === 1,
                                    }"
                                >
                                    <span>1</span
                                    >{{ L('Date & time', 'Data i godzina') }}
                                </li>
                                <li
                                    :class="{
                                        done: step > 2,
                                        current: step === 2,
                                    }"
                                >
                                    <span>2</span
                                    >{{ L('Your details', 'Twoje dane') }}
                                </li>
                                <li :class="{ current: step === 3 }">
                                    <span>3</span
                                    >{{ L('Confirm', 'Potwierdź') }}
                                </li>
                            </ol>

                            <!-- Step 1 -->
                            <div v-reveal class="panel">
                                <div class="panel-head">
                                    <h3>
                                        {{ L('Choose a day', 'Wybierz dzień') }}
                                    </h3>
                                    <p>
                                        {{
                                            L(
                                                'Times are shown for the selected timezone.',
                                                'Godziny w wybranej strefie czasowej.',
                                            )
                                        }}
                                    </p>
                                </div>

                                <div
                                    class="date-strip"
                                    role="listbox"
                                    :aria-label="
                                        L('Available days', 'Dostępne dni')
                                    "
                                >
                                    <button
                                        v-for="d in days"
                                        :key="d.iso"
                                        type="button"
                                        role="option"
                                        class="date-chip"
                                        :class="{
                                            active: selectedDate === d.iso,
                                        }"
                                        :aria-selected="selectedDate === d.iso"
                                        @click="pickDate(d.iso)"
                                    >
                                        <small>{{ d.weekday }}</small>
                                        <strong>{{ d.day }}</strong>
                                        <small>{{ d.month }}</small>
                                    </button>
                                </div>

                                <div class="panel-head slots-head">
                                    <h3>
                                        {{
                                            L(
                                                'Choose a time',
                                                'Wybierz godzinę',
                                            )
                                        }}
                                    </h3>
                                    <select
                                        v-model="timezone"
                                        class="tz-select"
                                        :aria-label="
                                            L('Timezone', 'Strefa czasowa')
                                        "
                                    >
                                        <option value="Poland (CET / GMT+1)">
                                            Poland (CET)
                                        </option>
                                        <option value="UK (GMT / London)">
                                            UK (London)
                                        </option>
                                        <option value="Western Europe (CET)">
                                            Western Europe (CET)
                                        </option>
                                    </select>
                                </div>

                                <div
                                    class="slot-grid"
                                    :class="{ loading: slotsLoading }"
                                >
                                    <button
                                        v-for="(slot, i) in availableSlots"
                                        :key="`${selectedDate}-${slot}`"
                                        type="button"
                                        class="slot"
                                        :class="{
                                            active: selectedSlot === slot,
                                        }"
                                        :style="{
                                            animationDelay: `${i * 30}ms`,
                                        }"
                                        @click="selectedSlot = slot"
                                    >
                                        {{ slot }}
                                    </button>
                                    <p
                                        v-if="!availableSlots.length"
                                        class="no-slots"
                                    >
                                        {{
                                            L(
                                                'No free slots on this day — please choose another date.',
                                                'Brak wolnych terminów — wybierz inny dzień.',
                                            )
                                        }}
                                    </p>
                                </div>
                            </div>

                            <!-- Step 2 -->
                            <form
                                v-reveal
                                class="panel"
                                novalidate
                                @submit.prevent="submitBooking"
                            >
                                <div class="panel-head">
                                    <h3>
                                        {{ L('Your details', 'Twoje dane') }}
                                    </h3>
                                    <p>
                                        {{
                                            L(
                                                'Where should we send the meeting details?',
                                                'Gdzie wysłać szczegóły spotkania?',
                                            )
                                        }}
                                    </p>
                                </div>

                                <div class="field-grid">
                                    <label class="field">
                                        <span
                                            >{{
                                                L(
                                                    'Full name',
                                                    'Imię i nazwisko',
                                                )
                                            }}
                                            <em>*</em></span
                                        >
                                        <input
                                            v-model="studentName"
                                            type="text"
                                            autocomplete="name"
                                            placeholder="Kasia Kowalska"
                                            required
                                        />
                                    </label>
                                    <label class="field">
                                        <span
                                            >{{
                                                L(
                                                    'Email address',
                                                    'Adres email',
                                                )
                                            }}
                                            <em>*</em></span
                                        >
                                        <input
                                            v-model="studentEmail"
                                            type="email"
                                            autocomplete="email"
                                            placeholder="kasia@example.pl"
                                            required
                                        />
                                    </label>
                                    <label class="field">
                                        <span>{{
                                            L(
                                                'Phone / WhatsApp',
                                                'Telefon / WhatsApp',
                                            )
                                        }}</span>
                                        <input
                                            v-model="studentPhone"
                                            type="tel"
                                            autocomplete="tel"
                                            placeholder="+48 … / +44 …"
                                        />
                                    </label>
                                    <label class="field">
                                        <span>{{
                                            L(
                                                'Current English level',
                                                'Twój poziom angielskiego',
                                            )
                                        }}</span>
                                        <select v-model="englishLevel">
                                            <option value="Beginner (A1-A2)">
                                                {{
                                                    L(
                                                        'Beginner (A1–A2)',
                                                        'Początkujący (A1–A2)',
                                                    )
                                                }}
                                            </option>
                                            <option
                                                value="Intermediate (B1-B2)"
                                            >
                                                {{
                                                    L(
                                                        'Intermediate (B1–B2)',
                                                        'Średniozaawansowany (B1–B2)',
                                                    )
                                                }}
                                            </option>
                                            <option
                                                value="Upper Intermediate (B2-C1)"
                                            >
                                                {{
                                                    L(
                                                        'Upper intermediate (B2–C1)',
                                                        'Wyższy średni (B2–C1)',
                                                    )
                                                }}
                                            </option>
                                            <option value="Not sure">
                                                {{
                                                    L(
                                                        'Not sure — check my level',
                                                        'Nie wiem — sprawdź mój poziom',
                                                    )
                                                }}
                                            </option>
                                        </select>
                                    </label>
                                </div>

                                <div class="field">
                                    <span>{{
                                        L('Platform', 'Platforma')
                                    }}</span>
                                    <div class="segmented">
                                        <button
                                            v-for="p in platforms"
                                            :key="p.id"
                                            type="button"
                                            :class="{
                                                active: platform === p.id,
                                            }"
                                            :aria-pressed="platform === p.id"
                                            @click="platform = p.id"
                                        >
                                            {{ p.label }}
                                        </button>
                                    </div>
                                </div>

                                <div class="field">
                                    <span>{{
                                        L('Interested in', 'Interesuje mnie')
                                    }}</span>
                                    <div class="choice-grid">
                                        <button
                                            v-for="lt in lessonTypes"
                                            :key="lt.id"
                                            type="button"
                                            class="choice"
                                            :class="{
                                                active: lessonType === lt.id,
                                            }"
                                            :aria-pressed="lessonType === lt.id"
                                            @click="lessonType = lt.id"
                                        >
                                            <span
                                                class="radio"
                                                aria-hidden="true"
                                            ></span
                                            >{{ lt.label }}
                                        </button>
                                    </div>
                                </div>

                                <label class="field">
                                    <span
                                        >{{
                                            L(
                                                'What is your biggest English barrier?',
                                                'Co jest Twoją największą barierą?',
                                            )
                                        }}
                                        <small
                                            >({{
                                                L('optional', 'opcjonalnie')
                                            }})</small
                                        ></span
                                    >
                                    <textarea
                                        v-model="notes"
                                        rows="3"
                                        :placeholder="
                                            L(
                                                'e.g. I want to prepare for job interviews in London',
                                                'np. Boję się mówić w pracy z native speakerami',
                                            )
                                        "
                                    ></textarea>
                                </label>

                                <transition name="fade">
                                    <p
                                        v-if="errorMessage"
                                        class="form-error"
                                        role="alert"
                                    >
                                        {{ errorMessage }}
                                    </p>
                                </transition>

                                <button
                                    class="button button-primary confirm-btn"
                                    type="submit"
                                    :disabled="isSubmitting"
                                >
                                    {{
                                        isSubmitting
                                            ? L('Confirming…', 'Potwierdzanie…')
                                            : L(
                                                  'Confirm booking',
                                                  'Potwierdź rezerwację',
                                              )
                                    }}
                                </button>
                            </form>
                        </div>

                        <!-- Summary -->
                        <aside v-reveal="120" class="summary">
                            <span class="free-sticker" aria-hidden="true">{{
                                L('FREE!', 'GRATIS!')
                            }}</span>
                            <h3>{{ L('Your session', 'Twoja sesja') }}</h3>
                            <div class="summary-row">
                                <span>{{ L('Session', 'Sesja') }}</span>
                                <strong>{{
                                    lessonTypes.find((l) => l.id === lessonType)
                                        ?.label
                                }}</strong>
                            </div>
                            <div class="summary-row">
                                <span>{{ L('Date', 'Data') }}</span>
                                <strong>{{ prettyDate }}</strong>
                            </div>
                            <div class="summary-row">
                                <span>{{ L('Time', 'Godzina') }}</span>
                                <strong :class="{ muted: !selectedSlot }">{{
                                    selectedSlot ||
                                    L('Not selected', 'Nie wybrano')
                                }}</strong>
                            </div>
                            <div class="summary-row">
                                <span>{{ L('Platform', 'Platforma') }}</span>
                                <strong>{{
                                    platforms.find((p) => p.id === platform)
                                        ?.label
                                }}</strong>
                            </div>
                            <div class="summary-total">
                                <span>{{ L('Price', 'Cena') }}</span>
                                <strong>{{ L('Free', 'Gratis') }}</strong>
                            </div>
                            <ul class="summary-points">
                                <li>
                                    {{
                                        L(
                                            'Level check & personal plan',
                                            'Sprawdzenie poziomu i plan nauki',
                                        )
                                    }}
                                </li>
                                <li>
                                    {{
                                        L(
                                            'No payment details needed',
                                            'Bez podawania danych płatniczych',
                                        )
                                    }}
                                </li>
                                <li>
                                    {{
                                        L(
                                            'Reschedule any time on WhatsApp',
                                            'Zmiana terminu przez WhatsApp',
                                        )
                                    }}
                                </li>
                            </ul>
                        </aside>
                    </div>
                </transition>
            </section>
        </main>

        <CartDrawer />
        <WhatsAppBubble />
        <SiteFooter />
    </div>
</template>

<style scoped>
.booking-section {
    position: relative;
    isolation: isolate;
    padding: 8px 0 96px;
}

.bk-bubble {
    position: absolute;
    z-index: -1;
    border-radius: 50%;
    pointer-events: none;
    background:
        radial-gradient(
            circle at 30% 26%,
            rgba(255, 255, 255, 1) 0 7%,
            rgba(255, 255, 255, 0) 14%
        ),
        radial-gradient(
            circle at 50% 50%,
            rgba(255, 255, 255, 0) 56%,
            rgba(255, 160, 210, 0.35) 70%,
            rgba(255, 220, 90, 0.5) 82%,
            rgba(255, 255, 255, 0.9) 90%,
            rgba(255, 255, 255, 0) 93%
        );
    animation: bk-float 9s ease-in-out infinite;
}

.bk1 {
    width: 220px;
    height: 220px;
    left: -90px;
    top: 260px;
}
.bk2 {
    width: 130px;
    height: 130px;
    right: -50px;
    bottom: 160px;
    animation-delay: -4s;
}

@keyframes bk-float {
    0%,
    100% {
        translate: 0 0;
    }
    50% {
        translate: 6px -18px;
    }
}

/* three quick reasons to book */
.bk-perks {
    list-style: none;
    margin: 0 0 28px;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
}

.perk {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 16px 18px;
    border-radius: 22px;
    transition: transform 0.3s var(--ease-spring);
}

.perk:nth-child(1) {
    rotate: -1.2deg;
}
.perk:nth-child(3) {
    rotate: 1.2deg;
}

.perk:hover {
    transform: translateY(-4px) rotate(0deg);
}

.perk-icon {
    flex-shrink: 0;
    width: 50px;
    height: 50px;
    border-radius: 16px;
    display: grid;
    place-items: center;
    font-size: 26px;
}

.perk strong {
    display: block;
    font-size: 15px;
    font-weight: 900;
    line-height: 1.2;
}

.perk small {
    display: block;
    margin-top: 3px;
    font-size: 12px;
    font-weight: 700;
    line-height: 1.4;
    opacity: 0.85;
}

.perk-pink {
    background: var(--pink);
    color: #fff;
    box-shadow: 0 8px 0 -2px #b80064;
}
.perk-pink .perk-icon {
    background: #fff;
    color: var(--pink);
}

.perk-yellow {
    background: var(--yellow);
    color: var(--ink);
    box-shadow: 0 8px 0 -2px #d9a800;
}
.perk-yellow .perk-icon {
    background: var(--ink);
    color: var(--yellow);
}

.perk-dark {
    background: var(--ink);
    color: #fff;
    box-shadow: 0 8px 0 -2px #000;
}
.perk-dark .perk-icon {
    background: var(--yellow);
    color: var(--ink);
}

.booking-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 340px;
    gap: 28px;
    align-items: start;
}

.booking-main {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
    min-width: 0;
}

/* grid children must be allowed to shrink below the 14-day strip's width */
.booking-main > *,
.booking-layout > * {
    min-width: 0;
}

/* Stepper */
.stepper {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    gap: 8px;
    counter-reset: s;
}

.stepper li {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 14px;
    border-radius: 14px;
    background: #fff;
    border: 1px solid var(--line);
    font-size: 13px;
    font-weight: 800;
    color: var(--muted);
    transition: all 0.35s var(--ease-out);
}

.stepper li span {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--surface);
    border: 1px solid var(--line);
    font-size: 12px;
    transition: all 0.35s var(--ease-out);
}

.stepper li.current {
    color: #fff;
    background: var(--pink);
    border-color: var(--pink);
    box-shadow: 0 6px 0 #b80064;
    transform: translateY(-2px);
}

.stepper li.current span {
    background: var(--yellow);
    border-color: var(--yellow);
    color: var(--ink);
}

.stepper li.done {
    color: var(--ink);
    background: var(--yellow-soft, #fff7cc);
    border-color: var(--yellow);
}

.stepper li.done span {
    background: var(--ink);
    border-color: var(--ink);
    color: var(--yellow);
}

/* Panels */
.panel {
    background: #fff;
    border: 2px solid #fbd3e6;
    border-radius: 26px;
    padding: 28px;
    box-shadow:
        0 24px 40px -30px rgba(224, 6, 122, 0.4),
        0 6px 0 -1px var(--yellow);
}

.panel-head {
    margin-bottom: 16px;
}

.panel-head h3 {
    margin: 0;
    font-size: 18px;
    font-weight: 900;
    letter-spacing: -0.3px;
}

.panel-head p {
    margin: 4px 0 0;
    font-size: 13px;
    color: var(--muted);
}

.slots-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 26px;
}

.tz-select {
    padding: 8px 12px;
    border: 1.5px solid var(--line);
    border-radius: 10px;
    background: #fff;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--ink);
}

/* Date strip */
.date-strip {
    mask-image: linear-gradient(90deg, #000 88%, transparent);
    -webkit-mask-image: linear-gradient(90deg, #000 88%, transparent);
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding: 4px 2px 8px;
    scroll-snap-type: x proximity;
    scrollbar-width: thin;
}

.date-chip {
    flex: 0 0 68px;
    scroll-snap-align: start;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 10px 0;
    border-radius: 14px;
    border: 1.5px solid var(--line);
    background: #fff;
    cursor: pointer;
    font: inherit;
    color: var(--ink);
    transition:
        transform 0.3s var(--ease-spring),
        border-color 0.2s,
        background-color 0.2s,
        color 0.2s,
        box-shadow 0.3s;
}

.date-chip small {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--muted);
}

.date-chip strong {
    font-size: 20px;
    font-weight: 900;
    line-height: 1.1;
}

.date-chip:hover {
    border-color: var(--pink);
    transform: translateY(-2px);
}

.date-chip.active {
    background: var(--pink);
    border-color: var(--pink);
    color: #fff;
    transform: translateY(-3px);
    box-shadow: 0 6px 0 #b80064;
}

.date-chip.active small {
    color: rgba(255, 255, 255, 0.85);
}

/* Slots */
.slot-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(118px, 1fr));
    gap: 8px;
    transition: opacity 0.2s;
}

.slot-grid.loading {
    opacity: 0.45;
    pointer-events: none;
}

.slot {
    padding: 11px 8px;
    border-radius: 12px;
    border: 1.5px solid var(--line);
    background: #fff;
    font: inherit;
    font-size: 13px;
    font-weight: 800;
    color: var(--ink-2);
    cursor: pointer;
    font-variant-numeric: tabular-nums;
    animation: slot-in 0.4s var(--ease-out) both;
    transition:
        border-color 0.2s,
        background-color 0.2s,
        color 0.2s,
        transform 0.3s var(--ease-spring);
}

@keyframes slot-in {
    from {
        opacity: 0;
        transform: translateY(6px);
    }
}

.slot:hover {
    border-color: var(--pink);
    color: var(--pink);
}

.slot.active {
    background: var(--ink);
    border-color: var(--ink);
    color: var(--yellow);
    transform: translateY(-2px);
    box-shadow: 0 5px 0 var(--yellow);
}

.no-slots {
    grid-column: 1 / -1;
    margin: 0;
    color: var(--muted);
    font-size: 14px;
}

/* Fields */
.field-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0 14px;
}

.field {
    display: block;
    margin-bottom: 16px;
}

.field > span {
    display: block;
    margin-bottom: 7px;
    font-size: 12.5px;
    font-weight: 800;
    color: var(--ink-2);
}

.field > span em {
    font-style: normal;
    color: var(--pink);
}

.field > span small {
    font-weight: 600;
    color: var(--muted);
}

.field input,
.field select,
.field textarea {
    width: 100%;
    padding: 12px 14px;
    border: 1.5px solid #e6dce3;
    border-radius: 12px;
    background: #fff;
    font-size: 14px;
    color: var(--ink);
    transition:
        border-color 0.2s,
        box-shadow 0.2s;
}

.field input:focus,
.field select:focus,
.field textarea:focus {
    outline: none;
    border-color: var(--pink);
    box-shadow: 0 0 0 4px rgba(224, 6, 122, 0.12);
}

.segmented {
    position: relative;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
    padding: 4px;
    border-radius: 14px;
    background: var(--surface);
    border: 1px solid var(--line);
}

.segmented button {
    padding: 10px;
    border: 0;
    border-radius: 10px;
    background: none;
    font: inherit;
    font-size: 13px;
    font-weight: 800;
    color: var(--muted);
    cursor: pointer;
    transition:
        background-color 0.25s,
        color 0.25s,
        box-shadow 0.25s;
}

.segmented button.active {
    background: #fff;
    color: var(--ink);
    box-shadow:
        0 1px 2px rgba(23, 21, 27, 0.08),
        0 4px 10px -4px rgba(23, 21, 27, 0.18);
}

.choice-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
}

.choice {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 14px;
    border-radius: 12px;
    border: 1.5px solid var(--line);
    background: #fff;
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    color: var(--ink-2);
    text-align: left;
    cursor: pointer;
    transition:
        border-color 0.2s,
        background-color 0.2s;
}

.radio {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    border-radius: 50%;
    border: 2px solid #cfc5cc;
    transition: border 0.25s var(--ease-out);
}

.choice:hover {
    border-color: #cfc5cc;
}

.choice.active {
    border-color: var(--ink);
    background: var(--surface);
    color: var(--ink);
}

.choice.active .radio {
    border: 5px solid var(--pink);
}

.form-error {
    margin: 0 0 14px;
    padding: 10px 14px;
    border-radius: 10px;
    background: #fff1f1;
    color: #b42318;
    font-size: 13px;
    font-weight: 700;
}

.confirm-btn {
    width: 100%;
    padding: 16px;
    font-size: 15px;
    border-radius: 14px;
}

/* Summary */
.summary {
    position: sticky;
    top: 96px;
    padding: 26px 24px 24px;
    border-radius: 26px;
    background: linear-gradient(160deg, #e0067a 0%, #b80064 100%);
    color: #fff;
    box-shadow:
        0 30px 50px -28px rgba(224, 6, 122, 0.7),
        0 8px 0 -2px var(--yellow);
    overflow: hidden;
}

.free-sticker {
    position: absolute;
    right: 16px;
    top: 14px;
    padding: 6px 14px;
    border-radius: 999px;
    background: var(--yellow);
    color: var(--ink);
    font-size: 13px;
    font-weight: 900;
    letter-spacing: 0.6px;
    rotate: 8deg;
    box-shadow: 0 6px 14px -6px rgba(0, 0, 0, 0.5);
    animation: bk-wiggle 3.2s ease-in-out infinite;
}

@keyframes bk-wiggle {
    0%,
    100% {
        rotate: 8deg;
    }
    50% {
        rotate: 2deg;
    }
}

@media (prefers-reduced-motion: reduce) {
    .bk-bubble,
    .free-sticker {
        animation: none;
    }
}

@media (max-width: 900px) {
    .bk-perks {
        grid-template-columns: 1fr;
    }
    .perk:nth-child(1),
    .perk:nth-child(3) {
        rotate: 0deg;
    }
}

.summary::before {
    content: '';
    position: absolute;
    width: 240px;
    height: 240px;
    right: -100px;
    top: -110px;
    border-radius: 50%;
    background: radial-gradient(
        circle,
        rgba(255, 210, 31, 0.45),
        transparent 70%
    );
    pointer-events: none;
}

.summary h3 {
    position: relative;
    margin: 0 0 16px;
    font-size: 18px;
    font-weight: 900;
}

.summary-row {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 11px 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.22);
    font-size: 13px;
}

.summary-row span {
    color: rgba(255, 255, 255, 0.78);
}

.summary-row strong {
    text-align: right;
    font-weight: 800;
}

.summary-row strong.muted {
    color: rgba(255, 255, 255, 0.45);
}

.summary-total {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 16px 0 6px;
}

.summary-total span {
    color: rgba(255, 255, 255, 0.6);
    font-size: 13px;
}

.summary-total strong {
    font-size: 26px;
    font-weight: 900;
    color: var(--yellow);
}

.summary-points {
    list-style: none;
    margin: 10px 0 0;
    padding: 14px 0 0;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    display: grid;
    gap: 8px;
}

.summary-points li {
    position: relative;
    padding-left: 22px;
    font-size: 12.5px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.92);
}

.summary-points li::before {
    content: '✓';
    position: absolute;
    left: 0;
    top: 0;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--yellow);
    color: var(--ink);
    font-size: 10px;
    font-weight: 900;
}

/* Success */
.success-card {
    max-width: 620px;
    margin: 0 auto;
    padding: 44px 36px;
    border-radius: 26px;
    background: #fff;
    border: 1px solid var(--line);
    box-shadow: var(--shadow-lg);
    text-align: center;
}

.success-check {
    width: 76px;
    height: 76px;
    margin-bottom: 14px;
}

.success-check circle {
    fill: none;
    stroke: var(--success);
    stroke-width: 3;
    stroke-dasharray: 152;
    stroke-dashoffset: 152;
    animation: draw 0.7s var(--ease-out) forwards;
}

.success-check path {
    fill: none;
    stroke: var(--success);
    stroke-width: 3.5;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 40;
    stroke-dashoffset: 40;
    animation: draw 0.45s var(--ease-out) 0.55s forwards;
}

@keyframes draw {
    to {
        stroke-dashoffset: 0;
    }
}

.success-card h2 {
    margin: 0 0 8px;
    font-size: 28px;
    font-weight: 900;
    letter-spacing: -0.6px;
}

.success-lead {
    margin: 0 auto 24px;
    max-width: 440px;
    color: var(--muted);
    line-height: 1.6;
}

.success-details {
    margin: 0;
    display: grid;
    border: 1px solid var(--line);
    border-radius: 16px;
    text-align: left;
    overflow: hidden;
}

.success-details div {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    padding: 13px 18px;
    border-top: 1px solid var(--line);
    font-size: 14px;
}

.success-details div:first-child {
    border-top: 0;
}

.success-details dt {
    color: var(--muted);
}

.success-details dd {
    margin: 0;
    font-weight: 800;
    text-align: right;
    overflow-wrap: anywhere;
}

.success-details a {
    color: var(--pink);
}

.success-note {
    margin: 16px 0 0;
    font-size: 13px;
    color: var(--muted);
}

.success-actions {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 24px;
}

.swap-enter-active,
.swap-leave-active {
    transition:
        opacity 0.35s,
        transform 0.45s var(--ease-out);
}

.swap-enter-from,
.swap-leave-to {
    opacity: 0;
    transform: translateY(14px);
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.25s;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

@media (max-width: 960px) {
    .booking-layout {
        grid-template-columns: 1fr;
    }

    .summary {
        position: static;
    }
}

@media (max-width: 600px) {
    .panel {
        padding: 20px 16px;
    }

    .field-grid,
    .choice-grid {
        grid-template-columns: 1fr;
    }

    .stepper li {
        flex-direction: column;
        gap: 6px;
        padding: 10px 6px;
        font-size: 11.5px;
        text-align: center;
    }

    .success-card {
        padding: 32px 20px;
    }
}
</style>
