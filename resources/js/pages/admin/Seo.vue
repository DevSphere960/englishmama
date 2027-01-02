<script setup lang="ts">
import { Head, router, useForm } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';
import {
    PhArrowSquareOut,
    PhCheckCircle,
    PhImage,
    PhMagnifyingGlass,
    PhMagicWand,
    PhWarningCircle,
} from '@phosphor-icons/vue';

type Saved = {
    meta_title: string | null;
    meta_title_pl: string | null;
    meta_description: string | null;
    meta_description_pl: string | null;
    keywords: string | null;
    og_image: string | null;
};
type Page = {
    key: string;
    group: string;
    label: string;
    path: string | null;
    hint: string;
    auto: Partial<Omit<Saved, 'og_image'>> | null;
    saved: Saved | null;
};

const props = defineProps<{ pages: Page[]; siteUrl: string }>();

/* ---------- list ---------- */
const query = ref('');
const filter = ref<'all' | 'todo' | 'done'>('all');
const current = ref<string>(props.pages[0]?.key ?? '');

const isDone = (p: Page) =>
    !!p.saved?.meta_title && !!p.saved?.meta_description;
const doneCount = computed(() => props.pages.filter(isDone).length);
const todoCount = computed(() => props.pages.length - doneCount.value);
const percent = computed(() =>
    props.pages.length
        ? Math.round((doneCount.value / props.pages.length) * 100)
        : 0,
);

const visible = computed(() => {
    const q = query.value.trim().toLowerCase();
    return props.pages.filter((p) => {
        if (filter.value === 'todo' && isDone(p)) return false;
        if (filter.value === 'done' && !isDone(p)) return false;
        if (!q) return true;
        return `${p.label} ${p.path ?? ''} ${p.group}`
            .toLowerCase()
            .includes(q);
    });
});
const groups = computed(() => {
    const map = new Map<string, Page[]>();
    for (const p of visible.value) {
        if (!map.has(p.group)) map.set(p.group, []);
        map.get(p.group)!.push(p);
    }
    return [...map.entries()];
});
const page = computed(
    () => props.pages.find((p) => p.key === current.value) ?? null,
);

const status = (p: Page) => {
    if (isDone(p)) return { text: 'Written by you', tone: 'good' };
    if (p.auto) return { text: 'Automatic', tone: 'info' };
    return { text: 'Not written yet', tone: 'warn' };
};

/* ---------- editor ---------- */
const lang = ref<'en' | 'pl'>('en');
const form = useForm({
    page_key: '',
    meta_title: '',
    meta_title_pl: '',
    meta_description: '',
    meta_description_pl: '',
    keywords: '',
    og_image: '',
});

const load = () => {
    const p = page.value;
    form.clearErrors();
    Object.assign(form, {
        page_key: p?.key ?? '',
        meta_title: p?.saved?.meta_title ?? '',
        meta_title_pl: p?.saved?.meta_title_pl ?? '',
        meta_description: p?.saved?.meta_description ?? '',
        meta_description_pl: p?.saved?.meta_description_pl ?? '',
        keywords: p?.saved?.keywords ?? '',
        og_image: p?.saved?.og_image ?? '',
    });
    form.defaults();
};
load();
watch(() => props.pages, load);

const pick = (key: string) => {
    if (key === current.value) return;
    if (
        form.isDirty &&
        !window.confirm(
            'You have unsaved changes on this page. Leave without saving?',
        )
    )
        return;
    current.value = key;
    lang.value = 'en';
    load();
};

const title = computed({
    get: () => (lang.value === 'en' ? form.meta_title : form.meta_title_pl),
    set: (v: string) =>
        lang.value === 'en' ? (form.meta_title = v) : (form.meta_title_pl = v),
});
const description = computed({
    get: () =>
        lang.value === 'en' ? form.meta_description : form.meta_description_pl,
    set: (v: string) =>
        lang.value === 'en'
            ? (form.meta_description = v)
            : (form.meta_description_pl = v),
});

// What Google would show right now (falls back to the automatic text)
const shownTitle = computed(
    () =>
        title.value ||
        (lang.value === 'en'
            ? page.value?.auto?.meta_title
            : page.value?.auto?.meta_title_pl) ||
        'Page title',
);
const shownDesc = computed(
    () =>
        description.value ||
        (lang.value === 'en'
            ? page.value?.auto?.meta_description
            : page.value?.auto?.meta_description_pl) ||
        'Write a short description. This is the text under the title on Google.',
);
const host = computed(() => props.siteUrl.replace(/^https?:\/\//, ''));
const crumbs = computed(() => {
    const path = (page.value?.path ?? '').split('/').filter(Boolean);
    return [host.value, ...path].join(' › ');
});
const liveHref = computed(() =>
    page.value?.path ? props.siteUrl + page.value.path : null,
);

type Meter = {
    pct: number;
    tone: 'good' | 'warn' | 'bad' | 'idle';
    text: string;
};
const meter = (len: number, min: number, max: number, noun: string): Meter => {
    if (!len) return { pct: 0, tone: 'idle', text: `Write a ${noun}.` };
    const pct = Math.min(100, (len / max) * 100);
    if (len < min)
        return {
            pct,
            tone: 'warn',
            text: `A bit short. Aim for ${min}–${max} characters.`,
        };
    if (len > max)
        return {
            pct: 100,
            tone: 'bad',
            text: `Too long, Google will cut it off after ${max}.`,
        };
    return { pct, tone: 'good', text: 'Great length.' };
};
const titleMeter = computed(() => meter(title.value.length, 30, 60, 'title'));
const descMeter = computed(() =>
    meter(description.value.length, 70, 160, 'description'),
);

const checks = computed(() => [
    {
        ok: form.meta_title.length >= 30 && form.meta_title.length <= 60,
        text: 'English title has a good length',
    },
    {
        ok:
            form.meta_description.length >= 70 &&
            form.meta_description.length <= 160,
        text: 'English description has a good length',
    },
    {
        ok: !!form.meta_title_pl && !!form.meta_description_pl,
        text: 'Polish text is written',
    },
    {
        ok: !!form.og_image,
        text: 'A picture is set for WhatsApp / Facebook shares',
    },
]);

const useAuto = () => {
    if (!page.value?.auto) return;
    form.meta_title = page.value.auto.meta_title ?? '';
    form.meta_description = (page.value.auto.meta_description || '').slice(
        0,
        160,
    );
    lang.value = 'en';
};
const save = () =>
    form.post('/admin/seo', {
        preserveScroll: true,
        onSuccess: () => form.defaults(),
    });
const reset = () => {
    const p = page.value;
    if (!p?.saved) return;
    if (
        window.confirm(
            p.auto
                ? `Remove your text for "${p.label}" and go back to the automatic text?`
                : `Remove your text for "${p.label}"?`,
        )
    )
        router.delete('/admin/seo', {
            data: { page_key: p.key },
            preserveScroll: true,
        });
};
</script>

<template>
    <Head title="SEO" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Website</span>
            <h1 class="a-title">How your pages look on Google</h1>
            <p class="a-sub">
                Write the title and short description people see in Google
                results and when your link is shared. New categories, packages
                and worksheets appear in this list
                <strong>automatically</strong>.
            </p>
        </div>
    </div>

    <!-- Progress -->
    <section class="sq-progress a-card">
        <div class="sq-progress-text">
            <strong
                >{{ doneCount }} of {{ pages.length }} pages are written</strong
            >
            <span>
                {{
                    todoCount
                        ? `${todoCount} still use the automatic or default text.`
                        : 'Everything is written. Well done!'
                }}
            </span>
        </div>
        <div
            class="sq-bar"
            role="progressbar"
            :aria-valuenow="percent"
            aria-valuemin="0"
            aria-valuemax="100"
        >
            <span :style="{ width: percent + '%' }"></span>
        </div>
        <b>{{ percent }}%</b>
    </section>

    <div class="sq-grid">
        <!-- Page list -->
        <aside class="sq-list a-card">
            <div class="sq-search">
                <PhMagnifyingGlass />
                <input
                    v-model="query"
                    type="search"
                    placeholder="Find a page…"
                    aria-label="Find a page"
                />
            </div>
            <div class="sq-filters" role="group">
                <button
                    type="button"
                    :class="{ on: filter === 'all' }"
                    @click="filter = 'all'"
                >
                    All
                </button>
                <button
                    type="button"
                    :class="{ on: filter === 'todo' }"
                    @click="filter = 'todo'"
                >
                    To Do <span>{{ todoCount }}</span>
                </button>
                <button
                    type="button"
                    :class="{ on: filter === 'done' }"
                    @click="filter = 'done'"
                >
                    Done <span>{{ doneCount }}</span>
                </button>
            </div>

            <div class="sq-scroll">
                <p v-if="!visible.length" class="sq-none">No pages match.</p>
                <section
                    v-for="[group, items] in groups"
                    :key="group"
                    class="sq-group"
                >
                    <h3>
                        {{ group }} <span>{{ items.length }}</span>
                    </h3>
                    <button
                        v-for="p in items"
                        :key="p.key"
                        type="button"
                        class="sq-item"
                        :class="{ on: current === p.key }"
                        @click="pick(p.key)"
                    >
                        <span class="sq-dot" :class="status(p).tone"></span>
                        <span class="sq-item-text">
                            <strong>{{ p.label }}</strong>
                            <small>{{ p.path ?? 'Page removed' }}</small>
                        </span>
                        <span class="a-pill" :class="status(p).tone">{{
                            status(p).text
                        }}</span>
                    </button>
                </section>
            </div>
        </aside>

        <!-- Editor -->
        <section v-if="page" class="sq-editor a-card">
            <header class="sq-editor-head">
                <div>
                    <h2>{{ page.label }}</h2>
                    <p>{{ page.hint }}</p>
                </div>
                <a
                    v-if="liveHref"
                    :href="liveHref"
                    target="_blank"
                    rel="noopener"
                    class="a-btn sm"
                >
                    <PhArrowSquareOut /> View Page
                </a>
            </header>

            <div class="sq-lang" role="tablist" aria-label="Language">
                <button
                    type="button"
                    role="tab"
                    :aria-selected="lang === 'en'"
                    :class="{ on: lang === 'en' }"
                    @click="lang = 'en'"
                >
                    English
                </button>
                <button
                    type="button"
                    role="tab"
                    :aria-selected="lang === 'pl'"
                    :class="{ on: lang === 'pl' }"
                    @click="lang = 'pl'"
                >
                    Polski
                </button>
            </div>

            <!-- Google preview -->
            <div class="sq-google" aria-label="How it looks on Google">
                <span class="sq-google-label">How it looks on Google</span>
                <div class="sq-serp">
                    <div class="sq-serp-site">
                        <i>EM</i>
                        <span>
                            <b>English Mama</b>
                            <small>{{ crumbs }}</small>
                        </span>
                    </div>
                    <div class="sq-serp-title">{{ shownTitle }}</div>
                    <div class="sq-serp-desc">{{ shownDesc }}</div>
                </div>
                <p
                    v-if="page.auto && !form.meta_title && lang === 'en'"
                    class="sq-auto"
                >
                    <PhMagicWand weight="duotone" /> No text written yet, so
                    Google currently gets the automatic text above.
                    <button type="button" @click="useAuto">
                        Use it as a starting point
                    </button>
                </p>
            </div>

            <form class="sq-form" @submit.prevent="save">
                <div class="sq-field">
                    <label for="sq-title">
                        Page title <em v-if="lang === 'en'">Required</em>
                    </label>
                    <input
                        id="sq-title"
                        v-model="title"
                        class="a-input"
                        maxlength="150"
                        :required="lang === 'en'"
                        :placeholder="
                            lang === 'en'
                                ? 'e.g. English Lessons for Polish Speakers in the UK | English Mama'
                                : 'np. Lekcje angielskiego dla Polaków w UK | English Mama'
                        "
                    />
                    <div class="sq-meter" :class="titleMeter.tone">
                        <span :style="{ width: titleMeter.pct + '%' }"></span>
                    </div>
                    <small :class="titleMeter.tone"
                        >{{ title.length }} characters ·
                        {{ titleMeter.text }}</small
                    >
                    <span v-if="form.errors.meta_title" class="a-error">{{
                        form.errors.meta_title
                    }}</span>
                </div>

                <div class="sq-field">
                    <label for="sq-desc">
                        Short description <em v-if="lang === 'en'">Required</em>
                    </label>
                    <textarea
                        id="sq-desc"
                        v-model="description"
                        class="a-input"
                        rows="3"
                        maxlength="300"
                        :required="lang === 'en'"
                        :placeholder="
                            lang === 'en'
                                ? 'One or two sentences about what people will find on this page.'
                                : 'Jedno lub dwa zdania o tym, co znajdą na tej stronie.'
                        "
                    ></textarea>
                    <div class="sq-meter" :class="descMeter.tone">
                        <span :style="{ width: descMeter.pct + '%' }"></span>
                    </div>
                    <small :class="descMeter.tone"
                        >{{ description.length }} characters ·
                        {{ descMeter.text }}</small
                    >
                    <span v-if="form.errors.meta_description" class="a-error">{{
                        form.errors.meta_description
                    }}</span>
                </div>

                <div class="sq-two">
                    <div class="sq-field">
                        <label for="sq-kw"
                            >Search words <em>Optional</em></label
                        >
                        <input
                            id="sq-kw"
                            v-model="form.keywords"
                            class="a-input"
                            :placeholder="
                                page?.auto?.keywords ??
                                'angielski online dla Polaków'
                            "
                        />
                        <small
                            >Leave empty to use the grey words. Separate your
                            own with commas.</small
                        >
                    </div>
                    <div class="sq-field">
                        <label for="sq-og"
                            ><PhImage /> Picture for sharing
                            <em>Optional</em></label
                        >
                        <input
                            id="sq-og"
                            v-model="form.og_image"
                            class="a-input"
                            placeholder="https://…"
                        />
                        <small
                            >Shown when the link is sent on WhatsApp, Facebook
                            or Instagram.</small
                        >
                    </div>
                </div>
                <img
                    v-if="form.og_image"
                    :src="form.og_image"
                    alt="Share picture preview"
                    class="sq-og"
                />

                <ul class="sq-checks">
                    <li v-for="c in checks" :key="c.text" :class="{ ok: c.ok }">
                        <PhCheckCircle
                            v-if="c.ok"
                            weight="fill"
                        /><PhWarningCircle v-else weight="duotone" />
                        {{ c.text }}
                    </li>
                </ul>

                <div class="sq-actions">
                    <button
                        type="submit"
                        class="a-btn primary"
                        :disabled="form.processing || !form.isDirty"
                    >
                        {{ form.processing ? 'Saving…' : 'Save Changes' }}
                    </button>
                    <span v-if="form.recentlySuccessful" class="sq-saved"
                        >✓ Saved</span
                    >
                    <span v-else-if="form.isDirty" class="sq-unsaved"
                        >You have unsaved changes</span
                    >
                    <button
                        v-if="page.saved"
                        type="button"
                        class="a-btn ghost danger sq-reset"
                        @click="reset"
                    >
                        {{
                            page.auto
                                ? 'Go Back to Automatic Text'
                                : 'Delete This Text'
                        }}
                    </button>
                </div>
            </form>
        </section>
    </div>
</template>

<style scoped>
.sq-progress {
    display: flex;
    align-items: center;
    gap: 18px;
    flex-wrap: wrap;
    margin-bottom: 16px;
    padding: 16px 20px;
}
.sq-progress-text {
    display: flex;
    flex-direction: column;
    min-width: 240px;
}
.sq-progress-text strong {
    font-size: 15px;
    color: var(--a-ink);
}
.sq-progress-text span {
    font-size: 13px;
    color: var(--a-muted);
}
.sq-bar {
    flex: 1;
    min-width: 160px;
    height: 10px;
    border-radius: 999px;
    background: var(--a-surface-2);
    overflow: hidden;
}
.sq-bar span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--a-pink), var(--a-yellow));
    transition: width 0.4s var(--a-ease);
}
.sq-progress b {
    font-size: 18px;
    color: var(--a-pink-ink);
}

.sq-grid {
    display: grid;
    grid-template-columns: 340px minmax(0, 1fr);
    gap: 16px;
    align-items: start;
}
.sq-list {
    position: sticky;
    top: 84px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 14px;
    max-height: calc(100vh - 110px);
}
.sq-search {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 12px;
    border-radius: 12px;
    border: 1px solid var(--a-line-strong);
    background: var(--a-surface);
}
.sq-search:focus-within {
    border-color: var(--a-pink);
    box-shadow: 0 0 0 3px var(--a-pink-soft);
}
.sq-search svg {
    flex: none;
    color: var(--a-muted);
}
.sq-search input {
    flex: 1;
    min-width: 0;
    padding: 10px 0;
    border: 0;
    outline: 0;
    background: transparent;
    font: inherit;
    font-size: 14px;
    color: var(--a-ink);
}
.sq-filters {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
    padding: 4px;
    border-radius: 12px;
    background: var(--a-surface-2);
}
.sq-filters button {
    padding: 7px 4px;
    border: 0;
    border-radius: 9px;
    background: transparent;
    font: inherit;
    font-size: 12.5px;
    font-weight: 800;
    color: var(--a-muted);
    cursor: pointer;
}
.sq-filters button span {
    margin-left: 3px;
    font-size: 11px;
    opacity: 0.8;
}
.sq-filters button.on {
    background: var(--a-surface);
    color: var(--a-pink-ink);
    box-shadow: var(--a-shadow);
}
.sq-scroll {
    overflow-y: auto;
    margin: 0 -6px;
    padding: 0 6px;
}
.sq-none {
    padding: 20px 8px;
    text-align: center;
    color: var(--a-muted);
    font-size: 13px;
}
.sq-group + .sq-group {
    margin-top: 12px;
}
.sq-group h3 {
    display: flex;
    justify-content: space-between;
    margin: 0 0 4px;
    padding: 0 6px;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--a-muted);
}
.sq-item {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 9px 10px;
    border: 0;
    border-radius: 12px;
    background: transparent;
    font: inherit;
    text-align: left;
    color: inherit;
    cursor: pointer;
    transition: background-color 0.15s;
}
.sq-item:hover {
    background: var(--a-surface-2);
}
.sq-item.on {
    background: var(--a-pink-soft);
    box-shadow: inset 3px 0 0 var(--a-pink);
}
.sq-dot {
    flex: none;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--a-line-strong);
}
.sq-dot.good {
    background: var(--a-good);
}
.sq-dot.warn {
    background: #f0a30a;
}
.sq-dot.info {
    background: var(--a-info);
}
.sq-item-text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
}
.sq-item-text strong {
    font-size: 13.5px;
    color: var(--a-ink);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.sq-item-text small {
    font-size: 11.5px;
    color: var(--a-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.sq-item .a-pill {
    flex: none;
    font-size: 10.5px;
}

.sq-editor {
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 24px;
}
.sq-editor-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
}
.sq-editor-head h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 800;
    color: var(--a-ink);
}
.sq-editor-head p {
    margin: 3px 0 0;
    font-size: 13px;
    color: var(--a-muted);
}
.sq-lang {
    display: inline-flex;
    align-self: flex-start;
    gap: 4px;
    padding: 4px;
    border-radius: 12px;
    background: var(--a-surface-2);
    border: 1px solid var(--a-line);
}
.sq-lang button {
    padding: 8px 18px;
    border: 0;
    border-radius: 9px;
    background: transparent;
    font: inherit;
    font-size: 13px;
    font-weight: 800;
    color: var(--a-muted);
    cursor: pointer;
}
.sq-lang button.on {
    background: var(--a-surface);
    color: var(--a-pink-ink);
    box-shadow: var(--a-shadow);
}

.sq-google {
    padding: 16px 18px;
    border-radius: 16px;
    background: var(--a-surface-2);
    border: 1px solid var(--a-line);
}
.sq-google-label {
    display: block;
    margin-bottom: 10px;
    font-size: 11.5px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--a-muted);
}
.sq-serp {
    padding: 14px 16px;
    border-radius: 12px;
    background: #fff;
    font-family: Arial, Helvetica, sans-serif;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}
.sq-serp-site {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 4px;
}
.sq-serp-site i {
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    font-size: 10px;
    font-style: normal;
    font-weight: 800;
    color: #fff;
    background: var(--a-pink);
}
.sq-serp-site span {
    display: flex;
    flex-direction: column;
    line-height: 1.2;
    min-width: 0;
}
.sq-serp-site b {
    font-size: 13px;
    font-weight: 400;
    color: #202124;
}
.sq-serp-site small {
    font-size: 11.5px;
    color: #4d5156;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.sq-serp-title {
    font-size: 20px;
    line-height: 1.3;
    color: #1a0dab;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
}
.sq-serp-desc {
    margin-top: 3px;
    font-size: 14px;
    line-height: 1.5;
    color: #4d5156;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
}
.sq-auto {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin: 12px 0 0;
    font-size: 12.5px;
    color: var(--a-ink-2);
}
.sq-auto svg {
    color: var(--a-pink);
}
.sq-auto button {
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    font-weight: 800;
    color: var(--a-pink);
    text-decoration: underline;
    cursor: pointer;
}

.sq-form {
    display: flex;
    flex-direction: column;
    gap: 18px;
}
.sq-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}
.sq-field > label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    font-weight: 800;
    color: var(--a-ink-2);
}
.sq-field > label em {
    margin-left: auto;
    font-size: 11px;
    font-style: normal;
    font-weight: 700;
    color: var(--a-muted);
}
.sq-field small {
    font-size: 12px;
    color: var(--a-muted);
}
.sq-field small.good {
    color: var(--a-good);
}
.sq-field small.warn {
    color: var(--a-warn);
}
.sq-field small.bad {
    color: var(--a-bad);
}
.sq-meter {
    height: 5px;
    border-radius: 999px;
    background: var(--a-surface-2);
    overflow: hidden;
}
.sq-meter span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--a-line-strong);
    transition:
        width 0.2s,
        background-color 0.2s;
}
.sq-meter.good span {
    background: var(--a-good);
}
.sq-meter.warn span {
    background: #f0a30a;
}
.sq-meter.bad span {
    background: var(--a-bad);
}
.sq-two {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
}
.sq-og {
    max-width: 280px;
    border-radius: 12px;
    border: 1px solid var(--a-line);
}
.sq-checks {
    list-style: none;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px 16px;
    margin: 0;
    padding: 14px 16px;
    border-radius: 14px;
    background: var(--a-surface-2);
}
.sq-checks li {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--a-muted);
}
.sq-checks li svg {
    flex: none;
    width: 18px;
    height: 18px;
    color: #f0a30a;
}
.sq-checks li.ok {
    color: var(--a-ink-2);
}
.sq-checks li.ok svg {
    color: var(--a-good);
}
.sq-actions {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
}
.sq-saved {
    font-size: 13px;
    font-weight: 700;
    color: var(--a-good);
}
.sq-unsaved {
    font-size: 13px;
    color: var(--a-warn);
}
.sq-reset {
    margin-left: auto;
}

@media (max-width: 1000px) {
    .sq-grid {
        grid-template-columns: 1fr;
    }
    .sq-list {
        position: static;
        max-height: 420px;
    }
}
@media (max-width: 640px) {
    .sq-two,
    .sq-checks {
        grid-template-columns: 1fr;
    }
}
</style>
