<script setup>
import { ref, computed, defineAsyncComponent } from 'vue';
import {
    PhEnvelopeSimple,
    PhMapPin,
    PhClock,
    PhArrowUpRight,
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

const EMAIL = 'hello@englishmama.co.uk';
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
                :eyebrow="L('Get in touch', 'Napisz do mnie')"
                :title="L('Let’s talk about your', 'Porozmawiajmy o Twoim')"
                :highlight="L('English journey', 'angielskim')"
                :description="
                    L(
                        'Questions about lessons, company training or just want to say hi? Write in Polish or English — I read every message.',
                        'Pytania o lekcje, szkolenia dla firm, a może po prostu chcesz się przywitać? Pisz po polsku lub angielsku — czytam każdą wiadomość.',
                    )
                "
            />

            <section class="section-wrap contact-section">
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
                            <div class="channel-copy">
                                <strong>WhatsApp</strong>
                                <small>{{
                                    L(
                                        'The fastest way to reach me',
                                        'Najszybszy kontakt',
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
                            />
                            <div>
                                <p>
                                    “Nie wstydź się zapytać! Każdy z nas kiedyś
                                    zaczynał. Napisz po polsku lub po angielsku
                                    — zrobimy plan dopasowany do Ciebie.”
                                </p>
                                <cite>Mama Asia</cite>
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
                                            'Your message has been opened in your email app or WhatsApp. Press send there and it will reach Mama Asia directly.',
                                            'Wiadomość otworzyła się w Twojej poczcie lub WhatsApp. Kliknij tam „wyślij”, a trafi bezpośrednio do Mamy Asi.',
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
                                <h3>
                                    {{
                                        L('Send an enquiry', 'Wyślij wiadomość')
                                    }}
                                </h3>
                                <p class="form-sub">
                                    {{
                                        L(
                                            'Choose a topic and tell me a little about your goals.',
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
                                            L('Send by email', 'Wyślij emailem')
                                        }}
                                    </button>
                                    <button
                                        class="button button-outline"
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
</style>
