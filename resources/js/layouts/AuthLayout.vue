<script setup lang="ts">
import AuthSplitLayout from '@/layouts/auth/AuthSplitLayout.vue';

const {
    title = '',
    description = '',
    titlePl = '',
    descriptionPl = '',
} = defineProps<{
    title?: string;
    description?: string;
    titlePl?: string;
    descriptionPl?: string;
}>();
</script>

<template>
    <AuthSplitLayout
        :title="title"
        :description="description"
        :title-pl="titlePl"
        :description-pl="descriptionPl"
    >
        <slot />
    </AuthSplitLayout>
</template>
