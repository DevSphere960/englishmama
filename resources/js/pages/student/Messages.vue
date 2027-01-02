<script setup lang="ts">
import { Head, router, usePage } from '@inertiajs/vue3';
import { PhEnvelopeOpen } from '@phosphor-icons/vue';
import { computed, onMounted, ref } from 'vue';
import ChatThread from '@/components/ChatThread.vue';
import { useTranslations } from '@/composables/useTranslations';

const props = defineProps<{
    messages: Array<{
        id: number;
        subject: string | null;
        body: string | null;
        sent_at: string;
        read: boolean;
    }>;
    chat: Array<{
        id: number;
        mine: boolean;
        body: string;
        at: string;
        read: boolean;
    }>;
}>();
const { locale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);

// The dashboard links straight to one message: /student/messages?open=12
const query = new URLSearchParams(usePage().url.split('?')[1] ?? '');
const asked = Number(query.get('open'));
const open = ref<number | null>(
    props.messages.find((m) => m.id === asked)?.id ??
        props.messages.find((m) => !m.read)?.id ??
        props.messages[0]?.id ??
        null,
);
const current = computed(
    () => props.messages.find((m) => m.id === open.value) ?? null,
);
const unread = computed(() => props.messages.filter((m) => !m.read).length);
const newChat = computed(
    () => props.chat.filter((m) => !m.mine && !m.read).length,
);
const tab = ref<'chat' | 'news'>(
    asked || (query.get('tab') !== 'chat' && unread.value && !newChat.value)
        ? 'news'
        : 'chat',
);
const show = (t: 'chat' | 'news') => {
    tab.value = t;
    if (t === 'news') readCurrent();
};
const when = (iso: string) =>
    new Date(iso).toLocaleDateString(
        locale.value === 'pl' ? 'pl-PL' : 'en-GB',
        { day: 'numeric', month: 'short', year: 'numeric' },
    );

const select = (m: { id: number; read: boolean }) => {
    open.value = m.id;
    if (!m.read)
        router.post(
            `/student/messages/${m.id}/read`,
            {},
            { preserveScroll: true, preserveState: true },
        );
};
const readCurrent = () => {
    if (current.value && !current.value.read) select(current.value);
};
onMounted(() => {
    if (tab.value === 'news') readCurrent();
});
</script>

<template>
    <Head :title="L('Messages', 'Wiadomości')" />
    <div class="sp-page">
        <header class="sp-hero">
            <div>
                <h1>{{ L('Messages', 'Wiadomości') }}</h1>
                <p>
                    {{
                        L(
                            'Talk to your coach in private, and read announcements for all students.',
                            'Rozmawiaj prywatnie z trenerem i czytaj ogłoszenia dla uczniów.',
                        )
                    }}
                </p>
            </div>
            <div
                class="ms-tabs"
                role="group"
                :aria-label="L('Messages', 'Wiadomości')"
            >
                <button
                    type="button"
                    :class="{ on: tab === 'chat' }"
                    :aria-pressed="tab === 'chat'"
                    @click="show('chat')"
                >
                    {{ L('Chat with My Coach', 'Czat z trenerem') }}
                    <b v-if="newChat && tab !== 'chat'">{{ newChat }}</b>
                </button>
                <button
                    type="button"
                    :class="{ on: tab === 'news' }"
                    :aria-pressed="tab === 'news'"
                    @click="show('news')"
                >
                    {{ L('Announcements', 'Ogłoszenia') }}
                    <b v-if="unread">{{ unread }}</b>
                </button>
            </div>
        </header>

        <section v-if="tab === 'chat'" class="sp-card ms-chat">
            <ChatThread
                :messages="chat"
                url="/student/chat"
                :reload="['chat', 'studentUnread']"
                :pl="locale === 'pl'"
                :empty="
                    L(
                        'Ask a question, share how practice is going, or just say hello. Your coach gets an email.',
                        'Zadaj pytanie, napisz jak idzie nauka albo po prostu się przywitaj. Trener dostanie e-mail.',
                    )
                "
            />
        </section>

        <section v-else-if="messages.length" class="ms-wrap">
            <ul class="sp-card ms-list">
                <li v-for="m in messages" :key="m.id">
                    <button
                        type="button"
                        :class="{ on: open === m.id, unread: !m.read }"
                        @click="select(m)"
                    >
                        <i aria-hidden="true"></i>
                        <span
                            ><strong>{{ m.subject }}</strong
                            ><small>{{ when(m.sent_at) }}</small></span
                        >
                    </button>
                </li>
            </ul>
            <article v-if="current" class="sp-card ms-read">
                <small
                    >{{ when(current.sent_at) }} ·
                    {{ L('From your coach', 'Od trenera') }}</small
                >
                <h2>{{ current.subject }}</h2>
                <p>{{ current.body }}</p>
            </article>
        </section>

        <section v-else class="sp-card sp-empty">
            <PhEnvelopeOpen
                weight="duotone"
                style="width: 38px; height: 38px; color: #e0067a"
            />
            <strong>{{ L('No announcements yet', 'Brak ogłoszeń') }}</strong>
            {{
                L(
                    'When your coach writes to you, it will show up here.',
                    'Gdy trener do Ciebie napisze, wiadomość pojawi się tutaj.',
                )
            }}
        </section>
    </div>
</template>

<style scoped>
.ms-chat {
    padding: 0;
    height: calc(100dvh - 210px);
    min-height: 420px;
}
.ms-tabs {
    display: flex;
    padding: 4px;
    border-radius: 14px;
    background: #ebe5ee;
}
.ms-tabs button {
    padding: 9px 16px;
    border: 0;
    border-radius: 11px;
    background: none;
    font: inherit;
    font-weight: 800;
    font-size: 14px;
    color: #5a5362;
    cursor: pointer;
}
.ms-tabs button.on {
    background: #fff;
    color: #17151b;
    box-shadow: 0 1px 4px rgba(23, 21, 27, 0.1);
}
.ms-tabs b {
    margin-left: 4px;
    padding: 1px 7px;
    border-radius: 999px;
    background: #e0067a;
    color: #fff;
    font-size: 12px;
}
.ms-wrap {
    display: grid;
    grid-template-columns: minmax(260px, 340px) minmax(0, 1fr);
    gap: 18px;
    align-items: start;
}
.ms-list {
    list-style: none;
    margin: 0;
    padding: 8px;
    display: flex;
    flex-direction: column;
    gap: 2px;
}
.ms-list button {
    width: 100%;
    display: flex;
    gap: 10px;
    align-items: flex-start;
    text-align: left;
    padding: 12px;
    border: 0;
    border-radius: 12px;
    background: none;
    font: inherit;
    cursor: pointer;
}
.ms-list button:hover {
    background: #f7f3f9;
}
.ms-list button.on {
    background: #fde7f2;
}
.ms-list i {
    width: 9px;
    height: 9px;
    margin-top: 6px;
    border-radius: 50%;
    background: transparent;
    flex: none;
}
.ms-list button.unread i {
    background: #e0067a;
}
.ms-list strong {
    display: block;
    font-size: 14px;
}
.ms-list button:not(.unread) strong {
    font-weight: 600;
}
.ms-list small {
    color: #6b6573;
}
.ms-read {
    padding: 26px;
}
.ms-read small {
    color: #6b6573;
    font-weight: 700;
}
.ms-read h2 {
    margin: 6px 0 14px;
    font-size: 22px;
    font-weight: 900;
}
.ms-read p {
    margin: 0;
    white-space: pre-line;
    line-height: 1.65;
    font-size: 15px;
    color: #2a2630;
}
@media (max-width: 900px) {
    .ms-wrap {
        grid-template-columns: 1fr;
    }
}
@media (max-width: 900px) {
    .ms-chat {
        height: calc(100dvh - 368px);
        min-height: 340px;
    }
}
</style>
