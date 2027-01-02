<script setup lang="ts">
import { Form } from '@inertiajs/vue3';
import { useTemplateRef } from 'vue';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import InputError from '@/components/InputError.vue';
import PasswordInput from '@/components/PasswordInput.vue';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { useTranslations } from '@/composables/useTranslations';
import { Label } from '@/components/ui/label';

const { locale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);

const passwordInput = useTemplateRef('passwordInput');
</script>

<template>
    <section class="sx-card sx-danger">
        <header class="sx-card-head">
            <h2>{{ L('Delete account', 'Usuń konto') }}</h2>
            <p>
                {{
                    L(
                        'Permanently remove your account and sign-in. This cannot be undone.',
                        'Trwale usuń swoje konto i dostęp. Tej operacji nie można cofnąć.',
                    )
                }}
            </p>
        </header>
        <div class="sx-actions">
            <Dialog>
                <DialogTrigger as-child>
                    <Button
                        variant="destructive"
                        data-test="delete-user-button"
                        >{{ L('Delete Account', 'Usuń konto') }}</Button
                    >
                </DialogTrigger>
                <DialogContent>
                    <Form
                        v-bind="ProfileController.destroy.form()"
                        reset-on-success
                        @error="() => passwordInput?.focus()"
                        :options="{
                            preserveScroll: true,
                        }"
                        class="space-y-6"
                        v-slot="{ errors, processing, reset, clearErrors }"
                    >
                        <DialogHeader class="space-y-3">
                            <DialogTitle>{{
                                L(
                                    'Are you sure you want to delete your account?',
                                    'Czy na pewno chcesz usunąć konto?',
                                )
                            }}</DialogTitle>
                            <DialogDescription>
                                {{
                                    L(
                                        'Your account and sign-in will be removed for good. Enter your password to confirm.',
                                        'Twoje konto i dostęp zostaną trwale usunięte. Wpisz hasło, aby potwierdzić.',
                                    )
                                }}
                            </DialogDescription>
                        </DialogHeader>

                        <div class="grid gap-2">
                            <Label for="password" class="sr-only"
                                >Password</Label
                            >
                            <PasswordInput
                                id="password"
                                name="password"
                                ref="passwordInput"
                                placeholder="Password"
                            />
                            <InputError :message="errors.password" />
                        </div>

                        <DialogFooter class="gap-2">
                            <DialogClose as-child>
                                <Button
                                    variant="secondary"
                                    @click="
                                        () => {
                                            clearErrors();
                                            reset();
                                        }
                                    "
                                >
                                    {{ L('Cancel', 'Anuluj') }}
                                </Button>
                            </DialogClose>

                            <Button
                                type="submit"
                                variant="destructive"
                                :disabled="processing"
                                data-test="confirm-delete-user-button"
                            >
                                {{ L('Delete Account', 'Usuń konto') }}
                            </Button>
                        </DialogFooter>
                    </Form>
                </DialogContent>
            </Dialog>
        </div>
    </section>
</template>
