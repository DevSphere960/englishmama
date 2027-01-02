<script setup lang="ts">
import { Head, router, useForm } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import {
    PhCheck,
    PhEye,
    PhEyeSlash,
    PhPencilSimple,
    PhPlus,
    PhTrash,
} from '@phosphor-icons/vue';
import AdmModal from '@/components/admin/AdmModal.vue';
import { money } from '@/lib/admin';

const props = defineProps<{
    packages: Array<Record<string, any>>;
    types: string[];
}>();

/** Common package types, plus any the coach has already used. */
const typeOptions = computed(() =>
    Array.from(
        new Set([
            '1-to-1',
            'group',
            'conversational',
            'business',
            ...props.types,
        ]),
    ),
);
const UNITS = [
    'per hour',
    'per lesson',
    'per person / hour',
    'pack of 4',
    'pack of 10',
    'one-off',
];
const LEVELS = ['All levels', 'A1-A2', 'A2-B2', 'B1-B2', 'B2-C1'];
const includedList = computed(() =>
    form.features_text
        .split(/\r?\n/)
        .map((x) => x.trim())
        .filter(Boolean)
        .slice(0, 6),
);
const CURRENCIES = {
    GBP: '£ British pound',
    EUR: '€ Euro',
    PLN: 'zł Polish zloty',
    USD: '$ US dollar',
};

const blank = () => ({
    id: 0,
    name: '',
    name_pl: '',
    price: '' as number | string,
    currency: 'GBP',
    category: '1-to-1',
    level: 'All levels',
    unit: 'per hour',
    description: '',
    description_pl: '',
    features_text: '',
    features_pl_text: '',
    icon: '👩‍🏫',
    featured: false,
    is_active: true,
});
const form = useForm(blank());
const open = ref(false);
const editing = computed(() => form.id > 0);

const add = () => {
    form.reset();
    form.clearErrors();
    Object.assign(form, blank());
    open.value = true;
};
const edit = (p: Record<string, any>) => {
    form.clearErrors();
    Object.assign(form, {
        id: p.id,
        name: p.name,
        name_pl: p.name_pl ?? '',
        price: Number(p.price),
        currency: p.currency || 'GBP',
        category: p.category,
        level: p.level,
        unit: p.unit,
        description: p.description ?? '',
        description_pl: p.description_pl ?? '',
        features_text: (p.features ?? []).join('\n'),
        features_pl_text: (p.features_pl ?? []).join('\n'),
        icon: p.icon || '👩‍🏫',
        featured: !!p.featured,
        is_active: !!p.is_active,
    });
    open.value = true;
};

const save = () => {
    const opts = {
        preserveScroll: true,
        onSuccess: () => (open.value = false),
    };
    if (editing.value) form.put(`/admin/packages/${form.id}`, opts);
    else form.post('/admin/packages', opts);
};

const toggle = (p: Record<string, any>) =>
    router.put(
        `/admin/packages/${p.id}`,
        {
            name: p.name,
            name_pl: p.name_pl ?? '',
            price: Number(p.price),
            currency: p.currency || 'GBP',
            category: p.category,
            level: p.level,
            unit: p.unit,
            description: p.description,
            description_pl: p.description_pl ?? '',
            features_text: (p.features ?? []).join('\n'),
            features_pl_text: (p.features_pl ?? []).join('\n'),
            icon: p.icon,
            featured: !!p.featured,
            is_active: !p.is_active,
        },
        { preserveScroll: true },
    );

const remove = (p: Record<string, any>) => {
    if (
        window.confirm(
            `Delete "${p.name}"? It disappears from the website. This cannot be undone.\n\nTip: use Hide if you only want to take it off the website for now.`,
        )
    )
        router.delete(`/admin/packages/${p.id}`, { preserveScroll: true });
};

const symbol = (c?: string) =>
    ({ GBP: '£', EUR: '€', PLN: 'zł', USD: '$' })[c || 'GBP'] ?? '£';
</script>

<template>
    <Head title="Packages" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Sales</span>
            <h1 class="a-title">Packages &amp; Prices</h1>
            <p class="a-sub">
                Everything you add here appears on the Services page and in the
                pricing table on the home page. Hide a package to take it off
                the website without losing it.
            </p>
        </div>
        <div class="a-head-actions">
            <button type="button" class="a-btn primary" @click="add">
                <PhPlus weight="bold" /> Add Package
            </button>
        </div>
    </div>

    <div v-if="packages.length" class="pk-grid">
        <article
            v-for="(p, i) in packages"
            :key="p.id"
            class="a-card pk"
            :class="{ alt: i % 2, hidden: !p.is_active }"
        >
            <div class="pk-top">
                <span class="a-pill" :class="i % 2 ? 'yellow' : 'pink'">{{
                    p.category
                }}</span>
                <span v-if="p.featured" class="a-pill">Featured</span>
                <span v-if="!p.is_active" class="a-pill">Hidden</span>
            </div>
            <h2 class="a-card-title pk-name">
                {{ p.name }}
            </h2>
            <p class="a-dim" style="margin: 4px 0 0">{{ p.level }}</p>
            <div class="pk-price">
                {{ symbol(p.currency)
                }}{{
                    Number(p.price).toLocaleString('en-GB', {
                        maximumFractionDigits: 2,
                    })
                }}
                <span>{{ p.unit }}</span>
            </div>
            <p class="pk-desc">{{ p.description }}</p>
            <div class="pk-actions">
                <button type="button" class="a-btn sm" @click="edit(p)">
                    <PhPencilSimple /> Edit
                </button>
                <button type="button" class="a-btn sm" @click="toggle(p)">
                    <component :is="p.is_active ? PhEyeSlash : PhEye" />
                    {{ p.is_active ? 'Hide' : 'Show' }}
                </button>
                <button
                    type="button"
                    class="a-btn ghost sm icon danger"
                    :aria-label="`Delete ${p.name}`"
                    @click="remove(p)"
                >
                    <PhTrash />
                </button>
            </div>
        </article>
    </div>
    <div v-else class="a-card pk-empty">
        <span class="pk-empty-icon">🎁</span>
        <h2>No packages yet</h2>
        <p>
            Add your first lesson or package. It will show up on the Services
            page straight away.
        </p>
        <button type="button" class="a-btn primary" @click="add">
            <PhPlus weight="bold" /> Add Your First Package
        </button>
    </div>

    <AdmModal
        :open="open"
        :title="editing ? `Edit ${form.name || 'package'}` : 'Add a package'"
        wide
        xl
        @close="open = false"
    >
        <form id="pkg-form" class="pf" @submit.prevent="save">
            <div class="pf-col">
                <!-- 1. Name -->
                <section class="pf-box">
                    <header>
                        <span class="pf-step">1</span>
                        <div>
                            <h3>What is it called?</h3>
                            <p>The title people see on the Services page.</p>
                        </div>
                    </header>
                    <div class="pf-row">
                        <div class="pf-field">
                            <label for="pk-n"
                                >Name <span class="pf-tag">EN</span>
                                <em>Required</em></label
                            >
                            <input
                                id="pk-n"
                                v-model="form.name"
                                class="a-input"
                                required
                                maxlength="150"
                                placeholder="e.g. 1-to-1 Coaching"
                            />
                            <span v-if="form.errors.name" class="a-error">{{
                                form.errors.name
                            }}</span>
                        </div>
                        <div class="pf-field">
                            <label for="pk-np"
                                >Name <span class="pf-tag pl">PL</span></label
                            >
                            <input
                                id="pk-np"
                                v-model="form.name_pl"
                                class="a-input"
                                maxlength="150"
                                placeholder="np. Lekcje indywidualne"
                            />
                        </div>
                    </div>
                    <div class="pf-field">
                        <label
                            >Package type
                            <em>Used for the filter buttons</em></label
                        >
                        <div
                            class="pf-chips"
                            role="group"
                            aria-label="Package type"
                        >
                            <button
                                v-for="t in typeOptions"
                                :key="t"
                                type="button"
                                :class="{ on: form.category === t }"
                                @click="form.category = t"
                            >
                                {{ t }}
                            </button>
                            <input
                                v-model="form.category"
                                class="a-input pf-chip-input"
                                maxlength="60"
                                required
                                placeholder="or type a new one"
                                aria-label="Package type"
                            />
                        </div>
                    </div>
                </section>

                <!-- 2. Price -->
                <section class="pf-box">
                    <header>
                        <span class="pf-step">2</span>
                        <div>
                            <h3>How much is it?</h3>
                            <p>Price, and what the price covers.</p>
                        </div>
                    </header>
                    <div class="pf-row price">
                        <div class="pf-field">
                            <label for="pk-p">Price <em>Required</em></label>
                            <input
                                id="pk-p"
                                v-model="form.price"
                                type="number"
                                step="0.01"
                                min="0"
                                class="a-input"
                                required
                                placeholder="35"
                            />
                            <span v-if="form.errors.price" class="a-error">{{
                                form.errors.price
                            }}</span>
                        </div>
                        <div class="pf-field">
                            <label for="pk-c">Currency</label>
                            <select
                                id="pk-c"
                                v-model="form.currency"
                                class="a-input"
                            >
                                <option
                                    v-for="(label, code) in CURRENCIES"
                                    :key="code"
                                    :value="code"
                                >
                                    {{ label }}
                                </option>
                            </select>
                        </div>
                    </div>
                    <div class="pf-field">
                        <label>The price is <em>Required</em></label>
                        <div
                            class="pf-chips"
                            role="group"
                            aria-label="What the price covers"
                        >
                            <button
                                v-for="u in UNITS"
                                :key="u"
                                type="button"
                                :class="{ on: form.unit === u }"
                                @click="form.unit = u"
                            >
                                {{ u }}
                            </button>
                            <input
                                v-model="form.unit"
                                class="a-input pf-chip-input"
                                maxlength="60"
                                required
                                placeholder="or write your own"
                                aria-label="What the price covers"
                            />
                        </div>
                    </div>
                    <div class="pf-field">
                        <label>Best for level</label>
                        <div class="pf-chips" role="group" aria-label="Level">
                            <button
                                v-for="l in LEVELS"
                                :key="l"
                                type="button"
                                :class="{ on: form.level === l }"
                                @click="form.level = l"
                            >
                                {{ l }}
                            </button>
                            <input
                                v-model="form.level"
                                class="a-input pf-chip-input"
                                maxlength="60"
                                required
                                placeholder="or write your own"
                                aria-label="Level"
                            />
                        </div>
                    </div>
                </section>
            </div>
            <div class="pf-col words">
                <!-- 3. Words -->
                <section class="pf-box pf-wide">
                    <header>
                        <span class="pf-step">3</span>
                        <div>
                            <h3>Tell people about it</h3>
                            <p>A short description and what is included.</p>
                        </div>
                    </header>
                    <div class="pf-row">
                        <div class="pf-field">
                            <label for="pk-d"
                                >Description <span class="pf-tag">EN</span>
                                <em>Required</em></label
                            >
                            <textarea
                                id="pk-d"
                                v-model="form.description"
                                class="a-input"
                                rows="2"
                                required
                                maxlength="2000"
                                placeholder="One or two sentences about this package."
                            ></textarea>
                            <span
                                v-if="form.errors.description"
                                class="a-error"
                                >{{ form.errors.description }}</span
                            >
                        </div>
                        <div class="pf-field">
                            <label for="pk-dp"
                                >Description
                                <span class="pf-tag pl">PL</span></label
                            >
                            <textarea
                                id="pk-dp"
                                v-model="form.description_pl"
                                class="a-input"
                                rows="2"
                                maxlength="2000"
                                placeholder="Krótki opis pakietu."
                            ></textarea>
                        </div>
                    </div>
                    <div class="pf-row">
                        <div class="pf-field">
                            <label for="pk-f"
                                >What is included <span class="pf-tag">EN</span>
                                <em>One per line</em></label
                            >
                            <textarea
                                id="pk-f"
                                v-model="form.features_text"
                                class="a-input"
                                rows="3"
                                placeholder="Personal study plan&#10;Homework feedback&#10;Lesson recordings"
                            ></textarea>
                        </div>
                        <div class="pf-field">
                            <label for="pk-fp"
                                >What is included
                                <span class="pf-tag pl">PL</span>
                                <em>Jedna w wierszu</em></label
                            >
                            <textarea
                                id="pk-fp"
                                v-model="form.features_pl_text"
                                class="a-input"
                                rows="3"
                                placeholder="Plan nauki&#10;Informacja zwrotna"
                            ></textarea>
                        </div>
                    </div>
                </section>
            </div>

            <!-- Right: live preview + options -->
            <aside class="pf-side">
                <div class="pf-preview-label">
                    How it will look on your website
                </div>
                <article class="pf-card">
                    <div class="pf-card-top">
                        <span class="a-pill pink">{{
                            form.category || 'type'
                        }}</span>
                        <span v-if="form.featured" class="a-pill yellow"
                            >Featured</span
                        >
                    </div>
                    <h4>{{ form.name || 'Package name' }}</h4>
                    <p class="pf-card-level">{{ form.level }}</p>
                    <div class="pf-card-price">
                        {{ symbol(form.currency)
                        }}{{ form.price === '' ? '0' : form.price }}
                        <span>{{ form.unit || 'per hour' }}</span>
                    </div>
                    <p class="pf-card-desc">
                        {{
                            form.description || 'Your description appears here.'
                        }}
                    </p>
                    <ul v-if="includedList.length" class="pf-card-list">
                        <li v-for="(f, i) in includedList" :key="i">
                            <PhCheck weight="bold" /> {{ f }}
                        </li>
                    </ul>
                </article>

                <div class="pf-switches">
                    <label class="pf-switch">
                        <span
                            ><strong>Show on the website</strong
                            ><small>Turn off to hide it for now.</small></span
                        >
                        <input
                            v-model="form.is_active"
                            type="checkbox"
                            role="switch"
                        /><i></i>
                    </label>
                    <label class="pf-switch">
                        <span
                            ><strong>Mark as popular</strong
                            ><small>Adds a "Featured" badge.</small></span
                        >
                        <input
                            v-model="form.featured"
                            type="checkbox"
                            role="switch"
                        /><i></i>
                    </label>
                </div>
            </aside>
        </form>
        <template #foot>
            <button type="button" class="a-btn" @click="open = false">
                Cancel
            </button>
            <button
                type="submit"
                form="pkg-form"
                class="a-btn primary"
                :disabled="form.processing"
            >
                {{
                    form.processing
                        ? 'Saving…'
                        : editing
                          ? 'Save Changes'
                          : 'Add Package'
                }}
            </button>
        </template>
    </AdmModal>
</template>

<style scoped>
.pk-grid {
    display: grid;
    gap: 16px;
    grid-template-columns: repeat(4, minmax(0, 1fr));
}
@media (max-width: 1200px) {
    .pk-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}
@media (max-width: 600px) {
    .pk-grid {
        grid-template-columns: minmax(0, 1fr);
    }
}
.pk {
    display: flex;
    flex-direction: column;
    border-top: 4px solid var(--a-pink);
}
.pk.alt {
    border-top-color: var(--a-yellow);
}
.pk.hidden {
    opacity: 0.65;
    border-top-color: var(--a-line-strong);
}
.pk-top {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
}
.pk-name {
    margin-top: 12px;
    display: flex;
    gap: 8px;
    align-items: center;
}
.pk-icon {
    font-size: 22px;
}
.pk-price {
    margin: 14px 0 8px;
    font-size: 30px;
    font-weight: 900;
    letter-spacing: -0.8px;
}
.pk-price span {
    font-size: 13px;
    font-weight: 700;
    color: var(--a-muted);
    letter-spacing: 0;
}
.pk-desc {
    flex: 1;
    margin: 0 0 14px;
    color: var(--a-ink-2);
    font-size: 13.5px;
}
.pk-actions {
    display: flex;
    gap: 8px;
}
.pk-actions .a-btn:not(.icon) {
    flex: 1;
}
.pk-empty {
    display: grid;
    justify-items: center;
    gap: 8px;
    padding: 48px 20px;
    text-align: center;
}
.pk-empty-icon {
    font-size: 44px;
}
.pk-empty h2 {
    margin: 0;
}
.pk-empty p {
    margin: 0 0 8px;
    max-width: 420px;
    color: var(--a-muted);
}

/* Form */
.pf {
    display: grid;
    grid-template-columns: 1fr;
    gap: 14px;
    align-items: start;
}
@media (min-width: 1100px) {
    .pf {
        grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr) minmax(0, 0.9fr);
        gap: 16px;
    }
}
.pf-col {
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
}
.pf-col.words .pf-row {
    grid-template-columns: 1fr;
}
.pf-side {
    display: flex;
    flex-direction: column;
    gap: 12px;
}
@media (min-width: 1100px) {
    .pf-side {
        position: sticky;
        top: 0;
    }
}
.pf-box {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 14px 16px;
    border: 1px solid var(--a-line);
    border-radius: 16px;
    background: var(--a-surface);
}
.pf-box header {
    display: flex;
    gap: 10px;
    align-items: flex-start;
}
.pf-step {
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
.pf-box header h3 {
    margin: 0;
    font-size: 14.5px;
    font-weight: 800;
}
.pf-box header p {
    margin: 1px 0 0;
    font-size: 12.5px;
    color: var(--a-muted);
}
.pf-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
}
.pf-row.price {
    grid-template-columns: 1fr 1.4fr;
}
@media (max-width: 640px) {
    .pf-row,
    .pf-row.price {
        grid-template-columns: 1fr;
    }
}
.pf-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}
.pf-field > label {
    display: flex;
    align-items: baseline;
    gap: 6px;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--a-ink-2);
}
.pf-field > label em {
    margin-left: auto;
    font-style: normal;
    font-size: 11px;
    font-weight: 700;
    color: var(--a-muted);
}
.pf-tag {
    padding: 1px 6px;
    border-radius: 6px;
    background: #e6f0ff;
    color: #1d4fa8;
    font-size: 10.5px;
    font-weight: 800;
}
.pf-tag.pl {
    background: var(--a-pink-soft);
    color: var(--a-pink-ink);
}
.pf .a-input[rows] {
    min-height: 0;
}
.pf-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
}
.pf-chips button {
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
.pf-chips button:hover {
    border-color: var(--a-pink);
}
.pf-chips button.on {
    border-color: var(--a-pink);
    background: var(--a-pink-soft);
    color: var(--a-pink-ink);
}
.pf-chip-input {
    flex: 1;
    min-width: 150px;
    padding: 7px 12px;
    border-radius: 999px;
    font-size: 12.5px;
}
.pf-preview-label {
    font-size: 12px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    color: var(--a-muted);
}
.pf-card {
    padding: 16px;
    border: 1px solid var(--a-line);
    border-top: 4px solid var(--a-pink);
    border-radius: 16px;
    background: var(--a-surface);
    box-shadow: var(--a-shadow);
}
.pf-card-top {
    display: flex;
    gap: 6px;
}
.pf-card h4 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 10px 0 0;
    font-size: 17px;
    font-weight: 900;
}
.pf-card-icon {
    font-size: 22px;
}
.pf-card-level {
    margin: 2px 0 0;
    font-size: 12.5px;
    color: var(--a-muted);
}
.pf-card-price {
    margin: 10px 0 6px;
    font-size: 28px;
    font-weight: 900;
    letter-spacing: -0.8px;
}
.pf-card-price span {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--a-muted);
    letter-spacing: 0;
}
.pf-card-desc {
    margin: 0 0 8px;
    font-size: 13px;
    color: var(--a-ink-2);
}
.pf-card-list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 4px;
    font-size: 12.5px;
}
.pf-card-list li {
    display: flex;
    gap: 6px;
    align-items: flex-start;
}
.pf-card-list svg {
    flex: none;
    margin-top: 2px;
    color: var(--a-good);
}
.pf-icons {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
}
.pf-icon-input {
    flex: 1;
    min-width: 110px;
    padding: 6px 10px;
    font-size: 13px;
}
.pf-icons button {
    width: 34px;
    height: 34px;
    border: 1px solid var(--a-line);
    border-radius: 10px;
    background: var(--a-surface-2);
    font-size: 17px;
    cursor: pointer;
}
.pf-icons button.on {
    border-color: var(--a-pink);
    background: var(--a-pink-soft);
    box-shadow: 0 0 0 3px var(--a-pink-soft);
}
.pf-switches {
    display: grid;
    gap: 8px;
}
.pf-switch {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 14px;
    border: 1px solid var(--a-line);
    border-radius: 12px;
    background: var(--a-surface-2);
    cursor: pointer;
}
.pf-switch span {
    display: flex;
    flex-direction: column;
}
.pf-switch small {
    color: var(--a-muted);
    font-size: 12px;
}
.pf-switch input {
    position: absolute;
    opacity: 0;
    inset: 0;
    cursor: pointer;
}
.pf-switch i {
    position: relative;
    flex: none;
    width: 44px;
    height: 26px;
    border-radius: 999px;
    background: var(--a-line-strong);
    transition: background 0.2s;
}
.pf-switch i::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
    transition: transform 0.2s;
}
.pf-switch input:checked + i {
    background: var(--a-pink);
}
.pf-switch input:checked + i::after {
    transform: translateX(18px);
}
</style>
