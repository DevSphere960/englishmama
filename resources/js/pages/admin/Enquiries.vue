<script setup lang="ts">
import { Head, Link, router } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import {
    PhArrowLeft,
    PhCheckCircle,
    PhEnvelopeSimple,
    PhPhone,
    PhCalendarPlus,
    PhTray,
    PhTrash,
    PhWhatsappLogo,
} from '@phosphor-icons/vue';
import { fmtDate, fmtDateTime, relativeDay } from '@/lib/admin';

type Enquiry = Record<string, any>;

const props = defineProps<{
    enquiries: Enquiry[];
    counts: Record<string, number>;
    filters: { status: string | null };
}>();

/* Plain-language names for what the database calls new / replied / closed */
const STATUS: Record<
    string,
    { label: string; short: string; tone: string; help: string }
> = {
    new: {
        label: 'Needs a Reply',
        short: 'Waiting',
        tone: 'pink',
        help: 'Nobody has answered this person yet.',
    },
    replied: {
        label: 'Answered',
        short: 'Answered',
        tone: 'good',
        help: 'You have replied. Waiting to hear back.',
    },
    closed: {
        label: 'Finished',
        short: 'Finished',
        tone: '',
        help: 'Nothing more to do. Hidden from the main list.',
    },
};
const TOPICS: Record<string, string> = {
    lessons: 'Lessons & packages',
    business: 'Training for a company',
    other: 'Something else',
};

const tabs = [
    { key: null as string | null, label: 'Everything' },
    { key: 'new', label: 'Needs a Reply' },
    { key: 'replied', label: 'Answered' },
    { key: 'closed', label: 'Finished' },
];
const total = computed(() =>
    Object.values(props.counts).reduce((a, b) => a + Number(b), 0),
);
const countFor = (key: string | null) =>
    key ? Number(props.counts[key] || 0) : total.value;

const selectedId = ref<number | null>(props.enquiries[0]?.id ?? null);
const mobileDetail = ref(false);
const current = computed(
    () => props.enquiries.find((e) => e.id === selectedId.value) ?? null,
);
const pick = (e: Enquiry) => {
    selectedId.value = e.id;
    mobileDetail.value = true;
};

const setStatus = (e: Enquiry, status: string) =>
    router.put(
        `/coach/enquiries/${e.id}`,
        { status },
        { preserveScroll: true, preserveState: true },
    );
const remove = (e: Enquiry) => {
    if (confirm(`Delete the message from ${e.name}? This cannot be undone.`))
        router.delete(`/coach/enquiries/${e.id}`, {
            preserveScroll: true,
            onSuccess: () => (mobileDetail.value = false),
        });
};

const first = (e: Enquiry) => String(e.name || '').split(' ')[0];
const replyMail = (e: Enquiry) =>
    `mailto:${e.email}?subject=${encodeURIComponent('Re: your message to English Mama')}&body=${encodeURIComponent(`Hi ${first(e)},\n\nThank you for getting in touch.\n\n`)}`;
const waLink = (e: Enquiry) =>
    `https://wa.me/${String(e.phone || '').replace(/\D/g, '')}?text=${encodeURIComponent(`Hi ${first(e)}, thank you for your message to English Mama.`)}`;
const initials = (e: Enquiry) =>
    String(e.name || '?')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w: string) => w[0])
        .join('')
        .toUpperCase();
const snippet = (e: Enquiry) =>
    String(e.message || '')
        .replace(/\s+/g, ' ')
        .slice(0, 80);
// Opening the mail app counts as answering, so the list stays tidy
const markAnsweredIfNew = (e: Enquiry) => {
    if (e.status === 'new') setStatus(e, 'replied');
};
</script>

<template>
    <Head title="Website enquiries" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Messages from your website</span>
            <h1 class="a-title">Enquiries</h1>
            <p class="a-sub">
                When someone fills in the <strong>Contact form</strong> on your
                website, their message appears here. Open it, reply, and it
                moves out of your way.
            </p>
        </div>
    </div>

    <!-- At-a-glance summary -->
    <div class="en-summary" :class="{ calm: !counts.new }">
        <span class="en-summary-icon"
            ><PhCheckCircle v-if="!counts.new" weight="fill" /><PhTray
                v-else
                weight="fill"
        /></span>
        <div>
            <strong v-if="counts.new">
                {{ counts.new }}
                {{ Number(counts.new) === 1 ? 'person is' : 'people are' }}
                waiting for your reply
            </strong>
            <strong v-else>You are all caught up</strong>
            <span>
                {{
                    counts.new
                        ? 'Click a name below to read the message and answer it.'
                        : 'No one is waiting for an answer right now.'
                }}
            </span>
        </div>
    </div>

    <div class="en-tabs" role="tablist" aria-label="Filter messages">
        <Link
            v-for="t in tabs"
            :key="String(t.key)"
            :href="
                t.key ? `/coach/enquiries?status=${t.key}` : '/coach/enquiries'
            "
            class="en-tab"
            :class="{ on: (filters.status || null) === t.key }"
        >
            {{ t.label }} <span class="en-n">{{ countFor(t.key) }}</span>
        </Link>
    </div>

    <section v-if="!enquiries.length" class="a-card en-empty">
        <PhTray weight="duotone" />
        <strong>Nothing to show here</strong>
        <p>
            Messages sent from the Contact page of your website will appear in
            this list.
        </p>
    </section>

    <section v-else class="en-grid" :class="{ detail: mobileDetail }">
        <!-- People list -->
        <div class="en-list a-card flush" role="listbox" aria-label="Messages">
            <button
                v-for="e in enquiries"
                :key="e.id"
                type="button"
                role="option"
                :aria-selected="selectedId === e.id"
                class="en-item"
                :class="{ on: selectedId === e.id, unread: e.status === 'new' }"
                @click="pick(e)"
            >
                <span class="en-avatar">{{ initials(e) }}</span>
                <span class="en-item-main">
                    <span class="en-item-top">
                        <strong>{{ e.name }}</strong>
                        <time>{{ relativeDay(e.created_at) }}</time>
                    </span>
                    <span class="en-item-snippet">{{ snippet(e) }}</span>
                    <span v-if="e.lesson" class="en-booked"
                        ><PhCalendarPlus weight="fill" /> Lesson booked ·
                        {{
                            fmtDate(e.lesson.date, {
                                day: 'numeric',
                                month: 'short',
                            })
                        }}</span
                    >
                    <span class="a-pill" :class="STATUS[e.status]?.tone">{{
                        STATUS[e.status]?.short || e.status
                    }}</span>
                </span>
            </button>
        </div>

        <!-- Message + what to do -->
        <article v-if="current" class="en-detail a-card">
            <button type="button" class="en-back" @click="mobileDetail = false">
                <PhArrowLeft weight="bold" /> Back to the List
            </button>

            <header class="en-detail-head">
                <span class="en-avatar big">{{ initials(current) }}</span>
                <div>
                    <h2>{{ current.name }}</h2>
                    <p>
                        {{ TOPICS[current.topic] || current.topic }} · sent
                        {{ fmtDateTime(current.created_at) }}
                    </p>
                </div>
                <span
                    class="a-pill en-status"
                    :class="STATUS[current.status]?.tone"
                    >{{ STATUS[current.status]?.label }}</span
                >
            </header>

            <div class="en-block">
                <span class="en-label">Their message</span>
                <p class="en-message">{{ current.message }}</p>
            </div>

            <div class="en-block">
                <span class="en-label">How to reach them</span>
                <dl class="en-contact">
                    <div>
                        <dt>Email</dt>
                        <dd>{{ current.email }}</dd>
                    </div>
                    <div v-if="current.phone">
                        <dt>Phone / WhatsApp</dt>
                        <dd>{{ current.phone }}</dd>
                    </div>
                    <div v-if="current.channel">
                        <dt>They prefer</dt>
                        <dd>
                            {{
                                current.channel === 'whatsapp'
                                    ? 'WhatsApp'
                                    : 'Email'
                            }}
                        </dd>
                    </div>
                </dl>
            </div>

            <div class="en-block">
                <span class="en-label">Reply</span>
                <div class="en-actions">
                    <a
                        :href="replyMail(current)"
                        class="a-btn primary"
                        @click="markAnsweredIfNew(current)"
                        ><PhEnvelopeSimple /> Reply by Email</a
                    >
                    <a
                        v-if="current.phone"
                        :href="waLink(current)"
                        target="_blank"
                        rel="noopener"
                        class="a-btn yellow"
                        @click="markAnsweredIfNew(current)"
                        ><PhWhatsappLogo /> Reply on WhatsApp</a
                    >
                    <a
                        v-if="current.phone"
                        :href="`tel:${current.phone}`"
                        class="a-btn"
                        ><PhPhone /> Call</a
                    >
                    <Link
                        v-if="!current.lesson"
                        :href="`/coach/calendar?enquiry=${current.id}`"
                        class="a-btn"
                        ><PhCalendarPlus /> Book a Lesson</Link
                    >
                    <Link
                        v-else
                        :href="`/coach/calendar?date=${current.lesson.date}`"
                        class="a-btn en-booked-btn"
                        ><PhCalendarPlus weight="fill" /> Lesson booked:
                        {{
                            fmtDate(current.lesson.date, {
                                weekday: 'short',
                                day: 'numeric',
                                month: 'short',
                            })
                        }}, {{ current.lesson.time_slot.split(' - ')[0]
                        }}<template v-if="current.lesson.count > 1">
                            (+{{ current.lesson.count - 1 }} more)</template
                        >
                        · Open in Calendar</Link
                    >
                </div>
                <p class="en-hint">
                    Opening one of these marks the message as
                    <strong>Answered</strong> for you.
                </p>
            </div>

            <div class="en-block en-progress">
                <span class="en-label">Where is this conversation?</span>
                <div class="en-steps" role="group">
                    <button
                        v-for="(s, key) in STATUS"
                        :key="key"
                        type="button"
                        class="en-step"
                        :class="[{ on: current.status === key }, `t-${key}`]"
                        :aria-pressed="current.status === key"
                        @click="setStatus(current, String(key))"
                    >
                        <strong>{{ s.label }}</strong>
                        <small>{{ s.help }}</small>
                    </button>
                </div>
            </div>

            <footer class="en-foot">
                <button
                    type="button"
                    class="a-btn ghost sm danger"
                    @click="remove(current)"
                >
                    <PhTrash /> Delete This Message
                </button>
            </footer>
        </article>
    </section>
</template>

<style scoped>
.en-summary {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 14px;
    padding: 14px 18px;
    border-radius: 16px;
    border: 1px solid var(--a-pink-soft);
    background: linear-gradient(
        135deg,
        var(--a-pink-soft),
        var(--a-yellow-soft)
    );
}
.en-summary.calm {
    border-color: var(--a-good-soft);
    background: var(--a-good-soft);
}
.en-summary-icon {
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    border-radius: 14px;
    color: var(--a-pink);
    background: var(--a-surface);
    box-shadow: var(--a-shadow);
}
.en-summary.calm .en-summary-icon {
    color: var(--a-good);
}
.en-summary-icon svg {
    width: 24px;
    height: 24px;
}
.en-summary strong {
    display: block;
    font-size: 15px;
    color: var(--a-ink);
}
.en-summary span {
    font-size: 13px;
    color: var(--a-ink-2);
}

.en-tabs {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-bottom: 14px;
}
.en-tab {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 999px;
    border: 1px solid var(--a-line);
    background: var(--a-surface);
    font-size: 13px;
    font-weight: 800;
    color: var(--a-ink-2);
    text-decoration: none;
    transition:
        background-color 0.15s,
        border-color 0.15s;
}
.en-tab:hover {
    border-color: var(--a-line-strong);
}
.en-tab.on {
    background: var(--a-ink);
    border-color: var(--a-ink);
    color: var(--a-surface);
}
.en-n {
    min-width: 22px;
    padding: 1px 7px;
    border-radius: 999px;
    font-size: 11.5px;
    text-align: center;
    background: var(--a-surface-2);
    color: var(--a-muted);
}
.en-tab.on .en-n {
    background: rgba(255, 255, 255, 0.18);
    color: inherit;
}

.en-empty {
    display: grid;
    justify-items: center;
    gap: 6px;
    padding: 48px 20px;
    text-align: center;
    color: var(--a-muted);
}
.en-empty svg {
    width: 52px;
    height: 52px;
    color: var(--a-pink);
}
.en-empty strong {
    font-size: 16px;
    color: var(--a-ink);
}
.en-empty p {
    margin: 0;
    max-width: 380px;
}

/* Two-pane inbox */
.en-grid {
    display: grid;
    grid-template-columns: 340px 1fr;
    gap: 16px;
    align-items: start;
}
.en-list {
    max-height: 72vh;
    overflow-y: auto;
}
.en-item {
    display: flex;
    gap: 12px;
    width: 100%;
    padding: 14px 16px;
    border: 0;
    border-bottom: 1px solid var(--a-line);
    background: transparent;
    font: inherit;
    text-align: left;
    color: inherit;
    cursor: pointer;
    transition: background-color 0.15s;
}
.en-item:last-child {
    border-bottom: 0;
}
.en-item:hover {
    background: var(--a-surface-2);
}
.en-item.on {
    background: var(--a-pink-soft);
    box-shadow: inset 3px 0 0 var(--a-pink);
}
.en-avatar {
    flex: none;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    font-size: 13px;
    font-weight: 800;
    color: var(--a-pink-ink);
    background: var(--a-pink-soft);
}
.en-item.on .en-avatar {
    background: var(--a-surface);
}
.en-avatar.big {
    width: 54px;
    height: 54px;
    font-size: 17px;
    color: #fff;
    background: linear-gradient(135deg, var(--a-pink), #ff7bb8);
}
.en-item-main {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 3px;
    min-width: 0;
    flex: 1;
}
.en-item-top {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
}
.en-item-top strong {
    font-size: 14px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--a-ink);
    font-weight: 700;
}
.en-item.unread .en-item-top strong {
    font-weight: 900;
}
.en-item-top time {
    flex: none;
    font-size: 11.5px;
    color: var(--a-muted);
}
.en-item-snippet {
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 12.5px;
    color: var(--a-muted);
}

.en-detail {
    display: flex;
    flex-direction: column;
    gap: 22px;
    padding: 24px;
}
.en-back {
    display: none;
    align-items: center;
    gap: 6px;
    align-self: flex-start;
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    font-weight: 800;
    color: var(--a-pink);
    cursor: pointer;
}
.en-detail-head {
    display: flex;
    align-items: center;
    gap: 14px;
}
.en-detail-head > div {
    flex: 1;
    min-width: 0;
}
.en-detail-head h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 800;
    color: var(--a-ink);
}
.en-detail-head p {
    margin: 2px 0 0;
    font-size: 13px;
    color: var(--a-muted);
}
.en-label {
    display: block;
    margin-bottom: 8px;
    font-size: 11.5px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--a-muted);
}
.en-message {
    margin: 0;
    padding: 16px 18px;
    border-radius: 14px;
    border-left: 4px solid var(--a-yellow);
    background: var(--a-surface-2);
    font-size: 15px;
    line-height: 1.6;
    white-space: pre-line;
    color: var(--a-ink);
}
.en-contact {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 28px;
    margin: 0;
}
.en-contact dt {
    font-size: 12px;
    color: var(--a-muted);
}
.en-contact dd {
    margin: 1px 0 0;
    font-size: 14px;
    font-weight: 700;
    color: var(--a-ink);
    word-break: break-all;
}
.en-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
}
.en-hint {
    margin: 8px 0 0;
    font-size: 12.5px;
    color: var(--a-muted);
}

.en-steps {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
}
.en-step {
    display: flex;
    flex-direction: column;
    gap: 3px;
    padding: 12px 14px;
    text-align: left;
    border: 1.5px solid var(--a-line);
    border-radius: 14px;
    background: var(--a-surface);
    font: inherit;
    color: var(--a-ink);
    cursor: pointer;
    transition:
        border-color 0.15s,
        background-color 0.15s;
}
.en-step:hover {
    border-color: var(--a-line-strong);
}
.en-step strong {
    font-size: 13.5px;
}
.en-step small {
    font-size: 11.5px;
    line-height: 1.35;
    color: var(--a-muted);
}
.en-step.on.t-new {
    border-color: var(--a-pink);
    background: var(--a-pink-soft);
}
.en-step.on.t-replied {
    border-color: var(--a-good);
    background: var(--a-good-soft);
}
.en-step.on.t-closed {
    border-color: var(--a-ink-2);
    background: var(--a-surface-2);
}
.en-foot {
    display: flex;
    justify-content: flex-end;
    padding-top: 6px;
    border-top: 1px solid var(--a-line);
}

@media (max-width: 900px) {
    .en-grid {
        grid-template-columns: 1fr;
    }
    .en-grid.detail .en-list {
        display: none;
    }
    .en-grid:not(.detail) .en-detail {
        display: none;
    }
    .en-back {
        display: inline-flex;
    }
    .en-steps {
        grid-template-columns: 1fr;
    }
    .en-list {
        max-height: none;
    }
}

.en-booked {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-top: 2px;
    font-size: 11.5px;
    font-weight: 800;
    color: var(--a-good);
}
.en-booked svg {
    width: 13px;
    height: 13px;
}
.en-booked-btn {
    border-color: var(--a-good);
    background: var(--a-good-soft);
    color: var(--a-good);
}
</style>
