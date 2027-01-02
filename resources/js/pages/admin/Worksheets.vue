<script setup lang="ts">
import { Head, router, useForm } from '@inertiajs/vue3';
import { computed, onBeforeUnmount, ref, onMounted } from 'vue';
import {
    PhArrowSquareOut,
    PhCheckCircle,
    PhFilePdf,
    PhImage,
    PhInfo,
    PhLink,
    PhLockSimple,
    PhPencilSimple,
    PhTextAlignLeft,
    PhTrash,
    PhUploadSimple,
    PhVideoCamera,
    PhPaintBrushBroad,
} from '@phosphor-icons/vue';
import AdmModal from '@/components/admin/AdmModal.vue';
import ThumbnailMaker from '@/components/admin/ThumbnailMaker.vue';
import { takeCover } from '@/lib/coverHandoff';
import FileUploader from '@/components/admin/FileUploader.vue';
import { money } from '@/lib/admin';

const props = defineProps<{
    materials: Array<Record<string, any>>;
    categories?: Array<Record<string, any>>;
    r2Configured?: boolean;
}>();

const categoryOptions = computed(() => {
    const map: Record<string, string> = {};
    for (const c of props.categories || []) {
        map[c.slug] = c.name;
    }
    return map;
});
const customCategoryMode = ref(false);
const LEVELS = ['A1–A2', 'A2–B1', 'B1–B2', 'B2–C1', 'All levels'];

const blank = () => ({
    id: null as number | null,
    title: '',
    title_pl: '',
    category: props.categories?.[0]?.slug || 'vocabulary',
    level: 'B1–B2',
    type: 'PDF',
    price: 4.99 as number | string,
    storage_provider: 'local',
    file_url: '',
    pdf_file: null as File | null,
    trial_video_url: '',
    trial_video_file: null as File | null,
    preview_image: '',
    preview_image_file: null as File | null,
    description: '',
    description_pl: '',
    free_preview_text: '',
    locked_content_summary: '',
});

const form = useForm(blank());
const open = ref(false);
const busy = ref(0);
const session = ref(0);

/** Where the main file comes from: uploaded from the computer, or a web link */
const source = ref<'upload' | 'link'>('upload');
const thumbPreview = ref('');
const setCover = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0] ?? null;
    form.preview_image_file = file;
    if (thumbPreview.value) URL.revokeObjectURL(thumbPreview.value);
    thumbPreview.value = file ? URL.createObjectURL(file) : '';
};
const coverSrc = computed(() => thumbPreview.value || form.preview_image);
const maker = ref(false);
const madeCover = (file: File) => {
    form.preview_image_file = file;
    if (thumbPreview.value) URL.revokeObjectURL(thumbPreview.value);
    thumbPreview.value = URL.createObjectURL(file);
    maker.value = false;
};
const clearCover = () => {
    form.preview_image_file = null;
    form.preview_image = '';
    if (thumbPreview.value) URL.revokeObjectURL(thumbPreview.value);
    thumbPreview.value = '';
};
onBeforeUnmount(
    () => thumbPreview.value && URL.revokeObjectURL(thumbPreview.value),
);
const categoryLabel = computed(
    () => categoryOptions.value[form.category] || form.category,
);
const priceLabel = computed(() =>
    Number(form.price) === 0 ? 'Free' : money(Number(form.price) || 0),
);

const edit = (m?: Record<string, any>) => {
    session.value++;
    clearCover();
    source.value =
        m?.file_url &&
        /^https?:\/\//.test(m.file_url) &&
        !m.file_url.includes('/storage/')
            ? 'link'
            : 'upload';
    form.clearErrors();
    form.defaults(blank());
    form.reset();
    customCategoryMode.value = false;
    if (m)
        Object.assign(
            form,
            Object.fromEntries(
                Object.keys(blank()).map((k) => [
                    k,
                    m[k] ?? (blank() as any)[k],
                ]),
            ),
        );
    open.value = true;
};

const save = () =>
    form.post('/admin/materials', {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => (open.value = false),
    });
const remove = (m: Record<string, any>) => {
    if (window.confirm(`Delete "${m.title}"?`))
        router.delete(`/admin/materials/${m.id}`, { preserveScroll: true });
};

// A cover made on the Cover Maker page arrives here, with a new form already open.
onMounted(async () => {
    const f = await takeCover();
    if (!f) return;
    edit();
    madeCover(f);
});
</script>

<template>
    <Head title="Worksheets" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Content</span>
            <h1 class="a-title">Worksheets</h1>
            <p class="a-sub">
                PDF guides and audio. Students read the free preview, then buy
                the full file with PayPal or card.
            </p>
        </div>
        <div class="a-head-actions">
            <button type="button" class="a-btn primary" @click="edit()">
                + Add Worksheet
            </button>
        </div>
    </div>

    <section class="a-card flush">
        <div class="a-table-wrap">
            <table class="a-table">
                <thead>
                    <tr>
                        <th>Worksheet</th>
                        <th>Category</th>
                        <th>Level</th>
                        <th class="num">Price</th>
                        <th class="num">Downloads</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-if="!materials.length">
                        <td colspan="6">
                            <div class="a-empty">
                                <strong>No worksheets yet</strong>Add your first
                                PDF guide.
                            </div>
                        </td>
                    </tr>
                    <tr v-for="m in materials" :key="m.id">
                        <td>
                            <span class="a-strong">{{ m.title }}</span>
                            <div
                                class="a-dim"
                                style="
                                    max-width: 420px;
                                    overflow: hidden;
                                    text-overflow: ellipsis;
                                    white-space: nowrap;
                                "
                            >
                                {{ m.description }}
                            </div>
                        </td>
                        <td>{{ categoryOptions[m.category] || m.category }}</td>
                        <td>
                            <span class="a-pill">{{ m.level }}</span>
                        </td>
                        <td class="num">
                            <span
                                v-if="Number(m.price) === 0"
                                class="a-pill good"
                                >Free</span
                            ><span v-else class="a-strong">{{
                                money(m.price)
                            }}</span>
                        </td>
                        <td class="num">{{ m.downloads_count || 0 }}</td>
                        <td class="num" style="white-space: nowrap">
                            <a
                                :href="`/material/${m.slug}`"
                                target="_blank"
                                rel="noopener"
                                class="a-btn ghost sm icon"
                                :aria-label="`View ${m.title}`"
                                ><PhArrowSquareOut
                            /></a>
                            <button
                                type="button"
                                class="a-btn ghost sm icon"
                                :aria-label="`Edit ${m.title}`"
                                @click="edit(m)"
                            >
                                <PhPencilSimple />
                            </button>
                            <button
                                type="button"
                                class="a-btn ghost sm icon danger"
                                :aria-label="`Delete ${m.title}`"
                                @click="remove(m)"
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
        :title="form.id ? 'Edit worksheet' : 'Add worksheet'"
        wide
        xl
        @close="open = false"
    >
        <form id="mat-form" class="sf" @submit.prevent="save">
            <div class="sf-col">
                <!-- 1. About -->
                <section class="sf-section">
                    <header class="sf-head">
                        <span class="sf-step">1</span>
                        <div>
                            <h3>About the worksheet</h3>
                            <p>The name, topic and price students will see.</p>
                        </div>
                    </header>

                    <div class="sf-grid">
                        <div class="sf-field">
                            <label for="mt-t"
                                >Title <span class="sf-lang">EN</span>
                                <span class="sf-req">Required</span></label
                            >
                            <input
                                id="mt-t"
                                v-model="form.title"
                                class="a-input"
                                :class="{ 'sf-invalid': form.errors.title }"
                                placeholder="e.g. 50 Job Interview Phrases"
                                maxlength="150"
                                required
                            />
                            <span v-if="form.errors.title" class="a-error">{{
                                form.errors.title
                            }}</span>
                        </div>
                        <div class="sf-field">
                            <label for="mt-tp"
                                >Title <span class="sf-lang pl">PL</span></label
                            >
                            <input
                                id="mt-tp"
                                v-model="form.title_pl"
                                class="a-input"
                                placeholder="np. 50 zwrotów na rozmowę o pracę"
                                maxlength="150"
                            />
                        </div>
                    </div>

                    <div class="sf-grid three">
                        <div class="sf-field">
                            <label for="mt-cat">Category</label>
                            <select
                                v-if="!customCategoryMode"
                                id="mt-cat"
                                v-model="form.category"
                                class="a-input"
                            >
                                <option
                                    v-for="(l, k) in categoryOptions"
                                    :key="k"
                                    :value="k"
                                >
                                    {{ l }}
                                </option>
                            </select>
                            <input
                                v-else
                                id="mt-cat"
                                v-model="form.category"
                                class="a-input"
                                placeholder="Type the new category name"
                            />
                            <button
                                type="button"
                                class="sf-linkbtn"
                                @click="
                                    customCategoryMode = !customCategoryMode
                                "
                            >
                                {{
                                    customCategoryMode
                                        ? '← Choose an Existing Category'
                                        : '+ Add a New Category'
                                }}
                            </button>
                        </div>
                        <div class="sf-field">
                            <label for="mt-lvl">Level</label>
                            <select
                                id="mt-lvl"
                                v-model="form.level"
                                class="a-input"
                            >
                                <option v-for="l in LEVELS" :key="l" :value="l">
                                    {{ l }}
                                </option>
                            </select>
                        </div>
                        <div class="sf-field">
                            <label for="mt-price"
                                >Price (£)
                                <span class="sf-req">Required</span></label
                            >
                            <input
                                id="mt-price"
                                v-model="form.price"
                                type="number"
                                step="0.01"
                                min="0"
                                class="a-input"
                                required
                            />
                            <span class="sf-hint"
                                >Type 0 to give it away for free.</span
                            >
                        </div>
                    </div>
                </section>

                <!-- 2. Description -->
                <section class="sf-section">
                    <header class="sf-head">
                        <span class="sf-step">2</span>
                        <div>
                            <h3>Description</h3>
                            <p>
                                A few lines on what is inside and who it is for.
                            </p>
                        </div>
                    </header>
                    <div class="sf-field">
                        <label for="mt-d"
                            ><PhTextAlignLeft /> Description
                            <span class="sf-lang">EN</span>
                            <span class="sf-req">Required</span></label
                        >
                        <textarea
                            id="mt-d"
                            v-model="form.description"
                            class="a-input"
                            rows="3"
                            placeholder="What students will practise and learn"
                            required
                        ></textarea>
                        <span v-if="form.errors.description" class="a-error">{{
                            form.errors.description
                        }}</span>
                    </div>
                    <div class="sf-field">
                        <label for="mt-dp"
                            >Description
                            <span class="sf-lang pl">PL</span></label
                        >
                        <textarea
                            id="mt-dp"
                            v-model="form.description_pl"
                            class="a-input"
                            rows="3"
                            placeholder="Opis po polsku"
                        ></textarea>
                    </div>
                </section>
            </div>

            <div class="sf-col">
                <!-- 3. The file -->
                <section class="sf-section">
                    <header class="sf-head">
                        <span class="sf-step">3</span>
                        <div>
                            <h3>The worksheet file</h3>
                            <p>What students receive after they buy it.</p>
                        </div>
                    </header>

                    <div class="sf-tabs" role="tablist">
                        <button
                            type="button"
                            role="tab"
                            :aria-selected="source === 'upload'"
                            class="sf-tab"
                            :class="{ on: source === 'upload' }"
                            @click="source = 'upload'"
                        >
                            <PhUploadSimple /> Upload a File
                        </button>
                        <button
                            type="button"
                            role="tab"
                            :aria-selected="source === 'link'"
                            class="sf-tab"
                            :class="{ on: source === 'link' }"
                            @click="source = 'link'"
                        >
                            <PhLink /> Paste a Link
                        </button>
                    </div>

                    <div v-show="source === 'upload'" class="sf-pane">
                        <FileUploader
                            :key="session"
                            folder="materials/files"
                            accept=".pdf,.zip,.mp3,.mp4,.webm,.mov"
                            @uploaded="(url) => (form.file_url = url)"
                            @busy="(n) => (busy += n)"
                        />
                        <span class="sf-hint"
                            >PDF, ZIP, audio or video, up to 2 GB. Large files
                            upload in pieces, so keep this window open until it
                            finishes.</span
                        >
                        <div
                            v-if="
                                form.id && form.file_url && source === 'upload'
                            "
                            class="sf-current"
                        >
                            <PhCheckCircle weight="fill" /> A file is already
                            attached. Upload a new one only to replace it.
                        </div>
                        <div class="sf-field sf-store">
                            <label for="mt-store">Save the file to</label>
                            <select
                                id="mt-store"
                                v-model="form.storage_provider"
                                class="a-input"
                            >
                                <option value="local">Our server</option>
                                <option value="cloudflare">
                                    Cloudflare storage{{
                                        r2Configured
                                            ? ' (ready)'
                                            : ' (set up in Settings first)'
                                    }}
                                </option>
                            </select>
                        </div>
                    </div>

                    <div v-show="source === 'link'" class="sf-pane">
                        <div class="sf-field">
                            <label for="mt-file">Link to the file</label>
                            <input
                                id="mt-file"
                                v-model="form.file_url"
                                class="a-input"
                                placeholder="https://…"
                            />
                            <span class="sf-hint"
                                >Use this if the file is already online, for
                                example on Google Drive or Cloudflare.</span
                            >
                        </div>
                    </div>
                    <span v-if="form.errors.file_url" class="a-error">{{
                        form.errors.file_url
                    }}</span>
                </section>

                <!-- 4. Cover -->
                <section class="sf-section">
                    <header class="sf-head">
                        <span class="sf-step">4</span>
                        <div>
                            <h3>Cover picture</h3>
                            <p>Shown on the worksheet card in the shop.</p>
                        </div>
                    </header>

                    <div class="sf-cover">
                        <div class="ws-card" aria-hidden="true">
                            <div class="ws-card-img">
                                <img v-if="coverSrc" :src="coverSrc" alt="" />
                                <PhFilePdf v-else weight="duotone" />
                            </div>
                            <strong>{{
                                form.title || 'Worksheet title'
                            }}</strong>
                            <span>{{ categoryLabel }} · {{ form.level }}</span>
                            <b>{{ priceLabel }}</b>
                        </div>

                        <div class="sf-cover-fields">
                            <div class="sf-field">
                                <label for="mt-img-file"
                                    >Upload a picture</label
                                >
                                <input
                                    id="mt-img-file"
                                    type="file"
                                    accept="image/*"
                                    class="sf-file"
                                    @change="setCover"
                                />
                            </div>
                            <div class="sf-field">
                                <label for="mt-img"
                                    >Or paste a picture link
                                    <span class="sf-opt">Optional</span></label
                                >
                                <input
                                    id="mt-img"
                                    v-model="form.preview_image"
                                    class="a-input"
                                    placeholder="https://…"
                                />
                            </div>
                            <div class="sf-cover-btns">
                                <button
                                    type="button"
                                    class="a-btn sm"
                                    @click="maker = true"
                                >
                                    <PhPaintBrushBroad /> Make A Cover
                                </button>
                                <button
                                    v-if="coverSrc"
                                    type="button"
                                    class="sf-linkbtn"
                                    @click="clearCover"
                                >
                                    Remove Picture
                                </button>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            <!-- 5. Preview -->
            <section class="sf-section sf-full sf-extras">
                <header class="sf-head">
                    <span class="sf-step">5</span>
                    <div>
                        <h3>Free preview</h3>
                        <p>
                            What students can see before they buy. All optional.
                        </p>
                    </div>
                </header>

                <div class="sf-grid">
                    <div class="sf-field">
                        <label for="mt-free"
                            ><PhTextAlignLeft /> Free sample text
                            <span class="sf-opt">Optional</span></label
                        >
                        <textarea
                            id="mt-free"
                            v-model="form.free_preview_text"
                            class="a-input"
                            rows="3"
                            placeholder="Exercise 1 sample: the first 5 sentences and the vocabulary list…"
                        ></textarea>
                        <span class="sf-hint">Shown openly to everyone.</span>
                    </div>
                    <div class="sf-field">
                        <label for="mt-lock"
                            ><PhLockSimple /> What is locked
                            <span class="sf-opt">Optional</span></label
                        >
                        <textarea
                            id="mt-lock"
                            v-model="form.locked_content_summary"
                            class="a-input"
                            rows="3"
                            placeholder="Pages 2–15: 50 exercises, audio and answers…"
                        ></textarea>
                        <span class="sf-hint"
                            >Shown over the blurred part of the preview.</span
                        >
                    </div>
                </div>

                <div class="sf-field">
                    <label
                        ><PhVideoCamera /> Short teaser video
                        <span class="sf-opt">Optional</span></label
                    >
                    <FileUploader
                        :key="session"
                        folder="materials/trials"
                        accept=".mp4,.webm,.mov,.m4v"
                        @uploaded="(url) => (form.trial_video_url = url)"
                        @busy="(n) => (busy += n)"
                    />
                    <span class="sf-hint"
                        >A short clip that shows the worksheet in action.</span
                    >
                </div>
            </section>

            <div
                v-if="form.processing && form.progress"
                class="sf-progress sf-full"
            >
                <div class="sf-progress-top">
                    <span
                        >Saving to
                        {{
                            form.storage_provider === 'cloudflare'
                                ? 'Cloudflare'
                                : 'our server'
                        }}…</span
                    >
                    <span>{{ form.progress.percentage }}%</span>
                </div>
                <div class="sf-bar">
                    <span
                        :style="{ width: `${form.progress.percentage}%` }"
                    ></span>
                </div>
            </div>

            <p v-if="busy > 0" class="sf-note sf-full">
                <PhInfo /> Your file is still uploading. You can save as soon as
                it finishes.
            </p>
        </form>
        <template #foot>
            <button type="button" class="a-btn" @click="open = false">
                Cancel
            </button>
            <button
                type="submit"
                form="mat-form"
                class="a-btn primary"
                :disabled="form.processing || busy > 0"
            >
                {{
                    form.processing
                        ? 'Saving…'
                        : busy > 0
                          ? 'Uploading File…'
                          : form.id
                            ? 'Save Changes'
                            : 'Publish Worksheet'
                }}
            </button>
        </template>
    </AdmModal>

    <AdmModal :open="maker" title="Cover Maker" wide @close="maker = false">
        <ThumbnailMaker
            v-if="maker"
            mode="picker"
            :initial-text="form.title"
            @use="madeCover"
        />
    </AdmModal>
</template>

<style scoped>
.sf {
    display: grid;
    grid-template-columns: 1fr;
    gap: 14px;
    align-items: start;
}
.sf-col {
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
}
.sf textarea.a-input {
    min-height: 60px;
}
.sf-section.sf-extras {
    display: grid;
    grid-template-columns: 1fr;
    gap: 12px;
}
@media (min-width: 960px) {
    .sf-section.sf-extras {
        grid-template-columns: 1fr 1fr;
        align-items: end;
    }
    .sf-section.sf-extras > .sf-head {
        grid-column: 1 / -1;
    }
}
.sf-full {
    grid-column: 1 / -1;
}
@media (min-width: 960px) {
    .sf {
        grid-template-columns: 1fr 1fr;
        gap: 16px;
    }
}
.sf-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 14px 16px;
    border: 1px solid var(--a-line);
    border-radius: 16px;
    background: var(--a-surface);
}
.sf-head {
    display: flex;
    align-items: flex-start;
    gap: 12px;
}
.sf-step {
    flex: none;
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    font-size: 13px;
    font-weight: 800;
    color: #fff;
    background: linear-gradient(135deg, var(--a-pink), #ff5fa8);
    box-shadow: 0 6px 14px -6px var(--a-pink);
}
.sf-head h3 {
    margin: 0;
    font-size: 14.5px;
    font-weight: 800;
    color: var(--a-ink);
}
.sf-head p {
    margin: 2px 0 0;
    font-size: 12.5px;
    color: var(--a-muted);
}
.sf-types {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
}
.sf-type {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    padding: 10px 14px;
    text-align: left;
    border: 1.5px solid var(--a-line);
    border-radius: 14px;
    background: var(--a-surface-2);
    color: var(--a-ink);
    cursor: pointer;
    transition:
        border-color 0.2s,
        background-color 0.2s,
        box-shadow 0.2s,
        transform 0.2s var(--a-ease);
}
.sf-type:hover {
    transform: translateY(-2px);
    border-color: var(--a-line-strong);
}
.sf-type svg {
    width: 30px;
    height: 30px;
    margin-bottom: 6px;
    color: var(--a-muted);
}
.sf-type strong {
    font-size: 14px;
}
.sf-type span {
    font-size: 12px;
    color: var(--a-muted);
}
.sf-type.on {
    border-color: var(--a-pink);
    background: var(--a-pink-soft);
    box-shadow: 0 0 0 3px var(--a-pink-soft);
}
.sf-type.on svg {
    color: var(--a-pink);
}
.sf-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
}
.sf-grid-one {
    grid-template-columns: 1fr;
}
.sf-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}
.sf-field label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--a-ink-2);
}
.sf-field label svg {
    color: var(--a-muted);
}
.sf-lang {
    padding: 1px 6px;
    border-radius: 6px;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.04em;
    color: var(--a-info);
    background: var(--a-info-soft);
}
.sf-lang.pl {
    color: var(--a-pink-ink);
    background: var(--a-pink-soft);
}
.sf-req,
.sf-opt {
    margin-left: auto;
    font-size: 10.5px;
    font-weight: 700;
    color: var(--a-muted);
}
.sf-hint {
    font-size: 11.5px;
    line-height: 1.4;
    color: var(--a-muted);
}
.sf-invalid {
    border-color: var(--a-bad);
}
.sf-linkbtn {
    align-self: flex-start;
    padding: 0;
    border: 0;
    background: none;
    font-size: 12px;
    font-weight: 700;
    color: var(--a-pink);
    cursor: pointer;
}
.sf-linkbtn:hover {
    text-decoration: underline;
}
.sf-tabs {
    display: inline-flex;
    align-self: flex-start;
    gap: 4px;
    padding: 4px;
    border-radius: 12px;
    background: var(--a-surface-2);
    border: 1px solid var(--a-line);
}
.sf-tab {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 8px 14px;
    border: 0;
    border-radius: 9px;
    background: transparent;
    font-size: 13px;
    font-weight: 700;
    color: var(--a-muted);
    cursor: pointer;
    transition:
        background-color 0.2s,
        color 0.2s,
        box-shadow 0.2s;
}
.sf-tab.on {
    background: var(--a-surface);
    color: var(--a-pink-ink);
    box-shadow: var(--a-shadow);
}
.sf-pane {
    display: flex;
    flex-direction: column;
    gap: 10px;
}
.sf-store {
    max-width: 320px;
    margin-top: 4px;
}
.sf-current {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 12px;
    border-radius: 10px;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--a-good);
    background: var(--a-good-soft);
}
.sf-cover {
    display: grid;
    grid-template-columns: 150px 1fr;
    gap: 20px;
    align-items: center;
}
.sf-bubble-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 14px 8px;
    border-radius: 16px;
    background: linear-gradient(
        135deg,
        var(--a-pink-soft),
        var(--a-yellow-soft)
    );
    text-align: center;
}
.sf-bubble {
    width: 96px;
    height: 96px;
    padding: 4px;
    border-radius: 50%;
    background: linear-gradient(
        45deg,
        var(--a-yellow),
        var(--a-pink) 60%,
        #9b1fd1
    );
    box-shadow: 0 6px 16px rgba(224, 6, 122, 0.2);
}
.sf-bubble.trending {
    box-shadow:
        0 0 0 3px var(--a-surface),
        0 0 0 5px var(--a-pink),
        0 8px 20px rgba(224, 6, 122, 0.35);
}
.sf-bubble-inner {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    border: 3px solid #fff;
    background: var(--a-surface-2);
    overflow: hidden;
    color: var(--a-muted);
}
.sf-bubble-inner img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.sf-bubble-inner svg {
    width: 34px;
    height: 34px;
}
.sf-bubble-title {
    max-width: 130px;
    font-size: 12px;
    line-height: 1.25;
    color: var(--a-ink);
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
}
.sf-bubble-cat {
    font-size: 10.5px;
    color: var(--a-muted);
}
.sf-cover-fields {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
}
.sf-file {
    width: 100%;
    padding: 9px 10px;
    font-size: 13px;
    color: var(--a-ink-2);
    border: 1.5px dashed var(--a-line-strong);
    border-radius: 12px;
    background: var(--a-surface-2);
    cursor: pointer;
}
.sf-file::file-selector-button {
    margin-right: 12px;
    padding: 7px 14px;
    border: 0;
    border-radius: 9px;
    font-weight: 700;
    color: var(--a-pink-ink);
    background: var(--a-pink-soft);
    cursor: pointer;
}
.sf-switch-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 12px 14px;
    border: 1px solid var(--a-line);
    border-radius: 14px;
    background: var(--a-surface-2);
    cursor: pointer;
}
.sf-switch-text {
    display: flex;
    align-items: center;
    gap: 12px;
}
.sf-switch-text > svg {
    flex: none;
    width: 34px;
    height: 34px;
    padding: 7px;
    border-radius: 10px;
    color: var(--a-pink);
    background: var(--a-pink-soft);
}
.sf-switch-text strong {
    display: block;
    font-size: 13.5px;
    color: var(--a-ink);
}
.sf-switch-text small {
    display: block;
    font-size: 12px;
    color: var(--a-muted);
}
.sf-switch {
    flex: none;
}
.sf-switch input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
}
.sf-track {
    display: block;
    width: 48px;
    height: 28px;
    padding: 3px;
    border-radius: 999px;
    background: var(--a-line-strong);
    transition: background-color 0.25s;
}
.sf-thumb {
    display: block;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
    transition: transform 0.25s var(--a-ease);
}
.sf-switch input:checked + .sf-track {
    background: var(--a-pink);
}
.sf-switch input:checked + .sf-track .sf-thumb {
    transform: translateX(20px);
}
.sf-switch input:focus-visible + .sf-track {
    outline: 3px solid var(--a-pink-soft);
    outline-offset: 2px;
}
.sf-progress {
    padding: 12px 14px;
    border-radius: 12px;
    background: var(--a-pink-soft);
}
.sf-progress-top {
    display: flex;
    justify-content: space-between;
    margin-bottom: 6px;
    font-size: 12px;
    font-weight: 700;
    color: var(--a-pink-ink);
}
.sf-bar {
    height: 8px;
    border-radius: 999px;
    background: var(--a-surface);
    overflow: hidden;
}
.sf-bar span {
    display: block;
    height: 100%;
    background: var(--a-pink);
    transition: width 0.15s ease;
}
.sf-note {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    padding: 10px 12px;
    border-radius: 10px;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--a-warn);
    background: var(--a-warn-soft);
}
@media (max-width: 640px) {
    .sf-grid,
    .sf-types,
    .sf-cover {
        grid-template-columns: 1fr;
    }
    .sf-section {
        padding: 14px;
    }
}

.sf-grid.three {
    grid-template-columns: 1.3fr 1fr 1fr;
}
@media (max-width: 760px) {
    .sf-grid.three {
        grid-template-columns: 1fr;
    }
}
.ws-card {
    display: grid;
    gap: 3px;
    align-content: start;
    width: 150px;
    padding: 10px;
    border: 1px solid var(--a-line);
    border-radius: 16px;
    background: var(--a-surface);
    box-shadow: var(--a-shadow);
}
.ws-card-img {
    display: grid;
    place-items: center;
    aspect-ratio: 4 / 3;
    overflow: hidden;
    border-radius: 10px;
    background: var(--a-pink-soft);
    color: var(--a-pink);
}
.ws-card-img img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.ws-card-img svg {
    width: 34px;
    height: 34px;
}
.ws-card strong {
    margin-top: 6px;
    font-size: 12.5px;
    line-height: 1.25;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
}
.ws-card span {
    font-size: 11px;
    color: var(--a-muted);
}
.ws-card b {
    font-size: 13px;
    color: var(--a-pink-ink);
}

.sf-cover-btns {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
}
</style>
