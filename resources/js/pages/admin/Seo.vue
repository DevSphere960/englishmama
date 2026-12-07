<script setup lang="ts">
import { Head, useForm } from '@inertiajs/vue3';
import { computed, ref } from 'vue';

const props = defineProps<{ seoMetas: Array<Record<string, any>> }>();

const PAGES: Record<string, string> = {
    home: 'Home',
    about: 'About me',
    services: 'Services & packages',
    booking: 'Booking / free consultation',
    contact: 'Contact',
    'category-conversational': 'Category: Conversational',
    'category-business': 'Category: Business & IT',
    'category-grammar': 'Category: Grammar',
    'category-listening': 'Category: Listening',
    'category-roleplays': 'Category: Role-plays',
};

const key = ref('home');
const form = useForm({
    page_key: 'home',
    meta_title: '',
    meta_title_pl: '',
    meta_description: '',
    meta_description_pl: '',
    keywords: '',
    og_image: '',
});

const load = () => {
    const found = props.seoMetas.find((s) => s.page_key === key.value) ?? {};
    form.clearErrors();
    Object.assign(form, {
        page_key: key.value,
        meta_title: found.meta_title ?? '',
        meta_title_pl: found.meta_title_pl ?? '',
        meta_description: found.meta_description ?? '',
        meta_description_pl: found.meta_description_pl ?? '',
        keywords: found.keywords ?? '',
        og_image: found.og_image ?? '',
    });
};
load();

const configured = computed(
    () => new Set(props.seoMetas.map((s) => s.page_key)),
);
const pick = (k: string) => {
    key.value = k;
    load();
};
const save = () => form.post('/admin/seo', { preserveScroll: true });
</script>

<template>
    <Head title="SEO" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Website</span>
            <h1 class="a-title">SEO</h1>
            <p class="a-sub">
                The title and description Google shows for each page, in English
                and Polish.
            </p>
        </div>
    </div>

    <div class="a-grid a-grid-side">
        <section class="a-card" style="padding: 10px">
            <button
                v-for="(label, k) in PAGES"
                :key="k"
                type="button"
                class="adm-nav-item"
                :class="{ 'is-active': key === k }"
                style="
                    width: 100%;
                    border: 0;
                    background-color: transparent;
                    font: inherit;
                    cursor: pointer;
                    text-align: left;
                "
                @click="pick(String(k))"
            >
                <span>{{ label }}</span>
                <span
                    class="a-pill"
                    :class="configured.has(String(k)) ? 'good' : ''"
                    style="margin-left: auto"
                    >{{ configured.has(String(k)) ? 'Set' : 'Default' }}</span
                >
            </button>
        </section>

        <section class="a-card">
            <div class="a-card-head">
                <h2 class="a-card-title">{{ PAGES[key] }}</h2>
            </div>

            <div class="serp" aria-hidden="true">
                <div class="serp-url">
                    englishmama.co.uk ›
                    {{
                        key === 'home'
                            ? ''
                            : key.replace('category-', 'category/')
                    }}
                </div>
                <div class="serp-title">
                    {{ form.meta_title || 'Page title' }}
                </div>
                <div class="serp-desc">
                    {{
                        form.meta_description ||
                        'Page description shown in Google search results.'
                    }}
                </div>
            </div>

            <form class="a-form" @submit.prevent="save">
                <div class="a-row">
                    <div class="a-field">
                        <label class="a-label" for="seo-t"
                            >Title (English) *</label
                        >
                        <input
                            id="seo-t"
                            v-model="form.meta_title"
                            class="a-input"
                            maxlength="150"
                            required
                        />
                        <span
                            class="a-hint"
                            :style="
                                form.meta_title.length > 60
                                    ? 'color: var(--a-warn)'
                                    : ''
                            "
                            >{{ form.meta_title.length }}/60 recommended</span
                        >
                    </div>
                    <div class="a-field">
                        <label class="a-label" for="seo-tp"
                            >Title (Polish)</label
                        >
                        <input
                            id="seo-tp"
                            v-model="form.meta_title_pl"
                            class="a-input"
                            maxlength="150"
                        />
                    </div>
                </div>
                <div class="a-row">
                    <div class="a-field">
                        <label class="a-label" for="seo-d"
                            >Description (English) *</label
                        >
                        <textarea
                            id="seo-d"
                            v-model="form.meta_description"
                            class="a-input"
                            rows="3"
                            maxlength="300"
                            required
                        ></textarea>
                        <span
                            class="a-hint"
                            :style="
                                form.meta_description.length > 160
                                    ? 'color: var(--a-warn)'
                                    : ''
                            "
                            >{{ form.meta_description.length }}/160
                            recommended</span
                        >
                    </div>
                    <div class="a-field">
                        <label class="a-label" for="seo-dp"
                            >Description (Polish)</label
                        >
                        <textarea
                            id="seo-dp"
                            v-model="form.meta_description_pl"
                            class="a-input"
                            rows="3"
                            maxlength="300"
                        ></textarea>
                    </div>
                </div>
                <div class="a-row">
                    <div class="a-field">
                        <label class="a-label" for="seo-k">Keywords</label
                        ><input
                            id="seo-k"
                            v-model="form.keywords"
                            class="a-input"
                            placeholder="english coach, lekcje angielskiego"
                        />
                    </div>
                    <div class="a-field">
                        <label class="a-label" for="seo-og"
                            >Social share image link</label
                        ><input
                            id="seo-og"
                            v-model="form.og_image"
                            class="a-input"
                            placeholder="https://…"
                        />
                    </div>
                </div>
                <div>
                    <button
                        type="submit"
                        class="a-btn primary"
                        :disabled="form.processing"
                    >
                        Save SEO for {{ PAGES[key] }}
                    </button>
                </div>
            </form>
        </section>
    </div>
</template>

<style scoped>
.serp {
    padding: 14px 16px;
    border: 1px dashed var(--a-line-strong);
    border-radius: 14px;
    margin-bottom: 18px;
    font-family: Arial, sans-serif;
}
.serp-url {
    font-size: 12px;
    color: var(--a-muted);
}
.serp-title {
    font-size: 18px;
    color: #1a0dab;
    margin: 2px 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
html.dark .serp-title {
    color: #8ab4f8;
}
.serp-desc {
    font-size: 13px;
    color: var(--a-ink-2);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
</style>
