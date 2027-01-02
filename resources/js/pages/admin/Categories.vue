<script setup lang="ts">
import { Head, router, useForm } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import {
    PhArrowSquareOut,
    PhEye,
    PhLink,
    PhPalette,
    PhPencilSimple,
    PhTextAlignLeft,
    PhTag,
    PhTrash,
} from '@phosphor-icons/vue';
import AdmModal from '@/components/admin/AdmModal.vue';

defineProps<{ categories: Array<Record<string, any>> }>();

const blank = () => ({
    id: null as number | null,
    name: '',
    name_pl: '',
    slug: '',
    icon: '📚',
    description: '',
    description_pl: '',
    sort_order: 0,
    is_active: true,
});

const form = useForm(blank());
const open = ref(false);

const emojiPresets = [
    '💬',
    '📚',
    '🎧',
    '✍️',
    '🗣️',
    '🎓',
    '🌍',
    '💼',
    '✈️',
    '🎬',
    '🧠',
    '⭐',
];

const slugify = (v: string) =>
    v
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/ł/g, 'l')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

const slugPreview = computed(() => slugify(form.slug || form.name));

const edit = (c?: Record<string, any>) => {
    form.clearErrors();
    form.defaults(blank());
    form.reset();
    if (c) {
        Object.assign(
            form,
            Object.fromEntries(
                Object.keys(blank()).map((k) => [
                    k,
                    c[k] ?? (blank() as any)[k],
                ]),
            ),
        );
    }
    open.value = true;
};

const save = () =>
    form.post('/admin/categories', {
        preserveScroll: true,
        onSuccess: () => (open.value = false),
    });

const remove = (c: Record<string, any>) => {
    if (window.confirm(`Delete category "${c.name}"?`)) {
        router.delete(`/admin/categories/${c.id}`, { preserveScroll: true });
    }
};
</script>

<template>
    <Head title="Categories" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Content</span>
            <h1 class="a-title">Categories</h1>
            <p class="a-sub">
                Create unlimited categories for your videos, stories and PDFs.
                Each category automatically gets its own page and navigation
                link.
            </p>
        </div>
        <div class="a-head-actions">
            <button type="button" class="a-btn primary" @click="edit()">
                + Add Category
            </button>
        </div>
    </div>

    <section class="a-card flush">
        <div class="a-table-wrap">
            <table class="a-table">
                <thead>
                    <tr>
                        <th>Category</th>
                        <th>Page link</th>
                        <th>Status</th>
                        <th class="num">Order</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-if="!categories.length">
                        <td colspan="5">
                            <div class="a-empty">
                                <strong>No categories yet</strong>Create your
                                first category to organize videos and PDFs.
                            </div>
                        </td>
                    </tr>
                    <tr v-for="c in categories" :key="c.id">
                        <td>
                            <div class="a-who">
                                <span class="a-avatar">{{
                                    c.icon || '📚'
                                }}</span>
                                <div>
                                    <span class="a-strong">{{ c.name }}</span>
                                    <span class="a-dim">{{
                                        c.name_pl || '—'
                                    }}</span>
                                </div>
                            </div>
                        </td>
                        <td class="a-mono">/category/{{ c.slug }}</td>
                        <td>
                            <span
                                class="a-pill"
                                :class="c.is_active ? 'good' : ''"
                                >{{ c.is_active ? 'Active' : 'Hidden' }}</span
                            >
                        </td>
                        <td class="num">{{ c.sort_order ?? 0 }}</td>
                        <td class="num" style="white-space: nowrap">
                            <a
                                :href="`/category/${c.slug}`"
                                target="_blank"
                                rel="noopener"
                                class="a-btn ghost sm icon"
                                :aria-label="`View ${c.name}`"
                                ><PhArrowSquareOut
                            /></a>
                            <button
                                type="button"
                                class="a-btn ghost sm icon"
                                :aria-label="`Edit ${c.name}`"
                                @click="edit(c)"
                            >
                                <PhPencilSimple />
                            </button>
                            <button
                                type="button"
                                class="a-btn ghost sm icon danger"
                                :aria-label="`Delete ${c.name}`"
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
        :title="form.id ? 'Edit category' : 'Add category'"
        wide
        xl
        @close="open = false"
    >
        <form id="cat-form" class="cf" @submit.prevent="save">
            <!-- Live preview -->
            <div class="cf-preview" aria-hidden="true">
                <span class="cf-preview-icon">{{ form.icon || '📚' }}</span>
                <div class="cf-preview-text">
                    <strong>{{ form.name || 'Category name' }}</strong>
                    <span>{{ form.name_pl || 'Polish name' }}</span>
                    <code>/category/{{ slugPreview || 'page-link-name' }}</code>
                </div>
                <span class="a-pill" :class="form.is_active ? 'good' : ''">{{
                    form.is_active ? 'Visible' : 'Hidden'
                }}</span>
            </div>

            <div class="cf-col">
                <!-- Names -->
                <section class="cf-section">
                    <header class="cf-section-head">
                        <PhTag weight="duotone" />
                        <div>
                            <h3>Category name</h3>
                            <p>
                                Shown in menus, cards and the category page
                                title.
                            </p>
                        </div>
                    </header>
                    <div class="cf-grid">
                        <div class="cf-field">
                            <label for="cat-name">
                                Name <span class="cf-lang">EN</span>
                                <span class="cf-req">Required</span>
                            </label>
                            <input
                                id="cat-name"
                                v-model="form.name"
                                class="a-input"
                                :class="{ 'cf-invalid': form.errors.name }"
                                placeholder="e.g. Everyday English"
                                maxlength="100"
                                required
                            />
                            <span v-if="form.errors.name" class="a-error">{{
                                form.errors.name
                            }}</span>
                        </div>
                        <div class="cf-field">
                            <label for="cat-name-pl">
                                Name <span class="cf-lang pl">PL</span>
                            </label>
                            <input
                                id="cat-name-pl"
                                v-model="form.name_pl"
                                class="a-input"
                                placeholder="np. Angielski na co dzień"
                                maxlength="100"
                            />
                        </div>
                    </div>
                </section>

                <!-- Visibility -->
                <section class="cf-section cf-switch-row">
                    <header class="cf-section-head">
                        <PhEye weight="duotone" />
                        <div>
                            <h3>Visible on website</h3>
                            <p>
                                When off, the category is hidden from the
                                navigation menu and public pages.
                            </p>
                        </div>
                    </header>
                    <label class="cf-switch">
                        <input
                            v-model="form.is_active"
                            type="checkbox"
                            role="switch"
                            aria-label="Visible on website and navigation menus"
                        />
                        <span class="cf-track"
                            ><span class="cf-thumb"></span
                        ></span>
                    </label>
                </section>
            </div>
            <div class="cf-col">
                <!-- Appearance & URL -->
                <section class="cf-section">
                    <header class="cf-section-head">
                        <PhPalette weight="duotone" />
                        <div>
                            <h3>Icon &amp; page link</h3>
                            <p>
                                Pick an icon and choose the link people will
                                open.
                            </p>
                        </div>
                    </header>

                    <div class="cf-field">
                        <label for="cat-icon">Icon</label>
                        <div class="cf-icon-row">
                            <input
                                id="cat-icon"
                                v-model="form.icon"
                                class="a-input cf-icon-input"
                                placeholder="💬"
                                maxlength="30"
                                aria-label="Emoji or icon"
                            />
                            <div
                                class="cf-emojis"
                                role="group"
                                aria-label="Quick icons"
                            >
                                <button
                                    v-for="e in emojiPresets"
                                    :key="e"
                                    type="button"
                                    class="cf-emoji"
                                    :class="{ on: form.icon === e }"
                                    :aria-label="`Use ${e}`"
                                    @click="form.icon = e"
                                >
                                    {{ e }}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="cf-grid cf-grid-url">
                        <div class="cf-field">
                            <label for="cat-slug">
                                <PhLink /> Page link name
                            </label>
                            <div class="cf-addon">
                                <span>/category/</span>
                                <input
                                    id="cat-slug"
                                    v-model="form.slug"
                                    :placeholder="
                                        slugPreview || 'e.g. business-english'
                                    "
                                    autocomplete="off"
                                />
                            </div>
                            <span class="cf-hint"
                                >Leave empty and we will create it from the
                                category name.</span
                            >
                            <span v-if="form.errors.slug" class="a-error">{{
                                form.errors.slug
                            }}</span>
                        </div>
                        <div class="cf-field">
                            <label for="cat-order">Sort order</label>
                            <input
                                id="cat-order"
                                v-model.number="form.sort_order"
                                type="number"
                                min="0"
                                class="a-input"
                            />
                            <span class="cf-hint"
                                >Lower numbers appear first.</span
                            >
                        </div>
                    </div>
                </section>
            </div>
            <!-- Description -->
            <section class="cf-section cf-desc">
                <header class="cf-section-head">
                    <PhTextAlignLeft weight="duotone" />
                    <div>
                        <h3>Description</h3>
                        <p>A short intro shown on the category page.</p>
                    </div>
                </header>
                <div class="cf-grid">
                    <div class="cf-field">
                        <label for="cat-desc">
                            Description <span class="cf-lang">EN</span>
                        </label>
                        <textarea
                            id="cat-desc"
                            v-model="form.description"
                            class="a-input"
                            rows="2"
                            maxlength="500"
                            placeholder="What will students learn here?"
                        ></textarea>
                        <span class="cf-count"
                            >{{ form.description.length }}/500</span
                        >
                    </div>
                    <div class="cf-field">
                        <label for="cat-desc-pl">
                            Description <span class="cf-lang pl">PL</span>
                        </label>
                        <textarea
                            id="cat-desc-pl"
                            v-model="form.description_pl"
                            class="a-input"
                            rows="2"
                            maxlength="500"
                            placeholder="Czego nauczą się tu uczniowie?"
                        ></textarea>
                        <span class="cf-count"
                            >{{ form.description_pl.length }}/500</span
                        >
                    </div>
                </div>
            </section>
        </form>
        <template #foot>
            <button type="button" class="a-btn" @click="open = false">
                Cancel
            </button>
            <button
                type="submit"
                form="cat-form"
                class="a-btn primary"
                :disabled="form.processing"
            >
                {{
                    form.processing
                        ? 'Saving…'
                        : form.id
                          ? 'Save Changes'
                          : 'Create Category'
                }}
            </button>
        </template>
    </AdmModal>
</template>

<style scoped>
.cf {
    display: grid;
    grid-template-columns: 1fr;
    gap: 14px;
    align-items: start;
}
.cf-preview,
.cf-desc {
    grid-column: 1 / -1;
}
.cf-col {
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
}
.cf-desc textarea.a-input {
    min-height: 0;
    height: 64px;
}
@media (min-width: 960px) {
    .cf {
        grid-template-columns: 1fr 1fr;
        gap: 14px 16px;
    }
}

/* Live preview */
.cf-preview {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 16px;
    border-radius: 16px;
    background: linear-gradient(
        135deg,
        var(--a-pink-soft),
        var(--a-yellow-soft)
    );
    border: 1px solid var(--a-line);
}
.cf-preview-icon {
    flex: none;
    display: grid;
    place-items: center;
    width: 54px;
    height: 54px;
    border-radius: 16px;
    background: var(--a-surface);
    box-shadow: var(--a-shadow);
    font-size: 28px;
}
.cf-preview-text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
}
.cf-preview-text strong {
    font-size: 15px;
    color: var(--a-ink);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.cf-preview-text span {
    font-size: 12.5px;
    color: var(--a-muted);
}
.cf-preview-text code {
    margin-top: 2px;
    font-size: 11.5px;
    color: var(--a-pink-ink);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

/* Sections */
.cf-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 14px 16px;
    border: 1px solid var(--a-line);
    border-radius: 16px;
    background: var(--a-surface);
}
.cf-section-head {
    display: flex;
    align-items: flex-start;
    gap: 12px;
}
.cf-section-head > svg {
    flex: none;
    width: 34px;
    height: 34px;
    padding: 7px;
    border-radius: 10px;
    color: var(--a-pink);
    background: var(--a-pink-soft);
}
.cf-section-head h3 {
    margin: 0;
    font-size: 14.5px;
    font-weight: 800;
    color: var(--a-ink);
}
.cf-section-head p {
    margin: 2px 0 0;
    font-size: 12.5px;
    line-height: 1.45;
    color: var(--a-muted);
}

.cf-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
}
.cf-grid-url {
    grid-template-columns: 1.6fr 1fr;
}
.cf-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}
.cf-field label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--a-ink-2);
}
.cf-field label svg {
    color: var(--a-muted);
}
.cf-lang {
    padding: 1px 6px;
    border-radius: 6px;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.04em;
    color: var(--a-info);
    background: var(--a-info-soft);
}
.cf-lang.pl {
    color: var(--a-pink-ink);
    background: var(--a-pink-soft);
}
.cf-req {
    margin-left: auto;
    font-size: 10.5px;
    font-weight: 700;
    color: var(--a-muted);
}
.cf-hint,
.cf-count {
    font-size: 11.5px;
    color: var(--a-muted);
}
.cf-count {
    align-self: flex-end;
}
.cf-invalid {
    border-color: var(--a-bad);
}

/* Icon picker */
.cf-icon-row {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
}
.cf-icon-input {
    width: 68px;
    height: 46px;
    text-align: center;
    font-size: 22px;
    padding: 0;
}
.cf-emojis {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    flex: 1;
}
.cf-emoji {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    border: 1px solid var(--a-line);
    background: var(--a-surface-2);
    font-size: 17px;
    cursor: pointer;
    transition:
        transform 0.2s var(--a-ease),
        border-color 0.2s,
        background-color 0.2s;
}
.cf-emoji:hover {
    transform: translateY(-2px);
    border-color: var(--a-line-strong);
}
.cf-emoji.on {
    border-color: var(--a-pink);
    background: var(--a-pink-soft);
    box-shadow: 0 0 0 3px var(--a-pink-soft);
}

/* Slug with prefix */
.cf-addon {
    display: flex;
    align-items: stretch;
    border: 1px solid var(--a-line-strong);
    border-radius: 12px;
    background: var(--a-surface);
    overflow: hidden;
    transition:
        border-color 0.2s,
        box-shadow 0.2s;
}
.cf-addon:focus-within {
    border-color: var(--a-pink);
    box-shadow: 0 0 0 3px var(--a-pink-soft);
}
.cf-addon span {
    display: flex;
    align-items: center;
    padding: 0 10px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 12.5px;
    color: var(--a-muted);
    background: var(--a-surface-2);
    border-right: 1px solid var(--a-line);
}
.cf-addon input {
    flex: 1;
    min-width: 0;
    padding: 11px 12px;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--a-ink);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 13px;
}

/* Visibility switch */
.cf-switch-row {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
}
.cf-switch {
    flex: none;
    cursor: pointer;
}
.cf-switch input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
}
.cf-track {
    display: block;
    width: 48px;
    height: 28px;
    border-radius: 999px;
    background: var(--a-line-strong);
    padding: 3px;
    transition: background-color 0.25s;
}
.cf-thumb {
    display: block;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
    transition: transform 0.25s var(--a-ease);
}
.cf-switch input:checked + .cf-track {
    background: var(--a-pink);
}
.cf-switch input:checked + .cf-track .cf-thumb {
    transform: translateX(20px);
}
.cf-switch input:focus-visible + .cf-track {
    outline: 3px solid var(--a-pink-soft);
    outline-offset: 2px;
}

@media (max-width: 640px) {
    .cf-grid,
    .cf-grid-url {
        grid-template-columns: 1fr;
    }
    .cf-section {
        padding: 14px;
    }
}
</style>
