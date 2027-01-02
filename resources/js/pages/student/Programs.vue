<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import {
    PhCalendarDots,
    PhChatCircleText,
    PhStorefront,
} from '@phosphor-icons/vue';
import { computed } from 'vue';
import { useTranslations } from '@/composables/useTranslations';
import { fmtDate } from '@/lib/admin';

const props = defineProps<{
    enrollments: Array<Record<string, any>>;
    more: Array<Record<string, any>>;
}>();

const { locale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);

const STATUS = computed<Record<string, { label: string; tone: string }>>(
    () => ({
        active: { label: L('Active', 'Aktywny'), tone: 'ok' },
        paused: { label: L('On hold', 'Wstrzymany'), tone: 'warn' },
        completed: { label: L('Finished', 'Zakończony'), tone: '' },
        cancelled: { label: L('Stopped', 'Zatrzymany'), tone: 'bad' },
    }),
);
const SOURCE = (s: string) =>
    s === 'bank'
        ? L('Paid by bank transfer', 'Opłacony przelewem')
        : s === 'coach'
          ? L('Added by your coach', 'Dodany przez trenera')
          : L('Paid online', 'Opłacony online');
const pct = (e: Record<string, any>) =>
    e.lessons_total
        ? Math.min(100, Math.round((e.lessons_done / e.lessons_total) * 100))
        : 0;
const money = (v: number, c = 'GBP') =>
    new Intl.NumberFormat('en-GB', { style: 'currency', currency: c }).format(
        Number(v || 0),
    );
const live = computed(() =>
    props.enrollments.filter((e) => ['active', 'paused'].includes(e.status)),
);
const past = computed(() =>
    props.enrollments.filter((e) => !['active', 'paused'].includes(e.status)),
);
</script>

<template>
    <Head :title="L('My Programs', 'Moje programy')" />
    <div class="sp-page">
        <header class="sp-hero">
            <div>
                <h1>{{ L('My Programs', 'Moje programy') }}</h1>
                <p>
                    {{
                        L(
                            'The programs you are enrolled in, how far you have come and what your coach has to say.',
                            'Programy, w których uczestniczysz, Twoje postępy i uwagi trenera.',
                        )
                    }}
                </p>
            </div>
            <Link href="/student/calendar" class="sp-btn ghost"
                ><PhCalendarDots />
                {{ L('Open My Calendar', 'Otwórz kalendarz') }}</Link
            >
        </header>

        <section v-if="live.length" class="sp-grid">
            <article v-for="e in live" :key="e.id" class="sp-card pr-card">
                <div class="pr-top">
                    <h2>{{ e.package?.name ?? L('Program', 'Program') }}</h2>
                    <span class="sp-pill" :class="STATUS[e.status].tone">{{
                        STATUS[e.status].label
                    }}</span>
                </div>
                <p class="pr-meta">
                    {{ SOURCE(e.source) }} · {{ L('Joined', 'Dołączono') }}
                    {{ fmtDate(e.started_on ?? e.created_at)
                    }}<template v-if="e.ends_on">
                        · {{ L('Until', 'Do') }}
                        {{ fmtDate(e.ends_on) }}</template
                    >
                </p>
                <div v-if="e.lessons_total" class="pr-prog">
                    <div
                        class="pr-bar"
                        role="progressbar"
                        :aria-valuenow="pct(e)"
                        aria-valuemin="0"
                        aria-valuemax="100"
                    >
                        <i :style="{ width: pct(e) + '%' }"></i>
                    </div>
                    <small>{{
                        L(
                            `${e.lessons_done} of ${e.lessons_total} lessons done`,
                            `${e.lessons_done} z ${e.lessons_total} lekcji`,
                        )
                    }}</small>
                </div>
                <blockquote v-if="e.coach_note" class="pr-note">
                    <PhChatCircleText weight="duotone" /> {{ e.coach_note }}
                </blockquote>
            </article>
        </section>

        <section v-else class="sp-card sp-empty">
            <strong>{{
                L(
                    'You are not in a program yet',
                    'Nie jesteś jeszcze w żadnym programie',
                )
            }}</strong>
            {{
                L(
                    'Pick a package and your coach will set you up. It will appear here straight after payment.',
                    'Wybierz pakiet, a trener Cię zapisze. Po płatności pojawi się tutaj.',
                )
            }}
            <div style="margin-top: 14px">
                <Link href="/student/packages" class="sp-btn"
                    ><PhStorefront />
                    {{ L('See Packages', 'Zobacz pakiety') }}</Link
                >
            </div>
        </section>

        <section v-if="past.length" class="sp-card">
            <h2>{{ L('Earlier Programs', 'Wcześniejsze programy') }}</h2>
            <ul class="pr-list">
                <li v-for="e in past" :key="e.id">
                    <strong>{{ e.package?.name }}</strong>
                    <span class="sp-pill" :class="STATUS[e.status].tone">{{
                        STATUS[e.status].label
                    }}</span>
                </li>
            </ul>
        </section>

        <section v-if="more.length" class="sp-card">
            <h2>{{ L('Keep Going', 'Kontynuuj naukę') }}</h2>
            <p class="sp-sub">
                {{
                    L(
                        'Other programs you can join.',
                        'Inne programy, do których możesz dołączyć.',
                    )
                }}
            </p>
            <div class="sp-grid">
                <Link
                    v-for="p in more"
                    :key="p.id"
                    href="/student/packages"
                    class="pr-more"
                >
                    <strong>{{ p.name }}</strong>
                    <span
                        >{{ money(p.price, p.currency)
                        }}<small v-if="p.unit">&nbsp;{{ p.unit }}</small></span
                    >
                </Link>
            </div>
        </section>
    </div>
</template>

<style scoped>
.pr-card {
    display: flex;
    flex-direction: column;
    gap: 10px;
}
.pr-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
}
.pr-top h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 800;
}
.pr-meta {
    margin: 0;
    color: #6b6573;
    font-size: 13px;
}
.pr-prog {
    display: flex;
    flex-direction: column;
    gap: 6px;
}
.pr-bar {
    height: 10px;
    border-radius: 999px;
    background: #f1edf4;
    overflow: hidden;
}
.pr-bar i {
    display: block;
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, #e0067a, #ffb400);
}
.pr-prog small {
    color: #5a5362;
    font-weight: 700;
}
.pr-note {
    margin: 0;
    padding: 12px 14px;
    border-radius: 12px;
    background: #fff8dc;
    font-size: 14px;
    display: flex;
    gap: 8px;
    align-items: flex-start;
}
.pr-note svg {
    flex: none;
    margin-top: 2px;
    color: #b07a00;
}
.pr-list {
    list-style: none;
    margin: 10px 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
}
.pr-list li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 0;
    border-top: 1px solid #f1edf4;
}
.pr-more {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 14px 16px;
    border: 1px solid #ece7f0;
    border-radius: 14px;
    text-decoration: none;
    color: inherit;
    transition:
        border-color 0.15s,
        transform 0.15s;
}
.pr-more:hover {
    border-color: #e0067a;
    transform: translateY(-2px);
}
.pr-more span {
    color: #b0045f;
    font-weight: 800;
}
.pr-more small {
    color: #6b6573;
    font-weight: 600;
}
</style>
