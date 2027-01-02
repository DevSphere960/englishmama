<script setup lang="ts">
import { Form, Head } from '@inertiajs/vue3';
import GoogleButton from '@/components/GoogleButton.vue';
import { useTranslations } from '@/composables/useTranslations';
import InputError from '@/components/InputError.vue';
import PasswordInput from '@/components/PasswordInput.vue';
import TextLink from '@/components/TextLink.vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { store } from '@/routes/register';

defineProps<{
    passwordRules: string;
}>();

const { locale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);

defineOptions({
    layout: {
        title: 'Enroll in English Mama',
        description:
            'Create your free student account to book lessons, get worksheets and keep every receipt in one place.',
        titlePl: 'Dołącz do English Mama',
        descriptionPl:
            'Załóż darmowe konto ucznia, aby rezerwować lekcje, pobierać materiały i mieć wszystkie potwierdzenia w jednym miejscu.',
    },
});
</script>

<template>
    <Head title="Enroll Now" />

    <GoogleButton
        :label="L('Sign up with Google', 'Zarejestruj się przez Google')"
    />

    <Form
        v-bind="store.form()"
        :reset-on-success="['password', 'password_confirmation']"
        v-slot="{ errors, processing }"
        class="flex flex-col gap-6"
    >
        <div class="grid gap-6">
            <div class="grid gap-2">
                <Label for="name">{{ L('Name', 'Imię i nazwisko') }}</Label>
                <Input
                    id="name"
                    type="text"
                    required
                    v-focus
                    :tabindex="1"
                    autocomplete="name"
                    name="name"
                    :placeholder="L('Full name', 'Imię i nazwisko')"
                />
                <InputError :message="errors.name" />
            </div>

            <div class="grid gap-2">
                <Label for="email">{{
                    L('Email address', 'Adres e-mail')
                }}</Label>
                <Input
                    id="email"
                    type="email"
                    required
                    :tabindex="2"
                    autocomplete="email"
                    name="email"
                    placeholder="email@example.com"
                />
                <InputError :message="errors.email" />
            </div>

            <div class="grid gap-2">
                <Label for="password">{{ L('Password', 'Hasło') }}</Label>
                <PasswordInput
                    id="password"
                    required
                    :tabindex="3"
                    autocomplete="new-password"
                    name="password"
                    :placeholder="L('Password', 'Hasło')"
                    :passwordrules="passwordRules"
                />
                <InputError :message="errors.password" />
            </div>

            <div class="grid gap-2">
                <Label for="password_confirmation">{{
                    L('Confirm password', 'Powtórz hasło')
                }}</Label>
                <PasswordInput
                    id="password_confirmation"
                    required
                    :tabindex="4"
                    autocomplete="new-password"
                    name="password_confirmation"
                    :placeholder="L('Confirm password', 'Powtórz hasło')"
                    :passwordrules="passwordRules"
                />
                <InputError :message="errors.password_confirmation" />
            </div>

            <Button
                type="submit"
                class="auth-submit"
                tabindex="5"
                :disabled="processing"
                data-test="register-user-button"
            >
                <Spinner v-if="processing" />
                <span>{{
                    L(
                        'Enroll Now: Create My Free Account',
                        'Dołącz teraz: załóż darmowe konto',
                    )
                }}</span>
                <i aria-hidden="true">→</i>
            </Button>
        </div>

        <div class="text-center text-sm text-muted-foreground">
            {{ L('Already have an account?', 'Masz już konto?') }}
            <TextLink
                :href="login()"
                class="underline underline-offset-4"
                :tabindex="6"
                >{{ L('Log In', 'Zaloguj się') }}</TextLink
            >
        </div>
    </Form>
</template>
