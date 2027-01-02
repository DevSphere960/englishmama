<script setup lang="ts">
/**
 * Student space: a clean left sidebar (programs, calendar, payments, messages…)
 * with the EN/PL switch and log out at the bottom. Different from the coach studio.
 */
import { Link, usePage } from '@inertiajs/vue3';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import {
    PhBooks,
    PhCalendarDots,
    PhCheckCircle,
    PhCreditCard,
    PhEnvelopeSimple,
    PhPackage,
    PhGearSix,
    PhHouseLine,
    PhNotebook,
    PhSignOut,
    PhVideoCamera,
    PhWarningCircle,
} from '@phosphor-icons/vue';
import '../../css/admin.css';
import '../../css/student.css';
import { useTranslations } from '@/composables/useTranslations';
import { initials } from '@/lib/admin';

const page = usePage();
const { locale, setLocale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);

const resent = ref(false);
const user = computed(
    () => (page.props.auth as { user?: Record<string, string> })?.user ?? {},
);
const path = computed(() => (page.url || '').split('?')[0]);

type Item = {
    href: string;
    label: string;
    icon: unknown;
    exact?: boolean;
    prefix?: string;
    badge?: number;
};
const unread = computed(() =>
    Number((page.props as { studentUnread?: number }).studentUnread ?? 0),
);
const homework = computed(() =>
    Number((page.props as { studentHomework?: number }).studentHomework ?? 0),
);
const groups = computed<Array<{ title: string; items: Item[] }>>(() => [
    {
        title: L('My Learning', 'Moja nauka'),
        items: [
            {
                href: '/student',
                label: L('Overview', 'Przegląd'),
                icon: PhHouseLine,
                exact: true,
            },
            {
                href: '/student/programs',
                label: L('My Programs', 'Moje programy'),
                icon: PhBooks,
            },
            {
                href: '/student/homework',
                label: L('Homework', 'Praca domowa'),
                icon: PhNotebook,
                badge: homework.value,
            },
            {
                href: '/student/calendar',
                label: L('My Calendar', 'Mój kalendarz'),
                icon: PhCalendarDots,
            },
            {
                href: '/student/book',
                label: L('Book a Lesson', 'Zarezerwuj lekcję'),
                icon: PhVideoCamera,
            },
        ],
    },
    {
        title: L('Coach', 'Trener'),
        items: [
            {
                href: '/student/messages',
                label: L('Messages', 'Wiadomości'),
                icon: PhEnvelopeSimple,
                badge: unread.value,
            },
        ],
    },
    {
        title: L('Payments', 'Płatności'),
        items: [
            {
                href: '/student/packages',
                label: L('Packages', 'Pakiety'),
                icon: PhPackage,
            },
            {
                href: '/student/payments',
                label: L('Payments & Invoices', 'Płatności i faktury'),
                icon: PhCreditCard,
            },
        ],
    },
    {
        title: L('Account', 'Konto'),
        items: [
            {
                href: '/settings/profile',
                label: L('My Account', 'Moje konto'),
                icon: PhGearSix,
                prefix: '/settings',
            },
        ],
    },
]);
const isActive = (l: Item) =>
    l.exact ? path.value === l.href : path.value.startsWith(l.prefix ?? l.href);

// On phones the menu is a scrolling row: keep the current page in view
const nav = ref<HTMLElement | null>(null);
const showActive = async () => {
    await nextTick();
    const on = nav.value?.querySelector<HTMLElement>('.is-active');
    if (nav.value && on && nav.value.scrollWidth > nav.value.clientWidth) {
        nav.value.scrollLeft +=
            on.getBoundingClientRect().left -
            nav.value.getBoundingClientRect().left -
            12;
    }
};
onMounted(showActive);
watch(path, showActive);

const toast = ref<{ text: string; error?: boolean } | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;
watch(
    () => page.props.flash as { success?: string; error?: string } | undefined,
    (f) => {
        const text = f?.success || f?.error;
        if (!text) return;
        toast.value = { text, error: !f?.success };
        clearTimeout(timer);
        timer = setTimeout(() => (toast.value = null), 4200);
    },
    { immediate: true },
);
</script>

<template>
    <div class="stu stu-side">
        <aside class="ss-bar">
            <Link href="/student" class="ss-brand">
                <span class="adm-brand-mark" aria-hidden="true">EM</span>
                <span>English Mama</span>
            </Link>

            <div class="ss-me">
                <span class="a-avatar" :title="user.name">
                    <img v-if="user.avatar" :src="user.avatar" alt="" />
                    <template v-else>{{ initials(user.name) }}</template>
                </span>
                <div>
                    <strong>{{ user.name }}</strong>
                    <small>{{ L('Student', 'Uczeń') }}</small>
                </div>
            </div>

            <nav
                ref="nav"
                class="ss-nav"
                :aria-label="L('Student menu', 'Menu ucznia')"
            >
                <div v-for="g in groups" :key="g.title" class="ss-group">
                    <p>{{ g.title }}</p>
                    <Link
                        v-for="l in g.items"
                        :key="l.href"
                        :href="l.href"
                        :class="{ 'is-active': isActive(l) }"
                        :aria-current="isActive(l) ? 'page' : undefined"
                    >
                        <component :is="l.icon" weight="duotone" />
                        <span>{{ l.label }}</span>
                        <em
                            v-if="l.badge"
                            class="ss-badge"
                            :aria-label="`${l.badge} new`"
                            >{{ l.badge }}</em
                        >
                    </Link>
                </div>
            </nav>

            <div class="ss-foot">
                <div class="stu-lang" role="group" aria-label="Language">
                    <button
                        type="button"
                        :class="{ on: locale === 'en' }"
                        :aria-pressed="locale === 'en'"
                        @click="setLocale('en')"
                    >
                        EN
                    </button>
                    <button
                        type="button"
                        :class="{ on: locale === 'pl' }"
                        :aria-pressed="locale === 'pl'"
                        @click="setLocale('pl')"
                    >
                        PL
                    </button>
                </div>
                <Link href="/logout" method="post" as="button" class="ss-out">
                    <PhSignOut /> {{ L('Log Out', 'Wyloguj') }}
                </Link>
            </div>
        </aside>

        <main class="ss-main">
            <div v-if="page.props.emailUnconfirmed" class="ss-confirm">
                <PhEnvelopeSimple />
                <p>
                    <b>{{
                        L('Please confirm your email', 'Potwierdź swój e-mail')
                    }}</b>
                    {{ L('We sent a link to', 'Wysłaliśmy link na adres') }}
                    {{ user.email }}.
                    {{
                        L(
                            'Until then, some lessons, payments and messages stay hidden to protect you.',
                            'Do tego czasu część lekcji, płatności i wiadomości jest ukryta dla Twojego bezpieczeństwa.',
                        )
                    }}
                </p>
                <Link
                    href="/email/verification-notification"
                    method="post"
                    as="button"
                    class="a-btn"
                    preserve-scroll
                    @success="resent = true"
                >
                    {{
                        resent
                            ? L(
                                  'Sent, Check Your Inbox',
                                  'Wysłano, sprawdź skrzynkę',
                              )
                            : L('Send Again', 'Wyślij ponownie')
                    }}
                </Link>
            </div>
            <slot />
        </main>

        <div class="a-toasts" aria-live="polite">
            <div v-if="toast" class="a-toast" :class="{ error: toast.error }">
                <PhWarningCircle v-if="toast.error" weight="fill" />
                <PhCheckCircle v-else weight="fill" />
                <span>{{ toast.text }}</span>
            </div>
        </div>
    </div>
</template>

<style scoped>
.stu-side {
    display: grid;
    grid-template-columns: 260px minmax(0, 1fr);
    align-items: start;
}
.ss-bar {
    position: sticky;
    top: 0;
    height: 100vh;
    height: 100dvh;
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 20px 14px 16px;
    background: #fff;
    border-right: 1px solid #ece7f0;
    overflow-y: auto;
}
.ss-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 900;
    font-size: 16px;
    color: inherit;
    text-decoration: none;
    padding: 0 8px;
}
.ss-me {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px;
    border-radius: 14px;
    background: linear-gradient(135deg, #fff0f7, #fff8dc);
}
.ss-me strong {
    display: block;
    font-size: 14px;
    line-height: 1.2;
    overflow-wrap: anywhere;
}
.ss-me small {
    color: #6b6573;
    font-weight: 700;
    font-size: 12px;
}
.ss-nav {
    display: flex;
    flex-direction: column;
    gap: 16px;
    flex: 1;
}
.ss-group {
    display: flex;
    flex-direction: column;
    gap: 2px;
}
.ss-group p {
    margin: 0 0 4px;
    padding: 0 10px;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #9a93a3;
}
.ss-group a {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 12px;
    font-weight: 700;
    font-size: 14px;
    color: #2a2630;
    text-decoration: none;
    transition:
        background 0.15s,
        color 0.15s;
}
.ss-badge {
    margin-left: auto;
    min-width: 22px;
    padding: 1px 7px;
    border-radius: 999px;
    background: #e0067a;
    color: #fff;
    font-style: normal;
    font-size: 12px;
    font-weight: 800;
    text-align: center;
}
.ss-group a.is-active .ss-badge {
    background: #b0045f;
}
.ss-group a svg {
    width: 20px;
    height: 20px;
    flex: none;
    color: #8a8393;
}
.ss-group a:hover {
    background: #f7f3f9;
}
.ss-group a.is-active {
    background: #fde7f2;
    color: #b0045f;
}
.ss-group a.is-active svg {
    color: #e0067a;
}
.ss-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding-top: 12px;
    border-top: 1px solid #ece7f0;
}
.ss-out {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: none;
    border: 0;
    font: inherit;
    font-weight: 700;
    font-size: 13px;
    color: #6b6573;
    cursor: pointer;
    padding: 8px 10px;
    border-radius: 10px;
}
.ss-out:hover {
    background: #f7f3f9;
    color: #17151b;
}
.ss-main {
    min-width: 0;
    padding: 28px clamp(16px, 2.5vw, 36px) 60px;
    width: 100%;
}

@media (max-width: 900px) {
    .stu-side {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto 1fr;
    }
    .ss-main {
        padding: 20px 14px 48px;
    }
    .ss-bar {
        position: static;
        height: auto;
        flex-direction: column;
        gap: 10px;
        padding: 12px;
        border-right: 0;
        border-bottom: 1px solid #ece7f0;
    }
    .ss-me {
        display: none;
    }
    .ss-nav {
        flex-direction: row;
        gap: 6px;
        overflow-x: auto;
        padding-bottom: 4px;
    }
    .ss-group {
        flex-direction: row;
        gap: 6px;
    }
    .ss-group p {
        display: none;
    }
    .ss-group a {
        white-space: nowrap;
        padding: 8px 12px;
        background: #f7f3f9;
    }
    .ss-foot {
        border-top: 0;
        padding-top: 0;
    }
}
.ss-confirm {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 0 0 20px;
    padding: 14px 18px;
    border-radius: 14px;
    background: #fff3c4;
    color: #3d3000;
    font-size: 14px;
}
.ss-confirm > svg {
    flex: none;
    font-size: 22px;
}
.ss-confirm p {
    flex: 1;
    margin: 0;
    line-height: 1.5;
}
.ss-confirm b {
    display: block;
}
@media (max-width: 640px) {
    .ss-confirm {
        flex-direction: column;
        align-items: flex-start;
    }
}
</style>
