<script setup>
import { usePage } from '@inertiajs/vue3';
import { ref, computed, defineAsyncComponent } from 'vue';
import {
    PhEnvelopeSimple,
    PhMapPin,
    PhClock,
    PhArrowUpRight,
    PhChatCircleDots,
    PhCalendarCheck,
} from '@phosphor-icons/vue';
import SiteHeader from '../components/SiteHeader.vue';
import SiteFooter from '../components/SiteFooter.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import SeoHead from '../components/SeoHead.vue';
import PageHero from '../components/PageHero.vue';
import BrandIcon from '../components/BrandIcon.vue';
import { useTranslations } from '../composables/useTranslations';
import '../../css/english-coach.css';

const CartDrawer = defineAsyncComponent(
    () => import('../components/CartDrawer.vue'),
);

defineProps({
    seo: Object,
    settings: Object,
});

const { locale } = useTranslations();
const L = (en, pl) => (locale.value === 'pl' ? pl : en);

// The address saved in Coach Studio > Settings
const EMAIL =
    usePage().props.siteSettings?.contact_email ||
    'support@englishmama.network';
const WHATSAPP = '447700900077';

const name = ref('');
const email = ref('');
const phone = ref('');
const topic = ref('lessons');
const message = ref('');
const error = ref('');
const handedOff = ref(false);

const topics = computed(() => [
    { id: 'lessons', label: L('Lessons & packages', 'Lekcje i pakiety') },
    { id: 'business', label: L('Company training', 'Szkolenia dla firm') },
    { id: 'other', label: L('Something else', 'Inny temat') },
]);

const composed = computed(() => {
    const t = topics.value.find((x) => x.id === topic.value)?.label;
    return [
        `${L('Topic', 'Temat')}: ${t}`,
        '',
        message.value.trim(),
        '',
        `— ${name.value.trim()}`,
        email.value.trim(),
        phone.value.trim(),
    ]
        .filter((line, i, arr) => !(line === '' && arr[i - 1] === ''))
        .join('\n');
});

const valid = () => {
    error.value = '';
    if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
        error.value = L(
            'Please fill in your name, email and message.',
            'Uzupełnij imię, email i wiadomość.',
        );
        return false;
    }
    return true;
};

// No server inbox exists yet: hand the message to the visitor's own email app / WhatsApp
// Save a copy for the coach's dashboard (Enquiries); never block the hand-off if it fails
const saveEnquiry = (channel) => {
    const token =
        document
            .querySelector('meta[name="csrf-token"]')
            ?.getAttribute('content') || '';
    fetch('/api/enquiries', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'X-CSRF-TOKEN': token,
        },
        body: JSON.stringify({
            name: name.value.trim(),
            email: email.value.trim(),
            phone: phone.value.trim() || null,
            topic: topic.value,
            message: message.value.trim(),
            channel,
        }),
        keepalive: true,
    }).catch(() => {});
};

const sendEmail = () => {
    if (!valid()) return;
    saveEnquiry('email');
    const subject = `${L('Enquiry from', 'Wiadomość od')} ${name.value.trim()}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(composed.value)}`;
    handedOff.value = true;
};

const sendWhatsApp = () => {
    if (!valid()) return;
    saveEnquiry('whatsapp');
    window.open(
        `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(composed.value)}`,
        '_blank',
        'noopener',
    );
    handedOff.value = true;
};
</script>

<template>
    <SeoHead
        :seo="seo"
        default-title="Contact English Mama | WhatsApp Chat & Direct Enquiries"
    />

    <div class="english-coach-page">
        <SiteHeader />

        <main>
            <PageHero
                :crumb="L('Contact', 'Kontakt')"
                :eyebrow="L('Say hello', 'Przywitaj się')"
                :title="L('Ready to speak', 'Gotowa mówić')"
                :highlight="L('fearless English?', 'odważnie po angielsku?')"
                :description="
                    L(
                        'Ask us anything about lessons, packages or company training. Write in Polish or English. We read every message.',
                        'Zapytaj o lekcje, pakiety lub szkolenia dla firm. Pisz po polsku lub angielsku. Czytamy każdą wiadomość.',
                    )
                "
            >
                <a
                    :href="`https://wa.me/${WHATSAPP}`"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="button button-primary hero-cta"
                >
                    <BrandIcon name="whatsapp" />
                    {{ L('Chat on WhatsApp Now', 'Napisz na WhatsApp teraz') }}
                </a>
                <a :href="`mailto:${EMAIL}`" class="button button-outline">
                    <PhEnvelopeSimple weight="bold" />
                    {{ L('Send an Email', 'Wyślij e-mail') }}
                </a>
            </PageHero>

            <!-- Why people write to us: quick reasons to get in touch -->
            <section class="section-wrap reasons">
                <ul>
                    <li>
                        <PhChatCircleDots weight="fill" />
                        {{
                            L(
                                'Not sure which package fits?',
                                'Nie wiesz, który pakiet wybrać?',
                            )
                        }}
                    </li>
                    <li>
                        <PhCalendarCheck weight="fill" />
                        {{
                            L(
                                'Need a different time?',
                                'Potrzebujesz innego terminu?',
                            )
                        }}
                    </li>
                    <li>
                        <PhEnvelopeSimple weight="fill" />
                        {{
                            L(
                                'Training for your team?',
                                'Szkolenie dla Twojego zespołu?',
                            )
                        }}
                    </li>
                </ul>
            </section>

            <section class="section-wrap contact-section">
                <span class="ct-bubble ct1" aria-hidden="true"></span>
                <span class="ct-bubble ct2" aria-hidden="true"></span>
                <div class="contact-grid">
                    <!-- Channels -->
                    <div class="channels">
                        <a
                            v-reveal
                            :href="`https://wa.me/${WHATSAPP}`"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="contact-card channel featured"
                        >
                            <span class="icon-chip is-dark"
                                ><BrandIcon name="whatsapp"
                            /></span>
                            <span class="fast-badge">{{
                                L('Fastest', 'Najszybciej')
                            }}</span>
                            <div class="channel-copy">
                                <strong>WhatsApp</strong>
                                <small>{{
                                    L(
                                        'Tap to chat with us right now',
                                        'Kliknij i napisz do nas od razu',
                                    )
                                }}</small>
                            </div>
                            <PhArrowUpRight
                                weight="bold"
                                class="channel-arrow"
                            />
                        </a>

                        <a
                            v-reveal="80"
                            :href="`mailto:${EMAIL}`"
                            class="contact-card channel"
                        >
                            <span class="icon-chip"><PhEnvelopeSimple /></span>
                            <div class="channel-copy">
                                <strong>Email</strong>
                                <small>{{ EMAIL }}</small>
                            </div>
                            <PhArrowUpRight
                                weight="bold"
                                class="channel-arrow"
                            />
                        </a>

                        <div v-reveal="160" class="contact-card channel static">
                            <span class="icon-chip"><PhMapPin /></span>
                            <div class="channel-copy">
                                <strong>{{
                                    L(
                                        'London, United Kingdom',
                                        'Londyn, Wielka Brytania',
                                    )
                                }}</strong>
                                <small>{{
                                    L(
                                        'Teaching online across Poland, the UK and Europe',
                                        'Lekcje online w Polsce, UK i Europie',
                                    )
                                }}</small>
                            </div>
                        </div>

                        <div v-reveal="240" class="contact-card channel static">
                            <span class="icon-chip"><PhClock /></span>
                            <div class="channel-copy">
                                <strong>{{
                                    L(
                                        'UK & Poland time zones',
                                        'Strefy czasowe UK i PL',
                                    )
                                }}</strong>
                                <small>{{
                                    L(
                                        'Morning, evening and weekend lessons',
                                        'Lekcje rano, wieczorem i w weekendy',
                                    )
                                }}</small>
                            </div>
                        </div>

                        <blockquote v-reveal="300" class="coach-note">
                            <img
                                src="/images/coach-avatar.jpg"
                                alt=""
                                width="48"
                                height="48"
                                loading="lazy"
                                decoding="async"
                                @error="$event.target.style.display = 'none'"
                            />
                            <div>
                                <p>
                                    “Nie wstydź się zapytać! Każdy z nas kiedyś
                                    zaczynał. Napisz po polsku lub po angielsku
                                    — zrobimy plan dopasowany do Ciebie.”
                                </p>
                                <cite>{{
                                    L(
                                        'Your English Mama coaches',
                                        'Twoje trenerki English Mama',
                                    )
                                }}</cite>
                            </div>
                        </blockquote>
                    </div>

                    <!-- Form -->
                    <div v-reveal="120" class="form-card">
                        <transition name="swap" mode="out-in">
                            <div v-if="handedOff" key="done" class="handoff">
                                <svg
                                    class="check"
                                    viewBox="0 0 52 52"
                                    aria-hidden="true"
                                >
                                    <circle cx="26" cy="26" r="24" />
                                    <path d="M15 27 l7 7 l15 -16" />
                                </svg>
                                <h3>
                                    {{ L('Almost there', 'Prawie gotowe') }}
                                </h3>
                                <p>
                                    {{
                                        L(
                                            'Your message has been opened in your email app or WhatsApp. Press send there and it will reach us directly.',
                                            'Wiadomość otworzyła się w Twojej poczcie lub WhatsApp. Kliknij tam „wyślij”, a trafi bezpośrednio do nas.',
                                        )
                                    }}
                                </p>
                                <button
                                    type="button"
                                    class="button button-outline"
                                    @click="handedOff = false"
                                >
                                    {{ L('Edit message', 'Edytuj wiadomość') }}
                                </button>
                            </div>

                            <form
                                v-else
                                key="form"
                                novalidate
                                @submit.prevent="sendEmail"
                            >
                                <span class="form-sticker" aria-hidden="true">{{
                                    L('We reply fast!', 'Odpowiadamy szybko!')
                                }}</span>
                                <h3>
                                    {{
                                        L('Send us a message', 'Napisz do nas')
                                    }}
                                </h3>
                                <p class="form-sub">
                                    {{
                                        L(
                                            'Choose a topic and tell us a little about your goals.',
                                            'Wybierz temat i napisz kilka słów o swoich celach.',
                                        )
                                    }}
                                </p>

                                <div
                                    class="topic-tabs"
                                    role="radiogroup"
                                    :aria-label="L('Topic', 'Temat')"
                                >
                                    <button
                                        v-for="tp in topics"
                                        :key="tp.id"
                                        type="button"
                                        role="radio"
                                        :aria-checked="topic === tp.id"
                                        :class="{ active: topic === tp.id }"
                                        @click="topic = tp.id"
                                    >
                                        {{ tp.label }}
                                    </button>
                                </div>

                                <div class="field-row">
                                    <label class="field">
                                        <span
                                            >{{ L('Name', 'Imię') }}
                                            <em>*</em></span
                                        >
                                        <input
                                            v-model="name"
                                            type="text"
                                            autocomplete="name"
                                            placeholder="Jan Kowalski"
                                            required
                                        />
                                    </label>
                                    <label class="field">
                                        <span>Email <em>*</em></span>
                                        <input
                                            v-model="email"
                                            type="email"
                                            autocomplete="email"
                                            placeholder="jan@example.pl"
                                            required
                                        />
                                    </label>
                                </div>
                                <label class="field">
                                    <span
                                        >{{
                                            L(
                                                'Phone / WhatsApp',
                                                'Telefon / WhatsApp',
                                            )
                                        }}
                                        <small
                                            >({{
                                                L('optional', 'opcjonalnie')
                                            }})</small
                                        ></span
                                    >
                                    <input
                                        v-model="phone"
                                        type="tel"
                                        autocomplete="tel"
                                        placeholder="+48 / +44"
                                    />
                                </label>
                                <label class="field">
                                    <span
                                        >{{ L('Message', 'Wiadomość') }}
                                        <em>*</em></span
                                    >
                                    <textarea
                                        v-model="message"
                                        rows="5"
                                        :placeholder="
                                            L(
                                                'How can I help you?',
                                                'W czym mogę pomóc?',
                                            )
                                        "
                                        required
                                    ></textarea>
                                </label>

                                <transition name="fade">
                                    <p
                                        v-if="error"
                                        class="form-error"
                                        role="alert"
                                    >
                                        {{ error }}
                                    </p>
                                </transition>

                                <div class="send-row">
                                    <button
                                        class="button button-primary"
                                        type="submit"
                                    >
                                        {{
                                            L(
                                                'Send by Email',
                                                'Wyślij e-mailem',
                                            )
                                        }}
                                    </button>
                                    <button
                                        class="button button-outline send-wa"
                                        type="button"
                                        @click="sendWhatsApp"
                                    >
                                        {{
                                            L(
                                                'Send on WhatsApp',
                                                'Wyślij przez WhatsApp',
                                            )
                                        }}
                                    </button>
                                </div>
                            </form>
                        </transition>
                    </div>
                </div>
            </section>
        </main>

        <!-- On phones: contact is always one tap away -->
        <div class="contact-bar">
            <a
                :href="`https://wa.me/${WHATSAPP}`"
                target="_blank"
                rel="noopener noreferrer"
                class="bar-wa"
            >
                <BrandIcon name="whatsapp" /> WhatsApp
            </a>
            <a :href="`mailto:${EMAIL}`" class="bar-mail">
                <PhEnvelopeSimple weight="bold" /> Email
            </a>
        </div>

        <CartDrawer />
        <WhatsAppBubble />
        <SiteFooter />
    </div>
</template>

<style scoped>
.contact-section {
    padding: 56px 0 96px;
}

.contact-grid {
    display: grid;
    grid-template-columns: 0.9fr 1.1fr;
    gap: 28px;
    align-items: start;
}

.channels {
    display: grid;
    gap: 12px;
}

.contact-card.channel {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 18px 20px;
    border-radius: 18px;
    background: #fff;
    border: 1px solid var(--line);
    transition:
        transform 0.4s var(--ease-out),
        box-shadow 0.4s var(--ease-out),
        border-color 0.3s;
}

.contact-card.channel:not(.static):hover {
    transform: translateY(-3px);
    box-shadow: var(--shadow);
    border-color: transparent;
}

.contact-card.static:hover .icon-chip {
    transform: none;
    background: linear-gradient(180deg, #ffffff 0%, #f6f3f5 100%);
    border-color: #ebe4e9;
}

.contact-card.static:hover .icon-chip svg {
    color: var(--pink);
}

.channel.featured {
    background: var(--ink);
    border-color: var(--ink);
    color: #fff;
}

.channel.featured small {
    color: rgba(255, 255, 255, 0.65);
}

.channel.featured .icon-chip.is-dark {
    background: var(--whatsapp);
    border-color: var(--whatsapp);
}

.channel.featured .icon-chip.is-dark svg {
    color: #fff;
}

.channel-copy {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    line-height: 1.35;
}

.channel-copy strong {
    font-size: 15px;
    font-weight: 800;
}

.channel-copy small {
    font-size: 13px;
    color: var(--muted);
    overflow-wrap: anywhere;
}

.channel-arrow {
    font-size: 16px;
    opacity: 0.5;
    transition:
        transform 0.35s var(--ease-out),
        opacity 0.25s;
}

.channel:hover .channel-arrow {
    opacity: 1;
    transform: translate(3px, -3px);
}

.coach-note {
    display: flex;
    gap: 14px;
    margin: 8px 0 0;
    padding: 20px;
    border-radius: 18px;
    background: var(--surface);
    border: 1px dashed #e3d8df;
}

.coach-note img {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
    border: 2px solid #fff;
    box-shadow: var(--shadow-sm);
}

.coach-note p {
    margin: 0 0 6px;
    font-size: 14px;
    line-height: 1.6;
    color: var(--ink-2);
}

.coach-note cite {
    font-style: normal;
    font-size: 13px;
    font-weight: 800;
    color: var(--pink);
}

/* Form */
.form-card {
    padding: 32px;
    border-radius: 24px;
    background: #fff;
    border: 1px solid var(--line);
    box-shadow: var(--shadow);
}

.form-card h3 {
    margin: 0;
    font-size: 22px;
    font-weight: 900;
    letter-spacing: -0.4px;
}

.form-sub {
    margin: 6px 0 20px;
    font-size: 14px;
    color: var(--muted);
}

.topic-tabs {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
    padding: 4px;
    margin-bottom: 20px;
    border-radius: 14px;
    background: var(--surface);
    border: 1px solid var(--line);
}

.topic-tabs button {
    padding: 10px 8px;
    border: 0;
    border-radius: 10px;
    background: none;
    font: inherit;
    font-size: 13px;
    font-weight: 800;
    color: var(--muted);
    cursor: pointer;
    transition:
        background-color 0.25s,
        color 0.25s,
        box-shadow 0.25s;
}

.topic-tabs button.active {
    background: #fff;
    color: var(--ink);
    box-shadow:
        0 1px 2px rgba(23, 21, 27, 0.08),
        0 4px 10px -4px rgba(23, 21, 27, 0.18);
}

.field-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0 14px;
}

.field {
    display: block;
    margin-bottom: 16px;
}

.field > span {
    display: block;
    margin-bottom: 7px;
    font-size: 12.5px;
    font-weight: 800;
    color: var(--ink-2);
}

.field em {
    font-style: normal;
    color: var(--pink);
}

.field small {
    font-weight: 600;
    color: var(--muted);
}

.field input,
.field textarea {
    width: 100%;
    padding: 12px 14px;
    border: 1.5px solid #e6dce3;
    border-radius: 12px;
    font-size: 14px;
    color: var(--ink);
    background: #fff;
    transition:
        border-color 0.2s,
        box-shadow 0.2s;
}

.field input:focus,
.field textarea:focus {
    outline: none;
    border-color: var(--pink);
    box-shadow: 0 0 0 4px rgba(224, 6, 122, 0.12);
}

.form-error {
    margin: 0 0 14px;
    padding: 10px 14px;
    border-radius: 10px;
    background: #fff1f1;
    color: #b42318;
    font-size: 13px;
    font-weight: 700;
}

.send-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
}

.send-row .button {
    flex: 1;
    padding: 14px 18px;
}

.handoff {
    text-align: center;
    padding: 24px 8px;
}

.handoff p {
    margin: 8px auto 22px;
    max-width: 400px;
    color: var(--muted);
    line-height: 1.6;
}

.check {
    width: 68px;
    height: 68px;
    margin-bottom: 10px;
}

.check circle {
    fill: none;
    stroke: var(--success);
    stroke-width: 3;
    stroke-dasharray: 152;
    stroke-dashoffset: 152;
    animation: draw 0.7s var(--ease-out) forwards;
}

.check path {
    fill: none;
    stroke: var(--success);
    stroke-width: 3.5;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 40;
    stroke-dashoffset: 40;
    animation: draw 0.45s var(--ease-out) 0.55s forwards;
}

@keyframes draw {
    to {
        stroke-dashoffset: 0;
    }
}

.swap-enter-active,
.swap-leave-active {
    transition:
        opacity 0.3s,
        transform 0.4s var(--ease-out);
}

.swap-enter-from,
.swap-leave-to {
    opacity: 0;
    transform: translateY(10px);
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.25s;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

@media (max-width: 900px) {
    .contact-grid {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 600px) {
    .form-card {
        padding: 22px 16px;
    }

    .field-row,
    .topic-tabs {
        grid-template-columns: 1fr;
    }
}

/* ===== Engagement redesign ===== */
.hero-cta svg {
    font-size: 18px;
}

.page-hero-actions .button svg,
.hero-cta svg {
    margin-right: 6px;
}

.reasons {
    margin-top: -36px;
    position: relative;
    z-index: 2;
}

.reasons ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
}

.reasons li {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    padding: 11px 18px;
    border-radius: 999px;
    background: #fff;
    border: 2px solid var(--ink);
    box-shadow: 0 4px 0 var(--ink);
    font-size: 13.5px;
    font-weight: 900;
    color: var(--ink);
}

.reasons li:nth-child(2) {
    background: var(--yellow);
    rotate: -1.5deg;
}

.reasons li:nth-child(1) {
    rotate: 1deg;
}

.reasons li svg {
    font-size: 20px;
    color: var(--pink);
}

.contact-section {
    position: relative;
    isolation: isolate;
}

.ct-bubble {
    position: absolute;
    z-index: -1;
    border-radius: 50%;
    pointer-events: none;
    background:
        radial-gradient(
            circle at 30% 26%,
            rgba(255, 255, 255, 1) 0 7%,
            rgba(255, 255, 255, 0) 14%
        ),
        radial-gradient(
            circle at 50% 50%,
            rgba(255, 255, 255, 0) 56%,
            rgba(255, 160, 210, 0.35) 70%,
            rgba(255, 220, 90, 0.5) 82%,
            rgba(255, 255, 255, 0.9) 90%,
            rgba(255, 255, 255, 0) 93%
        );
    animation: ct-float 9s ease-in-out infinite;
}

.ct1 {
    width: 260px;
    height: 260px;
    left: -110px;
    top: 120px;
}
.ct2 {
    width: 150px;
    height: 150px;
    right: -60px;
    bottom: 80px;
    animation-delay: -4s;
}

@keyframes ct-float {
    0%,
    100% {
        translate: 0 0;
    }
    50% {
        translate: 6px -18px;
    }
}

/* big, colourful ways to get in touch */
.contact-card.channel {
    border: 2px solid #fbd3e6;
    border-radius: 24px;
    box-shadow: 0 6px 0 -1px var(--yellow);
}

.channel.featured {
    position: relative;
    background: #17a34a;
    border-color: #17a34a;
    box-shadow: 0 8px 0 #0f7a36;
    padding-block: 26px;
}

.channel.featured strong {
    font-size: 22px;
    color: #fff;
}

.channel.featured small {
    color: rgba(255, 255, 255, 0.92);
}

.channel.featured .icon-chip.is-dark {
    background: #fff;
    color: #17a34a;
    width: 58px;
    height: 58px;
}

.channel.featured .channel-arrow {
    color: #fff;
    font-size: 26px;
}

.channel.featured .icon-chip.is-dark svg,
.channel.featured .icon-chip.is-dark svg * {
    color: #17a34a;
    fill: #17a34a;
}

.fast-badge {
    position: absolute;
    right: 16px;
    top: -13px;
    padding: 5px 12px;
    border-radius: 999px;
    background: var(--yellow);
    color: var(--ink);
    font-size: 11px;
    font-weight: 900;
    letter-spacing: 0.6px;
    text-transform: uppercase;
    rotate: 4deg;
    box-shadow: 0 6px 12px -6px rgba(0, 0, 0, 0.5);
    animation: ct-wiggle 3s ease-in-out infinite;
}

@keyframes ct-wiggle {
    0%,
    100% {
        rotate: 4deg;
    }
    50% {
        rotate: -3deg;
    }
}

.channel:not(.featured):not(.static) {
    background: var(--pink);
    border-color: var(--pink);
    box-shadow: 0 8px 0 #b80064;
}

.channel:not(.featured):not(.static) strong,
.channel:not(.featured):not(.static) small,
.channel:not(.featured):not(.static) .channel-arrow {
    color: #fff;
}

.channel:not(.featured):not(.static) .icon-chip {
    background: #fff;
    color: var(--pink);
}

.contact-card.channel:not(.static):hover {
    transform: translateY(3px);
}

.coach-note {
    position: relative;
    border-radius: 24px;
    background: var(--yellow);
    border: 2px solid var(--ink);
    box-shadow: 0 6px 0 var(--ink);
}

/* the form card */
.form-card {
    position: relative;
    border: 2px solid var(--ink);
    border-radius: 28px;
    box-shadow:
        0 10px 0 var(--pink),
        0 30px 50px -30px rgba(224, 6, 122, 0.5);
}

.form-sticker {
    position: absolute;
    right: 22px;
    top: -16px;
    padding: 7px 15px;
    border-radius: 999px;
    background: var(--yellow);
    color: var(--ink);
    border: 2px solid var(--ink);
    font-size: 12.5px;
    font-weight: 900;
    rotate: 4deg;
    animation: ct-wiggle 3.4s ease-in-out infinite;
}

.form-card h3 {
    font-size: 26px;
    font-weight: 900;
    letter-spacing: -0.6px;
}

.topic-tabs button.active {
    background: var(--pink);
    border-color: var(--pink);
    color: #fff;
}

.field input:focus,
.field textarea:focus {
    border-color: var(--pink);
    box-shadow: 0 0 0 4px rgba(224, 6, 122, 0.14);
}

.send-row .button-primary {
    background: var(--pink);
    color: #fff;
    border-color: var(--pink);
    box-shadow: 0 5px 0 var(--yellow);
}

.send-row .send-wa {
    background: #17a34a;
    border-color: #17a34a;
    color: #fff;
    box-shadow: 0 5px 0 #0f7a36;
}

/* phone: contact bar stuck to the bottom */
.contact-bar {
    display: none;
}

@media (max-width: 760px) {
    .contact-bar {
        position: fixed;
        left: 10px;
        right: 10px;
        bottom: 10px;
        z-index: 40;
        display: grid;
        grid-template-columns: 1.2fr 1fr;
        gap: 8px;
        padding: 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.96);
        border: 2px solid var(--ink);
        box-shadow: 0 10px 30px -8px rgba(0, 0, 0, 0.4);
    }

    .contact-bar a {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 12px;
        border-radius: 999px;
        font-size: 14px;
        font-weight: 900;
        text-decoration: none;
        color: #fff;
    }

    .bar-wa {
        background: #17a34a;
    }

    .bar-mail {
        background: var(--pink);
    }

    .reasons {
        margin-top: -18px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .ct-bubble,
    .fast-badge,
    .form-sticker {
        animation: none;
    }
}
</style>
