<script setup lang="ts">
import { usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import DashLayout from '@/layouts/DashLayout.vue';
import StudentLayout from '@/layouts/StudentLayout.vue';

const page = usePage();
const isCoach = computed(() =>
    ['admin', 'coach'].includes(
        (page.props.auth as { user?: { role?: string } })?.user?.role ?? '',
    ),
);
</script>

<template>
    <component :is="isCoach ? DashLayout : StudentLayout">
        <slot />
    </component>
</template>
