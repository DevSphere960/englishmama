<script setup>
import Home from './Home.vue';

defineProps({
    stories: Array,
    packages: Array,
    learningTabs: Array,
    comments: Array,
    seo: Object,
    settings: Object,
});
</script>

<template>
    <Home
        :stories="stories"
        :packages="packages"
        :learningTabs="learningTabs"
        :comments="comments"
        :seo="seo"
        :settings="settings"
    />
</template>
