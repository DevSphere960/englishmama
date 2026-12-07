<script setup lang="ts">
import { Head, useForm } from '@inertiajs/vue3';

const props = defineProps<{ settings: Record<string, string | null> }>();

const form = useForm({
    settings: {
        meta_pixel_id: props.settings.meta_pixel_id ?? '',
        google_analytics_id: props.settings.google_analytics_id ?? '',
        whatsapp_number: props.settings.whatsapp_number ?? '',
        contact_email: props.settings.contact_email ?? '',
        paypal_client_id: props.settings.paypal_client_id ?? '',
    },
});

const save = () => form.post('/admin/settings', { preserveScroll: true });
</script>

<template>
    <Head title="Keys & tracking" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Website</span>
            <h1 class="a-title">Keys & tracking</h1>
            <p class="a-sub">
                Marketing tracking, contact details and payment keys used across
                the website.
            </p>
        </div>
    </div>

    <form class="a-grid a-grid-2" @submit.prevent="save">
        <section class="a-card">
            <div class="a-card-head">
                <h2 class="a-card-title">Tracking for ads</h2>
            </div>
            <div class="a-form">
                <div class="a-field">
                    <label class="a-label" for="ks-px"
                        >Meta / Facebook Pixel ID</label
                    >
                    <input
                        id="ks-px"
                        v-model="form.settings.meta_pixel_id"
                        class="a-input a-mono"
                        placeholder="123456789012345"
                    />
                    <span class="a-hint">Found in Meta Events Manager.</span>
                </div>
                <div class="a-field">
                    <label class="a-label" for="ks-ga"
                        >Google Analytics measurement ID</label
                    >
                    <input
                        id="ks-ga"
                        v-model="form.settings.google_analytics_id"
                        class="a-input a-mono"
                        placeholder="G-ABC123XYZ"
                    />
                    <span class="a-hint"
                        >Google Analytics → Admin → Data streams.</span
                    >
                </div>
            </div>
        </section>

        <section class="a-card">
            <div class="a-card-head">
                <h2 class="a-card-title">Contact & payments</h2>
            </div>
            <div class="a-form">
                <div class="a-field">
                    <label class="a-label" for="ks-wa"
                        >WhatsApp number (with country code)</label
                    >
                    <input
                        id="ks-wa"
                        v-model="form.settings.whatsapp_number"
                        class="a-input"
                        placeholder="447700900077"
                    />
                </div>
                <div class="a-field">
                    <label class="a-label" for="ks-mail">Contact email</label>
                    <input
                        id="ks-mail"
                        v-model="form.settings.contact_email"
                        type="email"
                        class="a-input"
                        placeholder="hello@englishmama.co.uk"
                    />
                </div>
                <div class="a-field">
                    <label class="a-label" for="ks-pp">PayPal client ID</label>
                    <input
                        id="ks-pp"
                        v-model="form.settings.paypal_client_id"
                        class="a-input a-mono"
                    />
                    <span class="a-hint"
                        >The PayPal secret stays in the server's .env file and
                        is never shown here.</span
                    >
                </div>
            </div>
        </section>

        <div>
            <button
                type="submit"
                class="a-btn primary"
                :disabled="form.processing"
            >
                Save settings
            </button>
        </div>
    </form>
</template>
