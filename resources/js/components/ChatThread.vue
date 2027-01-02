<script setup lang="ts">
/**
 * One private conversation, used by both the student and the coach.
 * New messages arrive by themselves (checked every 8 seconds while the page is visible).
 */
import { router, useForm } from '@inertiajs/vue3';
import { PhPaperPlaneRight } from '@phosphor-icons/vue';
import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
} from 'vue';

type Msg = {
    id: number;
    mine: boolean;
    body: string;
    at: string;
    read: boolean;
};
const props = withDefaults(
    defineProps<{
        messages: Msg[];
        url: string;
        reload: string[];
        pl?: boolean;
        empty: string;
    }>(),
    { pl: false },
);
const L = (en: string, pl: string) => (props.pl ? pl : en);
const loc = computed(() => (props.pl ? 'pl-PL' : 'en-GB'));

const box = ref<HTMLElement | null>(null);
const form = useForm({ body: '' });
const toEnd = async () => {
    await nextTick();
    if (box.value) box.value.scrollTop = box.value.scrollHeight;
};
const send = () => {
    if (!form.body.trim() || form.processing) return;
    form.post(props.url, {
        preserveScroll: true,
        preserveState: true,
        onSuccess: () => form.reset(),
    });
};
const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        send();
    }
};

const markRead = () => {
    if (
        document.visibilityState === 'visible' &&
        props.messages.some((m) => !m.mine && !m.read)
    ) {
        router.post(
            `${props.url}/read`,
            {},
            { preserveScroll: true, preserveState: true, showProgress: false },
        );
    }
};
let timer: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
    toEnd();
    markRead();
    timer = setInterval(() => {
        if (document.visibilityState === 'visible' && !form.processing) {
            router.reload({ only: props.reload, showProgress: false });
        }
    }, 8000);
});
onBeforeUnmount(() => clearInterval(timer));
watch(
    () => props.messages.at(-1)?.id,
    () => {
        toEnd();
        markRead();
    },
);

const dayOf = (iso: string) => new Date(iso).toDateString();
const dayLabel = (iso: string) =>
    dayOf(iso) === new Date().toDateString()
        ? L('Today', 'Dzisiaj')
        : new Date(iso).toLocaleDateString(loc.value, {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
          });
const time = (iso: string) =>
    new Date(iso).toLocaleTimeString(loc.value, {
        hour: '2-digit',
        minute: '2-digit',
    });
</script>

<template>
    <div class="ct">
        <div
            ref="box"
            class="ct-box"
            role="log"
            :aria-label="L('Conversation', 'Rozmowa')"
            tabindex="0"
        >
            <p v-if="!messages.length" class="ct-empty">{{ empty }}</p>
            <template v-for="(m, i) in messages" :key="m.id">
                <div
                    v-if="!i || dayOf(messages[i - 1].at) !== dayOf(m.at)"
                    class="ct-day"
                >
                    {{ dayLabel(m.at) }}
                </div>
                <div class="ct-msg" :class="{ mine: m.mine }">
                    <p>{{ m.body }}</p>
                    <small
                        >{{ time(m.at)
                        }}<template v-if="m.mine">
                            ·
                            {{
                                m.read
                                    ? L('Read', 'Przeczytane')
                                    : L('Sent', 'Wysłane')
                            }}</template
                        ></small
                    >
                </div>
            </template>
        </div>
        <form class="ct-form" @submit.prevent="send">
            <textarea
                v-model="form.body"
                rows="2"
                maxlength="3000"
                class="a-input"
                :placeholder="L('Write a message…', 'Napisz wiadomość…')"
                :aria-label="L('Your message', 'Twoja wiadomość')"
                @keydown="onKey"
            ></textarea>
            <button
                type="submit"
                class="a-btn primary"
                :disabled="form.processing || !form.body.trim()"
            >
                <PhPaperPlaneRight weight="fill" /> {{ L('Send', 'Wyślij') }}
            </button>
        </form>
        <span v-if="form.errors.body" class="a-error">{{
            form.errors.body
        }}</span>
    </div>
</template>

<style scoped>
.ct {
    display: flex;
    flex-direction: column;
    min-height: 0;
    height: 100%;
}
.ct-box {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 18px;
}
.ct-empty {
    margin: auto;
    max-width: 36ch;
    text-align: center;
    color: #6b6573;
}
.ct-day {
    align-self: center;
    margin: 8px 0 2px;
    font-size: 12px;
    font-weight: 700;
    color: #6b6573;
}
.ct-msg {
    align-self: flex-start;
    max-width: min(78%, 620px);
}
.ct-msg.mine {
    align-self: flex-end;
    text-align: right;
}
.ct-msg p {
    margin: 0;
    padding: 10px 14px;
    border-radius: 16px 16px 16px 4px;
    background: #f3f0f5;
    color: #17151b;
    font-size: 15px;
    line-height: 1.5;
    text-align: left;
    white-space: pre-line;
    overflow-wrap: anywhere;
}
.ct-msg.mine p {
    border-radius: 16px 16px 4px 16px;
    background: #b0045f;
    color: #fff;
}
.ct-msg small {
    display: inline-block;
    margin-top: 3px;
    font-size: 12px;
    color: #6b6573;
}
.ct-form {
    display: flex;
    align-items: flex-end;
    gap: 10px;
    padding: 14px 18px;
    border-top: 1px solid #ece7f0;
}
.ct-form textarea {
    flex: 1;
    resize: none;
}
.ct > .a-error {
    padding: 0 18px 12px;
}
</style>
