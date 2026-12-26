<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { PhCaretRight, PhHouseSimple } from '@phosphor-icons/vue';
import { useTranslations } from '../composables/useTranslations';

/**
 * The trail shown at the top of inner pages: Home › Section › Current page.
 * The last item is the page you are on (not a link). One look for the whole
 * site; use tone="dark" when it sits on the pink category banner.
 */
type Crumb = { label: string; href?: string };

withDefaults(
    defineProps<{
        items: Crumb[];
        tone?: 'light' | 'dark';
    }>(),
    { tone: 'light' },
);

const { locale } = useTranslations();
const home = () => (locale.value === 'pl' ? 'Start' : 'Home');
</script>

<template>
    <nav class="sbc" :class="`sbc-${tone}`" aria-label="Breadcrumb">
        <ol
            class="sbc-list"
            itemscope
            itemtype="https://schema.org/BreadcrumbList"
        >
            <li
                class="sbc-item"
                itemprop="itemListElement"
                itemscope
                itemtype="https://schema.org/ListItem"
            >
                <Link
                    href="/"
                    class="sbc-link sbc-home"
                    itemprop="item"
                    :aria-label="home()"
                >
                    <PhHouseSimple weight="fill" aria-hidden="true" />
                    <span itemprop="name">{{ home() }}</span>
                </Link>
                <meta itemprop="position" content="1" />
            </li>

            <li
                v-for="(item, i) in items"
                :key="i"
                class="sbc-item"
                itemprop="itemListElement"
                itemscope
                itemtype="https://schema.org/ListItem"
            >
                <PhCaretRight
                    class="sbc-sep"
                    weight="bold"
                    aria-hidden="true"
                />
                <Link
                    v-if="item.href && i < items.length - 1"
                    :href="item.href"
                    class="sbc-link"
                    itemprop="item"
                >
                    <span itemprop="name">{{ item.label }}</span>
                </Link>
                <span
                    v-else-if="i < items.length - 1"
                    class="sbc-link sbc-plain"
                >
                    <span itemprop="name">{{ item.label }}</span>
                </span>
                <span
                    v-else
                    class="sbc-current"
                    aria-current="page"
                    :title="item.label"
                >
                    <i class="sbc-dot" aria-hidden="true"></i>
                    <span itemprop="name">{{ item.label }}</span>
                </span>
                <meta itemprop="position" :content="String(i + 2)" />
            </li>
        </ol>
    </nav>
</template>

<style scoped>
.sbc {
    max-width: 100%;
}

/* One tidy line; on a phone it scrolls sideways instead of wrapping. */
.sbc-list {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    margin: 0;
    padding: 5px;
    list-style: none;
    max-width: 100%;
    overflow-x: auto;
    white-space: nowrap;
    scrollbar-width: none;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.92);
    border: 1px solid var(--line, #eee);
    box-shadow:
        0 1px 0 #fff inset,
        0 8px 22px -12px rgba(23, 21, 27, 0.28);
    backdrop-filter: blur(8px);
}

.sbc-list::-webkit-scrollbar {
    display: none;
}

.sbc-item {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    gap: 2px;
}

.sbc-link,
.sbc-current {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-height: 32px;
    padding: 0 13px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.1px;
    line-height: 1;
}

.sbc-link {
    color: var(--muted, #6d6674);
    text-decoration: none;
    transition:
        background-color 0.2s,
        color 0.2s,
        transform 0.2s;
}

.sbc-plain {
    text-transform: capitalize;
    cursor: default;
}

.sbc-link:not(.sbc-plain):hover {
    background: var(--pink-soft, #fff0f7);
    color: var(--pink, #e0067a);
}

.sbc-link:focus-visible {
    outline: 2px solid var(--pink, #e0067a);
    outline-offset: 1px;
}

.sbc-home svg {
    font-size: 15px;
    color: var(--pink, #e0067a);
}

.sbc-sep {
    font-size: 10px;
    color: #cdbfc8;
    flex-shrink: 0;
}

.sbc-current {
    max-width: min(46vw, 360px);
    background: linear-gradient(135deg, var(--pink, #e0067a), #ff4fa3);
    color: #fff;
    box-shadow: 0 6px 14px -6px rgba(224, 6, 122, 0.6);
}

.sbc-current > span {
    overflow: hidden;
    text-overflow: ellipsis;
}

.sbc-dot {
    width: 6px;
    height: 6px;
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--yellow, #ffd21f);
}

/* On the pink category banner */
.sbc-dark .sbc-list {
    background: rgba(255, 255, 255, 0.16);
    border-color: rgba(255, 255, 255, 0.32);
    box-shadow: 0 10px 26px -14px rgba(0, 0, 0, 0.45);
}

.sbc-dark .sbc-link {
    color: rgba(255, 255, 255, 0.88);
}

.sbc-dark .sbc-link:hover {
    background: rgba(255, 255, 255, 0.2);
    color: #fff;
}

.sbc-dark .sbc-home svg {
    color: var(--yellow, #ffd21f);
}

.sbc-dark .sbc-sep {
    color: rgba(255, 255, 255, 0.55);
}

.sbc-dark .sbc-current {
    background: #fff;
    color: var(--ink, #17151b);
    box-shadow: 0 6px 14px -6px rgba(0, 0, 0, 0.4);
}

.sbc-dark .sbc-dot {
    background: var(--pink, #e0067a);
}

@media (max-width: 640px) {
    .sbc-link,
    .sbc-current {
        min-height: 30px;
        padding: 0 11px;
        font-size: 12px;
    }

    .sbc-current {
        max-width: 56vw;
    }
}
</style>
