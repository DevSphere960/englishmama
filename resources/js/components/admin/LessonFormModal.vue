<script setup lang="ts">
/** Add a lesson to the calendar. Opens when the coach clicks an empty slot. */
import { useForm } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';
import {
    PhCalendarBlank,
    PhChatCircleText,
    PhClock,
    PhEnvelopeSimple,
    PhPhone,
    PhProhibit,
    PhUsersThree,
    PhUser,
    PhVideoCamera,
} from '@phosphor-icons/vue';
import AdmModal from '@/components/admin/AdmModal.vue';
import { fmtDate, LESSON_TYPES, PLATFORMS } from '@/lib/admin';

const props = defineProps<{
    open: boolean;
    date: string;
    slot: string;
    booking?: Record<string, any> | null;
    packages?: Array<{ id: number; name: string }>;
    prefill?: {
        id: number;
        name: string;
        email: string;
        phone?: string | null;
        message?: string;
    } | null;
}>();
const emit = defineEmits<{
    close: [];
    saved: [];
    block: [date: string, slot: string];
}>();

const LEVELS = ['Beginner (A1-A2)', 'Intermediate (B1-B2)', 'Advanced (C1-C2)'];

const form = useForm({
    student_name: '',
    student_email: '',
    student_phone: '',
    booking_date: props.date,
    time_slot: props.slot,
    lesson_type: '1to1',
    group_size: '' as string | number,
    package_id: '' as string | number,
    enquiry_id: null as number | null,
    platform: 'zoom',
    english_level: LEVELS[1],
    meeting_link: '',
    notes: '',
    repeat_weeks: 0 as number,
});

/** The time is a start time plus a length; the server stores it as "16:00 - 17:00". */
const DURATIONS = [30, 45, 60, 90, 120];
const start = ref('09:00');
const duration = ref(30);
const toMin = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
};
const pad = (n: number) => String(n).padStart(2, '0');
const hm = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const endTime = computed(() =>
    hm(toMin(start.value || '00:00') + duration.value),
);
const setTime = (slot: string) => {
    const m = /^(\d{2}:\d{2}) - (\d{2}:\d{2})$/.exec(slot || '');
    if (!m) return;
    start.value = m[1];
    duration.value = Math.max(15, toMin(m[2]) - toMin(m[1]));
};
watch([start, duration], () => {
    if (start.value) form.time_slot = `${start.value} - ${endTime.value}`;
});

// Every time the form is opened for a slot, start clean for that slot
watch(
    () => [props.open, props.date, props.slot],
    () => {
        if (!props.open) return;
        form.reset();
        form.clearErrors();
        form.booking_date = props.date;
        form.time_slot = props.slot;
        setTime(props.slot);
        if (props.booking) {
            const b = props.booking;
            form.student_name = b.student_name ?? '';
            form.student_email = b.student_email ?? '';
            form.student_phone = b.student_phone ?? '';
            form.booking_date = String(b.booking_date).slice(0, 10);
            form.time_slot = b.time_slot;
            setTime(b.time_slot);
            form.lesson_type = b.lesson_type ?? '1to1';
            form.group_size = b.group_size ?? '';
            form.package_id = b.package_id ?? '';
            form.platform = b.platform ?? 'zoom';
            form.english_level = b.english_level ?? LEVELS[1];
            form.meeting_link = b.meeting_link ?? '';
            form.notes = b.notes ?? '';
        } else if (props.prefill) {
            form.student_name = props.prefill.name ?? '';
            form.student_email = props.prefill.email ?? '';
            form.student_phone = props.prefill.phone ?? '';
            form.enquiry_id = props.prefill.id;
        }
    },
);

/** One student or a whole group. Groups get a class title instead of a person's name. */
const isGroup = computed({
    get: () => form.lesson_type === 'group',
    set: (v: boolean) => (form.lesson_type = v ? 'group' : '1to1'),
});

const when = computed(() =>
    fmtDate(form.booking_date, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }),
);
const needsLink = computed(() => form.platform !== 'whatsapp');

const editing = computed(() => !!props.booking);
const save = () => {
    const opts = {
        preserveScroll: true,
        onSuccess: () => {
            emit('saved');
            emit('close');
        },
    };
    if (props.booking)
        form.put(`/coach/calendar/lessons/${props.booking.id}`, opts);
    else form.post('/coach/calendar/lessons', opts);
};
</script>

<template>
    <AdmModal
        :open="open"
        :title="editing ? 'Edit lesson' : 'Add a lesson'"
        wide
        xl
        @close="emit('close')"
    >
        <form id="lesson-form" class="lf" @submit.prevent="save">
            <!-- When -->
            <div class="lf-when">
                <span class="lf-when-icon"
                    ><PhCalendarBlank weight="duotone"
                /></span>
                <div class="lf-when-text">
                    <strong>{{ when }}</strong>
                    <span><PhClock /> {{ form.time_slot }}</span>
                </div>
                <div class="lf-when-edit">
                    <input
                        v-model="form.booking_date"
                        type="date"
                        class="a-input"
                        aria-label="Date"
                        required
                    />
                    <input
                        v-model="start"
                        type="time"
                        step="900"
                        min="06:00"
                        max="22:45"
                        class="a-input"
                        aria-label="Start time"
                        required
                    />
                </div>
            </div>
            <div
                class="lf-len"
                role="group"
                aria-label="How long is the lesson?"
            >
                <span>How long?</span>
                <button
                    v-for="d in DURATIONS"
                    :key="d"
                    type="button"
                    :class="{ on: duration === d }"
                    @click="duration = d"
                >
                    {{
                        d < 60
                            ? `${d} min`
                            : d === 60
                              ? '1 hour'
                              : d === 90
                                ? '1½ hours'
                                : '2 hours'
                    }}
                </button>
                <em>Ends at {{ endTime }}</em>
            </div>
            <span
                v-if="form.errors.time_slot || form.errors.booking_date"
                class="a-error"
            >
                {{ form.errors.time_slot || form.errors.booking_date }}
            </span>

            <div v-if="!editing" class="lf-repeat">
                <label for="lf-rep">Repeat</label>
                <select
                    id="lf-rep"
                    v-model.number="form.repeat_weeks"
                    class="a-input"
                >
                    <option :value="0">Does not repeat</option>
                    <option
                        v-for="n in [1, 2, 3, 4, 5, 7, 9, 11, 15, 25]"
                        :key="n"
                        :value="n"
                    >
                        Every week, {{ n + 1 }} weeks in total
                    </option>
                </select>
                <span v-if="form.repeat_weeks" class="lf-repeat-hint"
                    >Weeks that are already taken or marked as time off are
                    skipped.</span
                >
            </div>

            <p v-if="prefill && !editing" class="lf-from">
                <PhEnvelopeSimple weight="duotone" />
                Booking from an enquiry by <strong>{{ prefill.name }}</strong
                >. Their details are filled in below.
            </p>

            <!-- Class type -->
            <div class="lf-kind" role="radiogroup" aria-label="Class type">
                <button
                    type="button"
                    role="radio"
                    :aria-checked="!isGroup"
                    :class="{ on: !isGroup }"
                    @click="isGroup = false"
                >
                    <PhUser weight="duotone" />
                    <span
                        ><strong>One Student</strong
                        ><small>1-to-1, trial or consultation</small></span
                    >
                </button>
                <button
                    type="button"
                    role="radio"
                    :aria-checked="isGroup"
                    :class="{ on: isGroup }"
                    @click="isGroup = true"
                >
                    <PhUsersThree weight="duotone" />
                    <span
                        ><strong>Group Class</strong
                        ><small>No need to list every student</small></span
                    >
                </button>
            </div>

            <div class="lf-cols">
                <!-- Student -->
                <section class="lf-section">
                    <header>
                        <component
                            :is="isGroup ? PhUsersThree : PhUser"
                            weight="duotone"
                        />
                        <div>
                            <h3>{{ isGroup ? 'Group class' : 'Student' }}</h3>
                            <p>
                                {{
                                    isGroup
                                        ? 'Give the class a name and say how many are coming.'
                                        : 'Who is this lesson with?'
                                }}
                            </p>
                        </div>
                    </header>
                    <div class="lf-field">
                        <label for="lf-name">
                            {{ isGroup ? 'Class name' : 'Full name' }}
                            <em>{{ isGroup ? 'Optional' : 'Required' }}</em>
                        </label>
                        <input
                            id="lf-name"
                            v-model="form.student_name"
                            class="a-input"
                            :placeholder="
                                isGroup
                                    ? 'Group class (e.g. Tuesday beginners)'
                                    : 'e.g. Anna Kowalska'
                            "
                            :required="!isGroup"
                            maxlength="100"
                            autocomplete="off"
                        />
                        <span v-if="isGroup" class="lf-hint"
                            >Leave empty and it will be called “Group
                            class”.</span
                        >
                        <span v-if="form.errors.student_name" class="a-error">{{
                            form.errors.student_name
                        }}</span>
                    </div>
                    <div v-if="isGroup" class="lf-field">
                        <label for="lf-size"
                            >How many students? <em>Optional</em></label
                        >
                        <input
                            id="lf-size"
                            v-model="form.group_size"
                            type="number"
                            min="1"
                            max="500"
                            class="a-input"
                            placeholder="e.g. 8"
                        />
                    </div>
                    <div v-if="isGroup && packages?.length" class="lf-field">
                        <label for="lf-prog"
                            >Which program is it for? <em>Optional</em></label
                        >
                        <select
                            id="lf-prog"
                            v-model="form.package_id"
                            class="a-input"
                        >
                            <option value="">Not for one program</option>
                            <option
                                v-for="p in packages"
                                :key="p.id"
                                :value="p.id"
                            >
                                {{ p.name }}
                            </option>
                        </select>
                        <span class="lf-hint"
                            >Students enrolled in this program will see the
                            class in their own calendar.</span
                        >
                    </div>
                    <div v-if="!isGroup" class="lf-field">
                        <label for="lf-email"
                            ><PhEnvelopeSimple /> Email <em>Required</em></label
                        >
                        <input
                            id="lf-email"
                            v-model="form.student_email"
                            type="email"
                            class="a-input"
                            placeholder="anna@example.com"
                            :required="!isGroup"
                            maxlength="150"
                            autocomplete="off"
                        />
                        <span
                            v-if="form.errors.student_email"
                            class="a-error"
                            >{{ form.errors.student_email }}</span
                        >
                    </div>
                    <div class="lf-field">
                        <label for="lf-phone"
                            ><PhPhone /> Phone / WhatsApp
                            <em>Optional</em></label
                        >
                        <input
                            id="lf-phone"
                            v-model="form.student_phone"
                            class="a-input"
                            placeholder="+44 …"
                            maxlength="40"
                            autocomplete="off"
                        />
                    </div>
                    <div v-if="isGroup" class="lf-field">
                        <label for="lf-level">Group level</label>
                        <select
                            id="lf-level"
                            v-model="form.english_level"
                            class="a-input"
                        >
                            <option v-for="l in LEVELS" :key="l" :value="l">
                                {{ l }}
                            </option>
                        </select>
                    </div>
                    <div v-if="!isGroup" class="lf-field">
                        <label for="lf-level">English level</label>
                        <select
                            id="lf-level"
                            v-model="form.english_level"
                            class="a-input"
                        >
                            <option v-for="l in LEVELS" :key="l" :value="l">
                                {{ l }}
                            </option>
                        </select>
                    </div>
                </section>

                <!-- Lesson -->
                <section class="lf-section">
                    <header>
                        <PhVideoCamera weight="duotone" />
                        <div>
                            <h3>Lesson</h3>
                            <p>What and where.</p>
                        </div>
                    </header>
                    <div v-if="!isGroup" class="lf-field">
                        <label for="lf-type">Type of lesson</label>
                        <select
                            id="lf-type"
                            v-model="form.lesson_type"
                            class="a-input"
                        >
                            <option
                                v-for="(label, key) in LESSON_TYPES"
                                :key="key"
                                :value="key"
                            >
                                {{ label }}
                            </option>
                        </select>
                    </div>
                    <div class="lf-field">
                        <label>How will you meet?</label>
                        <div class="lf-seg" role="radiogroup">
                            <button
                                v-for="(label, key) in PLATFORMS"
                                :key="key"
                                type="button"
                                role="radio"
                                :aria-checked="form.platform === key"
                                :class="{ on: form.platform === key }"
                                @click="form.platform = String(key)"
                            >
                                {{ label }}
                            </button>
                        </div>
                    </div>
                    <div v-if="needsLink" class="lf-field">
                        <label for="lf-link"
                            >Meeting link <em>Optional</em></label
                        >
                        <input
                            id="lf-link"
                            v-model="form.meeting_link"
                            class="a-input"
                            placeholder="https://zoom.us/j/…"
                            maxlength="255"
                        />
                        <span class="lf-hint"
                            >You can add it later. The student gets an email
                            with the link.</span
                        >
                    </div>
                    <div class="lf-field">
                        <label for="lf-notes"
                            ><PhChatCircleText /> Notes <em>Optional</em></label
                        >
                        <textarea
                            id="lf-notes"
                            v-model="form.notes"
                            class="a-input"
                            rows="4"
                            maxlength="1000"
                            placeholder="Goals, topics, homework… anything to remember"
                        ></textarea>
                    </div>
                </section>
            </div>
        </form>

        <template #foot>
            <button
                v-if="!editing"
                type="button"
                class="a-btn ghost lf-block"
                @click="emit('block', form.booking_date, form.time_slot)"
            >
                <PhProhibit /> Block This Time Instead
            </button>
            <button type="button" class="a-btn" @click="emit('close')">
                Cancel
            </button>
            <button
                type="submit"
                form="lesson-form"
                class="a-btn primary"
                :disabled="form.processing"
            >
                {{
                    form.processing
                        ? 'Saving…'
                        : editing
                          ? 'Save Changes'
                          : 'Save Lesson'
                }}
            </button>
        </template>
    </AdmModal>
</template>

<style scoped>
.lf {
    display: flex;
    flex-direction: column;
    gap: 16px;
}
.lf-when {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
    padding: 14px 16px;
    border-radius: 16px;
    border: 1px solid var(--a-line);
    background: linear-gradient(
        135deg,
        var(--a-pink-soft),
        var(--a-yellow-soft)
    );
}
.lf-when-icon {
    display: grid;
    place-items: center;
    width: 46px;
    height: 46px;
    border-radius: 14px;
    color: var(--a-pink);
    background: var(--a-surface);
    box-shadow: var(--a-shadow);
}
.lf-when-icon svg {
    width: 26px;
    height: 26px;
}
.lf-when-text {
    flex: 1;
    min-width: 200px;
    display: flex;
    flex-direction: column;
    gap: 2px;
}
.lf-when-text strong {
    font-size: 16px;
    color: var(--a-ink);
}
.lf-when-text span {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 13px;
    font-weight: 700;
    color: var(--a-pink-ink);
}
.lf-when-edit {
    display: flex;
    gap: 8px;
}
.lf-when-edit .a-input {
    width: auto;
    min-height: 38px;
    background: var(--a-surface);
}

.lf-cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    align-items: start;
}
.lf-section {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 18px;
    border: 1px solid var(--a-line);
    border-radius: 16px;
    background: var(--a-surface);
}
.lf-section header {
    display: flex;
    align-items: center;
    gap: 12px;
}
.lf-section header > svg {
    flex: none;
    width: 36px;
    height: 36px;
    padding: 8px;
    border-radius: 11px;
    color: var(--a-pink);
    background: var(--a-pink-soft);
}
.lf-section h3 {
    margin: 0;
    font-size: 15px;
    font-weight: 800;
    color: var(--a-ink);
}
.lf-section p {
    margin: 1px 0 0;
    font-size: 12.5px;
    color: var(--a-muted);
}
.lf-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}
.lf-field > label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--a-ink-2);
}
.lf-field > label svg {
    color: var(--a-muted);
}
.lf-field > label em {
    margin-left: auto;
    font-size: 10.5px;
    font-style: normal;
    font-weight: 700;
    color: var(--a-muted);
}
.lf-hint {
    font-size: 11.5px;
    color: var(--a-muted);
}
.lf-seg {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
    padding: 4px;
    border-radius: 12px;
    background: var(--a-surface-2);
    border: 1px solid var(--a-line);
}
.lf-seg button {
    padding: 9px 4px;
    border: 0;
    border-radius: 9px;
    background: transparent;
    font: inherit;
    font-size: 12.5px;
    font-weight: 800;
    color: var(--a-muted);
    cursor: pointer;
}
.lf-seg button.on {
    background: var(--a-surface);
    color: var(--a-pink-ink);
    box-shadow: var(--a-shadow);
}
.lf-block {
    margin-right: auto;
}

@media (max-width: 720px) {
    .lf-cols {
        grid-template-columns: 1fr;
    }
    .lf-when-edit {
        width: 100%;
    }
    .lf-when-edit .a-input {
        flex: 1;
    }
}

.lf-from {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 12px;
    padding: 10px 14px;
    border-radius: 12px;
    background: var(--a-yellow-soft);
    border: 1px solid var(--a-line);
    font-size: 13px;
}
.lf-kind {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-bottom: 14px;
}
.lf-kind button {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    text-align: left;
    border: 1.5px solid var(--a-line);
    border-radius: 14px;
    background: var(--a-surface-2);
    color: var(--a-ink);
    cursor: pointer;
    transition:
        border-color 0.2s,
        background-color 0.2s;
}
.lf-kind button svg {
    width: 28px;
    height: 28px;
    flex: none;
    color: var(--a-pink);
}
.lf-kind button span {
    display: flex;
    flex-direction: column;
}
.lf-kind button small {
    color: var(--a-ink-3, var(--a-ink));
    opacity: 0.7;
}
.lf-kind button.on {
    border-color: var(--a-pink);
    background: var(--a-pink-soft);
    box-shadow: 0 0 0 3px var(--a-pink-soft);
}

.lf-len {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin: 8px 0 2px;
}
.lf-len > span {
    margin-right: 4px;
    font-size: 12.5px;
    font-weight: 800;
    color: var(--a-ink-2);
}
.lf-len button {
    padding: 6px 12px;
    border: 1px solid var(--a-line-strong);
    border-radius: 999px;
    background: var(--a-surface-2);
    font: inherit;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--a-ink-2);
    cursor: pointer;
}
.lf-len button.on {
    border-color: var(--a-pink);
    background: var(--a-pink-soft);
    color: var(--a-pink-ink);
}
.lf-len em {
    margin-left: auto;
    font-style: normal;
    font-size: 12px;
    color: var(--a-muted);
}

.lf-repeat {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
    margin: 8px 0 2px;
}
.lf-repeat label {
    font-size: 12.5px;
    font-weight: 800;
    color: var(--a-ink-2);
}
.lf-repeat select {
    width: auto;
    min-width: 230px;
}
.lf-repeat-hint {
    font-size: 12px;
    color: var(--a-muted);
}
</style>
