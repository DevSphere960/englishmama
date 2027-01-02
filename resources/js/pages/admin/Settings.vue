<script setup lang="ts">
import { Head, useForm } from '@inertiajs/vue3';
import { ref } from 'vue';

const props = defineProps<{ settings: Record<string, string | null> }>();

const logoPreview = ref<string>(props.settings.site_logo ?? '');

const form = useForm({
    logo_file: null as File | null,
    remove_logo: false,
    settings: {
        brand_sub: props.settings.brand_sub ?? 'English',
        brand_main: props.settings.brand_main ?? 'Mama',
        tagline: props.settings.tagline ?? '',
        phone: props.settings.phone ?? '+44 7700 900077',
        instagram_url: props.settings.instagram_url ?? '',
        tiktok_url: props.settings.tiktok_url ?? '',
        meta_pixel_id: props.settings.meta_pixel_id ?? '',
        google_analytics_id: props.settings.google_analytics_id ?? '',
        whatsapp_number: props.settings.whatsapp_number ?? '',
        contact_email: props.settings.contact_email ?? '',
        paypal_client_id: props.settings.paypal_client_id ?? '',
        r2_account_id: props.settings.r2_account_id ?? '',
        r2_access_key_id: props.settings.r2_access_key_id ?? '',
        r2_secret_access_key: props.settings.r2_secret_access_key ?? '',
        r2_bucket: props.settings.r2_bucket ?? '',
        r2_public_url: props.settings.r2_public_url ?? '',
    },
});

const onLogoPick = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0] ?? null;
    form.logo_file = file;
    form.remove_logo = false;
    if (file) {
        logoPreview.value = URL.createObjectURL(file);
    }
};

const clearLogo = () => {
    form.logo_file = null;
    form.remove_logo = true;
    logoPreview.value = '';
};

const save = () =>
    form.post('/admin/settings', {
        forceFormData: true,
        preserveScroll: true,
    });
</script>

<template>
    <Head title="Settings & Branding" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Website</span>
            <h1 class="a-title">Settings & Branding</h1>
            <p class="a-sub">
                Update your logo, brand name, contact details, social links and
                payment/tracking keys used across the website.
            </p>
        </div>
    </div>

    <form class="a-grid a-grid-2" @submit.prevent="save">
        <section class="a-card">
            <div class="a-card-head">
                <h2 class="a-card-title">Logo & Brand Identity</h2>
            </div>
            <div class="a-form">
                <div class="a-field">
                    <label class="a-label" for="st-logo">Site Logo</label>
                    <div
                        v-if="logoPreview"
                        style="
                            display: flex;
                            align-items: center;
                            gap: 12px;
                            margin-bottom: 8px;
                        "
                    >
                        <img
                            :src="logoPreview"
                            alt="Current logo"
                            style="
                                height: 48px;
                                width: auto;
                                border-radius: 10px;
                                border: 1px solid var(--a-line);
                                padding: 4px;
                                background: #fff;
                            "
                        />
                        <button
                            type="button"
                            class="a-btn sm"
                            @click="clearLogo"
                        >
                            Reset to Default M. Icon
                        </button>
                    </div>
                    <input
                        id="st-logo"
                        type="file"
                        accept="image/*"
                        class="a-input"
                        @change="onLogoPick"
                    />
                    <span class="a-hint"
                        >PNG, SVG or WebP logo shown in the header and
                        footer.</span
                    >
                </div>

                <div class="a-row">
                    <div class="a-field">
                        <label class="a-label" for="st-bsub"
                            >Brand Top Text</label
                        >
                        <input
                            id="st-bsub"
                            v-model="form.settings.brand_sub"
                            class="a-input"
                            placeholder="English"
                        />
                    </div>
                    <div class="a-field">
                        <label class="a-label" for="st-bmain"
                            >Brand Main Name</label
                        >
                        <input
                            id="st-bmain"
                            v-model="form.settings.brand_main"
                            class="a-input"
                            placeholder="Mama"
                        />
                    </div>
                </div>

                <div class="a-field">
                    <label class="a-label" for="st-tag">Footer Tagline</label>
                    <input
                        id="st-tag"
                        v-model="form.settings.tagline"
                        class="a-input"
                        placeholder="Learn • Speak • Achieve with Joy"
                    />
                </div>

                <div class="a-row">
                    <div class="a-field">
                        <label class="a-label" for="st-ig">Instagram URL</label>
                        <input
                            id="st-ig"
                            v-model="form.settings.instagram_url"
                            class="a-input"
                            placeholder="https://instagram.com/englishmama.uk"
                        />
                    </div>
                    <div class="a-field">
                        <label class="a-label" for="st-tt">TikTok URL</label>
                        <input
                            id="st-tt"
                            v-model="form.settings.tiktok_url"
                            class="a-input"
                            placeholder="https://tiktok.com/@englishmama_uk"
                        />
                    </div>
                </div>
            </div>
        </section>

        <section class="a-card">
            <div class="a-card-head">
                <h2 class="a-card-title">Contact, Payments & Tracking</h2>
            </div>
            <div class="a-form">
                <div class="a-row">
                    <div class="a-field">
                        <label class="a-label" for="ks-ph">Phone Number</label>
                        <input
                            id="ks-ph"
                            v-model="form.settings.phone"
                            class="a-input"
                            placeholder="+44 7700 900077"
                        />
                    </div>
                    <div class="a-field">
                        <label class="a-label" for="ks-wa"
                            >WhatsApp Number</label
                        >
                        <input
                            id="ks-wa"
                            v-model="form.settings.whatsapp_number"
                            class="a-input"
                            placeholder="447700900077"
                        />
                    </div>
                </div>

                <div class="a-field">
                    <label class="a-label" for="ks-mail">Contact Email</label>
                    <input
                        id="ks-mail"
                        v-model="form.settings.contact_email"
                        type="email"
                        class="a-input"
                        placeholder="support@englishmama.network"
                    />
                </div>

                <div class="a-field">
                    <label class="a-label" for="ks-pp">PayPal Client ID</label>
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

                <div class="a-row">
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
                    </div>
                    <div class="a-field">
                        <label class="a-label" for="ks-ga"
                            >Google Analytics ID</label
                        >
                        <input
                            id="ks-ga"
                            v-model="form.settings.google_analytics_id"
                            class="a-input a-mono"
                            placeholder="G-ABC123XYZ"
                        />
                    </div>
                </div>
            </div>
        </section>

        <section class="a-card" style="grid-column: 1 / -1">
            <div class="a-card-head">
                <h2 class="a-card-title">
                    Cloudflare R2 Bucket Storage (10 GB Free)
                </h2>
            </div>
            <p class="a-hint" style="margin: 0 0 12px">
                Optional: Connect your free 10 GB Cloudflare R2 bucket to stream
                videos and PDFs from Cloudflare CDN, or leave blank to store
                files on Laravel Server (/storage).
            </p>
            <div class="a-form">
                <div class="a-row three">
                    <div class="a-field">
                        <label class="a-label" for="r2-acc"
                            >Cloudflare Account ID</label
                        >
                        <input
                            id="r2-acc"
                            v-model="form.settings.r2_account_id"
                            class="a-input a-mono"
                            placeholder="32-char account ID"
                        />
                    </div>
                    <div class="a-field">
                        <label class="a-label" for="r2-bucket"
                            >R2 Bucket Name</label
                        >
                        <input
                            id="r2-bucket"
                            v-model="form.settings.r2_bucket"
                            class="a-input a-mono"
                            placeholder="englishmama-media"
                        />
                    </div>
                    <div class="a-field">
                        <label class="a-label" for="r2-pub"
                            >Public Bucket URL (r2.dev or custom domain)</label
                        >
                        <input
                            id="r2-pub"
                            v-model="form.settings.r2_public_url"
                            class="a-input a-mono"
                            placeholder="https://pub-xxxx.r2.dev"
                        />
                    </div>
                </div>
                <div class="a-row">
                    <div class="a-field">
                        <label class="a-label" for="r2-key"
                            >R2 Access Key ID</label
                        >
                        <input
                            id="r2-key"
                            v-model="form.settings.r2_access_key_id"
                            class="a-input a-mono"
                        />
                    </div>
                    <div class="a-field">
                        <label class="a-label" for="r2-sec"
                            >R2 Secret Access Key</label
                        >
                        <input
                            id="r2-sec"
                            v-model="form.settings.r2_secret_access_key"
                            type="password"
                            class="a-input a-mono"
                        />
                    </div>
                </div>
            </div>
        </section>

        <div>
            <button
                type="submit"
                class="a-btn primary"
                :disabled="form.processing"
            >
                Save Settings
            </button>
        </div>
    </form>
</template>
