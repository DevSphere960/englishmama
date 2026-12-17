<script setup lang="ts">
import { Head, router, useForm } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { PhPencilSimple, PhTrash } from '@phosphor-icons/vue';
import AdmModal from '@/components/admin/AdmModal.vue';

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
    storage_provider: 'local',
    media_url: '',
    media_file: null as File | null,
    trial_video_url: '',
    trial_video_file: null as File | null,
    thumbnail_url: '',
    thumbnail_file: null as File | null,
    duration: '0:30',
    is_trending: true,
    caption: '',
});

const form = useForm(blank());
const open = ref(false);

const edit = (s?: Record<string, any>) => {
    form.clearErrors();
    form.defaults(blank());
    form.reset();
    customCategoryMode.value = false;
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
    open.value = true;
};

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
</script>

<template>
    <Head title="Stories & videos" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Content</span>
            <h1 class="a-title">Stories & videos</h1>
            <p class="a-sub">
                Short reels and PDFs shown in the round "stories" bar on the
                Home, Category and Detail pages.
            </p>
        </div>
        <div class="a-head-actions">
            <button type="button" class="a-btn primary" @click="edit()">
                + Add story
            </button>
        </div>
    </div>

    <section class="a-card flush">
        <div class="a-table-wrap">
            <table class="a-table">
                <thead>
                    <tr>
                        <th>Story</th>
                        <th>Type</th>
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
                                reel or PDF.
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
                                :class="s.type === 'video' ? 'pink' : 'yellow'"
                                >{{
                                    s.type === 'video' ? 'Video' : 'PDF'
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
        :title="form.id ? 'Edit story' : 'Add story'"
        wide
        @close="open = false"
    >
        <p class="a-sub">
            Upload real video files (MP4/WebM) or PDFs directly, or paste a
            Cloudflare / external link. You can pick any category or create a
            new one on the fly.
        </p>
        <form id="story-form" class="a-form" @submit.prevent="save">
            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="st-t">Title (English) *</label
                    ><input
                        id="st-t"
                        v-model="form.title"
                        class="a-input"
                        required
                    /><span v-if="form.errors.title" class="a-error">{{
                        form.errors.title
                    }}</span>
                </div>
                <div class="a-field">
                    <label class="a-label" for="st-tp">Title (Polish)</label
                    ><input
                        id="st-tp"
                        v-model="form.title_pl"
                        class="a-input"
                    />
                </div>
            </div>
            <div class="a-row three">
                <div class="a-field">
                    <label class="a-label" for="st-type">Type</label
                    ><select id="st-type" v-model="form.type" class="a-input">
                        <option value="video">Video / reel</option>
                        <option value="pdf">PDF worksheet</option>
                    </select>
                </div>
                <div class="a-field">
                    <label class="a-label" for="st-cat">Category</label>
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
                        placeholder="Type new category name"
                    />
                    <button
                        type="button"
                        class="a-hint"
                        style="background:none;border:0;padding:0;color:var(--a-pink);cursor:pointer;text-align:left;"
                        @click="customCategoryMode = !customCategoryMode"
                    >
                        {{ customCategoryMode ? '← Pick existing category' : '+ Type new category' }}
                    </button>
                </div>
                <div class="a-field">
                    <label class="a-label" for="st-dur">Duration</label
                    ><input
                        id="st-dur"
                        v-model="form.duration"
                        class="a-input"
                        placeholder="0:30"
                    />
                </div>
            </div>
            <div class="a-field">
                <label class="a-label" for="st-store">Storage & Video Source</label>
                <select id="st-store" v-model="form.storage_provider" class="a-input">
                    <option value="local">Laravel Server Storage (/storage)</option>
                    <option value="cloudflare">
                        Cloudflare R2 Bucket (10 GB Free){{ r2Configured ? ' ✓ Ready' : ' — Add keys in Settings' }}
                    </option>
                    <option value="custom">External Link (YouTube, Shorts, Instagram, TikTok, Snapchat)</option>
                </select>
            </div>
            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="st-media-file"
                        >Upload real Video / PDF file</label
                    ><input
                        id="st-media-file"
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime,application/pdf"
                        class="a-input"
                        @change="
                            (e: Event) =>
                                (form.media_file =
                                    (e.target as HTMLInputElement).files?.[0] ??
                                    null)
                        "
                    />
                    <span class="a-hint">Up to 500MB MP4, WebM, MOV or PDF.</span>
                </div>
                <div class="a-field">
                    <label class="a-label" for="st-media"
                        >Or paste Video / YouTube / IG / TikTok / Snapchat URL</label
                    ><input
                        id="st-media"
                        v-model="form.media_url"
                        class="a-input"
                        placeholder="https://youtube.com/shorts/... or /storage/..."
                    /><span v-if="form.errors.media_url" class="a-error">{{
                        form.errors.media_url
                    }}</span>
                </div>
            </div>
            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="st-thumb-file"
                        >Upload thumbnail image</label
                    ><input
                        id="st-thumb-file"
                        type="file"
                        accept="image/*"
                        class="a-input"
                        @change="
                            (e: Event) =>
                                (form.thumbnail_file =
                                    (e.target as HTMLInputElement).files?.[0] ??
                                    null)
                        "
                    />
                </div>
                <div class="a-field">
                    <label class="a-label" for="st-thumb"
                        >Or thumbnail image URL</label
                    ><input
                        id="st-thumb"
                        v-model="form.thumbnail_url"
                        class="a-input"
                    />
                </div>
            </div>
            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="st-trial"
                        >Teaser video link (optional)</label
                    ><input
                        id="st-trial"
                        v-model="form.trial_video_url"
                        class="a-input"
                    />
                </div>
                <div class="a-field" style="align-content: end">
                    <label class="a-check"
                        ><input v-model="form.is_trending" type="checkbox" />
                        Mark as trending (pink ring)</label
                    >
                </div>
            </div>
            <div class="a-field">
                <label class="a-label" for="st-cap">Caption for students</label
                ><textarea
                    id="st-cap"
                    v-model="form.caption"
                    class="a-input"
                    rows="2"
                ></textarea>
            </div>
            <div v-if="form.processing && form.progress" style="margin-top:10px;">
                <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:4px;">
                    <span>Uploading to {{ form.storage_provider === 'cloudflare' ? 'Cloudflare R2' : 'Server' }}…</span>
                    <span>{{ form.progress.percentage }}%</span>
                </div>
                <div style="height:8px;background:#f0e5ed;border-radius:999px;overflow:hidden;">
                    <div :style="{ width: `${form.progress.percentage}%`, height: '100%', background: '#e0067a', transition: 'width 0.15s ease' }"></div>
                </div>
            </div>
        </form>
        <template #foot>
            <button type="button" class="a-btn" @click="open = false">
                Cancel
            </button>
            <button
                type="submit"
                form="story-form"
                class="a-btn primary"
                :disabled="form.processing"
            >
                {{ form.id ? 'Save changes' : 'Publish story' }}
            </button>
        </template>
    </AdmModal>
</template>
