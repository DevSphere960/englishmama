<script setup lang="ts">
import { Head, useForm } from '@inertiajs/vue3';
import {
    PhArrowSquareOut,
    PhDownloadSimple,
    PhNotebook,
    PhUploadSimple,
} from '@phosphor-icons/vue';
import { computed, ref } from 'vue';
import { useTranslations } from '@/composables/useTranslations';

type Item = Record<string, any>;
const props = defineProps<{ items: Item[] }>();
const { locale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);
const loc = computed(() => (locale.value === 'pl' ? 'pl-PL' : 'en-GB'));
const day = (d: string) =>
    new Date(`${String(d).slice(0, 10)}T12:00:00`).toLocaleDateString(
        loc.value,
        { weekday: 'short', day: 'numeric', month: 'short' },
    );

const STATUS = computed<Record<string, { label: string; tone: string }>>(
    () => ({
        todo: { label: L('To do', 'Do zrobienia'), tone: 'pink' },
        redo: { label: L('Try again', 'Spróbuj ponownie'), tone: 'warn' },
        submitted: {
            label: L('Sent to your coach', 'Wysłane do trenera'),
            tone: '',
        },
        done: { label: L('Finished', 'Zakończone'), tone: 'ok' },
    }),
);
const groups = computed(() =>
    [
        {
            title: L('To Do', 'Do zrobienia'),
            rows: props.items.filter((i) =>
                ['todo', 'redo'].includes(i.status),
            ),
        },
        {
            title: L('With Your Coach', 'U trenera'),
            rows: props.items.filter((i) => i.status === 'submitted'),
        },
        {
            title: L('Finished', 'Zakończone'),
            rows: props.items.filter((i) => i.status === 'done'),
        },
    ].filter((g) => g.rows.length),
);
const late = (i: Item) =>
    i.homework.due_on &&
    ['todo', 'redo'].includes(i.status) &&
    new Date(`${String(i.homework.due_on).slice(0, 10)}T23:59:59`) < new Date();

const open = ref<number | null>(
    props.items.find((i) => ['todo', 'redo'].includes(i.status))?.id ?? null,
);
const form = useForm({ answer: '', file: null as File | null });
const load = (i: Item | undefined) => {
    form.clearErrors();
    form.answer = i?.answer ?? '';
    form.file = null;
};
load(props.items.find((i) => i.id === open.value));
const toggle = (i: Item) => {
    open.value = open.value === i.id ? null : i.id;
    if (open.value) load(i);
};
const send = (i: Item) =>
    form.post(`/student/homework/${i.id}`, {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => (open.value = null),
    });
const isAudio = (n?: string) => /\.(mp3|m4a|wav|ogg|webm)$/i.test(n ?? '');
</script>

<template>
    <Head :title="L('Homework', 'Praca domowa')" />
    <div class="sp-page">
        <header class="sp-hero">
            <div>
                <h1>{{ L('Homework', 'Praca domowa') }}</h1>
                <p>
                    {{
                        L(
                            'Tasks from your coach. Write your answer or add a file, and you will get feedback here.',
                            'Zadania od trenera. Napisz odpowiedź lub dodaj plik, a informacja zwrotna pojawi się tutaj.',
                        )
                    }}
                </p>
            </div>
        </header>

        <section v-if="!items.length" class="sp-card sp-empty">
            <PhNotebook
                weight="duotone"
                style="width: 38px; height: 38px; color: #e0067a"
            />
            <strong>{{
                L('No homework right now', 'Brak pracy domowej')
            }}</strong>
            {{
                L(
                    'When your coach gives you a task, it shows up here.',
                    'Gdy trener zada Ci zadanie, pojawi się tutaj.',
                )
            }}
        </section>

        <section v-for="g in groups" :key="g.title">
            <h2 class="hw-g">
                {{ g.title }} <span>{{ g.rows.length }}</span>
            </h2>
            <article v-for="i in g.rows" :key="i.id" class="sp-card hw">
                <button
                    type="button"
                    class="hw-top"
                    :aria-expanded="open === i.id"
                    @click="toggle(i)"
                >
                    <span
                        ><strong>{{ i.homework.title }}</strong>
                        <small :class="{ late: late(i) }"
                            >{{
                                i.homework.due_on
                                    ? `${late(i) ? L('Was due', 'Termin minął') : L('Due', 'Termin')} ${day(i.homework.due_on)}`
                                    : L('No deadline', 'Bez terminu')
                            }}<template v-if="i.homework.package">
                                · {{ i.homework.package.name }}</template
                            ></small
                        >
                    </span>
                    <span class="sp-pill" :class="STATUS[i.status]?.tone">{{
                        STATUS[i.status]?.label
                    }}</span>
                </button>

                <div v-if="open === i.id" class="hw-body">
                    <p class="hw-text">{{ i.homework.instructions }}</p>
                    <div
                        v-if="i.homework.link || i.homework.file_name"
                        class="hw-links"
                    >
                        <a
                            v-if="i.homework.file_name"
                            :href="`/student/homework/${i.id}/file`"
                            class="sp-btn ghost"
                            ><PhDownloadSimple /> {{ i.homework.file_name }}</a
                        >
                        <a
                            v-if="i.homework.link"
                            :href="i.homework.link"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="sp-btn ghost"
                            ><PhArrowSquareOut />
                            {{ L('Open Link', 'Otwórz link') }}</a
                        >
                    </div>

                    <div v-if="i.feedback" class="hw-fb">
                        <strong>{{
                            L(
                                'Feedback from your coach',
                                'Informacja zwrotna od trenera',
                            )
                        }}</strong>
                        <p>{{ i.feedback }}</p>
                    </div>

                    <form v-if="i.status !== 'done'" @submit.prevent="send(i)">
                        <label
                            >{{ L('Your answer', 'Twoja odpowiedź')
                            }}<textarea
                                v-model="form.answer"
                                class="a-input"
                                rows="6"
                                maxlength="10000"
                            ></textarea>
                        </label>
                        <span v-if="form.errors.answer" class="a-error">{{
                            form.errors.answer
                        }}</span>
                        <label class="hw-file"
                            ><input
                                type="file"
                                accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.webp,.mp3,.m4a,.wav,.ogg,.webm"
                                @change="
                                    form.file =
                                        ($event.target as HTMLInputElement)
                                            .files?.[0] ?? null
                                "
                            />
                            <PhUploadSimple weight="duotone" /><span
                                >{{
                                    form.file?.name ??
                                    i.file_name ??
                                    L(
                                        'Add a file or voice recording',
                                        'Dodaj plik lub nagranie głosu',
                                    )
                                }}<small>{{
                                    L(
                                        'PDF, Word, photo or audio, max 10 MB',
                                        'PDF, Word, zdjęcie lub audio, maks. 10 MB',
                                    )
                                }}</small></span
                            ></label
                        >
                        <span v-if="form.errors.file" class="a-error">{{
                            form.errors.file
                        }}</span>
                        <button
                            type="submit"
                            class="sp-btn"
                            :disabled="form.processing"
                        >
                            {{
                                form.processing
                                    ? L('Sending…', 'Wysyłanie…')
                                    : i.status === 'submitted'
                                      ? L(
                                            'Update My Answer',
                                            'Zaktualizuj odpowiedź',
                                        )
                                      : L(
                                            'Send to My Coach',
                                            'Wyślij do trenera',
                                        )
                            }}
                        </button>
                    </form>
                    <div v-else class="hw-mine">
                        <strong>{{
                            L('Your answer', 'Twoja odpowiedź')
                        }}</strong>
                        <p v-if="i.answer" class="hw-text">{{ i.answer }}</p>
                        <audio
                            v-if="isAudio(i.file_name)"
                            controls
                            preload="none"
                            :src="`/student/homework/${i.id}/my-file`"
                        ></audio>
                        <a
                            v-if="i.file_name"
                            :href="`/student/homework/${i.id}/my-file`"
                            class="sp-btn ghost"
                            ><PhDownloadSimple /> {{ i.file_name }}</a
                        >
                    </div>
                </div>
            </article>
        </section>
    </div>
</template>

<style scoped>
.hw-g {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 10px;
    font-size: 17px;
    font-weight: 800;
}
.hw-g span {
    font-size: 13px;
    color: #6b6573;
}
.hw {
    padding: 0;
}
.hw + .hw {
    margin-top: 10px;
}
.hw-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    width: 100%;
    padding: 18px 20px;
    border: 0;
    border-radius: 18px;
    background: none;
    font: inherit;
    text-align: left;
    color: inherit;
    cursor: pointer;
}
.hw-top:hover strong {
    color: #b0045f;
}
.hw-top strong {
    display: block;
    font-size: 16px;
    font-weight: 800;
    overflow-wrap: anywhere;
}
.hw-top small {
    font-size: 13.5px;
    color: #6b6573;
}
.hw-top .late {
    color: #a12020;
    font-weight: 700;
}
.hw-top .sp-pill {
    flex: none;
}
.hw-body {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 16px 20px 20px;
    border-top: 1px solid #f1edf4;
}
.hw-text {
    margin: 0;
    max-width: 75ch;
    line-height: 1.65;
    font-size: 15px;
    white-space: pre-line;
    overflow-wrap: anywhere;
}
.hw-links {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}
.hw-fb {
    padding: 14px 16px;
    border-radius: 14px;
    background: #fff8dc;
}
.hw-fb p {
    margin: 4px 0 0;
    line-height: 1.6;
    white-space: pre-line;
    overflow-wrap: anywhere;
}
.hw form,
.hw-mine {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
}
.hw form > label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
    font-size: 14px;
    font-weight: 800;
}
.hw form .hw-file {
    position: relative;
    flex-direction: row;
    align-items: center;
    gap: 12px;
    padding: 13px 16px;
    border: 1px dashed #cdbfd6;
    border-radius: 14px;
    cursor: pointer;
}
.hw-file:hover,
.hw-file:focus-within {
    border-color: #e0067a;
}
.hw-file input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
}
.hw-file svg {
    flex: none;
    width: 24px;
    height: 24px;
    color: #e0067a;
}
.hw-file small {
    display: block;
    font-weight: 500;
    color: #6b6573;
}
</style>
