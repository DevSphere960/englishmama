<script setup lang="ts">
import { Head, Link, router, useForm, usePage } from '@inertiajs/vue3';
import {
    PhCamera,
    PhCheckCircle,
    PhTrash,
    PhWarningCircle,
} from '@phosphor-icons/vue';
import { computed, ref } from 'vue';
import DeleteUser from '@/components/DeleteUser.vue';
import InputError from '@/components/InputError.vue';
import { useTranslations } from '@/composables/useTranslations';
import { edit } from '@/routes/profile';
import { send } from '@/routes/verification';

defineOptions({
    layout: { breadcrumbs: [{ title: 'Profile settings', href: edit() }] },
});

const page = usePage();
const user = computed(() => page.props.auth.user as Record<string, any>);
const { locale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);

const form = useForm({
    name: user.value.name ?? '',
    email: user.value.email ?? '',
    phone: user.value.phone ?? '',
});
const save = () =>
    form.patch('/settings/profile', {
        preserveScroll: true,
        onSuccess: () => form.defaults(),
    });

const photo = useForm({ photo: null as File | null });
const input = ref<HTMLInputElement | null>(null);
const upload = (e: Event) => {
    photo.photo = (e.target as HTMLInputElement).files?.[0] ?? null;
    if (!photo.photo) return;
    photo.post('/settings/photo', {
        forceFormData: true,
        preserveScroll: true,
        onFinish: () => {
            photo.photo = null;
            if (input.value) input.value.value = '';
        },
    });
};
const removePhoto = () =>
    router.delete('/settings/photo', { preserveScroll: true });

const initials = computed(() =>
    String(user.value.name || '?')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase(),
);
const since = computed(() =>
    user.value.created_at
        ? new Date(user.value.created_at).toLocaleDateString(
              locale.value === 'pl' ? 'pl-PL' : 'en-GB',
              { month: 'long', year: 'numeric' },
          )
        : '—',
);
</script>

<template>
    <Head :title="L('My Profile', 'Mój profil')" />
    <h1 class="sr-only">{{ L('My Profile', 'Mój profil') }}</h1>

    <div class="pf">
        <section class="sx-card pf-main">
            <header class="sx-card-head">
                <h2>{{ L('Personal details', 'Dane osobowe') }}</h2>
                <p>
                    {{
                        L(
                            'We use these for your lessons, invoices and messages.',
                            'Używamy ich do lekcji, faktur i wiadomości.',
                        )
                    }}
                </p>
            </header>

            <form class="pf-form" @submit.prevent="save">
                <div class="sx-field">
                    <label for="name">{{
                        L('Full name', 'Imię i nazwisko')
                    }}</label>
                    <input
                        id="name"
                        v-model="form.name"
                        class="a-input"
                        name="name"
                        required
                        maxlength="255"
                        autocomplete="name"
                    />
                    <InputError :message="form.errors.name" />
                </div>
                <div class="sx-grid">
                    <div class="sx-field">
                        <label for="email">{{
                            L('Email address', 'Adres e-mail')
                        }}</label>
                        <input
                            id="email"
                            v-model="form.email"
                            type="email"
                            class="a-input"
                            name="email"
                            required
                            maxlength="255"
                            autocomplete="username"
                        />
                        <InputError :message="form.errors.email" />
                    </div>
                    <div class="sx-field">
                        <label for="phone"
                            >{{
                                L('Phone or WhatsApp', 'Telefon lub WhatsApp')
                            }}
                            <em>{{ L('Optional', 'Opcjonalnie') }}</em></label
                        >
                        <input
                            id="phone"
                            v-model="form.phone"
                            type="tel"
                            class="a-input"
                            name="phone"
                            maxlength="40"
                            autocomplete="tel"
                            placeholder="+44 7700 900123"
                        />
                        <InputError :message="form.errors.phone" />
                    </div>
                </div>

                <div
                    v-if="page.props.mustVerifyEmail && !user.email_verified_at"
                    class="sx-notice"
                >
                    {{
                        L(
                            'Your email address is not verified yet.',
                            'Twój adres e-mail nie jest jeszcze potwierdzony.',
                        )
                    }}
                    <Link :href="send()" as="button" type="button">{{
                        L(
                            'Send the verification email again',
                            'Wyślij ponownie e-mail weryfikacyjny',
                        )
                    }}</Link>
                </div>
                <div
                    v-if="page.props.status === 'verification-link-sent'"
                    class="sx-ok"
                >
                    {{
                        L(
                            'A new verification link has been sent to your email address.',
                            'Nowy link weryfikacyjny został wysłany na Twój e-mail.',
                        )
                    }}
                </div>

                <div class="sx-actions pf-actions">
                    <button
                        type="submit"
                        class="a-btn primary"
                        :disabled="form.processing || !form.isDirty"
                        data-test="update-profile-button"
                    >
                        {{
                            form.processing
                                ? L('Saving…', 'Zapisywanie…')
                                : L('Save Changes', 'Zapisz zmiany')
                        }}
                    </button>
                    <span
                        v-if="form.recentlySuccessful"
                        class="pf-saved"
                        role="status"
                        ><PhCheckCircle weight="fill" />
                        {{ L('Saved', 'Zapisano') }}</span
                    >
                    <span v-else-if="form.isDirty" class="pf-dirty">{{
                        L('You have unsaved changes', 'Masz niezapisane zmiany')
                    }}</span>
                </div>
            </form>
        </section>

        <aside class="sx-card pf-side">
            <div class="pf-photo">
                <span class="pf-face">
                    <img
                        v-if="user.avatar"
                        :src="user.avatar"
                        :alt="user.name"
                    />
                    <template v-else>{{ initials }}</template>
                </span>
                <h2>{{ L('Profile photo', 'Zdjęcie profilowe') }}</h2>
                <p>JPG, PNG, WebP · max 5 MB</p>
                <input
                    ref="input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    class="sr-only"
                    tabindex="-1"
                    :aria-label="L('Profile photo', 'Zdjęcie profilowe')"
                    @change="upload"
                />
                <div class="pf-btns">
                    <button
                        type="button"
                        class="a-btn sm"
                        :disabled="photo.processing"
                        @click="input?.click()"
                    >
                        <PhCamera />
                        {{
                            photo.processing
                                ? L('Uploading…', 'Wysyłanie…')
                                : user.avatar
                                  ? L('Change Photo', 'Zmień zdjęcie')
                                  : L('Add Photo', 'Dodaj zdjęcie')
                        }}
                    </button>
                    <button
                        v-if="user.avatar"
                        type="button"
                        class="a-btn ghost sm"
                        @click="removePhoto"
                    >
                        <PhTrash /> {{ L('Remove', 'Usuń') }}
                    </button>
                </div>
                <InputError :message="photo.errors.photo" />
            </div>
            <dl class="pf-facts">
                <div>
                    <dt>{{ L('Member since', 'Z nami od') }}</dt>
                    <dd>{{ since }}</dd>
                </div>
                <div>
                    <dt>{{ L('Email', 'E-mail') }}</dt>
                    <dd v-if="user.email_verified_at" class="ok">
                        <PhCheckCircle weight="fill" />
                        {{ L('Verified', 'Potwierdzony') }}
                    </dd>
                    <dd v-else class="wait">
                        <PhWarningCircle weight="fill" />
                        {{ L('Not verified', 'Niepotwierdzony') }}
                    </dd>
                </div>
            </dl>
        </aside>
    </div>

    <DeleteUser />
</template>

<style scoped>
.pf {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 320px;
    gap: 18px;
    align-items: start;
}
.pf-form {
    display: flex;
    flex-direction: column;
    gap: 18px;
}
.sx-field em {
    font-style: normal;
    font-weight: 600;
    color: var(--a-muted);
}
.pf-form .pf-actions.sx-actions {
    flex-wrap: wrap;
    padding-top: 18px !important;
    border-top: 1px solid var(--a-line);
}
.pf-saved {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    font-weight: 700;
    color: var(--a-good);
}
.pf-dirty {
    font-size: 13px;
    color: var(--a-muted);
}
.pf-photo {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 4px;
}
.pf-face {
    display: grid;
    place-items: center;
    width: 116px;
    height: 116px;
    margin-bottom: 10px;
    border-radius: 50%;
    overflow: hidden;
    font-size: 38px;
    font-weight: 800;
    color: var(--a-pink-ink);
    background: var(--a-pink-soft);
    border: 1px solid var(--a-line);
}
.pf-face img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.pf-photo h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 800;
    color: var(--a-ink);
}
.pf-photo p {
    margin: 0;
    font-size: 12.5px;
    color: var(--a-muted);
}
.pf-btns {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    margin-top: 10px;
}
.pf-facts {
    margin: 0;
    border-top: 1px solid var(--a-line);
}
.pf-facts div {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 0;
    font-size: 13.5px;
}
.pf-facts div + div {
    border-top: 1px solid var(--a-line);
}
.pf-facts div:last-child {
    padding-bottom: 0;
}
.pf-facts dt {
    color: var(--a-muted);
}
.pf-facts dd {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin: 0;
    font-weight: 700;
    color: var(--a-ink);
}
.pf-facts dd.ok {
    color: var(--a-good);
}
.pf-facts dd.wait {
    color: var(--a-warn);
}
@media (max-width: 1000px) {
    .pf {
        grid-template-columns: minmax(0, 1fr);
    }
    .pf-side {
        order: -1;
    }
}
</style>
