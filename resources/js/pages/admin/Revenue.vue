<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import {
    PhCalendarCheck,
    PhCurrencyGbp,
    PhDownloadSimple,
    PhReceipt,
    PhTicket,
} from '@phosphor-icons/vue';
import AdmModal from '@/components/admin/AdmModal.vue';
import BarChart from '@/components/admin/BarChart.vue';
import {
    delta,
    fmtDate,
    fmtDateTime,
    itemsOf,
    money,
    moneyShort,
    statusOf,
} from '@/lib/admin';

const props = defineProps<{
    range: 'month' | '30d' | '90d' | '12m';
    series: Array<{
        key: string;
        label: string;
        revenue: number;
        orders: number;
        bookings: number;
    }>;
    totals: Record<string, number>;
    topItems: Array<{ name: string; revenue: number; units: number }>;
    orders: Array<Record<string, any>>;
    packageSales: Array<{
        id: number;
        name: string;
        price: number;
        active: boolean;
        units: number;
        revenue: number;
        buyers: number;
        last_sold: string | null;
    }>;
    recentPackageBuys: Array<{
        order_number: string;
        customer_name: string;
        customer_email: string;
        package: string;
        amount: number;
        date: string;
    }>;
    split: { packages: number; pdfs: number };
}>();

const RANGES = {
    month: 'This month',
    '30d': 'Last 30 days',
    '90d': 'Last 90 days',
    '12m': 'Last 12 months',
} as const;
const per = computed(
    () =>
        ({ month: 'day', '30d': 'day', '90d': 'week', '12m': 'month' })[
            props.range
        ],
);

const revData = computed(() =>
    props.series.map((s) => ({
        label: s.label,
        value: s.revenue,
        sub: `${s.orders} orders`,
    })),
);
const bookData = computed(() =>
    props.series.map((s) => ({ label: s.label, value: s.bookings })),
);
const revDelta = computed(() =>
    delta(props.totals.revenue, props.totals.revenuePrev),
);
const ordDelta = computed(() =>
    delta(props.totals.orders, props.totals.ordersPrev),
);
const topMax = computed(() =>
    Math.max(1, ...props.topItems.map((i) => i.revenue)),
);

const showTable = ref(false);
const status = ref<'all' | 'completed' | 'pending'>('all');
const kind = ref<'all' | 'package' | 'pdf'>('all');
const filteredOrders = computed(() =>
    props.orders.filter(
        (o) =>
            (status.value === 'all' || o.payment_status === status.value) &&
            (kind.value === 'all' ||
                o.kind === kind.value ||
                o.kind === 'mixed'),
    ),
);
const packageUnits = computed(() =>
    props.packageSales.reduce((n, p) => n + p.units, 0),
);
const splitTotal = computed(() =>
    Math.max(1, props.split.packages + props.split.pdfs),
);

const invoice = ref<Record<string, any> | null>(null);
const print = () => window.print();
</script>

<template>
    <Head title="Revenue & Orders" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Sales</span>
            <h1 class="a-title">Revenue & Orders</h1>
            <p class="a-sub">
                Paid orders from PayPal and Stripe. Revenue is shown per
                {{ per }}.
            </p>
        </div>
        <div class="a-head-actions">
            <div class="a-seg">
                <Link
                    v-for="(label, key) in RANGES"
                    :key="key"
                    :href="`/coach/revenue?range=${key}`"
                    :class="{ 'is-on': range === key }"
                    preserve-scroll
                    >{{ label }}</Link
                >
            </div>
            <a :href="`/coach/revenue/export?range=${range}`" class="a-btn"
                ><PhDownloadSimple /> Download CSV</a
            >
        </div>
    </div>

    <div class="a-kpis">
        <div class="a-kpi">
            <div class="a-kpi-top">
                <span class="a-kpi-label">Money Received</span
                ><span class="a-kpi-icon"><PhCurrencyGbp /></span>
            </div>
            <div class="a-kpi-value">{{ money(totals.revenue, 0) }}</div>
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
                vs previous period
            </div>
        </div>
        <div class="a-kpi tone-yellow">
            <div class="a-kpi-top">
                <span class="a-kpi-label">Payments Received</span
                ><span class="a-kpi-icon"><PhReceipt /></span>
            </div>
            <div class="a-kpi-value">{{ totals.orders }}</div>
            <div class="a-kpi-foot">
                <span class="a-delta" :class="ordDelta.dir"
                    >{{
                        ordDelta.dir === 'up'
                            ? '↑'
                            : ordDelta.dir === 'down'
                              ? '↓'
                              : ''
                    }}
                    {{ ordDelta.text }}</span
                >
                · avg {{ money(totals.avgOrder) }}
            </div>
        </div>
        <div class="a-kpi">
            <div class="a-kpi-top">
                <span class="a-kpi-label">Lessons held</span
                ><span class="a-kpi-icon"><PhCalendarCheck /></span>
            </div>
            <div class="a-kpi-value">{{ totals.bookings }}</div>
            <div class="a-kpi-foot">Booked lessons in this period</div>
        </div>
        <div class="a-kpi tone-yellow">
            <div class="a-kpi-top">
                <span class="a-kpi-label">Coupon discounts</span
                ><span class="a-kpi-icon"><PhTicket /></span>
            </div>
            <div class="a-kpi-value">{{ money(totals.discounts, 0) }}</div>
            <div class="a-kpi-foot">
                PayPal {{ moneyShort(totals.paypal) }} · Card
                {{ moneyShort(totals.stripe) }} · Bank
                {{ moneyShort(totals.bank) }}
            </div>
        </div>
    </div>

    <div class="a-grid a-grid-main">
        <section class="a-card">
            <div class="a-card-head">
                <div>
                    <h2 class="a-card-title">Revenue per {{ per }}</h2>
                    <p class="a-card-sub">
                        {{ RANGES[range] }} · hover a bar for details
                    </p>
                </div>
                <button
                    type="button"
                    class="a-link-btn"
                    :aria-pressed="showTable"
                    @click="showTable = !showTable"
                >
                    {{ showTable ? 'Show Chart' : 'Show as Table' }}
                </button>
            </div>
            <BarChart
                v-if="!showTable"
                :data="revData"
                :height="260"
                :format="(v) => money(v)"
                :axis-format="moneyShort"
                :title="`Revenue per ${per}`"
            />
            <div v-else class="a-table-wrap" style="max-height: 300px">
                <table class="a-table">
                    <thead>
                        <tr>
                            <th>Period</th>
                            <th class="num">Orders</th>
                            <th class="num">Lessons</th>
                            <th class="num">Revenue</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="s in series" :key="s.key">
                            <td>{{ s.label }}</td>
                            <td class="num">{{ s.orders }}</td>
                            <td class="num">{{ s.bookings }}</td>
                            <td class="num a-strong">{{ money(s.revenue) }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>

        <section class="a-card">
            <div class="a-card-head">
                <div>
                    <h2 class="a-card-title">Best sellers</h2>
                    <p class="a-card-sub">
                        By revenue, {{ RANGES[range].toLowerCase() }}
                    </p>
                </div>
            </div>
            <div v-if="!topItems.length" class="a-empty">
                No sales in this period.
            </div>
            <div v-else class="a-bars">
                <div v-for="it in topItems" :key="it.name" class="a-bar-row">
                    <div class="top">
                        <span>{{ it.name }}</span
                        ><span class="a-strong"
                            >{{ money(it.revenue, 0) }}
                            <span class="a-dim"
                                >· {{ it.units }} sold</span
                            ></span
                        >
                    </div>
                    <div class="a-bar-track">
                        <div
                            class="a-bar-fill"
                            :style="{
                                width: `${(it.revenue / topMax) * 100}%`,
                            }"
                        ></div>
                    </div>
                </div>
            </div>
        </section>
    </div>

    <!-- Lesson packages: what sold and who bought -->
    <section class="a-card flush" style="margin-top: 16px">
        <div class="a-card-head">
            <div>
                <h2 class="a-card-title">Lesson package sales</h2>
                <p class="a-card-sub">
                    {{ packageUnits }} sold in
                    {{ RANGES[range].toLowerCase() }}. Add or change packages in
                    <Link href="/coach/packages" class="a-link"
                        >Content → Packages</Link
                    >.
                </p>
            </div>
            <div
                class="rv-split"
                :title="`Packages ${money(split.packages, 0)} · PDFs ${money(split.pdfs, 0)}`"
            >
                <div class="rv-split-bar">
                    <span
                        class="pk"
                        :style="{
                            width: `${(split.packages / splitTotal) * 100}%`,
                        }"
                    ></span>
                    <span
                        class="pd"
                        :style="{
                            width: `${(split.pdfs / splitTotal) * 100}%`,
                        }"
                    ></span>
                </div>
                <small
                    ><i class="pk"></i> Packages {{ money(split.packages, 0) }}
                    <i class="pd"></i> PDFs {{ money(split.pdfs, 0) }}</small
                >
            </div>
        </div>
        <div v-if="!packageSales.length" class="a-empty">
            No lesson packages yet.
        </div>
        <div v-else class="a-table-wrap" style="margin-top: 12px">
            <table class="a-table">
                <thead>
                    <tr>
                        <th>Package</th>
                        <th class="num">Sold</th>
                        <th class="num">Students</th>
                        <th class="num">Revenue</th>
                        <th>Last bought</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="p in packageSales" :key="p.id">
                        <td>
                            <span class="a-strong">{{ p.name }}</span>
                            <span
                                v-if="!p.active"
                                class="a-pill"
                                style="margin-left: 6px"
                                >Hidden</span
                            >
                            <div class="a-dim">{{ money(p.price) }} each</div>
                        </td>
                        <td class="num">{{ p.units }}</td>
                        <td class="num">{{ p.buyers }}</td>
                        <td class="num a-strong">{{ money(p.revenue) }}</td>
                        <td>
                            {{ p.last_sold ? fmtDate(p.last_sold) : 'Not yet' }}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
        <div v-if="recentPackageBuys.length" class="rv-buys">
            <h3>Latest package purchases</h3>
            <ul>
                <li
                    v-for="b in recentPackageBuys"
                    :key="b.order_number + b.package"
                >
                    <span class="who"
                        ><b>{{ b.customer_name }}</b
                        ><small>{{ b.customer_email }}</small></span
                    >
                    <span class="what">{{ b.package }}</span>
                    <span class="amt"
                        >{{ money(b.amount)
                        }}<small>{{ fmtDate(b.date) }}</small></span
                    >
                </li>
            </ul>
        </div>
    </section>

    <section class="a-card" style="margin-top: 16px">
        <div class="a-card-head">
            <div>
                <h2 class="a-card-title">Lessons per {{ per }}</h2>
                <p class="a-card-sub">Booked lessons (not cancelled)</p>
            </div>
        </div>
        <BarChart
            :data="bookData"
            :height="200"
            color="var(--a-chart-yellow)"
            :format="(v) => `${v} lesson${v === 1 ? '' : 's'}`"
            :axis-format="(v) => String(v)"
            :title="`Lessons per ${per}`"
        />
    </section>

    <section class="a-card flush" style="margin-top: 16px">
        <div class="a-card-head">
            <div>
                <h2 class="a-card-title">Orders</h2>
                <p class="a-card-sub">
                    The latest 100 orders. Open one for a printable receipt.
                </p>
            </div>
            <div class="a-seg">
                <button
                    v-for="k in [
                        ['all', 'Everything'],
                        ['package', 'Packages'],
                        ['pdf', 'PDFs'],
                    ]"
                    :key="k[0]"
                    type="button"
                    :class="{ 'is-on': kind === k[0] }"
                    @click="kind = k[0] as any"
                >
                    {{ k[1] }}
                </button>
            </div>
            <div class="a-seg">
                <button
                    v-for="s in ['all', 'completed', 'pending']"
                    :key="s"
                    type="button"
                    :class="{ 'is-on': status === s }"
                    @click="status = s as any"
                >
                    {{
                        s === 'completed'
                            ? 'Paid'
                            : s[0].toUpperCase() + s.slice(1)
                    }}
                </button>
            </div>
        </div>
        <div class="a-table-wrap" style="margin-top: 12px">
            <table class="a-table">
                <thead>
                    <tr>
                        <th>Order</th>
                        <th>Customer</th>
                        <th>Items</th>
                        <th>Method</th>
                        <th>Status</th>
                        <th class="num">Total</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-if="!filteredOrders.length">
                        <td colspan="7">
                            <div class="a-empty">No orders.</div>
                        </td>
                    </tr>
                    <tr v-for="o in filteredOrders" :key="o.id">
                        <td>
                            <span class="a-mono a-strong">{{
                                o.order_number
                            }}</span>
                            <div class="a-dim">{{ fmtDate(o.created_at) }}</div>
                        </td>
                        <td>
                            <span class="a-strong">{{ o.customer_name }}</span>
                            <div class="a-dim">{{ o.customer_email }}</div>
                        </td>
                        <td>
                            <div v-for="(it, i) in itemsOf(o)" :key="i">
                                {{ it.name
                                }}<span
                                    v-if="Number(it.quantity) > 1"
                                    class="a-dim"
                                >
                                    ×{{ it.quantity }}</span
                                >
                            </div>
                        </td>
                        <td>
                            {{
                                o.payment_method === 'paypal'
                                    ? 'PayPal'
                                    : 'Card (Stripe)'
                            }}
                            <div v-if="o.coupon_code" class="a-dim">
                                Code {{ o.coupon_code }}
                            </div>
                        </td>
                        <td>
                            <span
                                class="a-pill"
                                :class="
                                    o.payment_status === 'completed'
                                        ? 'good'
                                        : statusOf(o.payment_status).tone
                                "
                                >{{
                                    o.payment_status === 'completed'
                                        ? 'Paid'
                                        : statusOf(o.payment_status).label
                                }}</span
                            >
                        </td>
                        <td class="num a-strong">{{ money(o.total) }}</td>
                        <td class="num">
                            <button
                                type="button"
                                class="a-btn sm"
                                @click="invoice = o"
                            >
                                Receipt
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </section>

    <AdmModal :open="!!invoice" title="Receipt" @close="invoice = null">
        <div v-if="invoice" class="receipt">
            <div
                style="
                    display: flex;
                    justify-content: space-between;
                    gap: 12px;
                    padding-bottom: 14px;
                    border-bottom: 1px solid var(--a-line);
                    margin-bottom: 14px;
                "
            >
                <div>
                    <div
                        class="a-strong"
                        style="font-size: 18px; color: var(--a-pink)"
                    >
                        English Mama Coaching
                    </div>
                    <div class="a-dim">
                        London, United Kingdom · VAT exempt educational services
                    </div>
                </div>
                <div style="text-align: right">
                    <div class="a-dim">RECEIPT</div>
                    <div class="a-mono a-strong">
                        {{ invoice.order_number }}
                    </div>
                    <div class="a-dim">
                        {{ fmtDateTime(invoice.created_at) }}
                    </div>
                </div>
            </div>
            <div class="a-row" style="margin-bottom: 16px">
                <div>
                    <div class="a-dim">Billed to</div>
                    <div class="a-strong">{{ invoice.customer_name }}</div>
                    <div>{{ invoice.customer_email }}</div>
                </div>
                <div style="text-align: right">
                    <div class="a-dim">Payment</div>
                    <div class="a-strong">
                        {{
                            invoice.payment_method === 'paypal'
                                ? 'PayPal'
                                : 'Card (Stripe)'
                        }}
                    </div>
                    <div class="a-mono">{{ invoice.transaction_id }}</div>
                </div>
            </div>
            <table class="a-table">
                <thead>
                    <tr>
                        <th>Description</th>
                        <th class="num">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(it, i) in itemsOf(invoice)" :key="i">
                        <td>
                            {{ it.name
                            }}<span v-if="Number(it.quantity) > 1">
                                ×{{ it.quantity }}</span
                            >
                        </td>
                        <td class="num">
                            {{
                                money(
                                    Number(it.price) * Number(it.quantity || 1),
                                )
                            }}
                        </td>
                    </tr>
                    <tr v-if="Number(invoice.discount) > 0">
                        <td>Discount ({{ invoice.coupon_code }})</td>
                        <td class="num">−{{ money(invoice.discount) }}</td>
                    </tr>
                    <tr>
                        <td class="a-strong">Total paid</td>
                        <td class="num a-strong" style="font-size: 16px">
                            {{ money(invoice.total) }} {{ invoice.currency }}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
        <template #foot>
            <button type="button" class="a-btn" @click="invoice = null">
                Close
            </button>
            <button type="button" class="a-btn primary" @click="print">
                Print Receipt
            </button>
        </template>
    </AdmModal>
</template>

<style>
@media print {
    body:has(.receipt) .adm {
        display: none !important;
    }
    body:has(.receipt) .a-modal-backdrop {
        position: static;
        background: none;
        padding: 0;
    }
    body:has(.receipt) .a-modal {
        box-shadow: none;
        max-height: none;
    }
    body:has(.receipt) .a-modal-head,
    body:has(.receipt) .a-modal-foot {
        display: none;
    }
}

.rv-split {
    min-width: 220px;
    display: flex;
    flex-direction: column;
    gap: 5px;
}
.rv-split-bar {
    display: flex;
    height: 10px;
    border-radius: 999px;
    overflow: hidden;
    background: var(--a-line);
}
.rv-split-bar .pk,
.rv-split i.pk {
    background: var(--a-pink);
}
.rv-split-bar .pd,
.rv-split i.pd {
    background: #ffd21f;
}
.rv-split small {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: var(--a-muted);
    font-weight: 700;
}
.rv-split i {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    display: inline-block;
}
.rv-buys {
    padding: 18px 20px 6px;
    border-top: 1px solid var(--a-line);
    margin-top: 14px;
}
.rv-buys h3 {
    margin: 0 0 8px;
    font-size: 14px;
    font-weight: 800;
}
.rv-buys ul {
    margin: 0;
    padding: 0;
    list-style: none;
}
.rv-buys li {
    display: grid;
    grid-template-columns: 1.4fr 1.2fr auto;
    align-items: center;
    gap: 12px;
    padding: 10px 0;
    border-bottom: 1px solid var(--a-line);
}
.rv-buys li:last-child {
    border-bottom: 0;
}
.rv-buys small {
    display: block;
    color: var(--a-muted);
    font-size: 12px;
}
.rv-buys .amt {
    text-align: right;
    font-weight: 800;
}
@media (max-width: 720px) {
    .rv-buys li {
        grid-template-columns: 1fr auto;
    }
    .rv-buys .what {
        grid-column: 1 / -1;
        order: 3;
        color: var(--a-muted);
    }
}
</style>
