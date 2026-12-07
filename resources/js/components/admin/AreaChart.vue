<script setup lang="ts">
/**
 * Single-series line + soft area with a crosshair tooltip.
 * `mini` drops the axes for KPI sparklines.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

const props = withDefaults(
    defineProps<{
        data: Array<{ label: string; value: number }>;
        color?: string;
        height?: number;
        mini?: boolean;
        format?: (v: number) => string;
        title: string;
    }>(),
    {
        color: 'var(--a-chart-pink)',
        height: 220,
        mini: false,
        format: (v: number) => String(v),
    },
);

const uid = `ac${Math.random().toString(36).slice(2, 8)}`;
const wrap = ref<HTMLElement | null>(null);
const width = ref(640);
let ro: ResizeObserver | null = null;

onMounted(() => {
    if (!wrap.value || typeof ResizeObserver === 'undefined') return;
    ro = new ResizeObserver(
        ([entry]) => (width.value = Math.max(120, entry.contentRect.width)),
    );
    ro.observe(wrap.value);
});
onBeforeUnmount(() => ro?.disconnect());

const pad = computed(() =>
    props.mini
        ? { top: 6, right: 4, bottom: 4, left: 4 }
        : { top: 12, right: 10, bottom: 26, left: 40 },
);
const innerW = computed(() => width.value - pad.value.left - pad.value.right);
const innerH = computed(() => props.height - pad.value.top - pad.value.bottom);

const scale = computed(() => {
    const max = Math.max(0, ...props.data.map((d) => d.value));
    if (max === 0) return { max: 4, ticks: [0, 2, 4] };
    const raw = max / 4;
    const mag = 10 ** Math.floor(Math.log10(raw));
    const step =
        [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
    return { max: step * 4, ticks: [0, 1, 2, 3, 4].map((i) => i * step) };
});

const pts = computed(() => {
    const n = Math.max(1, props.data.length - 1);
    return props.data.map((d, i) => ({
        ...d,
        i,
        x: pad.value.left + (i / n) * innerW.value,
        y:
            pad.value.top +
            innerH.value -
            (d.value / scale.value.max) * innerH.value,
    }));
});

const line = computed(() =>
    pts.value
        .map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
        .join(''),
);
const area = computed(() => {
    if (!pts.value.length) return '';
    const base = pad.value.top + innerH.value;
    return `${line.value}L${pts.value.at(-1)!.x.toFixed(1)},${base}L${pts.value[0]!.x.toFixed(1)},${base}Z`;
});

const labelEvery = computed(() =>
    Math.max(
        1,
        Math.ceil(
            props.data.length / Math.max(1, Math.floor(innerW.value / 60)),
        ),
    ),
);

const hover = ref<number | null>(null);
const tip = computed(() =>
    hover.value === null ? null : pts.value[hover.value],
);

const onMove = (e: MouseEvent) => {
    const svg = (e.currentTarget as SVGElement).getBoundingClientRect();
    const x = ((e.clientX - svg.left) / svg.width) * width.value;
    const n = Math.max(1, props.data.length - 1);
    hover.value = Math.min(
        props.data.length - 1,
        Math.max(0, Math.round(((x - pad.value.left) / innerW.value) * n)),
    );
};
</script>

<template>
    <div ref="wrap" class="a-chart" @mouseleave="hover = null">
        <svg
            :viewBox="`0 0 ${width} ${height}`"
            :height="height"
            role="img"
            :aria-label="title"
            @mousemove="onMove"
        >
            <defs>
                <linearGradient :id="uid" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" :stop-color="color" stop-opacity=".22" />
                    <stop offset="1" :stop-color="color" stop-opacity="0" />
                </linearGradient>
            </defs>
            <g v-if="!mini" class="grid">
                <line
                    v-for="t in scale.ticks"
                    :key="t"
                    :x1="pad.left"
                    :x2="width - pad.right"
                    :y1="pad.top + innerH - (t / scale.max) * innerH"
                    :y2="pad.top + innerH - (t / scale.max) * innerH"
                />
            </g>
            <g v-if="!mini" class="axis">
                <text
                    v-for="t in scale.ticks"
                    :key="`y${t}`"
                    :x="pad.left - 8"
                    :y="pad.top + innerH - (t / scale.max) * innerH + 4"
                    text-anchor="end"
                >
                    {{ format(t) }}
                </text>
                <template v-for="p in pts" :key="`x${p.i}`">
                    <text
                        v-if="p.i % labelEvery === 0"
                        :x="p.x"
                        :y="height - 6"
                        text-anchor="middle"
                    >
                        {{ p.label }}
                    </text>
                </template>
            </g>
            <path :d="area" :fill="`url(#${uid})`" />
            <path
                :d="line"
                fill="none"
                :stroke="color"
                stroke-width="2"
                stroke-linejoin="round"
                stroke-linecap="round"
            />
            <g v-if="tip">
                <line
                    :x1="tip.x"
                    :x2="tip.x"
                    :y1="pad.top"
                    :y2="pad.top + innerH"
                    stroke="var(--a-line-strong)"
                    stroke-dasharray="3 3"
                />
                <circle
                    :cx="tip.x"
                    :cy="tip.y"
                    r="5"
                    :fill="color"
                    stroke="var(--a-surface)"
                    stroke-width="2"
                />
            </g>
        </svg>
        <div
            v-if="tip"
            class="a-tip"
            :style="{ left: `${(tip.x / width) * 100}%`, top: `${tip.y}px` }"
        >
            <b>{{ format(tip.value) }}</b
            >{{ tip.label }}
        </div>
        <div class="sr-only-a">
            <table>
                <caption>
                    {{
                        title
                    }}
                </caption>
                <tbody>
                    <tr v-for="d in data" :key="d.label">
                        <th scope="row">{{ d.label }}</th>
                        <td>{{ format(d.value) }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>
