<script setup lang="ts">
import { Form, Head } from '@inertiajs/vue3';
import { useTranslations } from '@/composables/useTranslations';
import InputError from '@/components/InputError.vue';
import PasswordInput from '@/components/PasswordInput.vue';
import TextLink from '@/components/TextLink.vue';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import GoogleButton from '@/components/GoogleButton.vue';
import PasskeyVerify from '@/components/PasskeyVerify.vue';

defineOptions({
    layout: {
        title: 'Welcome Back',
        description:
            'Log in to see your lessons, worksheets and receipts in your Student Dashboard.',
        titlePl: 'Witaj z powrotem',
        descriptionPl:
            'Zaloguj się, aby zobaczyć lekcje, materiały i potwierdzenia płatności w Panelu Ucznia.',
    },
});

defineProps<{
    status?: string;
    canResetPassword: boolean;
}>();

const { locale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);
</script>

<template>
    <Head title="Log In" />

    <div
        v-if="status"
        class="mb-4 text-center text-sm font-medium text-green-600"
    >
        {{ status }}
    </div>

    <GoogleButton
        :label="L('Continue with Google', 'Kontynuuj przez Google')"
    />

    <PasskeyVerify
        :label="L('Sign in with a passkey', 'Zaloguj się kluczem dostępu')"
        :separator="L('Or continue with email', 'Lub użyj e-maila')"
    />

    <Form
        v-bind="store.form()"
        :reset-on-success="['password']"
        v-slot="{ errors, processing }"
        class="flex flex-col gap-6"
    >
        <div class="grid gap-6">
            <div class="grid gap-2">
                <Label for="email">{{
                    L('Email address', 'Adres e-mail')
                }}</Label>
                <Input
                    id="email"
                    type="email"
                    name="email"
                    required
                    v-focus
                    :tabindex="1"
                    autocomplete="email"
                    placeholder="email@example.com"
                />
                <InputError :message="errors.email" />
            </div>

            <div class="grid gap-2">
                <div class="flex items-center justify-between">
                    <Label for="password">{{ L('Password', 'Hasło') }}</Label>
                    <TextLink
                        v-if="canResetPassword"
                        :href="request()"
                        class="text-sm"
                        :tabindex="5"
                    >
                        {{ L('Forgot your password?', 'Nie pamiętasz hasła?') }}
                    </TextLink>
                </div>
                <PasswordInput
                    id="password"
                    name="password"
                    required
                    :tabindex="2"
                    autocomplete="current-password"
                    :placeholder="L('Password', 'Hasło')"
                />
                <InputError :message="errors.password" />
            </div>

            <div class="flex items-center justify-between">
                <Label for="remember" class="flex items-center space-x-3">
                    <Checkbox id="remember" name="remember" :tabindex="3" />
                    <span>{{ L('Remember me', 'Zapamiętaj mnie') }}</span>
                </Label>
            </div>

            <Button
                type="submit"
                class="auth-submit"
                :tabindex="4"
                :disabled="processing"
                data-test="login-button"
            >
                <Spinner v-if="processing" />
                <span>{{ L('Log In', 'Zaloguj się') }}</span>
                <i aria-hidden="true">→</i>
            </Button>
        </div>

        <div class="text-center text-sm text-muted-foreground">
            {{ L('New to English Mama?', 'Pierwszy raz w English Mama?') }}
            <TextLink :href="register()" :tabindex="5">{{
                L('Enroll Now', 'Dołącz teraz')
            }}</TextLink>
        </div>
    </Form>
</template>
