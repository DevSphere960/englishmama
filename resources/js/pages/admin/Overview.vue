<script setup lang="ts">
import { Head, Link, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import {
    PhBank,
    PhCalendarCheck,
    PhChatCircleText,
    PhCheckCircle,
    PhEnvelopeSimple,
    PhHourglassMedium,
    PhStar,
    PhUsersThree,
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
    toDate,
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
    students: { total: number; active: number; newMonth: number; newPrev: number };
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
    attention: { bookings: number; enquiries: number; bankInvoices: number; reviews: number };
    today: Row[];
    upcoming: Row[];
    recentEnquiries: Row[];
    recentPayments: Row[];
}>();

const page = usePage();
const firstName = computed(() => String((page.props.auth as any)?.user?.name || 'Coach').split(' ')[0]);
const greeting = computed(() => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
});
const todayLabel = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

const cash = (v: number, currency = props.currency, digits = 0) =>
    new Intl.NumberFormat('en-GB', { style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v || 0);
const cashShort = (v: number) =>
    new Intl.NumberFormat('en-GB', { style: 'currency', currency: props.currency, notation: 'compact', maximumFractionDigits: 1 }).format(v || 0);

const earnDelta = computed(() => delta(props.earnings.month, props.earnings.prev));
const studentDelta = computed(() => delta(props.students.newMonth, props.students.newPrev));
const lessonDelta = computed(() => delta(props.lessons.month, props.lessons.prev));
const enquiryDelta = computed(() => delta(props.enquiries.month, props.enquiries.prev));
const arrow = (d: { dir: string }) => (d.dir === 'up' ? '↑' : d.dir === 'down' ? '↓' : '');

const daily = computed(() =>
    props.earningsDaily.map((t) => ({ label: fmtDate(t.date, { day: 'numeric', month: 'short' }), value: t.value })),
);

const SOURCES = [
    { key: 'paypal', label: 'PayPal', color: '#1d4fa8' },
    { key: 'card', label: 'Card', color: '#e0067a' },
    { key: 'bank', label: 'Bank Transfer', color: '#17a06a' },
] as const;
const split = computed(() => {
    const total = SOURCES.reduce((n, s) => n + props.earnings.bySource[s.key], 0);
    return SOURCES.map((s) => ({
        ...s,
        amount: props.earnings.bySource[s.key],
        pct: total ? (props.earnings.bySource[s.key] / total) * 100 : 0,
    }));
});
const sourceLabel = (s: string) => SOURCES.find((x) => x.key === s)?.label ?? s;

const attention = computed(() => [
    { n: props.attention.bookings, icon: PhHourglassMedium, text: 'lessons waiting for your confirmation', one: 'lesson waiting for your confirmation', href: '/coach/bookings?status=pending&when=all' },
    { n: props.attention.enquiries, icon: PhEnvelopeSimple, text: 'new enquiries to answer', one: 'new enquiry to answer', href: '/coach/enquiries' },
    { n: props.attention.bankInvoices, icon: PhBank, text: 'bank invoices to confirm', one: 'bank invoice to confirm', href: '/coach/payments' },
    { n: props.attention.reviews, icon: PhStar, text: 'reviews to approve', one: 'review to approve', href: '/coach/reviews' },
]);
const open = computed(() => attention.value.filter((a) => a.n > 0));

const dayChip = (d: string) => {
    const date = toDate(d);
    return { day: date?.getDate() ?? '', mon: date?.toLocaleDateString('en-GB', { month: 'short' }) ?? '' };
};
const excerpt = (t: string) => (t && t.length > 70 ? t.slice(0, 70).trim() + '…' : t);
</script>

<template>
    <Head title="Overview" />

    <div class="a-head">
        <div>
            <span class="a-kicker">{{ todayLabel }}</span>
            <h1 class="a-title">{{ greeting }}, {{ firstName }}</h1>
            <p class="a-sub">
                <template v-if="today.length">You have {{ today.length }} lesson{{ today.length > 1 ? 's' : '' }} today.</template>
                <template v-else>No lessons today. Here is how {{ monthLabel }} is going.</template>
            </p>
        </div>
        <div class="a-head-actions">
            <Link href="/coach/calendar" class="a-btn">Open Calendar</Link>
            <Link href="/coach/messages" class="a-btn yellow">Message Students</Link>
        </div>
    </div>

    <!-- Money this month -->
    <section class="ov-hero">
        <div class="ov-hero-main">
            <div class="ov-eyebrow">Earned in {{ monthLabel }}</div>
            <div class="ov-big">{{ cash(earnings.month) }}</div>
            <div class="ov-sub">
                <span class="a-delta" :class="earnDelta.dir">{{ arrow(earnDelta) }} {{ earnDelta.text }}</span>
                <span>vs {{ cash(earnings.prev) }} last month · {{ earnings.payments }} payment{{ earnings.payments === 1 ? '' : 's' }}</span>
            </div>
            <p v-for="o in earnings.others" :key="o.currency" class="ov-other">
                Also received {{ cash(o.amount, o.currency, 2) }} in {{ o.currency }}
            </p>

            <div class="ov-split" role="img" :aria-label="`Where the money came from: ${split.map((s) => `${s.label} ${cash(s.amount)}`).join(', ')}`">
                <i v-for="s in split" :key="s.key" :style="{ width: s.pct + '%', background: s.color }"></i>
                <i v-if="!earnings.month" class="empty" style="width: 100%"></i>
            </div>
            <ul class="ov-legend">
                <li v-for="s in split" :key="s.key">
                    <span class="dot" :style="{ background: s.color }"></span>
                    <span>{{ s.label }}</span>
                    <strong>{{ cash(s.amount) }}</strong>
                </li>
            </ul>
            <Link href="/coach/payments" class="a-link-btn">Payment History →</Link>
        </div>
        <div class="ov-hero-chart">
            <div class="ov-chart-title">Running total this month</div>
            <AreaChart :data="daily" :height="230" :format="cashShort" title="Earnings so far this month" />
        </div>
    </section>

    <!-- Students, lessons, enquiries -->
    <div class="ov-trio">
        <Link href="/coach/students" class="ov-stat">
            <span class="ov-ico"><PhUsersThree weight="duotone" /></span>
            <div class="ov-label">New Students This Month</div>
            <div class="ov-num">{{ students.newMonth }}</div>
            <div class="ov-foot">
                <span class="a-delta" :class="studentDelta.dir">{{ arrow(studentDelta) }} {{ studentDelta.text }}</span>
                vs {{ students.newPrev }} last month
            </div>
            <div class="ov-chips">
                <span><b>{{ students.total }}</b> in total</span>
                <span><b>{{ students.active }}</b> learning now</span>
            </div>
        </Link>

        <Link href="/coach/bookings?when=all" class="ov-stat">
            <span class="ov-ico y"><PhCalendarCheck weight="duotone" /></span>
            <div class="ov-label">Lessons This Month</div>
            <div class="ov-num">{{ lessons.month }}</div>
            <div class="ov-foot">
                <span class="a-delta" :class="lessonDelta.dir">{{ arrow(lessonDelta) }} {{ lessonDelta.text }}</span>
                vs {{ lessons.prev }} last month
            </div>
            <div class="ov-chips">
                <span><b>{{ lessons.completed }}</b> done</span>
                <span><b>{{ lessons.confirmed }}</b> confirmed</span>
                <span v-if="lessons.pending"><b>{{ lessons.pending }}</b> waiting</span>
                <span v-if="lessons.group"><b>{{ lessons.group }}</b> group</span>
                <span v-if="lessons.cancelled" class="mute"><b>{{ lessons.cancelled }}</b> cancelled</span>
            </div>
        </Link>

        <Link href="/coach/enquiries" class="ov-stat">
            <span class="ov-ico g"><PhEnvelopeSimple weight="duotone" /></span>
            <div class="ov-label">Enquiries This Month</div>
            <div class="ov-num">{{ enquiries.month }}</div>
            <div class="ov-foot">
                <span class="a-delta" :class="enquiryDelta.dir">{{ arrow(enquiryDelta) }} {{ enquiryDelta.text }}</span>
                vs {{ enquiries.prev }} last month
            </div>
            <div class="ov-chips">
                <span v-if="enquiries.new" class="hot"><b>{{ enquiries.new }}</b> waiting for an answer</span>
                <span v-else><b>0</b> waiting. All answered</span>
            </div>
        </Link>
    </div>

    <div class="a-grid a-grid-main">
        <div class="a-stack">
            <section class="a-card">
                <div class="a-card-head">
                    <div>
                        <h2 class="a-card-title">Today</h2>
                        <p class="a-card-sub">Your lessons, in order</p>
                    </div>
                    <Link href="/coach/calendar" class="a-link-btn">Open Calendar →</Link>
                </div>
                <div v-if="!today.length" class="a-empty"><strong>Nothing booked today</strong>New bookings appear here automatically.</div>
                <div v-else class="a-list">
                    <div v-for="b in today" :key="b.id" class="a-list-row">
                        <div class="a-date-chip pink">
                            <b>{{ b.time_slot.split(' ')[0] }}</b><span>{{ platformLabel(b.platform) }}</span>
                        </div>
                        <div class="grow">
                            <Link :href="studentUrl(String(b.student_email || '').toLowerCase())" class="a-strong" style="text-decoration: none; color: inherit">{{ b.student_name }}</Link>
                            <div class="a-dim">{{ lessonLabel(b.lesson_type) }}<template v-if="b.group_size"> · {{ b.group_size }} students</template></div>
                        </div>
                        <span class="a-pill" :class="statusOf(b.status).tone">{{ statusOf(b.status).label }}</span>
                        <a v-if="b.meeting_link" :href="b.meeting_link" target="_blank" rel="noopener" class="a-btn primary sm"><PhVideoCamera /> Join</a>
                    </div>
                </div>
            </section>

            <div class="ov-charts">
                <section class="a-card">
                    <div class="a-card-head"><div><h2 class="a-card-title">Earnings by Month</h2><p class="a-card-sub">Last 6 months, all payment types</p></div></div>
                    <BarChart :data="earningsMonthly" :height="200" :format="cashShort" title="Earnings per month" />
                </section>
                <section class="a-card">
                    <div class="a-card-head"><div><h2 class="a-card-title">New Students by Month</h2><p class="a-card-sub">People who joined, booked or bought for the first time</p></div></div>
                    <BarChart :data="studentsMonthly" :height="200" color="var(--a-chart-yellow, #f5b800)" title="New students per month" />
                </section>
            </div>

            <section class="a-card">
                <div class="a-card-head">
                    <h2 class="a-card-title">Coming Up This Week</h2>
                    <Link href="/coach/bookings" class="a-link-btn">All Bookings →</Link>
                </div>
                <div v-if="!upcoming.length" class="a-empty">No other lessons in the next 7 days.</div>
                <div v-else class="a-list">
                    <div v-for="b in upcoming" :key="b.id" class="a-list-row">
                        <div class="a-date-chip"><b>{{ dayChip(b.booking_date).day }}</b><span>{{ dayChip(b.booking_date).mon }}</span></div>
                        <div class="grow">
                            <span class="a-strong">{{ b.student_name }}</span>
                            <div class="a-dim">{{ relativeDay(b.booking_date) }} · {{ b.time_slot }} · {{ lessonLabel(b.lesson_type) }}</div>
                        </div>
                        <span class="a-pill" :class="statusOf(b.status).tone">{{ statusOf(b.status).label }}</span>
                    </div>
                </div>
            </section>
        </div>

        <div class="a-stack">
            <section class="a-card">
                <div class="a-card-head"><h2 class="a-card-title">Needs Your Attention</h2></div>
                <div v-if="!open.length" class="ov-clear">
                    <PhCheckCircle weight="duotone" />
                    <strong>You are all caught up</strong>
                    <span>No lessons, enquiries, invoices or reviews are waiting.</span>
                </div>
                <div v-else class="a-list">
                    <Link v-for="a in open" :key="a.href" :href="a.href" class="a-list-row">
                        <span class="a-kpi-icon"><component :is="a.icon" /></span>
                        <span class="grow" style="font-weight: 700"><b class="ov-count">{{ a.n }}</b> {{ a.n === 1 ? a.one : a.text }}</span>
                        <span aria-hidden="true">→</span>
                    </Link>
                </div>
            </section>

            <section class="a-card">
                <div class="a-card-head">
                    <h2 class="a-card-title">Latest Enquiries</h2>
                    <Link href="/coach/enquiries" class="a-link-btn">All →</Link>
                </div>
                <div v-if="!recentEnquiries.length" class="a-empty">No enquiries yet.</div>
                <div v-else class="a-list">
                    <Link v-for="e in recentEnquiries" :key="e.id" href="/coach/enquiries" class="a-list-row">
                        <span class="a-kpi-icon"><PhChatCircleText /></span>
                        <div class="grow">
                            <span class="a-strong">{{ e.name }}</span>
                            <div class="a-dim">{{ excerpt(e.topic || e.message) }}</div>
                        </div>
                        <span class="a-pill" :class="e.status === 'new' ? 'yellow' : 'good'">{{ e.status === 'new' ? 'New' : 'Answered' }}</span>
                    </Link>
                </div>
            </section>

            <section class="a-card">
                <div class="a-card-head">
                    <h2 class="a-card-title">Latest Payments</h2>
                    <Link href="/coach/payments" class="a-link-btn">All →</Link>
                </div>
                <div v-if="!recentPayments.length" class="a-empty">No payments yet.</div>
                <div v-else class="a-list">
                    <div v-for="(p, i) in recentPayments" :key="i" class="a-list-row">
                        <div class="grow">
                            <span class="a-strong">{{ p.who }}</span>
                            <div class="a-dim">{{ fmtDate(p.date) }} · {{ sourceLabel(p.source) }}</div>
                        </div>
                        <span class="a-strong" style="font-variant-numeric: tabular-nums">{{ cash(p.amount, p.currency, 2) }}</span>
                    </div>
                </div>
            </section>
        </div>
    </div>
</template>

<style scoped>
.ov-hero {
    display: grid;
    grid-template-columns: minmax(300px, 0.9fr) minmax(0, 1.4fr);
    gap: 26px;
    margin-bottom: 16px;
    padding: 26px 28px;
    border: 1px solid var(--a-line);
    border-radius: 24px;
    background:
        radial-gradient(900px 300px at 0% 0%, var(--a-pink-soft), transparent 60%),
        var(--a-surface);
    box-shadow: var(--a-shadow);
}
@media (max-width: 960px) {
    .ov-hero {
        grid-template-columns: 1fr;
        padding: 20px;
    }
}
.ov-hero-main {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}
.ov-eyebrow {
    font-size: 12.5px;
    font-weight: 800;
    letter-spacing: 0.7px;
    text-transform: uppercase;
    color: var(--a-pink-ink);
}
.ov-big {
    font-size: clamp(38px, 5vw, 56px);
    font-weight: 900;
    letter-spacing: -2px;
    line-height: 1.05;
    font-variant-numeric: tabular-nums;
}
.ov-sub {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    font-size: 13.5px;
    color: var(--a-muted);
}
.ov-other {
    margin: 0;
    font-size: 12.5px;
    color: var(--a-muted);
}
.ov-split {
    display: flex;
    height: 12px;
    margin-top: 18px;
    overflow: hidden;
    border-radius: 999px;
    background: var(--a-line);
}
.ov-split i {
    display: block;
    height: 100%;
}
.ov-split i + i {
    margin-left: 2px;
}
.ov-split i.empty {
    background: var(--a-line);
}
.ov-legend {
    display: grid;
    gap: 8px;
    margin: 12px 0 10px;
    padding: 0;
    list-style: none;
}
.ov-legend li {
    display: flex;
    align-items: center;
    gap: 9px;
    font-size: 13.5px;
    color: var(--a-ink-2);
}
.ov-legend strong {
    margin-left: auto;
    color: var(--a-ink);
    font-variant-numeric: tabular-nums;
}
.dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
}
.ov-hero-main .a-link-btn {
    align-self: flex-start;
}
.ov-hero-chart {
    min-width: 0;
}
.ov-chart-title {
    margin-bottom: 4px;
    font-size: 13px;
    font-weight: 800;
    color: var(--a-muted);
}

.ov-trio {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
    margin-bottom: 16px;
}
@media (max-width: 960px) {
    .ov-trio {
        grid-template-columns: 1fr;
    }
}
.ov-stat {
    position: relative;
    display: block;
    padding: 20px 22px;
    border: 1px solid var(--a-line);
    border-radius: 22px;
    background: var(--a-surface);
    box-shadow: var(--a-shadow);
    color: var(--a-ink);
    text-decoration: none;
    transition:
        transform 0.15s,
        border-color 0.15s;
}
.ov-stat:hover {
    transform: translateY(-2px);
    border-color: var(--a-pink);
}
.ov-ico {
    position: absolute;
    top: 18px;
    right: 18px;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: 14px;
    background: var(--a-pink-soft);
    color: var(--a-pink-ink);
}
.ov-ico.y {
    background: var(--a-yellow-soft);
    color: #a06b00;
}
.ov-ico.g {
    background: var(--a-good-soft);
    color: var(--a-good);
}
.ov-ico svg {
    width: 24px;
    height: 24px;
}
.ov-label {
    font-size: 12.5px;
    font-weight: 800;
    color: var(--a-muted);
    max-width: calc(100% - 56px);
}
.ov-num {
    margin: 6px 0 4px;
    font-size: 42px;
    font-weight: 900;
    letter-spacing: -1.5px;
    line-height: 1;
}
.ov-foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 7px;
    font-size: 12.5px;
    color: var(--a-muted);
}
.ov-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 14px;
    padding-top: 14px;
    border-top: 1px solid var(--a-line);
}
.ov-chips span {
    padding: 4px 10px;
    border-radius: 999px;
    background: var(--a-surface-2);
    font-size: 12px;
    color: var(--a-ink-2);
}
.ov-chips span b {
    font-weight: 900;
    color: var(--a-ink);
}
.ov-chips .hot {
    background: var(--a-yellow-soft);
    color: var(--a-yellow-ink);
}
.ov-chips .mute {
    opacity: 0.7;
}

.ov-charts {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
}
@media (max-width: 1180px) {
    .ov-charts {
        grid-template-columns: 1fr;
    }
}
.ov-count {
    display: inline-grid;
    place-items: center;
    min-width: 26px;
    height: 26px;
    margin-right: 4px;
    padding: 0 7px;
    border-radius: 999px;
    background: var(--a-pink);
    color: #fff;
    font-size: 13px;
}
.ov-clear {
    display: grid;
    justify-items: center;
    gap: 4px;
    padding: 26px 16px;
    text-align: center;
    color: var(--a-muted);
}
.ov-clear svg {
    width: 40px;
    height: 40px;
    color: var(--a-good);
}
.ov-clear strong {
    color: var(--a-ink);
}
</style>
