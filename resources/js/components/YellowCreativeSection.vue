<script setup>
import { Link, usePage } from '@inertiajs/vue3';
import {
    PhChatsCircle as MessageCircle,
    PhBriefcase as Briefcase,
    PhHeadphones as Headphones,
    PhPencilLine as PenLine,
    PhEnvelopeSimple as Mail,
} from '@phosphor-icons/vue';
import { useTranslations } from '../composables/useTranslations';
import BrandIcon from './BrandIcon.vue';

defineProps({
    content: {
        type: Object,
        default: () => ({}),
    },
    // 'home': coach intro + skills/tiles. 'about': the same coach intro as the About page hero.
    variant: {
        type: String,
        default: 'home',
    },
    // About page: numbers shown under the intro text
    stats: {
        type: Array,
        default: () => [],
    },
});

const { locale } = useTranslations();

const skillBars = [
    {
        title_pl: 'Pewność w mówieniu i płynność (Speaking Confidence)',
        title_en: 'Speaking Confidence & Fluency',
        percent: 98,
    },
    {
        title_pl: 'Brytyjska wymowa i akcent (British Pronunciation)',
        title_en: 'British Accent & Connected Speech',
        percent: 95,
    },
    {
        title_pl: 'Angielski biznesowy i spotkania (Business English)',
        title_en: 'Business Meetings & Professional Pitch',
        percent: 92,
    },
    {
        title_pl: 'Praktyczna gramatyka bez wkuwania (Grammar in Action)',
        title_en: 'Practical Grammar without Memorization',
        percent: 100,
    },
];

const featureTiles = [
    {
        icon: MessageCircle,
        title_pl: 'Konwersacje 1:1',
        title_en: '1-on-1 Speaking',
        desc_pl:
            'Indywidualne sesje online skupione na swobodnym mówieniu bez lęku przed oceną.',
        desc_en:
            'Personalized 1-on-1 sessions focused on natural speaking without fear of mistakes.',
    },
    {
        icon: Briefcase,
        title_pl: 'Business English',
        title_en: 'Business English',
        desc_pl:
            'Prowadzenie spotkań, prezentacji zarządowych i negocjacji w międzynarodowym zespole.',
        desc_en:
            'Meetings, executive presentations, and negotiations in international environments.',
    },
    {
        icon: Headphones,
        title_pl: 'Akcent i Slang',
        title_en: 'Accent & UK Slang',
        desc_pl:
            'Opanuj brytyjski rytm, redukcję dźwięków i autentyczne zwroty z ulic Londynu.',
        desc_en:
            'Master British rhythm, glottal stops, and everyday authentic UK slang.',
    },
    {
        icon: PenLine,
        title_pl: 'Gramatyka w Życiu',
        title_en: 'Grammar in Action',
        desc_pl:
            'Koniec z wkuwaniem tabel. Opanuj Present Perfect i False Friends intuicyjnie.',
        desc_en:
            'Stop memorizing tables. Master tricky tenses and false friends intuitively.',
    },
];

const contactEmail =
    usePage().props.siteSettings?.contact_email ||
    'support@englishmama.network';
</script>

<template>
    <div
        class="yellow-creative-showcase"
        :class="{ 'is-about': variant === 'about' }"
    >
        <div class="section-wrap">
            <!-- =========================================================
           PART 1: "Hi There! Need English Coaching? I Can Help You!"
           (Matches Reference Yellow Organic Blob + Socials + Copy)
      ========================================================== -->
            <section class="creative-hero-strip">
                <!-- Left: Yellow Organic Blob with Cutout Coach & "Hi There!" Badge -->
                <div v-reveal class="blob-stage">
                    <!-- Background Organic Decorative Black Contour Blob -->
                    <div class="contour-deco-blob" aria-hidden="true">
                        <svg
                            viewBox="0 0 200 200"
                            fill="none"
                            class="contour-svg"
                        >
                            <path
                                d="M45,25 Q95,5 145,35 Q195,65 180,125 Q165,185 105,175 Q45,165 25,115 Q5,65 45,25 Z"
                                fill="#17151b"
                            />
                            <path
                                d="M55,38 Q100,20 140,48 Q180,76 168,126 Q156,176 106,164 Q56,152 40,110 Q24,68 55,38 Z"
                                stroke="#3a3442"
                                stroke-width="2"
                                stroke-dasharray="4 4"
                                fill="none"
                            />
                            <circle cx="60" cy="150" r="3" fill="#ffdf24" />
                            <circle cx="75" cy="162" r="2" fill="#ffdf24" />
                            <circle cx="90" cy="155" r="2.5" fill="#ffdf24" />
                        </svg>
                    </div>

                    <!-- Main Bright Yellow Fluid Organic Blob -->
                    <div class="yellow-fluid-blob"></div>

                    <!-- Coach Cutout Photo -->
                    <div class="blob-coach-wrapper">
                        <picture>
                            <source
                                srcset="/images/banner-coach-2.webp"
                                type="image/webp"
                            />
                            <img
                                src="/images/banner-coach-2.png"
                                alt="Mama Asia - English Coach"
                                class="blob-coach-img"
                                data-allow-mismatch="class"
                                loading="lazy"
                                decoding="async"
                            />
                        </picture>
                    </div>

                    <!-- Handwritten Playful "Hi There!" Callout -->
                    <div class="hi-there-callout">
                        <span class="hi-text">Hi There!</span>
                        <span class="hi-sub">{{
                            variant === 'about'
                                ? 'We’re English Mama'
                                : "I'm Mama Asia"
                        }}</span>
                        <svg
                            class="curved-arrow"
                            viewBox="0 0 40 20"
                            fill="none"
                        >
                            <path
                                d="M5,5 Q20,18 35,10"
                                stroke="#17151b"
                                stroke-width="2.5"
                                stroke-linecap="round"
                            />
                            <path
                                d="M30,5 L36,10 L30,14"
                                stroke="#17151b"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            />
                        </svg>
                    </div>
                </div>

                <!-- Right: Text Description, Social Badges & Direct CTAs -->
                <div v-reveal="120" class="creative-copy-stage">
                    <div class="creative-eyebrow-pill">
                        <span class="sparkle-dot"></span>
                        <span v-if="variant === 'about'">{{
                            locale === 'pl'
                                ? 'Poznaj nasze trenerki'
                                : 'Meet Your Coaches'
                        }}</span>
                        <span v-else>{{
                            locale === 'pl'
                                ? 'Indywidualny Coaching Językowy'
                                : 'Personalized English Coaching'
                        }}</span>
                    </div>

                    <!-- About page: the pink page header above holds the h1 -->
                    <h2 v-if="variant === 'about'" class="creative-main-title">
                        {{
                            locale === 'pl'
                                ? 'Cześć, jesteśmy English Mama.'
                                : 'Hi, we’re English Mama.'
                        }}<br />
                        <span class="text-highlight-yellow">{{
                            locale === 'pl'
                                ? 'Twoje trenerki angielskiego z UK.'
                                : 'Your UK English coaches.'
                        }}</span>
                    </h2>
                    <h2 v-else class="creative-main-title">
                        {{
                            locale === 'pl'
                                ? 'Potrzebujesz wsparcia z angielskim?'
                                : 'Need English Coaching?'
                        }}<br />
                        <span class="text-highlight-yellow">{{
                            locale === 'pl'
                                ? 'Chętnie Ci pomogę!'
                                : 'I Can Help You!'
                        }}</span>
                    </h2>

                    <p v-if="variant === 'about'" class="creative-description">
                        {{
                            locale === 'pl'
                                ? 'Certyfikowane trenerki angielskiego z Londynu. Od ponad ośmiu lat pomagamy Polakom — studentom, profesjonalistom i emigrantom — pozbyć się strachu przed mówieniem i swobodnie używać brytyjskiego angielskiego.'
                                : 'Certified English coaches based in London. For over eight years we have helped Polish students, professionals and expats lose the fear of speaking and feel natural in British English.'
                        }}
                    </p>
                    <p v-else class="creative-description">
                        {{
                            locale === 'pl'
                                ? 'Certyfikowana lektorka z ponad 15-letnim doświadczeniem w UK. Pomagam Polakom przełamać barierę mówienia, opanować naturalny brytyjski akcent i bez stresu prowadzić spotkania w pracy i za granicą.'
                                : 'Certified UK tutor with 15+ years of practical coaching experience. I help professionals overcome speaking anxiety, master British pronunciation, and excel in international work meetings.'
                        }}
                    </p>

                    <dl
                        v-if="variant === 'about' && stats.length"
                        class="creative-stats"
                    >
                        <div
                            v-for="(st, i) in stats"
                            :key="st.en"
                            class="creative-stat"
                            :class="{ alt: i % 2 }"
                        >
                            <dt v-count-up>{{ st.value }}</dt>
                            <dd>{{ locale === 'pl' ? st.pl : st.en }}</dd>
                        </div>
                    </dl>

                    <!-- Social Media Follow Strip (Matches Screenshot) -->
                    <div class="social-follow-box">
                        <span class="social-label">
                            {{
                                locale === 'pl'
                                    ? variant === 'about'
                                        ? 'Znajdziesz nas także tutaj:'
                                        : 'Znajdziesz mnie także tutaj:'
                                    : variant === 'about'
                                      ? 'You Can Also Follow Us Here:'
                                      : 'You Can Follow Me Also Here:'
                            }}
                        </span>
                        <div class="social-icon-row">
                            <a
                                href="https://instagram.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="social-tile"
                                aria-label="Instagram @englishmama.uk"
                                title="Instagram"
                            >
                                <BrandIcon name="instagram" />
                            </a>
                            <a
                                href="https://tiktok.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="social-tile"
                                aria-label="TikTok @englishmama"
                                title="TikTok"
                            >
                                <BrandIcon name="tiktok" />
                            </a>
                            <a
                                href="https://wa.me/447700900077?text=Hi%20English%20Mama!"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="social-tile"
                                aria-label="WhatsApp Quick Chat"
                                title="WhatsApp"
                            >
                                <BrandIcon name="whatsapp" />
                            </a>
                            <a
                                :href="`mailto:${contactEmail}`"
                                class="social-tile"
                                :aria-label="`Email ${contactEmail}`"
                                title="Email"
                            >
                                <Mail />
                            </a>
                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div class="creative-actions">
                        <Link
                            href="/booking"
                            class="btn-creative btn-yellow-glow"
                        >
                            {{
                                locale === 'pl'
                                    ? 'Umów bezpłatną konsultację (20 min)'
                                    : 'Book free 20-min trial'
                            }}
                        </Link>
                        <a
                            href="https://wa.me/447700900077?text=Hi%20Mama%20Asia!%20Chc%C4%99%20dowiedzie%C4%87%20si%C4%99%20wi%C4%99cej%20o%20lekcjach"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="btn-creative btn-white-outline"
                        >
                            {{
                                locale === 'pl'
                                    ? 'Napisz na WhatsApp'
                                    : 'WhatsApp chat'
                            }}
                        </a>
                    </div>
                </div>
            </section>

            <!-- =========================================================
           PART 2: "What My Lessons Include & 4 Feature Tiles Grid"
           (Matches Reference Screenshot: Skill Progress Bars + 4 Cards)
      ========================================================== -->
            <section v-if="variant === 'home'" class="skills-and-tiles-strip">
                <!-- Left Column: Skill Bars -->
                <div v-reveal class="skills-col">
                    <span class="sub-label">
                        {{
                            locale === 'pl'
                                ? 'Efekty nauki'
                                : 'Learning outcomes'
                        }}
                    </span>
                    <h3 class="skills-title">
                        {{
                            locale === 'pl'
                                ? 'Co zyskasz na moich lekcjach?'
                                : 'What My Coaching Includes'
                        }}
                    </h3>
                    <p class="skills-intro">
                        {{
                            locale === 'pl'
                                ? 'Każda lekcja to 100% praktyki. Skupiamy się na umiejętnościach, które dają natychmiastowe rezultaty w codziennym życiu.'
                                : 'Practical, high-impact sessions designed to give you instant confidence in real-world professional and social scenarios.'
                        }}
                    </p>

                    <div v-reveal class="skill-bars-list">
                        <div
                            v-for="(skill, idx) in skillBars"
                            :key="idx"
                            class="skill-bar-item"
                        >
                            <div class="skill-meta">
                                <span class="skill-name">
                                    {{
                                        locale === 'pl'
                                            ? skill.title_pl
                                            : skill.title_en
                                    }}
                                </span>
                                <span class="skill-percent"
                                    >{{ skill.percent }}%</span
                                >
                            </div>
                            <div class="skill-track">
                                <div
                                    class="skill-fill"
                                    :style="{
                                        '--w': `${skill.percent}%`,
                                        transitionDelay: `${idx * 120}ms`,
                                    }"
                                ></div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Right Column: 4 Clean Minimalist Feature Tiles Grid -->
                <div class="tiles-col">
                    <div class="tiles-grid">
                        <div
                            v-for="(tile, idx) in featureTiles"
                            :key="idx"
                            v-reveal="idx * 90"
                            class="creative-feature-card"
                        >
                            <div class="card-icon-circle">
                                <component :is="tile.icon" class="card-icon" />
                            </div>
                            <h4 class="card-title">
                                {{
                                    locale === 'pl'
                                        ? tile.title_pl
                                        : tile.title_en
                                }}
                            </h4>
                            <p class="card-desc">
                                {{
                                    locale === 'pl'
                                        ? tile.desc_pl
                                        : tile.desc_en
                                }}
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    </div>
</template>

<style scoped>
.yellow-creative-showcase {
    background: #faf8fa;
    padding: 60px 0 70px;
    position: relative;
    overflow: hidden;
}

/* -------------------------------------------------------------
   Part 1: Hero Strip with Yellow Fluid Blob
-------------------------------------------------------------- */
.creative-hero-strip {
    display: grid;
    grid-template-columns: 0.95fr 1.05fr;
    align-items: center;
    gap: 48px;
    margin-bottom: 70px;
}

/* Blob Stage */
.blob-stage {
    position: relative;
    min-height: 420px;
    display: flex;
    align-items: center;
    justify-content: center;
}

/* Background Black Organic Contour Accent */
.contour-deco-blob {
    position: absolute;
    top: -10px;
    left: -20px;
    width: 170px;
    height: 170px;
    z-index: 1;
    opacity: 0.9;
}

.contour-svg {
    width: 100%;
    height: 100%;
}

/* Main Yellow Fluid Organic Blob */
.yellow-fluid-blob {
    position: absolute;
    width: 340px;
    height: 340px;
    background: var(--yellow);
    border-radius: 46% 54% 65% 35% / 40% 45% 55% 60%;
    box-shadow: 0 16px 40px rgba(255, 219, 26, 0.35);
    z-index: 2;
    animation: blob-pulse 8s ease-in-out infinite alternate;
}

@keyframes blob-pulse {
    0% {
        border-radius: 46% 54% 65% 35% / 40% 45% 55% 60%;
        transform: rotate(0deg) scale(1);
    }
    100% {
        border-radius: 54% 46% 38% 62% / 55% 60% 40% 45%;
        transform: rotate(4deg) scale(1.03);
    }
}

/* Coach Cutout in Blob */
.blob-coach-wrapper {
    position: relative;
    z-index: 3;
    width: 320px;
    height: 380px;
    display: flex;
    align-items: flex-end;
    justify-content: center;
}

.blob-coach-img {
    max-height: 360px;
    width: auto;
    object-fit: cover;
    border-radius: 28px;
    border: 6px solid #fff;
    box-shadow: 0 24px 50px rgba(23, 21, 27, 0.18);
    transform: rotate(2deg);
}

/* "Hi There!" Callout Badge */
.hi-there-callout {
    position: absolute;
    top: 14%;
    left: 4%;
    background: white;
    border: 1.5px solid #17151b;
    border-radius: 16px;
    padding: 10px 18px;
    box-shadow: 4px 6px 0px #17151b;
    z-index: 10;
    display: flex;
    flex-direction: column;
    transform: rotate(-6deg);
}

.hi-text {
    font-family: 'Patrick Hand', 'Comic Sans MS', cursive, sans-serif;
    font-size: 26px;
    font-weight: 900;
    color: #17151b;
    line-height: 1;
}

.hi-sub {
    font-size: 12px;
    font-weight: 800;
    color: var(--pink);
    margin-top: 2px;
}

.curved-arrow {
    position: absolute;
    bottom: -16px;
    right: -10px;
    width: 32px;
    height: 18px;
}

/* Copy Stage */
.creative-copy-stage {
    display: flex;
    flex-direction: column;
}

.creative-eyebrow-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: var(--pink-soft);
    border: 1px solid var(--pink-line);
    color: var(--pink);
    padding: 5px 14px;
    border-radius: 30px;
    font-size: 11px;
    font-weight: 900;
    width: fit-content;
    margin-bottom: 14px;
}

.sparkle-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--pink);
    box-shadow: 0 0 0 0 rgba(224, 6, 122, 0.5);
    animation: live-dot 2s ease-out infinite;
}

@keyframes live-dot {
    70% {
        box-shadow: 0 0 0 7px rgba(224, 6, 122, 0);
    }
    100% {
        box-shadow: 0 0 0 0 rgba(224, 6, 122, 0);
    }
}

.creative-main-title {
    font-size: clamp(28px, 3.2vw, 42px);
    line-height: 1.15;
    font-weight: 900;
    color: #17151b;
    margin: 0 0 16px;
    letter-spacing: -0.5px;
}

.text-highlight-yellow {
    background: linear-gradient(180deg, transparent 55%, var(--yellow) 55%);
    padding: 0 4px;
    display: inline-block;
}

.is-about {
    padding-top: 40px;
    padding-bottom: 56px;
}

.is-about .creative-hero-strip {
    margin-bottom: 0;
}

.creative-stats {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin: 0 0 22px;
}

.creative-stat {
    min-width: 112px;
    padding: 10px 16px;
    border-radius: 18px;
    background: var(--pink);
    color: #fff;
}

.creative-stat.alt {
    background: var(--yellow);
    color: var(--ink);
}

.creative-stat dt {
    font-size: 24px;
    font-weight: 900;
    line-height: 1.1;
}

.creative-stat dd {
    margin: 2px 0 0;
    font-size: 12.5px;
    font-weight: 700;
    opacity: 0.9;
}

.creative-description {
    font-size: 15px;
    line-height: 1.6;
    color: #4b4552;
    margin: 0 0 24px;
    max-width: 520px;
}

/* Social Follow Box */
.social-follow-box {
    background: white;
    border: 1px solid #f0e6ec;
    border-radius: 14px;
    padding: 12px 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 24px;
    max-width: 480px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.03);
}

.social-label {
    font-size: 12px;
    font-weight: 800;
    color: #17151b;
}

.social-icon-row {
    display: flex;
    gap: 8px;
}

.social-tile {
    width: 38px;
    height: 38px;
    border-radius: 12px;
    display: grid;
    place-items: center;
    font-size: 17px;
    color: var(--ink);
    background: var(--surface);
    border: 1px solid var(--line);
    text-decoration: none;
    transition:
        transform 0.3s var(--ease-spring),
        background-color 0.2s,
        color 0.2s,
        border-color 0.2s;
}

.social-tile:hover {
    transform: translateY(-3px);
    background: var(--pink);
    border-color: var(--pink);
    color: #fff;
}

/* Action Buttons */
.creative-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.btn-creative {
    position: relative;
    overflow: hidden;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 13px 22px;
    font-weight: 800;
    font-size: 14px;
    border-radius: 999px;
    text-decoration: none;
    cursor: pointer;
    transition:
        transform 0.3s var(--ease-out),
        box-shadow 0.3s var(--ease-out),
        background-color 0.2s,
        color 0.2s,
        border-color 0.2s;
    white-space: nowrap;
}

.btn-creative:hover {
    transform: translateY(-3px);
}

.btn-yellow-glow {
    background: var(--ink);
    color: #fff;
    border: 2px solid var(--ink);
    box-shadow: 0 8px 20px rgba(23, 21, 27, 0.2);
}

.btn-yellow-glow svg {
    color: var(--yellow);
}

.btn-yellow-glow:hover {
    background: #000;
    box-shadow: 0 14px 28px rgba(23, 21, 27, 0.3);
}

.btn-white-outline {
    background: white;
    color: var(--ink);
    border: 2px solid var(--line);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
}

.btn-white-outline:hover {
    border-color: var(--pink);
    color: var(--pink);
}

/* -------------------------------------------------------------
   Part 2: Skills Progress Bars & 4 Feature Tiles Grid
-------------------------------------------------------------- */
.skills-and-tiles-strip {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: center;
    gap: 48px;
    padding-top: 20px;
    border-top: 1px dashed #e8dbe3;
}

/* Skills Column */
.skills-col {
    display: flex;
    flex-direction: column;
}

.sub-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 800;
    color: var(--pink);
    text-transform: uppercase;
    letter-spacing: 0.8px;
    margin-bottom: 6px;
}

.skills-title {
    font-size: clamp(24px, 2.5vw, 32px);
    font-weight: 900;
    color: #17151b;
    margin: 0 0 10px;
    line-height: 1.2;
}

.skills-intro {
    font-size: 13px;
    color: #665f6d;
    line-height: 1.55;
    margin: 0 0 24px;
    max-width: 480px;
}

.skill-bars-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.skill-bar-item {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.skill-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
    font-weight: 800;
    color: #2b2531;
}

.skill-percent {
    color: #17151b;
    font-weight: 900;
    font-size: 13px;
}

.skill-track {
    width: 100%;
    height: 9px;
    background: #eee5ec;
    border-radius: 10px;
    overflow: hidden;
}

.skill-fill {
    position: relative;
    height: 100%;
    width: 0;
    background: linear-gradient(90deg, var(--yellow) 0%, var(--pink) 100%);
    border-radius: 10px;
    transition: width 1.4s var(--ease-out);
    overflow: hidden;
}

/* bars grow when scrolled into view (instantly if motion is reduced / no JS observer) */
.skill-bars-list.is-visible .skill-fill,
.skill-bars-list:not(.reveal) .skill-fill {
    width: var(--w);
}

.skill-fill::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(
        90deg,
        transparent,
        rgba(255, 255, 255, 0.5),
        transparent
    );
    transform: translateX(-100%);
    animation: bar-shine 2.6s ease-in-out 1.6s infinite;
}

@keyframes bar-shine {
    to {
        transform: translateX(100%);
    }
}

/* 4 Feature Tiles Grid (Matches Screenshot) */
.tiles-col {
    display: flex;
    justify-content: center;
}

.tiles-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    width: 100%;
    max-width: 480px;
}

.creative-feature-card {
    background: white;
    border-radius: 18px;
    padding: 22px 18px;
    border: 1px solid #f2e7ee;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.04);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    transition:
        transform 0.2s,
        box-shadow 0.2s;
}

.creative-feature-card:hover {
    transform: translateY(-5px);
    box-shadow: var(--shadow-lg);
    border-color: var(--pink-line);
}

.creative-feature-card:hover .card-icon-circle {
    transform: rotate(-8deg) scale(1.08);
    background: var(--pink);
    color: #fff;
}

.card-icon-circle {
    width: 48px;
    height: 48px;
    border-radius: 15px;
    color: var(--yellow);
    transition:
        transform 0.35s var(--ease-spring),
        background-color 0.25s,
        color 0.25s;
    background: var(--ink);
    display: grid;
    place-items: center;
    margin-bottom: 12px;
    box-shadow: 0 4px 12px rgba(23, 21, 27, 0.2);
}

.card-icon {
    font-size: 19px;
}

.card-title {
    font-size: 14px;
    font-weight: 900;
    color: #17151b;
    margin: 0 0 6px;
}

.card-desc {
    font-size: 11px;
    line-height: 1.45;
    color: #6a6370;
    margin: 0;
}

/* -------------------------------------------------------------
   Responsive Breakpoints
-------------------------------------------------------------- */
@media (max-width: 992px) {
    .creative-hero-strip {
        grid-template-columns: 1fr;
        gap: 36px;
        text-align: center;
    }

    .creative-copy-stage {
        align-items: center;
    }

    .creative-description {
        margin: 0 auto 24px;
    }

    .social-follow-box {
        margin: 0 auto 24px;
    }

    .creative-actions {
        justify-content: center;
    }

    .skills-and-tiles-strip {
        grid-template-columns: 1fr;
        gap: 36px;
    }

    .skills-col {
        text-align: center;
    }

    .skills-intro {
        margin: 0 auto 24px;
    }

    .tiles-grid {
        margin: 0 auto;
    }
}

@media (max-width: 580px) {
    .yellow-creative-showcase {
        padding: 40px 0 50px;
    }

    .blob-stage {
        min-height: 330px;
    }

    .yellow-fluid-blob {
        width: 270px;
        height: 270px;
    }

    .blob-coach-wrapper {
        width: 260px;
        height: 310px;
    }

    .blob-coach-img {
        max-height: 310px;
    }

    .hi-there-callout {
        top: 6%;
        left: 2%;
        padding: 8px 14px;
    }

    .hi-text {
        font-size: 20px;
    }

    .creative-main-title {
        font-size: clamp(24px, 7vw, 32px);
    }

    .social-follow-box {
        width: 100%;
        flex-direction: column;
        text-align: center;
    }

    .btn-creative {
        width: 100%;
    }

    .tiles-grid {
        grid-template-columns: 1fr;
        gap: 12px;
    }
}
</style>
