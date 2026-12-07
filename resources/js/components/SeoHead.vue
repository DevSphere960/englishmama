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
        default:
            'English Mama | Colorful & Funky English Coach for Polish Students (UK)',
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
            name="description"
            :content="
                locale === 'pl' && seo?.meta_description_pl
                    ? seo.meta_description_pl
                    : seo?.meta_description ||
                      'Learn British English with high-energy confidence and joy with English Mama in the UK. 1-to-1 lessons, group classes & free trial.'
            "
        />
        <meta v-if="seo?.keywords" name="keywords" :content="seo.keywords" />
        <meta
            property="og:title"
            :content="
                locale === 'pl' && seo?.meta_title_pl
                    ? seo.meta_title_pl
                    : seo?.meta_title || defaultTitle
            "
        />
        <meta
            property="og:description"
            :content="
                locale === 'pl' && seo?.meta_description_pl
                    ? seo.meta_description_pl
                    : seo?.meta_description || ''
            "
        />
        <meta
            v-if="seo?.og_image"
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
