<script setup lang="ts">
import { Head, Link, router, useForm } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import {
    PhEnvelope,
    PhPaperPlaneTilt,
    PhPhone,
    PhTrash,
    PhWhatsappLogo,
    PhX,
} from '@phosphor-icons/vue';
import BookingDrawer from '@/components/admin/BookingDrawer.vue';
import {
    fmtDate,
    fmtDateTime,
    initials,
    itemsOf,
    lessonLabel,
    money,
    stageOf,
    STAGES,
    statusOf,
} from '@/lib/admin';

const props = defineProps<{
    student: Record<string, any>;
    notes: Array<Record<string, any>>;
    messages: Array<Record<string, any>>;
    stages: string[];
    enrollments: Array<Record<string, any>>;
    packages: Array<{ id: number; name: string }>;
}>();

const enc = encodeURIComponent(props.student.email);

/* ---------- Programs ---------- */
const PROGRAM_STATUS: Record<string, string> = {
    active: 'Active',
    paused: 'On hold',
    completed: 'Finished',
    cancelled: 'Stopped',
};
const enrol = useForm({
    student_email: props.student.email,
    package_id: '' as number | string,
    lessons_total: '' as number | string,
});
const addProgram = () =>
    enrol.post('/admin/enrollments', {
        preserveScroll: true,
        onSuccess: () => enrol.reset('package_id', 'lessons_total'),
    });
const saveProgram = (e: Record<string, any>, patch: Record<string, any>) =>
    router.put(
        `/admin/enrollments/${e.id}`,
        {
            status: e.status,
            lessons_total: e.lessons_total,
            lessons_done: e.lessons_done,
            started_on: e.started_on,
            ends_on: e.ends_on,
            coach_note: e.coach_note,
            ...patch,
        },
        { preserveScroll: true },
    );
const removeProgram = (e: Record<string, any>) => {
    if (confirm('Remove this student from the program?'))
        router.delete(`/admin/enrollments/${e.id}`, { preserveScroll: true });
};
const LEVELS = [
    'Beginner (A1-A2)',
    'Intermediate (B1-B2)',
    'Advanced (C1-C2)',
    'A1–A2',
    'A2–B1',
    'B1–B2',
    'B2–C1',
];

const profile = useForm({
    level: props.student.level ?? '',
    stage: props.student.stage_is_auto ? '' : props.student.stage,
    goal: props.student.goal ?? '',
    tags: [...(props.student.tags ?? [])] as string[],
});
const tagInput = ref('');
const addTag = () => {
    const t = tagInput.value.trim();
    if (t && !profile.tags.includes(t)) profile.tags.push(t);
    tagInput.value = '';
};
const saveProfile = () =>
    profile
        .transform((d) => ({
            ...d,
            stage: d.stage || null,
            level: d.level || null,
        }))
        .put(`/coach/students/${enc}`, { preserveScroll: true });

const note = useForm({ body: '' });
const addNote = () =>
    note.post(`/coach/students/${enc}/notes`, {
        preserveScroll: true,
        onSuccess: () => note.reset(),
    });
const deleteNote = (n: Record<string, any>) => {
    if (window.confirm('Delete this note?'))
        router.delete(`/coach/notes/${n.id}`, { preserveScroll: true });
};

const progress = computed(() => {
    const done = props.student.lessons_completed || 0;
    const total = Math.max(props.student.lessons_total || 0, 1);
    return Math.round((done / total) * 100);
});

const selected = ref<Record<string, any> | null>(null);
const wa = computed(() => String(props.student.phone || '').replace(/\D/g, ''));
</script>

<template>
    <Head :title="student.name" />

    <div class="a-head">
        <div class="a-who" style="gap: 16px">
            <span class="a-avatar lg"
                ><img
                    v-if="student.avatar"
                    :src="student.avatar"
                    alt=""
                /><template v-else>{{ initials(student.name) }}</template></span
            >
            <div>
                <Link href="/coach/students" class="a-link-btn"
                    >← All Students</Link
                >
                <h1 class="a-title" style="margin-top: 2px">
                    {{ student.name }}
                </h1>
                <div style="display: flex; gap: 6px; flex-wrap: wrap">
                    <span class="a-pill" :class="stageOf(student.stage).tone"
                        >{{ stageOf(student.stage).label
                        }}{{ student.stage_is_auto ? ' (auto)' : '' }}</span
                    >
                    <span v-if="student.level" class="a-pill">{{
                        student.level
                    }}</span>
                    <span class="a-pill">{{
                        student.has_account ? 'Has an account' : 'No account'
                    }}</span>
                    <span
                        v-for="t in student.tags"
                        :key="t"
                        class="a-pill yellow"
                        >#{{ t }}</span
                    >
                </div>
            </div>
        </div>
        <div class="a-head-actions">
            <a :href="`mailto:${student.email}`" class="a-btn"
                ><PhEnvelope /> Email</a
            >
            <a
                v-if="wa"
                :href="`https://wa.me/${wa}`"
                target="_blank"
                rel="noopener"
                class="a-btn"
                ><PhWhatsappLogo /> WhatsApp</a
            >
            <Link
                v-if="student.has_account && !student.email_confirmed"
                :href="`/coach/students/${enc}/confirm-email`"
                method="post"
                as="button"
                class="a-btn"
                title="Only if you know this address belongs to the student"
                preserve-scroll
                >Confirm Email</Link
            >
            <Link
                v-if="student.user_id"
                :href="`/coach/chat?student=${student.user_id}`"
                class="a-btn"
                >Open Chat</Link
            >
            <Link :href="`/coach/messages?to=${enc}`" class="a-btn yellow"
                ><PhPaperPlaneTilt /> Send Message</Link
            >
        </div>
    </div>

    <div class="a-kpis">
        <div class="a-kpi">
            <div class="a-kpi-top">
                <span class="a-kpi-label">Lessons completed</span>
            </div>
            <div class="a-kpi-value">{{ student.lessons_completed }}</div>
            <div class="a-kpi-foot">of {{ student.lessons_total }} booked</div>
            <div class="a-bar-track" style="margin-top: 10px">
                <div
                    class="a-bar-fill"
                    :style="{ width: `${progress}%` }"
                ></div>
            </div>
        </div>
        <div class="a-kpi tone-yellow">
            <div class="a-kpi-top">
                <span class="a-kpi-label">Next lesson</span>
            </div>
            <div class="a-kpi-value" style="font-size: 22px">
                {{
                    student.next_lesson
                        ? fmtDate(student.next_lesson.date, {
                              weekday: 'short',
                              day: 'numeric',
                              month: 'short',
                          })
                        : '—'
                }}
            </div>
            <div class="a-kpi-foot">
                {{
                    student.next_lesson
                        ? `${student.next_lesson.time_slot} · ${lessonLabel(student.next_lesson.lesson_type)}`
                        : 'Nothing booked'
                }}
            </div>
        </div>
        <div class="a-kpi">
            <div class="a-kpi-top">
                <span class="a-kpi-label">Total spent</span>
            </div>
            <div class="a-kpi-value">{{ money(student.total_spent) }}</div>
            <div class="a-kpi-foot">{{ student.orders_count }} paid orders</div>
        </div>
        <div class="a-kpi tone-yellow">
            <div class="a-kpi-top">
                <span class="a-kpi-label">Contact</span>
            </div>
            <div
                class="a-kpi-value"
                style="
                    font-size: 15px;
                    letter-spacing: 0;
                    word-break: break-all;
                "
            >
                {{ student.email }}
            </div>
            <div class="a-kpi-foot">
                <PhPhone /> {{ student.phone || 'No phone'
                }}<template v-if="student.member_since">
                    · since
                    {{
                        fmtDate(student.member_since, {
                            month: 'short',
                            year: 'numeric',
                        })
                    }}</template
                >
            </div>
        </div>
    </div>

    <div class="a-grid a-grid-main">
        <div class="a-stack">
            <section class="a-card">
                <div class="a-card-head">
                    <h2 class="a-card-title">Programs</h2>
                </div>
                <p class="a-dim" style="margin: 4px 0 12px">
                    The programs this student is taking part in. A paid package
                    adds itself here; you can also add one by hand.
                </p>
                <div v-for="e in enrollments" :key="e.id" class="sp-row">
                    <div class="sp-main">
                        <strong>{{ e.package?.name ?? 'Program' }}</strong>
                        <small class="a-dim"
                            >Joined
                            {{ fmtDate(e.started_on ?? e.created_at) }} ·
                            {{
                                e.source === 'coach'
                                    ? 'added by you'
                                    : e.source === 'bank'
                                      ? 'paid by bank transfer'
                                      : 'paid online'
                            }}</small
                        >
                    </div>
                    <div class="sp-ctl">
                        <select
                            class="a-input"
                            :value="e.status"
                            aria-label="Program status"
                            @change="
                                saveProgram(e, {
                                    status: ($event.target as HTMLSelectElement)
                                        .value,
                                })
                            "
                        >
                            <option
                                v-for="(label, key) in PROGRAM_STATUS"
                                :key="key"
                                :value="key"
                            >
                                {{ label }}
                            </option>
                        </select>
                        <label class="sp-num"
                            >Lessons done
                            <input
                                type="number"
                                min="0"
                                max="500"
                                class="a-input"
                                :value="e.lessons_done"
                                @change="
                                    saveProgram(e, {
                                        lessons_done:
                                            ($event.target as HTMLInputElement)
                                                .value || 0,
                                    })
                                "
                            />
                        </label>
                        <label class="sp-num"
                            >Out of
                            <input
                                type="number"
                                min="1"
                                max="500"
                                class="a-input"
                                :value="e.lessons_total"
                                placeholder="—"
                                @change="
                                    saveProgram(e, {
                                        lessons_total:
                                            ($event.target as HTMLInputElement)
                                                .value || null,
                                    })
                                "
                            />
                        </label>
                        <button
                            type="button"
                            class="a-btn ghost sm icon danger"
                            aria-label="Remove from program"
                            @click="removeProgram(e)"
                        >
                            <PhTrash />
                        </button>
                    </div>
                    <input
                        class="a-input sp-note"
                        :value="e.coach_note ?? ''"
                        maxlength="1000"
                        placeholder="A short note the student can read (optional)"
                        @change="
                            saveProgram(e, {
                                coach_note:
                                    ($event.target as HTMLInputElement).value ||
                                    null,
                            })
                        "
                    />
                </div>
                <p v-if="!enrollments.length" class="a-dim">
                    Not in any program yet.
                </p>
                <form class="sp-add" @submit.prevent="addProgram">
                    <select
                        v-model="enrol.package_id"
                        class="a-input"
                        required
                        aria-label="Program"
                    >
                        <option value="" disabled>Choose a program…</option>
                        <option v-for="p in packages" :key="p.id" :value="p.id">
                            {{ p.name }}
                        </option>
                    </select>
                    <input
                        v-model="enrol.lessons_total"
                        type="number"
                        min="1"
                        max="500"
                        class="a-input"
                        placeholder="Lessons (optional)"
                    />
                    <button
                        type="submit"
                        class="a-btn primary"
                        :disabled="enrol.processing"
                    >
                        Add To Program
                    </button>
                </form>
                <span v-if="enrol.errors.package_id" class="a-error">{{
                    enrol.errors.package_id
                }}</span>
            </section>

            <section class="a-card flush">
                <div class="a-card-head">
                    <h2 class="a-card-title">Lesson history</h2>
                </div>
                <div class="a-table-wrap" style="margin-top: 12px">
                    <table class="a-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Lesson</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="!student.bookings.length">
                                <td colspan="3">
                                    <div class="a-empty">No lessons yet.</div>
                                </td>
                            </tr>
                            <tr
                                v-for="b in student.bookings"
                                :key="b.id"
                                class="is-link"
                                tabindex="0"
                                @click="selected = b"
                                @keydown.enter="selected = b"
                            >
                                <td>
                                    <span class="a-strong">{{
                                        fmtDate(b.booking_date)
                                    }}</span>
                                    <div class="a-dim">{{ b.time_slot }}</div>
                                </td>
                                <td>
                                    {{ lessonLabel(b.lesson_type) }}
                                    <div
                                        v-if="b.notes"
                                        class="a-dim"
                                        style="
                                            max-width: 360px;
                                            overflow: hidden;
                                            text-overflow: ellipsis;
                                            white-space: nowrap;
                                        "
                                    >
                                        {{ b.notes }}
                                    </div>
                                </td>
                                <td>
                                    <span
                                        class="a-pill"
                                        :class="statusOf(b.status).tone"
                                        >{{ statusOf(b.status).label }}</span
                                    >
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>

            <section class="a-card flush">
                <div class="a-card-head">
                    <h2 class="a-card-title">Purchases</h2>
                </div>
                <div class="a-table-wrap" style="margin-top: 12px">
                    <table class="a-table">
                        <thead>
                            <tr>
                                <th>Order</th>
                                <th>Items</th>
                                <th>Status</th>
                                <th class="num">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="!student.orders.length">
                                <td colspan="4">
                                    <div class="a-empty">No purchases yet.</div>
                                </td>
                            </tr>
                            <tr v-for="o in student.orders" :key="o.id">
                                <td>
                                    <span class="a-mono a-strong">{{
                                        o.order_number
                                    }}</span>
                                    <div class="a-dim">
                                        {{ fmtDate(o.created_at) }}
                                    </div>
                                </td>
                                <td>
                                    <div v-for="(it, i) in itemsOf(o)" :key="i">
                                        {{ it.name }}
                                    </div>
                                </td>
                                <td>
                                    <span
                                        class="a-pill"
                                        :class="
                                            o.payment_status === 'completed'
                                                ? 'good'
                                                : statusOf(o.payment_status)
                                                      .tone
                                        "
                                        >{{
                                            o.payment_status === 'completed'
                                                ? 'Paid'
                                                : statusOf(o.payment_status)
                                                      .label
                                        }}</span
                                    >
                                </td>
                                <td class="num a-strong">
                                    {{ money(o.total) }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>

            <section class="a-card">
                <div class="a-card-head">
                    <h2 class="a-card-title">Messages sent</h2>
                </div>
                <div
                    v-if="!messages.length"
                    class="a-empty"
                    style="padding: 12px"
                >
                    No messages yet.
                </div>
                <div v-else class="a-list">
                    <div v-for="m in messages" :key="m.id" class="a-list-row">
                        <div class="grow">
                            <span class="a-strong">{{
                                m.message?.subject
                            }}</span>
                            <div class="a-dim">
                                {{ fmtDateTime(m.created_at) }}
                            </div>
                        </div>
                        <span class="a-pill" :class="m.read_at ? 'good' : ''">{{
                            m.read_at ? 'Read' : 'Not read yet'
                        }}</span>
                    </div>
                </div>
            </section>
        </div>

        <div class="a-stack">
            <section class="a-card">
                <div class="a-card-head">
                    <h2 class="a-card-title">Progress & profile</h2>
                </div>
                <form class="a-form" @submit.prevent="saveProfile">
                    <div class="a-row">
                        <div class="a-field">
                            <label class="a-label" for="sp-stage">Stage</label>
                            <select
                                id="sp-stage"
                                v-model="profile.stage"
                                class="a-input"
                            >
                                <option value="">Automatic</option>
                                <option v-for="s in stages" :key="s" :value="s">
                                    {{ STAGES[s]?.label ?? s }}
                                </option>
                            </select>
                        </div>
                        <div class="a-field">
                            <label class="a-label" for="sp-level"
                                >Current level</label
                            >
                            <input
                                id="sp-level"
                                v-model="profile.level"
                                class="a-input"
                                list="sp-levels"
                                placeholder="e.g. B1–B2"
                            />
                            <datalist id="sp-levels">
                                <option
                                    v-for="l in LEVELS"
                                    :key="l"
                                    :value="l"
                                />
                            </datalist>
                        </div>
                    </div>
                    <div class="a-field">
                        <label class="a-label" for="sp-goal"
                            >Learning goal</label
                        >
                        <textarea
                            id="sp-goal"
                            v-model="profile.goal"
                            class="a-input"
                            rows="3"
                            placeholder="e.g. Job interview in English by March"
                        ></textarea>
                    </div>
                    <div class="a-field">
                        <label class="a-label" for="sp-tag">Tags</label>
                        <div style="display: flex; gap: 6px; flex-wrap: wrap">
                            <span
                                v-for="(t, i) in profile.tags"
                                :key="t"
                                class="a-pill yellow"
                            >
                                #{{ t }}
                                <button
                                    type="button"
                                    class="a-link-btn"
                                    style="color: inherit"
                                    :aria-label="`Remove tag ${t}`"
                                    @click="profile.tags.splice(i, 1)"
                                >
                                    <PhX />
                                </button>
                            </span>
                        </div>
                        <input
                            id="sp-tag"
                            v-model="tagInput"
                            class="a-input"
                            placeholder="Type a tag and press Enter"
                            @keydown.enter.prevent="addTag"
                        />
                    </div>
                    <div>
                        <button
                            type="submit"
                            class="a-btn primary"
                            :disabled="profile.processing"
                        >
                            Save Profile
                        </button>
                    </div>
                </form>
            </section>

            <section class="a-card">
                <div class="a-card-head">
                    <div>
                        <h2 class="a-card-title">Coach notes</h2>
                        <p class="a-card-sub">
                            Private: the student never sees these.
                        </p>
                    </div>
                </div>
                <form
                    class="a-form"
                    style="margin-bottom: 12px"
                    @submit.prevent="addNote"
                >
                    <textarea
                        v-model="note.body"
                        class="a-input"
                        rows="3"
                        placeholder="What did you cover? What should you practise next time?"
                        aria-label="New note"
                    ></textarea>
                    <div>
                        <button
                            type="submit"
                            class="a-btn yellow sm"
                            :disabled="note.processing || !note.body.trim()"
                        >
                            Add Note
                        </button>
                    </div>
                </form>
                <div v-if="!notes.length" class="a-dim">No notes yet.</div>
                <div v-else class="a-list">
                    <div
                        v-for="n in notes"
                        :key="n.id"
                        class="a-list-row"
                        style="align-items: flex-start"
                    >
                        <div class="grow">
                            <p style="margin: 0; white-space: pre-line">
                                {{ n.body }}
                            </p>
                            <div class="a-dim">
                                {{ fmtDateTime(n.created_at)
                                }}<template v-if="n.author">
                                    · {{ n.author.name }}</template
                                >
                            </div>
                        </div>
                        <button
                            type="button"
                            class="a-btn ghost sm icon danger"
                            aria-label="Delete note"
                            @click="deleteNote(n)"
                        >
                            <PhTrash />
                        </button>
                    </div>
                </div>
            </section>
        </div>
    </div>

    <BookingDrawer :booking="selected" @close="selected = null" />
</template>

<style scoped>
.sp-row {
    display: grid;
    gap: 10px;
    padding: 14px 0;
    border-top: 1px solid var(--a-line, #ece7f0);
}
.sp-main {
    display: flex;
    flex-direction: column;
    gap: 2px;
}
.sp-ctl {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: flex-end;
}
.sp-ctl select {
    width: auto;
    min-width: 130px;
}
.sp-num {
    display: flex;
    flex-direction: column;
    gap: 3px;
    font-size: 12px;
    color: #6b6573;
    font-weight: 600;
}
.sp-num input {
    width: 92px;
}
.sp-note {
    font-size: 13px;
}
.sp-add {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    padding-top: 14px;
    border-top: 1px solid var(--a-line, #ece7f0);
    margin-top: 6px;
}
.sp-add select {
    flex: 1 1 220px;
}
.sp-add input {
    flex: 0 1 170px;
}
</style>
