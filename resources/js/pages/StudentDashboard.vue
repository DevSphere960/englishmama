<script setup lang="ts">
/** Student overview: what is next, how the programs are going, and what needs a look. Details live on their own pages. */
import { Head, Link } from '@inertiajs/vue3';
import {
    PhArrowRight,
    PhBank,
    PhCalendarPlus,
    PhCopy,
    PhCreditCard,
    PhDownloadSimple,
    PhFilePdf,
    PhNotebook,
    PhPaypalLogo,
    PhTag,
    PhUsersThree,
    PhVideoCamera,
} from '@phosphor-icons/vue';
import { computed, ref } from 'vue';
import { useTranslations } from '@/composables/useTranslations';
import { platformLabel } from '@/lib/admin';
import { studentLesson } from '@/lib/student';

type Lesson = {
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
    student: { name: string };
    upcoming: Lesson[];
    enrollments: Array<Record<string, any>>;
    messages: Array<{
        id: number;
        subject: string | null;
        body: string;
        sent_at: string;
        read: boolean;
    }>;
    homework: Array<{
        id: number;
        status: string;
        homework: { title: string; due_on: string | null };
    }>;
    payments: Array<{
        id: string;
        kind: 'paypal' | 'card' | 'bank';
        title: string;
        amount: number;
        currency: string;
        date: string;
        status: string;
    }>;
    files: Array<{
        id: number;
        slug: string;
        title: string;
        title_pl: string | null;
        level: string | null;
        owned: boolean;
    }>;
    offers: Array<Record<string, any>>;
}>();

const { locale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);
const loc = computed(() => (locale.value === 'pl' ? 'pl-PL' : 'en-GB'));
const day = (d: string, o: Intl.DateTimeFormatOptions) =>
    new Date(`${String(d).slice(0, 10)}T12:00:00`).toLocaleDateString(
        loc.value,
        o,
    );
const short = (d: string) =>
    day(d, { day: 'numeric', month: 'short', year: 'numeric' });
const money = (v: unknown, c = 'GBP') =>
    new Intl.NumberFormat(loc.value, {
        style: 'currency',
        currency: c || 'GBP',
    }).format(Number(v || 0));

const greeting = computed(() => {
    const h = new Date().getHours();
    return h < 12
        ? L('Good morning', 'Dzień dobry')
        : h < 18
          ? L('Good afternoon', 'Dzień dobry')
          : L('Good evening', 'Dobry wieczór');
});
const firstName = computed(() => (props.student.name || '').split(' ')[0]);
const next = computed(() => props.upcoming[0] ?? null);
const later = computed(() => props.upcoming.slice(1));
const name = (e: Lesson) =>
    e.group && e.title ? e.title : studentLesson(e.lesson_type, locale.value);
const countdown = computed(() => {
    if (!next.value) return '';
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const n = Math.round(
        (new Date(`${next.value.date}T12:00:00`).getTime() - today.getTime()) /
            86400000,
    );
    return n <= 0
        ? L('Today', 'Dzisiaj')
        : n === 1
          ? L('Tomorrow', 'Jutro')
          : L(`In ${n} days`, `Za ${n} dni`);
});
const pct = (e: Record<string, any>) =>
    Math.min(100, Math.round((e.lessons_done / e.lessons_total) * 100));
const unread = computed(() => props.messages.some((m) => !m.read));

const PAY = computed<Record<string, { label: string; tone: string }>>(() => ({
    waiting: {
        label: L('Waiting to confirm', 'Czeka na potwierdzenie'),
        tone: 'warn',
    },
    received: { label: L('Received', 'Otrzymane'), tone: 'ok' },
    missing: { label: L('Not received', 'Nie otrzymano'), tone: 'bad' },
    refunded: { label: L('Refunded', 'Zwrócone'), tone: '' },
}));
const KIND = computed<Record<string, string>>(() => ({
    paypal: 'PayPal',
    card: L('Card', 'Karta'),
    bank: L('Bank transfer', 'Przelew'),
}));

const copied = ref('');
const copy = async (code: string) => {
    try {
        await navigator.clipboard.writeText(code);
        copied.value = code;
        setTimeout(() => (copied.value = ''), 2000);
    } catch {
        /* clipboard not available: the code is on screen anyway */
    }
};
const offerNote = (o: Record<string, any>) =>
    [
        o.min_total
            ? L(
                  `Spend ${money(o.min_total)} or more`,
                  `Przy zakupach od ${money(o.min_total)}`,
              )
            : '',
        o.expires_at
            ? L(
                  `Valid until ${short(o.expires_at)}`,
                  `Ważny do ${short(o.expires_at)}`,
              )
            : '',
        o.once ? L('One use per student', 'Jedno użycie na ucznia') : '',
    ]
        .filter(Boolean)
        .join(' · ');
</script>

<template>
    <Head :title="L('Overview', 'Przegląd')" />
    <div class="sp-page">
        <header class="sp-hero">
            <div>
                <h1>{{ greeting }}, {{ firstName }}</h1>
                <p>
                    {{
                        new Date().toLocaleDateString(loc, {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                        })
                    }}
                </p>
            </div>
            <Link v-if="next" href="/student/book" class="sp-btn ghost"
                ><PhCalendarPlus />
                {{ L('Book a Lesson', 'Zarezerwuj lekcję') }}</Link
            >
        </header>

        <!-- Next lesson -->
        <section v-if="next" class="nx">
            <div class="nx-date">
                <small>{{ day(next.date, { month: 'short' }) }}</small>
                <b>{{ day(next.date, { day: 'numeric' }) }}</b>
                <span>{{ day(next.date, { weekday: 'short' }) }}</span>
            </div>
            <div class="nx-text">
                <p>
                    {{ L('Your next lesson', 'Twoja następna lekcja') }} ·
                    <strong>{{ countdown }}</strong>
                </p>
                <h2>{{ name(next) }}</h2>
                <span
                    >{{ next.time_slot }} · {{ platformLabel(next.platform)
                    }}<template v-if="next.status === 'pending'">
                        ·
                        {{
                            L(
                                'Waiting for confirmation',
                                'Czeka na potwierdzenie',
                            )
                        }}</template
                    ></span
                >
            </div>
            <a
                v-if="next.meeting_link"
                :href="next.meeting_link"
                target="_blank"
                rel="noopener"
                class="nx-join"
                ><PhVideoCamera weight="fill" />
                {{ L('Join Lesson', 'Dołącz do lekcji') }}</a
            >
            <span v-else-if="next.platform !== 'whatsapp'" class="nx-soon">{{
                L(
                    'Your coach will add the meeting link here',
                    'Trener doda tutaj link do spotkania',
                )
            }}</span>
        </section>
        <section v-else class="nx">
            <div class="nx-text">
                <h2>
                    {{ L('No lesson planned yet', 'Brak zaplanowanej lekcji') }}
                </h2>
                <span>{{
                    L(
                        'Pick a day and time that suits you. It takes about a minute.',
                        'Wybierz dogodny dzień i godzinę. To zajmie około minuty.',
                    )
                }}</span>
            </div>
            <Link href="/student/book" class="nx-join"
                ><PhCalendarPlus weight="fill" />
                {{ L('Book a Lesson', 'Zarezerwuj lekcję') }}</Link
            >
        </section>

        <div class="ov">
            <div class="ov-col">
                <section v-if="homework.length" class="sp-card">
                    <div class="ov-head">
                        <h2>
                            {{
                                L('Homework to Do', 'Praca domowa do zrobienia')
                            }}
                        </h2>
                        <Link href="/student/homework"
                            >{{ L('Open Homework', 'Otwórz pracę domową') }}
                            <PhArrowRight
                        /></Link>
                    </div>
                    <ul class="ov-list">
                        <li v-for="h in homework" :key="h.id" class="ov-row">
                            <PhNotebook weight="duotone" class="ov-ico" />
                            <div>
                                <strong>{{ h.homework.title }}</strong
                                ><small>{{
                                    h.homework.due_on
                                        ? `${L('Due', 'Termin')} ${short(h.homework.due_on)}`
                                        : L('No deadline', 'Bez terminu')
                                }}</small>
                            </div>
                            <span
                                v-if="h.status === 'redo'"
                                class="sp-pill warn"
                                >{{ L('Try again', 'Spróbuj ponownie') }}</span
                            >
                        </li>
                    </ul>
                </section>

                <section class="sp-card">
                    <div class="ov-head">
                        <h2>{{ L('My Programs', 'Moje programy') }}</h2>
                        <Link v-if="enrollments.length" href="/student/programs"
                            >{{ L('See All', 'Zobacz wszystkie') }}
                            <PhArrowRight
                        /></Link>
                    </div>
                    <ul v-if="enrollments.length" class="ov-list">
                        <li
                            v-for="e in enrollments"
                            :key="e.id"
                            class="ov-prog"
                        >
                            <div>
                                <strong>{{ e.package?.name }}</strong
                                ><span
                                    v-if="e.status === 'paused'"
                                    class="sp-pill warn"
                                    >{{ L('On hold', 'Wstrzymany') }}</span
                                ><small v-else-if="e.lessons_total">{{
                                    L(
                                        `${e.lessons_done} of ${e.lessons_total} lessons`,
                                        `${e.lessons_done} z ${e.lessons_total} lekcji`,
                                    )
                                }}</small>
                            </div>
                            <div
                                v-if="e.lessons_total"
                                class="ov-bar"
                                role="progressbar"
                                :aria-label="e.package?.name"
                                :aria-valuenow="pct(e)"
                                aria-valuemin="0"
                                aria-valuemax="100"
                            >
                                <i :style="{ width: pct(e) + '%' }"></i>
                            </div>
                            <p v-if="e.coach_note">
                                {{ L('Your coach says:', 'Trener mówi:') }}
                                {{ e.coach_note }}
                            </p>
                        </li>
                    </ul>
                    <p v-else class="ov-none">
                        {{
                            L(
                                'You are not in a program yet.',
                                'Nie jesteś jeszcze w żadnym programie.',
                            )
                        }}
                        <Link href="/student/packages">{{
                            L('See Packages', 'Zobacz pakiety')
                        }}</Link>
                    </p>
                </section>

                <section class="sp-card">
                    <div class="ov-head">
                        <h2>{{ L('Coming Up', 'Nadchodzące') }}</h2>
                        <Link href="/student/calendar"
                            >{{ L('Open Calendar', 'Otwórz kalendarz') }}
                            <PhArrowRight
                        /></Link>
                    </div>
                    <ul v-if="later.length" class="ov-list">
                        <li v-for="e in later" :key="e.id" class="ov-row">
                            <time>{{
                                day(e.date, {
                                    weekday: 'short',
                                    day: 'numeric',
                                    month: 'short',
                                })
                            }}</time>
                            <div>
                                <strong
                                    ><PhUsersThree v-if="e.group" />
                                    {{ name(e) }}</strong
                                ><small
                                    >{{ e.time_slot }} ·
                                    {{ platformLabel(e.platform) }}</small
                                >
                            </div>
                        </li>
                    </ul>
                    <p v-else class="ov-none">
                        {{
                            next
                                ? L(
                                      'Nothing else planned after your next lesson.',
                                      'Po następnej lekcji nic więcej nie zaplanowano.',
                                  )
                                : L(
                                      'Lessons and group classes will appear here.',
                                      'Tutaj pojawią się lekcje i zajęcia grupowe.',
                                  )
                        }}
                    </p>
                </section>

                <section v-if="files.length" class="sp-card">
                    <div class="ov-head">
                        <h2>{{ L('Worksheets', 'Materiały PDF') }}</h2>
                    </div>
                    <ul class="ov-list">
                        <li v-for="f in files" :key="f.id" class="ov-row">
                            <PhFilePdf weight="duotone" class="ov-ico" />
                            <div>
                                <strong>{{
                                    locale === 'pl' && f.title_pl
                                        ? f.title_pl
                                        : f.title
                                }}</strong
                                ><small
                                    >{{
                                        f.owned
                                            ? L(
                                                  'Bought by you',
                                                  'Kupione przez Ciebie',
                                              )
                                            : L('Free', 'Bezpłatne')
                                    }}<template v-if="f.level">
                                        · {{ f.level }}</template
                                    ></small
                                >
                            </div>
                            <a
                                :href="`/shop/download/${f.slug}`"
                                class="ov-act"
                                :aria-label="`${L('Download', 'Pobierz')}: ${f.title}`"
                                ><PhDownloadSimple />
                                {{ L('Download', 'Pobierz') }}</a
                            >
                        </li>
                    </ul>
                </section>
            </div>

            <div class="ov-col">
                <section class="sp-card">
                    <div class="ov-head">
                        <h2>
                            {{ L('Messages', 'Wiadomości') }}
                            <i
                                v-if="unread"
                                class="ov-dot"
                                :title="L('New messages', 'Nowe wiadomości')"
                            ></i>
                        </h2>
                        <Link v-if="messages.length" href="/student/messages"
                            >{{ L('See All', 'Zobacz wszystkie') }}
                            <PhArrowRight
                        /></Link>
                    </div>
                    <ul v-if="messages.length" class="ov-list">
                        <li v-for="m in messages" :key="m.id">
                            <Link
                                :href="`/student/messages?open=${m.id}`"
                                class="ov-msg"
                                :class="{ unread: !m.read }"
                            >
                                <span
                                    ><strong>{{ m.subject }}</strong
                                    ><small>{{
                                        new Date(m.sent_at).toLocaleDateString(
                                            loc,
                                            { day: 'numeric', month: 'short' },
                                        )
                                    }}</small></span
                                >
                                <p>{{ m.body }}</p>
                            </Link>
                        </li>
                    </ul>
                    <p v-else class="ov-none">
                        {{
                            L(
                                'No messages from your coach yet.',
                                'Brak wiadomości od trenera.',
                            )
                        }}
                    </p>
                </section>

                <section class="sp-card">
                    <div class="ov-head">
                        <h2>
                            {{
                                L('Payments & Invoices', 'Płatności i faktury')
                            }}
                        </h2>
                        <Link href="/student/payments"
                            >{{ L('See All', 'Zobacz wszystkie') }}
                            <PhArrowRight
                        /></Link>
                    </div>
                    <ul v-if="payments.length" class="ov-list">
                        <li v-for="p in payments" :key="p.id" class="ov-row">
                            <component
                                :is="
                                    p.kind === 'paypal'
                                        ? PhPaypalLogo
                                        : p.kind === 'card'
                                          ? PhCreditCard
                                          : PhBank
                                "
                                weight="duotone"
                                class="ov-ico"
                            />
                            <div>
                                <strong>{{
                                    money(p.amount, p.currency)
                                }}</strong>
                                <small
                                    ><template v-if="p.title"
                                        >{{ p.title }} · </template
                                    >{{ KIND[p.kind] }} ·
                                    {{ short(p.date) }}</small
                                >
                                <small v-if="p.status === 'missing'">{{
                                    p.kind === 'bank'
                                        ? L(
                                              'Please check the transfer and send the invoice again.',
                                              'Sprawdź przelew i wyślij fakturę ponownie.',
                                          )
                                        : L(
                                              'This payment did not arrive. You can try again or contact your coach.',
                                              'Ta płatność nie dotarła. Spróbuj ponownie lub skontaktuj się z trenerem.',
                                          )
                                }}</small>
                            </div>
                            <span
                                class="sp-pill"
                                :class="PAY[p.status]?.tone"
                                >{{ PAY[p.status]?.label }}</span
                            >
                        </li>
                    </ul>
                    <p v-else class="ov-none">
                        {{
                            L(
                                'Paid by bank transfer? Send your invoice from the Payments page.',
                                'Zapłaciłeś przelewem? Wyślij fakturę na stronie Płatności.',
                            )
                        }}
                    </p>
                </section>

                <section v-if="offers.length" class="sp-card">
                    <div class="ov-head">
                        <h2>{{ L('Offers for You', 'Oferty dla Ciebie') }}</h2>
                    </div>
                    <ul class="ov-list">
                        <li v-for="o in offers" :key="o.code" class="ov-row">
                            <PhTag weight="duotone" class="ov-ico" />
                            <div>
                                <strong>{{ o.text || o.label }}</strong
                                ><small v-if="offerNote(o)">{{
                                    offerNote(o)
                                }}</small>
                            </div>
                            <button
                                type="button"
                                class="ov-code"
                                @click="copy(o.code)"
                            >
                                <code>{{ o.code }}</code> <PhCopy />
                                <span class="sr-only">{{
                                    L('Copy', 'Kopiuj')
                                }}</span
                                ><em v-if="copied === o.code" role="status">{{
                                    L('Copied', 'Skopiowano')
                                }}</em>
                            </button>
                        </li>
                    </ul>
                </section>
            </div>
        </div>
    </div>
</template>

<style scoped>
.nx {
    display: flex;
    align-items: center;
    gap: 24px;
    padding: 24px 28px;
    border-radius: 20px;
    background: linear-gradient(100deg, #b0045f, #e0067a);
    color: #fff;
}
.nx-date {
    flex: none;
    width: 84px;
    padding: 10px 0;
    border-radius: 16px;
    background: #fff;
    color: #17151b;
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 1.15;
}
.nx-date small {
    color: #b0045f;
    font-weight: 800;
    font-size: 13px;
}
.nx-date b {
    font-size: 34px;
    font-weight: 900;
}
.nx-date span {
    font-size: 13px;
    font-weight: 700;
    color: #5a5362;
}
.nx-text {
    flex: 1;
    min-width: 0;
}
.nx-text p {
    margin: 0;
    font-size: 14px;
}
.nx-text h2 {
    margin: 2px 0 4px;
    font-size: 24px;
    font-weight: 900;
    line-height: 1.2;
    overflow-wrap: anywhere;
}
.nx-text span {
    font-size: 15px;
}
.nx-join {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 13px 22px;
    border-radius: 999px;
    background: #ffd21f;
    color: #17151b;
    font-weight: 800;
    font-size: 15px;
    text-decoration: none;
}
.nx-join:hover {
    background: #ffdc52;
}
.ov {
    display: grid;
    grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
    gap: 18px;
    align-items: start;
}
.ov-col {
    display: flex;
    flex-direction: column;
    gap: 18px;
    min-width: 0;
}
.ov-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 6px;
}
.ov-head h2 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font-size: 17px;
    font-weight: 800;
}
.ov-head a,
.ov-none a {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 13px;
    font-weight: 800;
    color: #b0045f;
    text-decoration: none;
    white-space: nowrap;
}
.ov-head a:hover,
.ov-none a:hover {
    text-decoration: underline;
}
.ov-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #e0067a;
}
.ov-none {
    margin: 6px 0 0;
    color: #6b6573;
    font-size: 14px;
}
.ov-list {
    list-style: none;
    margin: 0;
    padding: 0;
}
.ov-list li {
    padding: 13px 0;
}
.ov-list li + li {
    border-top: 1px solid #f1edf4;
}
.ov-list li:last-child {
    padding-bottom: 0;
}
.ov-list strong {
    font-size: 15px;
    font-weight: 800;
    overflow-wrap: anywhere;
}
.ov-list small {
    color: #6b6573;
    font-size: 13px;
}
.ov-prog > div:first-child {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
}
.ov-prog p {
    margin: 10px 0 0;
    font-size: 14px;
    color: #4a4452;
}
.ov-bar {
    height: 8px;
    margin-top: 9px;
    border-radius: 999px;
    background: #f1edf4;
    overflow: hidden;
}
.ov-bar i {
    display: block;
    height: 100%;
    border-radius: 999px;
    background: #e0067a;
}
.ov-row {
    display: flex;
    align-items: center;
    gap: 14px;
}
.ov-row > div {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
}
.ov-row > div strong {
    display: flex;
    align-items: center;
    gap: 6px;
}
.ov-row time {
    flex: none;
    width: 92px;
    font-size: 13px;
    font-weight: 800;
    color: #b0045f;
}
.ov-ico {
    flex: none;
    width: 24px;
    height: 24px;
    color: #e0067a;
}
.ov-act {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 13px;
    font-weight: 800;
    color: #b0045f;
    text-decoration: none;
}
.ov-msg {
    display: block;
    color: inherit;
    text-decoration: none;
}
.ov-msg span {
    display: flex;
    justify-content: space-between;
    gap: 10px;
}
.ov-msg p {
    margin: 3px 0 0;
    font-size: 14px;
    color: #6b6573;
}
.ov-msg strong {
    font-weight: 600;
}
.ov-msg.unread strong {
    font-weight: 800;
}
.ov-msg:hover strong {
    color: #b0045f;
}
.ov-code {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 11px;
    border: 1px dashed #d9a7c3;
    border-radius: 10px;
    background: #fff7fb;
    font: inherit;
    font-weight: 800;
    color: #b0045f;
    cursor: pointer;
}
.ov-code em {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    border-radius: 9px;
    background: #e3f7ea;
    color: #14703a;
    font-style: normal;
    font-size: 12px;
}
@media (max-width: 1100px) {
    .ov {
        grid-template-columns: minmax(0, 1fr);
    }
}
@media (max-width: 640px) {
    .nx {
        flex-wrap: wrap;
        gap: 16px;
        padding: 18px;
    }
    .nx-date {
        width: 68px;
    }
    .nx-date b {
        font-size: 26px;
    }
    .nx-text h2 {
        font-size: 19px;
    }
    .nx-join {
        width: 100%;
        justify-content: center;
    }
}
.nx-soon {
    max-width: 210px;
    font-size: 14px;
    line-height: 1.45;
    color: #fff;
}
</style>
