<script setup lang="ts">
/**
 * Cover Maker: draws a 512 x 512 picture (favicon style) from a few words.
 * Everything happens in the browser. Nothing is uploaded until the coach
 * chooses "Use This Cover" inside a form, or downloads the picture.
 */
import { PhArrowCounterClockwise, PhCheckCircle, PhDownloadSimple } from '@phosphor-icons/vue';
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';

const props = withDefaults(defineProps<{ mode?: 'page' | 'picker'; initialText?: string }>(), {
    mode: 'page',
    initialText: '',
});
const emit = defineEmits<{ use: [file: File] }>();

type Look = { id: string; name: string; from: string; to: string; ink: string; accent: string };
const looks: Look[] = [
    { id: 'pink', name: 'Pink Pop', from: '#e0067a', to: '#ff5aa8', ink: '#ffffff', accent: '#ffd21f' },
    { id: 'sun', name: 'Sunshine', from: '#ffd21f', to: '#ffb300', ink: '#17151b', accent: '#e0067a' },
    { id: 'ink', name: 'Midnight', from: '#17151b', to: '#3a3346', ink: '#ffffff', accent: '#ffd21f' },
    { id: 'grape', name: 'Grape', from: '#7b3fe4', to: '#e0067a', ink: '#ffffff', accent: '#ffd21f' },
    { id: 'teal', name: 'Lagoon', from: '#0fb5ae', to: '#2fd3a0', ink: '#ffffff', accent: '#ffd21f' },
    { id: 'sunset', name: 'Sunset', from: '#ff7a18', to: '#e0067a', ink: '#ffffff', accent: '#fff3b0' },
    { id: 'sky', name: 'Sky', from: '#2f80ed', to: '#56ccf2', ink: '#ffffff', accent: '#ffd21f' },
    { id: 'paper', name: 'Paper', from: '#fff7d6', to: '#ffe9a3', ink: '#17151b', accent: '#e0067a' },
];
const stickers = ['', '🎧', '🗣️', '📚', '✏️', '💬', '🎯', '⭐', '🔥', '🎤', '🌍', '💡'];

const form = reactive({
    text: props.initialText || 'Listening\nMastery',
    label: 'Lesson',
    look: 'pink',
    shape: 'rounded' as 'square' | 'rounded' | 'circle',
    sticker: '🎧',
    size: 100,
    bubbles: true,
    brand: true,
});
const canvas = ref<HTMLCanvasElement | null>(null);
const SIZE = 512;
const look = computed(() => looks.find((l) => l.id === form.look) || looks[0]);

const wrap = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number) => {
    const lines: string[] = [];
    for (const raw of text.split('\n')) {
        let line = '';
        for (const word of raw.trim().split(/\s+/).filter(Boolean)) {
            const test = line ? `${line} ${word}` : word;
            if (ctx.measureText(test).width <= maxWidth || !line) line = test;
            else {
                lines.push(line);
                line = word;
            }
        }
        if (line) lines.push(line);
    }

    return lines.slice(0, 5);
};

const bubble = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, alpha = 1) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.55)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.08)');
    g.addColorStop(1, 'rgba(255,255,255,0.35)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = Math.max(2, r * 0.04);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.38, y - r * 0.42, r * 0.17, r * 0.1, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
};

const draw = () => {
    const c = canvas.value;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    c.width = SIZE;
    c.height = SIZE;
    const L = look.value;
    ctx.clearRect(0, 0, SIZE, SIZE);

    // Shape
    ctx.save();
    ctx.beginPath();
    if (form.shape === 'circle') ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2, 0, Math.PI * 2);
    else if (form.shape === 'rounded') ctx.roundRect(0, 0, SIZE, SIZE, 96);
    else ctx.rect(0, 0, SIZE, SIZE);
    ctx.clip();

    // Background
    const bg = ctx.createLinearGradient(0, 0, SIZE, SIZE);
    bg.addColorStop(0, L.from);
    bg.addColorStop(1, L.to);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, SIZE, SIZE);

    // Soft dots for a printed, pop-art feel
    ctx.fillStyle = L.ink === '#ffffff' ? 'rgba(255,255,255,0.10)' : 'rgba(23,21,27,0.07)';
    for (let y = 18; y < SIZE; y += 34) for (let x = (y / 34) % 2 ? 18 : 35; x < SIZE; x += 34) {
        ctx.beginPath();
        ctx.arc(x, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
    }

    if (form.bubbles) {
        bubble(ctx, 430, 92, 62, 0.95);
        bubble(ctx, 56, 452, 76, 0.8);
        bubble(ctx, 446, 438, 26, 0.9);
        bubble(ctx, 118, 120, 22, 0.8);
    }

    // Sticker (emoji) in a white badge, top left
    let top = 70;
    if (form.sticker) {
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(0,0,0,0.25)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
        ctx.beginPath();
        ctx.arc(SIZE / 2, 118, 58, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.font = '70px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        ctx.fillStyle = '#17151b';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(form.sticker, SIZE / 2, 124);
        top = 200;
    }

    // Small label pill
    if (form.label.trim()) {
        ctx.font = '900 26px Nunito, system-ui, sans-serif';
        const label = form.label.trim().toUpperCase();
        const w = ctx.measureText(label).width + 44;
        const y = form.sticker ? 196 : 64;
        ctx.fillStyle = L.accent;
        ctx.beginPath();
        ctx.roundRect(SIZE / 2 - w / 2, y, w, 44, 22);
        ctx.fill();
        ctx.fillStyle = L.accent === '#ffd21f' || L.accent === '#fff3b0' ? '#17151b' : '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, SIZE / 2, y + 23);
        top = y + 70;
    }

    // Title: the biggest size that still fits
    const bottom = form.brand ? 436 : 470;
    const areaH = bottom - top;
    const maxW = form.shape === 'circle' ? 360 : 410;
    let font = Math.round(150 * (form.size / 100));
    let lines: string[] = [];
    for (; font >= 30; font -= 2) {
        ctx.font = `900 ${font}px Nunito, system-ui, sans-serif`;
        lines = wrap(ctx, form.text, maxW);
        const widest = Math.max(0, ...lines.map((l) => ctx.measureText(l).width));
        if (widest <= maxW && lines.length * font * 1.04 <= areaH) break;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lineH = font * 1.04;
    const startY = top + (areaH - lineH * lines.length) / 2 + lineH / 2;
    lines.forEach((line, i) => {
        const y = startY + i * lineH;
        ctx.lineJoin = 'round';
        ctx.lineWidth = Math.max(6, font * 0.12);
        ctx.strokeStyle = L.ink === '#ffffff' ? 'rgba(23,21,27,0.28)' : 'rgba(255,255,255,0.55)';
        ctx.strokeText(line, SIZE / 2, y + 3);
        ctx.fillStyle = L.ink;
        ctx.fillText(line, SIZE / 2, y);
    });

    if (form.brand) {
        ctx.font = '900 24px Nunito, system-ui, sans-serif';
        ctx.fillStyle = L.ink;
        ctx.globalAlpha = 0.85;
        ctx.fillText('English Mama.', SIZE / 2, 470);
        ctx.globalAlpha = 1;
    }
    ctx.restore();
};

let timer: number | undefined;
const schedule = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => nextTick(draw), 40);
};
watch(form, schedule, { deep: true });
onMounted(async () => {
    draw();
    // Draw again once the site font is ready, so the text looks right
    await (document as any).fonts?.ready;
    draw();
});

const fileName = () => {
    const base = form.text.replace(/\s+/g, '-').replace(/[^a-z0-9-]/gi, '').toLowerCase().slice(0, 40) || 'cover';

    return `${base}-512.png`;
};
const toFile = (): Promise<File | null> =>
    new Promise((resolve) =>
        canvas.value?.toBlob((b) => resolve(b ? new File([b], fileName(), { type: 'image/png' }) : null), 'image/png'),
    );
const download = async () => {
    const f = await toFile();
    if (!f) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f);
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};
const useIt = async () => {
    const f = await toFile();
    if (f) emit('use', f);
};
const reset = () => {
    Object.assign(form, { text: props.initialText || 'Listening\nMastery', label: 'Lesson', look: 'pink', shape: 'rounded', sticker: '🎧', size: 100, bubbles: true, brand: true });
};
</script>

<template>
    <div class="tm" :class="mode">
        <div class="tm-stage">
            <div class="tm-checker" :class="form.shape">
                <canvas ref="canvas" width="512" height="512" aria-label="Preview of your cover"></canvas>
            </div>
            <p class="tm-size">512 × 512 px · PNG</p>
            <div class="tm-actions">
                <button v-if="mode === 'picker'" type="button" class="a-btn primary" @click="useIt">
                    <PhCheckCircle weight="fill" /> Use This Cover
                </button>
                <button type="button" class="a-btn" :class="{ primary: mode === 'page' }" @click="download">
                    <PhDownloadSimple weight="bold" /> Download PNG
                </button>
            </div>
        </div>

        <div class="tm-form">
            <div class="tm-field">
                <label for="tm-text">Title On The Cover</label>
                <textarea id="tm-text" v-model="form.text" class="a-input" rows="2" maxlength="60" placeholder="Type the lesson name"></textarea>
                <small>Press Enter to start a new line. Short is better.</small>
            </div>
            <div class="tm-field">
                <label for="tm-label">Small Tag (Optional)</label>
                <input id="tm-label" v-model="form.label" class="a-input" maxlength="18" placeholder="Lesson, Demo, Story…" />
            </div>

            <div class="tm-field">
                <label>Colours</label>
                <div class="tm-looks">
                    <button v-for="l in looks" :key="l.id" type="button" class="tm-look" :class="{ on: form.look === l.id }" :style="{ background: `linear-gradient(135deg, ${l.from}, ${l.to})` }" :title="l.name" :aria-label="l.name" :aria-pressed="form.look === l.id" @click="form.look = l.id"></button>
                </div>
            </div>

            <div class="tm-field">
                <label>Little Picture</label>
                <div class="tm-stickers">
                    <button v-for="s in stickers" :key="s || 'none'" type="button" class="tm-sticker" :class="{ on: form.sticker === s }" :aria-pressed="form.sticker === s" @click="form.sticker = s">
                        {{ s || 'None' }}
                    </button>
                </div>
            </div>

            <div class="tm-row">
                <div class="tm-field">
                    <label>Shape</label>
                    <div class="tm-seg">
                        <button v-for="s in [['square', 'Square'], ['rounded', 'Rounded'], ['circle', 'Circle']]" :key="s[0]" type="button" :class="{ on: form.shape === s[0] }" @click="form.shape = s[0] as any">{{ s[1] }}</button>
                    </div>
                </div>
                <div class="tm-field">
                    <label for="tm-size">Text Size</label>
                    <input id="tm-size" v-model.number="form.size" type="range" min="60" max="110" step="5" />
                </div>
            </div>

            <div class="tm-checks">
                <label><input v-model="form.bubbles" type="checkbox" /> Bubbles</label>
                <label><input v-model="form.brand" type="checkbox" /> English Mama Name</label>
                <button type="button" class="sf-linkbtn" @click="reset"><PhArrowCounterClockwise /> Start Again</button>
            </div>
        </div>
    </div>
</template>

<style scoped>
.tm { display: grid; grid-template-columns: minmax(0, 340px) minmax(0, 1fr); gap: 28px; align-items: start; }
.tm-stage { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.tm-checker {
    width: 100%; max-width: 340px; aspect-ratio: 1; border-radius: 28px; padding: 0; overflow: hidden;
    background: repeating-conic-gradient(#ececf1 0% 25%, #fff 0% 50%) 50% / 20px 20px;
    border: 1px solid var(--a-line); box-shadow: 0 18px 40px -22px rgba(23, 21, 27, 0.5);
}
.tm-checker canvas { display: block; width: 100%; height: 100%; }
.tm-size { margin: 0; font-size: 12.5px; font-weight: 700; color: var(--a-muted); }
.tm-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.tm-form { display: flex; flex-direction: column; gap: 14px; }
.tm-field { display: flex; flex-direction: column; gap: 6px; }
.tm-field > label { font-size: 13px; font-weight: 800; }
.tm-field small { color: var(--a-muted); font-size: 12px; }
.tm-field textarea { resize: none; font-weight: 700; }
.tm-looks { display: grid; grid-template-columns: repeat(8, 1fr); gap: 8px; }
.tm-look { aspect-ratio: 1; border: 3px solid transparent; border-radius: 14px; cursor: pointer; box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.12); }
.tm-look.on { border-color: var(--a-ink, #17151b); box-shadow: 0 0 0 2px #fff inset; }
.tm-stickers { display: flex; flex-wrap: wrap; gap: 6px; }
.tm-sticker {
    min-width: 44px; height: 42px; padding: 0 10px; border: 1px solid var(--a-line); border-radius: 12px; background: var(--a-surface);
    cursor: pointer; font-size: 22px; line-height: 1; font-family: inherit;
}
.tm-sticker:first-child { font-size: 12.5px; font-weight: 800; }
.tm-sticker.on { border-color: var(--a-pink); background: #ffe3f1; box-shadow: 0 0 0 2px rgba(224, 6, 122, 0.2); }
.tm-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.tm-seg { display: inline-flex; padding: 3px; border-radius: 999px; border: 1px solid var(--a-line); background: var(--a-surface); }
.tm-seg button { flex: 1; padding: 7px 12px; border: 0; border-radius: 999px; background: transparent; cursor: pointer; font: inherit; font-size: 13px; font-weight: 700; color: var(--a-muted); }
.tm-seg button.on { background: var(--a-ink, #17151b); color: #fff; }
.tm-checks { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
.tm-checks .sf-linkbtn { display: inline-flex; align-items: center; gap: 6px; }
.tm-checks label { display: inline-flex; align-items: center; gap: 7px; font-size: 13.5px; font-weight: 700; cursor: pointer; }
@media (max-width: 820px) {
    .tm { grid-template-columns: 1fr; }
    .tm-looks { grid-template-columns: repeat(4, 1fr); }
    .tm-row { grid-template-columns: 1fr; }
}
</style>
