<script setup lang="ts">
import { Head, useForm } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';
import { useTranslations } from '@/composables/useTranslations';

const { locale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);

const today = new Date().toISOString().slice(0, 10);
const form = useForm({
    booking_date: today,
    time_slot: '',
    lesson_type: '1to1',
    platform: 'zoom',
    english_level: 'Intermediate (B1-B2)',
    notes: '',
});

const TYPES = computed(() => [
    {
        v: 'free_consultation',
        t: L('Free consultation', 'Bezpłatna konsultacja'),
        d: L(
            'A short chat to find the right plan',
            'Krótka rozmowa o najlepszym planie',
        ),
    },
    {
        v: 'trial_lesson',
        t: L('Trial lesson', 'Lekcja próbna'),
        d: L(
            'Try a lesson with no commitment',
            'Wypróbuj lekcję bez zobowiązań',
        ),
    },
    {
        v: '1to1',
        t: L('1-to-1 lesson', 'Lekcja indywidualna'),
        d: L(
            'Personal lesson, just you and your coach',
            'Lekcja tylko z trenerem',
        ),
    },
    {
        v: 'conversational',
        t: L('Conversation club', 'Klub konwersacji'),
        d: L('Relaxed speaking practice', 'Swobodna praktyka mówienia'),
    },
    {
        v: 'business',
        t: L('Business English', 'Angielski biznesowy'),
        d: L(
            'Meetings, emails and presentations',
            'Spotkania, e-maile, prezentacje',
        ),
    },
]);
const LEVELS = ['Beginner (A1-A2)', 'Intermediate (B1-B2)', 'Advanced (C1-C2)'];
const PLAT = [
    { v: 'zoom', t: 'Zoom' },
    { v: 'google_meet', t: 'Google Meet' },
    { v: 'whatsapp', t: 'WhatsApp' },
];

const slots = ref<string[]>([]);
const loading = ref(false);
const load = async () => {
    loading.value = true;
    form.time_slot = '';
    try {
        const r = await fetch(
            `/api/booking/available-slots?date=${form.booking_date}`,
            { headers: { Accept: 'application/json' } },
        );
        slots.value = (await r.json()).slots ?? [];
    } catch {
        slots.value = [];
    }
    loading.value = false;
};
watch(() => form.booking_date, load, { immediate: true });
const submit = () => form.post('/student/book', { preserveScroll: true });
</script>

<template>
    <Head :title="L('Book a Lesson', 'Zarezerwuj lekcję')" />
    <div class="sp-page">
        <header class="sp-hero">
            <div>
                <h1>{{ L('Book a Lesson', 'Zarezerwuj lekcję') }}</h1>
                <p>
                    {{
                        L(
                            'Pick a day and a time. It goes straight into your calendar and we let your coach know.',
                            'Wybierz dzień i godzinę. Lekcja trafi do Twojego kalendarza, a trener dostanie powiadomienie.',
                        )
                    }}
                </p>
            </div>
        </header>

        <form class="bk" @submit.prevent="submit">
            <section class="sp-card">
                <h2>
                    <b>1</b> {{ L('What kind of lesson?', 'Jaka lekcja?') }}
                </h2>
                <div class="bk-types">
                    <label
                        v-for="t in TYPES"
                        :key="t.v"
                        :class="{ on: form.lesson_type === t.v }"
                    >
                        <input
                            v-model="form.lesson_type"
                            type="radio"
                            :value="t.v"
                        />
                        <strong>{{ t.t }}</strong
                        ><small>{{ t.d }}</small>
                    </label>
                </div>
            </section>

            <section class="sp-card">
                <h2><b>2</b> {{ L('When?', 'Kiedy?') }}</h2>
                <label class="bk-f"
                    >{{ L('Day', 'Dzień')
                    }}<input
                        v-model="form.booking_date"
                        type="date"
                        :min="today"
                        class="a-input"
                        required
                /></label>
                <p class="bk-lbl">
                    {{ L('Available times', 'Dostępne godziny') }}
                </p>
                <div v-if="slots.length" class="bk-slots" role="radiogroup">
                    <button
                        v-for="s in slots"
                        :key="s"
                        type="button"
                        role="radio"
                        :aria-checked="form.time_slot === s"
                        :class="{ on: form.time_slot === s }"
                        @click="form.time_slot = s"
                    >
                        {{ s }}
                    </button>
                </div>
                <p v-else class="bk-none">
                    {{
                        loading
                            ? L(
                                  'Looking for free times…',
                                  'Szukam wolnych terminów…',
                              )
                            : L(
                                  'No free times on this day. Please try another day.',
                                  'Brak wolnych terminów tego dnia. Spróbuj innego dnia.',
                              )
                    }}
                </p>
                <span v-if="form.errors.time_slot" class="a-error">{{
                    form.errors.time_slot
                }}</span>
            </section>

            <section class="sp-card">
                <h2><b>3</b> {{ L('A few details', 'Kilka szczegółów') }}</h2>
                <div class="bk-two">
                    <label class="bk-f"
                        >{{ L('Where do we meet?', 'Gdzie się spotkamy?')
                        }}<select v-model="form.platform" class="a-input">
                            <option v-for="p in PLAT" :key="p.v" :value="p.v">
                                {{ p.t }}
                            </option>
                        </select></label
                    >
                    <label class="bk-f"
                        >{{ L('Your level', 'Twój poziom')
                        }}<select v-model="form.english_level" class="a-input">
                            <option v-for="l in LEVELS" :key="l" :value="l">
                                {{ l }}
                            </option>
                        </select></label
                    >
                </div>
                <label class="bk-f"
                    ><span
                        >{{
                            L(
                                'Anything your coach should know?',
                                'Coś, o czym trener powinien wiedzieć?',
                            )
                        }}
                        <em>{{ L('Optional', 'Opcjonalnie') }}</em></span
                    ><textarea
                        v-model="form.notes"
                        class="a-input"
                        rows="3"
                        maxlength="1000"
                    ></textarea>
                </label>
                <button
                    type="submit"
                    class="sp-btn"
                    :disabled="form.processing || !form.time_slot"
                >
                    {{
                        form.processing
                            ? L('Booking…', 'Rezerwuję…')
                            : L('Confirm My Lesson', 'Potwierdź lekcję')
                    }}
                </button>
                <span v-if="!form.time_slot" class="bk-hint">{{
                    L('Choose a time first.', 'Najpierw wybierz godzinę.')
                }}</span>
            </section>
        </form>
    </div>
</template>

<style scoped>
.bk {
    display: flex;
    flex-direction: column;
    gap: 16px;
}
.bk h2 {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0 0 14px;
    font-size: 17px;
    font-weight: 800;
}
.bk h2 b {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #e0067a;
    color: #fff;
    font-size: 14px;
}
.bk-types {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
    gap: 10px;
}
.bk-types label {
    display: flex;
    flex-direction: column;
    gap: 3px;
    padding: 14px;
    border: 2px solid #ece7f0;
    border-radius: 14px;
    cursor: pointer;
    transition:
        border-color 0.15s,
        background 0.15s;
}
.bk-types label:hover {
    border-color: #f4a6cf;
}
.bk-types label.on {
    border-color: #e0067a;
    background: #fff7fb;
}
.bk-types input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
}
.bk-types small {
    color: #6b6573;
}
.bk-f {
    display: flex;
    flex-direction: column;
    gap: 5px;
    font-size: 13px;
    font-weight: 800;
    color: #3d3745;
    margin-bottom: 12px;
}
.bk-f em {
    font-style: normal;
    font-weight: 600;
    color: #9a93a3;
}
.bk-two {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 12px;
}
.bk-lbl {
    margin: 4px 0 8px;
    font-size: 13px;
    font-weight: 800;
    color: #3d3745;
}
.bk-slots {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}
.bk-slots button {
    padding: 10px 14px;
    border: 2px solid #ece7f0;
    border-radius: 12px;
    background: #fff;
    font: inherit;
    font-weight: 800;
    font-size: 14px;
    cursor: pointer;
}
.bk-slots button:hover {
    border-color: #f4a6cf;
}
.bk-slots button.on {
    border-color: #e0067a;
    background: #e0067a;
    color: #fff;
}
.bk-none {
    margin: 0;
    padding: 14px;
    border-radius: 12px;
    background: #faf8fc;
    color: #6b6573;
}
.bk-hint {
    margin-left: 12px;
    color: #6b6573;
    font-size: 13px;
}
</style>
