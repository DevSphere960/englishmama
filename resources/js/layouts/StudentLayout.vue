<script setup lang="ts">
/**
 * Student space: a light, website-style layout with a top bar and the EN/PL
 * switch. Deliberately different from the coach studio (no management sidebar).
 */
import { Link, usePage } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';
import { PhCheckCircle, PhSignOut, PhWarningCircle } from '@phosphor-icons/vue';
import '../../css/admin.css';
import '../../css/student.css';
import { useTranslations } from '@/composables/useTranslations';
import { initials } from '@/lib/admin';

const page = usePage();
const { locale, setLocale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);

const user = computed(
    () => (page.props.auth as { user?: Record<string, string> })?.user ?? {},
);
const path = computed(() => (page.url || '').split('?')[0]);

const links = computed(() => [
    { href: '/student', label: L('My space', 'Mój panel'), exact: true },
    { href: '/booking', label: L('Book a lesson', 'Zarezerwuj lekcję') },
    { href: '/shop', label: L('Packages & Shop', 'Pakiety i Sklep') },
    {
        href: '/settings/profile',
        label: L('Account', 'Konto'),
        prefix: '/settings',
    },
]);
const isActive = (l: { href: string; exact?: boolean; prefix?: string }) =>
    l.exact ? path.value === l.href : path.value.startsWith(l.prefix ?? l.href);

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
    <div class="stu">
        <header class="stu-top">
            <div class="stu-top-inner">
                <Link href="/" class="stu-brand">
                    <span class="adm-brand-mark" aria-hidden="true">EM</span>
                    <span>English Mama</span>
                </Link>

                <nav
                    class="stu-nav"
                    :aria-label="L('Student menu', 'Menu ucznia')"
                >
                    <Link
                        v-for="l in links"
                        :key="l.href"
                        :href="l.href"
                        :class="{ 'is-active': isActive(l) }"
                        :aria-current="isActive(l) ? 'page' : undefined"
                    >
                        {{ l.label }}
                    </Link>
                </nav>

                <div class="stu-right">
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
                    <span class="a-avatar" :title="user.name">
                        <img v-if="user.avatar" :src="user.avatar" alt="" />
                        <template v-else>{{ initials(user.name) }}</template>
                    </span>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        class="a-btn ghost icon sm"
                        :aria-label="L('Log out', 'Wyloguj')"
                    >
                        <PhSignOut />
                    </Link>
                </div>
            </div>
        </header>

        <main class="stu-main">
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
