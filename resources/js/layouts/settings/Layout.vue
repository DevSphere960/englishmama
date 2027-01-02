<script setup lang="ts">
import { Link, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import { PhPalette, PhShieldCheck, PhUserCircle } from '@phosphor-icons/vue';
import { useTranslations } from '@/composables/useTranslations';
import { useCurrentUrl } from '@/composables/useCurrentUrl';
import { toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit as editProfile } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';

const { locale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);

const tabs = computed(() => [
    {
        title: L('Profile', 'Profil'),
        hint: L('Photo & contact details', 'Zdjęcie i dane kontaktowe'),
        href: editProfile(),
        icon: PhUserCircle,
    },
    {
        title: L('Security', 'Bezpieczeństwo'),
        hint: L('Password & sign-in', 'Hasło i logowanie'),
        href: editSecurity(),
        icon: PhShieldCheck,
    },
    {
        title: L('Appearance', 'Wygląd'),
        hint: L('Light or dark', 'Jasny lub ciemny'),
        href: editAppearance(),
        icon: PhPalette,
    },
]);

const { isCurrentOrParentUrl } = useCurrentUrl();

const page = usePage();
const user = computed(
    () => (page.props.auth as { user?: Record<string, any> })?.user ?? {},
);
const initials = computed(() =>
    String(user.value.name || '?')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w: string) => w[0])
        .join('')
        .toUpperCase(),
);
const roleLabel = computed(() =>
    ['admin', 'coach'].includes(user.value.role)
        ? L('Coach', 'Trener')
        : L('Student', 'Uczeń'),
);
</script>

<template>
    <div class="sx">
        <header class="sx-hero">
            <span class="sx-avatar" aria-hidden="true">
                <img v-if="user.avatar" :src="user.avatar" alt="" />
                <template v-else>{{ initials }}</template>
            </span>
            <div class="sx-hero-text">
                <span class="a-kicker">{{
                    L('My account', 'Moje konto')
                }}</span>
                <h1>{{ user.name }}</h1>
                <p>{{ user.email }}</p>
            </div>
            <span class="a-pill pink sx-role">{{ roleLabel }}</span>
        </header>

        <nav class="sx-tabs" aria-label="Settings">
            <Link
                v-for="t in tabs"
                :key="toUrl(t.href)"
                :href="t.href"
                class="sx-tab"
                :class="{ on: isCurrentOrParentUrl(t.href) }"
            >
                <component :is="t.icon" weight="duotone" />
                <span>
                    <strong>{{ t.title }}</strong>
                    <small>{{ t.hint }}</small>
                </span>
            </Link>
        </nav>

        <div class="sx-body">
            <slot />
        </div>
    </div>
</template>

<style scoped>
.sx {
    width: 100%;
    padding: 8px 0 40px;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

/* Header */
.sx-hero {
    display: flex;
    align-items: center;
    gap: 18px;
    padding: 22px 24px;
    border-radius: 20px;
    border: 1px solid var(--a-line);
    background:
        radial-gradient(
            420px 160px at 0% 0%,
            var(--a-pink-soft),
            transparent 70%
        ),
        radial-gradient(
            360px 160px at 100% 100%,
            var(--a-yellow-soft),
            transparent 70%
        ),
        var(--a-surface);
    box-shadow: var(--a-shadow);
}
.sx-avatar {
    flex: none;
    display: grid;
    place-items: center;
    width: 68px;
    height: 68px;
    border-radius: 50%;
    font-size: 24px;
    font-weight: 800;
    color: #fff;
    background: linear-gradient(135deg, var(--a-pink), #ff7bb8);
    box-shadow:
        0 0 0 4px var(--a-surface),
        0 0 0 6px var(--a-yellow),
        0 12px 24px -10px var(--a-pink);
}
.sx-avatar img {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
}
.sx-hero-text {
    flex: 1;
    min-width: 0;
}
.sx-hero-text h1 {
    margin: 2px 0 0;
    font-size: 22px;
    line-height: 1.2;
    font-weight: 800;
    color: var(--a-ink);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.sx-hero-text p {
    margin: 2px 0 0;
    font-size: 13.5px;
    color: var(--a-muted);
    overflow: hidden;
    text-overflow: ellipsis;
}

/* Tabs */
.sx-tabs {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
}
.sx-tab {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 13px 16px;
    border-radius: 16px;
    border: 1.5px solid var(--a-line);
    background: var(--a-surface);
    color: var(--a-ink-2);
    text-decoration: none;
    transition:
        border-color 0.2s,
        background-color 0.2s,
        transform 0.2s var(--a-ease),
        box-shadow 0.2s;
}
.sx-tab:hover {
    transform: translateY(-2px);
    border-color: var(--a-line-strong);
}
.sx-tab > svg {
    flex: none;
    width: 38px;
    height: 38px;
    padding: 8px;
    border-radius: 12px;
    color: var(--a-muted);
    background: var(--a-surface-2);
    transition:
        color 0.2s,
        background-color 0.2s;
}
.sx-tab strong {
    display: block;
    font-size: 14px;
    color: var(--a-ink);
}
.sx-tab small {
    display: block;
    font-size: 12px;
    color: var(--a-muted);
}
.sx-tab.on {
    border-color: var(--a-pink);
    background: var(--a-pink-soft);
    box-shadow: 0 0 0 3px var(--a-pink-soft);
}
.sx-tab.on > svg {
    color: #fff;
    background: var(--a-pink);
}

/* Shared building blocks used by the settings pages */
.sx-body {
    display: flex;
    flex-direction: column;
    gap: 18px;
}
.sx-body :deep(.sx-card) {
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 24px;
    border-radius: 20px;
    border: 1px solid var(--a-line);
    background: var(--a-surface);
    box-shadow: var(--a-shadow);
}
.sx-body :deep(.sx-card:empty) {
    display: none;
}
.sx-body :deep(.sx-card-head h2) {
    margin: 0;
    font-size: 16px;
    font-weight: 800;
    color: var(--a-ink);
}
.sx-body :deep(.sx-card-head p) {
    margin: 3px 0 0;
    font-size: 13px;
    line-height: 1.5;
    color: var(--a-muted);
}
.sx-body :deep(.sx-grid) {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
}
.sx-body :deep(.sx-field) {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}
.sx-body :deep(.sx-field > label) {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--a-ink-2);
}
.sx-body :deep(.sx-actions) {
    display: flex;
    align-items: center;
    gap: 12px;
    padding-top: 4px;
}
.sx-body :deep(.sx-notice) {
    padding: 11px 14px;
    border-radius: 12px;
    font-size: 13px;
    line-height: 1.5;
    color: var(--a-warn);
    background: var(--a-warn-soft);
}
.sx-body :deep(.sx-notice button) {
    font-weight: 700;
    text-decoration: underline;
    cursor: pointer;
}
.sx-body :deep(.sx-ok) {
    padding: 11px 14px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 600;
    color: var(--a-good);
    background: var(--a-good-soft);
}
.sx-body :deep(.sx-danger) {
    border-color: color-mix(in srgb, var(--a-bad) 30%, var(--a-line));
}
.sx-body :deep(.sx-danger .sx-card-head h2) {
    color: var(--a-bad);
}

@media (max-width: 720px) {
    .sx-tabs {
        grid-template-columns: 1fr;
    }
    .sx-tab small {
        display: none;
    }
    .sx-body :deep(.sx-grid) {
        grid-template-columns: 1fr;
    }
    .sx-hero {
        padding: 16px;
        gap: 14px;
    }
    .sx-avatar {
        width: 54px;
        height: 54px;
        font-size: 19px;
    }
    .sx-role {
        display: none;
    }
    .sx-body :deep(.sx-card) {
        padding: 18px;
    }
}
</style>
