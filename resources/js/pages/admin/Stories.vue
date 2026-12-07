<script setup lang="ts">
import { Head, router, useForm } from '@inertiajs/vue3';
import { ref } from 'vue';
import { PhPencilSimple, PhTrash } from '@phosphor-icons/vue';
import AdmModal from '@/components/admin/AdmModal.vue';

defineProps<{ stories: Array<Record<string, any>> }>();

const CATEGORIES: Record<string, string> = {
    conversational: 'Conversational',
    business: 'Business English',
    grammar: 'Grammar & slang',
    listening: 'Listening',
    roleplays: 'Role-plays',
    all: 'All categories',
};

const blank = () => ({
    id: null as number | null,
    title: '',
    title_pl: '',
    category: 'conversational',
    type: 'video',
    storage_provider: 'cloudflare',
    media_url: '',
    trial_video_url: '',
    thumbnail_url: '',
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
                        <td>{{ CATEGORIES[s.category] || s.category }}</td>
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
        <p class="a-hint" style="margin: 0 0 14px">
            Tip: upload videos to Cloudflare R2 or Stream (free tier) and paste
            the public link. A 30-second teaser lets students preview before
            buying.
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
                    <label class="a-label" for="st-cat">Category</label
                    ><select
                        id="st-cat"
                        v-model="form.category"
                        class="a-input"
                    >
                        <option
                            v-for="(l, k) in CATEGORIES"
                            :key="k"
                            :value="k"
                        >
                            {{ l }}
                        </option>
                    </select>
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
                <label class="a-label" for="st-media">Video / file link *</label
                ><input
                    id="st-media"
                    v-model="form.media_url"
                    class="a-input"
                    placeholder="https://pub-….r2.dev/video.mp4"
                    required
                /><span v-if="form.errors.media_url" class="a-error">{{
                    form.errors.media_url
                }}</span>
            </div>
            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="st-trial"
                        >Teaser video link</label
                    ><input
                        id="st-trial"
                        v-model="form.trial_video_url"
                        class="a-input"
                    />
                </div>
                <div class="a-field">
                    <label class="a-label" for="st-thumb"
                        >Thumbnail image link</label
                    ><input
                        id="st-thumb"
                        v-model="form.thumbnail_url"
                        class="a-input"
                    />
                </div>
            </div>
            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="st-store">Stored on</label
                    ><select
                        id="st-store"
                        v-model="form.storage_provider"
                        class="a-input"
                    >
                        <option value="cloudflare">
                            Cloudflare R2 / Stream
                        </option>
                        <option value="custom">Other link</option>
                    </select>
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
