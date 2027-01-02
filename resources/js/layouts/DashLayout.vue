<script setup lang="ts">
import { Link, router, usePage } from '@inertiajs/vue3';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
    PhArrowSquareOut,
    PhCalendarCheck,
    PhCalendarDots,
    PhChartLineUp,
    PhChatCircleText,
    PhChatsCircle,
    PhNotebook,
    PhEnvelope,
    PhCheckCircle,
    PhFilePdf,
    PhFilmSlate,
    PhPlayCircle,
    PhFolderSimple,
    PhGear,
    PhKey,
    PhList,
    PhMagnifyingGlass,
    PhPackage,
    PhPaintBrushBroad,
    PhSignature,
    PhStamp,
    PhBank,
    PhPaperPlaneTilt,
    PhSignOut,
    PhSquaresFour,
    PhStorefront,
    PhTicket,
    PhUsersThree,
    PhWarningCircle,
} from '@phosphor-icons/vue';
import '../../css/admin.css';
import { initials } from '@/lib/admin';

type NavItem = {
    title: string;
    href: string;
    icon: unknown;
    badge?: number;
    exact?: boolean;
};
type NavGroup = { label?: string; items: NavItem[] };

const page = usePage();
const user = computed(
    () => (page.props.auth as { user?: Record<string, string> })?.user ?? {},
);
const isAdmin = computed(() =>
    ['admin', 'coach'].includes(user.value.role ?? ''),
);
const counts = computed(
    () => (page.props.adminCounts as Record<string, number> | null) ?? {},
);

const groups = computed<NavGroup[]>(() =>
    isAdmin.value
        ? [
              {
                  items: [
                      {
                          title: 'Overview',
                          href: '/coach',
                          icon: PhSquaresFour,
                          exact: true,
                      },
                  ],
              },
              {
                  label: 'Content',
                  items: [
                      {
                          title: 'Categories',
                          href: '/coach/categories',
                          icon: PhFolderSimple,
                      },
                      {
                          title: 'Stories & Videos',
                          href: '/coach/stories',
                          icon: PhFilmSlate,
                      },
                      {
                          title: 'Worksheets',
                          href: '/coach/worksheets',
                          icon: PhFilePdf,
                      },
                      {
                          title: 'Demo Lessons',
                          href: '/coach/demo-lessons',
                          icon: PhPlayCircle,
                      },
                      {
                          title: 'Packages',
                          href: '/coach/packages',
                          icon: PhPackage,
                      },
                      {
                          title: 'Reviews',
                          href: '/coach/reviews',
                          icon: PhChatCircleText,
                          badge: counts.value.pendingReviews,
                      },
                  ],
              },
              {
                  label: 'Tools',
                  items: [
                      {
                          title: 'Sign a PDF',
                          href: '/coach/sign-pdf',
                          icon: PhSignature,
                      },
                      {
                          title: 'Cover Maker',
                          href: '/coach/thumbnails',
                          icon: PhPaintBrushBroad,
                      },
                      {
                          title: 'Signature Settings',
                          href: '/coach/signature',
                          icon: PhStamp,
                      },
                      {
                          title: 'Email Settings',
                          href: '/coach/email',
                          icon: PhPaperPlaneTilt,
                      },
                  ],
              },
              {
                  label: 'Schedule',
                  items: [
                      {
                          title: 'Enquiries',
                          href: '/coach/enquiries',
                          icon: PhEnvelope,
                          badge: counts.value.newEnquiries,
                      },
                      {
                          title: 'Calendar',
                          href: '/coach/calendar',
                          icon: PhCalendarDots,
                      },
                      {
                          title: 'Bookings',
                          href: '/coach/bookings',
                          icon: PhCalendarCheck,
                          badge: counts.value.pendingBookings,
                      },
                  ],
              },
              {
                  label: 'Students',
                  items: [
                      {
                          title: 'Students',
                          href: '/coach/students',
                          icon: PhUsersThree,
                      },
                      {
                          title: 'Homework',
                          href: '/coach/homework',
                          icon: PhNotebook,
                          badge: counts.value.homeworkToReview,
                      },
                      {
                          title: 'Student Chat',
                          href: '/coach/chat',
                          icon: PhChatsCircle,
                          badge: counts.value.unreadChats,
                      },
                      {
                          title: 'Messages',
                          href: '/coach/messages',
                          icon: PhPaperPlaneTilt,
                      },
                      {
                          title: 'Payment History',
                          href: '/coach/payments',
                          icon: PhBank,
                      },
                  ],
              },
              {
                  label: 'Sales',
                  items: [
                      {
                          title: 'Revenue & Orders',
                          href: '/coach/revenue',
                          icon: PhChartLineUp,
                      },
                      {
                          title: 'Coupons',
                          href: '/coach/coupons',
                          icon: PhTicket,
                      },
                  ],
              },

              {
                  label: 'Website',
                  items: [
                      {
                          title: 'SEO',
                          href: '/coach/seo',
                          icon: PhMagnifyingGlass,
                      },
                      {
                          title: 'Shop Page Text',
                          href: '/coach/shop-page',
                          icon: PhStorefront,
                      },
                      {
                          title: 'Keys & Tracking',
                          href: '/coach/settings',
                          icon: PhKey,
                      },
                  ],
              },
          ]
        : [],
);

const path = computed(() => (page.url || '').split('?')[0]);
const isActive = (item: NavItem) =>
    item.exact
        ? path.value === item.href
        : path.value === item.href || path.value.startsWith(`${item.href}/`);
const current = computed(() =>
    groups.value.flatMap((g) => g.items).find(isActive),
);
const onSettings = computed(() => path.value.startsWith('/settings'));

// Mobile drawer
const navOpen = ref(false);
const removeNav = router.on('navigate', () => (navOpen.value = false));

// Top bar border once the page scrolls
const stuck = ref(false);
const onScroll = () => (stuck.value = window.scrollY > 4);
onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }));
onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll);
    removeNav();
});

// Toasts from flash messages and validation errors
type Toast = { id: number; text: string; error?: boolean };
const toasts = ref<Toast[]>([]);
let seq = 0;
const push = (text: string, error = false) => {
    const id = ++seq;
    toasts.value.push({ id, text, error });
    setTimeout(
        () => (toasts.value = toasts.value.filter((t) => t.id !== id)),
        4200,
    );
};

watch(
    () => page.props.flash as { success?: string; error?: string } | undefined,
    (f) => {
        if (f?.success) push(f.success);
        if (f?.error) push(f.error, true);
    },
    { immediate: true },
);

watch(
    () => page.props.errors as Record<string, string> | undefined,
    (errs) => {
        const first = errs && Object.values(errs)[0];
        if (first) push(first, true);
    },
);
</script>

<template>
    <div class="adm" :class="{ 'nav-open': navOpen }">
        <aside class="adm-side" aria-label="Dashboard">
            <Link href="/coach" class="adm-brand">
                <span class="adm-brand-mark" aria-hidden="true">EM</span>
                <span>
                    <span class="adm-brand-name">English Mama</span><br />
                    <span class="adm-brand-role">{{
                        isAdmin ? 'Coach studio' : 'Student space'
                    }}</span>
                </span>
            </Link>

            <nav class="adm-nav">
                <template v-for="(g, gi) in groups" :key="gi">
                    <div v-if="g.label" class="adm-nav-label">
                        {{ g.label }}
                    </div>
                    <Link
                        v-for="item in g.items"
                        :key="item.href"
                        :href="item.href"
                        class="adm-nav-item"
                        :class="{ 'is-active': isActive(item) }"
                        :aria-current="isActive(item) ? 'page' : undefined"
                    >
                        <component
                            :is="item.icon"
                            :weight="isActive(item) ? 'fill' : 'duotone'"
                        />
                        <span>{{ item.title }}</span>
                        <span
                            v-if="item.badge"
                            class="adm-nav-badge"
                            :aria-label="`${item.badge} waiting`"
                            >{{ item.badge }}</span
                        >
                    </Link>
                </template>
            </nav>

            <div class="adm-side-foot">
                <a href="/" class="adm-nav-item" target="_blank" rel="noopener">
                    <PhArrowSquareOut /><span>View Website</span>
                </a>
                <Link
                    href="/settings/profile"
                    class="adm-nav-item"
                    :class="{ 'is-active': onSettings }"
                >
                    <PhGear :weight="onSettings ? 'fill' : 'duotone'" /><span
                        >Account Settings</span
                    >
                </Link>
                <Link
                    href="/logout"
                    method="post"
                    as="button"
                    class="adm-nav-item"
                    style="
                        width: 100%;
                        border: 0;
                        background: none;
                        font: inherit;
                        cursor: pointer;
                        text-align: left;
                    "
                >
                    <PhSignOut /><span>Log Out</span>
                </Link>
                <div class="adm-user">
                    <span class="a-avatar">
                        <img v-if="user.avatar" :src="user.avatar" alt="" />
                        <template v-else>{{ initials(user.name) }}</template>
                    </span>
                    <div style="min-width: 0">
                        <div class="adm-user-name">{{ user.name }}</div>
                        <div class="adm-user-mail">{{ user.email }}</div>
                    </div>
                </div>
            </div>
        </aside>

        <div
            class="adm-scrim"
            aria-hidden="true"
            @click="navOpen = false"
        ></div>

        <div class="adm-main">
            <header class="adm-top" :class="{ 'is-stuck': stuck }">
                <button
                    type="button"
                    class="a-btn icon adm-burger"
                    aria-label="Open menu"
                    @click="navOpen = true"
                >
                    <PhList weight="bold" />
                </button>
                <div class="adm-top-title">
                    {{ isAdmin ? 'Coach studio' : 'Student space' }} /
                    <strong>{{
                        onSettings
                            ? 'Account Settings'
                            : (current?.title ??
                              (path.startsWith('/coach/students/')
                                  ? 'Student'
                                  : 'Dashboard'))
                    }}</strong>
                </div>
                <div class="adm-top-actions">
                    <Link
                        v-if="!isAdmin"
                        href="/booking"
                        class="a-btn primary sm"
                        >Book a Lesson</Link
                    >
                </div>
            </header>

            <main class="adm-content">
                <slot />
            </main>
        </div>

        <div class="a-toasts" aria-live="polite">
            <div
                v-for="t in toasts"
                :key="t.id"
                class="a-toast"
                :class="{ error: t.error }"
            >
                <PhWarningCircle v-if="t.error" weight="fill" />
                <PhCheckCircle v-else weight="fill" />
                <span>{{ t.text }}</span>
            </div>
        </div>
    </div>
</template>
