<script setup lang="ts">
import { Head, Link, router } from '@inertiajs/vue3';
import { PhBank, PhCheckCircle, PhHandWaving } from '@phosphor-icons/vue';
import { useTranslations } from '@/composables/useTranslations';

const props = defineProps<{
    packages: Array<Record<string, any>>;
    asked: string[];
}>();
const { locale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);
const money = (v: number, c = 'GBP') =>
    new Intl.NumberFormat('en-GB', { style: 'currency', currency: c }).format(
        Number(v || 0),
    );
const sent = (p: Record<string, any>) =>
    props.asked.includes(`Program request: ${p.name}`);
const ask = (p: Record<string, any>) =>
    router.post(
        `/student/packages/${p.id}/request`,
        {},
        { preserveScroll: true },
    );
const feats = (p: Record<string, any>) =>
    Array.isArray(p.features) ? p.features.slice(0, 4) : [];
</script>

<template>
    <Head :title="L('Packages', 'Pakiety')" />
    <div class="sp-page">
        <header class="sp-hero">
            <div>
                <h1>{{ L('Packages', 'Pakiety') }}</h1>
                <p>
                    {{
                        L(
                            'Choose a program. Ask your coach to enroll you, or pay by bank transfer and send the invoice.',
                            'Wybierz program. Poproś trenera o zapis albo zapłać przelewem i wyślij fakturę.',
                        )
                    }}
                </p>
            </div>
        </header>

        <section v-if="packages.length" class="sp-grid pk-grid">
            <article
                v-for="p in packages"
                :key="p.id"
                class="sp-card pk"
                :class="{ star: p.featured }"
            >
                <span v-if="p.featured" class="sp-pill pink">{{
                    L('Most popular', 'Najpopularniejszy')
                }}</span>
                <h2>{{ p.name }}</h2>
                <p class="pk-price">
                    <b>{{ money(p.price, p.currency) }}</b
                    ><small v-if="p.unit">&nbsp;{{ p.unit }}</small>
                </p>
                <p v-if="p.description" class="pk-desc">{{ p.description }}</p>
                <ul v-if="feats(p).length">
                    <li v-for="f in feats(p)" :key="f">
                        <PhCheckCircle weight="fill" /> {{ f }}
                    </li>
                </ul>
                <div class="pk-act">
                    <span v-if="p.enrolled" class="sp-pill ok"
                        ><PhCheckCircle weight="fill" />
                        {{ L('You are enrolled', 'Jesteś zapisany') }}</span
                    >
                    <template v-else>
                        <button
                            type="button"
                            class="sp-btn"
                            :disabled="sent(p)"
                            @click="ask(p)"
                        >
                            <PhHandWaving />
                            {{
                                sent(p)
                                    ? L('Request sent', 'Prośba wysłana')
                                    : L('Ask To Join', 'Poproś o zapis')
                            }}
                        </button>
                        <Link
                            :href="`/student/payments?program=${p.id}`"
                            class="sp-btn ghost"
                            ><PhBank />
                            {{ L('Pay By Bank', 'Zapłać przelewem') }}</Link
                        >
                    </template>
                </div>
            </article>
        </section>
        <section v-else class="sp-card sp-empty">
            <strong>{{ L('No packages right now', 'Brak pakietów') }}</strong
            >{{
                L(
                    'Your coach is preparing new programs.',
                    'Trener przygotowuje nowe programy.',
                )
            }}
        </section>
    </div>
</template>

<style scoped>
.pk-grid {
    grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
}
.pk {
    display: flex;
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
}
.pk.star {
    border-color: #e0067a;
    box-shadow: 0 8px 26px rgba(224, 6, 122, 0.12);
}
.pk h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 900;
}
.pk-price {
    margin: 0;
}
.pk-price b {
    font-size: 28px;
    font-weight: 900;
    color: #b0045f;
}
.pk-price small {
    color: #6b6573;
    font-weight: 700;
}
.pk-desc {
    margin: 0;
    color: #4a4452;
    font-size: 14px;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
.pk ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 14px;
}
.pk li {
    display: flex;
    gap: 8px;
    align-items: flex-start;
}
.pk li svg {
    color: #1f9d55;
    flex: none;
    margin-top: 2px;
}
.pk-act {
    width: 100%;
    margin-top: auto;
    padding-top: 6px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}
.pk-act .sp-btn {
    flex: 1 1 auto;
    justify-content: center;
    white-space: nowrap;
    padding-inline: 12px;
}
.pk-act .sp-pill {
    gap: 5px;
}
</style>
