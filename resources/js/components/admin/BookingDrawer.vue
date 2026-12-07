<script setup lang="ts">
/** Booking details + quick actions, shared by the Calendar and Bookings pages. */
import { Link, router } from '@inertiajs/vue3';
import { ref, watch } from 'vue';
import { PhEnvelope, PhPhone, PhVideoCamera } from '@phosphor-icons/vue';
import AdmModal from '@/components/admin/AdmModal.vue';
import {
    fmtDate,
    lessonLabel,
    platformLabel,
    statusOf,
    studentUrl,
} from '@/lib/admin';

const props = defineProps<{ booking: Record<string, any> | null }>();
const emit = defineEmits<{ close: [] }>();

const link = ref('');
const notes = ref('');
watch(
    () => props.booking,
    (b) => {
        link.value = b?.meeting_link ?? '';
        notes.value = b?.notes ?? '';
    },
    { immediate: true },
);

const save = (data: Record<string, string | null>, close = false) => {
    if (!props.booking) return;
    router.put(`/admin/bookings/${props.booking.id}`, data, {
        preserveScroll: true,
        onSuccess: () => close && emit('close'),
    });
};

// window.confirm isn't reachable from the template, so keep it in a function
const cancelLesson = () => {
    if (window.confirm('Cancel this lesson?'))
        save({ status: 'cancelled' }, true);
};
</script>

<template>
    <AdmModal
        :open="!!booking"
        :title="booking ? booking.student_name : ''"
        @close="emit('close')"
    >
        <template v-if="booking">
            <div
                style="
                    display: flex;
                    gap: 8px;
                    flex-wrap: wrap;
                    margin-bottom: 14px;
                "
            >
                <span class="a-pill" :class="statusOf(booking.status).tone">{{
                    statusOf(booking.status).label
                }}</span>
                <span class="a-pill yellow">{{
                    lessonLabel(booking.lesson_type)
                }}</span>
                <span class="a-pill">{{
                    platformLabel(booking.platform)
                }}</span>
            </div>

            <dl
                style="
                    display: grid;
                    grid-template-columns: 110px 1fr;
                    gap: 8px 12px;
                    margin: 0 0 16px;
                "
            >
                <dt class="a-dim">When</dt>
                <dd style="margin: 0" class="a-strong">
                    {{
                        fmtDate(booking.booking_date, {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                        })
                    }}
                    · {{ booking.time_slot }}
                </dd>
                <dt class="a-dim">Time zone</dt>
                <dd style="margin: 0">{{ booking.timezone }}</dd>
                <dt class="a-dim">Level</dt>
                <dd style="margin: 0">{{ booking.english_level }}</dd>
                <dt class="a-dim">Contact</dt>
                <dd style="margin: 0; display: grid; gap: 2px">
                    <a
                        :href="`mailto:${booking.student_email}`"
                        class="a-link-btn"
                        ><PhEnvelope /> {{ booking.student_email }}</a
                    >
                    <a
                        v-if="booking.student_phone"
                        :href="`tel:${booking.student_phone}`"
                        class="a-link-btn"
                        ><PhPhone /> {{ booking.student_phone }}</a
                    >
                </dd>
            </dl>

            <div class="a-form">
                <div class="a-field">
                    <label class="a-label" for="bd-link"
                        >Zoom / Google Meet link</label
                    >
                    <div style="display: flex; gap: 8px">
                        <input
                            id="bd-link"
                            v-model="link"
                            class="a-input"
                            placeholder="https://zoom.us/j/…"
                        />
                        <button
                            type="button"
                            class="a-btn"
                            @click="save({ meeting_link: link })"
                        >
                            Save
                        </button>
                    </div>
                </div>
                <div class="a-field">
                    <label class="a-label" for="bd-notes">Notes</label>
                    <textarea
                        id="bd-notes"
                        v-model="notes"
                        class="a-input"
                        rows="3"
                        placeholder="Goals, topics, anything to remember…"
                    ></textarea>
                    <div>
                        <button
                            type="button"
                            class="a-btn sm"
                            @click="save({ notes })"
                        >
                            Save notes
                        </button>
                    </div>
                </div>
            </div>
        </template>

        <template v-if="booking" #foot>
            <Link
                :href="studentUrl(String(booking.student_email).toLowerCase())"
                class="a-btn ghost"
                style="margin-right: auto"
                >Student profile →</Link
            >
            <a
                v-if="booking.meeting_link"
                :href="booking.meeting_link"
                target="_blank"
                rel="noopener"
                class="a-btn"
                ><PhVideoCamera /> Join</a
            >
            <button
                v-if="booking.status === 'pending'"
                type="button"
                class="a-btn primary"
                @click="save({ status: 'confirmed' }, true)"
            >
                Confirm
            </button>
            <button
                v-if="['pending', 'confirmed'].includes(booking.status)"
                type="button"
                class="a-btn yellow"
                @click="save({ status: 'completed' }, true)"
            >
                Mark completed
            </button>
            <button
                v-if="booking.status !== 'cancelled'"
                type="button"
                class="a-btn danger"
                @click="cancelLesson"
            >
                Cancel lesson
            </button>
        </template>
    </AdmModal>
</template>
