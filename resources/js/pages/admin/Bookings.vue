<script setup lang="ts">
import { Head, Link, router } from '@inertiajs/vue3';
import { ref } from 'vue';
import { PhMagnifyingGlass } from '@phosphor-icons/vue';
import BookingDrawer from '@/components/admin/BookingDrawer.vue';
import {
    fmtDate,
    lessonLabel,
    platformLabel,
    relativeDay,
    STATUS,
    statusOf,
} from '@/lib/admin';

const props = defineProps<{
    bookings: Array<Record<string, any>>;
    filters: { status: string | null; when: string; q: string };
    counts: Record<string, number>;
}>();

const q = ref(props.filters.q);
const selected = ref<Record<string, any> | null>(null);

const visit = (patch: Record<string, string | null>) => {
    const params = {
        status: props.filters.status,
        when: props.filters.when,
        q: q.value,
        ...patch,
    };
    router.get(
        '/coach/bookings',
        Object.fromEntries(Object.entries(params).filter(([, v]) => v)),
        { preserveState: true, preserveScroll: true, replace: true },
    );
};

let t: ReturnType<typeof setTimeout> | undefined;
const onSearch = () => {
    clearTimeout(t);
    t = setTimeout(() => visit({ q: q.value }), 300);
};

const quickStatus = (b: Record<string, any>, status: string) =>
    router.put(`/admin/bookings/${b.id}`, { status }, { preserveScroll: true });
</script>

<template>
    <Head title="Bookings" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Schedule</span>
            <h1 class="a-title">Bookings</h1>
            <p class="a-sub">
                Consultations and lessons booked from the website or added by
                you. Click a row for details.
            </p>
        </div>
        <div class="a-head-actions">
            <Link href="/coach/calendar" class="a-btn">Calendar view</Link>
            <Link href="/coach/calendar?new=1" class="a-btn primary"
                >+ Add lesson</Link
            >
        </div>
    </div>

    <div class="a-toolbar">
        <div class="a-seg">
            <button
                v-for="w in ['upcoming', 'past', 'all']"
                :key="w"
                type="button"
                :class="{ 'is-on': filters.when === w }"
                @click="visit({ when: w })"
            >
                {{ w[0].toUpperCase() + w.slice(1) }}
            </button>
        </div>
        <div class="a-seg">
            <button
                type="button"
                :class="{ 'is-on': !filters.status }"
                @click="visit({ status: null })"
            >
                Any status
            </button>
            <button
                v-for="(s, key) in {
                    pending: STATUS.pending,
                    confirmed: STATUS.confirmed,
                    completed: STATUS.completed,
                    cancelled: STATUS.cancelled,
                }"
                :key="key"
                type="button"
                :class="{ 'is-on': filters.status === key }"
                @click="visit({ status: key })"
            >
                {{ s.label }} <span class="n">{{ counts[key] || 0 }}</span>
            </button>
        </div>
        <label class="a-search">
            <PhMagnifyingGlass />
            <span class="sr-only-a">Search bookings</span>
            <input
                v-model="q"
                class="a-input"
                placeholder="Search name, email, phone"
                @input="onSearch"
            />
        </label>
    </div>

    <section class="a-card flush">
        <div class="a-table-wrap">
            <table class="a-table">
                <thead>
                    <tr>
                        <th>Date & time</th>
                        <th>Student</th>
                        <th>Lesson</th>
                        <th>Platform</th>
                        <th>Status</th>
                        <th><span class="sr-only-a">Actions</span></th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-if="!bookings.length">
                        <td colspan="6">
                            <div class="a-empty">
                                <strong>No bookings match</strong>Try another
                                filter.
                            </div>
                        </td>
                    </tr>
                    <tr
                        v-for="b in bookings"
                        :key="b.id"
                        class="is-link"
                        tabindex="0"
                        @click="selected = b"
                        @keydown.enter="selected = b"
                    >
                        <td>
                            <span class="a-strong">{{
                                fmtDate(b.booking_date, {
                                    weekday: 'short',
                                    day: 'numeric',
                                    month: 'short',
                                })
                            }}</span>
                            <div class="a-dim">
                                {{ b.time_slot }} ·
                                {{ relativeDay(b.booking_date) }}
                            </div>
                        </td>
                        <td>
                            <span class="a-strong">{{ b.student_name }}</span>
                            <div class="a-dim">{{ b.student_email }}</div>
                        </td>
                        <td>
                            {{ lessonLabel(b.lesson_type) }}
                            <div class="a-dim">{{ b.english_level }}</div>
                        </td>
                        <td>{{ platformLabel(b.platform) }}</td>
                        <td>
                            <span
                                class="a-pill"
                                :class="statusOf(b.status).tone"
                                >{{ statusOf(b.status).label }}</span
                            >
                        </td>
                        <td class="num" @click.stop>
                            <button
                                v-if="b.status === 'pending'"
                                type="button"
                                class="a-btn primary sm"
                                @click="quickStatus(b, 'confirmed')"
                            >
                                Confirm
                            </button>
                            <button
                                v-else-if="b.status === 'confirmed'"
                                type="button"
                                class="a-btn yellow sm"
                                @click="quickStatus(b, 'completed')"
                            >
                                Done
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </section>

    <BookingDrawer :booking="selected" @close="selected = null" />
</template>
