<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import {
    PhCaretLeft,
    PhCaretRight,
    PhUsersThree,
    PhVideoCamera,
} from '@phosphor-icons/vue';
import { computed, ref } from 'vue';
import { useTranslations } from '@/composables/useTranslations';
import { platformLabel } from '@/lib/admin';
import { studentLesson } from '@/lib/student';

type Ev = {
    id: number;
    title: string | null;
    date: string;
    time_slot: string;
    lesson_type: string;
    platform: string;
    meeting_link: string | null;
    status: string;
    group: boolean;
};
const props = defineProps<{
    month: string;
    from: string;
    to: string;
    events: Ev[];
}>();

const { locale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);
const loc = computed(() => (locale.value === 'pl' ? 'pl-PL' : 'en-GB'));

const pad = (n: number) => String(n).padStart(2, '0');
const key = (d: Date) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayKey = key(new Date());
const first = computed(() => new Date(`${props.month}-01T00:00:00`));
const title = computed(() =>
    first.value.toLocaleDateString(loc.value, {
        month: 'long',
        year: 'numeric',
    }),
);
const shift = (n: number) => {
    const d = new Date(
        first.value.getFullYear(),
        first.value.getMonth() + n,
        1,
    );
    return `/student/calendar?month=${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};
const weekdays = computed(() =>
    Array.from({ length: 7 }, (_, i) =>
        new Date(2024, 0, 1 + i).toLocaleDateString(loc.value, {
            weekday: 'short',
        }),
    ),
);

const days = computed(() => {
    const out: Array<{
        key: string;
        n: number;
        inMonth: boolean;
        events: Ev[];
    }> = [];
    const d = new Date(`${props.from}T00:00:00`);
    const end = new Date(`${props.to}T00:00:00`);
    while (d <= end) {
        const k = key(d);
        out.push({
            key: k,
            n: d.getDate(),
            inMonth: d.getMonth() === first.value.getMonth(),
            events: props.events.filter((e) => e.date === k),
        });
        d.setDate(d.getDate() + 1);
    }
    return out;
});

const startOf = (slot: string) => slot.split('-')[0].trim();
const upcoming = computed(() => props.events.filter((e) => e.date >= todayKey));
const picked = ref<string | null>(null);
const shown = computed(() =>
    picked.value
        ? props.events.filter((e) => e.date === picked.value)
        : upcoming.value,
);
const dayName = (k: string) =>
    new Date(`${k}T00:00:00`).toLocaleDateString(loc.value, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });
const name = (e: Ev) =>
    e.group
        ? (e.title ?? L('Group class', 'Zajęcia grupowe'))
        : studentLesson(e.lesson_type, locale.value);
</script>

<template>
    <Head :title="L('My Calendar', 'Mój kalendarz')" />
    <div class="sp-page">
        <header class="sp-hero">
            <div>
                <h1>{{ L('My Calendar', 'Mój kalendarz') }}</h1>
                <p>
                    {{
                        L(
                            'Your lessons and the group classes of your programs. Your coach keeps this up to date for you.',
                            'Twoje lekcje i zajęcia grupowe z Twoich programów. Trener aktualizuje go za Ciebie.',
                        )
                    }}
                </p>
            </div>
            <Link href="/student/book" class="sp-btn"
                ><PhVideoCamera />
                {{ L('Book a Lesson', 'Zarezerwuj lekcję') }}</Link
            >
        </header>

        <div class="cal-wrap">
            <section class="sp-card cal">
                <div class="cal-head">
                    <Link
                        :href="shift(-1)"
                        class="cal-nav"
                        :aria-label="L('Previous month', 'Poprzedni miesiąc')"
                        preserve-scroll
                        ><PhCaretLeft
                    /></Link>
                    <h2>{{ title }}</h2>
                    <Link
                        :href="shift(1)"
                        class="cal-nav"
                        :aria-label="L('Next month', 'Następny miesiąc')"
                        preserve-scroll
                        ><PhCaretRight
                    /></Link>
                </div>
                <div class="cal-grid cal-dow">
                    <span v-for="w in weekdays" :key="w">{{ w }}</span>
                </div>
                <div class="cal-grid">
                    <button
                        v-for="d in days"
                        :key="d.key"
                        type="button"
                        class="cal-day"
                        :class="{
                            out: !d.inMonth,
                            today: d.key === todayKey,
                            has: d.events.length,
                            on: picked === d.key,
                        }"
                        :disabled="!d.events.length"
                        @click="picked = picked === d.key ? null : d.key"
                    >
                        <b>{{ d.n }}</b>
                        <span v-if="d.events.length" class="cal-dots"
                            ><i
                                v-for="e in d.events.slice(0, 3)"
                                :key="e.id"
                                :class="{ g: e.group }"
                            ></i
                        ></span>
                    </button>
                </div>
                <p class="cal-key">
                    <i></i> {{ L('Your lesson', 'Twoja lekcja') }}
                    <i class="g"></i> {{ L('Group class', 'Zajęcia grupowe') }}
                </p>
            </section>

            <section class="sp-card cal-list">
                <h2>
                    {{
                        picked ? dayName(picked) : L('Coming Up', 'Nadchodzące')
                    }}
                </h2>
                <button
                    v-if="picked"
                    type="button"
                    class="cal-clear"
                    @click="picked = null"
                >
                    {{ L('Show everything', 'Pokaż wszystko') }}
                </button>
                <ul v-if="shown.length">
                    <li v-for="e in shown" :key="e.id" :class="{ g: e.group }">
                        <div class="cal-when">
                            <strong>{{ startOf(e.time_slot) }}</strong>
                            <small>{{
                                new Date(
                                    `${e.date}T00:00:00`,
                                ).toLocaleDateString(loc, {
                                    day: 'numeric',
                                    month: 'short',
                                })
                            }}</small>
                        </div>
                        <div class="cal-what">
                            <strong
                                ><PhUsersThree v-if="e.group" />
                                {{ name(e) }}</strong
                            >
                            <small
                                >{{ e.time_slot }} ·
                                {{ platformLabel(e.platform) }}</small
                            >
                            <span
                                v-if="e.status === 'pending'"
                                class="sp-pill warn"
                                >{{
                                    L(
                                        'Waiting for confirmation',
                                        'Czeka na potwierdzenie',
                                    )
                                }}</span
                            >
                        </div>
                        <a
                            v-if="e.meeting_link"
                            :href="e.meeting_link"
                            target="_blank"
                            rel="noopener"
                            class="sp-btn sm"
                            >{{ L('Join', 'Dołącz') }}</a
                        >
                        <small
                            v-else-if="e.platform !== 'whatsapp'"
                            class="cal-soon"
                            >{{ L('Link coming soon', 'Link wkrótce') }}</small
                        >
                    </li>
                </ul>
                <p v-else class="sp-empty">
                    <strong>{{
                        L('Nothing planned yet', 'Nic jeszcze nie zaplanowano')
                    }}</strong>
                    {{
                        L(
                            'When your coach adds a lesson or a class for you, it shows up here.',
                            'Gdy trener doda lekcję lub zajęcia, pojawią się tutaj.',
                        )
                    }}
                </p>
            </section>
        </div>
    </div>
</template>

<style scoped>
.cal-wrap {
    display: grid;
    grid-template-columns: minmax(0, 1.5fr) minmax(280px, 1fr);
    gap: 18px;
    align-items: start;
}
.cal-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
}
.cal-head h2 {
    margin: 0;
    font-size: 19px;
    font-weight: 900;
    text-transform: capitalize;
}
.cal-nav {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border-radius: 12px;
    border: 1px solid #ece7f0;
    color: #17151b;
}
.cal-nav:hover {
    background: #f7f3f9;
}
.cal-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 6px;
}
.cal-dow {
    margin-bottom: 6px;
}
.cal-dow span {
    text-align: center;
    font-size: 12px;
    font-weight: 800;
    color: #9a93a3;
    text-transform: uppercase;
}
.cal-day {
    position: relative;
    aspect-ratio: 1 / 0.9;
    min-height: 46px;
    min-width: 0;
    padding: 0;
    border-radius: 12px;
    border: 1px solid transparent;
    background: #faf8fc;
    font: inherit;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    color: #17151b;
    cursor: default;
}
.cal-day b {
    font-size: 14px;
    font-weight: 800;
}
.cal-day.out {
    background: transparent;
    color: #c2bcc9;
}
.cal-day.today {
    border-color: #e0067a;
}
.cal-day.has {
    background: #fde7f2;
    cursor: pointer;
}
.cal-day.has:hover,
.cal-day.on {
    background: #e0067a;
    color: #fff;
}
.cal-dots {
    display: flex;
    gap: 3px;
}
.cal-dots i,
.cal-key i {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #e0067a;
    display: inline-block;
}
.cal-dots i.g,
.cal-key i.g {
    background: #ffb400;
}
.cal-day.on .cal-dots i {
    background: #fff;
}
.cal-key {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 14px 0 0;
    font-size: 13px;
    color: #6b6573;
    font-weight: 700;
}
.cal-key i.g {
    margin-left: 10px;
}
.cal-list h2 {
    margin: 0 0 12px;
    font-size: 17px;
}
.cal-clear {
    background: none;
    border: 0;
    color: #b0045f;
    font: inherit;
    font-weight: 800;
    font-size: 13px;
    cursor: pointer;
    padding: 0;
    margin: -6px 0 10px;
}
.cal-list ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
}
.cal-list li {
    display: flex;
    gap: 12px;
    align-items: center;
    padding: 12px;
    border-radius: 14px;
    background: #fff7fb;
    border-left: 4px solid #e0067a;
}
.cal-list li.g {
    background: #fffaf0;
    border-left-color: #ffb400;
}
.cal-when {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 52px;
}
.cal-when strong {
    font-size: 17px;
    font-weight: 900;
}
.cal-when small {
    color: #6b6573;
    font-weight: 700;
}
.cal-what {
    display: flex;
    flex-direction: column;
    gap: 3px;
    flex: 1;
    min-width: 0;
}
.cal-what strong {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 15px;
}
.cal-what small {
    color: #6b6573;
}
.sp-btn.sm {
    padding: 8px 14px;
    font-size: 13px;
}
@media (max-width: 1000px) {
    .cal-wrap {
        grid-template-columns: 1fr;
    }
}
.cal-soon {
    color: #6b6472;
    font-size: 13px;
    white-space: nowrap;
}
</style>
