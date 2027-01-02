<script setup lang="ts">
import { Head, Link, usePage } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import {
    PhArrowRight,
    PhBank,
    PhChatsCircle,
    PhCheckCircle,
    PhNotebook,
    PhEnvelopeSimple,
    PhHourglassMedium,
    PhStar,
    PhVideoCamera,
} from '@phosphor-icons/vue';
import AreaChart from '@/components/admin/AreaChart.vue';
import BarChart from '@/components/admin/BarChart.vue';
import {
    delta,
    fmtDate,
    lessonLabel,
    platformLabel,
    relativeDay,
    statusOf,
    studentUrl,
} from '@/lib/admin';

type Row = Record<string, any>;

const props = defineProps<{
    monthLabel: string;
    currency: string;
    earnings: {
        month: number;
        prev: number;
        payments: number;
        bySource: { paypal: number; card: number; bank: number };
        others: Array<{ currency: string; amount: number }>;
    };
    earningsDaily: Array<{ date: string; value: number }>;
    earningsMonthly: Array<{ label: string; value: number }>;
    students: {
        total: number;
        active: number;
        newMonth: number;
        newPrev: number;
    };
    studentsMonthly: Array<{ label: string; value: number }>;
    lessons: {
        month: number;
        prev: number;
        confirmed: number;
        pending: number;
        completed: number;
        cancelled: number;
        group: number;
    };
    enquiries: { month: number; prev: number; new: number };
    attention: {
        links: number;
        linksFrom: string | null;
        bookings: number;
        enquiries: number;
        bankInvoices: number;
        chats: number;
        homework: number;
        reviews: number;
    };
    today: Row[];
    upcoming: Row[];
    recentEnquiries: Row[];
    recentPayments: Row[];
}>();

const page = usePage();
/** "Magda & Marta (English Mama)" greets both coaches; a single person is greeted by first name. */
const who = computed(() => {
    const name = String((page.props.auth as any)?.user?.name || 'Coach')
        .replace(/\(.*?\)/g, '')
        .trim();
    return /&| and /.test(name) ? name : name.split(' ')[0];
});
const greeting = computed(() => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
});
const todayLabel = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
});

const cash = (v: number, currency = props.currency, digits = 0) =>
    new Intl.NumberFormat('en-GB', {
        style: 'currency',
        currency,
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
    }).format(v || 0);
const cashShort = (v: number) =>
    new Intl.NumberFormat('en-GB', {
        style: 'currency',
        currency: props.currency,
        notation: 'compact',
        maximumFractionDigits: 1,
    }).format(v || 0);
const whole = (v: number) => (Number.isInteger(v) ? String(v) : '');

/** One plain line under each number: how it compares with last month. */
const compare = (
    now: number,
    prev: number,
    show: (n: number) => string = String,
) => {
    if (!prev)
        return {
            dir: 'flat',
            change: '',
            text: now ? 'None last month' : 'None yet this month',
        };
    const d = delta(now, prev);
    return {
        dir: d.dir,
        change:
            d.dir === 'flat'
                ? 'Same'
                : `${d.dir === 'up' ? '↑' : '↓'} ${d.text}`,
        text: `${show(prev)} last month`,
    };
};
const stats = computed(() => [
    {
        label: 'Earnings',
        href: '/coach/revenue',
        value: cash(props.earnings.month),
        cmp: compare(props.earnings.month, props.earnings.prev, cash),
        note: `${props.earnings.payments} payment${props.earnings.payments === 1 ? '' : 's'}`,
    },
    {
        label: 'New students',
        href: '/coach/students',
        value: String(props.students.newMonth),
        cmp: compare(props.students.newMonth, props.students.newPrev),
        note: `${props.students.total} in total, ${props.students.active} learning now`,
    },
    {
        label: 'Lessons',
        href: '/coach/bookings?when=all',
        value: String(props.lessons.month),
        cmp: compare(props.lessons.month, props.lessons.prev),
        note: [
            `${props.lessons.completed} done`,
            `${props.lessons.confirmed} confirmed`,
            props.lessons.pending ? `${props.lessons.pending} waiting` : '',
            props.lessons.cancelled
                ? `${props.lessons.cancelled} cancelled`
                : '',
        ]
            .filter(Boolean)
            .join(', '),
    },
    {
        label: 'Enquiries',
        href: '/coach/enquiries',
        value: String(props.enquiries.month),
        cmp: compare(props.enquiries.month, props.enquiries.prev),
        note: props.enquiries.new
            ? `${props.enquiries.new} waiting for an answer`
            : 'All answered',
    },
]);

const range = ref<'month' | 'half'>('month');
const daily = computed(() =>
    props.earningsDaily.map((t) => ({
        label: fmtDate(t.date, { day: 'numeric', month: 'short' }),
        value: t.value,
    })),
);

const SOURCES = [
    { key: 'paypal', label: 'PayPal', color: '#1d4fa8' },
    { key: 'card', label: 'Card', color: '#e0067a' },
    { key: 'bank', label: 'Bank transfer', color: '#17a06a' },
] as const;
const split = computed(() => {
    const total = SOURCES.reduce(
        (n, s) => n + props.earnings.bySource[s.key],
        0,
    );
    return SOURCES.map((s) => ({
        ...s,
        amount: props.earnings.bySource[s.key],
        pct: total
            ? Math.round((props.earnings.bySource[s.key] / total) * 100)
            : 0,
    }));
});
const sourceLabel = (s: string) => SOURCES.find((x) => x.key === s)?.label ?? s;

const attention = computed(() =>
    [
        {
            n: props.attention.bookings,
            icon: PhHourglassMedium,
            text: 'lessons to confirm',
            one: 'lesson to confirm',
            href: '/coach/bookings?status=pending&when=all',
        },
        {
            n: props.attention.links,
            icon: PhVideoCamera,
            text: 'lessons this week need a meeting link',
            one: 'lesson this week needs a meeting link',
            href: `/coach/calendar?date=${props.attention.linksFrom}`,
        },
        {
            n: props.attention.enquiries,
            icon: PhEnvelopeSimple,
            text: 'enquiries to answer',
            one: 'enquiry to answer',
            href: '/coach/enquiries',
        },
        {
            n: props.attention.bankInvoices,
            icon: PhBank,
            text: 'bank invoices to confirm',
            one: 'bank invoice to confirm',
            href: '/coach/payments?tab=bank',
        },
        {
            n: props.attention.chats,
            icon: PhChatsCircle,
            text: 'chats to answer',
            one: 'chat to answer',
            href: '/coach/chat',
        },
        {
            n: props.attention.homework,
            icon: PhNotebook,
            text: 'homework answers to review',
            one: 'homework answer to review',
            href: '/coach/homework',
        },
        {
            n: props.attention.reviews,
            icon: PhStar,
            text: 'reviews to approve',
            one: 'review to approve',
            href: '/coach/reviews',
        },
    ].filter((a) => a.n > 0),
);

/** Today and the next 7 days in one list, grouped by day. */
const schedule = computed(() => {
    const days: Array<{
        key: string;
        label: string;
        date: string;
        rows: Row[];
    }> = [];
    for (const b of [...props.today, ...props.upcoming]) {
        const key = String(b.booking_date).slice(0, 10);
        let day = days.find((d) => d.key === key);
        if (!day) {
            day = {
                key,
                label: relativeDay(b.booking_date),
                date: fmtDate(b.booking_date, {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'short',
                }),
                rows: [],
            };
            days.push(day);
        }
        day.rows.push(b);
    }
    return days;
});
const isToday = (b: Row) => props.today.some((t) => t.id === b.id);
const excerpt = (t: string) =>
    t && t.length > 80 ? t.slice(0, 80).trim() + '…' : t;
</script>

<template>
    <Head title="Overview" />

    <div class="db">
        <header class="db-top">
            <div>
                <h1>{{ greeting }}, {{ who }}</h1>
                <p>
                    {{ todayLabel }}.
                    {{
                        today.length
                            ? `You have ${today.length} lesson${today.length > 1 ? 's' : ''} today.`
                            : 'No lessons today.'
                    }}
                </p>
            </div>
            <div class="a-head-actions">
                <Link href="/coach/messages" class="a-btn"
                    >Message Students</Link
                >
                <Link href="/coach/calendar" class="a-btn primary"
                    >Open Calendar</Link
                >
            </div>
        </header>

        <nav
            v-if="attention.length"
            class="db-todo"
            aria-label="Waiting for you"
        >
            <strong>Waiting for you</strong>
            <Link v-for="a in attention" :key="a.href" :href="a.href">
                <component :is="a.icon" weight="duotone" />
                <span
                    ><b>{{ a.n }}</b> {{ a.n === 1 ? a.one : a.text }}</span
                >
                <PhArrowRight class="go" />
            </Link>
        </nav>
        <p v-else class="db-todo clear">
            <PhCheckCircle weight="fill" /> You are all caught up. Nothing is
            waiting for you.
        </p>

        <section class="db-stats" :aria-label="`${monthLabel} in numbers`">
            <Link v-for="s in stats" :key="s.label" :href="s.href">
                <span class="lab">{{ s.label }}</span>
                <span class="num">{{ s.value }}</span>
                <span class="cmp"
                    ><b v-if="s.cmp.change" :class="s.cmp.dir">{{
                        s.cmp.change
                    }}</b>
                    {{ s.cmp.text }}</span
                >
                <span class="note">{{ s.note }}</span>
            </Link>
        </section>

        <div class="db-row">
            <section>
                <div class="db-head">
                    <div>
                        <h2>Earnings</h2>
                        <p>
                            {{
                                range === 'month'
                                    ? `Running total, ${monthLabel}`
                                    : 'Each of the last 6 months'
                            }}
                        </p>
                    </div>
                    <div class="db-seg" role="group" aria-label="Period">
                        <button
                            type="button"
                            :aria-pressed="range === 'month'"
                            :class="{ on: range === 'month' }"
                            @click="range = 'month'"
                        >
                            This Month
                        </button>
                        <button
                            type="button"
                            :aria-pressed="range === 'half'"
                            :class="{ on: range === 'half' }"
                            @click="range = 'half'"
                        >
                            6 Months
                        </button>
                    </div>
                </div>
                <AreaChart
                    v-if="range === 'month'"
                    :data="daily"
                    :height="260"
                    :format="cashShort"
                    title="Earnings so far this month"
                />
                <BarChart
                    v-else
                    :data="earningsMonthly"
                    :height="260"
                    :format="cashShort"
                    title="Earnings per month"
                />
            </section>

            <section>
                <div class="db-head">
                    <div>
                        <h2>How Students Paid</h2>
                        <p>{{ monthLabel }}</p>
                    </div>
                    <Link href="/coach/payments" class="a-link-btn"
                        >Payment History</Link
                    >
                </div>
                <ul class="db-src">
                    <li v-for="s in split" :key="s.key">
                        <div>
                            <span>{{ s.label }}</span
                            ><strong>{{ cash(s.amount) }}</strong>
                        </div>
                        <div class="bar">
                            <i
                                :style="{
                                    width: s.pct + '%',
                                    background: s.color,
                                }"
                            ></i>
                        </div>
                    </li>
                </ul>
                <p
                    v-for="o in earnings.others"
                    :key="o.currency"
                    class="db-other"
                >
                    Also received {{ cash(o.amount, o.currency, 2) }} in
                    {{ o.currency }}
                </p>
            </section>
        </div>

        <div class="db-row">
            <section>
                <div class="db-head">
                    <div>
                        <h2>Your Schedule</h2>
                        <p>Today and the next 7 days</p>
                    </div>
                    <Link href="/coach/bookings" class="a-link-btn"
                        >All Bookings</Link
                    >
                </div>
                <div v-if="!schedule.length" class="db-none">
                    <strong>No lessons this week</strong>New bookings appear
                    here by themselves.
                </div>
                <div v-for="d in schedule" :key="d.key" class="db-day">
                    <div class="when">
                        <strong>{{ d.label }}</strong
                        ><span>{{ d.date }}</span>
                    </div>
                    <ul>
                        <li v-for="b in d.rows" :key="b.id">
                            <span class="time">{{
                                String(b.time_slot).split(' ')[0]
                            }}</span>
                            <div class="grow">
                                <Link
                                    v-if="b.student_email"
                                    :href="
                                        studentUrl(
                                            String(
                                                b.student_email,
                                            ).toLowerCase(),
                                        )
                                    "
                                    >{{ b.student_name }}</Link
                                >
                                <strong v-else>{{ b.student_name }}</strong>
                                <small
                                    >{{ lessonLabel(b.lesson_type)
                                    }}<template v-if="b.group_size"
                                        >, {{ b.group_size }} students</template
                                    >, {{ platformLabel(b.platform) }}</small
                                >
                            </div>
                            <span
                                class="a-pill"
                                :class="statusOf(b.status).tone"
                                >{{ statusOf(b.status).label }}</span
                            >
                            <a
                                v-if="isToday(b) && b.meeting_link"
                                :href="b.meeting_link"
                                target="_blank"
                                rel="noopener"
                                class="a-btn primary sm"
                                ><PhVideoCamera /> Join</a
                            >
                        </li>
                    </ul>
                </div>
            </section>

            <section>
                <div class="db-head">
                    <h2>Latest Payments</h2>
                    <Link href="/coach/payments" class="a-link-btn"
                        >See All</Link
                    >
                </div>
                <div v-if="!recentPayments.length" class="db-none">
                    <strong>No payments yet</strong>PayPal, card and bank
                    payments appear here.
                </div>
                <ul v-else class="db-list">
                    <li v-for="(p, i) in recentPayments.slice(0, 5)" :key="i">
                        <div class="grow">
                            <strong>{{ p.who }}</strong
                            ><small
                                >{{ sourceLabel(p.source) }},
                                {{ fmtDate(p.date) }}</small
                            >
                        </div>
                        <b class="amt">{{ cash(p.amount, p.currency, 2) }}</b>
                    </li>
                </ul>
            </section>
        </div>

        <div class="db-row">
            <section>
                <div class="db-head">
                    <h2>Latest Enquiries</h2>
                    <Link href="/coach/enquiries" class="a-link-btn"
                        >See All</Link
                    >
                </div>
                <div v-if="!recentEnquiries.length" class="db-none">
                    <strong>No enquiries yet</strong>Messages from your website
                    appear here.
                </div>
                <ul v-else class="db-list">
                    <li v-for="e in recentEnquiries" :key="e.id">
                        <Link href="/coach/enquiries" class="grow"
                            ><strong>{{ e.name }}</strong
                            ><small>{{
                                excerpt(e.topic || e.message)
                            }}</small></Link
                        >
                        <small class="date">{{
                            fmtDate(e.created_at, {
                                day: 'numeric',
                                month: 'short',
                            })
                        }}</small>
                        <span
                            class="a-pill"
                            :class="e.status === 'new' ? 'yellow' : 'good'"
                            >{{ e.status === 'new' ? 'New' : 'Answered' }}</span
                        >
                    </li>
                </ul>
            </section>

            <section>
                <div class="db-head">
                    <div>
                        <h2>New Students</h2>
                        <p>Each of the last 6 months</p>
                    </div>
                </div>
                <BarChart
                    :data="studentsMonthly"
                    :height="200"
                    :format="whole"
                    color="var(--a-chart-yellow)"
                    title="New students per month"
                />
            </section>
        </div>
    </div>
</template>

<style scoped>
/* One surface from the sidebar to the screen edge, divided by thin lines instead of floating cards */
.db {
    --gut: var(--adm-pad);
    margin: -8px calc(-1 * var(--adm-pad)) -56px;
    min-height: calc(100dvh - 64px);
    background: var(--a-surface);
    border-top: 1px solid var(--a-line);
}
.db-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 26px var(--gut) 24px;
}
.db-top h1 {
    margin: 0;
    font-size: clamp(23px, 2.2vw, 29px);
    font-weight: 900;
    letter-spacing: -0.6px;
    line-height: 1.2;
}
.db-top p {
    margin: 4px 0 0;
    font-size: 15px;
    color: var(--a-muted);
}

.db-todo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    margin: 0;
    padding: 12px var(--gut);
    background: var(--a-yellow-soft);
    border-block: 1px solid var(--a-line);
    font-size: 14px;
}
.db-todo > strong {
    margin-right: 6px;
    font-weight: 800;
}
.db-todo a {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 10px;
    background: var(--a-surface);
    border: 1px solid var(--a-line);
    color: var(--a-ink);
    font-weight: 600;
    text-decoration: none;
}
.db-todo a:hover {
    border-color: var(--a-pink);
}
.db-todo a svg {
    flex: none;
    width: 18px;
    height: 18px;
    color: var(--a-pink-ink);
}
.db-todo a .go {
    width: 14px;
    height: 14px;
}
.db-todo b {
    font-weight: 900;
}
.db-todo.clear {
    gap: 8px;
    background: var(--a-good-soft);
    color: var(--a-good);
    font-weight: 700;
}

.db-stats {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    border-bottom: 1px solid var(--a-line);
}
.db-stats a {
    display: flex;
    flex-direction: column;
    padding: 24px var(--gut);
    color: var(--a-ink);
    text-decoration: none;
    transition: background-color 0.15s;
}
.db-stats a + a {
    border-left: 1px solid var(--a-line);
}
.db-stats a:hover {
    background: var(--a-surface-2);
}
.lab {
    font-size: 14px;
    font-weight: 700;
    color: var(--a-ink-2);
}
.num {
    margin: 6px 0 8px;
    font-size: clamp(30px, 2.8vw, 40px);
    font-weight: 900;
    letter-spacing: -1px;
    line-height: 1;
    font-variant-numeric: tabular-nums;
}
.cmp {
    font-size: 13px;
    color: var(--a-muted);
}
.cmp b {
    font-weight: 800;
    color: var(--a-ink-2);
}
.cmp b.up {
    color: var(--a-good);
}
.cmp b.down {
    color: var(--a-bad);
}
.note {
    margin-top: 2px;
    font-size: 13px;
    color: var(--a-muted);
}

.db-row {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    border-bottom: 1px solid var(--a-line);
}
.db-row:last-child {
    border-bottom: 0;
}
.db-row > section {
    min-width: 0;
    padding: 24px var(--gut) 26px;
}
.db-row > section + section {
    border-left: 1px solid var(--a-line);
}
.db-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 14px;
    margin-bottom: 16px;
}
.db-head h2 {
    margin: 0;
    font-size: 17px;
    font-weight: 800;
    letter-spacing: -0.2px;
}
.db-head p {
    margin: 2px 0 0;
    font-size: 13px;
    color: var(--a-muted);
}
.db-head .a-link-btn {
    flex: none;
    margin-top: 3px;
    font-size: 13px;
    color: var(--a-pink-ink);
}
.db-seg {
    display: flex;
    flex: none;
    padding: 3px;
    border-radius: 10px;
    background: var(--a-surface-2);
    border: 1px solid var(--a-line);
}
.db-seg button {
    padding: 6px 12px;
    border: 0;
    border-radius: 7px;
    background: none;
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    color: var(--a-muted);
    cursor: pointer;
}
.db-seg button.on {
    background: var(--a-surface);
    color: var(--a-ink);
    box-shadow: 0 1px 3px rgba(23, 21, 27, 0.14);
}

.db-src,
.db-list,
.db-day ul {
    margin: 0;
    padding: 0;
    list-style: none;
}
.db-src {
    display: grid;
    gap: 22px;
    padding-top: 6px;
}
.db-src li > div:first-child {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
    font-size: 14px;
}
.db-src strong {
    font-weight: 800;
    font-variant-numeric: tabular-nums;
}
.bar {
    height: 8px;
    border-radius: 999px;
    background: var(--a-line);
    overflow: hidden;
}
.bar i {
    display: block;
    height: 100%;
    border-radius: 999px;
}
.db-other {
    margin: 18px 0 0;
    font-size: 13px;
    color: var(--a-muted);
}

.grow {
    flex: 1;
    min-width: 0;
}
.db-list li,
.db-day li {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 12px 0;
}
.db-list li + li,
.db-day li + li {
    border-top: 1px solid var(--a-line);
}
.db-list li:first-child {
    padding-top: 0;
}
.db-list strong,
.db-day li strong,
.db-day li a:not(.a-btn) {
    display: block;
    font-size: 14.5px;
    font-weight: 700;
    color: var(--a-ink);
    text-decoration: none;
    overflow-wrap: anywhere;
}
.db-list a {
    color: inherit;
    text-decoration: none;
}
.db-list a:hover strong,
.db-day li a:not(.a-btn):hover {
    color: var(--a-pink-ink);
}
.db-list small,
.db-day small {
    display: block;
    margin-top: 1px;
    font-size: 13px;
    color: var(--a-muted);
}
.db-list .date {
    flex: none;
}
.amt {
    font-size: 14.5px;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
}
.db-day {
    display: grid;
    grid-template-columns: 150px minmax(0, 1fr);
    gap: 18px;
    padding: 4px 0;
}
.db-day + .db-day {
    border-top: 1px solid var(--a-line);
}
.when {
    padding-top: 12px;
}
.when strong {
    display: block;
    font-size: 14.5px;
    font-weight: 800;
}
.when span {
    font-size: 13px;
    color: var(--a-muted);
}
.time {
    flex: none;
    width: 48px;
    font-size: 14.5px;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
}
.db-none {
    font-size: 14px;
    color: var(--a-muted);
}
.db-none strong {
    display: block;
    margin-bottom: 2px;
    font-size: 14.5px;
    color: var(--a-ink);
}

@media (max-width: 1240px) {
    .db-stats {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .db-stats a:nth-child(3) {
        border-left: 0;
    }
    .db-stats a:nth-child(n + 3) {
        border-top: 1px solid var(--a-line);
    }
}
@media (max-width: 960px) {
    .db-row {
        grid-template-columns: minmax(0, 1fr);
    }
    .db-row > section + section {
        border-left: 0;
        border-top: 1px solid var(--a-line);
    }
}
@media (max-width: 640px) {
    .db-stats a {
        padding-block: 18px;
    }
    .db-day {
        grid-template-columns: minmax(0, 1fr);
        gap: 0;
    }
    .when {
        display: flex;
        align-items: baseline;
        gap: 8px;
    }
    .db-day li {
        flex-wrap: wrap;
    }
    .db-todo > strong {
        width: 100%;
    }
    .db-todo a {
        width: 100%;
    }
    .db-todo a .go {
        margin-left: auto;
    }
    .db-list .date {
        display: none;
    }
}
</style>
