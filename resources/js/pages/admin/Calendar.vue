<script setup lang="ts">
import { Head, router, useForm } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import {
    PhEnvelopeSimple,
    PhCaretLeft,
    PhCaretRight,
    PhNotePencil,
    PhPlus,
    PhProhibit,
    PhTrash,
} from '@phosphor-icons/vue';
import AdmModal from '@/components/admin/AdmModal.vue';
import LessonFormModal from '@/components/admin/LessonFormModal.vue';
import LessonViewModal from '@/components/admin/LessonViewModal.vue';
import CalendarCellEditor, {
    type CellTarget,
} from '@/components/admin/CalendarCellEditor.vue';
import {
    type DateInput,
    fmtDate,
    lessonLabel,
    statusOf,
    toDate,
    ymd,
} from '@/lib/admin';

type Booking = Record<string, any>;
type Blocked = {
    id: number;
    date: string;
    time_slot: string | null;
    reason: string | null;
};

const props = defineProps<{
    view: 'week' | 'month';
    anchor: string;
    from: string;
    to: string;
    bookings: Booking[];
    blocked: Blocked[];
    notes: Array<{
        id: number;
        date: string;
        time_slot: string | null;
        body: string;
    }>;
    upcomingTimeOff: Blocked[];
    attention: {
        waiting: Array<{
            id: number;
            student_name: string;
            booking_date: string;
            time_slot: string;
            lesson_type: string;
        }>;
        waitingTotal: number;
        enquiries: number;
        bankInvoices: number;
    };
    packages: Array<{ id: number; name: string }>;
    slots: string[];
    weekly: Record<string, string[]>;
    fromEnquiry?: {
        id: number;
        name: string;
        email: string;
        phone?: string | null;
        message?: string;
    } | null;
}>();

/** Person from an enquiry we are booking a lesson for (cleared once saved or dismissed). */
const enquiryPerson = ref(props.fromEnquiry ?? null);
const clearEnquiry = () => {
    enquiryPerson.value = null;
    router.get(
        '/coach/calendar',
        { view: props.view, date: props.anchor },
        { replace: true, preserveState: true, preserveScroll: true },
    );
};

/* ---------- Needs attention + cancelled lessons ---------- */
const showWaiting = ref(false);
const confirmLesson = (id: number) =>
    router.put(
        `/admin/bookings/${id}`,
        { status: 'confirmed' },
        { preserveScroll: true },
    );
const restoreLesson = (id: number) =>
    router.post(
        `/coach/calendar/lessons/${id}/restore`,
        {},
        { preserveScroll: true },
    );
const cancelled = computed(() =>
    props.bookings.filter((b) => b.status === 'cancelled'),
);
const needsAttention = computed(
    () =>
        props.attention.waitingTotal +
        props.attention.enquiries +
        props.attention.bankInvoices,
);

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const todayKey = ymd(new Date());

/** Every day shown, Monday first. */
const days = computed(() => {
    const out: Array<{
        key: string;
        date: Date;
        iso: number;
        inMonth: boolean;
    }> = [];
    const start = toDate(props.from)!;
    const end = toDate(props.to)!;
    const month = toDate(props.anchor)!.getMonth();
    for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const iso = ((d.getDay() + 6) % 7) + 1;
        out.push({
            key: ymd(d),
            date: new Date(d),
            iso,
            inMonth: d.getMonth() === month,
        });
    }
    return out;
});

const dateKey = (d: DateInput) => ymd(toDate(d)!);
const byDay = computed(() => {
    const map: Record<string, Booking[]> = {};
    for (const b of props.bookings)
        (map[dateKey(b.booking_date)] ??= []).push(b);
    return map;
});
const blockedByDay = computed(() => {
    const map: Record<string, Blocked[]> = {};
    for (const b of props.blocked) (map[dateKey(b.date)] ??= []).push(b);
    return map;
});

/* ---------- Time helpers (a slot is written "09:00 - 09:30") ---------- */
const minutesOf = (hhmm: string) => {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
};
const hhmm = (min: number) =>
    `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
const rangeOf = (slot: string | null | undefined): [number, number] | null => {
    const m = /^(\d{2}):(\d{2}) - (\d{2}):(\d{2})$/.exec(slot ?? '');
    return m ? [+m[1] * 60 + +m[2], +m[3] * 60 + +m[4]] : null;
};
const overlap = (a: [number, number] | null, b: [number, number] | null) =>
    !!a && !!b && a[0] < b[1] && b[0] < a[1];
const activeOn = (dayKey: string) =>
    (byDay.value[dayKey] ?? []).filter((b) => b.status !== 'cancelled');

/** The rows of the week view: every 30 minutes, 08:00 to 20:00 as a minimum, stretched to fit anything outside that. */
const rows = computed(() => {
    let from = 8 * 60;
    let to = 20 * 60;
    const stretch = (r: [number, number] | null) => {
        if (!r) return;
        from = Math.min(from, Math.floor(r[0] / 60) * 60);
        to = Math.max(to, Math.ceil(r[1] / 60) * 60);
    };
    for (const b of props.bookings)
        if (b.status !== 'cancelled') stretch(rangeOf(b.time_slot));
    for (const b of props.blocked) stretch(rangeOf(b.time_slot));
    for (const list of Object.values(props.weekly))
        for (const sl of list) stretch(rangeOf(sl));
    const out: string[] = [];
    for (let m = from; m < to; m += 30)
        out.push(`${hhmm(m)} - ${hhmm(m + 30)}`);
    return out;
});

/** What is in one 30-minute row of one day. */
const cell = (dayKey: string, iso: number, slot: string) => {
    const row = rangeOf(slot)!;
    const here = activeOn(dayKey);
    // A lesson is drawn once, in the row where it starts, and stretches over the rows it lasts
    const starting = here.filter((b) => {
        const r = rangeOf(b.time_slot);
        return r && r[0] >= row[0] && r[0] < row[1];
    });
    if (starting.length) {
        const booking = starting[0];
        const r = rangeOf(booking.time_slot)!;
        return {
            kind: 'booking' as const,
            booking,
            more: starting.length - 1,
            span: Math.max(1, Math.ceil((r[1] - row[0]) / 30)),
        };
    }
    if (
        here.some((b) => {
            const r = rangeOf(b.time_slot);
            return r && r[0] < row[0] && r[1] > row[0];
        })
    )
        return { kind: 'covered' as const };
    const block = (blockedByDay.value[dayKey] ?? []).find(
        (b) => b.time_slot === null || overlap(rangeOf(b.time_slot), row),
    );
    if (block) return { kind: 'blocked' as const, block };
    if (!(props.weekly[iso] ?? []).includes(slot))
        return { kind: 'off' as const };
    if (dayKey < todayKey) return { kind: 'past' as const };
    return { kind: 'open' as const };
};

/** Every cell of the week grid, placed by row and column (covered rows are skipped). */
const weekCells = computed(() => {
    const out: Array<{
        key: string;
        d: (typeof days.value)[number];
        slot: string;
        row: number;
        col: number;
        c: ReturnType<typeof cell>;
    }> = [];
    rows.value.forEach((slot, ri) =>
        days.value.forEach((d, di) => {
            const c = cell(d.key, d.iso, slot);
            if (c.kind !== 'covered')
                out.push({
                    key: d.key + slot,
                    d,
                    slot,
                    row: ri + 2,
                    col: di + 2,
                    c,
                });
        }),
    );
    return out;
});

/** Lessons of a day in time order, for the phone list. */
const agenda = (dayKey: string) =>
    activeOn(dayKey)
        .slice()
        .sort(
            (x, y) =>
                (rangeOf(x.time_slot)?.[0] ?? 0) -
                (rangeOf(y.time_slot)?.[0] ?? 0),
        );
const agendaBlocks = (dayKey: string) => blockedByDay.value[dayKey] ?? [];

/** Month view: add a lesson on a day. Picks the first free time; the form lets the coach change it. */
const addOnDay = (d: { key: string; iso: number }) => {
    const free =
        rows.value.find((s) => cell(d.key, d.iso, s).kind === 'open') ??
        rows.value.find((s) =>
            ['past', 'off'].includes(cell(d.key, d.iso, s).kind),
        ) ??
        rows.value[0];
    openNew(d.key, free);
};

const title = computed(() => {
    const a = toDate(props.anchor)!;
    if (props.view === 'month')
        return a.toLocaleDateString('en-GB', {
            month: 'long',
            year: 'numeric',
        });
    return `${fmtDate(props.from, { day: 'numeric', month: 'short' })} – ${fmtDate(props.to, { day: 'numeric', month: 'short', year: 'numeric' })}`;
});

const go = (params: Record<string, string>) =>
    router.get(
        '/coach/calendar',
        { view: props.view, date: props.anchor, ...params },
        { preserveScroll: true },
    );
const shift = (dir: number) => {
    const a = toDate(props.anchor)!;
    if (props.view === 'month') a.setMonth(a.getMonth() + dir, 1);
    else a.setDate(a.getDate() + dir * 7);
    go({ date: ymd(a) });
};

const weekStats = computed(() => {
    const active = props.bookings.filter((b) => b.status !== 'cancelled');
    return {
        lessons: active.length,
        pending: active.filter((b) => b.status === 'pending').length,
    };
});

/* ---------- Add a lesson / view a lesson ---------- */
const formTarget = ref<{ date: string; slot: string } | null>(null);
const formOpen = ref(false);
const openNew = (date?: string, slot?: string) => {
    formTarget.value = {
        date: date || todayKey,
        slot: slot || rows.value[0] || '08:00 - 08:30',
    };
    formOpen.value = true;
};
const editBooking = ref<Booking | null>(null);
const openEdit = (b: Booking) => {
    viewId.value = null;
    editBooking.value = b;
    formTarget.value = {
        date: String(b.booking_date).slice(0, 10),
        slot: b.time_slot,
    };
    formOpen.value = true;
};
const closeForm = () => {
    formOpen.value = false;
    editBooking.value = null;
};
const viewId = ref<number | null>(null);
const viewing = computed(
    () => props.bookings.find((b) => b.id === viewId.value) ?? null,
);

/* ---------- Weekly availability ---------- */
const weeklyOpen = ref(false);
const weeklyForm = useForm({ weekly: {} as Record<string, string[]> });
const openWeekly = () => {
    weeklyForm.weekly = Object.fromEntries(
        Object.entries(props.weekly).map(([k, v]) => [k, [...v]]),
    );
    weeklyOpen.value = true;
};
const toggleSlot = (day: string, slot: string) => {
    const list = weeklyForm.weekly[day] ?? (weeklyForm.weekly[day] = []);
    const i = list.indexOf(slot);
    if (i >= 0) {
        list.splice(i, 1);
    } else {
        list.push(slot);
    }
};
const setDay = (day: string, all: boolean) =>
    (weeklyForm.weekly[day] = all ? [...props.slots] : []);
const saveWeekly = () =>
    weeklyForm.put('/coach/calendar/availability', {
        preserveScroll: true,
        onSuccess: () => (weeklyOpen.value = false),
    });

/* ---------- Time off ---------- */
const offOpen = ref(false);
const off = useForm({ date: todayKey, until: '', time_slot: '', reason: '' });
const offPart = ref(false);
const offFrom = ref('12:00');
const offTo = ref('13:00');
const openOff = (date?: string, slot?: string) => {
    off.reset();
    off.clearErrors();
    offPart.value = false;
    offFrom.value = '12:00';
    offTo.value = '13:00';
    if (date) off.date = date;
    const r = rangeOf(slot);
    if (r) {
        offPart.value = true;
        offFrom.value = hhmm(r[0]);
        offTo.value = hhmm(r[1]);
    }
    offOpen.value = true;
};
const saveOff = () =>
    off
        .transform((d) => ({
            ...d,
            until: offPart.value ? null : d.until || null,
            time_slot: offPart.value
                ? `${offFrom.value} - ${offTo.value}`
                : null,
        }))
        .post('/coach/calendar/time-off', {
            preserveScroll: true,
            onSuccess: () => (offOpen.value = false),
        });
const unblock = (b: Blocked) =>
    router.delete(`/coach/calendar/time-off/${b.id}`, { preserveScroll: true });

/* ---------- Notes + quick editor ---------- */
const noteMap = computed(() => {
    const map: Record<string, string> = {};
    for (const n of props.notes ?? [])
        map[`${dateKey(n.date)}|${n.time_slot ?? ''}`] = n.body;
    return map;
});
const noteFor = (dayKey: string, slot: string | null) =>
    noteMap.value[`${dayKey}|${slot ?? ''}`] ?? '';

const editor = ref<CellTarget | null>(null);

const rectOf = (e: Event) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    return { top: r.top, left: r.left, right: r.right, bottom: r.bottom };
};

const openCell = (e: Event, dayKey: string, iso: number, slot: string) => {
    const c = cell(dayKey, iso, slot);
    if (c.kind === 'booking') {
        viewId.value = c.booking.id;
        return;
    }
    if (c.kind !== 'blocked') {
        openNew(dayKey, slot);
        return;
    }
    editor.value = {
        rect: rectOf(e),
        date: dayKey,
        slot,
        kind: c.kind,
        note: noteFor(dayKey, slot),
        block: c.block,
    };
};
const openDay = (e: Event, dayKey: string) => {
    editor.value = {
        rect: rectOf(e),
        date: dayKey,
        slot: null,
        kind: 'day',
        note: noteFor(dayKey, null),
    };
};
const openBooking = (_e: Event, b: Booking) => {
    viewId.value = b.id;
};

// The editor works on a snapshot, so overlay the newest data after each save
const editorView = computed<CellTarget | null>(() => {
    const t = editor.value;
    if (!t) return null;
    return {
        ...t,
        booking: t.booking
            ? (props.bookings.find((x) => x.id === t.booking!.id) ?? t.booking)
            : undefined,
        block: t.block
            ? (props.blocked.find((x) => x.id === t.block!.id) ?? t.block)
            : undefined,
    };
});
const blockHere = (date: string, slot: string | null) => {
    editor.value = null;
    formOpen.value = false;
    openOff(date, slot ?? undefined);
};
</script>

<template>
    <Head title="Calendar" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Schedule</span>
            <h1 class="a-title">Calendar</h1>
            <p class="a-sub">
                {{ weekStats.lessons }} lessons in view<template
                    v-if="weekStats.pending"
                >
                    · {{ weekStats.pending }} waiting for confirmation</template
                >. Click an empty time to add a lesson, or a booked lesson to
                see its details.
            </p>
        </div>
        <div class="a-head-actions">
            <button type="button" class="a-btn" @click="openWeekly">
                Weekly Hours
            </button>
            <button type="button" class="a-btn yellow" @click="openOff()">
                <PhProhibit /> Time Off
            </button>
        </div>
    </div>

    <section
        v-if="needsAttention"
        class="cal-attn"
        aria-label="Needs your attention"
    >
        <div class="cal-attn-top">
            <strong>Needs Your Attention</strong>
            <button
                v-if="attention.waitingTotal"
                type="button"
                class="cal-attn-chip warn"
                :aria-expanded="showWaiting"
                @click="showWaiting = !showWaiting"
            >
                {{ attention.waitingTotal }} lesson{{
                    attention.waitingTotal === 1 ? '' : 's'
                }}
                waiting to be confirmed
                <span aria-hidden="true">{{ showWaiting ? '▲' : '▼' }}</span>
            </button>
            <a
                v-if="attention.enquiries"
                href="/coach/enquiries"
                class="cal-attn-chip"
                >{{ attention.enquiries }} new enquir{{
                    attention.enquiries === 1 ? 'y' : 'ies'
                }}
                →</a
            >
            <a
                v-if="attention.bankInvoices"
                href="/coach/payments"
                class="cal-attn-chip"
                >{{ attention.bankInvoices }} bank invoice{{
                    attention.bankInvoices === 1 ? '' : 's'
                }}
                to confirm →</a
            >
        </div>
        <ul
            v-if="showWaiting && attention.waiting.length"
            class="cal-attn-list"
        >
            <li v-for="w in attention.waiting" :key="w.id">
                <button
                    type="button"
                    class="cal-attn-who"
                    @click="
                        go({
                            view: 'week',
                            date: String(w.booking_date).slice(0, 10),
                        })
                    "
                >
                    <strong>{{ w.student_name }}</strong>
                    <span
                        >{{
                            fmtDate(w.booking_date, {
                                weekday: 'short',
                                day: 'numeric',
                                month: 'short',
                            })
                        }}
                        · {{ w.time_slot }} ·
                        {{ lessonLabel(w.lesson_type) }}</span
                    >
                </button>
                <button
                    type="button"
                    class="a-btn primary sm"
                    @click="confirmLesson(w.id)"
                >
                    Confirm
                </button>
                <button
                    type="button"
                    class="a-btn sm"
                    @click="
                        go({
                            view: 'week',
                            date: String(w.booking_date).slice(0, 10),
                        })
                    "
                >
                    Show in Calendar
                </button>
            </li>
        </ul>
    </section>

    <div v-if="enquiryPerson" class="cal-enq" role="status">
        <PhEnvelopeSimple weight="duotone" />
        <p>
            Booking a lesson for <strong>{{ enquiryPerson.name }}</strong> (from
            their enquiry). <strong>Click any empty time below</strong> and
            their details will be filled in for you.
        </p>
        <button type="button" class="a-btn sm" @click="clearEnquiry">
            Dismiss
        </button>
    </div>

    <div class="a-toolbar">
        <div style="display: flex; gap: 6px; align-items: center">
            <button
                type="button"
                class="a-btn icon sm"
                aria-label="Previous"
                @click="shift(-1)"
            >
                <PhCaretLeft weight="bold" />
            </button>
            <button
                type="button"
                class="a-btn sm"
                @click="go({ date: todayKey })"
            >
                Today
            </button>
            <button
                type="button"
                class="a-btn icon sm"
                aria-label="Next"
                @click="shift(1)"
            >
                <PhCaretRight weight="bold" />
            </button>
        </div>
        <h2 class="a-card-title cal-title grow" style="font-size: 18px">
            {{ title }}
        </h2>
        <div class="a-seg">
            <button
                type="button"
                :class="{ 'is-on': view === 'week' }"
                @click="go({ view: 'week' })"
            >
                Week
            </button>
            <button
                type="button"
                :class="{ 'is-on': view === 'month' }"
                @click="go({ view: 'month' })"
            >
                Month
            </button>
        </div>
    </div>

    <div class="cal-legend a-legend" style="margin-bottom: 12px">
        <span><i style="background: var(--a-pink)"></i>Lesson</span>
        <span
            ><i style="background: var(--a-yellow)"></i>Waiting to confirm</span
        >
        <span><i class="cal-swatch-open"></i>Open for booking</span>
        <span><i class="cal-swatch-blocked"></i>Time off</span>
    </div>

    <!-- Week view: a time grid, every 30 minutes -->
    <section v-if="view === 'week'" class="a-card flush cal-desktop">
        <div class="a-table-wrap">
            <div
                class="cal-week"
                :style="{
                    gridTemplateColumns: `64px repeat(7, minmax(112px, 1fr))`,
                    gridTemplateRows: `auto repeat(${rows.length}, minmax(44px, auto))`,
                }"
            >
                <div
                    class="cal-corner"
                    style="grid-row: 1; grid-column: 1"
                ></div>
                <div
                    v-for="(d, di) in days"
                    :key="d.key"
                    class="cal-dayhead"
                    :class="{ today: d.key === todayKey }"
                    :style="{ gridRow: 1, gridColumn: di + 2 }"
                >
                    <span>{{ WEEKDAYS[d.iso - 1] }}</span>
                    <b>{{ d.date.getDate() }}</b>
                    <button
                        type="button"
                        class="cal-daynote"
                        :class="{ has: noteFor(d.key, null) }"
                        :title="
                            noteFor(d.key, null) || 'Add a note for this day'
                        "
                        :aria-label="`Note for ${d.key}`"
                        @click="openDay($event, d.key)"
                    >
                        <PhNotePencil weight="duotone" />
                        <em>{{ noteFor(d.key, null) || 'Add Note' }}</em>
                    </button>
                </div>
                <div
                    v-for="(slot, ri) in rows"
                    :key="'t' + slot"
                    class="cal-time"
                    :class="{ half: slot.slice(3, 5) !== '00' }"
                    :style="{ gridRow: ri + 2, gridColumn: 1 }"
                >
                    {{ slot.slice(3, 5) === '00' ? slot.slice(0, 5) : '' }}
                </div>
                <button
                    v-for="x in weekCells"
                    :key="x.key"
                    type="button"
                    class="cal-cell"
                    :class="[
                        `k-${x.c.kind}`,
                        x.c.kind === 'booking' &&
                            `s-${(x.c as any).booking.status}`,
                        {
                            half: x.slot.slice(3, 5) !== '00',
                            active:
                                editor?.date === x.d.key &&
                                editor?.slot === x.slot,
                        },
                    ]"
                    :style="{
                        gridRow:
                            x.c.kind === 'booking'
                                ? `${x.row} / span ${(x.c as any).span}`
                                : x.row,
                        gridColumn: x.col,
                    }"
                    @click="openCell($event, x.d.key, x.d.iso, x.slot)"
                >
                    <template v-if="x.c.kind === 'booking'">
                        <strong>{{ (x.c as any).booking.student_name }}</strong>
                        <small
                            >{{
                                (x.c as any).booking.time_slot.replace(
                                    ' - ',
                                    '–',
                                )
                            }}
                            · {{ lessonLabel((x.c as any).booking.lesson_type)
                            }}<template v-if="(x.c as any).booking.group_size">
                                ·
                                {{ (x.c as any).booking.group_size }}
                                students</template
                            ></small
                        >
                        <span v-if="(x.c as any).more" class="cal-also"
                            >+{{ (x.c as any).more }} more at this time</span
                        >
                        <span v-if="(x.c as any).booking.notes" class="cal-note"
                            ><PhNotePencil weight="fill" />{{
                                (x.c as any).booking.notes
                            }}</span
                        >
                    </template>
                    <template v-else-if="x.c.kind === 'blocked'">
                        <small>{{
                            (x.c as any).block.reason || 'Time off'
                        }}</small>
                        <span v-if="noteFor(x.d.key, x.slot)" class="cal-note"
                            ><PhNotePencil weight="fill" />{{
                                noteFor(x.d.key, x.slot)
                            }}</span
                        >
                    </template>
                    <template v-else>
                        <span v-if="noteFor(x.d.key, x.slot)" class="cal-note"
                            ><PhNotePencil weight="fill" />{{
                                noteFor(x.d.key, x.slot)
                            }}</span
                        >
                        <PhPlus
                            v-else-if="x.c.kind !== 'past'"
                            class="cal-plus"
                            weight="bold"
                        />
                        <span class="sr-only-a"
                            >{{ x.c.kind }} {{ x.d.key }} {{ x.slot }}</span
                        >
                    </template>
                </button>
            </div>
        </div>
    </section>

    <!-- Week view on a phone: one card per day, easy to tap -->
    <section v-if="view === 'week'" class="cal-agenda">
        <article
            v-for="d in days"
            :key="'a' + d.key"
            class="cal-aday"
            :class="{ today: d.key === todayKey }"
        >
            <header>
                <div>
                    <strong
                        >{{ WEEKDAYS[d.iso - 1] }}
                        {{ d.date.getDate() }}</strong
                    >
                    <span v-if="d.key === todayKey" class="cal-today-pill"
                        >Today</span
                    >
                </div>
                <div class="cal-aact">
                    <button
                        type="button"
                        class="a-btn sm"
                        :aria-label="`Note for ${d.key}`"
                        @click="openDay($event, d.key)"
                    >
                        <PhNotePencil /> Note
                    </button>
                    <button
                        type="button"
                        class="a-btn sm primary"
                        @click="addOnDay(d)"
                    >
                        <PhPlus weight="bold" /> Add Lesson
                    </button>
                </div>
            </header>
            <p v-if="noteFor(d.key, null)" class="cal-anote">
                <PhNotePencil weight="fill" /> {{ noteFor(d.key, null) }}
            </p>
            <button
                v-for="b in agenda(d.key)"
                :key="b.id"
                type="button"
                class="cal-alesson"
                :class="`s-${b.status}`"
                @click="viewId = b.id"
            >
                <b>{{ b.time_slot.replace(' - ', '–') }}</b>
                <span>
                    <strong>{{ b.student_name }}</strong>
                    <small
                        >{{ lessonLabel(b.lesson_type)
                        }}<template v-if="b.group_size">
                            · {{ b.group_size }} students</template
                        ><template v-if="b.status === 'pending'">
                            · Waiting to confirm</template
                        ></small
                    >
                </span>
            </button>
            <div
                v-for="bl in agendaBlocks(d.key)"
                :key="'b' + bl.id"
                class="cal-ablock"
            >
                Time off ·
                {{
                    bl.time_slot
                        ? bl.time_slot.replace(' - ', '–')
                        : 'Whole day'
                }}<template v-if="bl.reason"> · {{ bl.reason }}</template>
            </div>
            <p
                v-if="!agenda(d.key).length && !agendaBlocks(d.key).length"
                class="cal-aempty"
            >
                No lessons
            </p>
        </article>
    </section>

    <!-- Month view -->
    <section v-else class="a-card flush">
        <div class="a-table-wrap">
            <div class="cal-month">
                <div v-for="w in WEEKDAYS" :key="w" class="cal-mhead">
                    {{ w }}
                </div>
                <div
                    v-for="d in days"
                    :key="d.key"
                    class="cal-mday"
                    title="Click an empty space to add a lesson on this day"
                    @click.self="addOnDay(d)"
                    :class="{
                        out: !d.inMonth,
                        today: d.key === todayKey,
                        off: (blockedByDay[d.key] || []).some(
                            (b) => !b.time_slot,
                        ),
                    }"
                >
                    <div class="cal-mtop" @click.self="addOnDay(d)">
                        <button
                            type="button"
                            class="cal-mnum"
                            :aria-label="`Week of ${d.key}`"
                            @click="go({ view: 'week', date: d.key })"
                        >
                            {{ d.date.getDate() }}
                        </button>
                        <button
                            type="button"
                            class="cal-madd"
                            :aria-label="`Add a lesson on ${d.key}`"
                            title="Add a lesson"
                            @click="addOnDay(d)"
                        >
                            <PhPlus weight="bold" />
                        </button>
                        <button
                            type="button"
                            class="cal-mnote"
                            :class="{ has: noteFor(d.key, null) }"
                            :aria-label="`Note for ${d.key}`"
                            @click="openDay($event, d.key)"
                        >
                            <PhNotePencil
                                :weight="
                                    noteFor(d.key, null) ? 'fill' : 'duotone'
                                "
                            />
                        </button>
                    </div>
                    <button
                        v-if="noteFor(d.key, null)"
                        type="button"
                        class="cal-chip note"
                        @click="openDay($event, d.key)"
                    >
                        {{ noteFor(d.key, null) }}
                    </button>
                    <template
                        v-if="
                            (blockedByDay[d.key] || []).some(
                                (b) => !b.time_slot,
                            )
                        "
                    >
                        <span class="cal-chip blocked">Time off</span>
                    </template>
                    <button
                        v-for="b in (byDay[d.key] || [])
                            .filter((x) => x.status !== 'cancelled')
                            .slice(0, 3)"
                        :key="b.id"
                        type="button"
                        class="cal-chip"
                        :class="`s-${b.status}`"
                        @click="openBooking($event, b)"
                    >
                        {{ b.time_slot.split(' ')[0] }}
                        {{
                            b.lesson_type === 'group'
                                ? b.student_name
                                : b.student_name.split(' ')[0]
                        }}
                    </button>
                    <button
                        type="button"
                        class="cal-more"
                        @click="go({ view: 'week', date: d.key })"
                        v-if="
                            (byDay[d.key] || []).filter(
                                (x) => x.status !== 'cancelled',
                            ).length > 3
                        "
                    >
                        +{{
                            (byDay[d.key] || []).filter(
                                (x) => x.status !== 'cancelled',
                            ).length - 3
                        }}
                        more
                    </button>
                </div>
            </div>
        </div>
    </section>

    <!-- Cancelled lessons in this period -->
    <section v-if="cancelled.length" class="a-card" style="margin-top: 16px">
        <div class="a-card-head">
            <div>
                <h2 class="a-card-title">Cancelled Lessons</h2>
                <p class="a-card-sub">
                    Cancelled lessons in this {{ view }}. Restore one to put it
                    back on the calendar.
                </p>
            </div>
        </div>
        <div class="a-list">
            <div v-for="b in cancelled" :key="b.id" class="a-list-row">
                <div class="a-date-chip">
                    <b>{{ toDate(b.booking_date)?.getDate() }}</b
                    ><span>{{
                        fmtDate(b.booking_date, { month: 'short' })
                    }}</span>
                </div>
                <div class="grow">
                    <span class="a-strong">{{ b.student_name }}</span>
                    <div class="a-dim">
                        {{ b.time_slot }} · {{ lessonLabel(b.lesson_type) }}
                    </div>
                </div>
                <button
                    type="button"
                    class="a-btn sm"
                    @click="restoreLesson(b.id)"
                >
                    Restore Lesson
                </button>
            </div>
        </div>
    </section>

    <!-- Upcoming time off -->
    <section class="a-card" style="margin-top: 16px">
        <div class="a-card-head">
            <div>
                <h2 class="a-card-title">Upcoming time off</h2>
                <p class="a-card-sub">
                    Students can't book these days or slots.
                </p>
            </div>
            <button type="button" class="a-btn sm" @click="openOff()">
                + Add Time Off
            </button>
        </div>
        <div
            v-if="!upcomingTimeOff.length"
            class="a-empty"
            style="padding: 16px"
        >
            No time off planned.
        </div>
        <div v-else class="a-list">
            <div v-for="b in upcomingTimeOff" :key="b.id" class="a-list-row">
                <div class="a-date-chip">
                    <b>{{ toDate(b.date)?.getDate() }}</b
                    ><span>{{ fmtDate(b.date, { month: 'short' }) }}</span>
                </div>
                <div class="grow">
                    <span class="a-strong">{{
                        b.time_slot || 'Whole day'
                    }}</span>
                    <div class="a-dim">
                        {{
                            fmtDate(b.date, {
                                weekday: 'long',
                                day: 'numeric',
                                month: 'long',
                            })
                        }}<template v-if="b.reason"> · {{ b.reason }}</template>
                    </div>
                </div>
                <button
                    type="button"
                    class="a-btn ghost sm danger"
                    :aria-label="`Remove time off on ${b.date}`"
                    @click="unblock(b)"
                >
                    <PhTrash />
                </button>
            </div>
        </div>
    </section>

    <CalendarCellEditor
        :target="editorView"
        @close="editor = null"
        @block-slot="blockHere"
    />

    <LessonFormModal
        :open="formOpen"
        :date="formTarget?.date ?? todayKey"
        :slot="formTarget?.slot ?? ''"
        :prefill="enquiryPerson"
        :booking="editBooking"
        :packages="packages"
        @close="closeForm"
        @saved="clearEnquiry"
        @block="blockHere"
    />

    <LessonViewModal
        :booking="viewing"
        @close="viewId = null"
        @edit="openEdit"
    />

    <!-- Weekly hours -->
    <AdmModal
        :open="weeklyOpen"
        title="Weekly hours"
        wide
        @close="weeklyOpen = false"
    >
        <p class="a-sub" style="margin-bottom: 14px">
            Tick the slots students can book each week. Time off and existing
            bookings are removed automatically.
        </p>
        <div class="a-table-wrap">
            <table class="a-table wk">
                <thead>
                    <tr>
                        <th>Time</th>
                        <th
                            v-for="(w, i) in WEEKDAYS"
                            :key="w"
                            style="text-align: center"
                        >
                            {{ w }}<br />
                            <button
                                type="button"
                                class="a-link-btn"
                                @click="
                                    setDay(
                                        String(i + 1),
                                        (weeklyForm.weekly[i + 1] || [])
                                            .length < slots.length,
                                    )
                                "
                            >
                                {{
                                    (weeklyForm.weekly[i + 1] || []).length ===
                                    slots.length
                                        ? 'none'
                                        : 'all'
                                }}
                            </button>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="s in slots" :key="s">
                        <td class="a-strong" style="white-space: nowrap">
                            {{ s }}
                        </td>
                        <td
                            v-for="(w, i) in WEEKDAYS"
                            :key="w"
                            style="text-align: center"
                        >
                            <input
                                type="checkbox"
                                class="wk-box"
                                :checked="
                                    (weeklyForm.weekly[i + 1] || []).includes(s)
                                "
                                :aria-label="`${w} ${s}`"
                                @change="toggleSlot(String(i + 1), s)"
                            />
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
        <template #foot>
            <button type="button" class="a-btn" @click="weeklyOpen = false">
                Cancel
            </button>
            <button
                type="button"
                class="a-btn primary"
                :disabled="weeklyForm.processing"
                @click="saveWeekly"
            >
                Save Weekly Hours
            </button>
        </template>
    </AdmModal>

    <!-- Time off -->
    <AdmModal :open="offOpen" title="Add time off" @close="offOpen = false">
        <form id="time-off" class="a-form" @submit.prevent="saveOff">
            <div class="a-row">
                <div class="a-field">
                    <label class="a-label" for="to-date">From *</label>
                    <input
                        id="to-date"
                        v-model="off.date"
                        type="date"
                        class="a-input"
                        required
                    />
                </div>
                <div class="a-field">
                    <label class="a-label" for="to-until"
                        >Until (optional)</label
                    >
                    <input
                        id="to-until"
                        v-model="off.until"
                        type="date"
                        class="a-input"
                        :min="off.date"
                        :disabled="offPart"
                    />
                    <span v-if="off.errors.until" class="a-error">{{
                        off.errors.until
                    }}</span>
                </div>
            </div>
            <div class="a-field">
                <span class="a-label">Which time</span>
                <div class="a-seg" style="align-self: flex-start">
                    <button
                        type="button"
                        :class="{ 'is-on': !offPart }"
                        @click="offPart = false"
                    >
                        Whole Day
                    </button>
                    <button
                        type="button"
                        :class="{ 'is-on': offPart }"
                        @click="offPart = true"
                    >
                        Part of the Day
                    </button>
                </div>
            </div>
            <div v-if="offPart" class="a-row">
                <div class="a-field">
                    <label class="a-label" for="to-from">From</label>
                    <input
                        id="to-from"
                        v-model="offFrom"
                        type="time"
                        step="900"
                        min="06:00"
                        max="22:45"
                        class="a-input"
                        required
                    />
                </div>
                <div class="a-field">
                    <label class="a-label" for="to-to">Until</label>
                    <input
                        id="to-to"
                        v-model="offTo"
                        type="time"
                        step="900"
                        min="06:15"
                        max="23:00"
                        class="a-input"
                        required
                    />
                </div>
                <span v-if="off.errors.time_slot" class="a-error">{{
                    off.errors.time_slot
                }}</span>
            </div>
            <span v-if="offPart" class="a-hint"
                >A part of a day applies to the first date only.</span
            >
            <div class="a-field">
                <label class="a-label" for="to-reason"
                    >Reason (only you see this)</label
                >
                <input
                    id="to-reason"
                    v-model="off.reason"
                    class="a-input"
                    placeholder="Holiday, appointment…"
                />
            </div>
        </form>
        <template #foot>
            <button type="button" class="a-btn" @click="offOpen = false">
                Cancel
            </button>
            <button
                type="submit"
                form="time-off"
                class="a-btn yellow"
                :disabled="off.processing"
            >
                Save Time Off
            </button>
        </template>
    </AdmModal>
</template>

<style scoped>
.cal-week {
    display: grid;
    min-width: 860px;
}
.cal-week > * {
    min-width: 0;
}
.cal-corner,
.cal-dayhead {
    position: sticky;
    top: 0;
    background: var(--a-surface-2);
    border-bottom: 1px solid var(--a-line);
}
.cal-dayhead {
    padding: 10px 8px;
    text-align: center;
    display: grid;
    line-height: 1.15;
    min-width: 0;
    overflow: hidden;
}
.cal-dayhead span {
    font-size: 11.5px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    color: var(--a-muted);
}
.cal-dayhead b {
    font-size: 20px;
    font-weight: 900;
}
.cal-dayhead.today b {
    color: var(--a-pink);
}
.cal-time {
    padding: 6px 10px 0;
    font-size: 12px;
    font-weight: 800;
    color: var(--a-muted);
    border-top: 1px solid var(--a-line);
    text-align: right;
}
.cal-time.half,
.cal-cell.half {
    border-top-style: dashed;
    border-top-color: color-mix(in srgb, var(--a-line) 60%, transparent);
}
.cal-also {
    font-size: 10.5px;
    font-weight: 800;
    opacity: 0.9;
}
.cal-agenda {
    display: none;
}

.cal-cell {
    min-height: 44px;
    margin: 0;
    padding: 6px 8px;
    border: 0;
    border-top: 1px solid var(--a-line);
    border-left: 1px solid var(--a-line);
    background: transparent;
    font: inherit;
    text-align: left;
    cursor: pointer;
    display: grid;
    align-content: start;
    gap: 1px;
    color: var(--a-ink);
    transition: background 0.12s;
}

.cal-cell strong {
    font-size: 12.5px;
    font-weight: 900;
    line-height: 1.2;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.cal-cell.active {
    box-shadow: inset 0 0 0 2px var(--a-pink);
    z-index: 1;
}
.cal-plus {
    align-self: center;
    justify-self: center;
    margin-top: 10px;
    width: 16px;
    height: 16px;
    color: var(--a-pink);
    opacity: 0;
    transition: opacity 0.15s;
}
.cal-cell:hover .cal-plus,
.cal-cell:focus-visible .cal-plus {
    opacity: 0.85;
}
.cal-note {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    margin-top: 2px;
    font-size: 10.5px;
    font-weight: 700;
    line-height: 1.3;
    color: var(--a-yellow-ink);
    word-break: break-word;
}
.cal-note svg {
    display: inline;
    width: 10px;
    height: 10px;
    margin-right: 3px;
    vertical-align: -1px;
}
.k-booking .cal-note {
    color: inherit;
    opacity: 0.92;
}
.cal-daynote {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    margin: 6px auto 0;
    padding: 3px 8px;
    border: 1px dashed var(--a-line-strong);
    border-radius: 999px;
    background: transparent;
    font: inherit;
    cursor: pointer;
    color: var(--a-muted);
    transition:
        background-color 0.15s,
        border-color 0.15s;
}
.cal-daynote svg {
    flex: none;
    width: 12px;
    height: 12px;
}
.cal-daynote em {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 11px;
    font-style: normal;
    font-weight: 700;
    text-transform: none;
    letter-spacing: 0;
}
.cal-daynote:hover {
    background: var(--a-yellow-soft);
    border-color: var(--a-yellow);
}
.cal-daynote.has {
    border-style: solid;
    border-color: var(--a-yellow);
    background: var(--a-yellow-soft);
    color: var(--a-yellow-ink);
}
.cal-mtop {
    display: flex;
    align-items: center;
    justify-content: space-between;
}
.cal-mnote {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--a-muted);
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.15s;
}
.cal-mday:hover .cal-mnote,
.cal-mnote.has,
.cal-mnote:focus-visible {
    opacity: 1;
}
.cal-mnote.has {
    color: var(--a-yellow-ink);
}
.cal-mnote:hover {
    background: var(--a-yellow-soft);
}
.cal-chip.note {
    background: var(--a-yellow-soft);
    color: var(--a-yellow-ink);
    border: 1px dashed var(--a-yellow);
}
.cal-cell small {
    font-size: 11px;
    font-weight: 700;
    opacity: 0.85;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.k-open {
    background: var(--a-surface);
}
.k-open:hover {
    background: var(--a-yellow-soft);
}
.k-off {
    background: var(--a-surface-2);
}
.k-off:hover {
    background: var(--a-yellow-soft);
}
.k-past {
    background: var(--a-surface-2);
}
.k-past:hover {
    background: var(--a-yellow-soft);
}
.k-blocked {
    background: repeating-linear-gradient(
        135deg,
        var(--a-surface-2) 0 6px,
        var(--a-line) 6px 8px
    );
    color: var(--a-muted);
}

.k-booking {
    margin: 2px 3px;
    border-radius: 10px;
    border: 0;
    background: var(--a-pink);
    color: #fff;
    min-height: 40px;
    overflow: hidden;
}
.k-booking.s-pending {
    background: var(--a-yellow);
    color: #17151b;
}
.k-booking.s-completed {
    background: var(--a-pink-soft);
    color: var(--a-pink-ink);
}
.k-booking:hover {
    filter: brightness(1.05);
}

.cal-swatch-open {
    background: var(--a-surface);
    border: 1px solid var(--a-line-strong);
}
.cal-swatch-blocked {
    background: repeating-linear-gradient(
        135deg,
        var(--a-surface-2) 0 3px,
        var(--a-line-strong) 3px 4px
    );
}

.cal-month {
    display: grid;
    grid-template-columns: repeat(7, minmax(110px, 1fr));
    min-width: 780px;
}
.cal-mhead {
    padding: 10px;
    font-size: 11.5px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    color: var(--a-muted);
    background: var(--a-surface-2);
    border-bottom: 1px solid var(--a-line);
}
.cal-mday {
    min-height: 112px;
    padding: 6px;
    border-top: 1px solid var(--a-line);
    border-left: 1px solid var(--a-line);
    display: grid;
    align-content: start;
    gap: 3px;
}
.cal-mday.out {
    background: var(--a-surface-2);
}
.cal-mday.out .cal-mnum {
    color: var(--a-muted);
}
.cal-mday.off {
    background: repeating-linear-gradient(
        135deg,
        var(--a-surface-2) 0 6px,
        var(--a-line) 6px 8px
    );
}
.cal-mnum {
    justify-self: start;
    border: 0;
    background: none;
    font: inherit;
    font-weight: 900;
    font-size: 14px;
    padding: 2px 6px;
    border-radius: 8px;
    cursor: pointer;
    color: var(--a-ink);
}
.cal-mday {
    cursor: pointer;
    position: relative;
}
.cal-mday:hover {
    background: var(--a-yellow-soft);
}
.cal-mday.out:hover {
    background: var(--a-surface-2);
}
.cal-more {
    border: 0;
    background: none;
    padding: 2px 4px;
    text-align: left;
    font: inherit;
    font-size: 12px;
    font-weight: 800;
    color: var(--a-pink-ink);
    cursor: pointer;
}
.cal-more:hover {
    text-decoration: underline;
}
.cal-madd {
    margin-left: auto;
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border: 0;
    border-radius: 8px;
    background: var(--a-pink-soft);
    color: var(--a-pink);
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.15s;
}
.cal-mday:hover .cal-madd,
.cal-madd:focus-visible {
    opacity: 1;
}
@media (hover: none) {
    .cal-madd {
        opacity: 1;
    }
}
.cal-mnum:hover {
    background: var(--a-yellow-soft);
}
.cal-mday.today .cal-mnum {
    background: var(--a-pink);
    color: #fff;
}

.cal-chip {
    border: 0;
    font: inherit;
    text-align: left;
    font-size: 11.5px;
    font-weight: 800;
    padding: 3px 7px;
    border-radius: 7px;
    background: var(--a-pink);
    color: #fff;
    cursor: pointer;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.cal-chip.s-pending {
    background: var(--a-yellow);
    color: #17151b;
}
.cal-chip.s-completed {
    background: var(--a-pink-soft);
    color: var(--a-pink-ink);
}
.cal-chip.blocked {
    background: var(--a-line);
    color: var(--a-muted);
    cursor: default;
}

.wk td,
.wk th {
    padding: 8px 10px;
}
.wk-box {
    width: 18px;
    height: 18px;
    accent-color: var(--a-pink);
    cursor: pointer;
}
.cal-enq {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
    padding: 12px 16px;
    border-radius: 14px;
    background: var(--a-yellow-soft);
    border: 1px solid var(--a-line);
}
.cal-enq svg {
    width: 26px;
    height: 26px;
    flex: none;
    color: var(--a-pink);
}
.cal-enq p {
    flex: 1;
    margin: 0;
    font-size: 14px;
}

/* Phone: show a day-by-day list instead of the wide grid */
.cal-aday {
    margin-bottom: 12px;
    padding: 14px;
    border: 1px solid var(--a-line);
    border-radius: 18px;
    background: var(--a-surface);
}
.cal-aday.today {
    border-color: var(--a-pink);
    box-shadow: 0 0 0 3px var(--a-pink-soft);
}
.cal-aday header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;
}
.cal-aday header strong {
    font-size: 16px;
    font-weight: 900;
}
.cal-aact {
    display: flex;
    gap: 6px;
}
.cal-today-pill {
    margin-left: 8px;
    padding: 2px 9px;
    border-radius: 999px;
    background: var(--a-pink);
    color: #fff;
    font-size: 11px;
    font-weight: 800;
}
.cal-anote {
    margin: 0 0 8px;
    padding: 7px 10px;
    border-radius: 10px;
    background: var(--a-yellow-soft);
    color: var(--a-yellow-ink);
    font-size: 13px;
    font-weight: 700;
}
.cal-alesson {
    display: flex;
    gap: 12px;
    align-items: center;
    width: 100%;
    margin-top: 8px;
    padding: 11px 12px;
    border: 0;
    border-left: 5px solid var(--a-pink);
    border-radius: 12px;
    background: var(--a-pink-soft);
    color: var(--a-ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
}
.cal-alesson.s-pending {
    border-left-color: var(--a-yellow);
    background: var(--a-yellow-soft);
}
.cal-alesson b {
    flex: none;
    font-size: 13px;
    font-weight: 900;
    white-space: nowrap;
}
.cal-alesson span {
    display: grid;
    min-width: 0;
}
.cal-alesson strong {
    font-size: 14px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.cal-alesson small {
    font-size: 12px;
    color: var(--a-muted);
}
.cal-ablock {
    margin-top: 8px;
    padding: 9px 12px;
    border-radius: 12px;
    background: var(--a-surface-2);
    color: var(--a-muted);
    font-size: 13px;
    font-weight: 700;
}
.cal-aempty {
    margin: 4px 0 0;
    font-size: 13px;
    color: var(--a-muted);
}
@media (max-width: 760px) {
    .cal-title {
        order: 3;
        flex-basis: 100%;
        white-space: nowrap;
    }
    .cal-desktop {
        display: none;
    }
    .cal-agenda {
        display: block;
    }
}

.cal-attn {
    margin-bottom: 14px;
    padding: 12px 16px;
    border: 1px solid var(--a-yellow);
    border-radius: 16px;
    background: var(--a-yellow-soft);
}
.cal-attn-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 10px;
}
.cal-attn-top > strong {
    margin-right: 4px;
    font-size: 14px;
    color: var(--a-yellow-ink);
}
.cal-attn-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border: 1px solid var(--a-line-strong);
    border-radius: 999px;
    background: var(--a-surface);
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    color: var(--a-ink);
    text-decoration: none;
    cursor: pointer;
}
.cal-attn-chip.warn {
    border-color: var(--a-yellow);
}
.cal-attn-list {
    display: grid;
    gap: 8px;
    margin: 12px 0 0;
    padding: 0;
    list-style: none;
}
.cal-attn-list li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 12px;
    background: var(--a-surface);
}
.cal-attn-who {
    flex: 1;
    display: grid;
    min-width: 200px;
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    text-align: left;
    cursor: pointer;
    color: var(--a-ink);
}
.cal-attn-who span {
    font-size: 12.5px;
    color: var(--a-muted);
}
</style>
