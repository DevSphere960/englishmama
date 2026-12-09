<script setup>
import { computed, ref, watch } from 'vue';
import { Link } from '@inertiajs/vue3';
import {
    PhFilePdf as FileText,
    PhHeadphones as Headphones,
} from '@phosphor-icons/vue';
import { categoryIcon, plain } from '../lib/ui';
import { useTranslations } from '../composables/useTranslations';
import { useCart } from '../composables/useCart';

const props = defineProps({
    tabs: {
        type: Array,
        default: () => [],
    },
});

const { t, locale } = useTranslations();
const { addToCart } = useCart();
const activeTab = ref(props.tabs?.[0]?.id || '');
watch(
    () => props.tabs,
    (newTabs) => {
        if (
            newTabs?.length &&
            !newTabs.some((t) => t.id === activeTab.value)
        ) {
            activeTab.value = newTabs[0].id;
        }
    },
    { immediate: true },
);
const selectedTab = computed(
    () => props.tabs.find((tab) => tab.id === activeTab.value) || props.tabs[0],
);

const handleMaterialAction = (material) => {
    if (material.price === 'Free' || material.price == 0) {
        window.open(
            material.file_url ||
                material.href ||
                'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            '_blank',
        );
    } else {
        addToCart({
            id: 'mat-' + material.id,
            name:
                locale.value === 'pl' && material.title_pl
                    ? material.title_pl
                    : material.title,
            price: Number(material.price.toString().replace(/[^0-9.]/g, '')),
            type: 'PDF',
            category: material.category || activeTab.value,
        });
    }
};
</script>

<template>
    <section v-if="tabs && tabs.length" id="learning" class="learning-section section-wrap">
        <div v-reveal class="learning-intro">
            <span class="eyebrow">{{ t('hub.eyebrow') }}</span>
            <h2>
                English Mama's<br />
                <span>Learning Hub</span>
            </h2>
            <p>{{ t('hub.desc') }}</p>
            <div class="learning-doodle">
                <Headphones /> <span>Zero Stress<br />Learning!</span>
            </div>
        </div>

        <div v-reveal="120" class="learning-content">
            <div
                class="learning-tabs"
                role="tablist"
                aria-label="Learning material categories"
            >
                <button
                    v-for="tab in tabs"
                    :key="tab.id"
                    type="button"
                    role="tab"
                    :aria-selected="activeTab === tab.id"
                    :class="{ active: activeTab === tab.id }"
                    @click="activeTab = tab.id"
                >
                    {{ tab.label }}
                </button>
            </div>

            <div v-if="selectedTab" class="material-grid">
                <article
                    v-for="(material, mIdx) in selectedTab.materials"
                    :key="`${activeTab}-${material.id}`"
                    class="material-card"
                    :style="{ animationDelay: `${mIdx * 60}ms` }"
                >
                    <Link
                        :href="`/material/${material.slug}`"
                        class="pdf-icon"
                        :aria-label="material.title"
                    >
                        <FileText />
                    </Link>
                    <div class="material-info">
                        <Link
                            :href="`/material/${material.slug}`"
                            class="transition-colors hover:text-pink-600"
                        >
                            <h3 class="font-black text-ink">
                                {{
                                    plain(
                                        locale === 'pl' && material.title_pl
                                            ? material.title_pl
                                            : material.title,
                                    )
                                }}
                            </h3>
                        </Link>
                        <p>
                            {{ material.level }} · {{ material.type || 'PDF'
                            }}<span
                                v-if="material.free_preview_text"
                                class="sample-tag"
                                >{{
                                    locale === 'pl'
                                        ? 'Próbka w środku'
                                        : 'Sample inside'
                                }}</span
                            >
                        </p>
                    </div>
                    <div
                        class="material-bottom flex items-center justify-between gap-2"
                    >
                        <strong>
                            {{
                                material.price === 'Free' ||
                                Number(material.price) <= 0
                                    ? locale === 'pl'
                                        ? 'Darmowe'
                                        : 'Free'
                                    : `£${Number(material.price).toFixed(2)}`
                            }}
                        </strong>
                        <div class="flex gap-1">
                            <Link
                                :href="`/material/${material.slug}`"
                                class="button button-outline button-tiny"
                            >
                                {{ locale === 'pl' ? 'Podgląd' : 'Preview' }}
                            </Link>
                            <button
                                class="button button-primary button-tiny"
                                type="button"
                                @click="handleMaterialAction(material)"
                            >
                                <template
                                    v-if="
                                        material.price === 'Free' ||
                                        material.price == 0
                                    "
                                    >{{
                                        locale === 'pl' ? 'Pobierz' : 'Get'
                                    }}</template
                                >
                                <template v-else>{{
                                    locale === 'pl' ? 'Do koszyka' : 'Add'
                                }}</template>
                            </button>
                        </div>
                    </div>
                </article>
            </div>
        </div>
    </section>
</template>

<style scoped>
.sample-tag {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    margin-left: 4px;
    font-size: 11px;
    font-weight: 800;
    color: var(--success);
}

.material-info a:hover h3 {
    color: var(--pink);
}
</style>
