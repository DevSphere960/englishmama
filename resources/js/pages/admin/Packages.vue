<script setup lang="ts">
import { Head, useForm } from '@inertiajs/vue3';
import { ref } from 'vue';
import AdmModal from '@/components/admin/AdmModal.vue';
import { money } from '@/lib/admin';

defineProps<{ packages: Array<Record<string, any>> }>();

const form = useForm({
    id: 0,
    name: '',
    name_pl: '',
    price: 0 as number | string,
    category: '',
    level: '',
    unit: '',
    description: '',
    description_pl: '',
    featured: false,
});
const open = ref(false);

const edit = (p: Record<string, any>) => {
    form.clearErrors();
    Object.assign(form, {
        id: p.id,
        name: p.name,
        name_pl: p.name_pl ?? '',
        price: Number(p.price),
        category: p.category,
        level: p.level,
        unit: p.unit,
        description: p.description ?? '',
        description_pl: p.description_pl ?? '',
        featured: !!p.featured,
    });
    open.value = true;
};

const save = () =>
    form.put(`/admin/packages/${form.id}`, {
        preserveScroll: true,
        onSuccess: () => (open.value = false),
    });
</script>

<template>
    <Head title="Packages" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Sales</span>
            <h1 class="a-title">Packages & prices</h1>
            <p class="a-sub">
                The lessons and packages shown on the Services page and in the
                pricing table on the home page.
            </p>
        </div>
    </div>

    <div class="pk-grid">
        <article
            v-for="(p, i) in packages"
            :key="p.id"
            class="a-card pk"
            :class="{ alt: i % 2 }"
        >
            <div
                style="
                    display: flex;
                    justify-content: space-between;
                    gap: 8px;
                    align-items: flex-start;
                "
            >
                <span class="a-pill" :class="i % 2 ? 'yellow' : 'pink'">{{
                    p.category
                }}</span>
                <span v-if="p.featured" class="a-pill">Featured</span>
            </div>
            <h2 class="a-card-title" style="margin-top: 12px">{{ p.name }}</h2>
            <p class="a-dim" style="margin: 4px 0 0">{{ p.level }}</p>
            <div class="pk-price">
                {{ money(p.price, 0) }} <span>{{ p.unit }}</span>
            </div>
            <p class="pk-desc">{{ p.description }}</p>
            <button
                type="button"
                class="a-btn"
                style="width: 100%"
                @click="edit(p)"
            >
                Edit price & details
            </button>
        </article>
        <div v-if="!packages.length" class="a-card a-empty">
            No packages found.
        </div>
    </div>

    <AdmModal
        :open="open"
        :title="`Edit ${form.name}`"
        wide
        @close="open = false"
    >
        <form id="pkg-form" class="a-form" @submit.prevent="save">
            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="pk-n">Name (English) *</label
                    ><input
                        id="pk-n"
                        v-model="form.name"
                        class="a-input"
                        required
                    />
                </div>
                <div class="a-field">
                    <label class="a-label" for="pk-np">Name (Polish)</label
                    ><input id="pk-np" v-model="form.name_pl" class="a-input" />
                </div>
            </div>
            <div class="a-row three">
                <div class="a-field">
                    <label class="a-label" for="pk-p">Price (£) *</label
                    ><input
                        id="pk-p"
                        v-model="form.price"
                        type="number"
                        step="0.5"
                        min="0"
                        class="a-input"
                        required
                    /><span v-if="form.errors.price" class="a-error">{{
                        form.errors.price
                    }}</span>
                </div>
                <div class="a-field">
                    <label class="a-label" for="pk-u">Billing unit *</label
                    ><input
                        id="pk-u"
                        v-model="form.unit"
                        class="a-input"
                        placeholder="per hour"
                        required
                    />
                </div>
                <div class="a-field">
                    <label class="a-label" for="pk-l">Level *</label
                    ><input
                        id="pk-l"
                        v-model="form.level"
                        class="a-input"
                        required
                    />
                </div>
            </div>
            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="pk-d"
                        >Description (English) *</label
                    ><textarea
                        id="pk-d"
                        v-model="form.description"
                        class="a-input"
                        rows="3"
                        required
                    ></textarea>
                </div>
                <div class="a-field">
                    <label class="a-label" for="pk-dp"
                        >Description (Polish)</label
                    ><textarea
                        id="pk-dp"
                        v-model="form.description_pl"
                        class="a-input"
                        rows="3"
                    ></textarea>
                </div>
            </div>
            <label class="a-check"
                ><input v-model="form.featured" type="checkbox" /> Featured
                (highlighted on the website)</label
            >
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
                Save package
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
</style>
