<script setup>
import { Head } from '@inertiajs/vue3';
import { useTranslations } from '../composables/useTranslations';

const props = defineProps({
    seo: {
        type: Object,
        default: () => null,
    },
    defaultTitle: {
        type: String,
        default: 'English Mama | Online English Lessons for Polish Speakers',
    },
});

const { locale } = useTranslations();
</script>

<template>
    <Head>
        <title>
            {{
                locale === 'pl' && seo?.meta_title_pl
                    ? seo.meta_title_pl
                    : seo?.meta_title || defaultTitle
            }}
        </title>
        <meta
            head-key="description"
            name="description"
            :content="
                locale === 'pl' && seo?.meta_description_pl
                    ? seo.meta_description_pl
                    : seo?.meta_description ||
                      'Learn British English with high-energy confidence and joy with English Mama in the UK. 1-to-1 lessons, group classes & free trial.'
            "
        />
        <meta
            v-if="seo?.keywords"
            head-key="keywords"
            name="keywords"
            :content="seo.keywords"
        />
        <meta
            head-key="og:title"
            property="og:title"
            :content="
                locale === 'pl' && seo?.meta_title_pl
                    ? seo.meta_title_pl
                    : seo?.meta_title || defaultTitle
            "
        />
        <meta
            head-key="og:description"
            property="og:description"
            :content="
                locale === 'pl' && seo?.meta_description_pl
                    ? seo.meta_description_pl
                    : seo?.meta_description || ''
            "
        />
        <meta
            v-if="seo?.og_image"
            head-key="og:image"
            property="og:image"
            :content="seo.og_image"
        />
        <link
            v-if="seo?.canonical_url"
            rel="canonical"
            :href="seo.canonical_url"
        />
    </Head>
</template>
