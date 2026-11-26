import { createInertiaApp, router } from '@inertiajs/vue3';
import { defineAsyncComponent } from 'vue';
import { initializeTheme } from '@/composables/useAppearance';
import { countUp, initImageFadeIn, magnetic, spotlight } from '@/lib/effects';
import { reveal } from '@/lib/reveal';

const appName = import.meta.env.VITE_APP_NAME || 'English Mama';

// Dashboard / auth / settings layouts pull in the sidebar UI kit and its icons.
// Load them on demand so public pages don't download any of it.
const AppLayout = defineAsyncComponent(() => import('@/layouts/AppLayout.vue'));
const AuthLayout = defineAsyncComponent(() => import('@/layouts/AuthLayout.vue'));
const SettingsLayout = defineAsyncComponent(() => import('@/layouts/settings/Layout.vue'));

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        const publicPages = ['Home', 'Welcome', 'About', 'Services', 'Booking', 'Contact', 'Category', 'Detail'];
        if (publicPages.includes(name)) {
            return null;
        }
        switch (true) {
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    withApp: (app) => {
        app.directive('focus', {
            mounted: (el: HTMLElement, shouldFocus) => {
                if (shouldFocus.value !== false) {
                    el.focus();
                }
            },
        });
        app.directive('reveal', reveal);
        app.directive('spotlight', spotlight);
        app.directive('count-up', countUp);
        app.directive('magnetic', magnetic);
        // Phosphor icon defaults (public site): refined duotone style, sized with the text
        app.provide('weight', 'duotone');
        app.provide('size', '1.2em');
    },
    progress: {
        color: '#e0067a',
    },
});

initImageFadeIn();

// This will set light / dark mode on page load...
initializeTheme();

// Flash toasts only exist on dashboard/auth pages: load the toast library the first time one arrives
router.on('flash', (event) => {
    const data = (event as CustomEvent).detail?.flash?.toast;

    if (data) {
        void import('vue-sonner').then(({ toast }) => {
            const show = toast[data.type as 'success' | 'error' | 'info' | 'warning'] ?? toast;
            show(data.message);
        });
    }
});
