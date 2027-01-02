<script setup lang="ts">
import { Head, router, useForm } from '@inertiajs/vue3';
import { ref } from 'vue';
import { PhCopy, PhPencilSimple, PhTrash } from '@phosphor-icons/vue';
import AdmModal from '@/components/admin/AdmModal.vue';
import { fmtDate, money } from '@/lib/admin';

defineProps<{ coupons: Array<Record<string, any>> }>();

const blank = () => ({
    id: null as number | null,
    code: '',
    description: '',
    type: 'percent',
    value: 10 as number | string,
    min_total: '' as number | string,
    max_uses: '' as number | string,
    once_per_customer: false,
    is_public: false,
    offer_text: '',
    starts_at: '',
    expires_at: '',
    is_active: true,
});

const form = useForm(blank());
const open = ref(false);

const edit = (c?: Record<string, any>) => {
    form.clearErrors();
    form.defaults(blank());
    form.reset();
    if (c) {
        Object.assign(form, {
            id: c.id,
            code: c.code,
            description: c.description ?? '',
            type: c.type,
            value: Number(c.value),
            min_total: c.min_total ?? '',
            max_uses: c.max_uses ?? '',
            once_per_customer: !!c.once_per_customer,
            is_public: !!c.is_public,
            offer_text: c.offer_text ?? '',
            starts_at: c.starts_at ?? '',
            expires_at: c.expires_at ?? '',
            is_active: !!c.is_active,
        });
    }
    open.value = true;
};

const randomCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    form.code = `MAMA${Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')}`;
};

const save = () =>
    form
        .transform((d) => ({
            ...d,
            min_total: d.min_total === '' ? null : d.min_total,
            max_uses: d.max_uses === '' ? null : d.max_uses,
            offer_text: d.is_public ? d.offer_text || null : null,
            starts_at: d.starts_at || null,
            expires_at: d.expires_at || null,
        }))
        .post('/coach/coupons', {
            preserveScroll: true,
            onSuccess: () => (open.value = false),
        });

const toggle = (c: Record<string, any>) =>
    router.post(
        '/coach/coupons',
        { ...c, is_active: !c.is_active },
        { preserveScroll: true },
    );
const remove = (c: Record<string, any>) => {
    if (
        window.confirm(
            `Delete the code ${c.code}? Past orders keep their discount.`,
        )
    )
        router.delete(`/coach/coupons/${c.id}`, { preserveScroll: true });
};

const copied = ref<string | null>(null);
const copy = async (code: string) => {
    try {
        await navigator.clipboard.writeText(code);
        copied.value = code;
        setTimeout(() => (copied.value = null), 1500);
    } catch {
        /* clipboard unavailable */
    }
};

const statusOf = (c: Record<string, any>) => {
    if (!c.is_active) return { label: 'Turned off', tone: '' };
    if (c.problem)
        return {
            label: c.problem.replace('This code ', '').replace(/\.$/, ''),
            tone: 'warn',
        };
    return { label: 'Live', tone: 'good' };
};
</script>

<template>
    <Head title="Coupons" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Sales</span>
            <h1 class="a-title">Coupons</h1>
            <p class="a-sub">
                Discount codes students type into the basket at checkout. Use
                them for promotions, referrals or returning students.
            </p>
        </div>
        <div class="a-head-actions">
            <button type="button" class="a-btn primary" @click="edit()">
                + New Coupon
            </button>
        </div>
    </div>

    <section class="a-card flush">
        <div class="a-table-wrap">
            <table class="a-table">
                <thead>
                    <tr>
                        <th>Code</th>
                        <th>Discount</th>
                        <th>Rules</th>
                        <th class="num">Used</th>
                        <th class="num">Revenue with code</th>
                        <th>Status</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-if="!coupons.length">
                        <td colspan="7">
                            <div class="a-empty">
                                <strong>No coupons yet</strong>Create one, e.g.
                                WELCOME10 for 10% off a first package.
                            </div>
                        </td>
                    </tr>
                    <tr v-for="c in coupons" :key="c.id">
                        <td>
                            <button
                                type="button"
                                class="a-pill pink a-mono"
                                style="cursor: pointer; font-size: 13px"
                                :aria-label="`Copy ${c.code}`"
                                @click="copy(c.code)"
                            >
                                {{ c.code }} <PhCopy />
                            </button>
                            <span v-if="copied === c.code" class="a-dim">
                                copied</span
                            >
                            <div v-if="c.description" class="a-dim">
                                {{ c.description }}
                            </div>
                        </td>
                        <td class="a-strong">{{ c.label }}</td>
                        <td class="a-dim">
                            <div v-if="c.min_total">
                                Min. basket {{ money(c.min_total) }}
                            </div>
                            <div v-if="c.starts_at || c.expires_at">
                                {{ c.starts_at ? fmtDate(c.starts_at) : 'Now' }}
                                →
                                {{
                                    c.expires_at
                                        ? fmtDate(c.expires_at)
                                        : 'no end'
                                }}
                            </div>
                            <div v-if="c.once_per_customer">
                                One use per student
                            </div>
                            <div
                                v-if="c.is_public"
                                class="a-strong"
                                style="color: var(--a-pink-ink)"
                            >
                                Shown to students
                            </div>
                            <div
                                v-if="
                                    !c.min_total &&
                                    !c.starts_at &&
                                    !c.expires_at &&
                                    !c.once_per_customer &&
                                    !c.is_public
                                "
                            >
                                No limits
                            </div>
                        </td>
                        <td class="num">
                            {{ c.used_count
                            }}<span class="a-dim">{{
                                c.max_uses ? ` / ${c.max_uses}` : ''
                            }}</span>
                        </td>
                        <td class="num">
                            {{ money(c.revenue) }}
                            <div class="a-dim">
                                −{{ money(c.discount_given) }} given
                            </div>
                        </td>
                        <td>
                            <span class="a-pill" :class="statusOf(c).tone">{{
                                statusOf(c).label
                            }}</span>
                        </td>
                        <td class="num" style="white-space: nowrap">
                            <button
                                type="button"
                                class="a-btn sm"
                                @click="toggle(c)"
                            >
                                {{ c.is_active ? 'Turn Off' : 'Turn On' }}
                            </button>
                            <button
                                type="button"
                                class="a-btn ghost sm icon"
                                :aria-label="`Edit ${c.code}`"
                                @click="edit(c)"
                            >
                                <PhPencilSimple />
                            </button>
                            <button
                                type="button"
                                class="a-btn ghost sm icon danger"
                                :aria-label="`Delete ${c.code}`"
                                @click="remove(c)"
                            >
                                <PhTrash />
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </section>

    <AdmModal
        :open="open"
        :title="form.id ? `Edit ${form.code}` : 'New coupon'"
        wide
        @close="open = false"
    >
        <form id="coupon-form" class="a-form" @submit.prevent="save">
            <div class="a-field">
                <label class="a-label" for="cp-code">Code *</label>
                <div style="display: flex; gap: 8px">
                    <input
                        id="cp-code"
                        v-model="form.code"
                        class="a-input a-mono"
                        style="text-transform: uppercase"
                        placeholder="WELCOME10"
                        required
                        maxlength="30"
                    />
                    <button type="button" class="a-btn" @click="randomCode">
                        Generate
                    </button>
                </div>
                <span v-if="form.errors.code" class="a-error">{{
                    form.errors.code
                }}</span>
            </div>
            <div class="a-field">
                <label class="a-label" for="cp-desc"
                    >Description (only you see this)</label
                >
                <input
                    id="cp-desc"
                    v-model="form.description"
                    class="a-input"
                    placeholder="Instagram promo, November"
                />
            </div>
            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="cp-type">Type</label>
                    <select id="cp-type" v-model="form.type" class="a-input">
                        <option value="percent">Percentage off</option>
                        <option value="fixed">Fixed amount off (£)</option>
                    </select>
                </div>
                <div class="a-field">
                    <label class="a-label" for="cp-value">{{
                        form.type === 'percent'
                            ? 'Percent off *'
                            : 'Amount off (£) *'
                    }}</label>
                    <input
                        id="cp-value"
                        v-model="form.value"
                        type="number"
                        step="0.01"
                        min="0.01"
                        :max="form.type === 'percent' ? 100 : undefined"
                        class="a-input"
                        required
                    />
                    <span v-if="form.errors.value" class="a-error">{{
                        form.errors.value
                    }}</span>
                </div>
            </div>
            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="cp-min"
                        >Minimum basket (£)</label
                    >
                    <input
                        id="cp-min"
                        v-model="form.min_total"
                        type="number"
                        step="0.01"
                        min="0"
                        class="a-input"
                        placeholder="None"
                    />
                </div>
                <div class="a-field">
                    <label class="a-label" for="cp-max">Maximum uses</label>
                    <input
                        id="cp-max"
                        v-model="form.max_uses"
                        type="number"
                        min="1"
                        class="a-input"
                        placeholder="Unlimited"
                    />
                </div>
            </div>
            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="cp-start">Starts</label>
                    <input
                        id="cp-start"
                        v-model="form.starts_at"
                        type="date"
                        class="a-input"
                    />
                </div>
                <div class="a-field">
                    <label class="a-label" for="cp-end">Expires</label>
                    <input
                        id="cp-end"
                        v-model="form.expires_at"
                        type="date"
                        class="a-input"
                    />
                    <span v-if="form.errors.expires_at" class="a-error">{{
                        form.errors.expires_at
                    }}</span>
                </div>
            </div>
            <div class="cp-opts">
                <label class="a-check"
                    ><input v-model="form.once_per_customer" type="checkbox" />
                    One use per student
                    <span class="cp-sub"
                        >A student who already paid with this code cannot use it
                        again.</span
                    ></label
                >
                <label class="a-check"
                    ><input v-model="form.is_public" type="checkbox" /> Show
                    this offer on student dashboards
                    <span class="cp-sub"
                        >Logged-in students see it with a Copy button. Leave off
                        for private codes.</span
                    ></label
                >
                <div v-if="form.is_public" class="a-field">
                    <label class="a-label" for="cp-offer"
                        >What students read</label
                    >
                    <input
                        id="cp-offer"
                        v-model="form.offer_text"
                        class="a-input"
                        maxlength="120"
                        placeholder="e.g. 10% off your first package"
                    />
                </div>
                <label class="a-check"
                    ><input v-model="form.is_active" type="checkbox" /> Active
                    <span class="cp-sub"
                        >Turn off to pause the code without deleting it.</span
                    ></label
                >
            </div>
        </form>
        <template #foot>
            <button type="button" class="a-btn" @click="open = false">
                Cancel
            </button>
            <button
                type="submit"
                form="coupon-form"
                class="a-btn primary"
                :disabled="form.processing"
            >
                Save Coupon
            </button>
        </template>
    </AdmModal>
</template>

<style scoped>
.cp-opts {
    display: grid;
    gap: 10px;
    padding: 12px 14px;
    border: 1px solid var(--a-line);
    border-radius: 14px;
    background: var(--a-surface-2);
}
.cp-sub {
    display: block;
    margin-left: 24px;
    font-size: 12px;
    font-weight: 500;
    color: var(--a-muted);
}
</style>
