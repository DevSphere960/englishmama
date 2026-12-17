<script setup lang="ts">
import { Head, router, useForm } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { PhArrowSquareOut, PhPencilSimple, PhTrash } from '@phosphor-icons/vue';
import AdmModal from '@/components/admin/AdmModal.vue';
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

const edit = (m?: Record<string, any>) => {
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
                + Add worksheet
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
        @close="open = false"
    >
        <form id="mat-form" class="a-form" @submit.prevent="save">
            <div class="a-field">
                <label class="a-label" for="mt-store">Storage & File Source</label>
                <select id="mt-store" v-model="form.storage_provider" class="a-input">
                    <option value="local">Laravel Server Storage (/storage)</option>
                    <option value="cloudflare">
                        Cloudflare R2 Bucket (10 GB Free){{ r2Configured ? ' ✓ Ready' : ' — Add keys in Settings' }}
                    </option>
                    <option value="custom">External Link (YouTube, Shorts, Instagram, TikTok, R2 URL)</option>
                </select>
            </div>
            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="mt-t">Title (English) *</label
                    ><input
                        id="mt-t"
                        v-model="form.title"
                        class="a-input"
                        required
                    /><span v-if="form.errors.title" class="a-error">{{
                        form.errors.title
                    }}</span>
                </div>
                <div class="a-field">
                    <label class="a-label" for="mt-tp">Title (Polish)</label
                    ><input
                        id="mt-tp"
                        v-model="form.title_pl"
                        class="a-input"
                    />
                </div>
            </div>
            <div class="a-row three">
                <div class="a-field">
                    <label class="a-label" for="mt-cat">Category</label>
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
                    <label class="a-label" for="mt-lvl">Level</label
                    ><select id="mt-lvl" v-model="form.level" class="a-input">
                        <option v-for="l in LEVELS" :key="l" :value="l">
                            {{ l }}
                        </option>
                    </select>
                </div>
                <div class="a-field">
                    <label class="a-label" for="mt-price">Price (£) *</label
                    ><input
                        id="mt-price"
                        v-model="form.price"
                        type="number"
                        step="0.01"
                        min="0"
                        class="a-input"
                        required
                    /><span class="a-hint">0 = free</span>
                </div>
            </div>
            <div class="a-field">
                <label class="a-label" for="mt-store">Storage & File Source</label>
                <select id="mt-store" v-model="form.storage_provider" class="a-input">
                    <option value="local">Laravel Server Storage (/storage)</option>
                    <option value="cloudflare">
                        Cloudflare R2 Bucket (10 GB Free){{ r2Configured ? ' ✓ Ready' : ' — Add keys in Settings' }}
                    </option>
                    <option value="custom">External Link (YouTube, Shorts, Instagram, TikTok, R2 URL)</option>
                </select>
            </div>
            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="mt-pdf-file"
                        >Upload PDF / digital product file</label
                    ><input
                        id="mt-pdf-file"
                        type="file"
                        accept=".pdf,.zip,.mp3,.mp4,.webm,.mov"
                        class="a-input"
                        @change="
                            (e: Event) =>
                                (form.pdf_file =
                                    (e.target as HTMLInputElement).files?.[0] ??
                                    null)
                        "
                    />
                    <span class="a-hint">PDF, ZIP, Audio or Video (up to 500MB).</span>
                </div>
                <div class="a-field">
                    <label class="a-label" for="mt-file"
                        >Or paste Full PDF link</label
                    ><input
                        id="mt-file"
                        v-model="form.file_url"
                        class="a-input"
                        placeholder="https://... or /storage/..."
                    />
                </div>
            </div>
            <div class="a-field">
                <label class="a-label" for="mt-store">Storage & File Source</label>
                <select id="mt-store" v-model="form.storage_provider" class="a-input">
                    <option value="local">Laravel Server Storage (/storage)</option>
                    <option value="cloudflare">
                        Cloudflare R2 Bucket (10 GB Free){{ r2Configured ? ' ✓ Ready' : ' — Add keys in Settings' }}
                    </option>
                    <option value="custom">External Link (YouTube, Shorts, Instagram, TikTok, R2 URL)</option>
                </select>
            </div>
            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="mt-img-file"
                        >Upload cover / preview image</label
                    ><input
                        id="mt-img-file"
                        type="file"
                        accept="image/*"
                        class="a-input"
                        @change="
                            (e: Event) =>
                                (form.preview_image_file =
                                    (e.target as HTMLInputElement).files?.[0] ??
                                    null)
                        "
                    />
                </div>
                <div class="a-field">
                    <label class="a-label" for="mt-trial-file"
                        >Upload teaser video (optional)</label
                    ><input
                        id="mt-trial-file"
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        class="a-input"
                        @change="
                            (e: Event) =>
                                (form.trial_video_file =
                                    (e.target as HTMLInputElement).files?.[0] ??
                                    null)
                        "
                    />
                </div>
            </div>
            <div class="a-field">
                <label class="a-label" for="mt-store">Storage & File Source</label>
                <select id="mt-store" v-model="form.storage_provider" class="a-input">
                    <option value="local">Laravel Server Storage (/storage)</option>
                    <option value="cloudflare">
                        Cloudflare R2 Bucket (10 GB Free){{ r2Configured ? ' ✓ Ready' : ' — Add keys in Settings' }}
                    </option>
                    <option value="custom">External Link (YouTube, Shorts, Instagram, TikTok, R2 URL)</option>
                </select>
            </div>
            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="mt-d"
                        >Description (English) *</label
                    ><textarea
                        id="mt-d"
                        v-model="form.description"
                        class="a-input"
                        rows="3"
                        required
                    ></textarea
                    ><span v-if="form.errors.description" class="a-error">{{
                        form.errors.description
                    }}</span>
                </div>
                <div class="a-field">
                    <label class="a-label" for="mt-dp"
                        >Description (Polish)</label
                    ><textarea
                        id="mt-dp"
                        v-model="form.description_pl"
                        class="a-input"
                        rows="3"
                    ></textarea>
                </div>
            </div>
            <div class="a-field">
                <label class="a-label" for="mt-free"
                    >Free preview text (shown openly)</label
                ><textarea
                    id="mt-free"
                    v-model="form.free_preview_text"
                    class="a-input"
                    rows="3"
                    placeholder="Exercise 1 sample: the first 5 sentences and vocabulary list…"
                ></textarea>
            </div>
            <div class="a-field">
                <label class="a-label" for="mt-lock"
                    >What's locked (shown over the blurred part)</label
                ><textarea
                    id="mt-lock"
                    v-model="form.locked_content_summary"
                    class="a-input"
                    rows="2"
                    placeholder="Pages 2–15: 50 exercises, audio and answers…"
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
                form="mat-form"
                class="a-btn primary"
                :disabled="form.processing"
            >
                {{ form.id ? 'Save changes' : 'Save worksheet' }}
            </button>
        </template>
    </AdmModal>
</template>
