<script setup lang="ts">
import { Head, Link, useForm } from '@inertiajs/vue3';
import { PhEye, PhEyeSlash, PhLockKey } from '@phosphor-icons/vue';
import { ref } from 'vue';

const form = useForm({ email: '', password: '', remember: false });
const show = ref(false);

const submit = () => {
    form.post('/coach/login', {
        onFinish: () => form.reset('password'),
    });
};
</script>

<template>
    <Head title="Coach Sign In" />

    <main class="coach-door">
        <span class="orb o1" aria-hidden="true"></span>
        <span class="orb o2" aria-hidden="true"></span>
        <span class="grid-bg" aria-hidden="true"></span>

        <section class="card" aria-labelledby="coach-title">
            <div class="brand">
                <span class="logo">M</span>
                <div>
                    <small>English Mama</small>
                    <strong>Coach Studio</strong>
                </div>
            </div>

            <span class="lock" aria-hidden="true"
                ><PhLockKey :size="26" weight="fill"
            /></span>
            <h1 id="coach-title">Coach Sign In</h1>
            <p class="lead">
                This area is private and only for the English Mama coaches.
            </p>

            <form novalidate @submit.prevent="submit">
                <label for="email">Email address</label>
                <input
                    id="email"
                    v-model="form.email"
                    type="email"
                    autocomplete="username"
                    placeholder="you@englishmama.network"
                    autofocus
                    required
                />

                <label for="password">Password</label>
                <div class="pw">
                    <input
                        id="password"
                        v-model="form.password"
                        :type="show ? 'text' : 'password'"
                        autocomplete="current-password"
                        placeholder="Your password"
                        required
                    />
                    <button
                        type="button"
                        class="eye"
                        :aria-label="show ? 'Hide password' : 'Show password'"
                        @click="show = !show"
                    >
                        <component :is="show ? PhEyeSlash : PhEye" :size="20" />
                    </button>
                </div>

                <p
                    v-if="form.errors.email || form.errors.password"
                    class="err"
                    role="alert"
                >
                    {{ form.errors.email || form.errors.password }}
                </p>

                <label class="remember">
                    <input v-model="form.remember" type="checkbox" />
                    Keep me signed in on this computer
                </label>

                <button class="go" type="submit" :disabled="form.processing">
                    {{
                        form.processing
                            ? 'Signing In…'
                            : 'Sign In To Coach Studio'
                    }}
                </button>
            </form>

            <div class="foot">
                <Link href="/">← Back To Website</Link>
                <Link href="/login">Student? Log In Here</Link>
            </div>
        </section>
    </main>
</template>

<style scoped>
.coach-door {
    position: relative;
    isolation: isolate;
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 32px 18px;
    overflow: hidden;
    background: #14111a;
    color: #fff;
    font-family: inherit;
}

.orb {
    position: absolute;
    z-index: -1;
    border-radius: 50%;
    filter: blur(70px);
    opacity: 0.55;
}
.o1 {
    width: 460px;
    height: 460px;
    background: #e0067a;
    top: -140px;
    left: -120px;
}
.o2 {
    width: 380px;
    height: 380px;
    background: #ffd21f;
    opacity: 0.28;
    bottom: -140px;
    right: -100px;
}
.grid-bg {
    position: absolute;
    inset: 0;
    z-index: -1;
    background-image:
        linear-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px);
    background-size: 44px 44px;
    mask-image: radial-gradient(circle at 50% 40%, #000 20%, transparent 75%);
}

.card {
    width: 100%;
    max-width: 440px;
    padding: 34px 34px 26px;
    border-radius: 26px;
    background: rgba(255, 255, 255, 0.07);
    border: 1px solid rgba(255, 255, 255, 0.14);
    backdrop-filter: blur(18px);
    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.45);
}

.brand {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 26px;
}
.logo {
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    border-radius: 13px;
    background: #e0067a;
    font-weight: 900;
    font-size: 22px;
}
.brand small {
    display: block;
    font-size: 11px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    opacity: 0.65;
}
.brand strong {
    font-size: 18px;
    letter-spacing: 0.01em;
}

.lock {
    display: grid;
    place-items: center;
    width: 52px;
    height: 52px;
    margin-bottom: 14px;
    border-radius: 16px;
    background: #ffd21f;
    color: #14111a;
}
h1 {
    margin: 0 0 6px;
    font-size: 30px;
    font-weight: 900;
    letter-spacing: -0.01em;
}
.lead {
    margin: 0 0 24px;
    font-size: 14.5px;
    line-height: 1.5;
    opacity: 0.72;
}

form label:not(.remember) {
    display: block;
    margin: 14px 0 6px;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.02em;
}
input[type='email'],
input[type='password'],
input[type='text'] {
    width: 100%;
    height: 50px;
    padding: 0 16px;
    border-radius: 14px;
    border: 1.5px solid rgba(255, 255, 255, 0.18);
    background: rgba(255, 255, 255, 0.08);
    color: #fff;
    font-size: 15.5px;
    outline: none;
    transition:
        border-color 0.2s,
        background 0.2s;
}
input::placeholder {
    color: rgba(255, 255, 255, 0.4);
}
input:focus {
    border-color: #ffd21f;
    background: rgba(255, 255, 255, 0.12);
}
.pw {
    position: relative;
}
.pw input {
    padding-right: 50px;
}
.eye {
    position: absolute;
    right: 6px;
    top: 6px;
    width: 38px;
    height: 38px;
    display: grid;
    place-items: center;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: rgba(255, 255, 255, 0.7);
    cursor: pointer;
}
.eye:hover {
    background: rgba(255, 255, 255, 0.1);
}

.err {
    margin: 14px 0 0;
    padding: 10px 14px;
    border-radius: 12px;
    background: rgba(255, 80, 110, 0.16);
    border: 1px solid rgba(255, 110, 130, 0.45);
    color: #ffd0d8;
    font-size: 13.5px;
}

.remember {
    display: flex;
    align-items: center;
    gap: 9px;
    margin: 16px 0 4px;
    font-size: 13.5px;
    opacity: 0.85;
    cursor: pointer;
}
.remember input {
    width: 17px;
    height: 17px;
    accent-color: #e0067a;
}

.go {
    width: 100%;
    height: 52px;
    margin-top: 16px;
    border: 0;
    border-radius: 14px;
    background: #e0067a;
    color: #fff;
    font-size: 16px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 5px 0 #a10458;
    transition:
        transform 0.15s,
        box-shadow 0.15s;
}
.go:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 7px 0 #a10458;
}
.go:active:not(:disabled) {
    transform: translateY(3px);
    box-shadow: 0 2px 0 #a10458;
}
.go:disabled {
    opacity: 0.7;
    cursor: wait;
}

.foot {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    margin-top: 22px;
    padding-top: 16px;
    border-top: 1px solid rgba(255, 255, 255, 0.12);
    font-size: 13px;
}
.foot a {
    color: rgba(255, 255, 255, 0.75);
    text-decoration: none;
}
.foot a:hover {
    color: #ffd21f;
}

@media (max-width: 480px) {
    .card {
        padding: 26px 20px 20px;
    }
    .foot {
        flex-direction: column;
        align-items: flex-start;
    }
}
</style>
