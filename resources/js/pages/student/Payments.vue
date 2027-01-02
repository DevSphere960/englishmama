<script setup lang="ts">
import { Head, useForm, usePage } from '@inertiajs/vue3';
import {
    PhBank,
    PhDownloadSimple,
    PhEye,
    PhPaypalLogo,
    PhUploadSimple,
} from '@phosphor-icons/vue';
import { computed, ref } from 'vue';
import { useTranslations } from '@/composables/useTranslations';
import { fmtDate } from '@/lib/admin';

const props = defineProps<{
    orders: Array<Record<string, any>>;
    bank: Array<Record<string, any>>;
    totals: {
        online: Record<string, number>;
        bank: Record<string, number>;
        waiting: number;
    };
    packages: Array<{ id: number; name: string }>;
    currencies: string[];
}>();

const { locale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);
const money = (v: unknown, c = 'GBP') =>
    new Intl.NumberFormat('en-GB', { style: 'currency', currency: c }).format(
        Number(v || 0),
    );
const sum = (m: Record<string, number>) =>
    Object.entries(m ?? {})
        .map(([c, v]) => money(v, c))
        .join(' + ') || money(0);

const tab = ref<'online' | 'bank'>('online');
const ORDER = computed<Record<string, { label: string; tone: string }>>(() => ({
    completed: { label: L('Received', 'Otrzymane'), tone: 'ok' },
    pending: {
        label: L('Waiting to confirm', 'Czeka na potwierdzenie'),
        tone: 'warn',
    },
    failed: { label: L('Not received', 'Nie otrzymano'), tone: 'bad' },
    refunded: { label: L('Refunded', 'Zwrócone'), tone: '' },
}));
const BANK = computed<Record<string, { label: string; tone: string }>>(() => ({
    pending: {
        label: L('Waiting to confirm', 'Czeka na potwierdzenie'),
        tone: 'warn',
    },
    confirmed: { label: L('Received', 'Otrzymane'), tone: 'ok' },
    rejected: { label: L('Not received', 'Nie otrzymano'), tone: 'bad' },
}));
const items = (o: Record<string, any>) =>
    Array.isArray(o.items)
        ? o.items
              .map((i: any) => i.name ?? i.title)
              .filter(Boolean)
              .join(', ')
        : '';

const today = () => new Date().toISOString().slice(0, 10);
const preset =
    new URLSearchParams(usePage().url.split('?')[1] ?? '').get('program') ?? '';
const form = useForm({
    package_id: (preset && Number(preset)) || ('' as number | string),
    amount: '' as number | string,
    currency: 'GBP',
    paid_on: today(),
    reference: '',
    note: '',
    invoice: null as File | null,
});
const pick = (e: Event) =>
    (form.invoice = (e.target as HTMLInputElement).files?.[0] ?? null);
const send = () =>
    form.post('/student/payments', {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => {
            form.reset();
            form.paid_on = today();
            tab.value = 'bank';
        },
    });
</script>

<template>
    <Head :title="L('Payments & Invoices', 'Płatności i faktury')" />
    <div class="sp-page">
        <header class="sp-hero">
            <div>
                <h1>{{ L('Payments & Invoices', 'Płatności i faktury') }}</h1>
                <p>
                    {{
                        L(
                            'Everything you paid, in one place. Paid by bank transfer? Send your invoice here and your coach will confirm it.',
                            'Wszystko, co opłaciłeś, w jednym miejscu. Płacisz przelewem? Wyślij tu fakturę, a trener ją potwierdzi.',
                        )
                    }}
                </p>
            </div>
        </header>

        <div class="pay-stats">
            <div class="sp-card">
                <small
                    ><PhPaypalLogo weight="duotone" />
                    {{ L('Paid online', 'Zapłacone online') }}</small
                ><strong>{{ sum(totals.online) }}</strong>
            </div>
            <div class="sp-card">
                <small
                    ><PhBank weight="duotone" />
                    {{ L('Paid by bank', 'Zapłacone przelewem') }}</small
                ><strong>{{ sum(totals.bank) }}</strong>
            </div>
            <div class="sp-card" :class="{ hl: totals.waiting }">
                <small>{{
                    L('Waiting for the coach', 'Czeka na trenera')
                }}</small
                ><strong>{{ totals.waiting }}</strong>
            </div>
        </div>

        <div class="pay-cols">
            <section class="sp-card">
                <div class="pay-tabs" role="tablist">
                    <button
                        type="button"
                        role="tab"
                        :aria-selected="tab === 'online'"
                        :class="{ on: tab === 'online' }"
                        @click="tab = 'online'"
                    >
                        <PhPaypalLogo weight="duotone" />
                        {{ L('Paid Online', 'Online') }}
                        <span>{{ orders.length }}</span>
                    </button>
                    <button
                        type="button"
                        role="tab"
                        :aria-selected="tab === 'bank'"
                        :class="{ on: tab === 'bank' }"
                        @click="tab = 'bank'"
                    >
                        <PhBank weight="duotone" />
                        {{ L('Bank Transfers', 'Przelewy') }}
                        <span>{{ bank.length }}</span>
                    </button>
                </div>

                <template v-if="tab === 'online'">
                    <ul v-if="orders.length" class="pay-list">
                        <li v-for="o in orders" :key="o.id">
                            <div>
                                <strong>{{
                                    items(o) || o.order_number
                                }}</strong>
                                <small
                                    >{{ fmtDate(o.created_at) }} ·
                                    {{ o.order_number
                                    }}<template v-if="o.coupon_code">
                                        · {{ o.coupon_code }}</template
                                    ></small
                                >
                            </div>
                            <div class="pay-r">
                                <b>{{ money(o.total, o.currency) }}</b
                                ><span
                                    class="sp-pill"
                                    :class="ORDER[o.payment_status]?.tone"
                                    >{{
                                        ORDER[o.payment_status]?.label ??
                                        o.payment_status
                                    }}</span
                                >
                            </div>
                        </li>
                    </ul>
                    <p v-else class="sp-empty">
                        <strong>{{
                            L('No online payments yet', 'Brak płatności online')
                        }}</strong
                        >{{
                            L(
                                'Payments made with PayPal or card will appear here.',
                                'Płatności PayPal i kartą pojawią się tutaj.',
                            )
                        }}
                    </p>
                </template>

                <template v-else>
                    <ul v-if="bank.length" class="pay-list">
                        <li v-for="b in bank" :key="b.id">
                            <div>
                                <strong>{{
                                    b.package?.name ??
                                    L('Bank transfer', 'Przelew')
                                }}</strong>
                                <small
                                    >{{ fmtDate(b.paid_on)
                                    }}<template v-if="b.reference">
                                        · {{ b.reference }}</template
                                    ></small
                                >
                                <small v-if="b.status === 'rejected'">{{
                                    L(
                                        'Please check the transfer and send the invoice again.',
                                        'Sprawdź przelew i wyślij fakturę ponownie.',
                                    )
                                }}</small>
                                <span v-if="b.has_invoice" class="pay-inv">
                                    <a
                                        :href="`/student/payments/${b.id}/invoice`"
                                        target="_blank"
                                        rel="noopener"
                                        ><PhEye />
                                        {{
                                            L('View invoice', 'Zobacz fakturę')
                                        }}</a
                                    >
                                    <a
                                        :href="`/student/payments/${b.id}/invoice?download=1`"
                                        ><PhDownloadSimple />
                                        {{ L('Download', 'Pobierz') }}</a
                                    >
                                </span>
                            </div>
                            <div class="pay-r">
                                <b>{{ money(b.amount, b.currency) }}</b
                                ><span
                                    class="sp-pill"
                                    :class="BANK[b.status]?.tone"
                                    >{{ BANK[b.status]?.label }}</span
                                >
                            </div>
                        </li>
                    </ul>
                    <p v-else class="sp-empty">
                        <strong>{{
                            L('No bank transfers yet', 'Brak przelewów')
                        }}</strong
                        >{{
                            L(
                                'Use the form to send your first invoice.',
                                'Użyj formularza, aby wysłać pierwszą fakturę.',
                            )
                        }}
                    </p>
                </template>
            </section>

            <section class="sp-card pay-form">
                <h2>{{ L('Send An Invoice', 'Wyślij fakturę') }}</h2>
                <p class="sp-sub">
                    {{
                        L(
                            'Paid by bank transfer? Upload the invoice or a screenshot.',
                            'Zapłaciłeś przelewem? Wgraj fakturę lub zrzut ekranu.',
                        )
                    }}
                </p>
                <form @submit.prevent="send">
                    <label
                        >{{ L('What did you pay for?', 'Za co zapłaciłeś?') }}
                        <select v-model="form.package_id" class="a-input">
                            <option value="">
                                {{
                                    L(
                                        'Not sure / something else',
                                        'Nie wiem / coś innego',
                                    )
                                }}
                            </option>
                            <option
                                v-for="p in packages"
                                :key="p.id"
                                :value="p.id"
                            >
                                {{ p.name }}
                            </option>
                        </select>
                    </label>
                    <div class="pf-row">
                        <label
                            >{{ L('Amount', 'Kwota')
                            }}<input
                                v-model="form.amount"
                                type="number"
                                step="0.01"
                                min="0.01"
                                class="a-input"
                                required
                        /></label>
                        <label
                            >{{ L('Currency', 'Waluta')
                            }}<select v-model="form.currency" class="a-input">
                                <option
                                    v-for="c in currencies"
                                    :key="c"
                                    :value="c"
                                >
                                    {{ c }}
                                </option>
                            </select></label
                        >
                    </div>
                    <label
                        >{{ L('Date you paid', 'Data płatności')
                        }}<input
                            v-model="form.paid_on"
                            type="date"
                            :max="today()"
                            class="a-input"
                            required
                    /></label>
                    <label
                        ><span
                            >{{ L('Reference', 'Tytuł przelewu') }}
                            <em>{{ L('Optional', 'Opcjonalnie') }}</em></span
                        ><input
                            v-model="form.reference"
                            class="a-input"
                            maxlength="120"
                    /></label>
                    <label class="pf-file" :class="{ filled: form.invoice }">
                        <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png,.webp"
                            required
                            @change="pick"
                        />
                        <PhUploadSimple weight="duotone" />
                        <strong>{{
                            form.invoice
                                ? form.invoice.name
                                : L('Choose your invoice', 'Wybierz fakturę')
                        }}</strong>
                        <span>PDF, JPG, PNG · max 10 MB</span>
                    </label>
                    <span v-if="form.errors.invoice" class="a-error">{{
                        form.errors.invoice
                    }}</span>
                    <span v-if="form.errors.amount" class="a-error">{{
                        form.errors.amount
                    }}</span>
                    <button
                        type="submit"
                        class="sp-btn"
                        :disabled="form.processing"
                    >
                        {{
                            form.processing
                                ? L('Sending…', 'Wysyłanie…')
                                : L('Send To My Coach', 'Wyślij do trenera')
                        }}
                    </button>
                </form>
            </section>
        </div>
    </div>
</template>

<style scoped>
.pay-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: 14px;
}
.pay-stats .sp-card {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 16px 18px;
}
.pay-stats small {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #6b6573;
    font-weight: 800;
    font-size: 13px;
}
.pay-stats strong {
    font-size: 24px;
    font-weight: 900;
    letter-spacing: -0.02em;
}
.pay-stats .hl {
    background: #fff8dc;
    border-color: #f3d780;
}
.pay-cols {
    display: grid;
    grid-template-columns: minmax(0, 1.5fr) minmax(300px, 1fr);
    gap: 18px;
    align-items: start;
}
.pay-tabs {
    display: flex;
    gap: 6px;
    margin-bottom: 8px;
    padding: 4px;
    background: #f7f3f9;
    border-radius: 14px;
}
.pay-tabs button {
    flex: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 10px;
    border: 0;
    border-radius: 11px;
    background: none;
    font: inherit;
    font-weight: 800;
    font-size: 14px;
    color: #6b6573;
    cursor: pointer;
}
.pay-tabs button.on {
    background: #fff;
    color: #17151b;
    box-shadow: 0 1px 4px rgba(23, 21, 27, 0.1);
}
.pay-tabs span {
    font-size: 12px;
    background: #ece7f0;
    padding: 1px 8px;
    border-radius: 999px;
}
.pay-list {
    list-style: none;
    margin: 0;
    padding: 0;
}
.pay-list li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 14px;
    padding: 14px 4px;
    border-top: 1px solid #f1edf4;
}
.pay-list li:first-child {
    border-top: 0;
}
.pay-list strong {
    display: block;
    font-size: 15px;
}
.pay-list small {
    color: #6b6573;
    display: block;
}
.pay-r {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 4px;
    flex: none;
}
.pay-r b {
    font-size: 16px;
}
.pay-inv {
    display: inline-flex;
    gap: 14px;
    margin-top: 4px;
    font-size: 13px;
    font-weight: 800;
}
.pay-inv a {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: #b0045f;
    text-decoration: none;
}
.pay-form form {
    display: flex;
    flex-direction: column;
    gap: 12px;
}
.pay-form label {
    display: flex;
    flex-direction: column;
    gap: 5px;
    font-size: 13px;
    font-weight: 800;
    color: #3d3745;
}
.pay-form label em {
    font-style: normal;
    color: #9a93a3;
    font-weight: 600;
}
.pf-row {
    display: grid;
    grid-template-columns: 1fr 110px;
    gap: 10px;
}
.pf-file {
    align-items: center;
    text-align: center;
    gap: 4px;
    padding: 18px 12px;
    border: 2px dashed #dcd5e2;
    border-radius: 14px;
    cursor: pointer;
    background: #faf8fc;
}
.pf-file.filled {
    border-color: #e0067a;
    background: #fff7fb;
}
.pf-file input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
}
.pf-file svg {
    width: 28px;
    height: 28px;
    color: #e0067a;
}
.pf-file span {
    font-weight: 600;
    color: #6b6573;
    font-size: 12px;
}
@media (max-width: 1000px) {
    .pay-cols {
        grid-template-columns: 1fr;
    }
}
</style>
