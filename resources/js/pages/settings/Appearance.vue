<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import AppearanceTabs from '@/components/AppearanceTabs.vue';
import { edit } from '@/routes/appearance';

defineOptions({
    layout: {
        breadcrumbs: [
            {
                title: 'Appearance settings',
                href: edit(),
            },
        ],
    },
});
</script>

<template>
    <Head title="Appearance settings" />

    <h1 class="sr-only">Appearance settings</h1>

    <section class="sx-card">
        <header class="sx-card-head">
            <h2>Theme</h2>
            <p>
                Choose how the dashboard looks for you. System follows your
                device.
            </p>
        </header>
        <AppearanceTabs />
    </section>
</template>
