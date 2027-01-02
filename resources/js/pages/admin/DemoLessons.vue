<script setup lang="ts">
import { Head, router, useForm } from '@inertiajs/vue3';
import { computed, onBeforeUnmount, ref, watch, onMounted } from 'vue';
import {
    PhCheckCircle,
    PhEye,
    PhEyeSlash,
    PhMagicWand,
    PhPaintBrushBroad,
    PhMagnifyingGlass,
    PhUsers,
    PhVideoCamera,
    PhImage,
    PhInfo,
    PhLink,
    PhPencilSimple,
    PhPlay,
    PhStar,
    PhTrash,
    PhUploadSimple,
} from '@phosphor-icons/vue';
import AdmModal from '@/components/admin/AdmModal.vue';
import FileUploader from '@/components/admin/FileUploader.vue';
import MediaPlayer from '@/components/MediaPlayer.vue';
import ThumbnailMaker from '@/components/admin/ThumbnailMaker.vue';
import { takeCover } from '@/lib/coverHandoff';
import {
    captureVideoFrame,
    isDirectVideo,
    readVideoDuration,
} from '@/lib/duration';

const props = defineProps<{
    lessons: Array<Record<string, any>>;
    r2Configured?: boolean;
}>();

const levels = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'];

const blank = () => ({
    id: null as number | null,
    title: '',
    title_pl: '',
    description: '',
    description_pl: '',
    level: 'All Levels',
    duration: '',
    storage_provider: 'local',
    media_url: '',
    media_file: null as File | null,
    thumbnail_url: '',
    thumbnail_file: null as File | null,
    is_featured: false,
    is_active: true,
});

const form = useForm(blank());
const open = ref(false);
const busy = ref(0);
const session = ref(0);

const source = ref<'upload' | 'link'>('upload');
watch(source, (v) => {
    if (v === 'link') form.storage_provider = 'custom';
    else if (form.storage_provider === 'custom')
        form.storage_provider = 'local';
});

const thumbPreview = ref('');
const setThumbFile = (e: Event) => {
    setCover((e.target as HTMLInputElement).files?.[0] ?? null);
};
const setCover = (file: File | null) => {
    form.thumbnail_file = file;
    if (thumbPreview.value.startsWith('blob:'))
        URL.revokeObjectURL(thumbPreview.value);
    // Browsers cannot preview TIFF; it is converted to PNG when you save.
    thumbPreview.value =
        file && !/\.tiff?$/i.test(file.name) ? URL.createObjectURL(file) : '';
};
const coverSrc = computed(() => thumbPreview.value || form.thumbnail_url);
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

const shown = computed(() => props.lessons.filter((l) => l.is_active).length);
const plays = computed(() =>
    props.lessons.reduce((n, l) => n + (l.views_count || 0), 0),
);

// List tools: search + show/hide filter
const search = ref('');
const filter = ref<'all' | 'live' | 'hidden'>('all');
const visible = computed(() => {
    const q = search.value.trim().toLowerCase();

    return props.lessons.filter((l) => {
        if (filter.value === 'live' && !l.is_active) return false;
        if (filter.value === 'hidden' && l.is_active) return false;

        return (
            !q ||
            `${l.title} ${l.title_pl ?? ''} ${l.description ?? ''} ${l.level ?? ''}`
                .toLowerCase()
                .includes(q)
        );
    });
});

const preview = ref<Record<string, any> | null>(null);
const maker = ref(false);
const madeCover = (file: File) => {
    setCover(file);
    coverNote.value = 'Cover made with the Cover Maker.';
    maker.value = false;
};
const feature = (l: Record<string, any>) =>
    router.post(
        `/admin/demo-lessons/${l.id}/feature`,
        {},
        { preserveScroll: true },
    );

const edit = (l?: Record<string, any>) => {
    session.value++;
    form.clearErrors();
    form.defaults(blank());
    form.reset();
    thumbPreview.value = '';
    pickedFile.value = null;
    coverNote.value = '';
    if (l)
        Object.assign(
            form,
            Object.fromEntries(
                Object.keys(blank()).map((k) => [
                    k,
                    l[k] ?? (blank() as any)[k],
                ]),
            ),
        );
    source.value =
        form.storage_provider === 'custom' ||
        /^https?:\/\//.test(form.media_url)
            ? 'link'
            : 'upload';
    if (!l) form.storage_provider = 'local';
    open.value = true;
};

// The video the coach just picked, kept so a cover can be taken from it.
const pickedFile = ref<File | null>(null);
const coverBusy = ref(false);
const coverNote = ref('');

const coverFromVideo = async (quiet = false) => {
    const src =
        pickedFile.value ??
        (isDirectVideo(form.media_url) ? form.media_url : null);
    if (!src) {
        if (!quiet)
            coverNote.value =
                'A cover can only be taken from an uploaded video or a direct video file. For YouTube, upload a picture instead.';
        return;
    }
    coverBusy.value = true;
    coverNote.value = '';
    const file = await captureVideoFrame(src);
    coverBusy.value = false;
    if (file) {
        setCover(file);
        coverNote.value =
            'Cover picked from your video. You can change it below.';
    } else if (!quiet) {
        coverNote.value =
            'Could not read a picture from this video. Please upload a cover picture.';
    }
};

const autoLength = async (file: File) => {
    pickedFile.value = file;
    const d = await readVideoDuration(file);
    if (d) form.duration = d;
    // No cover yet? Use a frame from the video, so every lesson has a picture.
    if (!coverSrc.value) await coverFromVideo(true);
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
    form.post('/admin/demo-lessons', {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => (open.value = false),
    });
const toggle = (l: Record<string, any>) =>
    router.post(
        `/admin/demo-lessons/${l.id}/toggle`,
        {},
        { preserveScroll: true },
    );
const remove = (l: Record<string, any>) => {
    if (window.confirm(`Delete "${l.title}"?`))
        router.delete(`/admin/demo-lessons/${l.id}`, { preserveScroll: true });
};

// A cover made on the Cover Maker page arrives here, with a new form already open.
onMounted(async () => {
    const f = await takeCover();
    if (!f) return;
    edit();
    setCover(f);
});
</script>

<template>
    <Head title="Demo Lessons" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Content</span>
            <h1 class="a-title">Demo Lessons</h1>
            <p class="a-sub">
                Free sample lessons that visitors watch on the Home and Free
                Trial pages before they book.
            </p>
        </div>
        <div class="a-head-actions">
            <a href="/booking" target="_blank" rel="noopener" class="a-btn"
                >View On Website</a
            >
            <button type="button" class="a-btn primary" @click="edit()">
                + Add Demo Lesson
            </button>
        </div>
    </div>

    <section class="dl-stats" aria-label="Summary">
        <div class="dl-stat">
            <span class="ic pink"><PhVideoCamera weight="duotone" /></span>
            <div>
                <strong>{{ lessons.length }}</strong
                ><small>Lessons</small>
            </div>
        </div>
        <div class="dl-stat">
            <span class="ic green"><PhEye weight="duotone" /></span>
            <div>
                <strong>{{ shown }}</strong
                ><small>Live on website</small>
            </div>
        </div>
        <div class="dl-stat">
            <span class="ic grey"><PhEyeSlash weight="duotone" /></span>
            <div>
                <strong>{{ lessons.length - shown }}</strong
                ><small>Hidden</small>
            </div>
        </div>
        <div class="dl-stat">
            <span class="ic yellow"><PhUsers weight="duotone" /></span>
            <div>
                <strong>{{ plays }}</strong
                ><small>Total plays</small>
            </div>
        </div>
    </section>

    <section v-if="lessons.length" class="dl-tools-bar">
        <label class="dl-search">
            <PhMagnifyingGlass />
            <input
                v-model="search"
                type="search"
                placeholder="Search your lessons…"
                aria-label="Search lessons"
            />
        </label>
        <div class="dl-seg" role="tablist">
            <button
                v-for="f in [
                    ['all', 'All'],
                    ['live', 'Live'],
                    ['hidden', 'Hidden'],
                ]"
                :key="f[0]"
                type="button"
                role="tab"
                :class="{ on: filter === f[0] }"
                :aria-selected="filter === f[0]"
                @click="filter = f[0] as any"
            >
                {{ f[1] }}
            </button>
        </div>
    </section>

    <section v-if="!lessons.length" class="dl-empty">
        <span class="dl-empty-ic"><PhVideoCamera weight="duotone" /></span>
        <h2>Add your first demo lesson</h2>
        <p>
            A short sample lesson makes visitors far more likely to book. Upload
            a video (up to 100 MB) or paste a YouTube link. The length and cover
            picture are filled in for you.
        </p>
        <button type="button" class="a-btn primary" @click="edit()">
            + Add Demo Lesson
        </button>
    </section>

    <p v-else-if="!visible.length" class="dl-none">
        No lessons match your search.
    </p>

    <div v-else class="dl-grid">
        <article
            v-for="l in visible"
            :key="l.id"
            class="dl-card"
            :class="{ off: !l.is_active }"
        >
            <button
                type="button"
                class="dl-thumb"
                :aria-label="`Preview ${l.title}`"
                @click="preview = l"
            >
                <img
                    v-if="l.thumbnail_url"
                    :src="l.thumbnail_url"
                    alt=""
                    loading="lazy"
                />
                <video
                    v-else-if="isDirectVideo(l.media_url)"
                    :src="`${l.media_url}#t=1`"
                    preload="metadata"
                    muted
                    playsinline
                    tabindex="-1"
                ></video>
                <span class="dl-play"><PhPlay weight="fill" /></span>
                <span class="dl-status" :class="l.is_active ? 'live' : 'hid'">{{
                    l.is_active ? 'Live' : 'Hidden'
                }}</span>
                <span v-if="l.duration" class="dl-dur">{{ l.duration }}</span>
            </button>
            <button
                type="button"
                class="dl-star"
                :class="{ on: l.is_featured }"
                :title="
                    l.is_featured
                        ? 'Featured. Click to remove.'
                        : 'Click to feature'
                "
                :aria-label="
                    l.is_featured ? 'Remove from featured' : 'Make featured'
                "
                @click="feature(l)"
            >
                <PhStar :weight="l.is_featured ? 'fill' : 'regular'" />
            </button>
            <div class="dl-body">
                <div class="dl-tags">
                    <span v-if="l.level" class="a-pill pink">{{
                        l.level
                    }}</span>
                    <span v-if="l.is_featured" class="a-pill yellow"
                        >Featured</span
                    >
                </div>
                <h3>{{ l.title }}</h3>
                <p>{{ l.description || 'No description yet.' }}</p>
            </div>
            <div class="dl-foot">
                <span class="dl-views"
                    ><PhEye /> {{ l.views_count }} plays</span
                >
                <div class="dl-tools">
                    <label
                        class="sf-switch"
                        :title="
                            l.is_active
                                ? 'Live on the website. Click to hide.'
                                : 'Hidden. Click to show.'
                        "
                    >
                        <input
                            type="checkbox"
                            role="switch"
                            :checked="l.is_active"
                            @change="toggle(l)"
                        />
                        <span class="sf-track"
                            ><span class="sf-thumb"></span
                        ></span>
                    </label>
                    <button
                        type="button"
                        class="a-btn ghost sm icon"
                        :aria-label="`Edit ${l.title}`"
                        @click="edit(l)"
                    >
                        <PhPencilSimple />
                    </button>
                    <button
                        type="button"
                        class="a-btn ghost sm icon danger"
                        :aria-label="`Delete ${l.title}`"
                        @click="remove(l)"
                    >
                        <PhTrash />
                    </button>
                </div>
            </div>
        </article>
    </div>

    <AdmModal
        :open="open"
        :title="form.id ? 'Edit Demo Lesson' : 'Add Demo Lesson'"
        wide
        xl
        @close="open = false"
    >
        <form id="demo-form" class="sf" @submit.prevent="save">
            <div class="sf-col">
                <section class="sf-section">
                    <header class="sf-head">
                        <span class="sf-step">1</span>
                        <div>
                            <h3>Lesson details</h3>
                            <p>What visitors read next to the video.</p>
                        </div>
                    </header>
                    <div class="sf-grid">
                        <div class="sf-field">
                            <label for="dl-t"
                                >Title <span class="sf-lang">EN</span>
                                <span class="sf-req">Required</span></label
                            >
                            <input
                                id="dl-t"
                                v-model="form.title"
                                class="a-input"
                                :class="{ 'sf-invalid': form.errors.title }"
                                placeholder="e.g. Ordering Coffee Like A Londoner"
                            />
                            <span v-if="form.errors.title" class="a-error">{{
                                form.errors.title
                            }}</span>
                        </div>
                        <div class="sf-field">
                            <label for="dl-tp"
                                >Title <span class="sf-lang">PL</span>
                                <span class="sf-opt">Optional</span></label
                            >
                            <input
                                id="dl-tp"
                                v-model="form.title_pl"
                                class="a-input"
                                placeholder="Polski tytuł"
                            />
                        </div>
                    </div>
                    <div class="sf-grid">
                        <div class="sf-field">
                            <label for="dl-d"
                                >Short description
                                <span class="sf-lang">EN</span>
                                <span class="sf-opt">Optional</span></label
                            >
                            <textarea
                                id="dl-d"
                                v-model="form.description"
                                class="a-input"
                                rows="2"
                                placeholder="What will they learn in this lesson?"
                            ></textarea>
                        </div>
                        <div class="sf-field">
                            <label for="dl-dp"
                                >Short description
                                <span class="sf-lang">PL</span>
                                <span class="sf-opt">Optional</span></label
                            >
                            <textarea
                                id="dl-dp"
                                v-model="form.description_pl"
                                class="a-input"
                                rows="2"
                                placeholder="Krótki opis po polsku"
                            ></textarea>
                        </div>
                    </div>
                    <div class="sf-grid">
                        <div class="sf-field">
                            <label for="dl-l">Level</label>
                            <select
                                id="dl-l"
                                v-model="form.level"
                                class="a-input"
                            >
                                <option
                                    v-for="lv in levels"
                                    :key="lv"
                                    :value="lv"
                                >
                                    {{ lv }}
                                </option>
                            </select>
                        </div>
                        <div class="sf-field">
                            <label for="dl-du"
                                >Video length
                                <span class="sf-opt">Optional</span></label
                            >
                            <input
                                id="dl-du"
                                v-model="form.duration"
                                class="a-input"
                                placeholder="2:30"
                            />
                            <span class="sf-hint"
                                >Filled in automatically from your video. For a
                                YouTube link, type it like 2:30.</span
                            >
                        </div>
                    </div>
                </section>

                <section class="sf-section">
                    <header class="sf-head">
                        <span class="sf-step">3</span>
                        <div>
                            <h3>Cover picture</h3>
                            <p>The image visitors click to start the lesson.</p>
                        </div>
                    </header>
                    <div class="dl-cover-row">
                        <div class="dl-cover-prev" aria-hidden="true">
                            <img v-if="coverSrc" :src="coverSrc" alt="" />
                            <PhImage v-else weight="duotone" />
                        </div>
                        <div class="sf-cover-fields">
                            <div class="sf-field">
                                <label for="dl-thumb-file"
                                    >Upload a picture</label
                                >
                                <input
                                    id="dl-thumb-file"
                                    type="file"
                                    accept=".png,.jpg,.jpeg,.svg,.tif,.tiff,image/png,image/jpeg,image/svg+xml,image/tiff"
                                    class="sf-file"
                                    @change="setThumbFile"
                                />
                                <span class="sf-hint"
                                    >PNG, JPG, SVG or TIFF, up to 10 MB.</span
                                >
                            </div>
                            <div class="sf-field">
                                <label for="dl-thumb"
                                    >Or paste a picture link
                                    <span class="sf-opt">Optional</span></label
                                >
                                <input
                                    id="dl-thumb"
                                    v-model="form.thumbnail_url"
                                    class="a-input"
                                    placeholder="https://…"
                                />
                            </div>
                            <div class="dl-cover-btns">
                                <button
                                    type="button"
                                    class="a-btn sm"
                                    @click="maker = true"
                                >
                                    <PhPaintBrushBroad /> Make A Cover
                                </button>
                                <button
                                    type="button"
                                    class="a-btn sm"
                                    :disabled="coverBusy"
                                    @click="coverFromVideo()"
                                >
                                    <PhMagicWand />
                                    {{
                                        coverBusy
                                            ? 'Taking picture…'
                                            : 'Use A Frame From The Video'
                                    }}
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
                            <span v-if="coverNote" class="sf-hint">{{
                                coverNote
                            }}</span>
                        </div>
                    </div>
                </section>
            </div>

            <div class="sf-col">
                <section class="sf-section">
                    <header class="sf-head">
                        <span class="sf-step">2</span>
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
                            folder="demo-lessons/media"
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
                            A video is already attached. Upload a new one only
                            to replace it.
                        </div>
                        <div class="sf-field sf-store">
                            <label for="dl-store">Save the file to</label>
                            <select
                                id="dl-store"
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
                            <label for="dl-media">Link to the video</label>
                            <input
                                id="dl-media"
                                v-model="form.media_url"
                                class="a-input"
                                placeholder="https://www.youtube.com/watch?v=…"
                            />
                            <span class="sf-hint"
                                >Works with YouTube, Vimeo, Instagram, TikTok
                                and Snapchat links.</span
                            >
                        </div>
                    </div>
                    <span v-if="form.errors.media_url" class="a-error">{{
                        form.errors.media_url
                    }}</span>
                </section>

                <section class="sf-section">
                    <header class="sf-head">
                        <span class="sf-step">4</span>
                        <div>
                            <h3>Show it</h3>
                            <p>Choose how it appears on the website.</p>
                        </div>
                    </header>
                    <label class="sf-switch-row">
                        <span class="sf-switch-text">
                            <PhStar weight="duotone" />
                            <span>
                                <strong>Feature this lesson</strong>
                                <small
                                    >Shows it first, as the big lesson at the
                                    top.</small
                                >
                            </span>
                        </span>
                        <span class="sf-switch">
                            <input
                                v-model="form.is_featured"
                                type="checkbox"
                                role="switch"
                            />
                            <span class="sf-track"
                                ><span class="sf-thumb"></span
                            ></span>
                        </span>
                    </label>
                    <label class="sf-switch-row">
                        <span class="sf-switch-text">
                            <PhEye weight="duotone" />
                            <span>
                                <strong>Show on the website</strong>
                                <small
                                    >Turn off to hide it without
                                    deleting.</small
                                >
                            </span>
                        </span>
                        <span class="sf-switch">
                            <input
                                v-model="form.is_active"
                                type="checkbox"
                                role="switch"
                            />
                            <span class="sf-track"
                                ><span class="sf-thumb"></span
                            ></span>
                        </span>
                    </label>
                </section>
            </div>

            <div
                v-if="form.processing && form.progress"
                class="sf-progress sf-full"
            >
                <div class="sf-progress-top">
                    <span>Saving…</span>
                    <span>{{ form.progress.percentage }}%</span>
                </div>
                <div class="sf-bar">
                    <span
                        :style="{ width: `${form.progress.percentage}%` }"
                    ></span>
                </div>
            </div>
            <p v-if="busy > 0" class="sf-note sf-full">
                <PhInfo /> Your video is still uploading. You can publish as
                soon as it finishes.
            </p>
        </form>
        <template #foot>
            <button type="button" class="a-btn" @click="open = false">
                Cancel
            </button>
            <button
                type="submit"
                form="demo-form"
                class="a-btn primary"
                :disabled="form.processing || busy > 0"
            >
                {{
                    form.processing
                        ? 'Publishing…'
                        : busy > 0
                          ? 'Uploading Video…'
                          : form.id
                            ? 'Save Changes'
                            : 'Publish Lesson'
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

    <AdmModal
        :open="!!preview"
        :title="preview?.title || 'Preview'"
        wide
        @close="preview = null"
    >
        <div v-if="preview" class="dl-preview">
            <MediaPlayer
                :src="preview.media_url"
                :poster="preview.thumbnail_url || ''"
                :autoplay="true"
            />
            <p v-if="preview.description">{{ preview.description }}</p>
        </div>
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

/* Demo lesson page */
.dl-stats {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
    margin-bottom: 18px;
}
.dl-stat {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 16px 18px;
    border: 1px solid var(--a-line);
    border-radius: 18px;
    background: var(--a-surface);
}
.dl-stat strong {
    display: block;
    font-size: 26px;
    line-height: 1;
    font-weight: 800;
}
.dl-stat small {
    color: var(--a-muted);
    font-size: 12.5px;
    font-weight: 600;
}
.dl-stat .ic {
    display: grid;
    place-items: center;
    flex: none;
    width: 46px;
    height: 46px;
    border-radius: 14px;
    font-size: 24px;
}
.ic.pink {
    background: #ffe3f1;
    color: var(--a-pink);
}
.ic.green {
    background: #dcf7e8;
    color: #0b8a4b;
}
.ic.grey {
    background: #ececf1;
    color: #6b6573;
}
.ic.yellow {
    background: #fff1b8;
    color: #8a6700;
}

.dl-tools-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 18px;
}
.dl-search {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    min-width: 220px;
    max-width: 420px;
    height: 44px;
    padding: 0 14px;
    border: 1px solid var(--a-line);
    border-radius: 999px;
    background: var(--a-surface);
    color: var(--a-muted);
}
.dl-search:focus-within {
    border-color: var(--a-pink);
    box-shadow: 0 0 0 3px rgba(224, 6, 122, 0.12);
}
.dl-search input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: 0;
    background: transparent;
    font: inherit;
    color: var(--a-ink);
}
.dl-seg {
    display: inline-flex;
    padding: 4px;
    border-radius: 999px;
    background: var(--a-surface);
    border: 1px solid var(--a-line);
}
.dl-seg button {
    padding: 8px 18px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    cursor: pointer;
    font: inherit;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--a-muted);
}
.dl-seg button.on {
    background: var(--a-ink, #17151b);
    color: #fff;
}

.dl-empty {
    max-width: 560px;
    margin: 30px auto;
    padding: 40px 28px;
    text-align: center;
    border: 2px dashed var(--a-line);
    border-radius: 24px;
    background: var(--a-surface);
}
.dl-empty-ic {
    display: inline-grid;
    place-items: center;
    width: 84px;
    height: 84px;
    margin-bottom: 12px;
    border-radius: 50%;
    background: #ffe3f1;
    color: var(--a-pink);
    font-size: 42px;
}
.dl-empty h2 {
    margin: 0 0 8px;
    font-size: 22px;
    font-weight: 800;
}
.dl-empty p {
    margin: 0 0 18px;
    color: var(--a-muted);
    line-height: 1.55;
}
.dl-none {
    padding: 30px;
    text-align: center;
    color: var(--a-muted);
}

.dl-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 20px;
}
.dl-card {
    position: relative;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border: 1px solid var(--a-line);
    border-radius: 20px;
    background: var(--a-surface);
    transition:
        transform 0.2s ease,
        box-shadow 0.2s ease;
}
.dl-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 20px 36px -20px rgba(23, 21, 27, 0.4);
}
.dl-card.off .dl-thumb {
    filter: grayscale(0.85);
    opacity: 0.8;
}
.dl-thumb {
    position: relative;
    display: block;
    width: 100%;
    padding: 0;
    border: 0;
    cursor: pointer;
    overflow: hidden;
    aspect-ratio: 16 / 9;
    background: linear-gradient(135deg, var(--a-pink), #ff7ab8 55%, #ffd21f);
}
.dl-thumb img,
.dl-thumb video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    pointer-events: none;
}
.dl-thumb::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, transparent 55%, rgba(0, 0, 0, 0.45));
}
.dl-play {
    position: absolute;
    z-index: 2;
    left: 50%;
    top: 50%;
    display: grid;
    place-items: center;
    width: 56px;
    height: 56px;
    margin: -28px 0 0 -28px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.94);
    color: var(--a-pink);
    font-size: 24px;
    box-shadow: 0 10px 24px -8px rgba(0, 0, 0, 0.5);
    transition: transform 0.2s ease;
}
.dl-thumb:hover .dl-play {
    transform: scale(1.1);
}
.dl-status {
    position: absolute;
    z-index: 2;
    left: 12px;
    top: 12px;
    padding: 4px 11px;
    border-radius: 999px;
    font-size: 11.5px;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
}
.dl-status.live {
    background: #0b8a4b;
    color: #fff;
}
.dl-status.hid {
    background: #3b3644;
    color: #fff;
}
.dl-dur {
    position: absolute;
    z-index: 2;
    right: 12px;
    bottom: 12px;
    padding: 3px 10px;
    border-radius: 8px;
    background: rgba(23, 21, 27, 0.85);
    color: #fff;
    font-size: 12.5px;
    font-weight: 700;
}
.dl-star {
    position: absolute;
    z-index: 3;
    right: 12px;
    top: 12px;
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border: 0;
    border-radius: 50%;
    cursor: pointer;
    background: rgba(255, 255, 255, 0.92);
    color: #6b6573;
    font-size: 19px;
    transition: transform 0.15s ease;
}
.dl-star:hover {
    transform: scale(1.12);
}
.dl-star.on {
    background: #ffd21f;
    color: #17151b;
}
.dl-body {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 6px;
    padding: 14px 18px 12px;
}
.dl-tags {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    min-height: 22px;
}
.dl-body h3 {
    margin: 0;
    font-size: 17px;
    line-height: 1.25;
    font-weight: 800;
}
.dl-body p {
    margin: 0;
    font-size: 13.5px;
    line-height: 1.5;
    color: var(--a-muted);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
.dl-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 10px 14px 12px 18px;
    border-top: 1px solid var(--a-line);
    font-size: 12.5px;
}
.dl-views {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: var(--a-muted);
    font-weight: 600;
}
.dl-tools {
    display: flex;
    align-items: center;
    gap: 6px;
}
.dl-preview {
    display: flex;
    flex-direction: column;
    gap: 12px;
}
.dl-preview p {
    margin: 0;
    color: var(--a-muted);
    line-height: 1.55;
}
.dl-cover-btns {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
}
@media (max-width: 820px) {
    .dl-stats {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

.dl-cover-prev {
    position: relative;
    flex: none;
    width: 210px;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    border-radius: 14px;
    border: 2px dashed var(--a-line);
    display: grid;
    place-items: center;
    color: var(--a-dim, #6b6573);
    font-size: 30px;
    background: var(--a-surface);
}
.dl-cover-prev img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.dl-cover-row {
    display: flex;
    gap: 16px;
    align-items: flex-start;
    flex-wrap: wrap;
}
.dl-cover-row .sf-cover-fields {
    flex: 1;
    min-width: 200px;
}
</style>
