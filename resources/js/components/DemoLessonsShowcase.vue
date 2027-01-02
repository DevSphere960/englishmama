<script setup lang="ts">
import { router } from '@inertiajs/vue3';
import {
    PhArrowDown,
    PhClock,
    PhPlay,
    PhSparkle,
    PhX,
} from '@phosphor-icons/vue';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import MediaPlayer from '@/components/MediaPlayer.vue';
import { useTranslations } from '@/composables/useTranslations';

type Lesson = {
    id: number;
    title: string;
    title_pl?: string | null;
    description?: string | null;
    description_pl?: string | null;
    level?: string | null;
    duration?: string | null;
    media_url: string;
    thumbnail_url?: string | null;
};

const props = withDefaults(
    defineProps<{ lessons: Lesson[]; tuck?: boolean }>(),
    { tuck: false },
);

const { locale } = useTranslations();
const L = (en: string, pl: string) => (locale.value === 'pl' ? pl : en);
const titleOf = (l: Lesson) =>
    locale.value === 'pl' && l.title_pl ? l.title_pl : l.title;
const descOf = (l: Lesson) =>
    (locale.value === 'pl' && l.description_pl
        ? l.description_pl
        : l.description) || '';

const featured = computed(() => props.lessons[0]);
const others = computed(() => props.lessons.slice(1, 5));

const active = ref<Lesson | null>(null);
// The player is created only in the browser (it is moved to <body>).
const mounted = ref(false);
onMounted(() => (mounted.value = true));

const play = (l: Lesson) => {
    active.value = l;
    // Count the play (best effort; never blocks the video).
    fetch(`/api/demo-lessons/${l.id}/view`, {
        method: 'POST',
        headers: {
            'X-CSRF-TOKEN':
                document.querySelector<HTMLMetaElement>(
                    'meta[name="csrf-token"]',
                )?.content ?? '',
            Accept: 'application/json',
        },
    }).catch(() => {});
};
const close = () => (active.value = null);

const toBooking = () => {
    close();
    const form = document.querySelector('.booking-section');
    // On the Free Trial page scroll to the form; anywhere else go to that page.
    if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else router.visit('/booking');
};

const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
};
watch(active, (v) => {
    if (typeof document === 'undefined') return;
    document.body.style.overflow = v ? 'hidden' : '';
    if (v) window.addEventListener('keydown', onKey);
    else window.removeEventListener('keydown', onKey);
});
onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKey);
    if (typeof document !== 'undefined') document.body.style.overflow = '';
});
</script>

<template>
    <section
        v-if="featured"
        class="demo"
        :class="{ tuck }"
        aria-labelledby="demo-title"
    >
        <span class="d-bubble db1" aria-hidden="true"></span>
        <span class="d-bubble db2" aria-hidden="true"></span>
        <span class="d-bubble db3" aria-hidden="true"></span>
        <span class="d-dots" aria-hidden="true"></span>

        <div class="demo-inner">
            <header class="demo-head">
                <span class="demo-eyebrow"
                    ><PhSparkle weight="fill" />
                    {{
                        L(
                            'Watch first. Book later.',
                            'Najpierw obejrzyj. Potem zarezerwuj.',
                        )
                    }}</span
                >
                <h2 id="demo-title">
                    {{ L('Peek inside a', 'Zajrzyj do') }}
                    <span class="hl">{{
                        L('real lesson', 'prawdziwej lekcji')
                    }}</span>
                </h2>
                <p>
                    {{
                        L(
                            'No sign-up. No card. Just press play and hear how our lessons feel.',
                            'Bez rejestracji. Bez karty. Wciśnij play i posłuchaj, jak wyglądają nasze lekcje.',
                        )
                    }}
                </p>
            </header>

            <div class="demo-grid" :class="{ solo: !others.length }">
                <!-- Big featured lesson -->
                <button type="button" class="feat" @click="play(featured)">
                    <span class="feat-media">
                        <img
                            v-if="featured.thumbnail_url"
                            :src="featured.thumbnail_url"
                            :alt="titleOf(featured)"
                        />
                        <span
                            v-else
                            class="feat-fallback"
                            aria-hidden="true"
                        ></span>
                        <span class="sticker">{{
                            L('Free sample', 'Darmowa próbka')
                        }}</span>
                        <span class="bigplay" aria-hidden="true"
                            ><i></i><PhPlay weight="fill"
                        /></span>
                        <span v-if="featured.duration" class="dur"
                            ><PhClock weight="bold" />
                            {{ featured.duration }}</span
                        >
                    </span>
                    <span class="feat-body">
                        <span v-if="featured.level" class="lvl">{{
                            featured.level
                        }}</span>
                        <strong>{{ titleOf(featured) }}</strong>
                        <span v-if="descOf(featured)" class="desc">{{
                            descOf(featured)
                        }}</span>
                        <span class="cta"
                            >{{ L('Play this lesson', 'Odtwórz tę lekcję') }}
                            <PhPlay weight="fill"
                        /></span>
                    </span>
                </button>

                <!-- More lessons -->
                <div v-if="others.length" class="more">
                    <button
                        v-for="l in others"
                        :key="l.id"
                        type="button"
                        class="mini"
                        @click="play(l)"
                    >
                        <span class="mini-media">
                            <img
                                v-if="l.thumbnail_url"
                                :src="l.thumbnail_url"
                                :alt="titleOf(l)"
                            />
                            <span
                                v-else
                                class="feat-fallback"
                                aria-hidden="true"
                            ></span>
                            <span class="miniplay" aria-hidden="true"
                                ><PhPlay weight="fill"
                            /></span>
                        </span>
                        <span class="mini-body">
                            <strong>{{ titleOf(l) }}</strong>
                            <span class="mini-meta">
                                <span v-if="l.level">{{ l.level }}</span>
                                <span v-if="l.duration"
                                    ><PhClock weight="bold" />
                                    {{ l.duration }}</span
                                >
                            </span>
                        </span>
                    </button>
                </div>
            </div>

            <div class="demo-cta">
                <span>{{ L('Like what you hear?', 'Podoba Ci się?') }}</span>
                <button type="button" class="demo-book" @click="toBooking">
                    {{ L('Book My Free Trial', 'Zarezerwuj darmową lekcję') }}
                    <PhArrowDown weight="bold" />
                </button>
            </div>
        </div>
    </section>

    <Teleport v-if="mounted" to="body">
        <transition name="demo-fade">
            <div
                v-if="active"
                class="demo-modal"
                role="dialog"
                aria-modal="true"
                :aria-label="titleOf(active)"
                @click.self="close"
            >
                <div class="demo-card">
                    <button
                        type="button"
                        class="demo-x"
                        :aria-label="L('Close', 'Zamknij')"
                        @click="close"
                    >
                        <PhX weight="bold" />
                    </button>
                    <MediaPlayer
                        :src="active.media_url"
                        :poster="active.thumbnail_url || ''"
                        autoplay
                    />
                    <div class="demo-info">
                        <div>
                            <span v-if="active.level" class="lvl">{{
                                active.level
                            }}</span>
                            <h3>{{ titleOf(active) }}</h3>
                            <p v-if="descOf(active)">{{ descOf(active) }}</p>
                        </div>
                        <button
                            type="button"
                            class="demo-book"
                            @click="toBooking"
                        >
                            {{
                                L(
                                    'Book My Free Trial',
                                    'Zarezerwuj darmową lekcję',
                                )
                            }}
                            <PhArrowDown weight="bold" />
                        </button>
                    </div>
                </div>
            </div>
        </transition>
    </Teleport>
</template>

<style scoped>
.demo {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    padding: 64px 18px;
    background: var(--yellow, #ffd21f);
    color: #17151b;
}
.demo.tuck {
    margin-top: -104px; /* tuck under the dripping edge of the pink header */
    padding-top: 150px;
}
.demo-inner {
    position: relative;
    z-index: 1;
    max-width: 1180px;
    margin: 0 auto;
}

/* bubbles + dots */
.d-bubble {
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
            rgba(255, 255, 255, 0.55) 0 3%,
            rgba(255, 255, 255, 0) 8%
        ),
        radial-gradient(
            circle at 50% 50%,
            rgba(255, 255, 255, 0) 56%,
            rgba(255, 255, 255, 0.3) 66%,
            rgba(224, 6, 122, 0.28) 78%,
            rgba(255, 255, 255, 0.85) 90%,
            rgba(255, 255, 255, 0) 93%
        );
    animation: d-float 9s ease-in-out infinite;
}
.db1 {
    width: 320px;
    height: 320px;
    top: -110px;
    left: -90px;
}
.db2 {
    width: 240px;
    height: 240px;
    right: -70px;
    top: 30%;
    animation-delay: -3s;
}
.db3 {
    width: 180px;
    height: 180px;
    left: 42%;
    bottom: -70px;
    animation-delay: -6s;
}
.d-dots {
    position: absolute;
    right: 5%;
    top: 40px;
    width: 150px;
    height: 110px;
    z-index: 0;
    background-image: radial-gradient(#e0067a 3px, transparent 3.5px);
    background-size: 22px 22px;
    opacity: 0.45;
}
@keyframes d-float {
    0%,
    100% {
        transform: translateY(0);
    }
    50% {
        transform: translateY(-16px);
    }
}

.demo-head {
    text-align: center;
    max-width: 720px;
    margin: 0 auto 34px;
}
.demo-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 16px;
    border-radius: 999px;
    background: #17151b;
    color: #ffd21f;
    font-size: 12.5px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    transform: rotate(-2deg);
}
.demo-head h2 {
    margin: 16px 0 10px;
    font-size: clamp(32px, 5.4vw, 54px);
    line-height: 1.02;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: -0.01em;
}
.demo-head .hl {
    display: inline-block;
    padding: 0 14px;
    border-radius: 14px;
    background: #e0067a;
    color: #fff;
    transform: rotate(-1.5deg);
}
.demo-head p {
    margin: 0;
    font-size: 17px;
    line-height: 1.5;
    font-weight: 600;
}

.demo-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
    gap: 22px;
    align-items: stretch;
}
.demo-grid.solo {
    grid-template-columns: minmax(0, 760px);
    justify-content: center;
}

/* featured */
.feat {
    display: flex;
    flex-direction: column;
    padding: 0;
    text-align: left;
    cursor: pointer;
    overflow: hidden;
    border: 3px solid #17151b;
    border-radius: 26px;
    background: #fff;
    box-shadow: 8px 8px 0 #17151b;
    transition:
        transform 0.2s ease,
        box-shadow 0.2s ease;
    font: inherit;
    color: inherit;
}
.feat:hover {
    transform: translate(-3px, -3px);
    box-shadow: 11px 11px 0 #17151b;
}
.feat-media {
    position: relative;
    display: block;
    aspect-ratio: 16 / 9;
    background: linear-gradient(135deg, #e0067a, #ff6fb5 55%, #ffd21f);
    overflow: hidden;
}
.feat-media img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.5s ease;
}
.feat:hover .feat-media img {
    transform: scale(1.05);
}
.feat-fallback {
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, #e0067a, #ff6fb5 55%, #ffd21f);
}
.sticker {
    position: absolute;
    left: 14px;
    top: 14px;
    z-index: 2;
    padding: 6px 14px;
    border-radius: 10px;
    background: #ffd21f;
    color: #17151b;
    border: 2px solid #17151b;
    font-size: 12px;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    transform: rotate(-4deg);
}
.dur {
    position: absolute;
    right: 14px;
    bottom: 14px;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 12px;
    border-radius: 999px;
    background: rgba(23, 21, 27, 0.82);
    color: #fff;
    font-size: 13px;
    font-weight: 700;
}
.bigplay {
    position: absolute;
    left: 50%;
    top: 50%;
    z-index: 2;
    display: grid;
    place-items: center;
    width: 84px;
    height: 84px;
    margin: -42px 0 0 -42px;
    border-radius: 50%;
    background: #e0067a;
    color: #fff;
    font-size: 34px;
    border: 4px solid #fff;
    box-shadow: 0 12px 28px -8px rgba(0, 0, 0, 0.55);
    transition: transform 0.2s ease;
}
.bigplay i {
    position: absolute;
    inset: -4px;
    border-radius: 50%;
    border: 3px solid #fff;
    opacity: 0;
    animation: d-ping 2s ease-out infinite;
}
.feat:hover .bigplay {
    transform: scale(1.1);
}
@keyframes d-ping {
    0% {
        transform: scale(1);
        opacity: 0.8;
    }
    100% {
        transform: scale(1.7);
        opacity: 0;
    }
}
.feat-body {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 20px 22px 22px;
}
.feat-body strong {
    font-size: 24px;
    line-height: 1.15;
    font-weight: 900;
}
.desc {
    font-size: 15px;
    line-height: 1.5;
    color: #4a4553;
    font-weight: 500;
}
.lvl {
    align-self: flex-start;
    display: inline-block;
    padding: 4px 12px;
    border-radius: 999px;
    background: #ffe3f1;
    color: #e0067a;
    font-size: 12px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}
.cta {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    align-self: flex-start;
    margin-top: 6px;
    padding: 11px 20px;
    border-radius: 999px;
    background: #e0067a;
    color: #fff;
    font-weight: 800;
    font-size: 15px;
    box-shadow: 0 4px 0 #a10458;
}

/* side list */
.more {
    display: flex;
    flex-direction: column;
    gap: 16px;
    align-self: center;
}
.mini {
    display: flex;
    gap: 12px;
    align-items: center;
    padding: 10px;
    text-align: left;
    cursor: pointer;
    border: 3px solid #17151b;
    border-radius: 20px;
    background: #fff;
    box-shadow: 5px 5px 0 #17151b;
    transition:
        transform 0.2s ease,
        box-shadow 0.2s ease;
    font: inherit;
    color: inherit;
}
.mini:hover {
    transform: translate(-2px, -2px);
    box-shadow: 7px 7px 0 #17151b;
}
.mini-media {
    position: relative;
    flex: none;
    width: 42%;
    aspect-ratio: 16 / 10;
    border-radius: 12px;
    overflow: hidden;
    background: linear-gradient(135deg, #e0067a, #ff6fb5 55%, #ffd21f);
}
.mini-media img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.miniplay {
    position: absolute;
    inset: 0;
    margin: auto;
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.94);
    color: #e0067a;
    font-size: 16px;
}
.mini-body {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}
.mini-body strong {
    font-size: 15.5px;
    line-height: 1.2;
    font-weight: 800;
}
.mini-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    font-size: 12.5px;
    font-weight: 700;
    color: #e0067a;
}
.mini-meta span {
    display: inline-flex;
    align-items: center;
    gap: 4px;
}

/* call to action */
.demo-cta {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 14px;
    margin-top: 34px;
    font-size: 19px;
    font-weight: 800;
}
.demo-book {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 14px 26px;
    border: 0;
    border-radius: 999px;
    cursor: pointer;
    background: #17151b;
    color: #ffd21f;
    font: inherit;
    font-weight: 900;
    font-size: 16px;
    box-shadow: 0 5px 0 #000;
    transition:
        transform 0.15s ease,
        box-shadow 0.15s ease;
}
.demo-book:hover {
    transform: translateY(-2px);
    box-shadow: 0 7px 0 #000;
}
.demo-book:active {
    transform: translateY(3px);
    box-shadow: 0 2px 0 #000;
}

/* player modal */
.demo-modal {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: grid;
    place-items: center;
    padding: 16px;
    background: rgba(20, 17, 26, 0.82);
    backdrop-filter: blur(6px);
    overflow-y: auto;
}
.demo-card {
    position: relative;
    width: 100%;
    max-width: 880px;
    border-radius: 24px;
    overflow: hidden;
    background: #fff;
    border: 3px solid #17151b;
    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.5);
}
.demo-x {
    position: absolute;
    right: 12px;
    top: 12px;
    z-index: 5;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border: 0;
    border-radius: 50%;
    cursor: pointer;
    background: #ffd21f;
    color: #17151b;
    font-size: 18px;
}
.demo-info {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    flex-wrap: wrap;
    padding: 18px 22px 22px;
}
.demo-info h3 {
    margin: 8px 0 4px;
    font-size: 22px;
    font-weight: 900;
}
.demo-info p {
    margin: 0;
    font-size: 14.5px;
    line-height: 1.5;
    color: #4a4553;
    max-width: 520px;
}
.demo-fade-enter-active,
.demo-fade-leave-active {
    transition: opacity 0.25s ease;
}
.demo-fade-enter-from,
.demo-fade-leave-to {
    opacity: 0;
}

@media (max-width: 860px) {
    .demo {
        padding: 44px 14px 52px;
    }
    .demo.tuck {
        margin-top: -62px;
        padding-top: 100px;
    }
    .demo-grid {
        grid-template-columns: 1fr;
    }
    .feat-body strong {
        font-size: 20px;
    }
    .bigplay {
        width: 68px;
        height: 68px;
        margin: -34px 0 0 -34px;
        font-size: 28px;
    }
    .mini {
        flex: none;
    }
    .db1 {
        width: 220px;
        height: 220px;
    }
    .db2 {
        width: 150px;
        height: 150px;
    }
    .demo-cta {
        font-size: 17px;
    }
}
@media (prefers-reduced-motion: reduce) {
    .d-bubble,
    .bigplay i {
        animation: none;
    }
}
</style>
