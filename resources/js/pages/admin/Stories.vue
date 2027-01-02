<script setup lang="ts">
import { Head, router, useForm } from '@inertiajs/vue3';
import { computed, onBeforeUnmount, ref, watch, onMounted } from 'vue';
import {
    PhCheckCircle,
    PhDeviceMobile,
    PhFire,
    PhImage,
    PhInfo,
    PhPaintBrushBroad,
    PhLink,
    PhPencilSimple,
    PhTextAlignLeft,
    PhTrash,
    PhUploadSimple,
    PhMonitorPlay,
} from '@phosphor-icons/vue';
import AdmModal from '@/components/admin/AdmModal.vue';
import ThumbnailMaker from '@/components/admin/ThumbnailMaker.vue';
import { takeCover } from '@/lib/coverHandoff';
import FileUploader from '@/components/admin/FileUploader.vue';
import { isDirectVideo, readVideoDuration } from '@/lib/duration';

const props = defineProps<{
    stories: Array<Record<string, any>>;
    categories?: Array<Record<string, any>>;
    r2Configured?: boolean;
}>();

const categoryOptions = computed(() => {
    const map: Record<string, string> = {};
    for (const c of props.categories || []) {
        map[c.slug] = c.name;
    }
    map.all = 'All categories';
    return map;
});
const customCategoryMode = ref(false);

const blank = () => ({
    id: null as number | null,
    title: '',
    title_pl: '',
    category: props.categories?.[0]?.slug || 'all',
    type: 'video',
    format: 'short',
    storage_provider: 'local',
    media_url: '',
    media_file: null as File | null,
    trial_video_url: '',
    trial_video_file: null as File | null,
    thumbnail_url: '',
    thumbnail_file: null as File | null,
    duration: '',
    is_trending: true,
    caption: '',
});

const form = useForm(blank());
const open = ref(false);
const busy = ref(0);
const session = ref(0);

// "upload" = file from the computer, "link" = YouTube / Instagram / any web link
const source = ref<'upload' | 'link'>('upload');
watch(source, (v) => {
    if (v === 'link') form.storage_provider = 'custom';
    else if (form.storage_provider === 'custom')
        form.storage_provider = 'local';
});

// Preview of the chosen cover picture
const thumbPreview = ref('');
const setThumbFile = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0] ?? null;
    form.thumbnail_file = file;
    if (thumbPreview.value.startsWith('blob:'))
        URL.revokeObjectURL(thumbPreview.value);
    thumbPreview.value = file ? URL.createObjectURL(file) : '';
};
const coverSrc = computed(() => thumbPreview.value || form.thumbnail_url);
const maker = ref(false);
const madeCover = (file: File) => {
    form.thumbnail_file = file;
    if (thumbPreview.value.startsWith('blob:'))
        URL.revokeObjectURL(thumbPreview.value);
    thumbPreview.value = URL.createObjectURL(file);
    maker.value = false;
};
const clearCover = () => {
    form.thumbnail_file = null;
    form.thumbnail_url = '';
    if (thumbPreview.value.startsWith('blob:'))
        URL.revokeObjectURL(thumbPreview.value);
    thumbPreview.value = '';
};
onBeforeUnmount(() => {
    if (thumbPreview.value.startsWith('blob:'))
        URL.revokeObjectURL(thumbPreview.value);
});

const categoryLabel = computed(
    () => categoryOptions.value[form.category] || form.category || 'Category',
);

const edit = (s?: Record<string, any>) => {
    session.value++;
    form.clearErrors();
    form.defaults(blank());
    form.reset();
    customCategoryMode.value = false;
    thumbPreview.value = '';
    if (s)
        Object.assign(
            form,
            Object.fromEntries(
                Object.keys(blank()).map((k) => [
                    k,
                    s[k] ?? (blank() as any)[k],
                ]),
            ),
        );
    source.value =
        form.storage_provider === 'custom' ||
        /^https?:\/\//.test(form.media_url)
            ? 'link'
            : 'upload';
    if (!s) form.storage_provider = 'local';
    open.value = true;
};

// Read the length from the chosen file, or from a pasted direct video link.
const autoLength = async (file: File) => {
    const d = await readVideoDuration(file);
    if (d) form.duration = d;
};
watch(
    () => form.media_url,
    async (url) => {
        if (source.value === 'link' && url && isDirectVideo(url)) {
            const d = await readVideoDuration(url);
            if (d) form.duration = d;
        }
    },
);

const save = () =>
    form.post('/admin/stories', {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => (open.value = false),
    });
const remove = (s: Record<string, any>) => {
    if (window.confirm(`Delete "${s.title}"?`))
        router.delete(`/admin/stories/${s.id}`, { preserveScroll: true });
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
    <Head title="Stories & Videos" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Content</span>
            <h1 class="a-title">Stories & Videos</h1>
            <p class="a-sub">
                Short video reels shown in the round "stories" bar on the Home,
                Category and Detail pages. Worksheets and PDFs are added in the
                Worksheets page.
            </p>
        </div>
        <div class="a-head-actions">
            <button type="button" class="a-btn primary" @click="edit()">
                + Add Story or Video
            </button>
        </div>
    </div>

    <section class="a-card flush">
        <div class="a-table-wrap">
            <table class="a-table">
                <thead>
                    <tr>
                        <th>Story</th>
                        <th>Format</th>
                        <th>Category</th>
                        <th>Extras</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-if="!stories.length">
                        <td colspan="5">
                            <div class="a-empty">
                                <strong>No stories yet</strong>Add your first
                                video.
                            </div>
                        </td>
                    </tr>
                    <tr v-for="s in stories" :key="s.id">
                        <td>
                            <div class="a-who">
                                <span
                                    class="a-avatar"
                                    :style="
                                        s.is_trending
                                            ? 'box-shadow: 0 0 0 2px var(--a-surface), 0 0 0 4px var(--a-pink)'
                                            : ''
                                    "
                                >
                                    <img
                                        v-if="s.thumbnail_url"
                                        :src="s.thumbnail_url"
                                        alt=""
                                        loading="lazy"
                                    />
                                    <template v-else>{{
                                        String(s.title).slice(0, 1)
                                    }}</template>
                                </span>
                                <div>
                                    <span class="a-strong">{{ s.title }}</span
                                    ><span class="a-dim">{{
                                        s.title_pl || '—'
                                    }}</span>
                                </div>
                            </div>
                        </td>
                        <td>
                            <span
                                class="a-pill"
                                :class="
                                    s.format === 'video' ? 'yellow' : 'pink'
                                "
                                >{{
                                    s.format === 'video' ? 'Video' : 'Short'
                                }}</span
                            >
                        </td>
                        <td>{{ categoryOptions[s.category] || s.category }}</td>
                        <td class="a-dim">
                            <span
                                v-if="s.is_trending"
                                class="a-pill pink"
                                style="margin-right: 4px"
                                >Trending</span
                            >
                            <span v-if="s.trial_video_url"
                                >Teaser attached</span
                            >
                        </td>
                        <td class="num" style="white-space: nowrap">
                            <button
                                type="button"
                                class="a-btn ghost sm icon"
                                :aria-label="`Edit ${s.title}`"
                                @click="edit(s)"
                            >
                                <PhPencilSimple />
                            </button>
                            <button
                                type="button"
                                class="a-btn ghost sm icon danger"
                                :aria-label="`Delete ${s.title}`"
                                @click="remove(s)"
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
        :title="form.id ? 'Edit Story or Video' : 'Add Story or Video'"
        wide
        xl
        @close="open = false"
    >
        <form id="story-form" class="sf" @submit.prevent="save">
            <div class="sf-col">
                <!-- 1. Format -->
                <section class="sf-section">
                    <header class="sf-head">
                        <span class="sf-step">1</span>
                        <div>
                            <h3>What are you uploading?</h3>
                            <p>Pick the kind of video.</p>
                        </div>
                    </header>
                    <div
                        class="sf-types"
                        role="radiogroup"
                        aria-label="Video format"
                    >
                        <button
                            type="button"
                            role="radio"
                            :aria-checked="form.format === 'short'"
                            class="sf-type"
                            :class="{ on: form.format === 'short' }"
                            @click="form.format = 'short'"
                        >
                            <PhDeviceMobile weight="duotone" />
                            <strong>Short</strong>
                            <span
                                >A tall phone reel. Shows in the round stories
                                bar.</span
                            >
                        </button>
                        <button
                            type="button"
                            role="radio"
                            :aria-checked="form.format === 'video'"
                            class="sf-type"
                            :class="{ on: form.format === 'video' }"
                            @click="form.format = 'video'"
                        >
                            <PhMonitorPlay weight="duotone" />
                            <strong>Video</strong>
                            <span
                                >A normal lesson video. Shows in the video
                                lists.</span
                            >
                        </button>
                    </div>
                </section>

                <!-- 2. Details -->
                <section class="sf-section">
                    <header class="sf-head">
                        <span class="sf-step">2</span>
                        <div>
                            <h3>Story details</h3>
                            <p>
                                The title students will see under the round
                                picture.
                            </p>
                        </div>
                    </header>

                    <div class="sf-grid">
                        <div class="sf-field">
                            <label for="st-t">
                                Title <span class="sf-lang">EN</span>
                                <span class="sf-req">Required</span>
                            </label>
                            <input
                                id="st-t"
                                v-model="form.title"
                                class="a-input"
                                :class="{ 'sf-invalid': form.errors.title }"
                                placeholder="e.g. 5 phrases for the office"
                                maxlength="150"
                                required
                            />
                            <span v-if="form.errors.title" class="a-error">{{
                                form.errors.title
                            }}</span>
                        </div>
                        <div class="sf-field">
                            <label for="st-tp">
                                Title <span class="sf-lang pl">PL</span>
                            </label>
                            <input
                                id="st-tp"
                                v-model="form.title_pl"
                                class="a-input"
                                placeholder="np. 5 zwrotów do biura"
                                maxlength="150"
                            />
                        </div>
                    </div>

                    <div class="sf-grid">
                        <div class="sf-field">
                            <label for="st-cat">Category</label>
                            <select
                                v-if="!customCategoryMode"
                                id="st-cat"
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
                                id="st-cat"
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
                            <label for="st-dur">Video length</label>
                            <input
                                id="st-dur"
                                v-model="form.duration"
                                class="a-input"
                                placeholder="0:30"
                            />
                            <span class="sf-hint"
                                >Filled in automatically from your video. For a
                                YouTube link, type it like 1:15.</span
                            >
                        </div>
                    </div>

                    <div class="sf-field">
                        <label for="st-cap">
                            <PhTextAlignLeft /> Short note for students
                            <span class="sf-opt">Optional</span>
                        </label>
                        <textarea
                            id="st-cap"
                            v-model="form.caption"
                            class="a-input"
                            rows="2"
                            placeholder="A sentence about what they will learn"
                        ></textarea>
                    </div>
                </section>
            </div>
            <div class="sf-col">
                <!-- 3. Content -->
                <section class="sf-section">
                    <header class="sf-head">
                        <span class="sf-step">3</span>
                        <div>
                            <h3>The video</h3>
                            <p>Upload from your computer or paste a link.</p>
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
                            folder="stories/media"
                            accept=".mp4,.webm,.mov,.m4v"
                            :max-mb="100"
                            @picked="autoLength"
                            @uploaded="(url) => (form.media_url = url)"
                            @busy="(n) => (busy += n)"
                        />
                        <span class="sf-hint">
                            MP4, WebM or MOV, up to 100 MB. Keep this window
                            open until it finishes.
                        </span>
                        <div
                            v-if="
                                form.id && form.media_url && source === 'upload'
                            "
                            class="sf-current"
                        >
                            <PhCheckCircle weight="fill" />
                            A file is already attached. Upload a new one only to
                            replace it.
                        </div>
                        <div class="sf-field sf-store">
                            <label for="st-store">Save the file to</label>
                            <select
                                id="st-store"
                                v-model="form.storage_provider"
                                class="a-input"
                            >
                                <option value="local">
                                    This website's server
                                </option>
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
                            <label for="st-media">Link to the video</label>
                            <input
                                id="st-media"
                                v-model="form.media_url"
                                class="a-input"
                                placeholder="https://www.youtube.com/shorts/…"
                            />
                            <span class="sf-hint">
                                Works with YouTube, Instagram, TikTok and
                                Snapchat links.
                            </span>
                        </div>
                    </div>
                    <span v-if="form.errors.media_url" class="a-error">{{
                        form.errors.media_url
                    }}</span>
                </section>

                <!-- 4. Cover -->
                <section class="sf-section">
                    <header class="sf-head">
                        <span class="sf-step">4</span>
                        <div>
                            <h3>Cover picture</h3>
                            <p>Shown inside the round story bubble.</p>
                        </div>
                    </header>

                    <div class="sf-cover">
                        <div class="sf-bubble-wrap" aria-hidden="true">
                            <div
                                class="sf-bubble"
                                :class="{ trending: form.is_trending }"
                            >
                                <div class="sf-bubble-inner">
                                    <img
                                        v-if="coverSrc"
                                        :src="coverSrc"
                                        alt=""
                                    />
                                    <PhImage v-else weight="duotone" />
                                </div>
                            </div>
                            <strong class="sf-bubble-title">{{
                                form.title || 'Story title'
                            }}</strong>
                            <span class="sf-bubble-cat">{{
                                categoryLabel
                            }}</span>
                        </div>

                        <div class="sf-cover-fields">
                            <div class="sf-field">
                                <label for="st-thumb-file"
                                    >Upload a picture</label
                                >
                                <input
                                    id="st-thumb-file"
                                    type="file"
                                    accept="image/*"
                                    class="sf-file"
                                    @change="setThumbFile"
                                />
                            </div>
                            <div class="sf-field">
                                <label for="st-thumb">
                                    Or paste a picture link
                                    <span class="sf-opt">Optional</span>
                                </label>
                                <input
                                    id="st-thumb"
                                    v-model="form.thumbnail_url"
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

            <!-- 5. Extras -->
            <section class="sf-section sf-full sf-extras">
                <header class="sf-head">
                    <span class="sf-step">5</span>
                    <div>
                        <h3>Extras</h3>
                        <p>Optional settings.</p>
                    </div>
                </header>

                <div class="sf-field">
                    <label for="st-trial">
                        Preview clip link <span class="sf-opt">Optional</span>
                    </label>
                    <input
                        id="st-trial"
                        v-model="form.trial_video_url"
                        class="a-input"
                        placeholder="A shorter video shown before sign-up"
                    />
                    <span class="sf-hint">
                        Leave empty to use the main video as the preview.
                    </span>
                </div>

                <label class="sf-switch-row">
                    <span class="sf-switch-text">
                        <PhFire weight="duotone" />
                        <span>
                            <strong>Mark as trending</strong>
                            <small
                                >Adds a glowing pink ring around the
                                bubble.</small
                            >
                        </span>
                    </span>
                    <span class="sf-switch">
                        <input
                            v-model="form.is_trending"
                            type="checkbox"
                            role="switch"
                        />
                        <span class="sf-track"
                            ><span class="sf-thumb"></span
                        ></span>
                    </span>
                </label>
            </section>

            <div
                v-if="form.processing && form.progress"
                class="sf-progress sf-full"
            >
                <div class="sf-progress-top">
                    <span>
                        Saving to
                        {{
                            form.storage_provider === 'cloudflare'
                                ? 'Cloudflare'
                                : 'the server'
                        }}…
                    </span>
                    <span>{{ form.progress.percentage }}%</span>
                </div>
                <div class="sf-bar">
                    <span
                        :style="{ width: `${form.progress.percentage}%` }"
                    ></span>
                </div>
            </div>

            <p v-if="busy > 0" class="sf-note sf-full">
                <PhInfo /> Your file is still uploading. You can publish as soon
                as it finishes.
            </p>
        </form>
        <template #foot>
            <button type="button" class="a-btn" @click="open = false">
                Cancel
            </button>
            <button
                type="submit"
                form="story-form"
                class="a-btn primary"
                :disabled="form.processing || busy > 0"
            >
                {{
                    form.processing
                        ? 'Publishing…'
                        : busy > 0
                          ? 'Uploading File…'
                          : form.id
                            ? 'Save Changes'
                            : 'Publish Now'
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

/* Type cards */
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

/* Fields */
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

/* Source tabs */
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

/* Cover + bubble preview */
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

/* Trending switch */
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

/* Progress + note */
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

.sf-cover-btns {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
}
</style>
