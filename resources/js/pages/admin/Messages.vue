<script setup lang="ts">
import { Head, useForm } from '@inertiajs/vue3';
import { computed, onMounted } from 'vue';
import { PhPaperPlaneTilt } from '@phosphor-icons/vue';
import { fmtDateTime } from '@/lib/admin';

const props = defineProps<{
    messages: Array<Record<string, any>>;
    audiences: Array<{ id: string; label: string; count: number }>;
    students: Array<{ email: string; name: string }>;
    preselect: string | null;
}>();

const TEMPLATES = [
    {
        label: 'Welcome',
        subject: 'Welcome to English Mama!',
        body: "I'm so happy you're here. Reply to this email or message me on WhatsApp with your goals, and I'll prepare a learning plan just for you.\n\nSee you soon,\nAsia",
    },
    {
        label: 'Lesson reminder',
        subject: 'See you at your lesson soon',
        body: 'Just a friendly reminder about your upcoming lesson. Your meeting link is in your dashboard.\n\nPlease have a notebook ready!',
    },
    {
        label: 'Special offer',
        subject: 'A little gift for you',
        body: 'Use the code WELCOME10 at checkout for 10% off any package this week.',
    },
];

const form = useForm({
    audience: 'all',
    email: '',
    subject: '',
    body: '',
    send_email: true,
});

onMounted(() => {
    const q = new URLSearchParams(window.location.search);
    if (props.preselect) {
        form.audience = 'one';
        form.email = props.preselect.toLowerCase();
    } else if (
        q.get('audience') &&
        props.audiences.some((a) => a.id === q.get('audience'))
    ) {
        form.audience = q.get('audience')!;
    }
});

const recipientCount = computed(() =>
    form.audience === 'one'
        ? form.email
            ? 1
            : 0
        : (props.audiences.find((a) => a.id === form.audience)?.count ?? 0),
);
const AUD_LABEL = computed(() =>
    Object.fromEntries(props.audiences.map((a) => [a.id, a.label])),
);

const useTemplate = (t: (typeof TEMPLATES)[number]) => {
    form.subject = t.subject;
    form.body = t.body;
};

const send = () => {
    if (
        !window.confirm(
            `Send "${form.subject}" to ${recipientCount.value} ${recipientCount.value === 1 ? 'student' : 'students'}?`,
        )
    )
        return;
    form.post('/coach/messages', {
        preserveScroll: true,
        onSuccess: () => form.reset('subject', 'body'),
    });
};
</script>

<template>
    <Head title="Messages" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Students</span>
            <h1 class="a-title">Messages</h1>
            <p class="a-sub">
                Write to one student or a group. They get an email and see it in
                their student dashboard.
            </p>
        </div>
    </div>

    <div class="a-grid a-grid-main">
        <section class="a-card">
            <div class="a-card-head">
                <h2 class="a-card-title">New message</h2>
            </div>
            <form class="a-form" @submit.prevent="send">
                <div class="a-row">
                    <div class="a-field">
                        <label class="a-label" for="m-aud">Send to</label>
                        <select
                            id="m-aud"
                            v-model="form.audience"
                            class="a-input"
                        >
                            <option
                                v-for="a in audiences"
                                :key="a.id"
                                :value="a.id"
                            >
                                {{ a.label
                                }}{{ a.id === 'one' ? '' : ` (${a.count})` }}
                            </option>
                        </select>
                        <span v-if="form.errors.audience" class="a-error">{{
                            form.errors.audience
                        }}</span>
                    </div>
                    <div v-if="form.audience === 'one'" class="a-field">
                        <label class="a-label" for="m-to">Student *</label>
                        <select
                            id="m-to"
                            v-model="form.email"
                            class="a-input"
                            required
                        >
                            <option value="" disabled>Choose a student</option>
                            <option
                                v-for="s in students"
                                :key="s.email"
                                :value="s.email"
                            >
                                {{ s.name }} · {{ s.email }}
                            </option>
                        </select>
                        <span v-if="form.errors.email" class="a-error">{{
                            form.errors.email
                        }}</span>
                    </div>
                </div>
                <div class="a-field">
                    <span class="a-label">Start from a template</span>
                    <div style="display: flex; gap: 6px; flex-wrap: wrap">
                        <button
                            v-for="t in TEMPLATES"
                            :key="t.label"
                            type="button"
                            class="a-btn sm"
                            @click="useTemplate(t)"
                        >
                            {{ t.label }}
                        </button>
                    </div>
                </div>
                <div class="a-field">
                    <label class="a-label" for="m-subj">Subject *</label>
                    <input
                        id="m-subj"
                        v-model="form.subject"
                        class="a-input"
                        required
                        maxlength="150"
                    />
                    <span v-if="form.errors.subject" class="a-error">{{
                        form.errors.subject
                    }}</span>
                </div>
                <div class="a-field">
                    <label class="a-label" for="m-body">Message *</label>
                    <textarea
                        id="m-body"
                        v-model="form.body"
                        class="a-input"
                        rows="8"
                        required
                        maxlength="5000"
                    ></textarea>
                    <span class="a-hint"
                        >Each email starts with "Hi [first name],"
                        automatically.</span
                    >
                    <span v-if="form.errors.body" class="a-error">{{
                        form.errors.body
                    }}</span>
                </div>
                <label class="a-check"
                    ><input v-model="form.send_email" type="checkbox" /> Also
                    send by email (otherwise it only appears in their
                    dashboard)</label
                >
                <div
                    style="
                        display: flex;
                        gap: 10px;
                        align-items: center;
                        flex-wrap: wrap;
                    "
                >
                    <button
                        type="submit"
                        class="a-btn primary"
                        :disabled="form.processing || !recipientCount"
                    >
                        <PhPaperPlaneTilt /> Send to {{ recipientCount }}
                        {{ recipientCount === 1 ? 'student' : 'students' }}
                    </button>
                </div>
            </form>
        </section>

        <section class="a-card">
            <div class="a-card-head"><h2 class="a-card-title">Sent</h2></div>
            <div v-if="!messages.length" class="a-empty">
                <strong>Nothing sent yet</strong>Your sent messages and read
                counts appear here.
            </div>
            <div v-else class="a-list">
                <div
                    v-for="m in messages"
                    :key="m.id"
                    class="a-list-row"
                    style="align-items: flex-start"
                >
                    <div class="grow">
                        <span class="a-strong">{{ m.subject }}</span>
                        <div class="a-dim">
                            {{ fmtDateTime(m.created_at) }} ·
                            {{ AUD_LABEL[m.audience] || m.audience }}
                        </div>
                    </div>
                    <span class="a-pill" :class="m.read_count ? 'good' : ''"
                        >{{ m.read_count }}/{{ m.recipients_count }} read</span
                    >
                </div>
            </div>
        </section>
    </div>
</template>
