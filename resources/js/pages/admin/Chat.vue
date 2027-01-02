<script setup lang="ts">
import { Head, Link, router } from '@inertiajs/vue3';
import { PhArrowLeft, PhChatsCircle } from '@phosphor-icons/vue';
import { computed, ref } from 'vue';
import ChatThread from '@/components/ChatThread.vue';
import { fmtDate, initials, studentUrl } from '@/lib/admin';

const props = defineProps<{
    threads: Array<Record<string, any>>;
    students: Array<{ id: number; name: string; email: string }>;
    current: {
        id: number;
        name: string;
        email: string;
        avatar: string | null;
    } | null;
    messages: Array<any>;
}>();

const q = ref('');
const shown = computed(() =>
    props.threads.filter((t) =>
        `${t.name} ${t.email}`
            .toLowerCase()
            .includes(q.value.toLowerCase().trim()),
    ),
);
const others = computed(() =>
    props.students.filter((s) => !props.threads.some((t) => t.id === s.id)),
);
const start = (e: Event) => {
    const id = (e.target as HTMLSelectElement).value;
    if (id) router.visit(`/coach/chat?student=${id}`);
};
</script>

<template>
    <Head title="Student Chat" />
    <div class="a-head">
        <div>
            <span class="a-kicker">Students</span>
            <h1 class="a-title">Student Chat</h1>
            <p class="a-sub">
                Private conversations, one student at a time. To write to a
                whole group, use
                <Link href="/coach/messages" class="a-link-btn">Messages</Link>.
            </p>
        </div>
    </div>

    <div class="a-card flush sc" :class="{ open: current }">
        <aside class="sc-side">
            <div class="sc-tools">
                <select
                    class="a-input"
                    aria-label="Start a new chat"
                    value=""
                    @change="start"
                >
                    <option value="">Start a new chat…</option>
                    <option v-for="s in others" :key="s.id" :value="s.id">
                        {{ s.name }} ({{ s.email }})
                    </option>
                </select>
                <input
                    v-if="threads.length > 6"
                    v-model="q"
                    type="search"
                    class="a-input"
                    placeholder="Search chats"
                    aria-label="Search chats"
                />
            </div>
            <ul>
                <li v-for="t in shown" :key="t.id">
                    <Link
                        :href="`/coach/chat?student=${t.id}`"
                        :class="{ on: current?.id === t.id, unread: t.unread }"
                        :aria-current="
                            current?.id === t.id ? 'true' : undefined
                        "
                    >
                        <span class="a-avatar"
                            ><img
                                v-if="t.avatar"
                                :src="t.avatar"
                                alt=""
                            /><template v-else>{{
                                initials(t.name)
                            }}</template></span
                        >
                        <span class="txt"
                            ><strong>{{ t.name }}</strong
                            ><small
                                >{{ t.lastMine ? 'You: ' : ''
                                }}{{ t.last }}</small
                            ></span
                        >
                        <span class="end"
                            ><small>{{
                                fmtDate(t.at, {
                                    day: 'numeric',
                                    month: 'short',
                                })
                            }}</small
                            ><b
                                v-if="t.unread"
                                :aria-label="`${t.unread} unread`"
                                >{{ t.unread }}</b
                            ></span
                        >
                    </Link>
                </li>
            </ul>
            <p v-if="!threads.length" class="sc-none">
                No chats yet. Choose a student above to write the first message.
            </p>
        </aside>

        <section v-if="current" class="sc-main">
            <header>
                <Link
                    href="/coach/chat"
                    class="a-btn ghost sm icon sc-back"
                    aria-label="Back to all chats"
                    ><PhArrowLeft
                /></Link>
                <div>
                    <strong>{{ current.name }}</strong
                    ><small>{{ current.email }}</small>
                </div>
                <Link
                    :href="studentUrl(current.email.toLowerCase())"
                    class="a-btn sm"
                    >Student Page</Link
                >
            </header>
            <ChatThread
                :key="current.id"
                :messages="messages"
                :url="`/coach/chat/${current.id}`"
                :reload="['messages', 'threads', 'adminCounts']"
                :empty="`Say hello to ${current.name}. They get an email and can answer from their student space.`"
            />
        </section>
        <section v-else class="sc-main sc-pick">
            <PhChatsCircle weight="duotone" /><strong>Choose a chat</strong
            ><span>Pick a student on the left to read and answer.</span>
        </section>
    </div>
</template>

<style scoped>
.sc {
    display: grid;
    grid-template-columns: 320px minmax(0, 1fr);
    height: calc(100dvh - 230px);
    min-height: 440px;
}
.sc-side {
    display: flex;
    flex-direction: column;
    min-height: 0;
    border-right: 1px solid var(--a-line);
}
.sc-tools {
    display: grid;
    gap: 8px;
    padding: 14px;
    border-bottom: 1px solid var(--a-line);
}
.sc-side ul {
    flex: 1;
    margin: 0;
    padding: 0;
    list-style: none;
    overflow-y: auto;
}
.sc-side li a {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 13px 14px;
    border-bottom: 1px solid var(--a-line);
    color: var(--a-ink);
    text-decoration: none;
}
.sc-side li a:hover {
    background: var(--a-surface-2);
}
.sc-side li a.on {
    background: var(--a-pink-soft);
}
.txt {
    flex: 1;
    min-width: 0;
}
.txt strong,
.txt small {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.txt strong {
    font-size: 14.5px;
    font-weight: 700;
}
.sc small {
    font-size: 12.5px;
    color: var(--a-muted);
}
.unread .txt strong {
    font-weight: 900;
}
.unread .txt small {
    color: var(--a-ink);
    font-weight: 700;
}
.end {
    display: grid;
    justify-items: end;
    gap: 3px;
}
.end b {
    min-width: 21px;
    padding: 1px 6px;
    border-radius: 999px;
    background: var(--a-pink);
    color: #fff;
    font-size: 12px;
    text-align: center;
}
.sc-none {
    padding: 18px 16px;
    color: var(--a-muted);
}
.sc-main {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
}
.sc-main header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 18px;
    border-bottom: 1px solid var(--a-line);
}
.sc-main header div {
    flex: 1;
    min-width: 0;
}
.sc-main header strong,
.sc-main header small {
    display: block;
}
.sc-main > .ct {
    flex: 1;
    height: auto;
}
.sc-back {
    display: none;
}
.sc-pick {
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 30px;
    text-align: center;
    color: var(--a-muted);
}
.sc-pick svg {
    width: 44px;
    height: 44px;
    color: var(--a-pink);
}
.sc-pick strong {
    color: var(--a-ink);
    font-size: 16px;
}
@media (max-width: 860px) {
    .sc {
        grid-template-columns: minmax(0, 1fr);
    }
    .sc.open .sc-side,
    .sc:not(.open) .sc-main {
        display: none;
    }
    .sc-side {
        border-right: 0;
    }
    .sc-back {
        display: inline-flex;
    }
}
</style>
