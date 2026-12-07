<script setup lang="ts">
import { Head, Link, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import {
    PhCalendarCheck,
    PhChatCircleText,
    PhCurrencyGbp,
    PhHourglassMedium,
    PhUsersThree,
    PhVideoCamera,
} from '@phosphor-icons/vue';
import AreaChart from '@/components/admin/AreaChart.vue';
import {
    delta,
    fmtDate,
    initials,
    lessonLabel,
    money,
    moneyShort,
    platformLabel,
    relativeDay,
    stageOf,
    statusOf,
    studentUrl,
    toDate,
} from '@/lib/admin';

type Booking = Record<string, any>;

const props = defineProps<{
    kpis: Record<string, number>;
    trend: Array<{ date: string; value: number }>;
    today: Booking[];
    upcoming: Booking[];
    recentOrders: Array<Record<string, any>>;
    recentStudents: Array<Record<string, any>>;
}>();

const page = usePage();
const firstName = computed(
    () => String((page.props.auth as any)?.user?.name || 'Coach').split(' ')[0],
);
const greeting = computed(() => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
});
const todayLabel = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
});

const revDelta = computed(() =>
    delta(props.kpis.revenue30, props.kpis.revenuePrev30),
);
const trendData = computed(() =>
    props.trend.map((t) => ({
        label: fmtDate(t.date, { day: 'numeric', month: 'short' }),
        value: t.value,
    })),
);

const dayChip = (d: string) => {
    const date = toDate(d);
    return {
        day: date?.getDate() ?? '',
        mon: date?.toLocaleDateString('en-GB', { month: 'short' }) ?? '',
    };
};

const todo = computed(
    () =>
        [
            props.kpis.pendingBookings && {
                text: `${props.kpis.pendingBookings} booking${props.kpis.pendingBookings > 1 ? 's' : ''} waiting for confirmation`,
                href: '/coach/bookings?status=pending&when=all',
                tone: 'warn',
            },
            props.kpis.pendingReviews && {
                text: `${props.kpis.pendingReviews} review${props.kpis.pendingReviews > 1 ? 's' : ''} to approve`,
                href: '/coach/reviews',
                tone: 'pink',
            },
            props.kpis.newLeads && {
                text: `${props.kpis.newLeads} lead${props.kpis.newLeads > 1 ? 's' : ''} who haven't started yet — send a welcome message`,
                href: '/coach/messages?audience=leads',
                tone: 'yellow',
            },
        ].filter(Boolean) as Array<{
            text: string;
            href: string;
            tone: string;
        }>,
);
</script>

<template>
    <Head title="Overview" />

    <div class="a-head">
        <div>
            <span class="a-kicker">{{ todayLabel }}</span>
            <h1 class="a-title">{{ greeting }}, {{ firstName }}</h1>
            <p class="a-sub">
                <template v-if="today.length"
                    >You have {{ today.length }} lesson{{
                        today.length > 1 ? 's' : ''
                    }}
                    today.</template
                >
                <template v-else
                    >No lessons today — a good day to plan content.</template
                >
            </p>
        </div>
        <div class="a-head-actions">
            <Link href="/coach/calendar" class="a-btn">Open calendar</Link>
            <Link href="/coach/messages" class="a-btn yellow"
                >Message students</Link
            >
        </div>
    </div>

    <div class="a-kpis">
        <Link href="/coach/revenue?range=30d" class="a-kpi">
            <div class="a-kpi-top">
                <span class="a-kpi-label">Revenue · 30 days</span
                ><span class="a-kpi-icon"><PhCurrencyGbp /></span>
            </div>
            <div class="a-kpi-value">{{ money(kpis.revenue30, 0) }}</div>
            <div class="a-kpi-foot">
                <span class="a-delta" :class="revDelta.dir"
                    >{{
                        revDelta.dir === 'up'
                            ? '↑'
                            : revDelta.dir === 'down'
                              ? '↓'
                              : ''
                    }}
                    {{ revDelta.text }}</span
                >
                vs previous 30 days
            </div>
        </Link>
        <Link href="/coach/calendar" class="a-kpi tone-yellow">
            <div class="a-kpi-top">
                <span class="a-kpi-label">Lessons this week</span
                ><span class="a-kpi-icon"><PhCalendarCheck /></span>
            </div>
            <div class="a-kpi-value">{{ kpis.lessonsThisWeek }}</div>
            <div class="a-kpi-foot">{{ today.length }} today</div>
        </Link>
        <Link href="/coach/bookings?status=pending&when=all" class="a-kpi">
            <div class="a-kpi-top">
                <span class="a-kpi-label">Waiting to confirm</span
                ><span class="a-kpi-icon"><PhHourglassMedium /></span>
            </div>
            <div class="a-kpi-value">{{ kpis.pendingBookings }}</div>
            <div class="a-kpi-foot">Pending bookings</div>
        </Link>
        <Link href="/coach/students" class="a-kpi tone-yellow">
            <div class="a-kpi-top">
                <span class="a-kpi-label">Active students</span
                ><span class="a-kpi-icon"><PhUsersThree /></span>
            </div>
            <div class="a-kpi-value">{{ kpis.activeStudents }}</div>
            <div class="a-kpi-foot">{{ kpis.newLeads }} new leads</div>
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
                    <Link href="/coach/calendar" class="a-link-btn"
                        >Week view →</Link
                    >
                </div>
                <div v-if="!today.length" class="a-empty">
                    <strong>Nothing booked today</strong>New bookings from the
                    website appear here automatically.
                </div>
                <div v-else class="a-list">
                    <div v-for="b in today" :key="b.id" class="a-list-row">
                        <div class="a-date-chip pink">
                            <b>{{ b.time_slot.split(' ')[0] }}</b
                            ><span>{{ platformLabel(b.platform) }}</span>
                        </div>
                        <div class="grow">
                            <Link
                                :href="
                                    studentUrl(b.student_email.toLowerCase())
                                "
                                class="a-strong"
                                style="text-decoration: none; color: inherit"
                                >{{ b.student_name }}</Link
                            >
                            <div class="a-dim">
                                {{ lessonLabel(b.lesson_type) }} ·
                                {{ b.english_level }}
                            </div>
                        </div>
                        <span class="a-pill" :class="statusOf(b.status).tone">{{
                            statusOf(b.status).label
                        }}</span>
                        <a
                            v-if="b.meeting_link"
                            :href="b.meeting_link"
                            target="_blank"
                            rel="noopener"
                            class="a-btn primary sm"
                            ><PhVideoCamera /> Join</a
                        >
                    </div>
                </div>
            </section>

            <section class="a-card">
                <div class="a-card-head">
                    <div>
                        <h2 class="a-card-title">Revenue, last 30 days</h2>
                        <p class="a-card-sub">Paid orders per day</p>
                    </div>
                    <Link href="/coach/revenue" class="a-link-btn"
                        >Full report →</Link
                    >
                </div>
                <AreaChart
                    :data="trendData"
                    :height="200"
                    :format="moneyShort"
                    title="Revenue per day, last 30 days"
                />
            </section>

            <section class="a-card">
                <div class="a-card-head">
                    <h2 class="a-card-title">Coming up this week</h2>
                    <Link href="/coach/bookings" class="a-link-btn"
                        >All bookings →</Link
                    >
                </div>
                <div v-if="!upcoming.length" class="a-empty">
                    No other lessons in the next 7 days.
                </div>
                <div v-else class="a-list">
                    <div v-for="b in upcoming" :key="b.id" class="a-list-row">
                        <div class="a-date-chip">
                            <b>{{ dayChip(b.booking_date).day }}</b
                            ><span>{{ dayChip(b.booking_date).mon }}</span>
                        </div>
                        <div class="grow">
                            <span class="a-strong">{{ b.student_name }}</span>
                            <div class="a-dim">
                                {{ relativeDay(b.booking_date) }} ·
                                {{ b.time_slot }} ·
                                {{ lessonLabel(b.lesson_type) }}
                            </div>
                        </div>
                        <span class="a-pill" :class="statusOf(b.status).tone">{{
                            statusOf(b.status).label
                        }}</span>
                    </div>
                </div>
            </section>
        </div>

        <div class="a-stack">
            <section v-if="todo.length" class="a-card">
                <div class="a-card-head">
                    <h2 class="a-card-title">Needs your attention</h2>
                </div>
                <div class="a-list">
                    <Link
                        v-for="t in todo"
                        :key="t.href"
                        :href="t.href"
                        class="a-list-row"
                    >
                        <span
                            class="a-kpi-icon"
                            :style="
                                t.tone === 'yellow'
                                    ? 'background: var(--a-yellow-soft); color: var(--a-yellow-ink)'
                                    : ''
                            "
                            ><PhChatCircleText
                                v-if="t.tone === 'pink'" /><PhHourglassMedium
                                v-else
                        /></span>
                        <span class="a-strong grow" style="font-weight: 700">{{
                            t.text
                        }}</span>
                        <span aria-hidden="true">→</span>
                    </Link>
                </div>
            </section>

            <section class="a-card">
                <div class="a-card-head">
                    <h2 class="a-card-title">Recent students</h2>
                    <Link href="/coach/students" class="a-link-btn">All →</Link>
                </div>
                <div v-if="!recentStudents.length" class="a-empty">
                    Students appear once they book or buy.
                </div>
                <div v-else class="a-list">
                    <Link
                        v-for="(s, i) in recentStudents"
                        :key="s.email"
                        :href="studentUrl(s.email)"
                        class="a-list-row"
                    >
                        <span class="a-avatar" :class="{ alt: i % 2 }">{{
                            initials(s.name)
                        }}</span>
                        <div class="a-who grow">
                            <div>
                                <span class="a-strong">{{ s.name }}</span
                                ><span class="a-dim"
                                    >{{ s.lessons_completed }} lessons ·
                                    {{ money(s.total_spent, 0) }}</span
                                >
                            </div>
                        </div>
                        <span class="a-pill" :class="stageOf(s.stage).tone">{{
                            stageOf(s.stage).label
                        }}</span>
                    </Link>
                </div>
            </section>

            <section class="a-card">
                <div class="a-card-head">
                    <h2 class="a-card-title">Latest orders</h2>
                    <Link href="/coach/revenue" class="a-link-btn">All →</Link>
                </div>
                <div v-if="!recentOrders.length" class="a-empty">
                    No orders yet.
                </div>
                <div v-else class="a-list">
                    <div
                        v-for="o in recentOrders"
                        :key="o.id"
                        class="a-list-row"
                    >
                        <div class="grow">
                            <span class="a-strong">{{ o.customer_name }}</span>
                            <div class="a-dim">
                                {{ fmtDate(o.created_at) }} ·
                                {{
                                    o.payment_method === 'paypal'
                                        ? 'PayPal'
                                        : 'Card'
                                }}
                            </div>
                        </div>
                        <span
                            class="a-strong"
                            style="font-variant-numeric: tabular-nums"
                            >{{ money(o.total) }}</span
                        >
                    </div>
                </div>
            </section>
        </div>
    </div>
</template>
