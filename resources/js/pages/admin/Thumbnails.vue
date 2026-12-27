<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import ThumbnailMaker from '@/components/admin/ThumbnailMaker.vue';
</script>

<template>
    <Head title="Cover Maker" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Tools</span>
            <h1 class="a-title">Cover Maker</h1>
            <p class="a-sub">
                Make a bright 512 × 512 cover picture from a few words, in
                seconds. Download it, or use the same tool inside Demo Lessons,
                Stories &amp; Videos and Worksheets.
            </p>
        </div>
    </div>

    <section class="a-card" style="padding: 24px">
        <ThumbnailMaker mode="page" />
    </section>
</template>
