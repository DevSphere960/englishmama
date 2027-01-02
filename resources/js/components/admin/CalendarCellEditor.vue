<script setup lang="ts">
/**
 * Quick editor for one calendar box. It opens next to the box that was clicked
 * and saves by itself: type a note and it is stored a moment later.
 */
import { router } from '@inertiajs/vue3';
import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
} from 'vue';
import {
    PhCalendarPlus,
    PhCheck,
    PhNotePencil,
    PhProhibit,
    PhTrash,
    PhX,
} from '@phosphor-icons/vue';
import { fmtDate, lessonLabel, platformLabel } from '@/lib/admin';

export type CellTarget = {
    rect: { top: number; left: number; right: number; bottom: number };
    date: string;
    slot: string | null;
    kind: 'booking' | 'blocked' | 'open' | 'off' | 'past' | 'day';
    note: string;
    booking?: Record<string, any>;
    block?: { id: number; reason: string | null; time_slot: string | null };
};

const props = defineProps<{ target: CellTarget | null }>();
const emit = defineEmits<{
    close: [];
    'add-lesson': [date: string, slot: string | null];
    'block-slot': [date: string, slot: string | null];
    details: [booking: Record<string, any>];
}>();

const panel = ref<HTMLElement | null>(null);
const noteBox = ref<HTMLTextAreaElement | null>(null);
const text = ref('');
const name = ref('');
const link = ref('');
const reason = ref('');
const state = ref<'idle' | 'saving' | 'saved'>('idle');
const pos = ref({ top: 0, left: 0 });
const isMobile = ref(false);

let timer: ReturnType<typeof setTimeout> | undefined;
let savedTimer: ReturnType<typeof setTimeout> | undefined;
let dirty = false;
let current: CellTarget | null = null;

const STATUSES = [
    { value: 'pending', label: 'Waiting' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'completed', label: 'Done' },
    { value: 'cancelled', label: 'Cancelled' },
];

const heading = computed(() => {
    const t = props.target;
    if (!t) return '';
    return fmtDate(t.date, { weekday: 'long', day: 'numeric', month: 'long' });
});
const subheading = computed(() => {
    const t = props.target;
    if (!t) return '';
    if (t.kind === 'day') return 'Note for the whole day';
    return t.slot ?? '';
});
const noteLabel = computed(() =>
    props.target?.kind === 'booking' ? 'Lesson notes' : 'Notes',
);
const placeholder = computed(() => {
    switch (props.target?.kind) {
        case 'booking':
            return 'Goals, topics, homework… anything to remember about this lesson';
        case 'blocked':
            return 'Why is this time blocked?';
        case 'day':
            return 'Reminders for this day…';
        default:
            return 'Write a note for this time slot…';
    }
});

/* ---------- saving ---------- */
const flash = () => {
    state.value = 'saved';
    clearTimeout(savedTimer);
    savedTimer = setTimeout(() => (state.value = 'idle'), 1600);
};

const send = (
    method: 'put' | 'delete',
    url: string,
    data: Record<string, unknown>,
    only: string[],
) =>
    router[method](url, data as never, {
        preserveScroll: true,
        preserveState: true,
        only,
        onSuccess: flash,
        onError: () => (state.value = 'idle'),
    });

const saveNote = () => {
    const t = current;
    if (!t || !dirty) return;
    dirty = false;
    state.value = 'saving';
    if (t.kind === 'booking' && t.booking) {
        send('put', `/admin/bookings/${t.booking.id}`, { notes: text.value }, [
            'bookings',
        ]);
    } else {
        send(
            'put',
            '/coach/calendar/notes',
            { date: t.date, time_slot: t.slot, body: text.value },
            ['notes'],
        );
    }
};

const onType = () => {
    dirty = true;
    state.value = 'saving';
    clearTimeout(timer);
    timer = setTimeout(saveNote, 700);
};

const flushNow = () => {
    clearTimeout(timer);
    saveNote();
};

const saveBooking = (data: Record<string, string>) => {
    const t = props.target;
    if (!t?.booking) return;
    state.value = 'saving';
    send('put', `/admin/bookings/${t.booking.id}`, data, ['bookings']);
};

const saveName = () => {
    const v = name.value.trim();
    if (!v) {
        name.value = props.target?.booking?.student_name ?? '';
        return;
    }
    if (v !== props.target?.booking?.student_name)
        saveBooking({ student_name: v });
};
const saveLink = () => {
    if (link.value !== (props.target?.booking?.meeting_link ?? ''))
        saveBooking({ meeting_link: link.value });
};
const setStatus = (value: string) => {
    if (props.target?.booking?.status !== value) saveBooking({ status: value });
};

const saveReason = () => {
    const b = props.target?.block;
    if (!b || reason.value === (b.reason ?? '')) return;
    state.value = 'saving';
    send('put', `/coach/calendar/time-off/${b.id}`, { reason: reason.value }, [
        'blocked',
        'upcomingTimeOff',
    ]);
};
const removeBlock = () => {
    const b = props.target?.block;
    if (!b) return;
    router.delete(`/coach/calendar/time-off/${b.id}`, {
        preserveScroll: true,
        only: ['blocked', 'upcomingTimeOff'],
    });
    emit('close');
};

/* ---------- open / close ---------- */
const place = async () => {
    const t = props.target;
    if (!t) return;
    isMobile.value = window.matchMedia('(max-width: 640px)').matches;
    await nextTick();
    const el = panel.value;
    if (!el || isMobile.value) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const gap = 10;
    let left = t.rect.right + gap;
    if (left + w > window.innerWidth - 12) left = t.rect.left - w - gap;
    left = Math.max(12, Math.min(left, window.innerWidth - w - 12));
    let top = t.rect.top - 6;
    top = Math.max(12, Math.min(top, window.innerHeight - h - 12));
    pos.value = { top, left };
};

// Re-initialise only when a different box is opened, never when the same box
// receives fresh data after a save (that would wipe what is being typed).
const boxKey = computed(() => {
    const t = props.target;
    return t
        ? [t.kind, t.date, t.slot, t.booking?.id, t.block?.id].join('|')
        : '';
});

watch(
    boxKey,
    async (key, oldKey) => {
        if (oldKey) flushNow();
        const t = props.target;
        current = t;
        dirty = false;
        state.value = 'idle';
        if (!t) return;
        text.value = t.kind === 'booking' ? (t.booking?.notes ?? '') : t.note;
        name.value = t.booking?.student_name ?? '';
        link.value = t.booking?.meeting_link ?? '';
        reason.value = t.block?.reason ?? '';
        await place();
        noteBox.value?.focus({ preventScroll: true });
    },
    { immediate: true },
);

const close = () => {
    flushNow();
    emit('close');
};

const onDocDown = (e: MouseEvent) => {
    if (!props.target || !panel.value) return;
    const el = e.target as HTMLElement;
    if (panel.value.contains(el)) return;
    close();
};
const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && props.target) close();
};
const onResize = () => place();

onMounted(() => {
    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
});
onBeforeUnmount(() => {
    document.removeEventListener('mousedown', onDocDown);
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onResize);
    clearTimeout(timer);
    clearTimeout(savedTimer);
    flushNow();
});
</script>

<template>
    <Teleport to="body">
        <div v-if="target" class="adm-portal">
            <div v-if="isMobile" class="ce-scrim" @mousedown="close"></div>
            <div
                ref="panel"
                class="ce"
                :class="{ sheet: isMobile }"
                :style="
                    isMobile
                        ? undefined
                        : { top: `${pos.top}px`, left: `${pos.left}px` }
                "
                role="dialog"
                aria-label="Edit calendar box"
            >
                <header class="ce-head">
                    <div class="ce-title">
                        <strong>{{ heading }}</strong>
                        <span>{{ subheading }}</span>
                    </div>
                    <span class="ce-state" :class="state" aria-live="polite">
                        <template v-if="state === 'saving'">Saving…</template>
                        <template v-else-if="state === 'saved'"
                            ><PhCheck weight="bold" /> Saved</template
                        >
                    </span>
                    <button
                        type="button"
                        class="ce-x"
                        aria-label="Close"
                        @click="close"
                    >
                        <PhX weight="bold" />
                    </button>
                </header>

                <div class="ce-body">
                    <!-- Booking: who / status / link -->
                    <template
                        v-if="target.kind === 'booking' && target.booking"
                    >
                        <div class="ce-chips">
                            <span class="a-pill yellow">{{
                                lessonLabel(target.booking.lesson_type)
                            }}</span>
                            <span class="a-pill">{{
                                platformLabel(target.booking.platform)
                            }}</span>
                        </div>

                        <div class="ce-field">
                            <label for="ce-name">Student</label>
                            <input
                                id="ce-name"
                                v-model="name"
                                class="a-input"
                                @blur="saveName"
                                @keydown.enter.prevent="
                                    ($event.target as HTMLInputElement).blur()
                                "
                            />
                        </div>

                        <div class="ce-field">
                            <label>Status</label>
                            <div class="ce-seg" role="group">
                                <button
                                    v-for="s in STATUSES"
                                    :key="s.value"
                                    type="button"
                                    :class="[
                                        'st-' + s.value,
                                        {
                                            on:
                                                target.booking.status ===
                                                s.value,
                                        },
                                    ]"
                                    @click="setStatus(s.value)"
                                >
                                    {{ s.label }}
                                </button>
                            </div>
                        </div>

                        <div class="ce-field">
                            <label for="ce-link">Zoom / Meet link</label>
                            <input
                                id="ce-link"
                                v-model="link"
                                class="a-input"
                                placeholder="https://zoom.us/j/…"
                                @blur="saveLink"
                                @keydown.enter.prevent="
                                    ($event.target as HTMLInputElement).blur()
                                "
                            />
                        </div>
                    </template>

                    <!-- Time off: reason -->
                    <div
                        v-if="target.kind === 'blocked' && target.block"
                        class="ce-field"
                    >
                        <label for="ce-reason">Reason shown in the box</label>
                        <input
                            id="ce-reason"
                            v-model="reason"
                            class="a-input"
                            placeholder="e.g. Holiday"
                            maxlength="120"
                            @blur="saveReason"
                            @keydown.enter.prevent="
                                ($event.target as HTMLInputElement).blur()
                            "
                        />
                    </div>

                    <!-- Notes (every kind of box) -->
                    <div class="ce-field">
                        <label for="ce-note"
                            ><PhNotePencil weight="duotone" />
                            {{ noteLabel }}</label
                        >
                        <textarea
                            id="ce-note"
                            ref="noteBox"
                            v-model="text"
                            class="a-input"
                            rows="4"
                            maxlength="1000"
                            :placeholder="placeholder"
                            @input="onType"
                            @blur="flushNow"
                        ></textarea>
                        <span class="ce-count">{{ text.length }}/1000</span>
                    </div>
                </div>

                <footer v-if="target.kind !== 'day'" class="ce-foot">
                    <template v-if="target.kind === 'booking'">
                        <button
                            type="button"
                            class="a-btn sm"
                            @click="emit('details', target.booking!)"
                        >
                            Full Details
                        </button>
                    </template>
                    <template v-else-if="target.kind === 'blocked'">
                        <button
                            type="button"
                            class="a-btn sm danger"
                            @click="removeBlock"
                        >
                            <PhTrash /> Remove Time Off
                        </button>
                    </template>
                    <template
                        v-else-if="
                            target.kind === 'open' || target.kind === 'off'
                        "
                    >
                        <button
                            type="button"
                            class="a-btn sm yellow"
                            @click="
                                emit('block-slot', target.date, target.slot)
                            "
                        >
                            <PhProhibit /> Block
                        </button>
                        <button
                            type="button"
                            class="a-btn sm primary"
                            @click="
                                emit('add-lesson', target.date, target.slot)
                            "
                        >
                            <PhCalendarPlus /> Add Lesson
                        </button>
                    </template>
                </footer>
            </div>
        </div>
    </Teleport>
</template>

<style scoped>
.ce {
    position: fixed;
    z-index: 120;
    width: 340px;
    max-height: calc(100dvh - 24px);
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    border-radius: 18px;
    border: 1px solid var(--a-line);
    background: var(--a-surface);
    color: var(--a-ink);
    box-shadow: var(--a-shadow-lg);
    font-family: 'Nunito', ui-sans-serif, system-ui, sans-serif;
    font-size: 13.5px;
    animation: ce-pop 0.18s var(--a-ease) both;
}
@keyframes ce-pop {
    from {
        opacity: 0;
        transform: translateY(6px) scale(0.97);
    }
}

.ce-head {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 14px 12px 16px;
    border-bottom: 1px solid var(--a-line);
    background: linear-gradient(
        135deg,
        var(--a-pink-soft),
        var(--a-yellow-soft)
    );
    border-radius: 18px 18px 0 0;
}
.ce-title {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    line-height: 1.25;
}
.ce-title strong {
    font-size: 14px;
    font-weight: 800;
}
.ce-title span {
    font-size: 12px;
    font-weight: 700;
    color: var(--a-pink-ink);
}
.ce-state {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 11.5px;
    font-weight: 700;
    color: var(--a-muted);
}
.ce-state.saved {
    color: var(--a-good);
}
.ce-x {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border: 0;
    border-radius: 9px;
    background: var(--a-surface);
    color: var(--a-ink-2);
    cursor: pointer;
}
.ce-x:hover {
    background: var(--a-line);
}

.ce-body {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 14px 16px;
}
.ce-chips {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
}
.ce-field {
    display: flex;
    flex-direction: column;
    gap: 5px;
}
.ce-field > label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 800;
    color: var(--a-ink-2);
}
.ce-field > label svg {
    color: var(--a-pink);
}
.ce-field textarea.a-input {
    min-height: 92px;
    font-size: 13.5px;
}
.ce-count {
    align-self: flex-end;
    font-size: 11px;
    color: var(--a-muted);
}

.ce-seg {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 3px;
    padding: 3px;
    border-radius: 12px;
    background: var(--a-surface-2);
    border: 1px solid var(--a-line);
}
.ce-seg button {
    padding: 7px 2px;
    border: 0;
    border-radius: 9px;
    background: transparent;
    font: inherit;
    font-size: 11.5px;
    font-weight: 800;
    color: var(--a-muted);
    cursor: pointer;
    transition:
        background-color 0.15s,
        color 0.15s;
}
.ce-seg button:hover {
    color: var(--a-ink);
}
.ce-seg button.on {
    color: #fff;
    background: var(--a-pink);
}
.ce-seg button.on.st-pending {
    color: #17151b;
    background: var(--a-yellow);
}
.ce-seg button.on.st-completed {
    color: var(--a-good);
    background: var(--a-good-soft);
}
.ce-seg button.on.st-cancelled {
    color: var(--a-bad);
    background: var(--a-bad-soft);
}

.ce-foot {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 12px 16px 14px;
    border-top: 1px solid var(--a-line);
}

/* Phones: slide up from the bottom */
.ce-scrim {
    position: fixed;
    inset: 0;
    z-index: 119;
    background: rgba(18, 16, 20, 0.45);
}
.ce.sheet {
    inset: auto 0 0 0;
    width: 100%;
    max-height: 88dvh;
    border-radius: 22px 22px 0 0;
    animation: ce-up 0.25s var(--a-ease) both;
}
.ce.sheet .ce-head {
    border-radius: 22px 22px 0 0;
}
@keyframes ce-up {
    from {
        transform: translateY(40px);
        opacity: 0;
    }
}
</style>
