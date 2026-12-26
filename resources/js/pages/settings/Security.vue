<script setup lang="ts">
import { Form, Head } from '@inertiajs/vue3';
import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import InputError from '@/components/InputError.vue';
import PasswordInput from '@/components/PasswordInput.vue';
import { edit } from '@/routes/security';
import type { Props as ManagePasskeysProps } from '@/components/ManagePasskeys.vue';
import ManagePasskeys from '@/components/ManagePasskeys.vue';
import type { Props as ManageTwoFactorProps } from '@/components/ManageTwoFactor.vue';
import ManageTwoFactor from '@/components/ManageTwoFactor.vue';

// oxfmt-ignore
type Props = {
    passwordRules: string;
} & ManagePasskeysProps &
    ManageTwoFactorProps;

const props = defineProps<Props>();

defineOptions({
    layout: {
        breadcrumbs: [
            {
                title: 'Security settings',
                href: edit(),
            },
        ],
    },
});
</script>

<template>
    <Head title="Security settings" />

    <h1 class="sr-only">Security settings</h1>

    <section class="sx-card">
        <header class="sx-card-head">
            <h2>Change password</h2>
            <p>
                Use a long, hard-to-guess password to keep your account safe.
            </p>
        </header>

        <Form
            v-bind="SecurityController.update.form()"
            :options="{
                preserveScroll: true,
            }"
            reset-on-success
            :reset-on-error="[
                'password',
                'password_confirmation',
                'current_password',
            ]"
            class="sx-form"
            v-slot="{ errors, processing, recentlySuccessful }"
        >
            <div class="sx-field">
                <label for="current_password">Current password</label>
                <PasswordInput
                    id="current_password"
                    name="current_password"
                    
                    autocomplete="current-password"
                    placeholder="Current password"
                />
                <InputError :message="errors.current_password" />
            </div>

            <div class="sx-field">
                <label for="password">New password</label>
                <PasswordInput
                    id="password"
                    name="password"
                    
                    autocomplete="new-password"
                    placeholder="New password"
                    :passwordrules="props.passwordRules"
                />
                <InputError :message="errors.password" />
            </div>

            <div class="sx-field">
                <label for="password_confirmation">Confirm password</label>
                <PasswordInput
                    id="password_confirmation"
                    name="password_confirmation"
                    
                    autocomplete="new-password"
                    placeholder="Confirm password"
                    :passwordrules="props.passwordRules"
                />
                <InputError :message="errors.password_confirmation" />
            </div>

            <div class="sx-actions">
                <button
                    type="submit"
                    class="a-btn primary"
                    :disabled="processing"
                    data-test="update-password-button"
                >
                    {{ processing ? 'Saving…' : 'Update Password' }}
                </button>
                <span v-if="recentlySuccessful" class="sx-saved">✓ Saved</span>
            </div>
        </Form>
    </section>

    <div class="sx-card">
        <ManageTwoFactor
            :canManageTwoFactor="canManageTwoFactor"
            :requiresConfirmation="requiresConfirmation"
            :twoFactorEnabled="twoFactorEnabled"
        />
    </div>

    <div class="sx-card">
        <ManagePasskeys
            :canManagePasskeys="canManagePasskeys"
            :passkeys="passkeys"
        />
    </div>
</template>

<style scoped>
.sx-form {
    display: flex;
    flex-direction: column;
    gap: 16px;
    max-width: 440px;
}
.sx-saved {
    font-size: 13px;
    font-weight: 700;
    color: var(--a-good);
}
</style>
