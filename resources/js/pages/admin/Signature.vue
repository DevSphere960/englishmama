<script setup lang="ts">
import { Head, Link, useForm } from '@inertiajs/vue3';
import { computed, onBeforeUnmount, ref } from 'vue';
import { pdfBlobUrl, samplePdf, type SignatureSettings } from '@/lib/pdfSign';
import {
    PhArrowSquareOut,
    PhCaretDown,
    PhCheck,
    PhCheckCircle,
    PhImage,
    PhSignature,
    PhSliders,
    PhTrash,
    PhUploadSimple,
} from '@phosphor-icons/vue';

const props = defineProps<{ settings: Record<string, any> }>();

/** A sample page with the current (even unsaved) settings, made right here in the browser. */
const sampling = ref(false);
const openSample = async () => {
    if (sampling.value) return;
    sampling.value = true;
    const tab = window.open('', '_blank'); // opened first so pop-up blockers allow it
    try {
        const bytes = await samplePdf({
            text: form.text,
            url: form.url,
            use_logo: form.use_logo && !form.remove_logo,
            logo_url: logoSrc.value,
            color: form.color,
            opacity: form.opacity,
            font_size: form.font_size,
            angle: form.angle,
            layout: form.layout,
            spacing: form.spacing,
            footer_enabled: form.footer_enabled,
            footer_text: form.footer_text,
        } as SignatureSettings);
        const url = pdfBlobUrl(bytes);
        if (tab) tab.location.href = url;
        else window.location.href = url;
    } catch {
        tab?.close();
        window.alert('Could not prepare the sample. Please try again.');
    } finally {
        sampling.value = false;
    }
};
const s = props.settings;

const form = useForm({
    text: s.text ?? 'EnglishMama',
    url: s.url ?? '',
    use_logo: !!s.use_logo,
    logo: null as File | null,
    remove_logo: false,
    color: s.color ?? '#e0067a',
    opacity: Number(s.opacity ?? 18),
    font_size: Number(s.font_size ?? 34),
    angle: Number(s.angle ?? 45),
    layout: s.layout ?? 'tiled',
    spacing: Number(s.spacing ?? 40),
    footer_enabled: !!s.footer_enabled,
    footer_text: s.footer_text ?? '',
});

/* Logo preview: the saved one, or the file just picked */
const picked = ref('');
const savedLogo = ref<string | null>(s.logo_url ?? null);
const logoSrc = computed(() =>
    form.remove_logo ? '' : picked.value || savedLogo.value || '',
);
const onLogo = (e: Event) => {
    const f = (e.target as HTMLInputElement).files?.[0] ?? null;
    form.logo = f;
    form.remove_logo = false;
    if (picked.value) URL.revokeObjectURL(picked.value);
    picked.value = f ? URL.createObjectURL(f) : '';
    if (f) form.use_logo = true;
};
const removeLogo = () => {
    form.logo = null;
    form.remove_logo = true;
    form.use_logo = false;
    picked.value = '';
};
onBeforeUnmount(() => picked.value && URL.revokeObjectURL(picked.value));

const save = () =>
    form.post('/coach/signature', {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => {
            savedLogo.value = null;
            form.logo = null;
            form.remove_logo = false;
        },
    });

/* Live preview: an A4-shaped box scaled from PDF points */
type Preset = {
    key: string;
    name: string;
    hint: string;
    values: {
        layout: 'tiled' | 'center';
        opacity: number;
        font_size: number;
        angle: number;
        spacing: number;
    };
};
const PRESETS: Preset[] = [
    {
        key: 'light',
        name: 'Light',
        hint: 'Soft and unobtrusive',
        values: {
            layout: 'tiled',
            opacity: 12,
            font_size: 30,
            angle: 45,
            spacing: 55,
        },
    },
    {
        key: 'balanced',
        name: 'Balanced',
        hint: 'Recommended for most worksheets',
        values: {
            layout: 'tiled',
            opacity: 18,
            font_size: 34,
            angle: 45,
            spacing: 40,
        },
    },
    {
        key: 'bold',
        name: 'Bold',
        hint: 'Hard to miss, harder to remove',
        values: {
            layout: 'tiled',
            opacity: 32,
            font_size: 40,
            angle: 45,
            spacing: 30,
        },
    },
    {
        key: 'stamp',
        name: 'One Big Stamp',
        hint: 'A single large mark in the middle',
        values: {
            layout: 'center',
            opacity: 20,
            font_size: 40,
            angle: 35,
            spacing: 40,
        },
    },
];
const applyPreset = (pr: Preset) => Object.assign(form, pr.values);
const activePreset = computed(
    () =>
        PRESETS.find(
            (pr) =>
                pr.values.layout === form.layout &&
                pr.values.opacity === form.opacity &&
                pr.values.font_size === form.font_size &&
                pr.values.angle === form.angle &&
                (form.layout === 'center' ||
                    pr.values.spacing === form.spacing),
        )?.key ?? 'custom',
);
const SWATCHES = [
    { name: 'EnglishMama pink', value: '#e0067a' },
    { name: 'Deep purple', value: '#6d28d9' },
    { name: 'Ocean blue', value: '#1d6fd8' },
    { name: 'Forest green', value: '#15803d' },
    { name: 'Sunset orange', value: '#ea580c' },
    { name: 'Charcoal', value: '#3f3a46' },
];
const isCustomColor = computed(
    () =>
        !SWATCHES.some(
            (c) => c.value.toLowerCase() === String(form.color).toLowerCase(),
        ),
);
const showMore = ref(false);

/** Mini preview used on the style cards */
const thumbStyle = (v: Preset['values']) => {
    const f = v.font_size * 0.2 * (v.layout === 'center' ? 1.8 : 1);
    return {
        fontSize: `${f}px`,
        opacity: Math.min(0.9, v.opacity / 100 + 0.12),
        transform: `translate(-50%, -50%) rotate(${-v.angle}deg)`,
        gap: `${3 + v.spacing * 0.05}px`,
    };
};

const SCALE = 0.62; // preview px per PDF point
const stampFont = computed(
    () => form.font_size * SCALE * (form.layout === 'center' ? 1.8 : 1),
);
const tileCount = computed(() => (form.layout === 'center' ? 1 : 60));
const gap = computed(() => 12 + (form.spacing / 100) * stampFont.value * 1.4);
</script>

<template>
    <Head title="Signature Settings" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Tools</span>
            <h1 class="a-title">Signature Settings</h1>
            <p class="a-sub">
                This is the mark added to your free PDFs so people remember
                where they came from. Choose what it says and how it looks. The
                preview on the right updates as you go.
            </p>
        </div>
        <div class="a-head-actions">
            <Link href="/coach/sign-pdf" class="a-btn yellow"
                ><PhSignature /> Sign a PDF</Link
            >
        </div>
    </div>

    <form class="sg-grid" @submit.prevent="save">
        <div class="sg-col">
            <!-- 1. Words -->
            <section class="a-card sg-card">
                <header class="sg-head">
                    <span class="sg-step">1</span>
                    <div>
                        <h2>What should it say?</h2>
                        <p>These words are printed on every page.</p>
                    </div>
                </header>
                <div class="sg-two">
                    <div class="sg-field">
                        <label for="sg-text">Your name or brand</label>
                        <input
                            id="sg-text"
                            v-model="form.text"
                            class="a-input"
                            maxlength="60"
                            required
                            placeholder="EnglishMama"
                        />
                        <span v-if="form.errors.text" class="a-error">{{
                            form.errors.text
                        }}</span>
                    </div>
                    <div class="sg-field">
                        <label for="sg-url">Your website</label>
                        <input
                            id="sg-url"
                            v-model="form.url"
                            class="a-input"
                            placeholder="https://englishmama.network"
                        />
                        <span class="sg-hint"
                            >Printed under your name. Readers can click
                            it.</span
                        >
                        <span v-if="form.errors.url" class="a-error">{{
                            form.errors.url
                        }}</span>
                    </div>
                </div>

                <div class="sg-field">
                    <label>Your logo <small>optional</small></label>
                    <div class="sg-logo">
                        <span class="sg-logo-box">
                            <img
                                v-if="logoSrc"
                                :src="logoSrc"
                                alt="Logo preview"
                            />
                            <PhImage v-else weight="duotone" />
                        </span>
                        <div class="sg-logo-actions">
                            <label class="a-btn sm">
                                <PhUploadSimple />
                                {{ logoSrc ? 'Change Logo' : 'Upload Logo' }}
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg"
                                    class="sg-hidden"
                                    @change="onLogo"
                                />
                            </label>
                            <button
                                v-if="logoSrc"
                                type="button"
                                class="a-btn ghost sm danger"
                                @click="removeLogo"
                            >
                                <PhTrash /> Remove
                            </button>
                            <span class="sg-hint"
                                >PNG or JPG, up to 2 MB. It appears above your
                                name.</span
                            >
                        </div>
                    </div>
                    <label v-if="logoSrc" class="sg-switch">
                        <span>Show the logo on my PDFs</span>
                        <input
                            v-model="form.use_logo"
                            type="checkbox"
                            role="switch"
                        />
                        <i></i>
                    </label>
                    <span v-if="form.errors.logo" class="a-error">{{
                        form.errors.logo
                    }}</span>
                </div>
            </section>

            <!-- 2. Style -->
            <section class="a-card sg-card">
                <header class="sg-head">
                    <span class="sg-step">2</span>
                    <div>
                        <h2>Pick a style</h2>
                        <p>
                            Not sure? Keep <strong>Balanced</strong>. You can
                            change it any time.
                        </p>
                    </div>
                </header>
                <div class="sg-presets" role="radiogroup" aria-label="Style">
                    <button
                        v-for="pr in PRESETS"
                        :key="pr.key"
                        type="button"
                        role="radio"
                        :aria-checked="activePreset === pr.key"
                        class="sg-preset"
                        :class="{ on: activePreset === pr.key }"
                        @click="applyPreset(pr)"
                    >
                        <span
                            class="sg-thumb"
                            :style="{ color: form.color }"
                            aria-hidden="true"
                        >
                            <i
                                v-for="n in 5"
                                :key="n"
                                class="sg-thumb-line"
                                :style="{ width: `${50 + ((n * 19) % 40)}%` }"
                            ></i>
                            <span
                                class="sg-thumb-stamps"
                                :style="thumbStyle(pr.values)"
                            >
                                <b
                                    v-for="n in pr.values.layout === 'center'
                                        ? 1
                                        : 12"
                                    :key="n"
                                    >{{ form.text || 'Name' }}</b
                                >
                            </span>
                        </span>
                        <strong>{{ pr.name }}</strong>
                        <small>{{ pr.hint }}</small>
                    </button>
                </div>
                <p v-if="activePreset === 'custom'" class="sg-note">
                    You are using your own custom settings. Pick a style above
                    to go back to a ready-made one.
                </p>
            </section>

            <!-- 3. Colour -->
            <section class="a-card sg-card">
                <header class="sg-head">
                    <span class="sg-step">3</span>
                    <div>
                        <h2>Choose a colour</h2>
                        <p>Pick one that suits your worksheets.</p>
                    </div>
                </header>
                <div class="sg-swatches" role="radiogroup" aria-label="Colour">
                    <button
                        v-for="c in SWATCHES"
                        :key="c.value"
                        type="button"
                        role="radio"
                        :aria-checked="
                            String(form.color).toLowerCase() === c.value
                        "
                        class="sg-swatch"
                        :class="{
                            on: String(form.color).toLowerCase() === c.value,
                        }"
                        :style="{ background: c.value }"
                        :title="c.name"
                        :aria-label="c.name"
                        @click="form.color = c.value"
                    >
                        <PhCheck
                            v-if="String(form.color).toLowerCase() === c.value"
                            weight="bold"
                        />
                    </button>
                    <label
                        class="sg-swatch custom"
                        :class="{ on: isCustomColor }"
                        title="Pick any colour"
                    >
                        <input
                            v-model="form.color"
                            type="color"
                            aria-label="Pick any colour"
                        />
                        <span v-if="!isCustomColor">+</span>
                        <PhCheck v-else weight="bold" />
                    </label>
                </div>
            </section>

            <!-- 4. Bottom line -->
            <section class="a-card sg-card">
                <header class="sg-head">
                    <span class="sg-step">4</span>
                    <div>
                        <h2>Add a line at the bottom?</h2>
                        <p>
                            A small line on every page. Readers can click it to
                            visit your website.
                        </p>
                    </div>
                </header>
                <label class="sg-switch">
                    <span>Yes, add the bottom line</span>
                    <input
                        v-model="form.footer_enabled"
                        type="checkbox"
                        role="switch"
                    />
                    <i></i>
                </label>
                <div v-if="form.footer_enabled" class="sg-field">
                    <label for="sg-foot">What should it say?</label>
                    <input
                        id="sg-foot"
                        v-model="form.footer_text"
                        class="a-input"
                        maxlength="120"
                        placeholder="Free resource by EnglishMama"
                    />
                    <span class="sg-hint"
                        >Your website address is added after these words.</span
                    >
                </div>
            </section>

            <!-- More -->
            <section class="a-card sg-card sg-more">
                <button
                    type="button"
                    class="sg-more-toggle"
                    :aria-expanded="showMore"
                    @click="showMore = !showMore"
                >
                    <PhSliders weight="duotone" />
                    <span>
                        <strong>Fine-tune it yourself</strong>
                        <small>Optional. Only if you want full control.</small>
                    </span>
                    <PhCaretDown :class="{ open: showMore }" weight="bold" />
                </button>
                <div v-if="showMore" class="sg-sliders">
                    <div class="sg-field">
                        <label for="sg-op"
                            >How strong <b>{{ form.opacity }}%</b></label
                        >
                        <input
                            id="sg-op"
                            v-model.number="form.opacity"
                            type="range"
                            min="3"
                            max="60"
                        />
                        <span class="sg-scale"><i>Faint</i><i>Strong</i></span>
                    </div>
                    <div class="sg-field">
                        <label for="sg-size"
                            >Size <b>{{ form.font_size }}</b></label
                        >
                        <input
                            id="sg-size"
                            v-model.number="form.font_size"
                            type="range"
                            min="14"
                            max="90"
                        />
                        <span class="sg-scale"><i>Small</i><i>Large</i></span>
                    </div>
                    <div class="sg-field">
                        <label for="sg-angle"
                            >Tilt <b>{{ form.angle }}°</b></label
                        >
                        <input
                            id="sg-angle"
                            v-model.number="form.angle"
                            type="range"
                            min="-80"
                            max="80"
                        />
                        <span class="sg-scale"><i>Down</i><i>Up</i></span>
                    </div>
                    <div v-if="form.layout === 'tiled'" class="sg-field">
                        <label for="sg-gap"
                            >Space between <b>{{ form.spacing }}%</b></label
                        >
                        <input
                            id="sg-gap"
                            v-model.number="form.spacing"
                            type="range"
                            min="0"
                            max="100"
                        />
                        <span class="sg-scale"
                            ><i>Close</i><i>Far apart</i></span
                        >
                    </div>
                </div>
            </section>
        </div>

        <!-- Live preview -->
        <aside class="sg-preview-col">
            <div class="a-card sg-card sg-sticky">
                <header class="sg-head">
                    <div>
                        <h2>How your page will look</h2>
                        <p>Updates as you make changes.</p>
                    </div>
                </header>
                <div class="sg-sheet">
                    <i
                        v-for="n in 14"
                        :key="n"
                        class="sg-line"
                        :style="{ width: `${52 + ((n * 23) % 40)}%` }"
                    ></i>

                    <div
                        class="sg-stamps"
                        :style="{
                            transform: `translate(-50%, -50%) rotate(${-form.angle}deg)`,
                            color: form.color,
                            opacity: Math.min(0.9, form.opacity / 100 + 0.1),
                            gap: `${gap}px`,
                        }"
                    >
                        <span
                            v-for="n in tileCount"
                            :key="n"
                            class="sg-stamp"
                            :style="{
                                fontSize: `${stampFont}px`,
                                marginLeft:
                                    form.layout === 'tiled' &&
                                    Math.floor((n - 1) / 5) % 2
                                        ? `${stampFont * 2.2}px`
                                        : '0',
                            }"
                        >
                            <img
                                v-if="logoSrc && form.use_logo"
                                :src="logoSrc"
                                alt=""
                                :style="{ height: `${stampFont * 1.3}px` }"
                            />
                            <b>{{ form.text || 'Your name' }}</b>
                            <small
                                v-if="form.url"
                                :style="{
                                    fontSize: `${Math.max(6, stampFont * 0.4)}px`,
                                }"
                                >{{ form.url }}</small
                            >
                        </span>
                    </div>

                    <span v-if="form.footer_enabled" class="sg-foot">
                        {{
                            [form.footer_text, form.url]
                                .filter(Boolean)
                                .join('  ·  ')
                        }}
                    </span>
                </div>
                <button
                    type="button"
                    class="a-btn"
                    :disabled="sampling"
                    @click="openSample"
                >
                    <PhArrowSquareOut />
                    {{ sampling ? 'Preparing…' : 'See It on a Real PDF Page' }}
                </button>
            </div>
        </aside>

        <!-- Save bar -->
        <div class="sg-savebar">
            <span v-if="form.isDirty" class="sg-unsaved"
                ><i></i> You have changes that are not saved yet.</span
            >
            <span v-else-if="form.recentlySuccessful" class="sg-saved"
                ><PhCheckCircle weight="fill" /> Saved. New PDFs will use
                this.</span
            >
            <span v-else class="a-dim">Everything is saved.</span>
            <button
                type="submit"
                class="a-btn primary"
                :disabled="form.processing || !form.isDirty"
            >
                {{ form.processing ? 'Saving…' : 'Save Signature' }}
            </button>
        </div>
    </form>
</template>

<style scoped>
.sg-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 380px;
    gap: 16px;
    align-items: start;
}
.sg-col {
    display: flex;
    flex-direction: column;
    gap: 16px;
}
.sg-card {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 22px;
}
.sg-head {
    display: flex;
    align-items: flex-start;
    gap: 12px;
}
.sg-head > svg {
    flex: none;
    width: 38px;
    height: 38px;
    padding: 8px;
    border-radius: 12px;
    color: var(--a-pink);
    background: var(--a-pink-soft);
}
.sg-head h2 {
    margin: 0;
    font-size: 16px;
    font-weight: 800;
    color: var(--a-ink);
}
.sg-head h2 small,
.sg-field label small {
    font-size: 11.5px;
    font-weight: 700;
    color: var(--a-muted);
}
.sg-head p {
    margin: 2px 0 0;
    font-size: 13px;
    color: var(--a-muted);
}
.sg-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}
.sg-field > label {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--a-ink-2);
}
.sg-field > label b {
    color: var(--a-pink-ink);
}
.sg-seg {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px;
    padding: 4px;
    border-radius: 14px;
    background: var(--a-surface-2);
    border: 1px solid var(--a-line);
}
.sg-seg button {
    padding: 10px 8px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    font: inherit;
    font-size: 13px;
    font-weight: 800;
    color: var(--a-muted);
    cursor: pointer;
}
.sg-seg button.on {
    background: var(--a-surface);
    color: var(--a-pink-ink);
    box-shadow: var(--a-shadow);
}
.sg-color {
    display: flex;
    gap: 10px;
    align-items: center;
}
.sg-color input[type='color'] {
    width: 48px;
    height: 42px;
    padding: 3px;
    border: 1px solid var(--a-line-strong);
    border-radius: 12px;
    background: var(--a-surface);
    cursor: pointer;
}
.sg-color .a-input {
    max-width: 140px;
    font-family: ui-monospace, Menlo, monospace;
}
.sg-sliders {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 18px 22px;
}
input[type='range'] {
    width: 100%;
    accent-color: var(--a-pink);
}
.sg-scale {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    color: var(--a-muted);
}
.sg-scale i {
    font-style: normal;
}

.sg-logo {
    display: flex;
    align-items: center;
    gap: 16px;
}
.sg-logo-box {
    display: grid;
    place-items: center;
    width: 88px;
    height: 88px;
    border-radius: 18px;
    border: 1.5px dashed var(--a-line-strong);
    background: var(--a-surface-2);
    color: var(--a-muted);
    overflow: hidden;
}
.sg-logo-box img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
}
.sg-logo-box svg {
    width: 32px;
    height: 32px;
}
.sg-logo-actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
}
.sg-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
}
.sg-switch {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 14px;
    border-radius: 14px;
    border: 1px solid var(--a-line);
    background: var(--a-surface-2);
    font-size: 13.5px;
    font-weight: 700;
    cursor: pointer;
}
.sg-switch input {
    position: absolute;
    opacity: 0;
}
.sg-switch i {
    position: relative;
    flex: none;
    width: 46px;
    height: 26px;
    border-radius: 999px;
    background: var(--a-line-strong);
    transition: background-color 0.2s;
}
.sg-switch i::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.25);
    transition: transform 0.2s var(--a-ease);
}
.sg-switch input:checked + i {
    background: var(--a-pink);
}
.sg-switch input:checked + i::after {
    transform: translateX(20px);
}
.sg-switch input:focus-visible + i {
    outline: 3px solid var(--a-pink-soft);
    outline-offset: 2px;
}
.sg-save {
    display: flex;
    align-items: center;
    gap: 14px;
}
.sg-saved {
    font-size: 13px;
    font-weight: 700;
    color: var(--a-good);
}

/* Preview */
.sg-sticky {
    position: sticky;
    top: 84px;
}
.sg-sheet {
    position: relative;
    aspect-ratio: 595 / 842;
    width: 100%;
    padding: 14% 10%;
    display: flex;
    flex-direction: column;
    gap: 3.2%;
    overflow: hidden;
    border-radius: 8px;
    background: #fff;
    box-shadow: 0 14px 34px -14px rgba(23, 21, 27, 0.4);
    border: 1px solid var(--a-line);
}
.sg-line {
    display: block;
    height: 1.2%;
    min-height: 4px;
    border-radius: 3px;
    background: #e9e5ee;
}
.sg-stamps {
    position: absolute;
    left: 50%;
    top: 50%;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-content: center;
    width: 170%;
    pointer-events: none;
}
.sg-stamp {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    line-height: 1.15;
    white-space: nowrap;
}
.sg-stamp b {
    font-weight: 800;
}
.sg-stamp small {
    font-weight: 600;
}
.sg-stamp img {
    object-fit: contain;
    margin-bottom: 2px;
}
.sg-foot {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 2.4%;
    text-align: center;
    font-size: 8px;
    color: #6e6873;
}

@media (max-width: 1000px) {
    .sg-grid {
        grid-template-columns: 1fr;
    }
    .sg-preview-col {
        order: -1;
    }
    .sg-sticky {
        position: static;
    }
    .sg-sheet {
        max-width: 320px;
        margin: 0 auto;
    }
    .sg-sliders {
        grid-template-columns: 1fr;
    }
}

.sg-step {
    flex: none;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--a-pink), #ff5fa8);
    color: #fff;
    font-weight: 900;
    font-size: 14px;
}
.sg-two {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
}
.sg-hint {
    font-size: 12px;
    color: var(--a-muted);
}
.sg-note {
    margin: 0;
    padding: 10px 14px;
    border-radius: 12px;
    background: var(--a-yellow-soft);
    font-size: 13px;
}
.sg-presets {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
}
.sg-preset {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 10px;
    text-align: left;
    border: 1.5px solid var(--a-line);
    border-radius: 16px;
    background: var(--a-surface-2);
    color: var(--a-ink);
    cursor: pointer;
    transition:
        border-color 0.2s,
        box-shadow 0.2s,
        transform 0.2s;
}
.sg-preset:hover {
    transform: translateY(-2px);
    border-color: var(--a-line-strong);
}
.sg-preset.on {
    border-color: var(--a-pink);
    background: var(--a-pink-soft);
    box-shadow: 0 0 0 3px var(--a-pink-soft);
}
.sg-preset strong {
    font-size: 13.5px;
    margin-top: 4px;
}
.sg-preset small {
    font-size: 11.5px;
    color: var(--a-muted);
    line-height: 1.35;
}
.sg-thumb {
    position: relative;
    display: block;
    height: 96px;
    overflow: hidden;
    border-radius: 10px;
    background: #fff;
    border: 1px solid var(--a-line);
    padding: 10px 8px;
}
.sg-thumb-line {
    display: block;
    height: 4px;
    margin-bottom: 6px;
    border-radius: 3px;
    background: #e8e4ec;
}
.sg-thumb-stamps {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 170%;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    pointer-events: none;
}
.sg-thumb-stamps b {
    white-space: nowrap;
    font-weight: 900;
}
.sg-swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}
.sg-swatch {
    position: relative;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 3px solid var(--a-surface);
    border-radius: 50%;
    color: #fff;
    cursor: pointer;
    box-shadow: 0 0 0 1.5px var(--a-line-strong);
    transition:
        transform 0.15s,
        box-shadow 0.15s;
}
.sg-swatch:hover {
    transform: scale(1.08);
}
.sg-swatch.on {
    box-shadow: 0 0 0 3px var(--a-pink);
}
.sg-swatch.custom {
    background: conic-gradient(
        #e0067a,
        #ffc928,
        #15b87a,
        #1d6fd8,
        #6d28d9,
        #e0067a
    );
    overflow: hidden;
    font-weight: 900;
    font-size: 20px;
}
.sg-swatch.custom input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
}
.sg-more {
    padding: 0;
}
.sg-more-toggle {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 18px 22px;
    border: 0;
    background: none;
    font: inherit;
    text-align: left;
    color: var(--a-ink);
    cursor: pointer;
}
.sg-more-toggle > svg:first-child {
    width: 38px;
    height: 38px;
    padding: 8px;
    border-radius: 12px;
    color: var(--a-pink);
    background: var(--a-pink-soft);
}
.sg-more-toggle > span {
    flex: 1;
    display: flex;
    flex-direction: column;
}
.sg-more-toggle small {
    color: var(--a-muted);
    font-size: 12.5px;
}
.sg-more-toggle > svg:last-child {
    transition: transform 0.2s;
}
.sg-more-toggle > svg:last-child.open {
    transform: rotate(180deg);
}
.sg-more .sg-sliders {
    padding: 0 22px 22px;
}
.sg-savebar {
    grid-column: 1 / -1;
    position: sticky;
    bottom: 12px;
    z-index: 5;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 18px;
    border: 1px solid var(--a-line);
    border-radius: 16px;
    background: var(--a-surface);
    box-shadow: var(--a-shadow-lg);
}
.sg-unsaved {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-weight: 700;
    font-size: 13.5px;
}
.sg-unsaved i {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--a-yellow);
}
.sg-saved {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--a-good);
    font-weight: 800;
    font-size: 13.5px;
}
@media (max-width: 900px) {
    .sg-presets {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .sg-two {
        grid-template-columns: 1fr;
    }
}
</style>
