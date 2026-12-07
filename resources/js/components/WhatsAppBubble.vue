<script setup>
import { ref } from 'vue';
import { PhX as X } from '@phosphor-icons/vue';
import { useTranslations } from '../composables/useTranslations';
import BrandIcon from './BrandIcon.vue';

const { locale } = useTranslations();
const isOpen = ref(false);

const openWhatsApp = () => {
    const phone = '447700900077';
    const text =
        locale.value === 'pl'
            ? 'Cześć English Mama! Chciał(a)bym zapytać o lekcje angielskiego i przełamywanie bariery językowej.'
            : 'Hi English Mama! I would like to ask about your English lessons and free consultation.';
    window.open(
        `https://wa.me/${phone}?text=${encodeURIComponent(text)}`,
        '_blank',
        'noopener',
    );
};
</script>

<template>
    <div class="whatsapp-floating-wrap">
        <!-- Popover quick preview -->
        <transition name="wa-pop">
            <div
                v-if="isOpen"
                class="whatsapp-popover"
                role="dialog"
                aria-label="WhatsApp chat"
            >
                <div class="whatsapp-popover-header">
                    <div class="popover-avatar">
                        <img
                            src="/images/coach-avatar.jpg"
                            alt="Mama Asia"
                            width="40"
                            height="40"
                            loading="lazy"
                            decoding="async"
                        />
                        <span class="online-indicator"></span>
                    </div>
                    <div>
                        <strong>Mama Asia</strong>
                        <small>{{
                            locale === 'pl'
                                ? 'Lektorka angielskiego · WhatsApp'
                                : 'English coach · WhatsApp'
                        }}</small>
                    </div>
                    <button
                        class="popover-close"
                        type="button"
                        :aria-label="locale === 'pl' ? 'Zamknij' : 'Close'"
                        @click="isOpen = false"
                    >
                        <X />
                    </button>
                </div>
                <div class="whatsapp-popover-body">
                    <p v-if="locale === 'pl'">
                        Cześć! Masz pytanie o pakiety lekcji, terminy lub
                        darmową konsultację? Napisz do mnie bezpośrednio na
                        WhatsApp!
                    </p>
                    <p v-else>
                        Hi there! Have a quick question about lesson packages or
                        booking your free trial? Chat with me directly on
                        WhatsApp!
                    </p>
                </div>
                <button
                    class="whatsapp-launch-btn"
                    type="button"
                    @click="openWhatsApp"
                >
                    {{
                        locale === 'pl'
                            ? 'Otwórz WhatsApp'
                            : 'Open WhatsApp chat'
                    }}
                </button>
            </div>
        </transition>

        <!-- Floating Bubble Trigger -->
        <button
            class="whatsapp-bubble-btn"
            type="button"
            aria-label="Chat with English Mama on WhatsApp"
            :aria-expanded="isOpen"
            @click="isOpen = !isOpen"
        >
            <span v-if="!isOpen" class="wa-badge">1</span>
            <span class="wa-logo"><BrandIcon name="whatsapp" /></span>
        </button>
    </div>
</template>

<style scoped>
.whatsapp-floating-wrap {
    position: fixed;
    bottom: calc(20px + env(safe-area-inset-bottom, 0px));
    right: calc(16px + env(safe-area-inset-right, 0px));
    z-index: 990;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
}

.whatsapp-bubble-btn {
    background: var(--whatsapp);
    color: white;
    border: 0;
    border-radius: 50px;
    padding: 12px 18px 12px 14px;
    font-size: 13px;
    font-weight: 900;
    cursor: pointer;
    box-shadow: 0 8px 24px rgba(15, 125, 66, 0.35);
    display: flex;
    align-items: center;
    gap: 8px;
    transition:
        transform 0.25s,
        box-shadow 0.25s;
    position: relative;
}

.whatsapp-bubble-btn:hover {
    transform: translateY(-4px);
    box-shadow: 0 14px 32px rgba(15, 125, 66, 0.45);
}

/* soft attention ring */
.whatsapp-bubble-btn::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: 0 0 0 0 rgba(15, 125, 66, 0.45);
    animation: wa-ring 2.6s ease-out 2s infinite;
    pointer-events: none;
}

@keyframes wa-ring {
    70%,
    100% {
        box-shadow: 0 0 0 14px rgba(15, 125, 66, 0);
    }
}

.wa-badge {
    position: absolute;
    top: -4px;
    right: -4px;
    background: var(--pink);
    color: white;
    font-size: 10px;
    font-weight: 800;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    border: 2px solid white;
}

.wa-logo {
    display: inline-flex;
    font-size: 28px;
}

/* round, icon-only launcher */
.whatsapp-bubble-btn {
    width: 60px;
    height: 60px;
    padding: 0 !important;
    border-radius: 50% !important;
    justify-content: center;
}

.whatsapp-popover {
    width: min(310px, calc(100vw - 32px));
    background: white;
    border-radius: 20px;
    padding: 16px;
    box-shadow: var(--shadow-lg);
    margin-bottom: 12px;
    border: 1px solid var(--line);
    transform-origin: bottom right;
}

.wa-pop-enter-active,
.wa-pop-leave-active {
    transition:
        opacity 0.25s,
        transform 0.35s var(--ease-spring);
}

.wa-pop-enter-from,
.wa-pop-leave-to {
    opacity: 0;
    transform: translateY(10px) scale(0.95);
}

.whatsapp-popover-header {
    display: flex;
    align-items: center;
    gap: 10px;
    border-bottom: 1px solid #f2ebf0;
    padding-bottom: 10px;
}

.popover-avatar {
    position: relative;
    width: 40px;
    height: 40px;
    flex-shrink: 0;
}

.popover-avatar img {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
}

.online-indicator {
    position: absolute;
    bottom: 0;
    right: 0;
    width: 10px;
    height: 10px;
    background: #22c55e;
    border-radius: 50%;
    border: 2px solid white;
}

.whatsapp-popover-header strong {
    display: block;
    font-size: 13px;
    color: #17151b;
}

.whatsapp-popover-header small {
    font-size: 11px;
    color: var(--muted);
    font-weight: 600;
}

.popover-close {
    margin-left: auto;
    border: 0;
    background: var(--surface);
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 14px;
    cursor: pointer;
    color: var(--muted);
    flex-shrink: 0;
}

.popover-close:hover {
    color: var(--ink);
}

.whatsapp-popover-body {
    padding: 12px 0;
}

.whatsapp-popover-body p {
    font-size: 13px;
    line-height: 1.5;
    color: var(--ink-2);
    background: var(--surface);
    border-radius: 4px 14px 14px 14px;
    padding: 10px 12px;
    margin: 0;
}

.whatsapp-launch-btn {
    width: 100%;
    background: var(--whatsapp);
    color: white;
    border: 0;
    border-radius: 20px;
    padding: 10px;
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    transition: background 0.2s;
}

.whatsapp-launch-btn:hover {
    background: #0b6334;
}
</style>
