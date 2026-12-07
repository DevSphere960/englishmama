<script setup lang="ts">
import { Head, router } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { PhStar, PhTrash } from '@phosphor-icons/vue';
import { fmtDate, initials } from '@/lib/admin';

const props = defineProps<{ comments: Array<Record<string, any>> }>();

const filter = ref<'all' | 'pending' | 'approved'>('all');
const rows = computed(() =>
    props.comments.filter(
        (c) =>
            filter.value === 'all' ||
            (filter.value === 'pending' ? !c.is_approved : c.is_approved),
    ),
);
const pending = computed(
    () => props.comments.filter((c) => !c.is_approved).length,
);

const toggle = (c: Record<string, any>) =>
    router.put(
        `/admin/comments/${c.id}`,
        { is_approved: !c.is_approved },
        { preserveScroll: true },
    );
const remove = (c: Record<string, any>) => {
    if (window.confirm(`Delete the review from ${c.name}?`))
        router.delete(`/admin/comments/${c.id}`, { preserveScroll: true });
};
</script>

<template>
    <Head title="Reviews" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Content</span>
            <h1 class="a-title">Reviews & testimonials</h1>
            <p class="a-sub">
                Comments and star ratings from students. Only approved ones
                appear on the website.
            </p>
        </div>
    </div>

    <div class="a-toolbar">
        <div class="a-seg">
            <button
                type="button"
                :class="{ 'is-on': filter === 'all' }"
                @click="filter = 'all'"
            >
                All <span class="n">{{ comments.length }}</span>
            </button>
            <button
                type="button"
                :class="{ 'is-on': filter === 'pending' }"
                @click="filter = 'pending'"
            >
                Waiting <span class="n">{{ pending }}</span>
            </button>
            <button
                type="button"
                :class="{ 'is-on': filter === 'approved' }"
                @click="filter = 'approved'"
            >
                On the website
                <span class="n">{{ comments.length - pending }}</span>
            </button>
        </div>
    </div>

    <section class="a-card">
        <div v-if="!rows.length" class="a-empty">
            <strong>No reviews here</strong>New reviews from the website appear
            here.
        </div>
        <div v-else class="a-list">
            <article
                v-for="(c, i) in rows"
                :key="c.id"
                class="a-list-row"
                style="align-items: flex-start"
            >
                <span class="a-avatar" :class="{ alt: i % 2 }"
                    ><img v-if="c.avatar" :src="c.avatar" alt="" /><template
                        v-else
                        >{{ initials(c.name) }}</template
                    ></span
                >
                <div class="grow">
                    <div
                        style="
                            display: flex;
                            gap: 8px;
                            align-items: center;
                            flex-wrap: wrap;
                        "
                    >
                        <span class="a-strong">{{ c.name }}</span>
                        <span
                            :aria-label="`${c.rating} out of 5 stars`"
                            style="
                                color: var(--a-yellow-ink);
                                display: inline-flex;
                            "
                        >
                            <PhStar
                                v-for="n in 5"
                                :key="n"
                                :weight="n <= c.rating ? 'fill' : 'regular'"
                            />
                        </span>
                        <span class="a-dim"
                            >{{ fmtDate(c.created_at) }} · on
                            {{ c.commentable_type }}</span
                        >
                    </div>
                    <p style="margin: 4px 0 0; white-space: pre-line">
                        {{ c.content }}
                    </p>
                </div>
                <span class="a-pill" :class="c.is_approved ? 'good' : 'warn'">{{
                    c.is_approved ? 'Approved' : 'Waiting'
                }}</span>
                <button
                    type="button"
                    class="a-btn sm"
                    :class="{ primary: !c.is_approved }"
                    @click="toggle(c)"
                >
                    {{ c.is_approved ? 'Hide' : 'Approve' }}
                </button>
                <button
                    type="button"
                    class="a-btn ghost sm icon danger"
                    :aria-label="`Delete review from ${c.name}`"
                    @click="remove(c)"
                >
                    <PhTrash />
                </button>
            </article>
        </div>
    </section>
</template>
