<script setup lang="ts">
/** Everything about one booked lesson, with quick edits. Opens when a booked box is clicked. */
import { Link, router } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';
import {
    PhUsersThree,
    PhCalendarBlank,
    PhCheck,
    PhClock,
    PhCopySimple,
    PhEnvelopeSimple,
    PhGlobe,
    PhPencilSimple,
    PhPhone,
    PhUserCircle,
    PhVideoCamera,
    PhWhatsappLogo,
    PhXCircle,
} from '@phosphor-icons/vue';
import AdmModal from '@/components/admin/AdmModal.vue';
import {
    fmtDate,
    fmtDateTime,
    lessonLabel,
    platformLabel,
    studentUrl,
} from '@/lib/admin';

const props = defineProps<{ booking: Record<string, any> | null }>();
const emit = defineEmits<{ close: []; edit: [booking: Record<string, any>] }>();

const STATUSES = [
    { value: 'pending', label: 'Waiting' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'completed', label: 'Done' },
    { value: 'cancelled', label: 'Cancelled' },
];

const notes = ref('');
const link = ref('');
const name = ref('');
const state = ref<'idle' | 'saving' | 'saved'>('idle');
const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

watch(
    () => props.booking?.id,
    () => {
        notes.value = props.booking?.notes ?? '';
        link.value = props.booking?.meeting_link ?? '';
        name.value = props.booking?.student_name ?? '';
        state.value = 'idle';
    },
    { immediate: true },
);

const initials = computed(() =>
    String(props.booking?.student_name || '?')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w: string) => w[0])
        .join('')
        .toUpperCase(),
);

const save = (data: Record<string, string>) => {
    if (!props.booking) return;
    state.value = 'saving';
    router.put(`/admin/bookings/${props.booking.id}`, data, {
        preserveScroll: true,
        preserveState: true,
        only: ['bookings'],
        onSuccess: () => {
            state.value = 'saved';
            clearTimeout(timer);
            timer = setTimeout(() => (state.value = 'idle'), 1600);
        },
        onError: () => (state.value = 'idle'),
    });
};

const saveNotes = () => {
    if (notes.value !== (props.booking?.notes ?? ''))
        save({ notes: notes.value });
};
const saveLink = () => {
    if (link.value !== (props.booking?.meeting_link ?? ''))
        save({ meeting_link: link.value });
};
const saveName = () => {
    const v = name.value.trim();
    if (!v) name.value = props.booking?.student_name ?? '';
    else if (v !== props.booking?.student_name) save({ student_name: v });
};
const setStatus = (s: string) => {
    if (props.booking?.status === s) return;
    if (
        s === 'cancelled' &&
        !window.confirm('Cancel this lesson? The time becomes free again.')
    )
        return;
    save({ status: s });
};

const copy = async () => {
    if (!link.value) return;
    await navigator.clipboard?.writeText(link.value);
    copied.value = true;
    setTimeout(() => (copied.value = false), 1500);
};
const waLink = computed(
    () =>
        `https://wa.me/${String(props.booking?.student_phone || '').replace(/\D/g, '')}`,
);
const joinHref = computed(() =>
    /^https?:\/\//i.test(link.value)
        ? link.value
        : link.value
          ? `https://${link.value}`
          : '',
);
</script>

<template>
    <AdmModal
        :open="!!booking"
        title="Lesson details"
        wide
        xl
        @close="emit('close')"
    >
        <template v-if="booking">
            <div class="lv">
                <!-- Hero -->
                <header class="lv-hero">
                    <span class="lv-avatar">{{ initials }}</span>
                    <div class="lv-who">
                        <input
                            v-model="name"
                            class="lv-name"
                            aria-label="Student name"
                            @blur="saveName"
                            @keydown.enter.prevent="
                                ($event.target as HTMLInputElement).blur()
                            "
                        />
                        <div class="lv-chips">
                            <span class="a-pill yellow">{{
                                lessonLabel(booking.lesson_type)
                            }}</span>
                            <span class="a-pill">{{
                                platformLabel(booking.platform)
                            }}</span>
                            <span v-if="booking.english_level" class="a-pill">{{
                                booking.english_level
                            }}</span>
                        </div>
                    </div>
                    <button
                        type="button"
                        class="a-btn sm lv-edit"
                        @click="emit('edit', booking)"
                    >
                        <PhPencilSimple weight="bold" /> Edit Lesson
                    </button>
                    <span class="lv-state" :class="state" aria-live="polite">
                        <template v-if="state === 'saving'">Saving…</template>
                        <template v-else-if="state === 'saved'"
                            ><PhCheck weight="bold" /> Saved</template
                        >
                    </span>
                </header>

                <!-- When + status -->
                <section class="lv-when">
                    <div class="lv-when-item">
                        <PhCalendarBlank weight="duotone" />
                        <div>
                            <small>Date</small>
                            <strong>{{
                                fmtDate(booking.booking_date, {
                                    weekday: 'long',
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                })
                            }}</strong>
                        </div>
                    </div>
                    <div class="lv-when-item">
                        <PhClock weight="duotone" />
                        <div>
                            <small>Time</small>
                            <strong>{{ booking.time_slot }}</strong>
                        </div>
                    </div>
                    <div class="lv-when-item">
                        <PhGlobe weight="duotone" />
                        <div>
                            <small>Student's time zone</small>
                            <strong>{{ booking.timezone || '—' }}</strong>
                        </div>
                    </div>
                </section>

                <div class="lv-cols">
                    <div class="lv-col">
                        <section class="lv-box">
                            <h3>Status</h3>
                            <div
                                class="lv-seg"
                                role="group"
                                aria-label="Lesson status"
                            >
                                <button
                                    v-for="s in STATUSES"
                                    :key="s.value"
                                    type="button"
                                    :class="[
                                        'st-' + s.value,
                                        { on: booking.status === s.value },
                                    ]"
                                    :aria-pressed="booking.status === s.value"
                                    @click="setStatus(s.value)"
                                >
                                    {{ s.label }}
                                </button>
                            </div>
                        </section>

                        <section class="lv-box">
                            <h3>Contact</h3>
                            <ul class="lv-contact">
                                <li v-if="booking.student_email">
                                    <PhEnvelopeSimple />
                                    <a
                                        :href="`mailto:${booking.student_email}`"
                                        >{{ booking.student_email }}</a
                                    >
                                </li>
                                <li
                                    v-if="booking.lesson_type === 'group'"
                                    class="lv-none"
                                >
                                    <PhUsersThree />
                                    {{
                                        booking.group_size
                                            ? booking.group_size + ' students'
                                            : 'Group class'
                                    }}
                                </li>
                                <li v-if="booking.student_phone">
                                    <PhPhone />
                                    <a :href="`tel:${booking.student_phone}`">{{
                                        booking.student_phone
                                    }}</a>
                                    <a
                                        :href="waLink"
                                        target="_blank"
                                        rel="noopener"
                                        class="lv-wa"
                                        aria-label="Message on WhatsApp"
                                    >
                                        <PhWhatsappLogo weight="fill" />
                                    </a>
                                </li>
                                <li v-else class="lv-none">
                                    <PhPhone /> No phone number saved
                                </li>
                            </ul>
                            <Link
                                v-if="booking.student_email"
                                :href="studentUrl(booking.student_email)"
                                class="lv-profile"
                            >
                                <PhUserCircle /> Open full student profile →
                            </Link>
                        </section>
                    </div>

                    <div class="lv-col">
                        <section class="lv-box">
                            <h3><PhVideoCamera /> Meeting link</h3>
                            <div class="lv-link">
                                <input
                                    v-model="link"
                                    class="a-input"
                                    placeholder="https://zoom.us/j/…"
                                    aria-label="Meeting link"
                                    @blur="saveLink"
                                    @keydown.enter.prevent="
                                        (
                                            $event.target as HTMLInputElement
                                        ).blur()
                                    "
                                />
                                <button
                                    type="button"
                                    class="a-btn icon"
                                    :disabled="!link"
                                    aria-label="Copy link"
                                    @click="copy"
                                >
                                    <PhCheck
                                        v-if="copied"
                                        weight="bold"
                                    /><PhCopySimple v-else />
                                </button>
                            </div>
                            <p class="lv-link-hint">
                                Paste your Zoom or Google Meet link.
                                {{
                                    booking.student_email
                                        ? 'The student gets it by email and in their dashboard.'
                                        : 'Students see it in their calendar.'
                                }}
                            </p>
                            <a
                                v-if="joinHref"
                                :href="joinHref"
                                target="_blank"
                                rel="noopener"
                                class="a-btn primary lv-join"
                            >
                                <PhVideoCamera /> Join the Lesson
                            </a>
                        </section>

                        <section class="lv-box">
                            <h3>Notes</h3>
                            <textarea
                                v-model="notes"
                                class="a-input"
                                rows="5"
                                maxlength="1000"
                                placeholder="Goals, topics, homework… anything to remember"
                                aria-label="Lesson notes"
                                @blur="saveNotes"
                            ></textarea>
                            <span class="lv-hint"
                                >Saved automatically when you click away.</span
                            >
                        </section>
                    </div>
                </div>

                <p class="lv-foot">
                    Booked {{ fmtDateTime(booking.created_at) }}
                </p>
            </div>
        </template>

        <template #foot>
            <button
                v-if="booking && booking.status !== 'cancelled'"
                type="button"
                class="a-btn ghost danger lv-cancel"
                @click="setStatus('cancelled')"
            >
                <PhXCircle /> Cancel This Lesson
            </button>
            <button type="button" class="a-btn primary" @click="emit('close')">
                Close
            </button>
        </template>
    </AdmModal>
</template>

<style scoped>
.lv {
    display: flex;
    flex-direction: column;
    gap: 16px;
}
.lv-hero {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 18px 20px;
    border-radius: 18px;
    border: 1px solid var(--a-line);
    background:
        radial-gradient(
            380px 140px at 0% 0%,
            var(--a-pink-soft),
            transparent 70%
        ),
        radial-gradient(
            320px 140px at 100% 100%,
            var(--a-yellow-soft),
            transparent 70%
        ),
        var(--a-surface);
}
.lv-avatar {
    flex: none;
    display: grid;
    place-items: center;
    width: 62px;
    height: 62px;
    border-radius: 50%;
    font-size: 21px;
    font-weight: 800;
    color: #fff;
    background: linear-gradient(135deg, var(--a-pink), #ff7bb8);
    box-shadow:
        0 0 0 3px var(--a-surface),
        0 0 0 5px var(--a-yellow);
}
.lv-who {
    flex: 1;
    min-width: 0;
}
.lv-name {
    width: 100%;
    padding: 2px 6px;
    margin-left: -6px;
    border: 1px solid transparent;
    border-radius: 8px;
    background: transparent;
    font: inherit;
    font-size: 22px;
    font-weight: 800;
    color: var(--a-ink);
}
.lv-name:hover {
    border-color: var(--a-line);
}
.lv-name:focus {
    outline: none;
    border-color: var(--a-pink);
    background: var(--a-surface);
}
.lv-chips {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-top: 6px;
}
.lv-state {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    font-weight: 700;
    color: var(--a-muted);
}
.lv-state.saved {
    color: var(--a-good);
}

.lv-when {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
}
.lv-when-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 16px;
    border-radius: 14px;
    border: 1px solid var(--a-line);
    background: var(--a-surface-2);
}
.lv-when-item > svg {
    flex: none;
    width: 34px;
    height: 34px;
    padding: 7px;
    border-radius: 10px;
    color: var(--a-pink);
    background: var(--a-pink-soft);
}
.lv-when-item small {
    display: block;
    font-size: 11.5px;
    color: var(--a-muted);
}
.lv-when-item strong {
    font-size: 14px;
    color: var(--a-ink);
}

.lv-cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    align-items: start;
}
.lv-col {
    display: flex;
    flex-direction: column;
    gap: 16px;
}
.lv-box {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 16px 18px;
    border-radius: 16px;
    border: 1px solid var(--a-line);
    background: var(--a-surface);
}
.lv-box h3 {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    font-size: 11.5px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--a-muted);
}
.lv-seg {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 4px;
    padding: 4px;
    border-radius: 12px;
    background: var(--a-surface-2);
    border: 1px solid var(--a-line);
}
.lv-seg button {
    padding: 9px 2px;
    border: 0;
    border-radius: 9px;
    background: transparent;
    font: inherit;
    font-size: 12.5px;
    font-weight: 800;
    color: var(--a-muted);
    cursor: pointer;
}
.lv-seg button:hover {
    color: var(--a-ink);
}
.lv-seg button.on {
    color: #fff;
    background: var(--a-pink);
}
.lv-seg button.on.st-pending {
    color: #17151b;
    background: var(--a-yellow);
}
.lv-seg button.on.st-completed {
    color: var(--a-good);
    background: var(--a-good-soft);
}
.lv-seg button.on.st-cancelled {
    color: var(--a-bad);
    background: var(--a-bad-soft);
}
.lv-contact {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0;
    padding: 0;
}
.lv-contact li {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
    font-weight: 600;
}
.lv-contact li > svg {
    flex: none;
    color: var(--a-muted);
}
.lv-contact a {
    color: var(--a-ink);
    text-decoration: none;
    word-break: break-all;
}
.lv-contact a:hover {
    color: var(--a-pink);
}
.lv-none {
    color: var(--a-muted);
    font-weight: 500;
}
.lv-wa {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    color: #fff !important;
    background: #25d366;
}
.lv-profile {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    font-weight: 800;
    color: var(--a-pink);
    text-decoration: none;
}
.lv-profile:hover {
    text-decoration: underline;
}
.lv-link {
    display: flex;
    gap: 8px;
}
.lv-join {
    align-self: flex-start;
}
.lv-hint {
    font-size: 11.5px;
    color: var(--a-muted);
}
.lv-foot {
    margin: 0;
    font-size: 12px;
    color: var(--a-muted);
}
.lv-cancel {
    margin-right: auto;
}

@media (max-width: 720px) {
    .lv-when,
    .lv-cols {
        grid-template-columns: 1fr;
    }
    .lv-hero {
        padding: 14px;
    }
}
.lv-link-hint {
    margin: 6px 0 0;
    font-size: 13px;
    color: #6b6472;
}
</style>
