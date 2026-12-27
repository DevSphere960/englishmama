<script setup lang="ts">
/**
 * Single-series column chart (one hue). Rounded data-ends, recessive grid,
 * hover tooltip per bar, and a screen-reader table of the same numbers.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

const props = withDefaults(
    defineProps<{
        data: Array<{ label: string; value: number; sub?: string }>;
        color?: string;
        height?: number;
        format?: (v: number) => string;
        axisFormat?: (v: number) => string;
        title: string;
    }>(),
    {
        color: 'var(--a-chart-pink)',
        height: 240,
        format: (v: number) => String(v),
        axisFormat: undefined,
    },
);

const wrap = ref<HTMLElement | null>(null);
const width = ref(640);
let ro: ResizeObserver | null = null;

onMounted(() => {
    if (!wrap.value || typeof ResizeObserver === 'undefined') return;
    ro = new ResizeObserver(
        ([entry]) => (width.value = Math.max(260, entry.contentRect.width)),
    );
    ro.observe(wrap.value);
});
onBeforeUnmount(() => ro?.disconnect());

const pad = { top: 12, right: 6, bottom: 26, left: 46 };
const innerW = computed(() => width.value - pad.left - pad.right);
const innerH = computed(() => props.height - pad.top - pad.bottom);

/** A "nice" axis maximum and four gridlines. */
const scale = computed(() => {
    const max = Math.max(0, ...props.data.map((d) => d.value));
    if (max === 0) return { max: 4, ticks: [0, 1, 2, 3, 4] };
    const raw = max / 4;
    const mag = 10 ** Math.floor(Math.log10(raw));
    const step =
        [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
    return { max: step * 4, ticks: [0, 1, 2, 3, 4].map((i) => i * step) };
});

const bars = computed(() => {
    const n = props.data.length || 1;
    const slot = innerW.value / n;
    const gap = Math.max(2, Math.min(12, slot * 0.28));
    const w = Math.max(2, slot - gap);
    return props.data.map((d, i) => {
        const h = scale.value.max
            ? (d.value / scale.value.max) * innerH.value
            : 0;
        return {
            ...d,
            x: pad.left + i * slot + gap / 2,
            w,
            h,
            y: pad.top + innerH.value - h,
            cx: pad.left + i * slot + slot / 2,
            i,
        };
    });
});

/** Show only as many x labels as fit (~56px each). */
const labelEvery = computed(() =>
    Math.max(
        1,
        Math.ceil(
            props.data.length / Math.max(1, Math.floor(innerW.value / 56)),
        ),
    ),
);

const fmtAxis = (v: number) => (props.axisFormat ?? props.format)(v);

/** Bar path with 4px rounded top corners anchored to the baseline. */
const barPath = (b: { x: number; y: number; w: number; h: number }) => {
    if (b.h <= 0) return '';
    const r = Math.min(4, b.w / 2, b.h);
    const base = b.y + b.h;
    return `M${b.x},${base}V${b.y + r}Q${b.x},${b.y} ${b.x + r},${b.y}H${b.x + b.w - r}Q${b.x + b.w},${b.y} ${b.x + b.w},${b.y + r}V${base}Z`;
};

const hover = ref<number | null>(null);
const tip = computed(() =>
    hover.value === null ? null : bars.value[hover.value],
);
</script>

<template>
    <div ref="wrap" class="a-chart" @mouseleave="hover = null">
        <svg
            :viewBox="`0 0 ${width} ${height}`"
            :height="height"
            role="img"
            :aria-label="title"
        >
            <g class="grid">
                <line
                    v-for="t in scale.ticks"
                    :key="t"
                    :x1="pad.left"
                    :x2="width - pad.right"
                    :y1="pad.top + innerH - (t / scale.max) * innerH"
                    :y2="pad.top + innerH - (t / scale.max) * innerH"
                />
            </g>
            <g class="axis">
                <text
                    v-for="t in scale.ticks"
                    :key="`y${t}`"
                    :x="pad.left - 8"
                    :y="pad.top + innerH - (t / scale.max) * innerH + 4"
                    text-anchor="end"
                >
                    {{ fmtAxis(t) }}
                </text>
                <template v-for="b in bars" :key="`x${b.i}`">
                    <text
                        v-if="(bars.length - 1 - b.i) % labelEvery === 0"
                        :x="b.cx"
                        :y="height - 6"
                        text-anchor="middle"
                    >
                        {{ b.label }}
                    </text>
                </template>
            </g>
            <g>
                <path
                    v-for="b in bars"
                    :key="b.i"
                    :d="barPath(b)"
                    :fill="color"
                    :opacity="hover === null || hover === b.i ? 1 : 0.45"
                    style="transition: opacity 0.15s"
                />
            </g>
            <!-- Hit targets: full column height, wider than the bar -->
            <rect
                v-for="b in bars"
                :key="`h${b.i}`"
                :x="b.cx - innerW / data.length / 2"
                :y="pad.top"
                :width="innerW / data.length"
                :height="innerH"
                fill="transparent"
                @mouseenter="hover = b.i"
                @focus="hover = b.i"
                @blur="hover = null"
                tabindex="0"
                :aria-label="`${b.label}: ${format(b.value)}`"
            />
        </svg>
        <div
            v-if="tip"
            class="a-tip"
            :style="{ left: `${(tip.cx / width) * 100}%`, top: `${tip.y}px` }"
        >
            <b>{{ format(tip.value) }}</b
            >{{ tip.label }}<template v-if="tip.sub"> · {{ tip.sub }}</template>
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
