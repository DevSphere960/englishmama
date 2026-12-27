<script setup>
import { computed, ref } from 'vue';
import { Head, Link, router, useForm } from '@inertiajs/vue3';
import {
    PhCalendarCheck,
    PhReceipt,
    PhCurrencyGbp,
    PhUserCircle,
    PhVideoCamera,
    PhFilePdf,
    PhGraduationCap,
    PhBank,
    PhUploadSimple,
    PhEye,
} from '@phosphor-icons/vue';
import { useTranslations } from '../composables/useTranslations';
import { categoryIcon, plain } from '../lib/ui';
import '../../css/dashboard.css';

const props = defineProps({
    student: { type: Object, default: () => ({}) },
    upcoming: { type: Array, default: () => [] },
    past: { type: Array, default: () => [] },
    orders: { type: Array, default: () => [] },
    bankPayments: { type: Array, default: () => [] },
    offers: { type: Array, default: () => [] },
    stats: { type: Object, default: () => ({}) },
    freeMaterials: { type: Array, default: () => [] },
    packages: { type: Array, default: () => [] },
    messages: { type: Array, default: () => [] },
});

/* Bank transfer: the student uploads the invoice, the coach confirms it */
const showBank = ref(false);
const today = () => new Date().toISOString().slice(0, 10);
const bankForm = useForm({
    amount: '',
    currency: 'GBP',
    paid_on: today(),
    reference: '',
    note: '',
    invoice: null,
});
const bankFile = ref(null);
const onBankFile = (e) => {
    bankForm.invoice = e.target.files?.[0] || null;
};
const sendBank = () =>
    bankForm.post('/student/payments', {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => {
            bankForm.reset();
            bankForm.paid_on = today();
            if (bankFile.value) bankFile.value.value = '';
            showBank.value = false;
        },
    });
const bankLabel = (s) =>
    ({
        pending: L('Waiting for the coach', 'Czeka na potwierdzenie'),
        confirmed: L('Received', 'Zaksięgowano'),
        rejected: L('Not received', 'Nie otrzymano'),
    })[s] || s;
const bankClass = (s) =>
    ({ pending: 'warning', confirmed: 'success', rejected: 'danger' })[s] || '';

/* Discount codes the coach shares with students */
const copiedCode = ref('');
const copyCode = async (code) => {
    try {
        await navigator.clipboard.writeText(code);
        copiedCode.value = code;
        setTimeout(() => (copiedCode.value = ''), 2000);
    } catch {
        /* clipboard not available: the code is shown on screen anyway */
    }
};
const offerNote = (o) =>
    [
        o.min_total ? L(`Spend £${o.min_total} or more`, `Przy zakupach od £${o.min_total}`) : '',
        o.expires_at ? L(`Valid until ${fmtDate(o.expires_at, { day: 'numeric', month: 'short', year: 'numeric' })}`, `Ważny do ${fmtDate(o.expires_at, { day: 'numeric', month: 'short', year: 'numeric' })}`) : '',
        o.once ? L('One use per student', 'Jedno użycie na ucznia') : '',
    ]
        .filter(Boolean)
        .join(' · ');

const unread = computed(() => props.messages.filter((m) => !m.read).length);
const openMessage = ref(null);
const readMessage = (m) => {
    openMessage.value = openMessage.value === m.id ? null : m.id;
    if (!m.read) {
        m.read = true;
        router.post(
            `/student/messages/${m.id}/read`,
            {},
            { preserveScroll: true, preserveState: true },
        );
    }
};

const { locale } = useTranslations();
const L = (en, pl) => (locale.value === 'pl' ? pl : en);
const fmtLocale = computed(() => (locale.value === 'pl' ? 'pl-PL' : 'en-GB'));

const greeting = computed(() => {
    const h = new Date().getHours();
    if (h < 12) return L('Good morning', 'Dzień dobry');
    if (h < 18) return L('Good afternoon', 'Dzień dobry');
    return L('Good evening', 'Dobry wieczór');
});

const firstName = computed(() => (props.student.name || '').split(' ')[0]);
const nextSession = computed(() => props.upcoming[0] || null);

const fmtDate = (
    d,
    opts = { weekday: 'short', day: 'numeric', month: 'short' },
) => {
    if (!d) return '';
    const date = new Date(`${String(d).slice(0, 10)}T12:00:00`);
    return Number.isNaN(date.getTime())
        ? d
        : date.toLocaleDateString(fmtLocale.value, opts);
};

const daysUntil = (d) => {
    const target = new Date(`${String(d).slice(0, 10)}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((target - today) / 86400000);
};

const countdown = computed(() => {
    if (!nextSession.value) return '';
    const n = daysUntil(nextSession.value.booking_date);
    if (n <= 0) return L('Today', 'Dzisiaj');
    if (n === 1) return L('Tomorrow', 'Jutro');
    return L(`In ${n} days`, `Za ${n} dni`);
});

const platformLabel = (p) =>
    ({ zoom: 'Zoom', google_meet: 'Google Meet', whatsapp: 'WhatsApp' })[p] ||
    p;
const lessonLabel = (t) =>
    ({
        free_consultation: L('Free consultation', 'Darmowa konsultacja'),
        '1to1': L('1-to-1 coaching', 'Coaching 1:1'),
        conversational: L('Conversational club', 'Klub konwersacyjny'),
        business: L('Business English', 'Angielski biznesowy'),
    })[t] || t;

const statusClass = (s) =>
    ({
        confirmed: 'success',
        completed: 'success',
        pending: 'warning',
        cancelled: 'danger',
    })[s] || '';
const money = (v, currency = 'GBP') =>
    new Intl.NumberFormat(fmtLocale.value, { style: 'currency', currency }).format(Number(v) || 0);
const itemsOf = (order) => (Array.isArray(order.items) ? order.items : []);
</script>

<template>
    <Head :title="L('My dashboard', 'Mój panel')" />

    <div class="em-dash">
        <!-- Header -->
        <header class="dash-head">
            <div>
                <span class="dash-kicker">{{
                    L('Student dashboard', 'Panel ucznia')
                }}</span>
                <h1 class="dash-title">{{ greeting }}, {{ firstName }}</h1>
                <p class="dash-sub">
                    {{
                        L(
                            'Your sessions, purchases and learning resources in one place.',
                            'Twoje lekcje, zakupy i materiały w jednym miejscu.',
                        )
                    }}
                </p>
            </div>
            <div class="dash-actions">
                <Link href="/student/packages" class="d-btn d-btn-ghost">{{
                    L('Browse packages', 'Zobacz pakiety')
                }}</Link>
                <Link href="/student/book" class="d-btn d-btn-brand">{{
                    L('Book a lesson', 'Zarezerwuj lekcję')
                }}</Link>
            </div>
        </header>

        <!-- Next session -->
        <section class="next-session" :class="{ empty: !nextSession }">
            <div class="ns-glow" aria-hidden="true"></div>
            <template v-if="nextSession">
                <div class="ns-date">
                    <span class="ns-month">{{
                        fmtDate(nextSession.booking_date, { month: 'short' })
                    }}</span>
                    <span class="ns-day">{{
                        fmtDate(nextSession.booking_date, { day: 'numeric' })
                    }}</span>
                    <span class="ns-weekday">{{
                        fmtDate(nextSession.booking_date, { weekday: 'long' })
                    }}</span>
                </div>
                <div class="ns-info">
                    <span class="ns-countdown">{{ countdown }}</span>
                    <h2>{{ lessonLabel(nextSession.lesson_type) }}</h2>
                    <p>
                        {{ nextSession.time_slot }} ·
                        {{ nextSession.timezone }} ·
                        {{ platformLabel(nextSession.platform) }}
                    </p>
                </div>
                <div class="ns-actions">
                    <span
                        class="d-badge"
                        :class="statusClass(nextSession.status)"
                        >{{ nextSession.status }}</span
                    >
                    <a
                        v-if="nextSession.meeting_link"
                        :href="nextSession.meeting_link"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="d-btn ns-join"
                    >
                        {{ L('Join session', 'Dołącz') }}
                    </a>
                </div>
            </template>
            <template v-else>
                <div class="ns-info">
                    <span class="ns-countdown">{{
                        L('No upcoming sessions', 'Brak zaplanowanych lekcji')
                    }}</span>
                    <h2>
                        {{
                            L(
                                'Ready for your next step?',
                                'Gotowy/a na kolejny krok?',
                            )
                        }}
                    </h2>
                    <p>
                        {{
                            L(
                                'Book a free 20-minute consultation and get a personal learning plan.',
                                'Umów darmową 20-minutową konsultację i otrzymaj plan nauki.',
                            )
                        }}
                    </p>
                </div>
                <div class="ns-actions">
                    <Link href="/student/book" class="d-btn ns-join">{{
                        L('Book free consultation', 'Umów konsultację')
                    }}</Link>
                </div>
            </template>
        </section>

        <!-- Stats -->
        <div class="d-stats">
            <div class="d-stat" style="animation-delay: 60ms">
                <div class="d-stat-top">
                    <span class="d-stat-label">{{
                        L('Sessions booked', 'Zarezerwowane lekcje')
                    }}</span>
                    <span class="d-stat-icon"><PhCalendarCheck /></span>
                </div>
                <div class="d-stat-value">{{ stats.sessions || 0 }}</div>
                <div class="d-stat-foot">
                    {{ upcoming.length }} {{ L('upcoming', 'nadchodzące') }}
                </div>
            </div>
            <div class="d-stat" style="animation-delay: 120ms">
                <div class="d-stat-top">
                    <span class="d-stat-label">{{
                        L('Purchases', 'Zakupy')
                    }}</span>
                    <span class="d-stat-icon"><PhReceipt /></span>
                </div>
                <div class="d-stat-value">{{ stats.completedOrders || 0 }}</div>
                <div class="d-stat-foot">
                    {{ L('Completed orders', 'Zrealizowane zamówienia') }}
                </div>
            </div>
            <div class="d-stat" style="animation-delay: 180ms">
                <div class="d-stat-top">
                    <span class="d-stat-label">{{
                        L('Invested in learning', 'Zainwestowane w naukę')
                    }}</span>
                    <span class="d-stat-icon"><PhCurrencyGbp /></span>
                </div>
                <div class="d-stat-value">{{ money(stats.spent) }}</div>
                <div class="d-stat-foot">{{ L('All time', 'Łącznie') }}</div>
            </div>
            <div class="d-stat is-dark" style="animation-delay: 240ms">
                <div class="d-stat-top">
                    <span class="d-stat-label">{{
                        L('Member since', 'Z nami od')
                    }}</span>
                    <span class="d-stat-icon"><PhUserCircle /></span>
                </div>
                <div class="d-stat-value member">
                    {{
                        fmtDate(student.member_since, {
                            month: 'short',
                            year: 'numeric',
                        })
                    }}
                </div>
                <div class="d-stat-foot">{{ student.email }}</div>
            </div>
        </div>

        <!-- Messages from the coach -->
        <section
            v-if="messages.length"
            class="d-card sd-messages"
            style="animation-delay: 90ms; margin-bottom: 20px"
        >
            <div class="d-card-head">
                <div>
                    <h3>
                        {{
                            L(
                                'Messages from your coach',
                                'Wiadomości od lektorki',
                            )
                        }}
                    </h3>
                    <p>
                        {{
                            unread
                                ? L(`${unread} new`, `${unread} nowe`)
                                : L('All read', 'Wszystkie przeczytane')
                        }}
                    </p>
                </div>
            </div>
            <div class="d-card-body">
                <button
                    v-for="m in messages"
                    :key="m.id"
                    type="button"
                    class="sd-msg"
                    :class="{ unread: !m.read, open: openMessage === m.id }"
                    :aria-expanded="openMessage === m.id"
                    @click="readMessage(m)"
                >
                    <span class="sd-msg-top">
                        <strong>{{ m.subject }}</strong>
                        <small>{{
                            fmtDate(m.sent_at, {
                                day: 'numeric',
                                month: 'short',
                            })
                        }}</small>
                    </span>
                    <span class="sd-msg-body">{{ m.body }}</span>
                </button>
            </div>
        </section>

        <div class="sd-grid">
            <!-- Sessions -->
            <section class="d-card" style="animation-delay: 120ms">
                <div class="d-card-head">
                    <div>
                        <h3>{{ L('My sessions', 'Moje lekcje') }}</h3>
                        <p>
                            {{
                                L(
                                    'Upcoming and past bookings',
                                    'Nadchodzące i minione rezerwacje',
                                )
                            }}
                        </p>
                    </div>
                    <Link href="/student/book" class="d-btn d-btn-ghost d-btn-sm">{{
                        L('New booking', 'Nowa rezerwacja')
                    }}</Link>
                </div>
                <div class="d-card-body">
                    <ul v-if="upcoming.length || past.length" class="d-list">
                        <li
                            v-for="b in [...upcoming, ...past]"
                            :key="b.id"
                            class="d-list-item session-row"
                            :class="{ past: past.includes(b) }"
                        >
                            <div class="mini-date">
                                <span>{{
                                    fmtDate(b.booking_date, { month: 'short' })
                                }}</span>
                                <strong>{{
                                    fmtDate(b.booking_date, { day: 'numeric' })
                                }}</strong>
                            </div>
                            <div class="session-info">
                                <div class="d-cell-main">
                                    {{ lessonLabel(b.lesson_type) }}
                                </div>
                                <div class="d-cell-sub">
                                    {{ b.time_slot }} ·
                                    {{ platformLabel(b.platform) }}
                                </div>
                            </div>
                            <span
                                class="d-badge"
                                :class="statusClass(b.status)"
                                >{{ b.status }}</span
                            >
                            <a
                                v-if="b.meeting_link && !past.includes(b)"
                                :href="b.meeting_link"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="d-btn d-btn-ghost d-btn-sm"
                            >
                                {{ L('Join', 'Dołącz') }}
                            </a>
                        </li>
                    </ul>
                    <div v-else class="d-empty">
                        <strong>{{
                            L('No sessions yet', 'Brak lekcji')
                        }}</strong>
                        {{
                            L(
                                'Your bookings will appear here.',
                                'Tutaj pojawią się Twoje rezerwacje.',
                            )
                        }}
                    </div>
                </div>
            </section>

            <!-- Discount codes from the coach -->
            <section v-if="offers.length" class="d-card offers-card" style="animation-delay: 170ms">
                <div class="d-card-head">
                    <div>
                        <h3>{{ L('Offers for you', 'Oferty dla Ciebie') }}</h3>
                        <p>
                            {{
                                L(
                                    'Copy a code and paste it in the basket when you pay.',
                                    'Skopiuj kod i wklej go w koszyku przy płatności.',
                                )
                            }}
                        </p>
                    </div>
                </div>
                <div class="d-card-body">
                    <ul class="offer-list">
                        <li v-for="o in offers" :key="o.code" class="offer">
                            <div class="offer-text">
                                <strong>{{ o.text || o.label }}</strong>
                                <span v-if="offerNote(o)">{{ offerNote(o) }}</span>
                            </div>
                            <div class="offer-code">
                                <code>{{ o.code }}</code>
                                <button type="button" @click="copyCode(o.code)">
                                    {{ copiedCode === o.code ? L('Copied!', 'Skopiowano!') : L('Copy', 'Kopiuj') }}
                                </button>
                            </div>
                        </li>
                    </ul>
                    <Link href="/student/packages" class="offer-shop">{{ L('Browse packages', 'Zobacz pakiety') }} →</Link>
                </div>
            </section>

            <!-- Purchases -->
            <section class="d-card" style="animation-delay: 180ms">
                <div class="d-card-head">
                    <div>
                        <h3>{{ L('Purchases', 'Zakupy') }}</h3>
                        <p>
                            {{
                                L(
                                    'Lesson packages and worksheets',
                                    'Pakiety lekcji i materiały',
                                )
                            }}
                        </p>
                    </div>
                </div>
                <div class="d-card-body">
                    <ul v-if="orders.length" class="d-list">
                        <li v-for="o in orders" :key="o.id" class="d-list-item">
                            <span class="d-stat-icon"><PhReceipt /></span>
                            <div class="session-info">
                                <div class="d-cell-main">
                                    {{ o.order_number }}
                                </div>
                                <div class="d-cell-sub">
                                    {{
                                        itemsOf(o)
                                            .map((i) => plain(i.name))
                                            .join(', ') ||
                                        L('Order', 'Zamówienie')
                                    }}<template v-if="Number(o.discount) > 0">
                                        · {{ L('You saved', 'Oszczędzasz') }}
                                        {{ money(o.discount) }}
                                        ({{ o.coupon_code }})</template
                                    >
                                </div>
                            </div>
                            <div class="order-right">
                                <strong>{{ money(o.total) }}</strong>
                                <span
                                    class="d-badge"
                                    :class="statusClass(o.payment_status)"
                                    >{{ o.payment_status }}</span
                                >
                            </div>
                        </li>
                    </ul>
                    <div v-else class="d-empty">
                        <strong>{{
                            L('No purchases yet', 'Brak zakupów')
                        }}</strong>
                        {{
                            L(
                                'Packages and worksheets you buy will appear here.',
                                'Tutaj pojawią się kupione pakiety i materiały.',
                            )
                        }}
                    </div>
                </div>
            </section>

            <!-- Bank transfer payments -->
            <section class="d-card" style="animation-delay: 210ms">
                <div class="d-card-head">
                    <div>
                        <h3>{{ L('Bank transfer payments', 'Płatności przelewem') }}</h3>
                        <p>
                            {{
                                L(
                                    'Paid by bank? Upload your invoice or a screenshot of the transfer.',
                                    'Płacisz przelewem? Dodaj fakturę lub zrzut ekranu przelewu.',
                                )
                            }}
                        </p>
                    </div>
                    <button type="button" class="bank-btn" @click="$inertia.visit('/student/payments')">
                        <PhUploadSimple weight="bold" />
                        {{ showBank ? L('Close', 'Zamknij') : L('Upload invoice', 'Dodaj fakturę') }}
                    </button>
                </div>
                <div class="d-card-body">
                    <form v-if="showBank" class="bank-form" @submit.prevent="sendBank">
                        <div class="bank-row">
                            <label>
                                <span>{{ L('Amount you paid', 'Zapłacona kwota') }} *</span>
                                <input v-model="bankForm.amount" type="number" step="0.01" min="0.01" required placeholder="120" />
                                <small v-if="bankForm.errors.amount" class="bank-err">{{ bankForm.errors.amount }}</small>
                            </label>
                            <label>
                                <span>{{ L('Currency', 'Waluta') }}</span>
                                <select v-model="bankForm.currency"><option>GBP</option><option>EUR</option><option>PLN</option><option>USD</option></select>
                            </label>
                            <label>
                                <span>{{ L('Date you paid', 'Data przelewu') }} *</span>
                                <input v-model="bankForm.paid_on" type="date" :max="today()" required />
                                <small v-if="bankForm.errors.paid_on" class="bank-err">{{ bankForm.errors.paid_on }}</small>
                            </label>
                        </div>
                        <label>
                            <span>{{ L('Transfer reference (optional)', 'Tytuł przelewu (opcjonalnie)') }}</span>
                            <input v-model="bankForm.reference" maxlength="120" :placeholder="L('The reference you used', 'Tytuł, którego użyłeś')" />
                        </label>
                        <label>
                            <span>{{ L('Invoice or screenshot (PDF, JPG or PNG, up to 10 MB)', 'Faktura lub zrzut ekranu (PDF, JPG lub PNG, do 10 MB)') }} *</span>
                            <input ref="bankFile" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" required @change="onBankFile" />
                            <small v-if="bankForm.errors.invoice" class="bank-err">{{ bankForm.errors.invoice }}</small>
                        </label>
                        <label>
                            <span>{{ L('Message to the coach (optional)', 'Wiadomość do trenerki (opcjonalnie)') }}</span>
                            <textarea v-model="bankForm.note" rows="2" maxlength="1000"></textarea>
                        </label>
                        <button type="submit" class="bank-send" :disabled="bankForm.processing">
                            {{ bankForm.processing ? L('Sending…', 'Wysyłanie…') : L('Send invoice', 'Wyślij fakturę') }}
                        </button>
                    </form>

                    <ul v-if="bankPayments.length" class="d-list">
                        <li v-for="b in bankPayments" :key="b.id" class="d-list-item">
                            <span class="d-stat-icon"><PhBank /></span>
                            <div class="session-info">
                                <div class="d-cell-main">{{ money(b.amount, b.currency) }}</div>
                                <div class="d-cell-sub">
                                    {{ fmtDate(b.paid_on, { day: 'numeric', month: 'short', year: 'numeric' }) }}
                                    <template v-if="b.reference"> · {{ b.reference }}</template>
                                </div>
                            </div>
                            <div class="order-right">
                                <a v-if="b.has_invoice" :href="`/student/payments/${b.id}/invoice`" target="_blank" rel="noopener" class="bank-view"><PhEye /> {{ L('View', 'Zobacz') }}</a>
                                <span class="d-badge" :class="bankClass(b.status)">{{ bankLabel(b.status) }}</span>
                            </div>
                        </li>
                    </ul>
                    <div v-else-if="!showBank" class="d-empty">
                        <strong>{{ L('No bank payments yet', 'Brak płatności przelewem') }}</strong>
                        {{ L('Invoices you upload will be listed here with their status.', 'Dodane faktury pojawią się tutaj wraz ze statusem.') }}
                    </div>
                </div>
            </section>
        </div>

        <div class="sd-grid">
            <!-- Free resources -->
            <section class="d-card" style="animation-delay: 240ms">
                <div class="d-card-head">
                    <div>
                        <h3>{{ L('Free resources', 'Darmowe materiały') }}</h3>
                        <p>
                            {{
                                L(
                                    'Worksheets you can use right now',
                                    'Materiały do natychmiastowego użycia',
                                )
                            }}
                        </p>
                    </div>
                    <Link href="/student/packages" class="d-btn d-btn-ghost d-btn-sm">{{
                        L('View all', 'Wszystkie')
                    }}</Link>
                </div>
                <div class="d-card-body">
                    <div v-if="freeMaterials.length" class="resource-grid">
                        <Link
                            v-for="m in freeMaterials"
                            :key="m.id"
                            :href="`/material/${m.slug}`"
                            class="resource"
                        >
                            <span class="d-stat-icon"><PhFilePdf /></span>
                            <span class="resource-copy">
                                <strong>{{
                                    plain(
                                        locale === 'pl' && m.title_pl
                                            ? m.title_pl
                                            : m.title,
                                    )
                                }}</strong>
                                <small>{{ m.level }} · {{ m.category }}</small>
                            </span>
                        </Link>
                    </div>
                    <div v-else class="d-empty">
                        {{
                            L(
                                'New free worksheets are coming soon.',
                                'Wkrótce nowe darmowe materiały.',
                            )
                        }}
                    </div>
                </div>
            </section>

            <!-- Recommended packages -->
            <section class="d-card" style="animation-delay: 300ms">
                <div class="d-card-head">
                    <div>
                        <h3>
                            {{
                                L('Recommended for you', 'Polecane dla Ciebie')
                            }}
                        </h3>
                        <p>
                            {{
                                L(
                                    'Keep your progress going',
                                    'Kontynuuj postępy',
                                )
                            }}
                        </p>
                    </div>
                </div>
                <div class="d-card-body">
                    <ul class="d-list">
                        <li
                            v-for="p in packages"
                            :key="p.id"
                            class="d-list-item"
                        >
                            <span class="d-stat-icon"
                                ><component
                                    :is="
                                        categoryIcon(p.category) ||
                                        PhGraduationCap
                                    "
                            /></span>
                            <div class="session-info">
                                <div class="d-cell-main">
                                    {{
                                        plain(
                                            locale === 'pl' && p.name_pl
                                                ? p.name_pl
                                                : p.name,
                                        )
                                    }}
                                    <span
                                        v-if="p.featured"
                                        class="d-badge brand is-plain"
                                        >{{ L('Popular', 'Popularny') }}</span
                                    >
                                </div>
                                <div class="d-cell-sub">
                                    {{ p.level }} · £{{
                                        Number(p.price).toFixed(0)
                                    }}
                                    {{ p.unit }}
                                </div>
                            </div>
                            <Link
                                :href="`/package/${p.slug}`"
                                class="d-btn d-btn-ghost d-btn-sm"
                                >{{ L('Details', 'Szczegóły') }}</Link
                            >
                        </li>
                    </ul>
                </div>
            </section>
        </div>

        <p class="help-line">
            {{
                L(
                    'Need help with a booking or payment?',
                    'Potrzebujesz pomocy z rezerwacją lub płatnością?',
                )
            }}
            <a
                href="https://wa.me/447700900077"
                target="_blank"
                rel="noopener noreferrer"
                >{{
                    L(
                        'Message Mama Asia on WhatsApp',
                        'Napisz do Mamy Asi na WhatsApp',
                    )
                }}</a
            >
            ·
            <Link href="/settings/profile">{{
                L('Account settings', 'Ustawienia konta')
            }}</Link>
        </p>
    </div>
</template>

<style scoped>
.next-session {
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    gap: 24px;
    margin-bottom: 20px;
    padding: 24px 26px;
    border-radius: 20px;
    background: var(--ink);
    color: #fff;
    animation: dash-in 0.6s var(--ease-out) both;
}

.ns-glow {
    position: absolute;
    inset: 0;
    background:
        radial-gradient(
            420px 220px at 95% 0%,
            rgba(224, 6, 122, 0.55),
            transparent 65%
        ),
        radial-gradient(
            360px 200px at 0% 120%,
            rgba(255, 210, 31, 0.22),
            transparent 60%
        );
    pointer-events: none;
}

.ns-date {
    position: relative;
    width: 92px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 10px 0 12px;
    border-radius: 16px;
    background: #fff;
    color: var(--ink);
    box-shadow: 0 14px 30px -12px rgba(0, 0, 0, 0.5);
}

.ns-month {
    font-size: 11.5px;
    font-weight: 900;
    letter-spacing: 1.2px;
    text-transform: uppercase;
    color: var(--pink);
}

.ns-day {
    font-size: 36px;
    font-weight: 900;
    line-height: 1.05;
    letter-spacing: -1px;
}

.ns-weekday {
    font-size: 11.5px;
    font-weight: 700;
    color: var(--muted);
    text-transform: capitalize;
}

.ns-info {
    position: relative;
    flex: 1;
    min-width: 0;
}

.ns-countdown {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.1);
    font-size: 12px;
    font-weight: 800;
    color: var(--yellow);
}

.ns-info h2 {
    margin: 10px 0 4px;
    font-size: 22px;
    font-weight: 900;
    letter-spacing: -0.4px;
}

.ns-info p {
    margin: 0;
    font-size: 14px;
    color: rgba(255, 255, 255, 0.7);
}

.ns-actions {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
}

.ns-join {
    height: 44px;
    padding: 0 20px;
    background: #fff;
    color: var(--ink);
}

.ns-join:hover {
    background: var(--yellow);
}

.d-stat-value.member {
    font-size: 22px;
    letter-spacing: -0.4px;
}

.d-stat.is-dark .d-stat-foot {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.sd-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
    gap: 16px;
    margin-bottom: 16px;
}

.session-row.past {
    opacity: 0.6;
}

.mini-date {
    width: 46px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 6px 0;
    border-radius: 11px;
    border: 1px solid var(--line);
    background: var(--surface);
    line-height: 1.1;
}

.mini-date span {
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    color: var(--pink);
}

.mini-date strong {
    font-size: 17px;
    font-weight: 900;
}

.session-info {
    flex: 1;
    min-width: 0;
}

.session-info .d-cell-main {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
}

.session-info .d-cell-sub {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.order-right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 4px;
}

.order-right strong {
    font-size: 15px;
    font-weight: 900;
}

.resource-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
}

.resource {
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    border-radius: 14px;
    border: 1px solid var(--line);
    transition:
        border-color 0.2s,
        box-shadow 0.25s,
        transform 0.3s var(--ease-out);
}

.resource:hover {
    border-color: #dcd2d8;
    box-shadow: var(--shadow-sm);
    transform: translateY(-2px);
}

.resource-copy {
    min-width: 0;
    display: flex;
    flex-direction: column;
}

.resource-copy strong {
    font-size: 13.5px;
    font-weight: 800;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.resource-copy small {
    font-size: 12px;
    color: var(--muted);
    text-transform: capitalize;
}

.help-line {
    margin: 24px 0 0;
    text-align: center;
    font-size: 13.5px;
    color: var(--muted);
}

.help-line a {
    font-weight: 800;
    color: var(--pink);
}

/* cards must be allowed to shrink below their single-line (ellipsis) content */
.sd-grid > *,
.em-dash .d-card {
    min-width: 0;
}

@media (max-width: 1100px) {
    .sd-grid {
        grid-template-columns: minmax(0, 1fr);
    }
}

@media (max-width: 640px) {
    .next-session {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
    }

    .ns-actions {
        width: 100%;
    }

    .ns-join {
        flex: 1;
    }

    .resource-grid {
        grid-template-columns: minmax(0, 1fr);
    }
}

.sd-msg {
    display: block;
    width: 100%;
    text-align: left;
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    border-top: 1px solid var(--line);
    padding: 12px 4px;
    cursor: pointer;
}
.sd-msg:first-child {
    border-top: 0;
}
.sd-msg-top {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    align-items: baseline;
}
.sd-msg-top small {
    color: var(--muted);
    white-space: nowrap;
}
.sd-msg.unread .sd-msg-top strong::before {
    content: '';
    display: inline-block;
    width: 8px;
    height: 8px;
    margin-right: 8px;
    border-radius: 50%;
    background: var(--pink);
    vertical-align: 1px;
}
.sd-msg-body {
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
    margin-top: 4px;
    color: var(--muted);
    white-space: pre-line;
}
.sd-msg.open .sd-msg-body {
    display: block;
    color: var(--ink-2);
}

.bank-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 9px 14px;
    border: 0;
    border-radius: 999px;
    background: var(--pink, #e0067a);
    color: #fff;
    font: inherit;
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
}
.bank-form {
    display: grid;
    gap: 12px;
    margin-bottom: 16px;
    padding: 16px;
    border-radius: 16px;
    background: rgba(224, 6, 122, 0.05);
}
.bank-form label {
    display: grid;
    gap: 5px;
    font-size: 12.5px;
    font-weight: 700;
}
.bank-form input,
.bank-form select,
.bank-form textarea {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid rgba(0, 0, 0, 0.18);
    border-radius: 10px;
    background: #fff;
    font: inherit;
    font-weight: 500;
}
.bank-row {
    display: grid;
    grid-template-columns: 1.2fr 0.8fr 1fr;
    gap: 10px;
}
@media (max-width: 560px) {
    .bank-row {
        grid-template-columns: 1fr;
    }
}
.bank-err {
    color: #c0262d;
    font-weight: 700;
}
.bank-send {
    justify-self: start;
    padding: 11px 20px;
    border: 0;
    border-radius: 999px;
    background: #111;
    color: #fff;
    font: inherit;
    font-weight: 800;
    cursor: pointer;
}
.bank-send:disabled {
    opacity: 0.6;
}
.bank-view {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12.5px;
    font-weight: 800;
    color: inherit;
}

.offer-list {
    display: grid;
    gap: 10px;
    margin: 0 0 12px;
    padding: 0;
    list-style: none;
}
.offer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px 16px;
    padding: 14px 16px;
    border: 2px dashed rgba(224, 6, 122, 0.45);
    border-radius: 16px;
    background: rgba(224, 6, 122, 0.05);
}
.offer-text {
    display: grid;
    gap: 2px;
}
.offer-text strong {
    font-size: 15px;
}
.offer-text span {
    font-size: 12.5px;
    opacity: 0.7;
}
.offer-code {
    display: flex;
    align-items: center;
    gap: 8px;
}
.offer-code code {
    padding: 6px 12px;
    border-radius: 10px;
    background: #fff;
    font-weight: 900;
    letter-spacing: 1px;
}
.offer-code button {
    padding: 7px 14px;
    border: 0;
    border-radius: 999px;
    background: #111;
    color: #fff;
    font: inherit;
    font-size: 12.5px;
    font-weight: 800;
    cursor: pointer;
}
.offer-shop {
    font-size: 13px;
    font-weight: 800;
    color: inherit;
}
</style>
