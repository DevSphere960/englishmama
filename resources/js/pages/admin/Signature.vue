<script setup lang="ts">
import { Head, Link, useForm } from '@inertiajs/vue3';
import { computed, onBeforeUnmount, ref } from 'vue';
import {
    PhArrowSquareOut,
    PhImage,
    PhPalette,
    PhSliders,
    PhTextAa,
    PhTrash,
} from '@phosphor-icons/vue';

const props = defineProps<{ settings: Record<string, any> }>();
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
const SCALE = 0.62; // preview px per PDF point
const stampFont = computed(() => form.font_size * SCALE * (form.layout === 'center' ? 1.8 : 1));
const tileCount = computed(() => (form.layout === 'center' ? 1 : 60));
const gap = computed(() => 12 + (form.spacing / 100) * stampFont.value * 1.4);
</script>

<template>
    <Head title="Signature settings" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Tools</span>
            <h1 class="a-title">Signature settings</h1>
            <p class="a-sub">
                Choose what is printed across your PDFs. You will see a live
                preview as you change things.
            </p>
        </div>
        <div class="a-head-actions">
            <a href="/coach/signature/preview" target="_blank" rel="noopener" class="a-btn"
                ><PhArrowSquareOut /> Open a Sample PDF</a
            >
            <Link href="/coach/sign-pdf" class="a-btn yellow">Sign a PDF</Link>
        </div>
    </div>

    <form class="sg-grid" @submit.prevent="save">
        <div class="sg-col">
            <!-- Text -->
            <section class="a-card sg-card">
                <header class="sg-head">
                    <PhTextAa weight="duotone" />
                    <div>
                        <h2>Your signature</h2>
                        <p>The words that appear on every page.</p>
                    </div>
                </header>
                <div class="sg-field">
                    <label for="sg-text">Name or brand</label>
                    <input id="sg-text" v-model="form.text" class="a-input" maxlength="60" required />
                    <span v-if="form.errors.text" class="a-error">{{ form.errors.text }}</span>
                </div>
                <div class="sg-field">
                    <label for="sg-url">Website address <small>shown under your name</small></label>
                    <input id="sg-url" v-model="form.url" class="a-input" placeholder="https://englishmama.network" />
                    <span v-if="form.errors.url" class="a-error">{{ form.errors.url }}</span>
                </div>
            </section>

            <!-- Logo -->
            <section class="a-card sg-card">
                <header class="sg-head">
                    <PhImage weight="duotone" />
                    <div>
                        <h2>Logo <small>optional</small></h2>
                        <p>Shown above your name. PNG or JPG, up to 2 MB.</p>
                    </div>
                </header>
                <div class="sg-logo">
                    <span class="sg-logo-box">
                        <img v-if="logoSrc" :src="logoSrc" alt="Logo preview" />
                        <PhImage v-else weight="duotone" />
                    </span>
                    <div class="sg-logo-actions">
                        <label class="a-btn sm">
                            {{ logoSrc ? 'Change Logo' : 'Upload Logo' }}
                            <input type="file" accept="image/png,image/jpeg" class="sg-hidden" @change="onLogo" />
                        </label>
                        <button v-if="logoSrc" type="button" class="a-btn ghost sm danger" @click="removeLogo">
                            <PhTrash /> Remove
                        </button>
                    </div>
                </div>
                <label v-if="logoSrc" class="sg-switch">
                    <span>Show the logo on the PDF</span>
                    <input v-model="form.use_logo" type="checkbox" role="switch" />
                    <i></i>
                </label>
                <span v-if="form.errors.logo" class="a-error">{{ form.errors.logo }}</span>
            </section>

            <!-- Look -->
            <section class="a-card sg-card">
                <header class="sg-head">
                    <PhPalette weight="duotone" />
                    <div>
                        <h2>How it looks</h2>
                        <p>Make it noticeable without hiding the lesson.</p>
                    </div>
                </header>

                <div class="sg-field">
                    <label>Style</label>
                    <div class="sg-seg" role="radiogroup">
                        <button type="button" role="radio" :aria-checked="form.layout === 'tiled'" :class="{ on: form.layout === 'tiled' }" @click="form.layout = 'tiled'">
                            Repeated Across the Page
                        </button>
                        <button type="button" role="radio" :aria-checked="form.layout === 'center'" :class="{ on: form.layout === 'center' }" @click="form.layout = 'center'">
                            One Big Stamp
                        </button>
                    </div>
                </div>

                <div class="sg-field">
                    <label for="sg-color">Colour</label>
                    <div class="sg-color">
                        <input id="sg-color" v-model="form.color" type="color" aria-label="Pick a colour" />
                        <input v-model="form.color" class="a-input" maxlength="7" aria-label="Colour code" />
                    </div>
                </div>

                <div class="sg-sliders">
                    <div class="sg-field">
                        <label for="sg-op">How visible <b>{{ form.opacity }}%</b></label>
                        <input id="sg-op" v-model.number="form.opacity" type="range" min="3" max="60" />
                        <span class="sg-scale"><i>Faint</i><i>Strong</i></span>
                    </div>
                    <div class="sg-field">
                        <label for="sg-size">Text size <b>{{ form.font_size }}</b></label>
                        <input id="sg-size" v-model.number="form.font_size" type="range" min="14" max="90" />
                        <span class="sg-scale"><i>Small</i><i>Large</i></span>
                    </div>
                    <div class="sg-field">
                        <label for="sg-angle">Slant <b>{{ form.angle }}°</b></label>
                        <input id="sg-angle" v-model.number="form.angle" type="range" min="-80" max="80" />
                        <span class="sg-scale"><i>Down</i><i>Up</i></span>
                    </div>
                    <div v-if="form.layout === 'tiled'" class="sg-field">
                        <label for="sg-gap">Space between <b>{{ form.spacing }}%</b></label>
                        <input id="sg-gap" v-model.number="form.spacing" type="range" min="0" max="100" />
                        <span class="sg-scale"><i>Tight</i><i>Wide</i></span>
                    </div>
                </div>
            </section>

            <!-- Footer -->
            <section class="a-card sg-card">
                <header class="sg-head">
                    <PhSliders weight="duotone" />
                    <div>
                        <h2>Bottom line</h2>
                        <p>A small, clickable line at the bottom of every page.</p>
                    </div>
                </header>
                <label class="sg-switch">
                    <span>Show the bottom line</span>
                    <input v-model="form.footer_enabled" type="checkbox" role="switch" />
                    <i></i>
                </label>
                <div v-if="form.footer_enabled" class="sg-field">
                    <label for="sg-foot">Text <small>your website is added after it</small></label>
                    <input id="sg-foot" v-model="form.footer_text" class="a-input" maxlength="120" placeholder="Free resource by EnglishMama" />
                </div>
            </section>

            <div class="sg-save">
                <button type="submit" class="a-btn primary" :disabled="form.processing">
                    {{ form.processing ? 'Saving…' : 'Save Signature' }}
                </button>
                <span v-if="form.recentlySuccessful" class="sg-saved">✓ Saved</span>
            </div>
        </div>

        <!-- Live preview -->
        <aside class="sg-preview-col">
            <div class="a-card sg-card sg-sticky">
                <header class="sg-head">
                    <div>
                        <h2>Live preview</h2>
                        <p>Roughly how a page will look.</p>
                    </div>
                </header>
                <div class="sg-sheet">
                    <i v-for="n in 14" :key="n" class="sg-line" :style="{ width: `${52 + ((n * 23) % 40)}%` }"></i>

                    <div class="sg-stamps" :style="{ transform: `translate(-50%, -50%) rotate(${-form.angle}deg)`, color: form.color, opacity: Math.min(0.9, form.opacity / 100 + 0.1), gap: `${gap}px` }">
                        <span v-for="n in tileCount" :key="n" class="sg-stamp" :style="{ fontSize: `${stampFont}px`, marginLeft: form.layout === 'tiled' && Math.floor((n - 1) / 5) % 2 ? `${stampFont * 2.2}px` : '0' }">
                            <img v-if="logoSrc && form.use_logo" :src="logoSrc" alt="" :style="{ height: `${stampFont * 1.3}px` }" />
                            <b>{{ form.text || 'Your name' }}</b>
                            <small v-if="form.url" :style="{ fontSize: `${Math.max(6, stampFont * 0.4)}px` }">{{ form.url }}</small>
                        </span>
                    </div>

                    <span v-if="form.footer_enabled" class="sg-foot">
                        {{ [form.footer_text, form.url].filter(Boolean).join('  ·  ') }}
                    </span>
                </div>
            </div>
        </aside>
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
</style>
