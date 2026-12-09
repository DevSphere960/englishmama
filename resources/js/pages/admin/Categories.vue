<script setup lang="ts">
import { Head, router, useForm } from '@inertiajs/vue3';
import { ref } from 'vue';
import { PhArrowSquareOut, PhPencilSimple, PhTrash } from '@phosphor-icons/vue';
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
                Each category automatically gets its own page and navigation link.
            </p>
        </div>
        <div class="a-head-actions">
            <button type="button" class="a-btn primary" @click="edit()">
                + Add category
            </button>
        </div>
    </div>

    <section class="a-card flush">
        <div class="a-table-wrap">
            <table class="a-table">
                <thead>
                    <tr>
                        <th>Category</th>
                        <th>Slug / URL</th>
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
                                <span class="a-avatar">{{ c.icon || '📚' }}</span>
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
        @close="open = false"
    >
        <form id="cat-form" class="a-form" @submit.prevent="save">
            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="cat-name">Name (English) *</label>
                    <input
                        id="cat-name"
                        v-model="form.name"
                        class="a-input"
                        placeholder="e.g. Everyday English"
                        required
                    />
                    <span v-if="form.errors.name" class="a-error">{{
                        form.errors.name
                    }}</span>
                </div>
                <div class="a-field">
                    <label class="a-label" for="cat-name-pl">Name (Polish)</label>
                    <input
                        id="cat-name-pl"
                        v-model="form.name_pl"
                        class="a-input"
                        placeholder="np. Angielski na co dzień"
                    />
                </div>
            </div>

            <div class="a-row three">
                <div class="a-field">
                    <label class="a-label" for="cat-slug">URL slug</label>
                    <input
                        id="cat-slug"
                        v-model="form.slug"
                        class="a-input a-mono"
                        placeholder="auto-generated-from-name"
                    />
                    <span class="a-hint">Leave blank to auto-generate.</span>
                    <span v-if="form.errors.slug" class="a-error">{{
                        form.errors.slug
                    }}</span>
                </div>
                <div class="a-field">
                    <label class="a-label" for="cat-icon">Emoji / Icon</label>
                    <input
                        id="cat-icon"
                        v-model="form.icon"
                        class="a-input"
                        placeholder="💬"
                    />
                </div>
                <div class="a-field">
                    <label class="a-label" for="cat-order">Sort order</label>
                    <input
                        id="cat-order"
                        v-model.number="form.sort_order"
                        type="number"
                        class="a-input"
                    />
                </div>
            </div>

            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="cat-desc">Description (English)</label>
                    <textarea
                        id="cat-desc"
                        v-model="form.description"
                        class="a-input"
                        rows="2"
                    ></textarea>
                </div>
                <div class="a-field">
                    <label class="a-label" for="cat-desc-pl">Description (Polish)</label>
                    <textarea
                        id="cat-desc-pl"
                        v-model="form.description_pl"
                        class="a-input"
                        rows="2"
                    ></textarea>
                </div>
            </div>

            <div class="a-field">
                <label class="a-check">
                    <input v-model="form.is_active" type="checkbox" />
                    Visible on website & navigation menus
                </label>
            </div>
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
                {{ form.id ? 'Save changes' : 'Create category' }}
            </button>
        </template>
    </AdmModal>
</template>
