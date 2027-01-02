<script setup lang="ts">
import { Head, router, useForm, usePage } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import {
    PhBank,
    PhCheckCircle,
    PhClock,
    PhDownloadSimple,
    PhEye,
    PhFileArrowUp,
    PhMagnifyingGlass,
    PhPaypalLogo,
    PhPlus,
    PhTrash,
} from '@phosphor-icons/vue';
import AdmModal from '@/components/admin/AdmModal.vue';
import { fmtDate } from '@/lib/admin';

type Money = Record<string, number>;
const props = defineProps<{
    paypal: Array<Record<string, any>>;
    bank: Array<Record<string, any>>;
    stats: {
        paypalTotal: Money;
        paypalMonth: Money;
        bankTotal: Money;
        bankMonth: Money;
        bankPending: number;
    };
    students: Array<{ name: string; email: string }>;
    currencies: string[];
    packages: Array<{ id: number; name: string }>;
}>();

// Invoices waiting for an answer come first; /coach/payments?tab=bank opens them directly
const asked = new URLSearchParams(usePage().url.split('?')[1] ?? '').get('tab');
const tab = ref<'paypal' | 'bank'>(
    asked === 'bank' || (asked !== 'paypal' && props.stats.bankPending > 0)
        ? 'bank'
        : 'paypal',
);
const q = ref('');
const bankStatus = ref<'all' | 'pending' | 'confirmed' | 'rejected'>('all');

const money = (v: unknown, currency = 'GBP') =>
    new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(
        Number(v) || 0,
    );
const totals = (m: Money) => {
    const parts = Object.entries(m || {}).map(([c, v]) => money(v, c));
    return parts.length ? parts.join(' + ') : money(0);
};

const itemsOf = (o: Record<string, any>) => {
    const raw = Array.isArray(o.items) ? o.items : [];
    return raw
        .map((i: any) =>
            String(i?.name ?? i?.title ?? '')
                .replace(/<[^>]+>/g, '')
                .trim(),
        )
        .filter(Boolean)
        .join(', ');
};

const PAYPAL_STATUS: Record<string, { label: string; tone: string }> = {
    completed: { label: 'Received', tone: 'good' },
    pending: { label: 'Waiting to confirm', tone: 'yellow' },
    failed: { label: 'Not received', tone: '' },
    refunded: { label: 'Refunded', tone: '' },
};
const BANK_STATUS: Record<string, { label: string; tone: string }> = {
    pending: { label: 'Waiting to confirm', tone: 'yellow' },
    confirmed: { label: 'Received', tone: 'good' },
    rejected: { label: 'Not received', tone: '' },
};

const match = (...vals: unknown[]) => {
    const t = q.value.trim().toLowerCase();
    return (
        !t ||
        vals.some((v) =>
            String(v ?? '')
                .toLowerCase()
                .includes(t),
        )
    );
};
const paypalRows = computed(() =>
    props.paypal.filter(
        (o) =>
            (orderStatus.value === 'all' ||
                o.payment_status === orderStatus.value) &&
            match(
                o.customer_name,
                o.customer_email,
                o.order_number,
                o.transaction_id,
                itemsOf(o),
            ),
    ),
);
const bankRows = computed(() =>
    props.bank.filter(
        (b) =>
            (bankStatus.value === 'all' || b.status === bankStatus.value) &&
            match(
                b.student_name,
                b.student_email,
                b.reference,
                b.note,
                b.invoice_name,
            ),
    ),
);
const bankCount = (s: string) =>
    s === 'all'
        ? props.bank.length
        : props.bank.filter((b) => b.status === s).length;

/* ---------- Add a bank payment ---------- */
const today = () => new Date().toISOString().slice(0, 10);
const blank = () => ({
    student_name: '',
    student_email: '',
    package_id: '' as number | string,
    amount: '' as number | string,
    currency: 'GBP',
    paid_on: today(),
    reference: '',
    note: '',
    status: 'confirmed',
    invoice: null as File | null,
});
const form = useForm(blank());
const open = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);
const pickedStudent = ref('');

const add = () => {
    form.reset();
    form.clearErrors();
    Object.assign(form, blank());
    pickedStudent.value = '';
    if (fileInput.value) fileInput.value.value = '';
    open.value = true;
};
const chooseStudent = () => {
    const s = props.students.find((x) => x.email === pickedStudent.value);
    if (s) {
        form.student_name = s.name;
        form.student_email = s.email;
    }
};
const onFile = (e: Event) => {
    form.invoice = (e.target as HTMLInputElement).files?.[0] ?? null;
};
const save = () =>
    form.post('/coach/payments', {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => {
            open.value = false;
            tab.value = 'bank';
        },
    });

const setStatus = (b: Record<string, any>, status: string) =>
    router.put(
        `/coach/payments/${b.id}`,
        { status, package_id: b.package_id ?? null },
        { preserveScroll: true },
    );
const orderStatus = ref('all');
const setOrderStatus = (o: Record<string, any>, e: Event) => {
    const el = e.target as HTMLSelectElement;
    const status = el.value;
    const sure =
        status !== 'completed' ||
        o.transaction_id ||
        confirm(
            `Did you check that ${money(o.total, o.currency)} from ${o.customer_name} is in your PayPal account?\n\nThe student gets a receipt and access to what they bought.`,
        );
    if (!sure) {
        el.value = o.payment_status;
        return;
    }
    router.put(
        `/coach/payments/orders/${o.id}`,
        { status },
        { preserveScroll: true },
    );
};
// Choose or change which program a transfer pays for (enrolls the student once it is received)
const setProgram = (b: Record<string, any>, e: Event) =>
    router.put(
        `/coach/payments/${b.id}`,
        {
            status: b.status,
            package_id: (e.target as HTMLSelectElement).value || null,
        },
        { preserveScroll: true },
    );
const remove = (b: Record<string, any>) => {
    if (
        window.confirm(
            `Delete the payment from ${b.student_name}? The uploaded invoice is deleted too.`,
        )
    )
        router.delete(`/coach/payments/${b.id}`, { preserveScroll: true });
};
</script>

<template>
    <Head title="Payment History" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Students</span>
            <h1 class="a-title">Payment History</h1>
            <p class="a-sub">
                All the money that came in, in one place. Card and PayPal
                payments appear by themselves. For bank transfers, students
                upload their invoice from their dashboard, and you can add
                invoices too, for example ones sent on WhatsApp.
            </p>
        </div>
        <div class="a-head-actions">
            <button type="button" class="a-btn primary" @click="add">
                <PhPlus weight="bold" /> Add Bank Payment
            </button>
        </div>
    </div>

    <!-- Summary -->
    <div class="ph-stats">
        <div class="ph-stat">
            <span class="ph-stat-icon pp"
                ><PhPaypalLogo weight="duotone"
            /></span>
            <div>
                <small>Received by PayPal</small>
                <strong>{{ totals(stats.paypalTotal) }}</strong>
                <em>{{ totals(stats.paypalMonth) }} this month</em>
            </div>
        </div>
        <div class="ph-stat">
            <span class="ph-stat-icon bk"><PhBank weight="duotone" /></span>
            <div>
                <small>Received by bank transfer</small>
                <strong>{{ totals(stats.bankTotal) }}</strong>
                <em>{{ totals(stats.bankMonth) }} this month</em>
            </div>
        </div>
        <button
            type="button"
            class="ph-stat ph-stat-btn"
            :class="{ alert: stats.bankPending }"
            @click="
                tab = 'bank';
                bankStatus = 'pending';
            "
        >
            <span class="ph-stat-icon wt"><PhClock weight="duotone" /></span>
            <div>
                <small>Bank invoices waiting for you</small>
                <strong>{{ stats.bankPending }}</strong>
                <em>{{
                    stats.bankPending
                        ? 'Click to review them'
                        : 'Nothing to confirm'
                }}</em>
            </div>
        </button>
    </div>

    <!-- Tabs + search -->
    <div class="ph-bar">
        <div class="ph-tabs" role="tablist">
            <button
                type="button"
                role="tab"
                :aria-selected="tab === 'paypal'"
                :class="{ on: tab === 'paypal' }"
                @click="tab = 'paypal'"
            >
                <PhPaypalLogo weight="duotone" /> Payment via PayPal
                <span>{{ paypal.length }}</span>
            </button>
            <button
                type="button"
                role="tab"
                :aria-selected="tab === 'bank'"
                :class="{ on: tab === 'bank' }"
                @click="tab = 'bank'"
            >
                <PhBank weight="duotone" /> Payment via Bank
                <span>{{ bank.length }}</span>
            </button>
        </div>
        <label class="ph-search">
            <PhMagnifyingGlass />
            <input
                v-model="q"
                type="search"
                placeholder="Search by name, email or reference"
                aria-label="Search payments"
            />
        </label>
    </div>

    <!-- PayPal -->
    <section v-if="tab === 'paypal'" class="a-card flush">
        <div
            class="ph-filters"
            role="group"
            aria-label="Filter PayPal payments"
        >
            <button
                v-for="f in [
                    ['all', 'Everything'],
                    ['pending', 'Waiting to confirm'],
                    ['completed', 'Received'],
                    ['failed', 'Not received'],
                    ['refunded', 'Refunded'],
                ]"
                :key="f[0]"
                type="button"
                :class="{ on: orderStatus === f[0] }"
                @click="orderStatus = f[0]"
            >
                {{ f[1] }}
                <span>{{
                    f[0] === 'all'
                        ? paypal.length
                        : paypal.filter((o) => o.payment_status === f[0]).length
                }}</span>
            </button>
        </div>
        <p class="ph-tip">
            PayPal payments are confirmed by themselves. “Waiting to confirm”
            means the student opened PayPal but we did not hear back. Check your
            PayPal account before you mark it as received.
        </p>
        <div v-if="paypalRows.length" class="a-table-wrap">
            <table class="a-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Student</th>
                        <th>What they bought</th>
                        <th class="num">Amount</th>
                        <th>Status</th>
                        <th>PayPal reference</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="o in paypalRows" :key="o.id">
                        <td class="nowrap">{{ fmtDate(o.created_at) }}</td>
                        <td>
                            <div class="a-strong">{{ o.customer_name }}</div>
                            <div class="a-dim">{{ o.customer_email }}</div>
                        </td>
                        <td class="ph-items">{{ itemsOf(o) || '—' }}</td>
                        <td class="num a-strong">
                            {{ money(o.total, o.currency) }}
                        </td>
                        <td>
                            <select
                                class="a-input ph-status"
                                :class="o.payment_status"
                                :value="o.payment_status"
                                :aria-label="`Payment status for ${o.customer_name}`"
                                @change="setOrderStatus(o, $event)"
                            >
                                <option
                                    v-for="(s, key) in PAYPAL_STATUS"
                                    :key="key"
                                    :value="key"
                                >
                                    {{ s.label }}
                                </option>
                            </select>
                            <div class="a-dim ph-seen">
                                The student sees this
                            </div>
                        </td>
                        <td>
                            <div class="ph-ref">
                                {{ o.transaction_id || '—' }}
                            </div>
                            <div class="a-dim">Order {{ o.order_number }}</div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
        <div v-else class="ph-empty">
            <PhPaypalLogo weight="duotone" />
            <strong>{{
                q || orderStatus !== 'all'
                    ? 'Nothing matches your search'
                    : 'No PayPal payments yet'
            }}</strong>
            <span
                >Payments made through the website show up here
                automatically.</span
            >
        </div>
    </section>

    <!-- Bank -->
    <section v-else class="a-card flush">
        <div class="ph-filters" role="group" aria-label="Filter bank payments">
            <button
                v-for="f in [
                    ['all', 'Everything'],
                    ['pending', 'Waiting to confirm'],
                    ['confirmed', 'Received'],
                    ['rejected', 'Not received'],
                ]"
                :key="f[0]"
                type="button"
                :class="{ on: bankStatus === f[0] }"
                @click="bankStatus = f[0] as any"
            >
                {{ f[1] }} <span>{{ bankCount(f[0]) }}</span>
            </button>
        </div>
        <div v-if="bankRows.length" class="a-table-wrap">
            <table class="a-table">
                <thead>
                    <tr>
                        <th>Date paid</th>
                        <th>Student</th>
                        <th class="num">Amount</th>
                        <th>Program</th>
                        <th>Bank reference</th>
                        <th>Invoice</th>
                        <th>Status</th>
                        <th class="ph-actions-h">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="b in bankRows" :key="b.id">
                        <td class="nowrap">{{ fmtDate(b.paid_on) }}</td>
                        <td>
                            <div class="a-strong">{{ b.student_name }}</div>
                            <div class="a-dim">{{ b.student_email }}</div>
                            <div class="a-dim">
                                Added by
                                {{
                                    b.uploaded_by === 'coach'
                                        ? 'you'
                                        : 'the student'
                                }}
                            </div>
                        </td>
                        <td class="num a-strong">
                            {{ money(b.amount, b.currency) }}
                        </td>
                        <td>
                            <select
                                class="a-input ph-prog"
                                :value="b.package_id ?? ''"
                                :aria-label="`Program for ${b.student_name}`"
                                @change="setProgram(b, $event)"
                            >
                                <option value="">No program</option>
                                <option
                                    v-for="p in packages"
                                    :key="p.id"
                                    :value="p.id"
                                >
                                    {{ p.name }}
                                </option>
                            </select>
                        </td>
                        <td>
                            <div class="ph-ref">{{ b.reference || '—' }}</div>
                            <div
                                v-if="b.note"
                                class="a-dim ph-note"
                                :title="b.note"
                            >
                                {{ b.note }}
                            </div>
                        </td>
                        <td>
                            <div v-if="b.has_invoice" class="ph-inv">
                                <a
                                    :href="`/coach/payments/${b.id}/invoice`"
                                    target="_blank"
                                    rel="noopener"
                                    class="a-btn sm"
                                    ><PhEye /> View</a
                                >
                                <a
                                    :href="`/coach/payments/${b.id}/invoice?download=1`"
                                    class="a-btn sm icon"
                                    aria-label="Download invoice"
                                    title="Download"
                                    ><PhDownloadSimple
                                /></a>
                            </div>
                            <span v-else class="a-dim">No file</span>
                        </td>
                        <td>
                            <select
                                class="a-input ph-status"
                                :class="b.status"
                                :value="b.status"
                                :aria-label="`Invoice status for ${b.student_name}`"
                                @change="
                                    setStatus(
                                        b,
                                        ($event.target as HTMLSelectElement)
                                            .value,
                                    )
                                "
                            >
                                <option
                                    v-for="(s, key) in BANK_STATUS"
                                    :key="key"
                                    :value="key"
                                >
                                    {{ s.label }}
                                </option>
                            </select>
                            <div class="a-dim ph-seen">
                                The student sees this
                            </div>
                        </td>
                        <td>
                            <div class="ph-actions">
                                <button
                                    v-if="b.status === 'pending'"
                                    type="button"
                                    class="a-btn sm primary"
                                    @click="setStatus(b, 'confirmed')"
                                >
                                    <PhCheckCircle /> Mark Received
                                </button>
                                <button
                                    type="button"
                                    class="a-btn ghost sm icon danger"
                                    :aria-label="`Delete payment from ${b.student_name}`"
                                    @click="remove(b)"
                                >
                                    <PhTrash />
                                </button>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
        <div v-else class="ph-empty">
            <PhBank weight="duotone" />
            <strong>{{
                q || bankStatus !== 'all'
                    ? 'Nothing matches your search'
                    : 'No bank payments yet'
            }}</strong>
            <span
                >Invoices uploaded by students appear here. You can also add one
                yourself.</span
            >
            <button type="button" class="a-btn primary" @click="add">
                <PhPlus weight="bold" /> Add Bank Payment
            </button>
        </div>
    </section>

    <!-- Add a bank payment -->
    <AdmModal
        :open="open"
        title="Add a bank payment"
        wide
        @close="open = false"
    >
        <form id="pay-form" class="pm" @submit.prevent="save">
            <section class="pm-box">
                <header>
                    <span class="pm-step">1</span>
                    <div>
                        <h3>Who paid?</h3>
                        <p>Pick a student, or type the details.</p>
                    </div>
                </header>
                <div class="pm-field">
                    <label for="pm-pick"
                        >Choose a student <em>Optional</em></label
                    >
                    <select
                        id="pm-pick"
                        v-model="pickedStudent"
                        class="a-input"
                        @change="chooseStudent"
                    >
                        <option value="">Select from your students…</option>
                        <option
                            v-for="s in students"
                            :key="s.email"
                            :value="s.email"
                        >
                            {{ s.name }} · {{ s.email }}
                        </option>
                    </select>
                </div>
                <div class="pm-row">
                    <div class="pm-field">
                        <label for="pm-name">Name <em>Required</em></label>
                        <input
                            id="pm-name"
                            v-model="form.student_name"
                            class="a-input"
                            required
                            maxlength="120"
                        />
                        <span v-if="form.errors.student_name" class="a-error">{{
                            form.errors.student_name
                        }}</span>
                    </div>
                    <div class="pm-field">
                        <label for="pm-email">Email <em>Required</em></label>
                        <input
                            id="pm-email"
                            v-model="form.student_email"
                            type="email"
                            class="a-input"
                            required
                            maxlength="150"
                        />
                        <span
                            v-if="form.errors.student_email"
                            class="a-error"
                            >{{ form.errors.student_email }}</span
                        >
                    </div>
                </div>
            </section>

            <section class="pm-box">
                <header>
                    <span class="pm-step">2</span>
                    <div>
                        <h3>The payment</h3>
                        <p>Copy these from the invoice or bank statement.</p>
                    </div>
                </header>
                <div class="pm-row three">
                    <div class="pm-field">
                        <label for="pm-amount">Amount <em>Required</em></label>
                        <input
                            id="pm-amount"
                            v-model="form.amount"
                            type="number"
                            step="0.01"
                            min="0.01"
                            class="a-input"
                            required
                            placeholder="120"
                        />
                        <span v-if="form.errors.amount" class="a-error">{{
                            form.errors.amount
                        }}</span>
                    </div>
                    <div class="pm-field">
                        <label for="pm-cur">Currency</label>
                        <select
                            id="pm-cur"
                            v-model="form.currency"
                            class="a-input"
                        >
                            <option v-for="c in currencies" :key="c" :value="c">
                                {{ c }}
                            </option>
                        </select>
                    </div>
                    <div class="pm-field">
                        <label for="pm-date">Date paid <em>Required</em></label>
                        <input
                            id="pm-date"
                            v-model="form.paid_on"
                            type="date"
                            :max="today()"
                            class="a-input"
                            required
                        />
                        <span v-if="form.errors.paid_on" class="a-error">{{
                            form.errors.paid_on
                        }}</span>
                    </div>
                </div>
                <div class="pm-field">
                    <label for="pm-prog">Program <em>Optional</em></label>
                    <select
                        id="pm-prog"
                        v-model="form.package_id"
                        class="a-input"
                    >
                        <option value="">Not for a program</option>
                        <option v-for="p in packages" :key="p.id" :value="p.id">
                            {{ p.name }}
                        </option>
                    </select>
                    <small class="a-dim"
                        >When the payment is marked received, the student is
                        enrolled in this program.</small
                    >
                </div>
                <div class="pm-field">
                    <label for="pm-ref">Bank reference <em>Optional</em></label>
                    <input
                        id="pm-ref"
                        v-model="form.reference"
                        class="a-input"
                        maxlength="120"
                        placeholder="The reference shown on the transfer"
                    />
                </div>
                <div class="pm-field">
                    <label for="pm-note">Note <em>Optional</em></label>
                    <textarea
                        id="pm-note"
                        v-model="form.note"
                        class="a-input"
                        rows="2"
                        maxlength="1000"
                        placeholder="e.g. Sent on WhatsApp on Monday"
                    ></textarea>
                </div>
            </section>

            <section class="pm-box pm-wide">
                <header>
                    <span class="pm-step">3</span>
                    <div>
                        <h3>The invoice</h3>
                        <p>
                            A PDF or a photo / screenshot (JPG, PNG), up to 10
                            MB.
                        </p>
                    </div>
                </header>
                <label class="pm-drop" :class="{ filled: form.invoice }">
                    <input
                        ref="fileInput"
                        type="file"
                        accept="application/pdf,image/jpeg,image/png,image/webp"
                        @change="onFile"
                    />
                    <PhFileArrowUp weight="duotone" />
                    <strong>{{
                        form.invoice
                            ? form.invoice.name
                            : 'Choose the invoice file'
                    }}</strong>
                    <span>{{
                        form.invoice
                            ? 'Click to choose a different file'
                            : 'Click here to pick a file from your computer'
                    }}</span>
                </label>
                <span v-if="form.errors.invoice" class="a-error">{{
                    form.errors.invoice
                }}</span>
                <div class="pm-field">
                    <label for="pm-status">Has the money arrived?</label>
                    <select
                        id="pm-status"
                        v-model="form.status"
                        class="a-input"
                    >
                        <option value="confirmed">Yes, I received it</option>
                        <option value="pending">
                            Not sure yet, keep it as waiting
                        </option>
                    </select>
                </div>
            </section>
        </form>
        <template #foot>
            <button type="button" class="a-btn" @click="open = false">
                Cancel
            </button>
            <button
                type="submit"
                form="pay-form"
                class="a-btn primary"
                :disabled="form.processing"
            >
                {{ form.processing ? 'Saving…' : 'Save Payment' }}
            </button>
        </template>
    </AdmModal>
</template>

<style scoped>
.ph-stats {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
    margin-bottom: 16px;
}
@media (max-width: 900px) {
    .ph-stats {
        grid-template-columns: 1fr;
    }
}
.ph-stat {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 16px 18px;
    border: 1px solid var(--a-line);
    border-radius: 18px;
    background: var(--a-surface);
    text-align: left;
    font: inherit;
    color: var(--a-ink);
}
.ph-stat-btn {
    cursor: pointer;
}
.ph-stat-btn.alert {
    border-color: var(--a-yellow);
    background: var(--a-yellow-soft);
}
.ph-stat-icon {
    flex: none;
    display: grid;
    place-items: center;
    width: 46px;
    height: 46px;
    border-radius: 14px;
}
.ph-stat-icon svg {
    width: 26px;
    height: 26px;
}
.ph-stat-icon.pp {
    background: #e6f0ff;
    color: #1d4fa8;
}
.ph-stat-icon.bk {
    background: var(--a-good-soft);
    color: var(--a-good);
}
.ph-stat-icon.wt {
    background: var(--a-yellow-soft);
    color: #a06b00;
}
.ph-stat div {
    display: flex;
    flex-direction: column;
}
.ph-stat small {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--a-muted);
}
.ph-stat strong {
    font-size: 22px;
    font-weight: 900;
    letter-spacing: -0.5px;
}
.ph-stat em {
    font-style: normal;
    font-size: 12px;
    color: var(--a-muted);
}
.ph-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
}
.ph-tabs {
    display: inline-flex;
    gap: 4px;
    padding: 4px;
    border: 1px solid var(--a-line);
    border-radius: 14px;
    background: var(--a-surface-2);
}
.ph-tabs button {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    font: inherit;
    font-size: 14px;
    font-weight: 800;
    color: var(--a-muted);
    cursor: pointer;
}
.ph-tabs button svg {
    width: 20px;
    height: 20px;
}
.ph-tabs button span,
.ph-filters button span {
    padding: 1px 8px;
    border-radius: 999px;
    background: var(--a-line);
    font-size: 11.5px;
}
.ph-tabs button.on {
    background: var(--a-surface);
    color: var(--a-pink-ink);
    box-shadow: var(--a-shadow);
}
.ph-search {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 280px;
    padding: 0 12px;
    border: 1px solid var(--a-line-strong);
    border-radius: 12px;
    background: var(--a-surface);
}
.ph-search input {
    flex: 1;
    min-width: 0;
    padding: 10px 0;
    border: 0;
    outline: 0;
    background: none;
    font: inherit;
    color: var(--a-ink);
}
.ph-filters {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: 12px 16px;
    border-bottom: 1px solid var(--a-line);
}
.ph-filters button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 12px;
    border: 1px solid var(--a-line-strong);
    border-radius: 999px;
    background: var(--a-surface-2);
    font: inherit;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--a-ink-2);
    cursor: pointer;
}
.ph-filters button.on {
    border-color: var(--a-pink);
    background: var(--a-pink-soft);
    color: var(--a-pink-ink);
}
.nowrap {
    white-space: nowrap;
}
.num {
    text-align: right;
    white-space: nowrap;
}
.ph-items {
    max-width: 260px;
}
.ph-ref {
    font-family: ui-monospace, Menlo, monospace;
    font-size: 12.5px;
    word-break: break-all;
}
.ph-note {
    max-width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.ph-inv,
.ph-actions {
    display: flex;
    gap: 6px;
    align-items: center;
    flex-wrap: wrap;
}
.ph-actions-h {
    min-width: 200px;
}
.ph-empty {
    display: grid;
    justify-items: center;
    gap: 6px;
    padding: 48px 20px;
    text-align: center;
    color: var(--a-muted);
}
.ph-empty svg {
    width: 44px;
    height: 44px;
    color: var(--a-pink);
}
.ph-empty strong {
    color: var(--a-ink);
    font-size: 16px;
}
.ph-empty .a-btn {
    margin-top: 8px;
}

/* Add form */
.pm {
    display: grid;
    grid-template-columns: 1fr;
    gap: 14px;
}
.pm-box {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 14px 16px;
    border: 1px solid var(--a-line);
    border-radius: 16px;
}
.pm-box header {
    display: flex;
    gap: 10px;
    align-items: flex-start;
}
.pm-box header h3 {
    margin: 0;
    font-size: 14.5px;
    font-weight: 800;
}
.pm-box header p {
    margin: 1px 0 0;
    font-size: 12.5px;
    color: var(--a-muted);
}
.pm-step {
    flex: none;
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--a-pink), #ff5fa8);
    color: #fff;
    font-weight: 900;
    font-size: 12.5px;
}
.pm-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
}
.pm-row.three {
    grid-template-columns: 1.2fr 0.8fr 1fr;
}
@media (max-width: 640px) {
    .pm-row,
    .pm-row.three {
        grid-template-columns: 1fr;
    }
}
.pm-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}
.pm-field > label {
    display: flex;
    align-items: baseline;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--a-ink-2);
}
.pm-field > label em {
    margin-left: auto;
    font-style: normal;
    font-size: 11px;
    color: var(--a-muted);
}
.pm .a-input[rows] {
    min-height: 0;
}
.pm-drop {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 4px;
    padding: 22px 16px;
    border: 2px dashed var(--a-line-strong);
    border-radius: 16px;
    background: var(--a-surface-2);
    text-align: center;
    cursor: pointer;
}
.pm-drop:hover,
.pm-drop.filled {
    border-color: var(--a-pink);
    background: var(--a-pink-soft);
}
.pm-drop input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
}
.pm-drop svg {
    width: 34px;
    height: 34px;
    color: var(--a-pink);
}
.pm-drop span {
    font-size: 12.5px;
    color: var(--a-muted);
}
.ph-status {
    min-width: 164px;
    padding: 7px 10px;
    font-size: 13px;
    font-weight: 800;
}
.ph-status.pending {
    background-color: var(--a-yellow-soft);
    color: var(--a-yellow-ink);
}
.ph-status.confirmed,
.ph-status.completed {
    background-color: var(--a-good-soft);
    color: var(--a-good);
}
.ph-status.rejected,
.ph-status.failed {
    background-color: var(--a-bad-soft);
    color: var(--a-bad);
}
.ph-tip {
    margin: 0;
    padding: 12px 18px;
    border-top: 1px solid var(--a-line);
    font-size: 13px;
    color: var(--a-muted);
}
.ph-seen {
    margin-top: 3px;
    font-size: 12px;
}
.ph-prog {
    min-width: 150px;
    max-width: 200px;
    padding: 7px 10px;
    font-size: 13px;
}
</style>
