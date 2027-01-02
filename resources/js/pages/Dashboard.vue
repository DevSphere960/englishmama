<script setup>
import { ref, computed } from 'vue';
import { Head, router, Link, usePage } from '@inertiajs/vue3';
import {
    PhCalendarCheck,
    PhHourglassMedium,
    PhReceipt,
    PhCurrencyGbp,
    PhFilmSlate,
    PhChatCircleText,
} from '@phosphor-icons/vue';
import '../../css/dashboard.css';
import { useTranslations } from '../composables/useTranslations';

const props = defineProps({
    stats: Object,
    stories: Array,
    packages: Array,
    materials: Array,
    bookings: Array,
    comments: Array,
    seoMetas: Array,
    settings: Object,
    orders: Array,
});

const { locale } = useTranslations();

const page = usePage();
const coachName = computed(
    () => (page.props.auth?.user?.name || 'Coach').split(' ')[0],
);
const greeting = computed(() => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
});

const kpis = computed(() => [
    {
        label: 'Revenue',
        value: `£${Number(props.stats?.revenueGbp || 0).toLocaleString('en-GB', { maximumFractionDigits: 0 })}`,
        foot: `${props.stats?.totalOrders || 0} paid orders`,
        icon: PhCurrencyGbp,
        dark: true,
    },
    {
        label: 'Bookings',
        value: props.stats?.totalBookings || 0,
        foot: 'All consultations',
        icon: PhCalendarCheck,
    },
    {
        label: 'Pending',
        value: props.stats?.pendingBookings || 0,
        foot: 'Awaiting confirmation',
        icon: PhHourglassMedium,
    },
    {
        label: 'Paid orders',
        value: props.stats?.totalOrders || 0,
        foot: 'Packages & worksheets',
        icon: PhReceipt,
    },
    {
        label: 'Stories & reels',
        value: props.stats?.totalStories || 0,
        foot: 'Published content',
        icon: PhFilmSlate,
    },
    {
        label: 'Reviews',
        value: props.stats?.totalComments || 0,
        foot: 'Comments & ratings',
        icon: PhChatCircleText,
    },
]);

const tabs = computed(() => [
    { id: 'bookings', label: 'Bookings', count: props.bookings?.length || 0 },
    { id: 'orders', label: 'Orders', count: props.orders?.length || 0 },
    {
        id: 'stories',
        label: 'Stories & videos',
        count: props.stories?.length || 0,
    },
    {
        id: 'materials',
        label: 'Worksheets',
        count: props.materials?.length || 0,
    },
    { id: 'packages', label: 'Packages', count: props.packages?.length || 0 },
    { id: 'comments', label: 'Reviews', count: props.comments?.length || 0 },
    { id: 'seo', label: 'SEO' },
    { id: 'analytics', label: 'Keys & tracking' },
]);
const activeTab = ref('bookings'); // stories, materials, packages, bookings, orders, comments, seo, analytics

// 1. Story Form (Instagram Stories & Cloudflare Video Lectures)
const storyForm = ref({
    id: null,
    title: '',
    title_pl: '',
    category: 'conversational',
    type: 'video',
    storage_provider: 'cloudflare',
    media_url: '',
    trial_video_url: '',
    thumbnail_url: '',
    duration: '0:30',
    is_trending: true,
    caption: '',
});

const isEditingStory = ref(false);
const resetStoryForm = () => {
    storyForm.value = {
        id: null,
        title: '',
        title_pl: '',
        category: 'conversational',
        type: 'video',
        storage_provider: 'cloudflare',
        media_url: '',
        trial_video_url: '',
        thumbnail_url: '',
        duration: '0:30',
        is_trending: true,
        caption: '',
    };
    isEditingStory.value = false;
};

const editStory = (story) => {
    storyForm.value = { ...story };
    isEditingStory.value = true;
};

const saveStory = () => {
    router.post('/admin/stories', storyForm.value, {
        onSuccess: () => {
            resetStoryForm();
            alert('Instagram Story / Video Lecture saved successfully!');
        },
    });
};

const deleteStory = (storyId) => {
    if (confirm('Are you sure you want to delete this story?')) {
        router.delete(`/admin/stories/${storyId}`);
    }
};

// 2. Learning Material / Worksheet Form (Freemium & Cloudflare)
const materialForm = ref({
    id: null,
    title: '',
    title_pl: '',
    category: 'vocabulary',
    level: 'B1–B2',
    type: 'PDF',
    price: 4.99,
    storage_provider: 'cloudflare',
    file_url: '',
    trial_video_url: '',
    preview_image: '',
    description: '',
    description_pl: '',
    free_preview_text: '',
    locked_content_summary: '',
});

const isEditingMaterial = ref(false);
const resetMaterialForm = () => {
    materialForm.value = {
        id: null,
        title: '',
        title_pl: '',
        category: 'vocabulary',
        level: 'B1–B2',
        type: 'PDF',
        price: 4.99,
        storage_provider: 'cloudflare',
        file_url: '',
        trial_video_url: '',
        preview_image: '',
        description: '',
        description_pl: '',
        free_preview_text: '',
        locked_content_summary: '',
    };
    isEditingMaterial.value = false;
};

const editMaterial = (mat) => {
    materialForm.value = { ...mat };
    isEditingMaterial.value = true;
};

const saveMaterial = () => {
    router.post('/admin/materials', materialForm.value, {
        onSuccess: () => {
            resetMaterialForm();
            alert('Worksheet / Freemium Material saved successfully!');
        },
    });
};

const deleteMaterial = (matId) => {
    if (confirm('Delete this worksheet material?')) {
        router.delete(`/admin/materials/${matId}`);
    }
};

// 3. Package editing
const editingPackage = ref(null);
const startEditPackage = (pkg) => {
    editingPackage.value = { ...pkg };
};

const savePackage = () => {
    router.put(
        `/admin/packages/${editingPackage.value.id}`,
        editingPackage.value,
        {
            onSuccess: () => {
                editingPackage.value = null;
                alert('Package updated successfully!');
            },
        },
    );
};

// 4. Booking Status Update
const updateBookingStatus = (booking, newStatus) => {
    router.put(
        `/admin/bookings/${booking.id}`,
        { status: newStatus },
        {
            preserveScroll: true,
        },
    );
};

// 5. Comment Moderation
const toggleCommentApproval = (comment) => {
    router.put(
        `/admin/comments/${comment.id}`,
        { is_approved: !comment.is_approved },
        {
            preserveScroll: true,
        },
    );
};

const deleteComment = (commentId) => {
    if (confirm('Delete this comment permanently?')) {
        router.delete(`/admin/comments/${commentId}`, { preserveScroll: true });
    }
};

// 6. Customer Billing & Invoices Modal
const selectedOrderForInvoice = ref(null);
const openInvoiceModal = (order) => {
    selectedOrderForInvoice.value = order;
};
const closeInvoiceModal = () => {
    selectedOrderForInvoice.value = null;
};
const printInvoice = () => {
    if (typeof window !== 'undefined') {
        window.print();
    }
};

// 7. SEO Manager
const selectedSeoKey = ref('home');
const currentSeo = ref({
    page_key: 'home',
    meta_title: '',
    meta_title_pl: '',
    meta_description: '',
    meta_description_pl: '',
    keywords: '',
    og_image: '',
});

const onSelectSeoPage = () => {
    const found = props.seoMetas?.find(
        (s) => s.page_key === selectedSeoKey.value,
    );
    if (found) {
        currentSeo.value = { ...found };
    } else {
        currentSeo.value = {
            page_key: selectedSeoKey.value,
            meta_title: '',
            meta_title_pl: '',
            meta_description: '',
            meta_description_pl: '',
            keywords: '',
            og_image: '',
        };
    }
};

onSelectSeoPage();

const saveSeo = () => {
    router.post('/admin/seo', currentSeo.value, {
        onSuccess: () => {
            alert('SEO Meta tags successfully updated!');
        },
    });
};

// 8. Site Settings & Analytics
const settingsForm = ref({ ...props.settings });
const saveSettings = () => {
    router.post(
        '/admin/settings',
        { settings: settingsForm.value },
        {
            onSuccess: () => {
                alert('Marketing & analytics settings saved!');
            },
        },
    );
};
</script>

<template>
    <Head title="Owner Dashboard | English Mama" />

    <div class="em-dash">
        <div class="dashboard-wrap">
            <!-- Header -->
            <header class="dash-head">
                <div>
                    <span class="dash-kicker">Coach & admin</span>
                    <h1 class="dash-title">{{ greeting }}, {{ coachName }}</h1>
                    <p class="dash-sub">
                        Here is what is happening with English Mama today.
                    </p>
                </div>
                <div class="dash-actions">
                    <a
                        href="/"
                        target="_blank"
                        rel="noopener"
                        class="d-btn d-btn-ghost"
                        >View website</a
                    >
                    <button
                        type="button"
                        class="d-btn d-btn-primary"
                        @click="activeTab = 'bookings'"
                    >
                        Review bookings
                    </button>
                </div>
            </header>

            <!-- KPI tiles -->
            <div class="d-stats">
                <div
                    v-for="(k, i) in kpis"
                    :key="k.label"
                    class="d-stat"
                    :class="{ 'is-dark': k.dark }"
                    :style="{ animationDelay: `${i * 50}ms` }"
                >
                    <div class="d-stat-top">
                        <span class="d-stat-label">{{ k.label }}</span>
                        <span class="d-stat-icon"
                            ><component :is="k.icon"
                        /></span>
                    </div>
                    <div class="d-stat-value">{{ k.value }}</div>
                    <div class="d-stat-foot">{{ k.foot }}</div>
                </div>
            </div>

            <!-- Tabs -->
            <nav class="d-tabs" aria-label="Dashboard sections">
                <button
                    v-for="tab in tabs"
                    :key="tab.id"
                    type="button"
                    class="d-tab"
                    :class="{ active: activeTab === tab.id }"
                    :aria-current="activeTab === tab.id ? 'page' : undefined"
                    @click="activeTab = tab.id"
                >
                    {{ tab.label }}
                    <span v-if="tab.count !== undefined" class="d-tab-count">{{
                        tab.count
                    }}</span>
                </button>
            </nav>

            <!-- TAB 1: Stories & Cloudflare Video Lectures -->
            <div
                v-if="activeTab === 'stories'"
                class="grid grid-cols-1 gap-6 lg:grid-cols-3"
            >
                <!-- Story Form -->
                <div class="dash-card">
                    <div class="mb-2 flex items-center gap-2">
                        <span class="text-xl"></span>
                        <h3 class="text-base font-black">
                            {{
                                isEditingStory
                                    ? 'Edit Story / Video Lecture'
                                    : 'Upload Video Lecture / Story'
                            }}
                        </h3>
                    </div>

                    <div
                        class="mb-4 rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs text-gray-700"
                    >
                        <strong>Cloudflare Free Storage Tip:</strong>
                        <p class="mt-1">
                            Upload your video lectures to Cloudflare R2 or
                            Cloudflare Stream free tier. Paste the public
                            delivery URL below. Add a 30s teaser clip in
                            <em>Short Trial Video URL</em> for instant student
                            previews!
                        </p>
                    </div>

                    <form class="grid gap-3" @submit.prevent="saveStory">
                        <div>
                            <label class="mb-1 block text-xs font-bold"
                                >Title (English) *</label
                            >
                            <input
                                v-model="storyForm.title"
                                type="text"
                                class="dash-input"
                                placeholder="e.g. 5 British Phrases"
                                required
                            />
                        </div>
                        <div>
                            <label class="mb-1 block text-xs font-bold"
                                >Title (Polish) *</label
                            >
                            <input
                                v-model="storyForm.title_pl"
                                type="text"
                                class="dash-input"
                                placeholder="np. 5 brytyjskich zwrotów"
                            />
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <div>
                                <label class="mb-1 block text-xs font-bold"
                                    >Content Type *</label
                                >
                                <select
                                    v-model="storyForm.type"
                                    class="dash-input"
                                >
                                    <option value="video">Video / Reel</option>
                                    <option value="pdf">PDF Worksheet</option>
                                </select>
                            </div>
                            <div>
                                <label class="mb-1 block text-xs font-bold"
                                    >Storage Provider *</label
                                >
                                <select
                                    v-model="storyForm.storage_provider"
                                    class="dash-input"
                                >
                                    <option value="cloudflare">
                                        Cloudflare R2 / Stream
                                    </option>
                                    <option value="custom">External URL</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-bold"
                                >Category *</label
                            >
                            <select
                                v-model="storyForm.category"
                                class="dash-input"
                            >
                                <option value="conversational">
                                    Conversational
                                </option>
                                <option value="business">
                                    Business English
                                </option>
                                <option value="grammar">Grammar & Slang</option>
                                <option value="listening">Listening Hub</option>
                                <option value="roleplays">Role-plays</option>
                                <option value="all">All Categories</option>
                            </select>
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-bold"
                                >Cloudflare Video / Media URL *</label
                            >
                            <input
                                v-model="storyForm.media_url"
                                type="text"
                                class="dash-input"
                                placeholder="https://pub-....r2.dev/video.mp4"
                                required
                            />
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-bold"
                                >Short Trial Video URL (30s teaser)</label
                            >
                            <input
                                v-model="storyForm.trial_video_url"
                                type="text"
                                class="dash-input"
                                placeholder="https://pub-....r2.dev/trial_teaser.mp4"
                            />
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-bold"
                                >Round Avatar Thumbnail URL</label
                            >
                            <input
                                v-model="storyForm.thumbnail_url"
                                type="text"
                                class="dash-input"
                                placeholder="https://images... photo"
                            />
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-bold"
                                >Caption / Notes for Polish Students</label
                            >
                            <textarea
                                v-model="storyForm.caption"
                                rows="2"
                                class="dash-input"
                                placeholder="Explain the key learning point..."
                            ></textarea>
                        </div>

                        <div class="mt-1 flex items-center gap-2">
                            <input
                                id="trendingCheck"
                                v-model="storyForm.is_trending"
                                type="checkbox"
                                class="accent-pink-600"
                            />
                            <label
                                for="trendingCheck"
                                class="text-xs font-bold text-gray-800"
                                >Mark as Trending (Rainbow Pulsing Ring)</label
                            >
                        </div>

                        <div class="mt-3 flex gap-2">
                            <button
                                class="button button-primary button-small flex-1"
                                type="submit"
                            >
                                {{
                                    isEditingStory
                                        ? 'Update Story'
                                        : 'Publish Story '
                                }}
                            </button>
                            <button
                                v-if="isEditingStory"
                                class="button button-outline button-small"
                                type="button"
                                @click="resetStoryForm"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>

                <!-- Story List -->
                <div class="dash-card lg:col-span-2">
                    <h3 class="mb-1 text-base font-black">
                        Active Stories & Reels
                    </h3>
                    <p class="mb-4 text-xs text-gray-500">
                        These appear in the round Instagram Stories bar on Home,
                        Category, and Detail pages.
                    </p>

                    <div class="grid gap-3">
                        <div
                            v-for="story in stories"
                            :key="story.id"
                            class="dash-story-row"
                        >
                            <div
                                class="story-preview-bubble"
                                :class="{ 'is-trending': story.is_trending }"
                            >
                                <img
                                    :src="
                                        story.thumbnail_url ||
                                        '/images/coach-avatar.jpg'
                                    "
                                    :alt="story.title"
                                />
                            </div>
                            <div class="flex-1">
                                <div class="flex items-center gap-2">
                                    <span
                                        class="type-pill"
                                        :class="story.type"
                                        >{{ story.type.toUpperCase() }}</span
                                    >
                                    <span
                                        v-if="story.is_trending"
                                        class="trending-badge"
                                        >TRENDING</span
                                    >
                                    <span
                                        class="text-xs font-bold text-brand"
                                        >{{ story.category }}</span
                                    >
                                    <span
                                        class="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold text-gray-700"
                                        >Cloudflare</span
                                    >
                                </div>
                                <h4 class="mt-1 text-sm font-black text-ink">
                                    {{ story.title }}
                                </h4>
                                <p class="text-xs text-gray-500">
                                    {{ story.title_pl }}
                                </p>
                                <p
                                    v-if="story.trial_video_url"
                                    class="mt-1 text-[11px] text-green-700"
                                >
                                    ▶ Short trial teaser attached
                                </p>
                            </div>
                            <div class="flex gap-2">
                                <button
                                    class="dash-action-btn"
                                    type="button"
                                    @click="editStory(story)"
                                >
                                    Edit
                                </button>
                                <button
                                    class="dash-action-btn delete-btn"
                                    type="button"
                                    @click="deleteStory(story.id)"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- TAB 2: Worksheets & Freemium Content -->
            <div
                v-if="activeTab === 'materials'"
                class="grid grid-cols-1 gap-6 lg:grid-cols-3"
            >
                <!-- Material Form -->
                <div class="dash-card">
                    <h3 class="mb-1 text-base font-black">
                        {{
                            isEditingMaterial
                                ? 'Edit Worksheet / Guide'
                                : 'Add Worksheet / Freemium PDF'
                        }}
                    </h3>
                    <p class="mb-4 text-xs text-gray-500">
                        Upload PDF to Cloudflare R2, provide free excerpt text
                        for open display, and set locked content for paying
                        students.
                    </p>

                    <form class="grid gap-3" @submit.prevent="saveMaterial">
                        <div>
                            <label class="mb-1 block text-xs font-bold"
                                >Title (English) *</label
                            >
                            <input
                                v-model="materialForm.title"
                                type="text"
                                class="dash-input"
                                placeholder="e.g. British Slang & Idioms"
                                required
                            />
                        </div>
                        <div>
                            <label class="mb-1 block text-xs font-bold"
                                >Title (Polish) *</label
                            >
                            <input
                                v-model="materialForm.title_pl"
                                type="text"
                                class="dash-input"
                                placeholder="np. Slang Brytyjski i Idiomy"
                            />
                        </div>
                        <div class="grid grid-cols-3 gap-2">
                            <div>
                                <label class="mb-1 block text-xs font-bold"
                                    >Category *</label
                                >
                                <select
                                    v-model="materialForm.category"
                                    class="dash-input"
                                >
                                    <option value="vocabulary">
                                        Vocabulary
                                    </option>
                                    <option value="listening">Listening</option>
                                    <option value="grammar">Grammar</option>
                                    <option value="roleplays">Roleplays</option>
                                    <option value="business">Business</option>
                                </select>
                            </div>
                            <div>
                                <label class="mb-1 block text-xs font-bold"
                                    >Level *</label
                                >
                                <select
                                    v-model="materialForm.level"
                                    class="dash-input"
                                >
                                    <option value="A1–A2">A1–A2</option>
                                    <option value="A2–B1">A2–B1</option>
                                    <option value="B1–B2">B1–B2</option>
                                    <option value="B2–C1">B2–C1</option>
                                    <option value="All levels">
                                        All levels
                                    </option>
                                </select>
                            </div>
                            <div>
                                <label class="mb-1 block text-xs font-bold"
                                    >Price (£) *</label
                                >
                                <input
                                    v-model="materialForm.price"
                                    type="number"
                                    step="0.01"
                                    class="dash-input"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-bold"
                                >Cloudflare PDF File URL (Full Download)</label
                            >
                            <input
                                v-model="materialForm.file_url"
                                type="text"
                                class="dash-input"
                                placeholder="https://pub-....r2.dev/worksheet.pdf"
                            />
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-bold"
                                >Cloudflare Video Teaser URL (Optional)</label
                            >
                            <input
                                v-model="materialForm.trial_video_url"
                                type="text"
                                class="dash-input"
                                placeholder="https://pub-....r2.dev/teaser.mp4"
                            />
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-bold"
                                >Description (English) *</label
                            >
                            <textarea
                                v-model="materialForm.description"
                                rows="2"
                                class="dash-input"
                                required
                            ></textarea>
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-bold"
                                >Free Preview Text (Displayed openly on page)
                                *</label
                            >
                            <textarea
                                v-model="materialForm.free_preview_text"
                                rows="3"
                                class="dash-input"
                                placeholder="Exercise 1 sample: First 5 sentences and vocabulary list..."
                            ></textarea>
                        </div>

                        <div>
                            <label class="mb-1 block text-xs font-bold"
                                >Locked Content Summary (Overlaid on blurred
                                area)</label
                            >
                            <textarea
                                v-model="materialForm.locked_content_summary"
                                rows="2"
                                class="dash-input"
                                placeholder="Pages 2-15 contain full 50 exercises, audio files and answers..."
                            ></textarea>
                        </div>

                        <div class="mt-3 flex gap-2">
                            <button
                                class="button button-primary button-small flex-1"
                                type="submit"
                            >
                                {{
                                    isEditingMaterial
                                        ? 'Update Material'
                                        : 'Save Material '
                                }}
                            </button>
                            <button
                                v-if="isEditingMaterial"
                                class="button button-outline button-small"
                                type="button"
                                @click="resetMaterialForm"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>

                <!-- Materials List -->
                <div class="dash-card lg:col-span-2">
                    <h3 class="mb-1 text-base font-black">
                        Active Worksheets & Freemium Materials
                    </h3>
                    <p class="mb-4 text-xs text-gray-500">
                        Students can preview free excerpts and purchase the full
                        locked document via PayPal / Stripe.
                    </p>

                    <div class="grid gap-3">
                        <div
                            v-for="mat in materials"
                            :key="mat.id"
                            class="dash-story-row"
                        >
                            <div class="cat-mat-icon"></div>
                            <div class="flex-1">
                                <div class="flex items-center gap-2">
                                    <span class="type-pill pdf">{{
                                        mat.level
                                    }}</span>
                                    <span class="text-xs font-bold text-ink"
                                        >£{{
                                            Number(mat.price).toFixed(2)
                                        }}</span
                                    >
                                    <span
                                        v-if="Number(mat.price) === 0"
                                        class="rounded bg-green-100 px-1.5 py-0.5 text-[10px] font-bold text-green-700"
                                        >FREE</span
                                    >
                                    <span
                                        v-else
                                        class="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold text-gray-700"
                                        >Freemium</span
                                    >
                                    <span class="text-[10px] text-gray-400"
                                        >{{
                                            mat.downloads_count || 0
                                        }}
                                        downloads</span
                                    >
                                </div>
                                <h4 class="mt-1 text-sm font-black text-ink">
                                    {{ mat.title }}
                                </h4>
                                <p class="line-clamp-1 text-xs text-gray-500">
                                    {{ mat.description }}
                                </p>
                                <div
                                    v-if="mat.free_preview_text"
                                    class="mt-1 truncate text-[11px] text-green-700"
                                >
                                    Free preview excerpt configured
                                </div>
                            </div>
                            <div class="flex gap-2">
                                <Link
                                    :href="`/material/${mat.slug}`"
                                    class="dash-action-btn"
                                    target="_blank"
                                    >View</Link
                                >
                                <button
                                    class="dash-action-btn"
                                    type="button"
                                    @click="editMaterial(mat)"
                                >
                                    Edit
                                </button>
                                <button
                                    class="dash-action-btn delete-btn"
                                    type="button"
                                    @click="deleteMaterial(mat.id)"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- TAB 3: Packages & Pricing -->
            <div v-if="activeTab === 'packages'" class="dash-card">
                <h3 class="mb-1 text-base font-black">
                    Manage Package Pricing & Details
                </h3>
                <p class="mb-4 text-xs text-gray-500">
                    Update rates for 1-to-1 lessons, group courses, and trial
                    packages.
                </p>

                <div
                    class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4"
                >
                    <div
                        v-for="pkg in packages"
                        :key="pkg.id"
                        class="flex flex-col justify-between rounded-2xl border border-gray-200 bg-gray-50/50 p-4"
                    >
                        <div>
                            <div class="mb-2 flex items-start justify-between">
                                <span class="text-2xl">{{
                                    pkg.icon || ''
                                }}</span>
                                <span v-if="pkg.featured" class="trending-badge"
                                    >FEATURED</span
                                >
                            </div>
                            <h4 class="text-base font-black text-ink">
                                {{ pkg.name }}
                            </h4>
                            <p class="mt-1 text-xs text-gray-500">
                                {{ pkg.description }}
                            </p>
                            <div class="mt-4 border-t border-gray-200 pt-3">
                                <span class="text-2xl font-black text-ink"
                                    >£{{ Number(pkg.price).toFixed(0) }}</span
                                >
                                <span class="ml-1 text-xs text-gray-500">{{
                                    pkg.unit
                                }}</span>
                            </div>
                        </div>
                        <button
                            class="button button-outline button-small mt-4 w-full"
                            type="button"
                            @click="startEditPackage(pkg)"
                        >
                            Edit Pricing
                        </button>
                    </div>
                </div>

                <!-- Package Edit Modal -->
                <div
                    v-if="editingPackage"
                    class="trial-modal-backdrop"
                    @click.self="editingPackage = null"
                >
                    <div class="trial-modal-content max-w-lg p-6">
                        <h3 class="mb-3 text-lg font-black">
                            Edit Package: {{ editingPackage.name }}
                        </h3>
                        <form class="grid gap-3" @submit.prevent="savePackage">
                            <div>
                                <label class="mb-1 block text-xs font-bold"
                                    >Price (£ GBP)</label
                                >
                                <input
                                    v-model="editingPackage.price"
                                    type="number"
                                    step="0.5"
                                    class="dash-input"
                                    required
                                />
                            </div>
                            <div>
                                <label class="mb-1 block text-xs font-bold"
                                    >Billing Unit</label
                                >
                                <input
                                    v-model="editingPackage.unit"
                                    type="text"
                                    class="dash-input"
                                    required
                                />
                            </div>
                            <div>
                                <label class="mb-1 block text-xs font-bold"
                                    >Description (English)</label
                                >
                                <textarea
                                    v-model="editingPackage.description"
                                    rows="2"
                                    class="dash-input"
                                    required
                                ></textarea>
                            </div>
                            <div>
                                <label class="mb-1 block text-xs font-bold"
                                    >Description (Polish)</label
                                >
                                <textarea
                                    v-model="editingPackage.description_pl"
                                    rows="2"
                                    class="dash-input"
                                ></textarea>
                            </div>
                            <div class="mt-2 flex gap-2">
                                <button
                                    class="button button-primary button-small flex-1"
                                    type="submit"
                                >
                                    Save Changes
                                </button>
                                <button
                                    class="button button-outline button-small"
                                    type="button"
                                    @click="editingPackage = null"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            <!-- TAB 4: Consultations & Bookings -->
            <div v-if="activeTab === 'bookings'" class="dash-card">
                <h3 class="mb-1 text-base font-black">
                    Student Consultation Bookings
                </h3>
                <p class="mb-4 text-xs text-gray-500">
                    Review incoming free consultation trials, schedule Google
                    Meet / Zoom links, and update statuses.
                </p>

                <div class="overflow-x-auto">
                    <table class="w-full text-left text-xs">
                        <thead>
                            <tr
                                class="border-b border-gray-200 font-bold text-gray-500"
                            >
                                <th class="py-2">Student Name</th>
                                <th class="py-2">Email & Phone</th>
                                <th class="py-2">Date & Time Slot</th>
                                <th class="py-2">Type & Level</th>
                                <th class="py-2">Status</th>
                                <th class="py-2">Meeting Link</th>
                                <th class="py-2">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="!bookings || !bookings.length">
                                <td colspan="8" class="d-empty">
                                    No consultation bookings yet. New bookings
                                    from the website appear here.
                                </td>
                            </tr>
                            <tr
                                v-for="booking in bookings"
                                :key="booking.id"
                                class="border-b border-gray-100 hover:bg-gray-50"
                            >
                                <td class="py-3 font-bold text-ink">
                                    {{ booking.student_name }}
                                </td>
                                <td class="py-3">
                                    <div>{{ booking.student_email }}</div>
                                    <div class="text-[11px] text-gray-500">
                                        {{
                                            booking.student_phone || 'No phone'
                                        }}
                                    </div>
                                </td>
                                <td class="py-3">
                                    <div class="font-bold">
                                        {{ booking.booking_date }}
                                    </div>
                                    <div class="text-gray-500">
                                        {{ booking.time_slot }} ({{
                                            booking.timezone
                                        }})
                                    </div>
                                </td>
                                <td class="py-3 font-bold text-brand">
                                    {{ booking.lesson_type }}
                                </td>
                                <td class="py-3">
                                    <span
                                        class="status-pill"
                                        :class="booking.status"
                                        >{{
                                            booking.status.toUpperCase()
                                        }}</span
                                    >
                                </td>
                                <td class="py-3">
                                    <a
                                        v-if="booking.meeting_link"
                                        :href="booking.meeting_link"
                                        target="_blank"
                                        class="text-blue-600 underline"
                                    >
                                        Open Zoom / Meet
                                    </a>
                                    <span v-else class="text-gray-400"
                                        >Not assigned</span
                                    >
                                </td>
                                <td class="py-3">
                                    <select
                                        :value="booking.status"
                                        class="dash-input py-1 text-xs"
                                        @change="
                                            updateBookingStatus(
                                                booking,
                                                $event.target.value,
                                            )
                                        "
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="confirmed">
                                            Confirm
                                        </option>
                                        <option value="completed">
                                            Completed
                                        </option>
                                        <option value="cancelled">
                                            Cancel
                                        </option>
                                    </select>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- TAB 5: Customer Orders & Billing Receipts (User Requirement: History of what paid & bills) -->
            <div v-if="activeTab === 'orders'" class="dash-card">
                <div
                    class="mb-4 flex flex-wrap items-center justify-between gap-2"
                >
                    <div>
                        <h3 class="text-base font-black">
                            Customer Orders & Billing Receipts
                        </h3>
                        <p class="text-xs text-gray-500">
                            Complete customer transaction history with PayPal
                            Sandbox & Stripe. View and print official bills /
                            receipts.
                        </p>
                    </div>
                    <span
                        class="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800"
                    >
                        Total Revenue: £{{
                            Number(stats?.revenueGbp || 0).toFixed(2)
                        }}
                        GBP
                    </span>
                </div>

                <div class="overflow-x-auto">
                    <table class="w-full text-left text-xs">
                        <thead>
                            <tr
                                class="border-b border-gray-200 font-bold text-gray-500"
                            >
                                <th class="py-2">Order #</th>
                                <th class="py-2">Date</th>
                                <th class="py-2">Customer</th>
                                <th class="py-2">Items Purchased</th>
                                <th class="py-2">Payment Method</th>
                                <th class="py-2">Total Paid</th>
                                <th class="py-2">Status</th>
                                <th class="py-2">Receipt / Invoice</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="!orders || !orders.length">
                                <td colspan="8" class="d-empty">
                                    No orders yet. Paid packages and worksheets
                                    appear here.
                                </td>
                            </tr>
                            <tr
                                v-for="order in orders"
                                :key="order.id"
                                class="border-b border-gray-100 hover:bg-gray-50"
                            >
                                <td class="py-3 font-mono font-bold text-ink">
                                    {{ order.order_number }}
                                </td>
                                <td class="py-3 text-gray-600">
                                    {{
                                        new Date(
                                            order.created_at,
                                        ).toLocaleDateString()
                                    }}
                                </td>
                                <td class="py-3">
                                    <div class="font-bold text-ink">
                                        {{ order.customer_name }}
                                    </div>
                                    <div class="text-[11px] text-gray-500">
                                        {{ order.customer_email }}
                                    </div>
                                </td>
                                <td class="py-3">
                                    <div
                                        v-for="(it, idx) in order.items"
                                        :key="idx"
                                        class="text-xs font-bold text-brand"
                                    >
                                        • {{ it.name }} (£{{
                                            Number(it.price).toFixed(2)
                                        }})
                                    </div>
                                </td>
                                <td class="py-3">
                                    <span
                                        class="rounded px-2 py-0.5 text-[10px] font-bold"
                                        :class="
                                            order.payment_method === 'paypal'
                                                ? 'bg-gray-100 text-gray-800'
                                                : 'bg-gray-100 text-gray-700'
                                        "
                                    >
                                        {{
                                            order.payment_method === 'paypal'
                                                ? 'PayPal Sandbox'
                                                : 'Stripe Card'
                                        }}
                                    </span>
                                    <div
                                        class="max-w-[120px] truncate font-mono text-[10px] text-gray-400"
                                    >
                                        {{ order.transaction_id }}
                                    </div>
                                </td>
                                <td class="py-3 text-sm font-black text-ink">
                                    £{{ Number(order.total).toFixed(2) }}
                                </td>
                                <td class="py-3">
                                    <span class="status-pill confirmed"
                                        >PAID
                                    </span>
                                </td>
                                <td class="py-3">
                                    <button
                                        type="button"
                                        class="button button-outline button-tiny text-xs"
                                        @click="openInvoiceModal(order)"
                                    >
                                        View Bill / Receipt
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- TAB 6: Comment Moderation -->
            <div v-if="activeTab === 'comments'" class="dash-card">
                <h3 class="mb-1 text-base font-black">
                    Student Comments & Reviews Moderator
                </h3>
                <p class="mb-4 text-xs text-gray-500">
                    Approve or hide student feedback submitted on detail and
                    home pages.
                </p>

                <div class="grid gap-3">
                    <div
                        v-for="comm in comments"
                        :key="comm.id"
                        class="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50/50 p-3"
                    >
                        <div>
                            <div class="flex items-center gap-2">
                                <strong class="text-xs text-ink">{{
                                    comm.author_name
                                }}</strong>
                                <span class="text-xs text-yellow-500">{{
                                    ''.repeat(comm.rating)
                                }}</span>
                                <span class="text-[10px] text-gray-400"
                                    >on {{ comm.commentable_type }}</span
                                >
                                <span
                                    class="status-pill"
                                    :class="
                                        comm.is_approved
                                            ? 'confirmed'
                                            : 'pending'
                                    "
                                >
                                    {{
                                        comm.is_approved
                                            ? 'Approved'
                                            : 'Pending'
                                    }}
                                </span>
                            </div>
                            <p class="mt-1 text-xs text-gray-700">
                                {{ comm.body }}
                            </p>
                        </div>
                        <div class="flex gap-2">
                            <button
                                class="dash-action-btn"
                                type="button"
                                @click="toggleCommentApproval(comm)"
                            >
                                {{ comm.is_approved ? 'Hide' : 'Approve ' }}
                            </button>
                            <button
                                class="dash-action-btn delete-btn"
                                type="button"
                                @click="deleteComment(comm.id)"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- TAB 7: SEO Meta Manager (User Requirement: easily update meta tags on all pages) -->
            <div v-if="activeTab === 'seo'" class="dash-card">
                <h3 class="mb-1 text-base font-black">
                    Page SEO Meta Tags Manager
                </h3>
                <p class="mb-4 text-xs text-gray-500">
                    Easily configure bilingual Google meta titles, descriptions,
                    and OpenGraph tags for every page.
                </p>

                <div class="mb-4">
                    <label class="mb-1 block text-xs font-bold"
                        >Select Page to Edit SEO Tags:</label
                    >
                    <select
                        v-model="selectedSeoKey"
                        class="dash-input max-w-sm"
                        @change="onSelectSeoPage"
                    >
                        <option value="home">Home Page (Strona Główna)</option>
                        <option value="about">About Us (O Nas)</option>
                        <option value="services">
                            Services & Packages (Usługi i Pakiety)
                        </option>
                        <option value="booking">
                            Booking / Trial Consultation (Rezerwacja)
                        </option>
                        <option value="contact">
                            Contact & WhatsApp (Kontakt)
                        </option>
                        <option value="category-conversational">
                            Category: Conversational English
                        </option>
                        <option value="category-business">
                            Category: Business & IT English
                        </option>
                        <option value="category-grammar">
                            Category: Grammar & False Friends
                        </option>
                        <option value="category-listening">
                            Category: Listening & Accent
                        </option>
                        <option value="category-roleplays">
                            Category: Travel Roleplays
                        </option>
                    </select>
                </div>

                <form class="grid max-w-2xl gap-3" @submit.prevent="saveSeo">
                    <div>
                        <label class="mb-1 block text-xs font-bold"
                            >Meta Title (English) *</label
                        >
                        <input
                            v-model="currentSeo.meta_title"
                            type="text"
                            class="dash-input"
                            required
                        />
                    </div>
                    <div>
                        <label class="mb-1 block text-xs font-bold"
                            >Meta Title (Polish) *</label
                        >
                        <input
                            v-model="currentSeo.meta_title_pl"
                            type="text"
                            class="dash-input"
                            required
                        />
                    </div>
                    <div>
                        <label class="mb-1 block text-xs font-bold"
                            >Meta Description (English) *</label
                        >
                        <textarea
                            v-model="currentSeo.meta_description"
                            rows="2"
                            class="dash-input"
                            required
                        ></textarea>
                    </div>
                    <div>
                        <label class="mb-1 block text-xs font-bold"
                            >Meta Description (Polish) *</label
                        >
                        <textarea
                            v-model="currentSeo.meta_description_pl"
                            rows="2"
                            class="dash-input"
                            required
                        ></textarea>
                    </div>
                    <div>
                        <label class="mb-1 block text-xs font-bold"
                            >Keywords (Comma separated)</label
                        >
                        <input
                            v-model="currentSeo.keywords"
                            type="text"
                            class="dash-input"
                            placeholder="english coach, polish students, london"
                        />
                    </div>
                    <div>
                        <label class="mb-1 block text-xs font-bold"
                            >OpenGraph Social Share Image URL</label
                        >
                        <input
                            v-model="currentSeo.og_image"
                            type="text"
                            class="dash-input"
                            placeholder="https://..."
                        />
                    </div>

                    <button
                        class="button button-primary button-small mt-2"
                        type="submit"
                    >
                        Save SEO Tags for {{ selectedSeoKey }}
                    </button>
                </form>
            </div>

            <!-- TAB 8: Tracking Pixels & Payment Gateways -->
            <div v-if="activeTab === 'analytics'" class="dash-card">
                <h3 class="mb-1 text-base font-black">
                    Marketing Tracking & Payment Keys
                </h3>
                <p class="mb-4 text-xs text-gray-500">
                    Configure Facebook/Meta Pixel, Google Analytics 4, PayPal
                    Sandbox, and WhatsApp settings.
                </p>

                <form
                    class="grid max-w-2xl gap-4"
                    @submit.prevent="saveSettings"
                >
                    <div>
                        <label class="mb-1 block text-xs font-bold"
                            >Meta / Facebook Pixel ID</label
                        >
                        <input
                            v-model="settingsForm.meta_pixel_id"
                            type="text"
                            class="dash-input"
                            placeholder="e.g. 123456789012345"
                        />
                    </div>

                    <div>
                        <label class="mb-1 block text-xs font-bold"
                            >Google Analytics Measurement ID</label
                        >
                        <input
                            v-model="settingsForm.google_analytics_id"
                            type="text"
                            class="dash-input"
                            placeholder="e.g. G-ABC123XYZ"
                        />
                    </div>

                    <div>
                        <label class="mb-1 block text-xs font-bold"
                            >Coach WhatsApp Number (with country code)</label
                        >
                        <input
                            v-model="settingsForm.whatsapp_number"
                            type="text"
                            class="dash-input"
                            placeholder="447700900077"
                        />
                    </div>

                    <div>
                        <label class="mb-1 block text-xs font-bold"
                            >PayPal Sandbox Client ID</label
                        >
                        <input
                            v-model="settingsForm.paypal_client_id"
                            type="text"
                            class="dash-input font-mono text-[11px]"
                        />
                    </div>

                    <div>
                        <label class="mb-1 block text-xs font-bold"
                            >Contact Email Address</label
                        >
                        <input
                            v-model="settingsForm.contact_email"
                            type="email"
                            class="dash-input"
                            placeholder="support@englishmama.network"
                        />
                    </div>

                    <button
                        class="button button-primary button-small mt-2"
                        type="submit"
                    >
                        Save Analytics & Payment Settings
                    </button>
                </form>
            </div>
        </div>

        <!-- Official Customer Invoice / Receipt Printable Modal -->
        <div
            v-if="selectedOrderForInvoice"
            class="trial-modal-backdrop"
            @click.self="closeInvoiceModal"
        >
            <div class="trial-modal-content invoice-modal-sheet max-w-xl p-8">
                <div
                    class="mb-4 flex items-start justify-between border-b border-gray-200 pb-4"
                >
                    <div>
                        <span class="text-xl font-black text-brand"
                            >English Mama Coaching</span
                        >
                        <p class="text-xs text-gray-500">
                            London, United Kingdom · VAT Exempt Educational
                            Services
                        </p>
                    </div>
                    <div class="text-right">
                        <span class="text-xs font-bold text-gray-500"
                            >OFFICIAL RECEIPT / INVOICE</span
                        >
                        <h4
                            class="mt-0.5 font-mono text-sm font-black text-ink"
                        >
                            {{ selectedOrderForInvoice.order_number }}
                        </h4>
                    </div>
                </div>

                <div class="mb-6 grid grid-cols-2 gap-4 text-xs">
                    <div>
                        <strong
                            class="block text-[10px] text-gray-500 uppercase"
                            >Billed To (Student):</strong
                        >
                        <div class="mt-0.5 font-bold text-ink">
                            {{ selectedOrderForInvoice.customer_name }}
                        </div>
                        <div class="text-gray-600">
                            {{ selectedOrderForInvoice.customer_email }}
                        </div>
                    </div>
                    <div class="text-right">
                        <strong
                            class="block text-[10px] text-gray-500 uppercase"
                            >Payment Info:</strong
                        >
                        <div class="mt-0.5 font-bold text-ink">
                            {{
                                selectedOrderForInvoice.payment_method ===
                                'paypal'
                                    ? 'PayPal Sandbox'
                                    : 'Stripe Checkout'
                            }}
                        </div>
                        <div class="font-mono text-[10px] text-gray-600">
                            {{ selectedOrderForInvoice.transaction_id }}
                        </div>
                        <div class="mt-1 font-bold text-green-700">
                            Status: COMPLETED
                        </div>
                    </div>
                </div>

                <!-- Line Items -->
                <table class="mb-6 w-full text-left text-xs">
                    <thead>
                        <tr
                            class="border-b border-gray-200 font-bold text-gray-500"
                        >
                            <th class="py-1">Description</th>
                            <th class="py-1 text-right">Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="(it, i) in selectedOrderForInvoice.items"
                            :key="i"
                            class="border-b border-gray-100"
                        >
                            <td class="py-2 font-bold">{{ it.name }}</td>
                            <td class="py-2 text-right">
                                £{{ Number(it.price).toFixed(2) }}
                            </td>
                        </tr>
                    </tbody>
                    <tfoot>
                        <tr>
                            <td class="py-2 text-right font-black">
                                TOTAL PAID:
                            </td>
                            <td
                                class="py-2 text-right text-base font-black text-brand"
                            >
                                £{{
                                    Number(
                                        selectedOrderForInvoice.total,
                                    ).toFixed(2)
                                }}
                                GBP
                            </td>
                        </tr>
                    </tfoot>
                </table>

                <div
                    class="mb-6 rounded-xl bg-gray-50 p-3 text-center text-xs text-gray-500"
                >
                    Thank you for learning with English Mama! Purchased PDF
                    guides are delivered via email.
                </div>

                <div class="flex justify-end gap-2 print:hidden">
                    <button
                        type="button"
                        class="button button-outline button-small"
                        @click="closeInvoiceModal"
                    >
                        Close
                    </button>
                    <button
                        type="button"
                        class="button button-primary button-small"
                        @click="printInvoice"
                    >
                        Print Bill / Receipt
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
/* Coach dashboard — built on resources/css/dashboard.css (.em-dash tokens) */
.dashboard-wrap {
    width: 100%;
}

/* Section cards */
.dash-card {
    background: #fff;
    border: 1px solid var(--line);
    border-radius: 18px;
    padding: 22px;
    box-shadow: var(--shadow-xs);
    animation: dash-in 0.5s var(--ease-out) both;
}

.dash-card :deep(h3),
.dash-card > h3 {
    font-size: 15.5px;
    font-weight: 900;
    letter-spacing: -0.2px;
}

/* Inputs */
.dash-input {
    width: 100%;
    padding: 10px 12px;
    border: 1.5px solid #e4dce2;
    border-radius: 11px;
    background: #fff;
    font: inherit;
    font-size: 13.5px;
    color: var(--ink);
    transition:
        border-color 0.2s,
        box-shadow 0.2s;
}

.dash-input:focus {
    outline: none;
    border-color: var(--pink);
    box-shadow: 0 0 0 4px rgba(224, 6, 122, 0.1);
}

label {
    color: var(--ink-2);
}

/* Buttons used throughout the forms (text only) */
.button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 40px;
    padding: 0 16px;
    border-radius: 11px;
    border: 1px solid transparent;
    font: inherit;
    font-size: 13.5px;
    font-weight: 800;
    white-space: nowrap;
    cursor: pointer;
    text-decoration: none;
    transition:
        background-color 0.2s,
        color 0.2s,
        border-color 0.2s,
        box-shadow 0.25s,
        transform 0.25s var(--ease-out);
}

.button:hover {
    transform: translateY(-1px);
}

.button:disabled {
    opacity: 0.55;
    cursor: not-allowed;
    transform: none;
}

.button-primary {
    background: var(--ink);
    color: #fff;
}

.button-primary:hover {
    background: #000;
    box-shadow: 0 10px 22px -10px rgba(23, 21, 27, 0.6);
}

.button-outline {
    background: #fff;
    color: var(--ink);
    border-color: var(--line);
}

.button-outline:hover {
    border-color: #d6ccd2;
    box-shadow: var(--shadow-xs);
}

.button-small {
    height: 36px;
    padding: 0 14px;
    font-size: 13px;
}

.button-tiny {
    height: 30px;
    padding: 0 11px;
    border-radius: 9px;
    font-size: 12px;
}

/* Content rows (stories, materials, comments) */
.dash-story-row {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 12px 14px;
    border: 1px solid var(--line);
    border-radius: 14px;
    background: #fff;
    transition:
        border-color 0.2s,
        box-shadow 0.25s,
        transform 0.3s var(--ease-out);
}

.dash-story-row:hover {
    border-color: #ddd3d9;
    box-shadow: var(--shadow-sm);
    transform: translateY(-1px);
}

.story-preview-bubble {
    width: 52px;
    height: 52px;
    flex-shrink: 0;
    padding: 2px;
    border-radius: 50%;
    background: var(--line);
}

.story-preview-bubble.is-trending {
    background: linear-gradient(135deg, var(--yellow), var(--pink));
}

.story-preview-bubble img {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    border: 2px solid #fff;
    object-fit: cover;
}

.cat-mat-icon {
    width: 44px;
    height: 44px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    border-radius: 12px;
    background: var(--surface);
    border: 1px solid var(--line);
    color: var(--pink);
    font-size: 11px;
    font-weight: 900;
    letter-spacing: 0.6px;
}

.cat-mat-icon:empty::before {
    content: 'PDF';
}

/* Pills & badges */
.type-pill,
.trending-badge,
.status-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 9px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.3px;
    white-space: nowrap;
    background: var(--surface);
    color: var(--ink-2);
    border: 1px solid var(--line);
    text-transform: capitalize;
}

.type-pill.pdf {
    background: var(--pink-soft);
    color: var(--pink);
    border-color: #fbd3e6;
}

.trending-badge {
    background: #fff7d6;
    color: #8a6400;
    border-color: #f6e6a6;
}

.status-pill::before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
}

.status-pill.confirmed,
.status-pill.completed {
    background: var(--success-soft);
    color: var(--success);
    border-color: #cbead8;
}

.status-pill.pending {
    background: var(--warning-soft);
    color: var(--warning);
    border-color: #f5dfb8;
}

.status-pill.cancelled,
.status-pill.failed {
    background: var(--danger-soft);
    color: var(--danger);
    border-color: #f4d3d0;
}

/* Row action buttons */
.dash-action-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 30px;
    padding: 0 11px;
    border-radius: 9px;
    border: 1px solid var(--line);
    background: #fff;
    font: inherit;
    font-size: 12px;
    font-weight: 800;
    color: var(--ink);
    cursor: pointer;
    white-space: nowrap;
    transition:
        border-color 0.2s,
        background-color 0.2s,
        color 0.2s;
}

.dash-action-btn:hover {
    border-color: #d6ccd2;
    background: var(--surface);
}

.dash-action-btn.delete-btn {
    color: var(--danger);
    border-color: #f4d3d0;
}

.dash-action-btn.delete-btn:hover {
    background: var(--danger-soft);
}

/* Tables inside cards */
table {
    border-collapse: separate;
    border-spacing: 0;
}

table :deep(th),
table th {
    font-size: 11.5px;
    font-weight: 800;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    color: var(--muted);
}

table tbody tr {
    transition: background-color 0.2s;
}

table tbody tr:hover {
    background: #fcfafb;
}

/* Modals */
.trial-modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 100;
    display: grid;
    place-items: center;
    padding: 16px;
    background: rgba(15, 12, 19, 0.55);
    backdrop-filter: blur(6px);
    animation: fade-in 0.25s ease both;
}

.trial-modal-content {
    width: 100%;
    max-height: calc(100vh - 32px);
    overflow-y: auto;
    border-radius: 20px;
    background: #fff;
    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.35);
    animation: modal-in 0.4s var(--ease-out) both;
}

.invoice-modal-sheet {
    border: 1px solid var(--line);
}

@keyframes fade-in {
    from {
        opacity: 0;
    }
}

@keyframes modal-in {
    from {
        opacity: 0;
        transform: translateY(16px) scale(0.98);
    }
}

@media print {
    .trial-modal-backdrop {
        position: static;
        background: none;
        backdrop-filter: none;
    }
}
</style>
