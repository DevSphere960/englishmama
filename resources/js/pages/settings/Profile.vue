<script setup lang="ts">
import { Form, Head, Link, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/DeleteUser.vue';
import InputError from '@/components/InputError.vue';
import { edit } from '@/routes/profile';
import { send } from '@/routes/verification';

defineOptions({
    layout: {
        breadcrumbs: [
            {
                title: 'Profile settings',
                href: edit(),
            },
        ],
    },
});

const page = usePage();
const user = computed(() => page.props.auth.user);
</script>

<template>
    <Head title="Profile settings" />

    <h1 class="sr-only">Profile settings</h1>

    <section class="sx-card">
        <header class="sx-card-head">
            <h2>Personal details</h2>
            <p>This is how your name appears to students and coaches.</p>
        </header>

        <Form
            v-bind="ProfileController.update.form()"
            class="sx-form"
            v-slot="{ errors, processing, recentlySuccessful }"
        >
            <div class="sx-grid">
                <div class="sx-field">
                    <label for="name">Full name</label>
                    <input
                        id="name"
                        class="a-input"
                        name="name"
                        :value="user.name"
                        required
                        autocomplete="name"
                        placeholder="Your full name"
                    />
                    <InputError :message="errors.name" />
                </div>

                <div class="sx-field">
                    <label for="email">Email address</label>
                    <input
                        id="email"
                        type="email"
                        class="a-input"
                        name="email"
                        :value="user.email"
                        required
                        autocomplete="username"
                        placeholder="you@example.com"
                    />
                    <InputError :message="errors.email" />
                </div>
            </div>

            <div
                v-if="page.props.mustVerifyEmail && !user.email_verified_at"
                class="sx-notice"
            >
                Your email address is not verified yet.
                <Link :href="send()" as="button" type="button">
                    Send the verification email again
                </Link>
            </div>
            <div
                v-if="page.props.status === 'verification-link-sent'"
                class="sx-ok"
            >
                A new verification link has been sent to your email address.
            </div>

            <div class="sx-actions">
                <button
                    type="submit"
                    class="a-btn primary"
                    :disabled="processing"
                    data-test="update-profile-button"
                >
                    {{ processing ? 'Saving…' : 'Save Changes' }}
                </button>
                <span v-if="recentlySuccessful" class="sx-saved">✓ Saved</span>
            </div>
        </Form>
    </section>

    <DeleteUser />
</template>

<style scoped>
.sx-form {
    display: flex;
    flex-direction: column;
    gap: 18px;
}
.sx-saved {
    font-size: 13px;
    font-weight: 700;
    color: var(--a-good);
}
</style>
