<script setup lang="ts">
import { Head, Link, router } from '@inertiajs/vue3';
import { computed, onBeforeUnmount, ref } from 'vue';
import {
    PhArrowCounterClockwise,
    PhCheckCircle,
    PhDownloadSimple,
    PhEye,
    PhFilePdf,
    PhSignature,
    PhTrash,
    PhUploadSimple,
    PhX,
} from '@phosphor-icons/vue';
import { fmtDateTime } from '@/lib/admin';
import {
    pdfBlobUrl,
    PdfSignError,
    signPdf,
    type SignatureSettings,
} from '@/lib/pdfSign';

type Signed = {
    id: number;
    original_name: string;
    size: number;
    pages: number;
    created_at: string;
};

const props = defineProps<{
    settings: SignatureSettings;
    history: Signed[];
}>();

const MAX = 60 * 1024 * 1024;

const file = ref<File | null>(null);
const error = ref('');
const over = ref(false);
const working = ref(false);
const copyFailed = ref(false);
const input = ref<HTMLInputElement | null>(null);

/** Before signing: the file the coach picked. After: the signed copy. */
const localUrl = ref<string | null>(null);
const result = ref<{
    url: string;
    name: string;
    pages: number;
    size: number;
} | null>(null);

const size = (b: number) =>
    b > 1048576
        ? `${(b / 1048576).toFixed(1)} MB`
        : `${Math.max(1, Math.round(b / 1024))} KB`;

const revoke = (u: string | null) => u && URL.revokeObjectURL(u);
onBeforeUnmount(() => {
    revoke(localUrl.value);
    revoke(result.value?.url ?? null);
});

const choose = (f?: File | null) => {
    error.value = '';
    if (!f) return;
    if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') {
        error.value =
            'That file is not a PDF. Please choose a file ending in .pdf.';
        return;
    }
    if (f.size > MAX) {
        error.value =
            'That PDF is bigger than 60 MB. Try compressing it first.';
        return;
    }
    revoke(localUrl.value);
    revoke(result.value?.url ?? null);
    result.value = null;
    file.value = f;
    localUrl.value = URL.createObjectURL(f);
};
const onDrop = (e: DragEvent) => {
    over.value = false;
    choose(e.dataTransfer?.files?.[0]);
};
const clear = () => {
    revoke(localUrl.value);
    localUrl.value = null;
    file.value = null;
    error.value = '';
    if (input.value) input.value.value = '';
};

const xsrf = () =>
    decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ?? '');

/** Keep a copy on the server so it appears in "Recently signed". Never blocks the download. */
const keepCopy = async (bytes: Uint8Array, name: string, pages: number) => {
    try {
        const body = new FormData();
        body.append(
            'pdf',
            new Blob([bytes as BlobPart], { type: 'application/pdf' }),
            'signed.pdf',
        );
        body.append('original_name', name);
        body.append('pages', String(pages));
        const res = await fetch('/coach/sign-pdf', {
            method: 'POST',
            body,
            credentials: 'same-origin',
            headers: { 'X-XSRF-TOKEN': xsrf(), Accept: 'application/json' },
        });
        if (!res.ok) throw new Error();
        router.reload({ only: ['history'] });
    } catch {
        copyFailed.value = true;
    }
};

const submit = async () => {
    if (!file.value || working.value) return;
    working.value = true;
    copyFailed.value = false;
    error.value = '';
    try {
        const name = file.value.name;
        const { bytes, pages } = await signPdf(
            await file.value.arrayBuffer(),
            props.settings,
        );
        revoke(result.value?.url ?? null);
        result.value = {
            url: pdfBlobUrl(bytes),
            name,
            pages,
            size: bytes.length,
        };
        clear();
        void keepCopy(bytes, name, pages);
        requestAnimationFrame(() =>
            document
                .getElementById('sp-result')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        );
    } catch (e) {
        error.value =
            e instanceof PdfSignError
                ? e.message
                : 'Something went wrong while signing this file. Please try another PDF.';
    } finally {
        working.value = false;
    }
};

const downloadName = computed(() => {
    const base = (result.value?.name || 'document')
        .replace(/\.pdf$/i, '')
        .replace(/[^\w\- ]+/g, '')
        .trim();
    return `${base || 'document'}-signed.pdf`;
});
const again = () => {
    revoke(result.value?.url ?? null);
    result.value = null;
    clear();
};
const remove = (s: Signed) => {
    if (window.confirm(`Delete the signed copy of "${s.original_name}"?`))
        router.delete(`/coach/sign-pdf/${s.id}`, { preserveScroll: true });
};

const summary = computed(() =>
    props.settings.layout === 'center'
        ? 'One large stamp in the middle'
        : 'Repeated across the page',
);
</script>

<template>
    <Head title="Sign a PDF" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Tools</span>
            <h1 class="a-title">Sign a PDF</h1>
            <p class="a-sub">
                Adding your name and website across the pages helps protect your
                free worksheets and promotes English Mama wherever they are
                shared.
            </p>
        </div>
        <div class="a-head-actions">
            <Link href="/coach/signature" class="a-btn"
                >Signature Settings</Link
            >
        </div>
    </div>

    <!-- Finished: preview + download -->
    <section v-if="result" id="sp-result" class="a-card sp-result">
        <div class="sp-done">
            <span class="sp-done-icon"><PhCheckCircle weight="fill" /></span>
            <div class="sp-done-text">
                <strong>Your PDF is signed and ready</strong>
                <span
                    >{{ result.name }} · {{ result.pages }}
                    {{ result.pages === 1 ? 'page' : 'pages' }} ·
                    {{ size(result.size) }}</span
                >
            </div>
            <a :href="result.url" :download="downloadName" class="a-btn primary"
                ><PhDownloadSimple /> Download Signed PDF</a
            >
            <button type="button" class="a-btn" @click="again">
                <PhArrowCounterClockwise /> Sign Another
            </button>
        </div>
        <p
            v-if="copyFailed"
            class="sp-error"
            role="alert"
            style="margin: 0 18px 14px"
        >
            A copy could not be saved under "Recently signed". Please download
            your signed PDF now.
        </p>
        <div class="sp-result-bar">
            <strong><PhEye weight="duotone" /> Preview</strong>
            <span class="a-dim"
                >Scroll through the pages to check the signature.</span
            >
        </div>
        <iframe
            class="sp-frame"
            :src="`${result.url}#view=FitH`"
            title="Signed PDF preview"
        ></iframe>
    </section>

    <div class="sp-grid">
        <!-- Upload -->
        <section class="a-card sp-card">
            <header class="sp-head">
                <span class="sp-step">1</span>
                <div>
                    <h2>Choose your PDF</h2>
                    <p>Drag it here, or click to pick it from your computer.</p>
                </div>
            </header>

            <form @submit.prevent="submit">
                <label
                    class="sp-drop"
                    :class="{ over, filled: file, bad: error }"
                    @dragover.prevent="over = true"
                    @dragleave.prevent="over = false"
                    @drop.prevent="onDrop"
                >
                    <input
                        ref="input"
                        type="file"
                        accept="application/pdf,.pdf"
                        class="sp-input"
                        @change="
                            choose(
                                ($event.target as HTMLInputElement).files?.[0],
                            )
                        "
                    />
                    <template v-if="!file">
                        <PhUploadSimple weight="duotone" />
                        <strong>Drop your PDF here</strong>
                        <span>or <u>browse your files</u> · up to 60 MB</span>
                    </template>
                    <template v-else>
                        <PhFilePdf weight="duotone" />
                        <strong>{{ file.name }}</strong>
                        <span>{{ size(file.size) }}</span>
                    </template>
                </label>
                <p v-if="error" class="sp-error" role="alert">{{ error }}</p>

                <div v-if="localUrl" class="sp-local">
                    <span class="sp-local-label"
                        ><PhEye weight="duotone" /> Your file (before
                        signing)</span
                    >
                    <iframe
                        class="sp-frame small"
                        :src="`${localUrl}#view=FitH&toolbar=0`"
                        title="Your PDF"
                    ></iframe>
                </div>

                <div v-if="working" class="sp-progress">
                    <div class="sp-progress-top">
                        <span>Adding your signature…</span>
                    </div>
                    <div class="sp-bar"><span style="width: 100%"></span></div>
                </div>

                <div class="sp-actions">
                    <button
                        type="submit"
                        class="a-btn primary"
                        :disabled="!file || working"
                    >
                        <PhSignature />
                        {{ working ? 'Working…' : 'Sign This PDF' }}
                    </button>
                    <button
                        v-if="file && !working"
                        type="button"
                        class="a-btn ghost"
                        @click="clear"
                    >
                        <PhX /> Remove File
                    </button>
                </div>
            </form>
        </section>

        <!-- What will be added -->
        <aside class="a-card sp-card">
            <header class="sp-head">
                <span class="sp-step alt">2</span>
                <div>
                    <h2>What will be added</h2>
                    <p>Taken from your signature settings.</p>
                </div>
            </header>

            <div class="sp-sample">
                <div class="sp-page">
                    <span
                        class="sp-stamp"
                        :style="{
                            color: settings.color,
                            opacity: Math.min(1, settings.opacity / 100 + 0.25),
                            transform: `translate(-50%, -50%) rotate(${-settings.angle}deg)`,
                        }"
                    >
                        <img
                            v-if="settings.use_logo && settings.logo_url"
                            :src="settings.logo_url"
                            alt=""
                        />
                        <b>{{ settings.text }}</b>
                        <small v-if="settings.url">{{ settings.url }}</small>
                    </span>
                    <i
                        v-for="n in 8"
                        :key="n"
                        class="sp-line"
                        :style="{ width: `${60 + ((n * 17) % 35)}%` }"
                    ></i>
                </div>
            </div>

            <dl class="sp-facts">
                <div>
                    <dt>Name</dt>
                    <dd>{{ settings.text }}</dd>
                </div>
                <div>
                    <dt>Website</dt>
                    <dd>{{ settings.url || '—' }}</dd>
                </div>
                <div>
                    <dt>Style</dt>
                    <dd>{{ summary }}</dd>
                </div>
            </dl>
            <Link href="/coach/signature" class="sp-link"
                >Change how it looks →</Link
            >
        </aside>
    </div>

    <!-- History -->
    <section class="a-card" style="margin-top: 16px">
        <div class="a-card-head">
            <div>
                <h2 class="a-card-title">Recently signed</h2>
                <p class="a-card-sub">
                    Download any of them again whenever you need.
                </p>
            </div>
        </div>
        <div v-if="!history.length" class="a-empty" style="padding: 18px">
            Nothing yet. Your signed PDFs will be listed here.
        </div>
        <div v-else class="a-list">
            <div v-for="s in history" :key="s.id" class="a-list-row">
                <span class="sp-file"><PhFilePdf weight="duotone" /></span>
                <div class="grow">
                    <span class="a-strong">{{ s.original_name }}</span>
                    <div class="a-dim">
                        {{ s.pages }} {{ s.pages === 1 ? 'page' : 'pages' }} ·
                        {{ size(s.size) }} ·
                        {{ fmtDateTime(s.created_at) }}
                    </div>
                </div>
                <a
                    :href="`/coach/sign-pdf/${s.id}/preview`"
                    target="_blank"
                    rel="noopener"
                    class="a-btn sm"
                    ><PhEye /> Preview</a
                >
                <a :href="`/coach/sign-pdf/${s.id}/download`" class="a-btn sm"
                    ><PhDownloadSimple /> Download</a
                >
                <button
                    type="button"
                    class="a-btn ghost sm icon danger"
                    :aria-label="`Delete ${s.original_name}`"
                    @click="remove(s)"
                >
                    <PhTrash />
                </button>
            </div>
        </div>
    </section>
</template>

<style scoped>
.sp-grid {
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: 16px;
    align-items: start;
}
.sp-card {
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 22px;
}
.sp-head {
    display: flex;
    gap: 12px;
    align-items: flex-start;
}
.sp-head h2 {
    margin: 0;
    font-size: 16px;
    font-weight: 800;
    color: var(--a-ink);
}
.sp-head p {
    margin: 2px 0 0;
    font-size: 13px;
    color: var(--a-muted);
}
.sp-step {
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
}
.sp-step.alt {
    color: #17151b;
    background: var(--a-yellow);
}

.sp-drop {
    display: grid;
    justify-items: center;
    gap: 6px;
    padding: 44px 20px;
    text-align: center;
    border: 2px dashed var(--a-line-strong);
    border-radius: 18px;
    background: var(--a-surface-2);
    color: var(--a-muted);
    cursor: pointer;
    transition:
        border-color 0.2s,
        background-color 0.2s;
}
.sp-drop:hover,
.sp-drop.over {
    border-color: var(--a-pink);
    background: var(--a-pink-soft);
}
.sp-drop.filled {
    border-style: solid;
    border-color: var(--a-good);
    background: var(--a-good-soft);
}
.sp-drop.bad {
    border-color: var(--a-bad);
}
.sp-drop svg {
    width: 46px;
    height: 46px;
    color: var(--a-pink);
}
.sp-drop.filled svg {
    color: var(--a-good);
}
.sp-drop strong {
    font-size: 15px;
    color: var(--a-ink);
    word-break: break-all;
}
.sp-input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
}
.sp-drop:focus-within {
    outline: 3px solid var(--a-pink-soft);
    outline-offset: 2px;
}
.sp-error {
    margin: 10px 0 0;
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 600;
    color: var(--a-bad);
    background: var(--a-bad-soft);
}
.sp-actions {
    display: flex;
    gap: 10px;
    margin-top: 16px;
    flex-wrap: wrap;
}
.sp-progress {
    margin-top: 14px;
    padding: 12px 14px;
    border-radius: 12px;
    background: var(--a-pink-soft);
}
.sp-progress-top {
    display: flex;
    justify-content: space-between;
    margin-bottom: 6px;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--a-pink-ink);
}
.sp-bar {
    height: 8px;
    border-radius: 999px;
    background: var(--a-surface);
    overflow: hidden;
}
.sp-bar span {
    display: block;
    height: 100%;
    background: var(--a-pink);
    transition: width 0.2s;
}

.sp-sample {
    display: grid;
    place-items: center;
    padding: 18px;
    border-radius: 16px;
    background: linear-gradient(
        135deg,
        var(--a-pink-soft),
        var(--a-yellow-soft)
    );
}
.sp-page {
    position: relative;
    width: 150px;
    height: 200px;
    padding: 18px 14px;
    display: flex;
    flex-direction: column;
    gap: 9px;
    overflow: hidden;
    border-radius: 6px;
    background: #fff;
    box-shadow: 0 10px 24px -10px rgba(23, 21, 27, 0.35);
}
.sp-line {
    display: block;
    height: 5px;
    border-radius: 3px;
    background: #e9e5ee;
}
.sp-stamp {
    position: absolute;
    left: 50%;
    top: 50%;
    z-index: 1;
    display: grid;
    justify-items: center;
    gap: 1px;
    white-space: nowrap;
}
.sp-stamp b {
    font-size: 21px;
    font-weight: 900;
}
.sp-stamp small {
    font-size: 8px;
    font-weight: 700;
}
.sp-stamp img {
    height: 22px;
}
.sp-facts {
    display: grid;
    gap: 8px;
    margin: 0;
}
.sp-facts div {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--a-line);
    font-size: 13px;
}
.sp-facts dt {
    color: var(--a-muted);
}
.sp-facts dd {
    margin: 0;
    font-weight: 700;
    text-align: right;
    color: var(--a-ink);
    word-break: break-all;
}
.sp-link {
    font-size: 13px;
    font-weight: 800;
    color: var(--a-pink);
    text-decoration: none;
}
.sp-link:hover {
    text-decoration: underline;
}

.sp-done {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
    padding: 18px 20px;
    border-bottom: 1px solid var(--a-line);
    background: var(--a-good-soft);
}
.sp-done-icon svg {
    width: 38px;
    height: 38px;
    color: var(--a-good);
}
.sp-done-text {
    flex: 1;
    min-width: 200px;
    display: flex;
    flex-direction: column;
}
.sp-done-text strong {
    font-size: 16px;
    color: var(--a-ink);
}
.sp-done-text span {
    font-size: 13px;
    color: var(--a-ink-2);
    word-break: break-all;
}
.sp-file {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 12px;
    color: var(--a-pink);
    background: var(--a-pink-soft);
}
.sp-file svg {
    width: 22px;
    height: 22px;
}

@media (max-width: 900px) {
    .sp-grid {
        grid-template-columns: 1fr;
    }
}
.sp-result {
    margin: 0 0 16px;
    padding: 0;
    overflow: hidden;
}
.sp-result-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    padding: 14px 18px;
    border-bottom: 1px solid var(--a-line);
}
.sp-result-bar strong {
    display: inline-flex;
    align-items: center;
    gap: 8px;
}
.sp-frame {
    display: block;
    width: 100%;
    height: 640px;
    border: 0;
    background: var(--a-surface-2);
}
.sp-frame.small {
    height: 320px;
    border: 1px solid var(--a-line);
    border-radius: 12px;
}
.sp-local {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 14px;
}
.sp-local-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12.5px;
    font-weight: 800;
    color: var(--a-muted);
}
</style>
