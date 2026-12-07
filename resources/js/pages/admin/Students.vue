<script setup lang="ts">
import { Head, Link, router } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { PhMagnifyingGlass } from '@phosphor-icons/vue';
import {
    fmtDate,
    initials,
    money,
    relativeDay,
    STAGES,
    stageOf,
    studentUrl,
} from '@/lib/admin';

const props = defineProps<{
    students: Array<Record<string, any>>;
    stageCounts: Record<string, number>;
}>();

const q = ref('');
const stage = ref<string | null>(null);
const sort = ref<'recent' | 'spent' | 'lessons' | 'name'>('recent');

const rows = computed(() => {
    const term = q.value.trim().toLowerCase();
    const list = props.students.filter(
        (s) =>
            (!stage.value || s.stage === stage.value) &&
            (!term ||
                [s.name, s.email, s.phone, ...(s.tags || [])].some((v) =>
                    String(v || '')
                        .toLowerCase()
                        .includes(term),
                )),
    );
    const by: Record<string, (a: any, b: any) => number> = {
        recent: (a, b) =>
            String(b.last_activity || '').localeCompare(
                String(a.last_activity || ''),
            ),
        spent: (a, b) => b.total_spent - a.total_spent,
        lessons: (a, b) => b.lessons_completed - a.lessons_completed,
        name: (a, b) => String(a.name).localeCompare(String(b.name)),
    };
    return [...list].sort(by[sort.value]);
});

const open = (s: Record<string, any>) => router.visit(studentUrl(s.email));
</script>

<template>
    <Head title="Students" />

    <div class="a-head">
        <div>
            <span class="a-kicker">Students</span>
            <h1 class="a-title">Students</h1>
            <p class="a-sub">
                Everyone who has booked, bought or signed up, merged by email.
                Open a student for their history, notes and progress.
            </p>
        </div>
        <div class="a-head-actions">
            <Link href="/coach/messages" class="a-btn yellow"
                >Message a group</Link
            >
        </div>
    </div>

    <div class="a-toolbar">
        <div class="a-seg">
            <button
                type="button"
                :class="{ 'is-on': !stage }"
                @click="stage = null"
            >
                All <span class="n">{{ students.length }}</span>
            </button>
            <button
                v-for="(s, key) in STAGES"
                :key="key"
                type="button"
                :class="{ 'is-on': stage === key }"
                @click="stage = String(key)"
            >
                {{ s.label }} <span class="n">{{ stageCounts[key] || 0 }}</span>
            </button>
        </div>
        <label class="a-search">
            <PhMagnifyingGlass />
            <span class="sr-only-a">Search students</span>
            <input
                v-model="q"
                class="a-input"
                placeholder="Search name, email, tag"
            />
        </label>
        <label
            class="a-field"
            style="
                grid-auto-flow: column;
                align-items: center;
                gap: 8px;
                margin-left: auto;
            "
        >
            <span class="a-label">Sort</span>
            <select v-model="sort" class="a-input sm" style="width: auto">
                <option value="recent">Recent activity</option>
                <option value="spent">Total spent</option>
                <option value="lessons">Lessons completed</option>
                <option value="name">Name</option>
            </select>
        </label>
    </div>

    <section class="a-card flush">
        <div class="a-table-wrap">
            <table class="a-table">
                <thead>
                    <tr>
                        <th>Student</th>
                        <th>Stage</th>
                        <th>Level</th>
                        <th class="num">Lessons</th>
                        <th>Next lesson</th>
                        <th class="num">Spent</th>
                        <th>Last active</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-if="!rows.length">
                        <td colspan="7">
                            <div class="a-empty">
                                <strong>No students found</strong>Students
                                appear here once they book a lesson, buy
                                something or create an account.
                            </div>
                        </td>
                    </tr>
                    <tr
                        v-for="(s, i) in rows"
                        :key="s.email"
                        class="is-link"
                        tabindex="0"
                        @click="open(s)"
                        @keydown.enter="open(s)"
                    >
                        <td>
                            <div class="a-who">
                                <span class="a-avatar" :class="{ alt: i % 2 }"
                                    ><img
                                        v-if="s.avatar"
                                        :src="s.avatar"
                                        alt=""
                                    /><template v-else>{{
                                        initials(s.name)
                                    }}</template></span
                                >
                                <div>
                                    <span class="a-strong">{{ s.name }}</span
                                    ><span class="a-dim">{{ s.email }}</span>
                                </div>
                            </div>
                        </td>
                        <td>
                            <span
                                class="a-pill"
                                :class="stageOf(s.stage).tone"
                                >{{ stageOf(s.stage).label }}</span
                            >
                        </td>
                        <td>{{ s.level || '—' }}</td>
                        <td class="num">
                            {{ s.lessons_completed
                            }}<span class="a-dim">
                                / {{ s.lessons_total }}</span
                            >
                        </td>
                        <td>
                            <template v-if="s.next_lesson"
                                >{{
                                    fmtDate(s.next_lesson.date, {
                                        day: 'numeric',
                                        month: 'short',
                                    })
                                }}
                                <div class="a-dim">
                                    {{ s.next_lesson.time_slot }}
                                </div></template
                            >
                            <span v-else class="a-dim">—</span>
                        </td>
                        <td class="num a-strong">{{ money(s.total_spent) }}</td>
                        <td class="a-dim">
                            {{ relativeDay(s.last_activity) }}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </section>
</template>
