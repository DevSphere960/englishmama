<script setup lang="ts">
import { Head, router, useForm } from '@inertiajs/vue3';
import { computed, reactive, ref } from 'vue';
import {
    PhArrowCounterClockwise,
    PhCheckCircle,
    PhEnvelopeSimple,
    PhEye,
    PhEyeSlash,
    PhPaperPlaneTilt,
    PhWarningCircle,
} from '@phosphor-icons/vue';

type Ev = {
    key: string;
    to: 'student' | 'coach';
    label: string;
    when: string;
    placeholders: Array<[string, string]>;
    defaults: { subject: string; body: string };
    enabled: boolean;
    subject: string;
    body: string;
};

const props = defineProps<{
    smtp: Record<string, any>;
    envMailer: string;
    coachEmail: string | null;
    events: Ev[];
    sample: Record<string, string>;
    siteName: string;
}>();

const tab = ref<'server' | 'auto'>('server');

/* ---------- Mail server ---------- */
const PRESETS = [
    {
        name: 'Gmail',
        host: 'smtp.gmail.com',
        port: 587,
        encryption: 'tls',
        tip: 'Use an "App Password" (Google Account > Security > App passwords), not your normal password.',
    },
    {
        name: 'Outlook / Microsoft 365',
        host: 'smtp.office365.com',
        port: 587,
        encryption: 'tls',
        tip: 'Use your full email address as the username.',
    },
    {
        name: 'Zoho Mail',
        host: 'smtp.zoho.eu',
        port: 465,
        encryption: 'ssl',
        tip: 'Use smtp.zoho.com instead if your account is not in Europe.',
    },
    {
        name: 'Brevo',
        host: 'smtp-relay.brevo.com',
        port: 587,
        encryption: 'tls',
        tip: 'Use the SMTP login and key from your Brevo account.',
    },
    {
        name: 'SendGrid',
        host: 'smtp.sendgrid.net',
        port: 587,
        encryption: 'tls',
        tip: 'The username is the word apikey. The password is your API key.',
    },
    {
        name: 'Other',
        host: '',
        port: 587,
        encryption: 'tls',
        tip: 'Ask your hosting company for the "SMTP" details of your email.',
    },
];
const preset = ref(
    PRESETS.find((p) => p.host && p.host === props.smtp.host)?.name ??
        (props.smtp.host ? 'Other' : ''),
);
const tip = computed(
    () => PRESETS.find((p) => p.name === preset.value)?.tip ?? '',
);
const pick = (p: (typeof PRESETS)[number]) => {
    preset.value = p.name;
    if (p.host) smtp.host = p.host;
    smtp.port = p.port;
    smtp.encryption = p.encryption;
};

const smtp = useForm({
    enabled: !!props.smtp.enabled,
    host: props.smtp.host || '',
    port: props.smtp.port || 587,
    encryption: props.smtp.encryption || 'tls',
    username: props.smtp.username || '',
    password: '',
    from_address: props.smtp.from_address || '',
    from_name: props.smtp.from_name || props.siteName,
    reply_to: props.smtp.reply_to || '',
    coach_email: props.smtp.coach_email || '',
});
const showPw = ref(false);
const saveSmtp = () =>
    smtp.put('/coach/email/smtp', {
        preserveScroll: true,
        onSuccess: () => (smtp.password = ''),
    });

const connected = computed(() => props.smtp.enabled && props.smtp.host);
const testTo = ref(props.coachEmail || '');
const post = (url: string) =>
    router.post(url, { to: testTo.value }, { preserveScroll: true });

/* ---------- Automatic emails ---------- */
const list = reactive(props.events.map((e) => ({ ...e })));
const openKey = ref<string | null>(null);
const dirty = computed(() =>
    list.some(
        (e, i) =>
            e.enabled !== props.events[i].enabled ||
            e.subject !== props.events[i].subject ||
            e.body !== props.events[i].body,
    ),
);
const groups = computed(() => [
    {
        title: 'Emails to Your Students',
        hint: 'Sent automatically to the person who made the booking, payment or enquiry.',
        items: list.filter((e) => e.to === 'student'),
    },
    {
        title: 'Emails to You',
        hint: 'A short note in your own inbox, so you never miss anything.',
        items: list.filter((e) => e.to === 'coach'),
    },
]);
const savingT = ref(false);
const saveTemplates = () => {
    savingT.value = true;
    router.put(
        '/coach/email/templates',
        {
            templates: Object.fromEntries(
                list.map((e) => [
                    e.key,
                    { enabled: e.enabled, subject: e.subject, body: e.body },
                ]),
            ),
        },
        { preserveScroll: true, onFinish: () => (savingT.value = false) },
    );
};
const reset = (e: Ev) => {
    e.subject = e.defaults.subject;
    e.body = e.defaults.body;
};
const fill = (t: string) =>
    t.replace(/\{([a-z_]+)\}/g, (_, k) => props.sample[k] ?? '');
const bodyRefs: Record<string, HTMLTextAreaElement | null> = {};
const insert = (e: Ev, key: string) => {
    const el = bodyRefs[e.key];
    const tag = `{${key}}`;
    if (!el) return (e.body += tag);
    const a = el.selectionStart ?? e.body.length;
    const b = el.selectionEnd ?? a;
    e.body = e.body.slice(0, a) + tag + e.body.slice(b);
    requestAnimationFrame(() => {
        el.focus();
        el.selectionStart = el.selectionEnd = a + tag.length;
    });
};
</script>

<template>
    <Head title="Email Settings" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Tools</span>
            <h1 class="a-title">Email Settings</h1>
            <p class="a-sub">
                Connect your email so the website can send messages for you, and
                choose which automatic emails go out.
            </p>
        </div>
    </div>

    <div class="em-tabs" role="tablist">
        <button
            type="button"
            role="tab"
            :aria-selected="tab === 'server'"
            :class="{ on: tab === 'server' }"
            @click="tab = 'server'"
        >
            <PhEnvelopeSimple weight="duotone" /> Mail Server
            <i class="dot" :class="connected ? 'ok' : 'warn'"></i>
        </button>
        <button
            type="button"
            role="tab"
            :aria-selected="tab === 'auto'"
            :class="{ on: tab === 'auto' }"
            @click="tab = 'auto'"
        >
            <PhPaperPlaneTilt weight="duotone" /> Automatic Emails
            <span
                >{{ list.filter((e) => e.enabled).length }}/{{
                    list.length
                }}</span
            >
        </button>
    </div>

    <!-- ============ Mail server ============ -->
    <form v-if="tab === 'server'" class="em-grid" @submit.prevent="saveSmtp">
        <div class="em-banner" :class="connected ? 'ok' : 'warn'">
            <component
                :is="connected ? PhCheckCircle : PhWarningCircle"
                weight="fill"
            />
            <div>
                <strong v-if="connected"
                    >Your mail server is switched on</strong
                >
                <strong v-else
                    >Your website is not sending real emails yet</strong
                >
                <span v-if="connected"
                    >Emails go out through {{ smtp.host }}.</span
                >
                <span v-else>
                    Fill in the steps below and switch it on. Until then,
                    automatic emails and messages to students are not
                    delivered<template v-if="envMailer === 'log'">
                        (they are only written to a log file)</template
                    >.
                </span>
            </div>
        </div>

        <section class="a-card em-card em-wide">
            <header class="em-head">
                <span class="em-step">1</span>
                <div>
                    <h2>Who provides your email?</h2>
                    <p>
                        Pick one and we fill in the technical details for you.
                    </p>
                </div>
            </header>
            <div class="em-presets">
                <button
                    v-for="p in PRESETS"
                    :key="p.name"
                    type="button"
                    :class="{ on: preset === p.name }"
                    @click="pick(p)"
                >
                    {{ p.name }}
                </button>
            </div>
            <p v-if="tip" class="em-tip">
                <PhWarningCircle weight="duotone" /> {{ tip }}
            </p>
        </section>

        <section class="a-card em-card">
            <header class="em-head">
                <span class="em-step">2</span>
                <div>
                    <h2>Mail server details</h2>
                    <p>Your email provider gives you these.</p>
                </div>
            </header>
            <div class="em-row">
                <div class="em-field grow">
                    <label for="sm-host">Mail server address</label>
                    <input
                        id="sm-host"
                        v-model="smtp.host"
                        class="a-input"
                        placeholder="smtp.gmail.com"
                        autocomplete="off"
                    />
                    <span v-if="smtp.errors.host" class="a-error">{{
                        smtp.errors.host
                    }}</span>
                </div>
                <div class="em-field port">
                    <label for="sm-port">Port</label>
                    <input
                        id="sm-port"
                        v-model="smtp.port"
                        type="number"
                        class="a-input"
                    />
                </div>
            </div>
            <div class="em-field">
                <span class="em-label">Security</span>
                <div class="a-seg" style="align-self: flex-start">
                    <button
                        type="button"
                        :class="{ 'is-on': smtp.encryption === 'tls' }"
                        @click="smtp.encryption = 'tls'"
                    >
                        TLS (587)
                    </button>
                    <button
                        type="button"
                        :class="{ 'is-on': smtp.encryption === 'ssl' }"
                        @click="smtp.encryption = 'ssl'"
                    >
                        SSL (465)
                    </button>
                    <button
                        type="button"
                        :class="{ 'is-on': smtp.encryption === 'none' }"
                        @click="smtp.encryption = 'none'"
                    >
                        None
                    </button>
                </div>
            </div>
            <div class="em-field">
                <label for="sm-user">Username</label>
                <input
                    id="sm-user"
                    v-model="smtp.username"
                    class="a-input"
                    placeholder="you@yourdomain.com"
                    autocomplete="off"
                />
            </div>
            <div class="em-field">
                <label for="sm-pass">Password</label>
                <div class="em-pass">
                    <input
                        id="sm-pass"
                        v-model="smtp.password"
                        :type="showPw ? 'text' : 'password'"
                        class="a-input"
                        :placeholder="
                            props.smtp.has_password
                                ? 'Saved. Leave empty to keep it'
                                : 'Your email password or app password'
                        "
                        autocomplete="new-password"
                    />
                    <button
                        type="button"
                        class="a-btn ghost sm icon"
                        :aria-label="showPw ? 'Hide password' : 'Show password'"
                        @click="showPw = !showPw"
                    >
                        <component :is="showPw ? PhEyeSlash : PhEye" />
                    </button>
                </div>
                <span class="em-hint"
                    >Stored encrypted. It is never shown again.</span
                >
            </div>
        </section>

        <section class="a-card em-card">
            <header class="em-head">
                <span class="em-step">3</span>
                <div>
                    <h2>Who the emails come from</h2>
                    <p>What your students see in their inbox.</p>
                </div>
            </header>
            <div class="em-field">
                <label for="sm-fn">Sender name</label>
                <input
                    id="sm-fn"
                    v-model="smtp.from_name"
                    class="a-input"
                    placeholder="English Mama"
                />
            </div>
            <div class="em-field">
                <label for="sm-fa">Sender email <em>Required</em></label>
                <input
                    id="sm-fa"
                    v-model="smtp.from_address"
                    type="email"
                    class="a-input"
                    placeholder="hello@yourdomain.com"
                />
                <span v-if="smtp.errors.from_address" class="a-error">{{
                    smtp.errors.from_address
                }}</span>
                <span class="em-hint"
                    >Use an address on your own domain, or the same one as your
                    username. Some providers reject others.</span
                >
            </div>
            <div class="em-field">
                <label for="sm-rt"
                    >When a student replies, send it to <em>Optional</em></label
                >
                <input
                    id="sm-rt"
                    v-model="smtp.reply_to"
                    type="email"
                    class="a-input"
                    placeholder="Same as the sender email"
                />
            </div>
            <div class="em-field">
                <label for="sm-co">Send my own notifications to</label>
                <input
                    id="sm-co"
                    v-model="smtp.coach_email"
                    type="email"
                    class="a-input"
                    :placeholder="coachEmail || 'you@yourdomain.com'"
                />
                <span class="em-hint"
                    >New enquiries, bookings, sales and invoices arrive
                    here.</span
                >
            </div>
        </section>

        <section class="a-card em-card em-wide em-save">
            <label class="em-switch-row">
                <span>
                    <strong>Use this mail server</strong>
                    <small
                        >Switch on when the details above are filled in.</small
                    >
                </span>
                <span class="em-switch"
                    ><input
                        v-model="smtp.enabled"
                        type="checkbox"
                        role="switch" /><span class="trk"
                        ><span class="thb"></span></span
                ></span>
            </label>
            <button
                type="submit"
                class="a-btn primary"
                :disabled="smtp.processing || !smtp.isDirty"
            >
                {{ smtp.processing ? 'Saving…' : 'Save Mail Server' }}
            </button>
        </section>

        <section class="a-card em-card em-wide">
            <header class="em-head">
                <span class="em-step">4</span>
                <div>
                    <h2>Check that it works</h2>
                    <p>Save first, then send yourself a test email.</p>
                </div>
            </header>
            <div class="em-test">
                <input
                    v-model="testTo"
                    type="email"
                    class="a-input"
                    placeholder="your@email.com"
                    aria-label="Send the test to"
                />
                <button
                    type="button"
                    class="a-btn"
                    :disabled="!testTo || smtp.isDirty"
                    @click="post('/coach/email/test')"
                >
                    <PhPaperPlaneTilt /> Send Test Email
                </button>
            </div>
            <p v-if="smtp.isDirty" class="em-hint">
                You have unsaved changes. Save them first so the test uses the
                new details.
            </p>
        </section>
    </form>

    <!-- ============ Automatic emails ============ -->
    <div v-else class="em-auto">
        <section v-for="g in groups" :key="g.title" class="a-card flush">
            <div class="a-card-head">
                <div>
                    <h2 class="a-card-title">{{ g.title }}</h2>
                    <p class="a-card-sub">{{ g.hint }}</p>
                </div>
            </div>
            <div class="em-items">
                <article
                    v-for="e in g.items"
                    :key="e.key"
                    class="em-item"
                    :class="{ off: !e.enabled, open: openKey === e.key }"
                >
                    <div class="em-item-top">
                        <span class="em-switch"
                            ><input
                                v-model="e.enabled"
                                type="checkbox"
                                role="switch"
                                :aria-label="`Send: ${e.label}`" /><span
                                class="trk"
                                ><span class="thb"></span></span
                        ></span>
                        <div class="em-item-text">
                            <strong>{{ e.label }}</strong>
                            <span>{{ e.when }}</span>
                        </div>
                        <button
                            type="button"
                            class="a-btn sm"
                            @click="openKey = openKey === e.key ? null : e.key"
                        >
                            {{ openKey === e.key ? 'Close' : 'Edit' }}
                        </button>
                    </div>

                    <div v-if="openKey === e.key" class="em-edit">
                        <div class="em-editor">
                            <div class="em-field">
                                <label :for="`s-${e.key}`">Subject</label>
                                <input
                                    :id="`s-${e.key}`"
                                    v-model="e.subject"
                                    class="a-input"
                                    maxlength="200"
                                />
                            </div>
                            <div class="em-field">
                                <label :for="`b-${e.key}`">Message</label>
                                <textarea
                                    :id="`b-${e.key}`"
                                    :ref="
                                        (el) =>
                                            (bodyRefs[e.key] =
                                                el as HTMLTextAreaElement)
                                    "
                                    v-model="e.body"
                                    class="a-input"
                                    rows="9"
                                ></textarea>
                            </div>
                            <div class="em-chips">
                                <span>Click to add:</span>
                                <button
                                    v-for="p in e.placeholders"
                                    :key="p[0]"
                                    type="button"
                                    :title="p[1]"
                                    @click="insert(e, p[0])"
                                >
                                    {{ p[1] }}
                                </button>
                            </div>
                            <div class="em-actions">
                                <button
                                    type="button"
                                    class="a-btn ghost sm"
                                    @click="reset(e)"
                                >
                                    <PhArrowCounterClockwise /> Reset to Default
                                </button>
                                <span class="grow"></span>
                                <input
                                    v-model="testTo"
                                    type="email"
                                    class="a-input em-mini"
                                    placeholder="your@email.com"
                                    aria-label="Send an example to"
                                />
                                <button
                                    type="button"
                                    class="a-btn sm"
                                    :disabled="!testTo || dirty"
                                    :title="
                                        dirty ? 'Save your changes first' : ''
                                    "
                                    @click="
                                        post(
                                            `/coach/email/templates/${e.key}/test`,
                                        )
                                    "
                                >
                                    <PhPaperPlaneTilt /> Send Example
                                </button>
                            </div>
                        </div>
                        <div class="em-preview" aria-label="Preview">
                            <div class="em-pv-bar"></div>
                            <small>{{ siteName }}</small>
                            <h3>{{ fill(e.subject) }}</h3>
                            <p
                                v-for="(line, i) in fill(e.body).split('\n')"
                                :key="i"
                            >
                                {{ line || '\u00a0' }}
                            </p>
                            <span class="em-pv-btn">Open</span>
                            <em>Preview with example details</em>
                        </div>
                    </div>
                </article>
            </div>
        </section>

        <div class="em-savebar" :class="{ show: dirty }">
            <span>You have changes that are not saved yet.</span>
            <button
                type="button"
                class="a-btn primary"
                :disabled="savingT"
                @click="saveTemplates"
            >
                {{ savingT ? 'Saving…' : 'Save Automatic Emails' }}
            </button>
        </div>
    </div>
</template>

<style scoped>
.em-tabs {
    display: inline-flex;
    gap: 4px;
    margin-bottom: 16px;
    padding: 4px;
    border: 1px solid var(--a-line);
    border-radius: 14px;
    background: var(--a-surface-2);
}
.em-tabs button {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    font: inherit;
    font-size: 14px;
    font-weight: 800;
    color: var(--a-muted);
    cursor: pointer;
}
.em-tabs button svg {
    width: 20px;
    height: 20px;
}
.em-tabs button.on {
    background: var(--a-surface);
    color: var(--a-pink-ink);
    box-shadow: var(--a-shadow);
}
.em-tabs button span {
    padding: 1px 8px;
    border-radius: 999px;
    background: var(--a-line);
    font-size: 11.5px;
}
.dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
}
.dot.ok {
    background: var(--a-good);
}
.dot.warn {
    background: var(--a-yellow);
}
.em-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
    align-items: start;
}
@media (max-width: 960px) {
    .em-grid {
        grid-template-columns: 1fr;
    }
}
.em-wide,
.em-banner {
    grid-column: 1 / -1;
}
.em-banner {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    padding: 14px 18px;
    border-radius: 16px;
}
.em-banner.ok {
    background: var(--a-good-soft);
    color: var(--a-good);
}
.em-banner.warn {
    background: var(--a-yellow-soft);
    color: var(--a-yellow-ink);
}
.em-banner svg {
    flex: none;
    width: 26px;
    height: 26px;
}
.em-banner div {
    display: grid;
    gap: 2px;
}
.em-banner span {
    color: var(--a-ink-2);
    font-size: 13.5px;
}
.em-card {
    display: flex;
    flex-direction: column;
    gap: 14px;
}
.em-head {
    display: flex;
    gap: 12px;
    align-items: flex-start;
}
.em-head h2 {
    margin: 0;
    font-size: 16px;
    font-weight: 800;
}
.em-head p {
    margin: 2px 0 0;
    font-size: 13px;
    color: var(--a-muted);
}
.em-step {
    flex: none;
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--a-pink), #ff5fa8);
    color: #fff;
    font-weight: 900;
    font-size: 13px;
}
.em-presets {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}
.em-presets button {
    padding: 9px 16px;
    border: 1px solid var(--a-line-strong);
    border-radius: 999px;
    background: var(--a-surface-2);
    font: inherit;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--a-ink-2);
    cursor: pointer;
}
.em-presets button.on {
    border-color: var(--a-pink);
    background: var(--a-pink-soft);
    color: var(--a-pink-ink);
}
.em-tip {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    margin: 0;
    padding: 10px 12px;
    border-radius: 12px;
    background: var(--a-yellow-soft);
    color: var(--a-yellow-ink);
    font-size: 13px;
}
.em-tip svg {
    flex: none;
    width: 18px;
    height: 18px;
}
.em-row {
    display: flex;
    gap: 12px;
}
.em-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}
.em-field.grow {
    flex: 1;
}
.em-field.port {
    width: 110px;
}
.em-field > label,
.em-label {
    display: flex;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--a-ink-2);
}
.em-field > label em {
    margin-left: auto;
    font-style: normal;
    font-size: 11px;
    color: var(--a-muted);
}
.em-hint {
    font-size: 12px;
    color: var(--a-muted);
}
.em-pass {
    display: flex;
    gap: 6px;
    align-items: center;
}
.em-pass .a-input {
    flex: 1;
}
.em-save {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
}
.em-switch-row {
    display: flex;
    align-items: center;
    gap: 16px;
    cursor: pointer;
}
.em-switch-row span:first-child {
    display: grid;
}
.em-switch-row small {
    color: var(--a-muted);
    font-size: 12.5px;
}
.em-switch {
    position: relative;
    flex: none;
    width: 46px;
    height: 26px;
}
.em-switch input {
    position: absolute;
    inset: 0;
    z-index: 1;
    margin: 0;
    opacity: 0;
    cursor: pointer;
}
.em-switch .trk {
    position: absolute;
    inset: 0;
    border-radius: 999px;
    background: var(--a-line-strong);
    transition: background 0.15s;
}
.em-switch .thb {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
    transition: transform 0.15s;
}
.em-switch input:checked + .trk {
    background: var(--a-good);
}
.em-switch input:checked + .trk .thb {
    transform: translateX(20px);
}
.em-switch input:focus-visible + .trk {
    outline: 3px solid var(--a-pink-soft);
}
.em-test {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
}
.em-test .a-input {
    flex: 1;
    min-width: 220px;
}
.em-auto {
    display: grid;
    gap: 16px;
    padding-bottom: 70px;
}
.em-items {
    display: grid;
}
.em-item {
    padding: 14px 18px;
    border-top: 1px solid var(--a-line);
}
.em-item.off .em-item-text {
    opacity: 0.55;
}
.em-item-top {
    display: flex;
    align-items: center;
    gap: 14px;
}
.em-item-text {
    display: grid;
    flex: 1;
    min-width: 0;
}
.em-item-text span {
    font-size: 13px;
    color: var(--a-muted);
}
.em-edit {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
    gap: 18px;
    margin-top: 14px;
}
@media (max-width: 1000px) {
    .em-edit {
        grid-template-columns: 1fr;
    }
}
.em-editor {
    display: grid;
    gap: 12px;
}
.em-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
}
.em-chips > span {
    font-size: 12px;
    font-weight: 700;
    color: var(--a-muted);
}
.em-chips button {
    padding: 4px 10px;
    border: 1px solid var(--a-line-strong);
    border-radius: 999px;
    background: var(--a-surface-2);
    font: inherit;
    font-size: 12px;
    color: var(--a-ink-2);
    cursor: pointer;
}
.em-chips button:hover {
    border-color: var(--a-pink);
    color: var(--a-pink-ink);
}
.em-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
}
.em-mini {
    width: 210px;
}
.em-preview {
    align-self: start;
    padding: 0 0 18px;
    overflow: hidden;
    border: 1px solid var(--a-line);
    border-radius: 14px;
    background: #fff;
    color: #17151b;
    font-size: 13.5px;
    line-height: 1.55;
}
.em-pv-bar {
    height: 6px;
    margin-bottom: 14px;
    background: linear-gradient(90deg, #e0067a 50%, #ffd21f 50%);
}
.em-preview > * {
    margin-left: 18px;
    margin-right: 18px;
}
.em-preview small {
    display: block;
    font-weight: 800;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: #e0067a;
    font-size: 11px;
}
.em-preview h3 {
    margin: 2px 18px 10px;
    font-size: 17px;
    line-height: 1.3;
}
.em-preview p {
    margin: 0 18px;
}
.em-pv-btn {
    display: inline-block;
    margin-top: 14px;
    padding: 7px 16px;
    border-radius: 999px;
    background: #e0067a;
    color: #fff;
    font-weight: 800;
}
.em-preview em {
    display: block;
    margin-top: 12px;
    font-size: 11.5px;
    color: #8a8590;
}
.em-savebar {
    position: sticky;
    bottom: 14px;
    z-index: 5;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 16px;
    border-radius: 16px;
    background: #17151b;
    color: #fff;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
    opacity: 0;
    pointer-events: none;
    transform: translateY(10px);
    transition:
        opacity 0.15s,
        transform 0.15s;
}
.em-savebar.show {
    opacity: 1;
    pointer-events: auto;
    transform: none;
}
</style>
