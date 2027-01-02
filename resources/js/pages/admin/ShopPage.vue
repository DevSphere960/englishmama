<script setup lang="ts">
import { Head, router } from '@inertiajs/vue3';
import {
    PhArrowCounterClockwise,
    PhCheckCircle,
    PhPlus,
    PhTrash,
} from '@phosphor-icons/vue';
import { reactive, ref } from 'vue';

type Text = { en: string; pl: string };
type Content = {
    hero: Record<'eyebrow' | 'title' | 'highlight' | 'description', Text>;
    lessons: Record<'title' | 'description', Text>;
    pdfs: Record<'title' | 'description', Text>;
    promises: Array<{ title: Text; text: Text }>;
    nudge: Record<'title' | 'text' | 'button', Text>;
    faq_title: Text;
    faq: Array<{ q: Text; a: Text }>;
    cta: Record<'title' | 'text' | 'button', Text>;
};

const props = defineProps<{ content: Content; defaults: Content }>();
const form = reactive<Content>(JSON.parse(JSON.stringify(props.content)));
const saving = ref(false);
const saved = ref(false);

const blank = (): Text => ({ en: '', pl: '' });
const addPromise = () =>
    form.promises.length < 6 &&
    form.promises.push({ title: blank(), text: blank() });
const addFaq = () =>
    form.faq.length < 12 && form.faq.push({ q: blank(), a: blank() });

const save = () => {
    saving.value = true;
    router.post('/admin/shop-page', form as any, {
        preserveScroll: true,
        onSuccess: () => {
            saved.value = true;
            setTimeout(() => (saved.value = false), 2500);
        },
        onFinish: () => (saving.value = false),
    });
};
const reset = () => {
    if (
        confirm(
            'Go back to the starter text? Your changes on this page will be lost.',
        )
    ) {
        router.post(
            '/admin/shop-page/reset',
            {},
            { preserveScroll: true, onSuccess: () => location.reload() },
        );
    }
};
</script>

<template>
    <Head title="Shop Page Text" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Website</span>
            <h1 class="a-title">Shop Page Text</h1>
            <p class="a-sub">
                Everything written on the Packages &amp; Shop page. Change it
                here and it updates on the website. Prices, plans and PDFs come
                from Packages and Worksheets, so they are never typed here.
            </p>
        </div>
        <div class="a-head-actions">
            <a href="/shop" target="_blank" rel="noopener" class="a-btn"
                >View Page</a
            >
            <button type="button" class="a-btn" @click="reset">
                <PhArrowCounterClockwise /> Starter Text
            </button>
            <button
                type="button"
                class="a-btn primary"
                :disabled="saving"
                @click="save"
            >
                <PhCheckCircle v-if="saved" weight="fill" />
                {{ saving ? 'Saving…' : saved ? 'Saved' : 'Save Changes' }}
            </button>
        </div>
    </div>

    <p class="sp-note">
        Each text has an English and a Polish box. If you leave one empty, the
        starter text is used.
    </p>

    <!-- Top of the page -->
    <section class="a-card sp-card">
        <h2 class="a-card-title">Top Of The Page</h2>
        <div
            v-for="f in [
                ['eyebrow', 'Small Line Above The Title'],
                ['title', 'Title (First Part)'],
                ['highlight', 'Title (Highlighted Part)'],
                ['description', 'Short Introduction'],
            ]"
            :key="f[0]"
            class="sp-pair"
        >
            <label>{{ f[1] }}</label>
            <textarea
                v-if="f[0] === 'description'"
                v-model="(form.hero as any)[f[0]].en"
                class="a-input"
                rows="2"
                placeholder="English"
            ></textarea>
            <input
                v-else
                v-model="(form.hero as any)[f[0]].en"
                class="a-input"
                placeholder="English"
            />
            <textarea
                v-if="f[0] === 'description'"
                v-model="(form.hero as any)[f[0]].pl"
                class="a-input"
                rows="2"
                placeholder="Polski"
            ></textarea>
            <input
                v-else
                v-model="(form.hero as any)[f[0]].pl"
                class="a-input"
                placeholder="Polski"
            />
        </div>
    </section>

    <!-- Section titles -->
    <section class="a-card sp-card">
        <h2 class="a-card-title">Section Headings</h2>
        <template
            v-for="blk in [
                ['lessons', 'Lesson Packages Section'],
                ['pdfs', 'PDF Section'],
            ]"
            :key="blk[0]"
        >
            <h3 class="sp-sub">{{ blk[1] }}</h3>
            <div
                v-for="f in [
                    ['title', 'Heading'],
                    ['description', 'Short Text'],
                ]"
                :key="f[0]"
                class="sp-pair"
            >
                <label>{{ f[1] }}</label>
                <input
                    v-model="(form as any)[blk[0]][f[0]].en"
                    class="a-input"
                    placeholder="English"
                />
                <input
                    v-model="(form as any)[blk[0]][f[0]].pl"
                    class="a-input"
                    placeholder="Polski"
                />
            </div>
        </template>
    </section>

    <!-- Promises -->
    <section class="a-card sp-card">
        <div class="sp-head">
            <div>
                <h2 class="a-card-title">Promises Line</h2>
                <p class="a-card-sub">
                    Short reasons to trust you, shown under the search. Up to 6.
                </p>
            </div>
            <button
                type="button"
                class="a-btn sm"
                :disabled="form.promises.length >= 6"
                @click="addPromise"
            >
                <PhPlus /> Add Promise
            </button>
        </div>
        <div v-for="(p, i) in form.promises" :key="i" class="sp-item">
            <div class="sp-grid">
                <input
                    v-model="p.title.en"
                    class="a-input"
                    placeholder="Heading (English)"
                    maxlength="50"
                />
                <input
                    v-model="p.title.pl"
                    class="a-input"
                    placeholder="Nagłówek (Polski)"
                    maxlength="50"
                />
                <input
                    v-model="p.text.en"
                    class="a-input"
                    placeholder="Small text (English)"
                    maxlength="70"
                />
                <input
                    v-model="p.text.pl"
                    class="a-input"
                    placeholder="Mały tekst (Polski)"
                    maxlength="70"
                />
            </div>
            <button
                type="button"
                class="a-btn ghost sm icon danger"
                aria-label="Remove promise"
                @click="form.promises.splice(i, 1)"
            >
                <PhTrash />
            </button>
        </div>
        <p v-if="!form.promises.length" class="sp-empty">
            No promises. This line is hidden on the page.
        </p>
    </section>

    <!-- Nudge -->
    <section class="a-card sp-card">
        <h2 class="a-card-title">"Not Sure?" Box</h2>
        <p class="a-card-sub">
            Shown under the lesson plans. The button goes to the free
            consultation page.
        </p>
        <div
            v-for="f in [
                ['title', 'Heading'],
                ['text', 'Text'],
                ['button', 'Button'],
            ]"
            :key="f[0]"
            class="sp-pair"
        >
            <label>{{ f[1] }}</label>
            <input
                v-model="(form.nudge as any)[f[0]].en"
                class="a-input"
                placeholder="English"
            />
            <input
                v-model="(form.nudge as any)[f[0]].pl"
                class="a-input"
                placeholder="Polski"
            />
        </div>
    </section>

    <!-- FAQ -->
    <section class="a-card sp-card">
        <div class="sp-head">
            <div>
                <h2 class="a-card-title">Questions &amp; Answers</h2>
                <p class="a-card-sub">
                    The questions people ask before buying. Up to 12.
                </p>
            </div>
            <button
                type="button"
                class="a-btn sm"
                :disabled="form.faq.length >= 12"
                @click="addFaq"
            >
                <PhPlus /> Add Question
            </button>
        </div>
        <div class="sp-pair">
            <label>Section Heading</label>
            <input
                v-model="form.faq_title.en"
                class="a-input"
                placeholder="English"
            />
            <input
                v-model="form.faq_title.pl"
                class="a-input"
                placeholder="Polski"
            />
        </div>
        <div v-for="(q, i) in form.faq" :key="i" class="sp-item">
            <div class="sp-grid">
                <input
                    v-model="q.q.en"
                    class="a-input"
                    placeholder="Question (English)"
                    maxlength="160"
                />
                <input
                    v-model="q.q.pl"
                    class="a-input"
                    placeholder="Pytanie (Polski)"
                    maxlength="160"
                />
                <textarea
                    v-model="q.a.en"
                    class="a-input"
                    rows="3"
                    placeholder="Answer (English)"
                    maxlength="900"
                ></textarea>
                <textarea
                    v-model="q.a.pl"
                    class="a-input"
                    rows="3"
                    placeholder="Odpowiedź (Polski)"
                    maxlength="900"
                ></textarea>
            </div>
            <button
                type="button"
                class="a-btn ghost sm icon danger"
                aria-label="Remove question"
                @click="form.faq.splice(i, 1)"
            >
                <PhTrash />
            </button>
        </div>
        <p v-if="!form.faq.length" class="sp-empty">
            No questions. This section is hidden on the page.
        </p>
    </section>

    <!-- CTA -->
    <section class="a-card sp-card">
        <h2 class="a-card-title">Bottom Banner</h2>
        <p class="a-card-sub">The big pink banner at the end of the page.</p>
        <div
            v-for="f in [
                ['title', 'Heading'],
                ['text', 'Text'],
                ['button', 'Button'],
            ]"
            :key="f[0]"
            class="sp-pair"
        >
            <label>{{ f[1] }}</label>
            <input
                v-model="(form.cta as any)[f[0]].en"
                class="a-input"
                placeholder="English"
            />
            <input
                v-model="(form.cta as any)[f[0]].pl"
                class="a-input"
                placeholder="Polski"
            />
        </div>
    </section>

    <div class="sp-save">
        <button
            type="button"
            class="a-btn primary"
            :disabled="saving"
            @click="save"
        >
            <PhCheckCircle v-if="saved" weight="fill" />
            {{ saving ? 'Saving…' : saved ? 'Saved' : 'Save Changes' }}
        </button>
    </div>
</template>

<style scoped>
.sp-note {
    margin: 0 0 16px;
    padding: 12px 16px;
    border-radius: 14px;
    background: #fff7d6;
    font-size: 14px;
    font-weight: 600;
}
.sp-card {
    margin-bottom: 16px;
    padding: 22px 24px;
}
.sp-card .a-card-sub {
    margin: 2px 0 12px;
}
.sp-sub {
    margin: 18px 0 8px;
    font-size: 14px;
    font-weight: 800;
    color: var(--a-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
}
.sp-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 8px;
}
.sp-pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-top: 12px;
}
.sp-pair label {
    grid-column: 1 / -1;
    font-size: 13px;
    font-weight: 800;
}
.sp-pair textarea {
    resize: vertical;
}
.sp-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-top: 12px;
    padding: 14px;
    border: 1px solid var(--a-line);
    border-radius: 16px;
    background: var(--a-surface);
}
.sp-grid {
    display: grid;
    flex: 1;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
}
.sp-grid textarea {
    resize: vertical;
}
.sp-empty {
    margin: 12px 0 0;
    color: var(--a-muted);
    font-size: 14px;
}
.sp-save {
    position: sticky;
    bottom: 0;
    display: flex;
    justify-content: flex-end;
    padding: 14px 0;
}
@media (max-width: 720px) {
    .sp-pair,
    .sp-grid {
        grid-template-columns: 1fr;
    }
}
</style>
