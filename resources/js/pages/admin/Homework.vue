<script setup lang="ts">
import { Head, router, useForm } from '@inertiajs/vue3';
import {
    PhDownloadSimple,
    PhNotebook,
    PhPencilSimple,
    PhPlus,
    PhTrash,
} from '@phosphor-icons/vue';
import { computed, ref } from 'vue';
import AdmModal from '@/components/admin/AdmModal.vue';
import { fmtDate, fmtDateTime } from '@/lib/admin';

type Row = Record<string, any>;
const props = defineProps<{
    homework: Row[];
    students: Array<{ id: number; name: string; email: string }>;
    packages: Array<{ id: number; name: string; count: number }>;
}>();

const STATUS: Record<string, { label: string; tone: string }> = {
    todo: { label: 'Not handed in', tone: '' },
    submitted: { label: 'Waiting for you', tone: 'yellow' },
    redo: { label: 'Trying again', tone: 'pink' },
    done: { label: 'Finished', tone: 'good' },
};
const waiting = computed(() =>
    props.homework
        .flatMap((h) =>
            h.students
                .filter((s: Row) => s.status === 'submitted')
                .map((s: Row) => ({ ...s, title: h.title })),
        )
        .sort((a, b) =>
            String(a.submitted_at).localeCompare(String(b.submitted_at)),
        ),
);
const count = (h: Row, st: string) =>
    h.students.filter((s: Row) => s.status === st).length;

/* ---------- Give or edit homework ---------- */
const formOpen = ref(false);
const editing = ref<Row | null>(null);
const who = ref<'students' | 'program'>('students');
const form = useForm({
    title: '',
    instructions: '',
    link: '',
    due_on: '',
    package_id: '' as number | string,
    student_ids: [] as number[],
    file: null as File | null,
});
const find = ref('');
const list = computed(() =>
    props.students.filter((s) =>
        `${s.name} ${s.email}`
            .toLowerCase()
            .includes(find.value.toLowerCase().trim()),
    ),
);
const openForm = (h: Row | null = null) => {
    editing.value = h;
    form.reset();
    form.clearErrors();
    who.value = 'students';
    find.value = '';
    if (h)
        Object.assign(form, {
            title: h.title,
            instructions: h.instructions,
            link: h.link ?? '',
            due_on: h.due_on ?? '',
        });
    formOpen.value = true;
};
const save = () =>
    form
        .transform((d) => ({
            ...d,
            package_id: who.value === 'program' ? d.package_id : null,
            student_ids: who.value === 'students' ? d.student_ids : [],
        }))
        .post(
            editing.value
                ? `/coach/homework/${editing.value.id}`
                : '/coach/homework',
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => (formOpen.value = false),
            },
        );
const remove = (h: Row) => {
    if (
        confirm(
            `Delete "${h.title}"? The answers and feedback of ${h.students.length} student(s) are deleted too.`,
        )
    )
        router.delete(`/coach/homework/${h.id}`, { preserveScroll: true });
};

/* ---------- Read an answer and give feedback ---------- */
const answerId = ref<number | null>(null);
const answer = computed(() => {
    for (const h of props.homework) {
        const s = h.students.find((x: Row) => x.id === answerId.value);
        if (s) return { ...s, homework: h } as Row;
    }
    return null;
});
const review = useForm({ status: 'done', feedback: '' });
const openAnswer = (id: number) => {
    answerId.value = id;
    review.clearErrors();
    review.feedback = answer.value?.feedback ?? '';
};
const sendReview = (status: 'done' | 'redo') => {
    review.status = status;
    review.put(`/coach/homework-answers/${answerId.value}`, {
        preserveScroll: true,
        onSuccess: () => (answerId.value = null),
    });
};
const isAudio = (name?: string) =>
    /\.(mp3|m4a|wav|ogg|webm)$/i.test(name ?? '');
</script>

<template>
    <Head title="Homework" />
    <div class="a-head">
        <div>
            <span class="a-kicker">Students</span>
            <h1 class="a-title">Homework</h1>
            <p class="a-sub">
                Give a task to a few students or a whole program. They answer
                online, and you send feedback.
            </p>
        </div>
        <button type="button" class="a-btn primary" @click="openForm()">
            <PhPlus /> Give Homework
        </button>
    </div>

    <section v-if="waiting.length" class="a-card hw-wait">
        <h2 class="a-card-title">Waiting for your feedback</h2>
        <ul>
            <li v-for="s in waiting" :key="s.id">
                <div>
                    <strong>{{ s.student?.name }}</strong
                    ><small
                        >{{ s.title }}, handed in
                        {{ fmtDateTime(s.submitted_at) }}</small
                    >
                </div>
                <button
                    type="button"
                    class="a-btn primary sm"
                    @click="openAnswer(s.id)"
                >
                    Read &amp; Review
                </button>
            </li>
        </ul>
    </section>

    <div v-if="!homework.length" class="a-card a-empty">
        <PhNotebook
            weight="duotone"
            style="width: 40px; height: 40px; color: var(--a-pink)"
        />
        <strong>No homework yet</strong>
        Give your first task. Students see it in their space and get an email.
    </div>

    <section v-for="h in homework" :key="h.id" class="a-card hw">
        <header>
            <div>
                <h2>{{ h.title }}</h2>
                <p>
                    {{ h.due_on ? `Due ${fmtDate(h.due_on)}` : 'No deadline'
                    }}<template v-if="h.package">
                        · {{ h.package.name }}</template
                    >
                    · {{ count(h, 'done') }} of {{ h.students.length }} finished
                </p>
            </div>
            <div class="hw-act">
                <button type="button" class="a-btn sm" @click="openForm(h)">
                    <PhPencilSimple /> Edit
                </button>
                <button
                    type="button"
                    class="a-btn ghost sm icon danger"
                    :aria-label="`Delete ${h.title}`"
                    @click="remove(h)"
                >
                    <PhTrash />
                </button>
            </div>
        </header>
        <ul>
            <li v-for="s in h.students" :key="s.id">
                <span class="nm">{{ s.student?.name }}</span>
                <span class="a-pill" :class="STATUS[s.status]?.tone">{{
                    STATUS[s.status]?.label
                }}</span>
                <button
                    v-if="s.status !== 'todo'"
                    type="button"
                    class="a-link-btn"
                    @click="openAnswer(s.id)"
                >
                    {{ s.status === 'submitted' ? 'Review' : 'Open' }}
                </button>
            </li>
        </ul>
    </section>

    <AdmModal
        :open="formOpen"
        :title="editing ? 'Edit homework' : 'Give homework'"
        wide
        xl
        @close="formOpen = false"
    >
        <form
            id="hw-form"
            class="hf"
            :class="{ one: editing }"
            @submit.prevent="save"
        >
            <div class="hf-col">
                <label
                    >Title<input
                        v-model="form.title"
                        class="a-input"
                        required
                        maxlength="150"
                        placeholder="e.g. Describe your weekend"
                /></label>
                <span v-if="form.errors.title" class="a-error">{{
                    form.errors.title
                }}</span>
                <label
                    >What should they do?<textarea
                        v-model="form.instructions"
                        class="a-input"
                        rows="5"
                        required
                        maxlength="5000"
                        placeholder="e.g. Write 8 sentences in the past simple, or record yourself for 1 minute."
                    ></textarea>
                </label>
                <span v-if="form.errors.instructions" class="a-error">{{
                    form.errors.instructions
                }}</span>
                <div class="hf-two">
                    <label
                        ><span>Due date <em>Optional</em></span
                        ><input
                            v-model="form.due_on"
                            type="date"
                            class="a-input"
                    /></label>
                    <label
                        ><span>Link <em>Optional</em></span
                        ><input
                            v-model="form.link"
                            type="url"
                            class="a-input"
                            maxlength="500"
                            placeholder="https://"
                    /></label>
                </div>
                <span v-if="form.errors.link" class="a-error">{{
                    form.errors.link
                }}</span>
                <label
                    ><span
                        >{{
                            editing?.file_name
                                ? `Replace the file (${editing.file_name})`
                                : 'Attach a file'
                        }}
                        <em
                            >Optional. PDF, Word, photo or audio, max 10 MB</em
                        ></span
                    >
                    <input
                        type="file"
                        class="a-input"
                        accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.webp,.mp3,.m4a,.wav,.ogg,.webm"
                        @change="
                            form.file =
                                ($event.target as HTMLInputElement)
                                    .files?.[0] ?? null
                        "
                    />
                </label>
                <span v-if="form.errors.file" class="a-error">{{
                    form.errors.file
                }}</span>
            </div>
            <fieldset v-if="!editing" class="hf-col">
                <legend>Who is it for?</legend>
                <div class="hf-who">
                    <label
                        ><input v-model="who" type="radio" value="students" />
                        Choose students</label
                    >
                    <label
                        ><input v-model="who" type="radio" value="program" /> A
                        whole program</label
                    >
                </div>
                <template v-if="who === 'students'">
                    <input
                        v-if="students.length > 6"
                        v-model="find"
                        type="search"
                        class="a-input"
                        placeholder="Search students"
                        aria-label="Search students"
                    />
                    <div class="hf-list">
                        <label v-for="s in list" :key="s.id"
                            ><input
                                v-model="form.student_ids"
                                type="checkbox"
                                :value="s.id"
                            /><span
                                >{{ s.name }}<small>{{ s.email }}</small></span
                            ></label
                        >
                        <p v-if="!students.length" class="a-dim">
                            No student has an account yet.
                        </p>
                    </div>
                    <small class="a-dim"
                        >{{ form.student_ids.length }} chosen. Only students
                        with an account are listed.</small
                    >
                </template>
                <template v-else>
                    <select
                        v-model="form.package_id"
                        class="a-input"
                        required
                        aria-label="Program"
                    >
                        <option value="" disabled>Choose a program…</option>
                        <option
                            v-for="p in packages"
                            :key="p.id"
                            :value="p.id"
                            :disabled="!p.count"
                        >
                            {{ p.name }} ({{ p.count }} student{{
                                p.count === 1 ? '' : 's'
                            }})
                        </option>
                    </select>
                    <small class="a-dim"
                        >Goes to everyone who is active in the program today.
                        Students who join later do not get it.</small
                    >
                </template>
                <span v-if="form.errors.student_ids" class="a-error">{{
                    form.errors.student_ids
                }}</span>
            </fieldset>
        </form>
        <template #foot>
            <button type="button" class="a-btn" @click="formOpen = false">
                Cancel
            </button>
            <button
                type="submit"
                form="hw-form"
                class="a-btn primary"
                :disabled="form.processing"
            >
                {{
                    form.processing
                        ? 'Saving…'
                        : editing
                          ? 'Save Changes'
                          : 'Give Homework'
                }}
            </button>
        </template>
    </AdmModal>

    <AdmModal
        :open="!!answer"
        :title="
            answer ? `${answer.student?.name}: ${answer.homework.title}` : ''
        "
        wide
        @close="answerId = null"
    >
        <div v-if="answer" class="ra">
            <details>
                <summary>What you asked</summary>
                <p>{{ answer.homework.instructions }}</p>
            </details>
            <h3>Their answer</h3>
            <p v-if="answer.answer" class="ra-text">{{ answer.answer }}</p>
            <div v-if="answer.file_name" class="ra-file">
                <audio
                    v-if="isAudio(answer.file_name)"
                    controls
                    preload="none"
                    :src="`/coach/homework-answers/${answer.id}/file`"
                ></audio>
                <a
                    :href="`/coach/homework-answers/${answer.id}/file`"
                    class="a-btn sm"
                    ><PhDownloadSimple /> {{ answer.file_name }}</a
                >
            </div>
            <label for="ra-fb">Your feedback</label>
            <textarea
                id="ra-fb"
                v-model="review.feedback"
                class="a-input"
                rows="4"
                maxlength="3000"
                placeholder="What went well, and what to practise next"
            ></textarea>
            <span v-if="review.errors.feedback" class="a-error">{{
                review.errors.feedback
            }}</span>
        </div>
        <template #foot>
            <button
                type="button"
                class="a-btn"
                :disabled="review.processing"
                @click="sendReview('redo')"
            >
                Ask to Try Again
            </button>
            <button
                type="button"
                class="a-btn primary"
                :disabled="review.processing"
                @click="sendReview('done')"
            >
                Mark as Finished
            </button>
        </template>
    </AdmModal>
</template>

<style scoped>
.hw-wait {
    margin-bottom: 16px;
    background: var(--a-yellow-soft);
}
.hw-wait ul,
.hw ul {
    margin: 0;
    padding: 0;
    list-style: none;
}
.hw-wait ul {
    margin-top: 8px;
}
.hw-wait li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 11px 0;
}
.hw-wait li + li {
    border-top: 1px solid var(--a-line-strong);
}
.hw-wait small {
    display: block;
    font-size: 13px;
    color: var(--a-ink-2);
}
.hw {
    margin-bottom: 14px;
}
.hw header {
    display: flex;
    justify-content: space-between;
    gap: 14px;
    margin-bottom: 8px;
}
.hw h2 {
    margin: 0;
    font-size: 17px;
    font-weight: 800;
}
.hw header p {
    margin: 2px 0 0;
    font-size: 13.5px;
    color: var(--a-muted);
}
.hw-act {
    display: flex;
    gap: 6px;
    align-items: flex-start;
}
.hw li {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 0;
    border-top: 1px solid var(--a-line);
    font-size: 14.5px;
}
.hw .nm {
    flex: 1;
    font-weight: 600;
}
.hw .a-link-btn {
    min-width: 54px;
    text-align: right;
}
.hf {
    display: grid;
    grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
    gap: 26px;
}
.hf.one {
    grid-template-columns: minmax(0, 1fr);
}
.hf-col {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
}
.hf-col > label,
.hf-two label {
    display: flex;
    flex-direction: column;
    gap: 5px;
    font-size: 13.5px;
    font-weight: 700;
}
.hf legend {
    padding: 0;
    margin-bottom: 12px;
    font-size: 13.5px;
    font-weight: 700;
}
.hf em {
    font-style: normal;
    font-weight: 500;
    color: var(--a-muted);
}
.hf-two {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
}
.hf-who {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 18px;
    font-size: 14px;
}
.hf-who label,
.hf-list label {
    display: flex;
    align-items: center;
    gap: 9px;
    cursor: pointer;
}
.hf input[type='radio'],
.hf input[type='checkbox'] {
    width: 17px;
    height: 17px;
    accent-color: var(--a-pink);
}
.hf-list {
    max-height: 250px;
    overflow-y: auto;
    border: 1px solid var(--a-line-strong);
    border-radius: 12px;
}
.hf-list label {
    padding: 9px 12px;
    font-size: 14px;
}
.hf-list label + label {
    border-top: 1px solid var(--a-line);
}
.hf-list small {
    display: block;
    font-size: 12.5px;
    color: var(--a-muted);
}
.hf-list p {
    padding: 12px;
    margin: 0;
}
.ra {
    display: flex;
    flex-direction: column;
    gap: 10px;
}
.ra h3,
.ra label {
    margin: 6px 0 0;
    font-size: 14px;
    font-weight: 800;
}
.ra summary {
    cursor: pointer;
    font-weight: 700;
    color: var(--a-pink-ink);
}
.ra details p,
.ra-text {
    white-space: pre-line;
    overflow-wrap: anywhere;
    line-height: 1.6;
}
.ra-text {
    margin: 0;
    padding: 14px 16px;
    border-radius: 12px;
    background: var(--a-surface-2);
}
.ra-file {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
}
@media (max-width: 800px) {
    .hf,
    .hf-two {
        grid-template-columns: minmax(0, 1fr);
    }
}
</style>
