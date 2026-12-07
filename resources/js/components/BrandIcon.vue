<script setup>
/** Brand logos from Phosphor (same visual family as every other icon on the site). */
import {
    PhInstagramLogo,
    PhTiktokLogo,
    PhWhatsappLogo,
    PhFacebookLogo,
    PhYoutubeLogo,
    PhLinkedinLogo,
} from '@phosphor-icons/vue';

const props = defineProps({
    name: {
        type: String,
        required: true,
        validator: (v) =>
            [
                'instagram',
                'tiktok',
                'whatsapp',
                'facebook',
                'youtube',
                'linkedin',
            ].includes(v),
    },
});

const icons = {
    instagram: PhInstagramLogo,
    tiktok: PhTiktokLogo,
    whatsapp: PhWhatsappLogo,
    facebook: PhFacebookLogo,
    youtube: PhYoutubeLogo,
    linkedin: PhLinkedinLogo,
};
</script>

<template>
    <component :is="icons[props.name]" weight="regular" aria-hidden="true" />
</template>
