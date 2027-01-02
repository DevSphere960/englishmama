<script setup>
import { defineAsyncComponent } from 'vue';
import { Link } from '@inertiajs/vue3';
import {
    PhBrain,
    PhArrowsLeftRight,
    PhCoffee,
    PhHandHeart,
    PhCertificate,
    PhBriefcase,
    PhStar,
    PhMagnifyingGlass,
    PhChatsCircle,
    PhTrendUp,
    PhHeart,
} from '@phosphor-icons/vue';
import SiteHeader from '../components/SiteHeader.vue';
import SiteFooter from '../components/SiteFooter.vue';
import YellowCreativeSection from '../components/YellowCreativeSection.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import SeoHead from '../components/SeoHead.vue';
import PageHero from '../components/PageHero.vue';
import TopicMarquee from '../components/TopicMarquee.vue';
import { useTranslations } from '../composables/useTranslations';
import '../../css/english-coach.css';

const CartDrawer = defineAsyncComponent(
    () => import('../components/CartDrawer.vue'),
);

defineProps({
    seo: Object,
    settings: Object,
});

const { locale } = useTranslations();
const L = (en, pl) => (locale.value === 'pl' ? pl : en);

const stats = [
    { value: '8+', en: 'Years coaching', pl: 'Lat doświadczenia' },
    { value: '500+', en: 'Polish students', pl: 'Polskich uczniów' },
    { value: '140+', en: '5-star reviews', pl: 'Opinii 5★' },
];

const reasons = [
    {
        icon: PhBrain,
        en: [
            'No more brain freeze',
            'We train your brain to react directly in English instead of translating whole Polish sentences in your head.',
        ],
        pl: [
            'Koniec z blokadą',
            'Uczymy mózg reagować od razu po angielsku, zamiast tłumaczyć całe zdania z polskiego.',
        ],
        demo: {
            kind: 'arrow',
            a: ['Hmm… jak to powiedzieć?', 'Hmm… jak to powiedzieć?'],
            b: ['I’ll just say it!', 'I’ll just say it!'],
        },
    },
    {
        icon: PhArrowsLeftRight,
        en: [
            'Unmasking false friends',
            'Master confusing pairs like actually / aktualnie, eventually / ewentualnie and sympathetic / sympatyczny.',
        ],
        pl: [
            'Fałszywi przyjaciele',
            'Opanuj mylące pary: actually / aktualnie, eventually / ewentualnie, sympathetic / sympatyczny.',
        ],
        demo: {
            kind: 'neq',
            a: ['aktualnie', 'aktualnie'],
            b: ['actually', 'actually'],
        },
    },
    {
        icon: PhCoffee,
        en: [
            'Real British culture',
            'From polite disagreement at work to ordering in a London pub — the language people actually use.',
        ],
        pl: [
            'Prawdziwa brytyjska kultura',
            'Od uprzejmej dyskusji w pracy po zamówienie w londyńskim pubie — język, którego naprawdę się używa.',
        ],
        demo: {
            kind: 'arrow',
            a: ['Chcesz herbaty?', 'Chcesz herbaty?'],
            b: ['Fancy a cuppa?', 'Fancy a cuppa?'],
        },
    },
    {
        icon: PhHandHeart,
        en: [
            'Warm & supportive',
            'No red pens and no harsh grades. Every session is lively and designed to make you feel capable.',
        ],
        pl: [
            'Ciepła atmosfera',
            'Bez czerwonego długopisu i ocen. Każda lekcja daje energię i poczucie, że dasz radę.',
        ],
        demo: {
            kind: 'arrow',
            a: ['Red pen ✗', 'Czerwony długopis ✗'],
            b: ['Brawo, well done!', 'Brawo, well done!'],
        },
    },
];

const method = [
    {
        icon: PhMagnifyingGlass,
        en: [
            'Diagnose',
            'A free 20-minute call to hear you speak, find what blocks you and agree on clear goals.',
        ],
        pl: [
            'Diagnoza',
            'Darmowa 20-minutowa rozmowa: słucham, jak mówisz, szukamy blokad i ustalamy cele.',
        ],
    },
    {
        icon: PhChatsCircle,
        en: [
            'Practise real situations',
            'Meetings, interviews, small talk and travel — we rehearse the moments that matter to you.',
        ],
        pl: [
            'Ćwiczymy realne sytuacje',
            'Spotkania, rekrutacje, small talk i podróże — trenujemy to, co ważne dla Ciebie.',
        ],
    },
    {
        icon: PhTrendUp,
        en: [
            'Build lasting confidence',
            'PDF notes after every lesson and short videos between sessions keep your progress moving.',
        ],
        pl: [
            'Trwała pewność siebie',
            'Notatki PDF po każdej lekcji i krótkie filmy między zajęciami utrzymują postępy.',
        ],
    },
];

const credentials = [
    {
        icon: PhCertificate,
        en: [
            'CELTA certified',
            'Internationally accredited methodology adapted to adult learners and busy professionals.',
        ],
        pl: [
            'Certyfikat CELTA',
            'Międzynarodowo uznana metodyka dopasowana do dorosłych i zapracowanych.',
        ],
    },
    {
        icon: PhBriefcase,
        en: [
            'Corporate & IT English',
            'Developers, managers and designers coached for interviews, presentations and client calls.',
        ],
        pl: [
            'Angielski korporacyjny i IT',
            'Programiści, menedżerowie i projektanci przygotowani do rekrutacji, prezentacji i rozmów z klientami.',
        ],
    },
    {
        icon: PhStar,
        en: [
            'Loved by students',
            'A proven track record of turning shy speakers into confident communicators.',
        ],
        pl: [
            'Polecana przez uczniów',
            'Sprawdzony sposób na zamianę nieśmiałych osób w pewnych siebie rozmówców.',
        ],
    },
];
</script>

<template>
    <SeoHead
        :seo="seo"
        default-title="About English Mama | Coach Background, UK Experience & Method"
    />

    <div class="english-coach-page">
        <SiteHeader />

        <main>
            <!-- Same pink header (with breadcrumb) as Services, Contact and Free Trial -->
            <PageHero
                :crumb="L('About Us', 'O nas')"
                :eyebrow="L('Our story', 'Nasza historia')"
                :title="L('Learn English with', 'Ucz się angielskiego z')"
                :highlight="
                    L('two friendly coaches', 'dwiema życzliwymi trenerkami')
                "
                :description="
                    L(
                        'Warm, honest and fun lessons from London, built around how Polish speakers really learn.',
                        'Ciepłe, szczere i zabawne lekcje z Londynu, stworzone z myślą o tym, jak naprawdę uczą się Polacy.',
                    )
                "
            />

            <!-- Meet your coaches: same design as the coach intro on the home page -->
            <YellowCreativeSection
                variant="about"
                :stats="stats"
                :content="settings"
            />

            <TopicMarquee />

            <!-- How I teach: bubbles, pink + yellow in equal measure -->
            <section class="method">
                <span class="m-bubble mb1" aria-hidden="true"></span>
                <span class="m-bubble mb2" aria-hidden="true"></span>
                <span class="m-bubble mb3" aria-hidden="true"></span>
                <span class="m-bubble mb4" aria-hidden="true"></span>
                <span class="m-bubble mb5" aria-hidden="true"></span>

                <div class="section-wrap">
                    <div v-reveal class="section-head centered">
                        <span class="eyebrow">{{
                            L('How I teach', 'Jak uczę')
                        }}</span>
                        <h2>
                            {{
                                L(
                                    'A simple method that',
                                    'Prosta metoda, dzięki której',
                                )
                            }}
                            <span class="m-hl">{{
                                L('gets you speaking', 'zaczniesz mówić')
                            }}</span>
                        </h2>
                    </div>

                    <ol class="method-list">
                        <li
                            v-for="(m, i) in method"
                            :key="m.en[0]"
                            v-reveal="i * 120"
                            class="method-step"
                            :class="i % 2 ? 'is-yellow' : 'is-pink'"
                        >
                            <span class="method-num" aria-hidden="true">{{
                                i + 1
                            }}</span>
                            <span class="method-icon"
                                ><component :is="m.icon" weight="duotone"
                            /></span>
                            <h3>
                                <span class="sr-only"
                                    >{{ L('Step', 'Krok') }} {{ i + 1 }}: </span
                                >{{ L(m.en[0], m.pl[0]) }}
                            </h3>
                            <p>{{ L(m.en[1], m.pl[1]) }}</p>
                        </li>
                    </ol>
                </div>
            </section>

            <!-- Experience: liquid pink band, coaches in liquid blobs, soap bubbles -->
            <section class="xp" aria-labelledby="xp-title">
                <svg
                    class="xp-edge xp-edge-top"
                    viewBox="0 0 1440 90"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                >
                    <path
                        d="M0 90V52c60-30 120-34 180-10s120 30 190 4 130-46 210-30 120 44 200 40 140-46 220-48 130 30 200 34 110-18 160-30 60-6 80-4V90Z"
                    />
                </svg>

                <span class="soap s1" aria-hidden="true"></span>
                <span class="soap s2" aria-hidden="true"></span>
                <span class="soap s3" aria-hidden="true"></span>
                <span class="soap s4" aria-hidden="true"></span>
                <span class="xp-dots" aria-hidden="true"></span>

                <div class="section-wrap xp-grid">
                    <div class="xp-stage">
                        <figure class="xp-coach c1">
                            <span
                                class="liquid l-yellow"
                                aria-hidden="true"
                            ></span>
                            <span class="liquid-ring" aria-hidden="true"></span>
                            <img
                                src="/images/coaches/asia-cutout.webp"
                                :alt="
                                    L(
                                        'Mama Asia, English coach',
                                        'Mama Asia, trenerka angielskiego',
                                    )
                                "
                                width="431"
                                height="620"
                                loading="lazy"
                                decoding="async"
                            />
                            <figcaption class="xp-tag t-white">
                                Mama Asia
                            </figcaption>
                        </figure>
                        <figure class="xp-coach c2">
                            <span
                                class="liquid l-white"
                                aria-hidden="true"
                            ></span>
                            <img
                                src="/images/coaches/co-coach-cutout.webp"
                                :alt="
                                    L(
                                        'Co-coach taking lesson notes',
                                        'Druga trenerka robi notatki z lekcji',
                                    )
                                "
                                width="493"
                                height="720"
                                loading="lazy"
                                decoding="async"
                            />
                            <figcaption class="xp-tag t-yellow">
                                {{ L('Co-coach', 'Współtrenerka') }}
                            </figcaption>
                        </figure>
                        <span class="soap soap-photo" aria-hidden="true">
                            <img
                                src="/images/coaches/duo-london.webp"
                                alt=""
                                width="320"
                                height="320"
                                loading="lazy"
                                decoding="async"
                            />
                        </span>
                        <span class="xp-shout" aria-hidden="true">{{
                            L('2× the energy!', '2× więcej energii!')
                        }}</span>
                    </div>

                    <div class="xp-copy">
                        <span class="xp-eyebrow">{{
                            L('Experience', 'Doświadczenie')
                        }}</span>
                        <h2 id="xp-title">
                            {{
                                L(
                                    'Qualified, experienced',
                                    'Kwalifikacje, doświadczenie',
                                )
                            }}
                            <span class="xp-hl">{{
                                L('and on your side!', 'i wsparcie!')
                            }}</span>
                        </h2>
                        <ul class="xp-list">
                            <li
                                v-for="(c, i) in credentials"
                                :key="c.en[0]"
                                v-reveal="i * 110"
                                class="xp-card"
                                :class="`k${i}`"
                            >
                                <span class="xp-icon"
                                    ><component :is="c.icon" weight="duotone"
                                /></span>
                                <div>
                                    <h3>{{ L(c.en[0], c.pl[0]) }}</h3>
                                    <p>{{ L(c.en[1], c.pl[1]) }}</p>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>

                <svg
                    class="xp-edge xp-edge-bottom"
                    viewBox="0 0 1440 120"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                >
                    <path
                        d="M0 0h1440v28c-40 0-60 10-70 30s-8 46-24 46-16-26-16-44-20-30-60-30-110 6-170 6-70 0-80 20-6 62-24 62-20-34-20-56-30-30-90-30-140 2-200 2-80 4-86 24-4 40-20 40-18-22-18-40-40-24-110-24-110 8-170 6-60-4-76 16-10 54-28 54-22-34-22-54S70 30 0 28Z"
                    />
                </svg>
            </section>

            <!-- Why Polish learners: the yellow half after the pink band -->
            <section class="why" aria-labelledby="why-title">
                <span class="soap w1" aria-hidden="true"></span>
                <span class="soap w2" aria-hidden="true"></span>
                <span class="soap w3" aria-hidden="true"></span>
                <span class="why-dots" aria-hidden="true"></span>
                <span class="why-blob" aria-hidden="true"></span>

                <div class="section-wrap">
                    <div v-reveal class="why-head">
                        <span class="why-eyebrow"
                            >🇵🇱 → 🇬🇧
                            {{
                                L(
                                    'Designed for Polish speakers',
                                    'Dedykowane dla Polaków',
                                )
                            }}</span
                        >
                        <h2 id="why-title">
                            {{ L('Why Polish learners', 'Dlaczego Polacy') }}
                            <span class="why-love"
                                >{{ L('love', 'kochają') }}
                                <PhHeart
                                    weight="fill"
                                    class="why-heart"
                                    aria-hidden="true"
                            /></span>
                            {{ L('this coaching', 'te lekcje') }}
                        </h2>
                        <p>
                            {{
                                L(
                                    'I understand exactly how the Polish mind translates English, where false friends hide and why school grammar makes students freeze in real life.',
                                    'Dokładnie wiem, jak Polacy tłumaczą angielski w głowie, gdzie czają się fałszywi przyjaciele i dlaczego szkolna gramatyka paraliżuje w prawdziwym życiu.',
                                )
                            }}
                        </p>
                    </div>

                    <ul class="reasons">
                        <li
                            v-for="(r, i) in reasons"
                            :key="r.en[0]"
                            v-reveal="i * 90"
                            class="reason-card"
                            :class="`r${i}`"
                        >
                            <span class="reason-num" aria-hidden="true"
                                >0{{ i + 1 }}</span
                            >
                            <span class="reason-icon"
                                ><component :is="r.icon" weight="duotone"
                            /></span>
                            <h3>{{ L(r.en[0], r.pl[0]) }}</h3>
                            <p>{{ L(r.en[1], r.pl[1]) }}</p>
                            <div class="reason-demo" :class="r.demo.kind">
                                <span class="demo-a" lang="pl">{{
                                    L(r.demo.a[0], r.demo.a[1])
                                }}</span>
                                <span class="demo-sym" aria-hidden="true">{{
                                    r.demo.kind === 'neq' ? '≠' : '→'
                                }}</span>
                                <span class="sr-only">{{
                                    r.demo.kind === 'neq'
                                        ? L('is not', 'to nie')
                                        : L('becomes', 'zamienia się w')
                                }}</span>
                                <span class="demo-b" lang="en">{{
                                    L(r.demo.b[0], r.demo.b[1])
                                }}</span>
                            </div>
                        </li>
                    </ul>

                    <div v-reveal class="why-quote">
                        <img
                            src="/images/coach-avatar.jpg"
                            alt=""
                            width="56"
                            height="56"
                            loading="lazy"
                            decoding="async"
                        />
                        <p>
                            {{
                                L(
                                    '“Mistakes are welcome here. Every one gets you closer to speaking with confidence!”',
                                    '„Błędy są tu mile widziane. Każdy przybliża Cię do swobodnego mówienia!”',
                                )
                            }}
                            <strong>— Mama Asia</strong>
                        </p>
                    </div>
                </div>
            </section>

            <!-- CTA -->
            <section class="section-wrap cta-wrap">
                <div v-reveal class="cta-card">
                    <div class="cta-glow" aria-hidden="true"></div>
                    <h2>
                        {{
                            L(
                                'Ready to say hello and break the barrier?',
                                'Gotowy/a, by przełamać barierę?',
                            )
                        }}
                    </h2>
                    <p>
                        {{
                            L(
                                'Grab a coffee, book your free 20-minute chat and let’s find the best way forward together.',
                                'Zrób sobie kawę, umów darmową 20-minutową rozmowę i razem znajdźmy najlepszą drogę.',
                            )
                        }}
                    </p>
                    <div class="cta-actions">
                        <Link class="button button-primary" href="/booking">{{
                            L(
                                'Book a free consultation',
                                'Umów darmową konsultację',
                            )
                        }}</Link>
                        <Link class="button cta-ghost" href="/shop">{{
                            L('See packages', 'Zobacz pakiety')
                        }}</Link>
                    </div>
                </div>
            </section>
        </main>

        <CartDrawer />
        <WhatsAppBubble />
        <SiteFooter />
    </div>
</template>

<style scoped>
/* Section heads */
.section-head {
    max-width: 640px;
    margin-bottom: 36px;
}

.section-head.centered {
    margin-inline: auto;
    text-align: center;
}

.section-head h2 {
    margin: 10px 0 12px;
    font-size: clamp(28px, 3.6vw, 40px);
    font-weight: 900;
    line-height: 1.1;
    letter-spacing: -1.2px;
}

.section-head p {
    margin: 0;
    font-size: 15.5px;
    line-height: 1.65;
    color: var(--muted);
}

/* How I teach: three speech-bubble cards, alternating pink and yellow,
   with floating outline bubbles behind them */
.method {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    padding: 96px 0 90px;
}

.m-bubble {
    position: absolute;
    z-index: -1;
    border-radius: 50%;
    pointer-events: none;
    animation: m-float 10s ease-in-out infinite alternate;
}

.mb1 {
    width: 180px;
    height: 180px;
    top: 40px;
    left: -60px;
    border: 3px dashed var(--pink);
}
.mb2 {
    width: 64px;
    height: 64px;
    top: 120px;
    left: 12%;
    background: var(--yellow);
    opacity: 0.55;
    animation-delay: -3s;
}
.mb3 {
    width: 240px;
    height: 240px;
    bottom: -80px;
    right: -70px;
    border: 3px solid var(--yellow);
    animation-delay: -6s;
}
.mb4 {
    width: 22px;
    height: 22px;
    top: 70px;
    right: 18%;
    background: var(--pink);
    animation-delay: -2s;
}
.mb5 {
    width: 90px;
    height: 90px;
    bottom: 40px;
    left: 40%;
    border: 3px dashed var(--yellow);
    animation-delay: -8s;
}

@keyframes m-float {
    to {
        transform: translateY(-18px) rotate(25deg);
    }
}

.m-hl {
    background: linear-gradient(
        180deg,
        transparent 58%,
        var(--yellow) 58% 92%,
        transparent 92%
    );
    padding: 0 4px;
}

.method-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 28px;
}

.method-step {
    position: relative;
    padding: 58px 28px 30px;
    border-radius: 32px 32px 32px 8px;
    text-align: center;
    box-shadow: 0 22px 40px -26px rgba(23, 21, 27, 0.45);
    transition: transform 0.35s var(--ease-out);
}

.method-step:hover {
    transform: translateY(-6px);
}

/* speech-bubble tail */
.method-step::after {
    content: '';
    position: absolute;
    left: 34px;
    bottom: -14px;
    width: 28px;
    height: 28px;
    background: inherit;
    clip-path: polygon(0 0, 100% 0, 0 100%);
}

.method-step.is-pink {
    background: var(--pink);
    color: #fff;
}

.method-step.is-yellow {
    background: var(--yellow);
    color: var(--ink);
}

/* big number bubble on top, in the other colour */
.method-num {
    position: absolute;
    top: -30px;
    left: 50%;
    translate: -50% 0;
    width: 62px;
    height: 62px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 26px;
    font-weight: 900;
    border: 5px solid var(--sun-cream, #fffaf0);
    box-shadow: 0 10px 20px -10px rgba(23, 21, 27, 0.5);
}

.is-pink .method-num {
    background: var(--yellow);
    color: var(--ink);
}

.is-yellow .method-num {
    background: var(--pink);
    color: #fff;
}

.method-icon {
    width: 64px;
    height: 64px;
    margin: 0 auto 14px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 30px;
    background: rgba(255, 255, 255, 0.2);
    border: 2px dashed rgba(255, 255, 255, 0.7);
}

.is-yellow .method-icon {
    background: rgba(255, 255, 255, 0.45);
    border-color: rgba(23, 21, 27, 0.35);
    color: var(--pink);
}

.method-step h3 {
    margin: 0 0 8px;
    font-size: 19px;
    font-weight: 900;
}

.method-step p {
    margin: 0;
    font-size: 14.5px;
    line-height: 1.6;
    opacity: 0.92;
}

.sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
    .m-bubble {
        animation: none;
    }
}

/* Why */
/* Why Polish learners: yellow, playful, PL → EN demo chips */
.why {
    position: relative;
    isolation: isolate;
    z-index: 0;
    overflow: hidden;
    padding: 150px 0 110px;
    background: var(--yellow);
}

.why-blob {
    position: absolute;
    z-index: -1;
    width: 560px;
    aspect-ratio: 1;
    right: -200px;
    top: 80px;
    background: rgba(255, 255, 255, 0.35);
    animation: liquid 16s ease-in-out infinite;
}

.why-dots {
    position: absolute;
    z-index: -1;
    left: 2%;
    top: 140px;
    width: 220px;
    height: 160px;
    background: radial-gradient(
            circle,
            rgba(224, 6, 122, 0.55) 0 6px,
            transparent 7px
        )
        0 0 / 28px 28px;
    -webkit-mask-image: radial-gradient(closest-side, #000 45%, transparent);
    mask-image: radial-gradient(closest-side, #000 45%, transparent);
    rotate: 10deg;
}

.soap.w1 {
    width: 240px;
    height: 240px;
    top: 120px;
    right: 12%;
}
.soap.w2 {
    width: 140px;
    height: 140px;
    bottom: 120px;
    left: 6%;
    animation-delay: -4s;
}
.soap.w3 {
    width: 190px;
    height: 190px;
    bottom: 60px;
    right: 30%;
    animation-delay: -2s;
}

.why-head {
    max-width: 760px;
    margin: 0 auto 56px;
    text-align: center;
}

.why-eyebrow {
    display: inline-block;
    padding: 8px 16px;
    border-radius: 999px;
    background: var(--ink);
    color: #fff;
    font-size: 12.5px;
    font-weight: 900;
    letter-spacing: 1px;
    text-transform: uppercase;
    rotate: 2deg;
}

.why-head h2 {
    margin: 18px 0 14px;
    font-size: clamp(32px, 4.4vw, 56px);
    font-weight: 900;
    line-height: 1.04;
    letter-spacing: -1.8px;
    color: var(--ink);
}

.why-love {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 0 16px 6px;
    border-radius: 18px;
    background: var(--pink);
    color: #fff;
    rotate: -3deg;
    box-shadow: 0 10px 0 -2px var(--ink);
}

.why-heart {
    font-size: 0.7em;
    color: var(--yellow);
    animation: heartbeat 1.6s ease-in-out infinite;
}

@keyframes heartbeat {
    0%,
    100% {
        scale: 1;
    }
    15% {
        scale: 1.25;
    }
    30% {
        scale: 1;
    }
    45% {
        scale: 1.15;
    }
}

.why-head p {
    margin: 0 auto;
    max-width: 620px;
    font-size: 16.5px;
    line-height: 1.65;
    color: rgba(23, 21, 27, 0.78);
}

.reasons {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 22px;
    align-items: start;
}

.reason-card {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    min-height: 100%;
    padding: 26px 22px 22px;
    border-radius: 28px;
    background: #fff;
    color: var(--ink);
    box-shadow:
        0 6px 0 var(--ink),
        0 22px 40px -22px rgba(23, 21, 27, 0.5);
    border: 2.5px solid var(--ink);
    transition:
        rotate 0.4s var(--ease-out),
        translate 0.4s var(--ease-out),
        box-shadow 0.4s var(--ease-out);
}

/* staggered + tilted for energy; pink/white alternate on the yellow band */
.reason-card.r0 {
    rotate: -2deg;
}
.reason-card.r1 {
    rotate: 1.5deg;
    margin-top: 34px;
    background: var(--pink);
    color: #fff;
}
.reason-card.r2 {
    rotate: -1deg;
}
.reason-card.r3 {
    rotate: 2deg;
    margin-top: 34px;
    background: var(--pink);
    color: #fff;
}

.reason-card:hover {
    rotate: 0deg;
    translate: 0 -8px;
    box-shadow:
        0 12px 0 var(--ink),
        0 30px 50px -24px rgba(23, 21, 27, 0.55);
}

.reason-num {
    position: absolute;
    z-index: -1;
    right: 14px;
    top: 4px;
    font-size: 64px;
    font-weight: 900;
    line-height: 1;
    letter-spacing: -3px;
    color: transparent;
    -webkit-text-stroke: 2px rgba(224, 6, 122, 0.35);
}

.r1 .reason-num,
.r3 .reason-num {
    -webkit-text-stroke-color: rgba(255, 255, 255, 0.45);
}

.reason-icon {
    width: 56px;
    height: 56px;
    display: grid;
    place-items: center;
    border-radius: 46% 54% 40% 60% / 55% 45% 55% 45%;
    background: var(--yellow);
    color: var(--ink);
    font-size: 28px;
    border: 2.5px solid var(--ink);
    transition: rotate 0.4s var(--ease-out);
}

.reason-card:hover .reason-icon {
    rotate: -12deg;
}

.reason-card h3 {
    margin: 18px 0 8px;
    font-size: 19px;
    font-weight: 900;
    letter-spacing: -0.3px;
}

.reason-card p {
    margin: 0 0 18px;
    font-size: 14px;
    line-height: 1.6;
    color: rgba(23, 21, 27, 0.72);
}

.r1 p,
.r3 p {
    color: rgba(255, 255, 255, 0.88);
}

/* PL → EN mini example */
.reason-demo {
    margin-top: auto;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    padding-top: 14px;
    border-top: 2px dashed rgba(23, 21, 27, 0.18);
    font-size: 13px;
    font-weight: 800;
}

.r1 .reason-demo,
.r3 .reason-demo {
    border-top-color: rgba(255, 255, 255, 0.4);
}

.demo-a,
.demo-b {
    padding: 6px 11px;
    border-radius: 14px 14px 14px 4px;
}

.demo-a {
    background: rgba(23, 21, 27, 0.07);
    color: rgba(23, 21, 27, 0.7);
}

.demo-b {
    background: var(--ink);
    color: var(--yellow);
    border-radius: 14px 14px 4px 14px;
}

.r1 .demo-a,
.r3 .demo-a {
    background: rgba(255, 255, 255, 0.2);
    color: #fff;
}

.neq .demo-a {
    text-decoration: line-through;
    text-decoration-thickness: 2px;
}

.demo-sym {
    font-size: 18px;
    font-weight: 900;
    color: var(--pink);
}

.r1 .demo-sym,
.r3 .demo-sym {
    color: var(--yellow);
}

.why-quote {
    display: flex;
    align-items: center;
    gap: 16px;
    max-width: 640px;
    margin: 64px auto 0;
    padding: 16px 24px 16px 16px;
    border-radius: 999px;
    background: #fff;
    border: 2.5px solid var(--ink);
    box-shadow: 0 6px 0 var(--ink);
    rotate: -1deg;
}

.why-quote img {
    flex: none;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    object-fit: cover;
    box-shadow: 0 0 0 3px var(--pink);
}

.why-quote p {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    line-height: 1.5;
    color: var(--ink);
}

.why-quote strong {
    color: var(--pink);
    white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
    .why-heart,
    .why-blob {
        animation: none;
    }
}

/* Experience: liquid pink band */
.xp {
    position: relative;
    isolation: isolate;
    z-index: 1;
    margin: 70px 0 0;
    padding: 40px 0 30px;
    background: var(--pink);
    color: #fff;
}

.xp-edge {
    position: absolute;
    left: 0;
    width: 100%;
    fill: var(--pink);
    pointer-events: none;
}

.xp-edge-top {
    bottom: calc(100% - 1px);
    height: 70px;
}
.xp-edge-bottom {
    top: calc(100% - 1px);
    height: 96px;
}

.xp-grid {
    position: relative;
    display: grid;
    grid-template-columns: 1fr 1.05fr;
    gap: 48px;
    align-items: center;
}

/* stage with the two coaches */
.xp-stage {
    position: relative;
    height: 540px;
}

.xp-coach {
    position: absolute;
    bottom: 0;
    margin: 0;
    display: grid;
    place-items: end center;
}

.xp-coach img {
    position: relative;
    z-index: 2;
    height: 100%;
    width: auto;
    filter: drop-shadow(0 18px 24px rgba(80, 0, 40, 0.35));
    -webkit-mask-image: linear-gradient(180deg, #000 70%, transparent 96%);
    mask-image: linear-gradient(180deg, #000 70%, transparent 96%);
}

.xp-coach.c1 {
    left: 2%;
    width: 48%;
    height: 80%;
}
.xp-coach.c2 {
    right: 0;
    width: 50%;
    height: 70%;
}

/* the co-coach photo was cropped on its right side: fade that edge out */
.xp-coach.c2 img {
    -webkit-mask-image:
        linear-gradient(180deg, #000 66%, transparent 94%),
        linear-gradient(270deg, transparent 0, #000 22%);
    -webkit-mask-composite: source-in;
    mask-image:
        linear-gradient(180deg, #000 66%, transparent 94%),
        linear-gradient(270deg, transparent 0, #000 22%);
    mask-composite: intersect;
}

/* morphing liquid blobs behind each coach */
.liquid {
    position: absolute;
    z-index: 1;
    left: 50%;
    bottom: 4%;
    translate: -50% 0;
    animation: liquid 11s ease-in-out infinite;
}

.l-yellow {
    width: 150%;
    aspect-ratio: 1 / 1.02;
    background: var(--yellow);
    box-shadow: inset -18px -22px 0 rgba(230, 161, 0, 0.35);
}

.l-white {
    width: 128%;
    aspect-ratio: 1 / 0.96;
    background: #fff;
    box-shadow: inset 16px -20px 0 rgba(255, 210, 31, 0.35);
    animation-delay: -5s;
    animation-direction: reverse;
}

.liquid-ring {
    position: absolute;
    z-index: 1;
    left: 50%;
    bottom: 2%;
    translate: -50% 0;
    width: 168%;
    aspect-ratio: 1;
    border: 3px dashed rgba(255, 255, 255, 0.7);
    animation: liquid 14s ease-in-out infinite reverse;
}

@keyframes liquid {
    0%,
    100% {
        border-radius: 64% 36% 27% 73% / 55% 30% 70% 45%;
    }
    25% {
        border-radius: 33% 67% 70% 30% / 64% 28% 72% 36%;
    }
    50% {
        border-radius: 72% 28% 45% 55% / 34% 62% 38% 66%;
    }
    75% {
        border-radius: 38% 62% 30% 70% / 70% 46% 54% 30%;
    }
}

/* speech-bubble name tags */
.xp-tag {
    position: absolute;
    z-index: 3;
    padding: 9px 16px;
    border-radius: 18px;
    font-size: 15px;
    font-weight: 900;
    white-space: nowrap;
    box-shadow: 0 10px 20px -8px rgba(80, 0, 40, 0.45);
}

.xp-tag::after {
    content: '';
    position: absolute;
    width: 16px;
    height: 12px;
    background: inherit;
}

.t-white {
    top: 8%;
    left: -6%;
    background: #fff;
    color: var(--pink);
    rotate: -8deg;
}
.t-white::after {
    right: 18px;
    bottom: -10px;
    clip-path: polygon(0 0, 100% 0, 100% 100%);
}
.t-yellow {
    top: 4%;
    right: -2%;
    background: var(--yellow);
    color: var(--ink);
    rotate: 7deg;
}
.t-yellow::after {
    left: 18px;
    bottom: -10px;
    clip-path: polygon(0 0, 100% 0, 0 100%);
}

.xp-shout {
    position: absolute;
    z-index: 4;
    left: 36%;
    bottom: 10px;
    padding: 10px 18px;
    border-radius: 999px;
    background: var(--ink);
    color: var(--yellow);
    font-size: 16px;
    font-weight: 900;
    letter-spacing: 0.4px;
    text-transform: uppercase;
    rotate: -4deg;
    box-shadow: 0 0 0 4px var(--yellow);
}

/* glossy soap bubbles */
.soap {
    position: absolute;
    z-index: 0;
    border-radius: 50%;
    pointer-events: none;
    background:
        radial-gradient(
            circle at 30% 26%,
            rgba(255, 255, 255, 0.95) 0 5%,
            rgba(255, 255, 255, 0) 11%
        ),
        radial-gradient(
            circle at 70% 78%,
            rgba(255, 255, 255, 0.5) 0 3%,
            rgba(255, 255, 255, 0) 7%
        ),
        radial-gradient(
            circle at 50% 50%,
            rgba(255, 255, 255, 0) 56%,
            rgba(255, 255, 255, 0.25) 66%,
            rgba(186, 230, 255, 0.55) 74%,
            rgba(255, 220, 90, 0.55) 82%,
            rgba(255, 255, 255, 0.85) 90%,
            rgba(255, 255, 255, 0) 93%
        );
    animation: soap-float 9s ease-in-out infinite;
}

.s1 {
    width: 300px;
    height: 300px;
    top: -110px;
    left: 44%;
}
.s2 {
    width: 210px;
    height: 210px;
    top: 24%;
    right: -2%;
    animation-delay: -3s;
}
.s3 {
    width: 170px;
    height: 170px;
    bottom: 8%;
    left: -1%;
    animation-delay: -6s;
}
.s4 {
    width: 230px;
    height: 230px;
    bottom: -60px;
    right: 20%;
    animation-delay: -1.5s;
    z-index: 2;
}

.soap-photo {
    z-index: 3;
    top: 0;
    left: 36%;
    width: 200px;
    height: 200px;
    padding: 12px;
    animation-duration: 7s;
}

.soap-photo img {
    position: relative;
    z-index: -1;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
    opacity: 0.92;
}

@keyframes soap-float {
    0%,
    100% {
        translate: 0 0;
    }
    50% {
        translate: 6px -16px;
    }
}

/* polka dots patch */
.xp-dots {
    position: absolute;
    z-index: 0;
    right: 4%;
    bottom: 40px;
    width: 200px;
    height: 140px;
    background: radial-gradient(
            circle,
            rgba(255, 210, 31, 0.9) 0 7px,
            transparent 8px
        )
        0 0 / 30px 30px;
    -webkit-mask-image: radial-gradient(closest-side, #000 50%, transparent);
    mask-image: radial-gradient(closest-side, #000 50%, transparent);
    rotate: -12deg;
}

/* copy */
.xp-copy {
    position: relative;
    z-index: 3;
}

.xp-eyebrow {
    display: inline-block;
    padding: 8px 16px;
    border-radius: 999px;
    background: var(--yellow);
    color: var(--ink);
    font-size: 12.5px;
    font-weight: 900;
    letter-spacing: 1.2px;
    text-transform: uppercase;
    rotate: -3deg;
}

.xp-copy h2 {
    margin: 16px 0 26px;
    font-size: clamp(32px, 4vw, 52px);
    font-weight: 900;
    line-height: 1.02;
    letter-spacing: -1.6px;
    text-transform: uppercase;
}

.xp-hl {
    display: inline-block;
    margin-top: 6px;
    padding: 2px 14px 6px;
    border-radius: 14px;
    background: var(--ink);
    color: var(--yellow);
    rotate: -2deg;
}

.xp-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 16px;
}

.xp-card {
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: 16px;
    padding: 18px 22px;
    border-radius: 24px 24px 24px 6px;
    background: #fff;
    color: var(--ink);
    box-shadow: 0 14px 26px -14px rgba(80, 0, 40, 0.55);
    transition:
        rotate 0.35s var(--ease-out),
        scale 0.35s var(--ease-out);
}

.xp-card::after {
    content: '';
    position: absolute;
    left: 22px;
    bottom: -12px;
    width: 20px;
    height: 14px;
    background: inherit;
    clip-path: polygon(0 0, 100% 0, 0 100%);
}

.xp-card.k0 {
    rotate: -1.2deg;
    margin-right: 40px;
}
.xp-card.k1 {
    rotate: 1.2deg;
    margin-left: 40px;
    background: var(--yellow);
}
.xp-card.k2 {
    rotate: -0.8deg;
    margin-right: 20px;
}

.xp-card:hover {
    rotate: 0deg;
    scale: 1.03;
}

.xp-icon {
    flex: none;
    width: 50px;
    height: 50px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--pink);
    color: #fff;
    font-size: 24px;
    box-shadow: 0 0 0 4px var(--yellow);
}

.xp-card.k1 .xp-icon {
    box-shadow: 0 0 0 4px #fff;
}

.xp-card h3 {
    margin: 2px 0 4px;
    font-size: 18px;
    font-weight: 900;
}

.xp-card p {
    margin: 0;
    font-size: 14px;
    line-height: 1.55;
    color: rgba(23, 21, 27, 0.72);
}

@media (max-width: 900px) {
    .xp-grid {
        grid-template-columns: 1fr;
        gap: 28px;
    }
    .xp-stage {
        height: 420px;
        max-width: 460px;
        width: 100%;
        margin: 0 auto;
    }
    .xp-card.k0,
    .xp-card.k1,
    .xp-card.k2 {
        margin-inline: 0;
    }
}

@media (max-width: 600px) {
    .xp {
        margin: 50px 0 0;
    }
    .why {
        padding: 100px 0 80px;
    }
    .why-quote {
        border-radius: 28px;
    }
    .w1,
    .why-dots {
        display: none;
    }
    .xp-stage {
        height: 360px;
    }
    .xp-edge-top {
        height: 40px;
    }
    .xp-edge-bottom {
        height: 56px;
    }
    .xp-tag {
        font-size: 13px;
        padding: 7px 12px;
    }
    .t-white {
        left: 0;
    }
    .soap-photo {
        width: 130px;
        height: 130px;
        padding: 8px;
        left: 30%;
    }
    .s1 {
        width: 190px;
        height: 190px;
        top: -70px;
    }
    .s3 {
        width: 120px;
        height: 120px;
    }
    .s4 {
        width: 150px;
        height: 150px;
        right: 4%;
    }
    .xp-shout {
        font-size: 13px;
        left: 30%;
    }
    .xp-dots,
    .s2 {
        display: none;
    }
}

@media (prefers-reduced-motion: reduce) {
    .liquid,
    .liquid-ring,
    .soap {
        animation: none;
    }
}

/* CTA */
.cta-wrap {
    padding: 40px 0 96px;
}

.cta-card {
    position: relative;
    overflow: hidden;
    padding: 64px 32px;
    border-radius: 28px;
    background: var(--pink);
    color: #fff;
    text-align: center;
}

.cta-glow {
    position: absolute;
    inset: 0;
    background:
        radial-gradient(
            500px 260px at 15% 0%,
            rgba(255, 255, 255, 0.22),
            transparent 60%
        ),
        radial-gradient(
            500px 300px at 90% 110%,
            rgba(255, 210, 31, 0.35),
            transparent 60%
        );
}

.cta-card h2,
.cta-card p,
.cta-actions {
    position: relative;
}

.cta-card h2 {
    margin: 0 auto 12px;
    max-width: 640px;
    font-size: clamp(28px, 3.6vw, 42px);
    font-weight: 900;
    line-height: 1.1;
    letter-spacing: -1.2px;
}

.cta-card p {
    margin: 0 auto 26px;
    max-width: 520px;
    font-size: 16px;
    line-height: 1.6;
    color: rgba(255, 255, 255, 0.9);
}

.cta-actions {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 12px;
}

.cta-card .button-primary {
    background: var(--ink);
}

.cta-ghost {
    background: rgba(255, 255, 255, 0.14);
    color: #fff;
    border: 1.5px solid rgba(255, 255, 255, 0.5);
}

.cta-ghost:hover {
    background: #fff;
    color: var(--pink);
}

/* Responsive */
@media (max-width: 1050px) {
    .reasons {
        grid-template-columns: repeat(2, 1fr);
    }

    .reason-card.r1,
    .reason-card.r3 {
        margin-top: 0;
    }

    .reason-card.r1 {
        translate: 0 30px;
    }
    .reason-card.r3 {
        translate: 0 30px;
    }
}

@media (max-width: 900px) {
    .method-list {
        grid-template-columns: 1fr;
        gap: 52px;
        max-width: 460px;
        margin-inline: auto;
    }
}

@media (max-width: 600px) {
    .reasons {
        grid-template-columns: 1fr;
    }

    .reason-card.r1,
    .reason-card.r3 {
        translate: none;
    }

    .method {
        padding: 72px 0 70px;
    }

    /* keep the heading clear on small screens */
    .mb2,
    .mb4,
    .mb5 {
        display: none;
    }
    .mb1 {
        width: 110px;
        height: 110px;
        left: -70px;
    }
}
</style>
