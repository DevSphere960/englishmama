<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { PhX } from '@phosphor-icons/vue';

const props = defineProps<{
    open: boolean;
    title: string;
    wide?: boolean;
    xl?: boolean;
}>();
const emit = defineEmits<{ close: [] }>();

const panel = ref<HTMLElement | null>(null);
let lastFocus: HTMLElement | null = null;

const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') emit('close');
};

watch(
    () => props.open,
    async (open) => {
        if (typeof document === 'undefined') return;
        if (open) {
            lastFocus = document.activeElement as HTMLElement | null;
            document.addEventListener('keydown', onKey);
            document.body.style.overflow = 'hidden';
            await nextTick();
            panel.value
                ?.querySelector<HTMLElement>(
                    'input, select, textarea, button:not(.a-modal-close)',
                )
                ?.focus();
        } else {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = '';
            lastFocus?.focus?.();
        }
    },
    { immediate: true },
);

onBeforeUnmount(() => {
    if (typeof document === 'undefined') return;
    document.removeEventListener('keydown', onKey);
    document.body.style.overflow = '';
});
</script>

<template>
    <Teleport to="body">
        <div
            v-if="open"
            class="a-modal-backdrop adm-portal"
            @mousedown.self="emit('close')"
        >
            <div
                ref="panel"
                class="a-modal"
                :class="{ wide, xl }"
                role="dialog"
                aria-modal="true"
                :aria-label="title"
            >
                <div class="a-modal-head">
                    <h2>{{ title }}</h2>
                    <button
                        type="button"
                        class="a-btn ghost icon sm a-modal-close"
                        aria-label="Close"
                        @click="emit('close')"
                    >
                        <PhX weight="bold" />
                    </button>
                </div>
                <div class="a-modal-body">
                    <slot />
                </div>
                <div v-if="$slots.foot" class="a-modal-foot">
                    <slot name="foot" />
                </div>
            </div>
        </div>
    </Teleport>
</template>
