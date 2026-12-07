<script setup lang="ts">
import { Head, Link, router } from '@inertiajs/vue3';
import { ref } from 'vue';
import { PhEnvelope, PhTrash, PhWhatsappLogo } from '@phosphor-icons/vue';
import { fmtDateTime } from '@/lib/admin';

const props = defineProps<{
    enquiries: Array<Record<string, any>>;
    counts: Record<string, number>;
    filters: { status: string | null };
}>();

const TOPICS: Record<string, string> = {
    lessons: 'Lessons & packages',
    business: 'Company training',
    other: 'Something else',
};
const STATUS: Record<string, { label: string; tone: string }> = {
    new: { label: 'New', tone: 'pink' },
    replied: { label: 'Replied', tone: 'good' },
    closed: { label: 'Closed', tone: '' },
};

const open = ref<number | null>(props.enquiries[0]?.id ?? null);
const setStatus = (e: Record<string, any>, status: string) =>
    router.put(
        `/coach/enquiries/${e.id}`,
        { status },
        { preserveScroll: true },
    );
const remove = (e: Record<string, any>) => {
    if (confirm(`Delete the enquiry from ${e.name}?`))
        router.delete(`/coach/enquiries/${e.id}`, { preserveScroll: true });
};
const replyMail = (e: Record<string, any>) =>
    `mailto:${e.email}?subject=${encodeURIComponent('Re: your English Mama enquiry')}&body=${encodeURIComponent(`Hi ${String(e.name).split(' ')[0]},\n\n`)}`;
const waLink = (e: Record<string, any>) =>
    `https://wa.me/${String(e.phone || '').replace(/\D/g, '')}`;
const total = Object.values(props.counts).reduce((a, b) => a + Number(b), 0);
</script>

<template>
    <Head title="Enquiries" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Leads</span>
            <h1 class="a-title">Enquiries</h1>
            <p class="a-sub">
                Messages sent from the Contact page. Reply by email or WhatsApp,
                then mark them as replied.
            </p>
        </div>
    </div>

    <div class="a-toolbar">
        <div class="a-seg" role="tablist">
            <Link href="/coach/enquiries" :class="{ 'is-on': !filters.status }"
                >All <span class="n">{{ total }}</span></Link
            >
            <Link
                v-for="(s, key) in STATUS"
                :key="key"
                :href="`/coach/enquiries?status=${key}`"
                :class="{ 'is-on': filters.status === key }"
            >
                {{ s.label }} <span class="n">{{ counts[key] || 0 }}</span>
            </Link>
        </div>
    </div>

    <section class="a-card flush">
        <div v-if="!enquiries.length" class="a-empty">
            <strong>No enquiries here</strong>New messages from the Contact page
            appear here.
        </div>
        <div v-else class="a-list" style="padding: 0 20px">
            <article
                v-for="e in enquiries"
                :key="e.id"
                class="a-list-row"
                style="display: block; padding: 16px 0"
            >
                <button
                    type="button"
                    style="
                        all: unset;
                        display: flex;
                        gap: 12px;
                        width: 100%;
                        cursor: pointer;
                        align-items: center;
                    "
                    :aria-expanded="open === e.id"
                    @click="open = open === e.id ? null : e.id"
                >
                    <span
                        class="a-avatar"
                        :class="{ alt: e.channel === 'whatsapp' }"
                        ><PhWhatsappLogo
                            v-if="e.channel === 'whatsapp'" /><PhEnvelope
                            v-else
                    /></span>
                    <span class="grow" style="min-width: 0">
                        <span class="a-strong">{{ e.name }}</span>
                        <span class="a-dim" style="display: block"
                            >{{ TOPICS[e.topic] || e.topic }} ·
                            {{ fmtDateTime(e.created_at) }}</span
                        >
                    </span>
                    <span class="a-pill" :class="STATUS[e.status]?.tone">{{
                        STATUS[e.status]?.label || e.status
                    }}</span>
                </button>
                <div v-if="open === e.id" style="margin: 12px 0 0 48px">
                    <p style="white-space: pre-line; margin: 0 0 10px">
                        {{ e.message }}
                    </p>
                    <p class="a-dim" style="margin: 0 0 12px">
                        {{ e.email
                        }}<template v-if="e.phone"> · {{ e.phone }}</template>
                    </p>
                    <div style="display: flex; gap: 8px; flex-wrap: wrap">
                        <a
                            :href="replyMail(e)"
                            class="a-btn primary sm"
                            @click="setStatus(e, 'replied')"
                            ><PhEnvelope /> Reply by email</a
                        >
                        <a
                            v-if="e.phone"
                            :href="waLink(e)"
                            target="_blank"
                            rel="noopener"
                            class="a-btn yellow sm"
                            ><PhWhatsappLogo /> WhatsApp</a
                        >
                        <button
                            v-if="e.status !== 'replied'"
                            type="button"
                            class="a-btn sm"
                            @click="setStatus(e, 'replied')"
                        >
                            Mark replied
                        </button>
                        <button
                            v-if="e.status !== 'closed'"
                            type="button"
                            class="a-btn sm"
                            @click="setStatus(e, 'closed')"
                        >
                            Close
                        </button>
                        <button
                            v-if="e.status !== 'new'"
                            type="button"
                            class="a-btn ghost sm"
                            @click="setStatus(e, 'new')"
                        >
                            Mark as new
                        </button>
                        <button
                            type="button"
                            class="a-btn danger sm"
                            @click="remove(e)"
                        >
                            <PhTrash /> Delete
                        </button>
                    </div>
                </div>
            </article>
        </div>
    </section>
</template>
