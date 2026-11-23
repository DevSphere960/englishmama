<script setup>
import { ref } from 'vue';
import { Head, router, Link } from '@inertiajs/vue3';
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
const activeTab = ref('stories'); // stories, materials, packages, bookings, orders, comments, seo, analytics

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
  router.put(`/admin/packages/${editingPackage.value.id}`, editingPackage.value, {
    onSuccess: () => {
      editingPackage.value = null;
      alert('Package updated successfully!');
    },
  });
};

// 4. Booking Status Update
const updateBookingStatus = (booking, newStatus) => {
  router.put(`/admin/bookings/${booking.id}`, { status: newStatus }, {
    preserveScroll: true,
  });
};

// 5. Comment Moderation
const toggleCommentApproval = (comment) => {
  router.put(`/admin/comments/${comment.id}`, { is_approved: !comment.is_approved }, {
    preserveScroll: true,
  });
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
  const found = props.seoMetas?.find(s => s.page_key === selectedSeoKey.value);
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
  router.post('/admin/settings', { settings: settingsForm.value }, {
    onSuccess: () => {
      alert('Marketing & analytics settings saved!');
    },
  });
};
</script>

<template>
  <Head title="Owner Dashboard | English Mama" />

  <div>
    <div class="dashboard-wrap p-6 max-w-7xl mx-auto">
      <!-- Dashboard Header -->
      <div class="dash-hero-card mb-8">
        <div class="flex justify-between items-center flex-wrap gap-4">
          <div>
            <span class="dash-badge">🇬🇧 Coach & Admin Portal</span>
            <h1 class="text-3xl font-black text-ink mt-1">
              English Mama <span class="text-pink-600">Control Hub</span>
            </h1>
            <p class="text-sm text-gray-600 mt-1">
              Manage stories, Cloudflare video lectures, lesson pricing, trial slots, freemium worksheets, student billing, SEO tags, and PayPal credentials.
            </p>
          </div>
          <div class="flex gap-2">
            <Link href="/" class="button button-outline button-small">
              View Live Website ↗
            </Link>
          </div>
        </div>

        <!-- Quick Stats Cards -->
        <div class="grid grid-cols-2 md:grid-cols-6 gap-3 mt-6">
          <div class="stat-mini-card">
            <span class="stat-icon">🗓️</span>
            <strong>{{ stats?.totalBookings || 0 }}</strong>
            <small>Total Bookings</small>
          </div>
          <div class="stat-mini-card highlight-mini">
            <span class="stat-icon">⏳</span>
            <strong>{{ stats?.pendingBookings || 0 }}</strong>
            <small>Pending Trials</small>
          </div>
          <div class="stat-mini-card">
            <span class="stat-icon">🛒</span>
            <strong>{{ stats?.totalOrders || 0 }}</strong>
            <small>Paid Orders</small>
          </div>
          <div class="stat-mini-card">
            <span class="stat-icon">💷</span>
            <strong>£{{ Number(stats?.revenueGbp || 0).toFixed(0) }}</strong>
            <small>Revenue</small>
          </div>
          <div class="stat-mini-card">
            <span class="stat-icon">📷</span>
            <strong>{{ stats?.totalStories || 0 }}</strong>
            <small>Stories / Reels</small>
          </div>
          <div class="stat-mini-card">
            <span class="stat-icon">💬</span>
            <strong>{{ stats?.totalComments || 0 }}</strong>
            <small>Comments</small>
          </div>
        </div>
      </div>

      <!-- Tab Navigation -->
      <div class="dash-tabs-bar mb-6">
        <button
          type="button"
          class="dash-tab-btn"
          :class="{ active: activeTab === 'stories' }"
          @click="activeTab = 'stories'"
        >
          📷 Stories & Cloudflare Videos
        </button>
        <button
          type="button"
          class="dash-tab-btn"
          :class="{ active: activeTab === 'materials' }"
          @click="activeTab = 'materials'"
        >
          📄 Worksheets & Freemium PDFs ({{ materials?.length || 0 }})
        </button>
        <button
          type="button"
          class="dash-tab-btn"
          :class="{ active: activeTab === 'packages' }"
          @click="activeTab = 'packages'"
        >
          👩‍🏫 Packages & Pricing
        </button>
        <button
          type="button"
          class="dash-tab-btn"
          :class="{ active: activeTab === 'bookings' }"
          @click="activeTab = 'bookings'"
        >
          🗓️ Consultations ({{ bookings?.length || 0 }})
        </button>
        <button
          type="button"
          class="dash-tab-btn"
          :class="{ active: activeTab === 'orders' }"
          @click="activeTab = 'orders'"
        >
          🧾 Customer Orders & Bills ({{ orders?.length || 0 }})
        </button>
        <button
          type="button"
          class="dash-tab-btn"
          :class="{ active: activeTab === 'comments' }"
          @click="activeTab = 'comments'"
        >
          💬 Student Reviews Moderator
        </button>
        <button
          type="button"
          class="dash-tab-btn"
          :class="{ active: activeTab === 'seo' }"
          @click="activeTab = 'seo'"
        >
          🔍 Page SEO Manager
        </button>
        <button
          type="button"
          class="dash-tab-btn"
          :class="{ active: activeTab === 'analytics' }"
          @click="activeTab = 'analytics'"
        >
          ⚙️ Pixel & Payment Keys
        </button>
      </div>

      <!-- TAB 1: Stories & Cloudflare Video Lectures -->
      <div v-if="activeTab === 'stories'" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Story Form -->
        <div class="dash-card">
          <div class="flex items-center gap-2 mb-2">
            <span class="text-xl">☁️</span>
            <h3 class="text-base font-black">
              {{ isEditingStory ? 'Edit Story / Video Lecture' : 'Upload Video Lecture / Story' }}
            </h3>
          </div>
          
          <div class="p-3 bg-purple-50 rounded-xl border border-purple-200 text-xs text-purple-900 mb-4">
            <strong>💡 Cloudflare Free Storage Tip:</strong>
            <p class="mt-1">
              Upload your video lectures to Cloudflare R2 or Cloudflare Stream free tier. Paste the public delivery URL below. Add a 30s teaser clip in <em>Short Trial Video URL</em> for instant student previews!
            </p>
          </div>

          <form class="grid gap-3" @submit.prevent="saveStory">
            <div>
              <label class="block text-xs font-bold mb-1">Title (English) *</label>
              <input v-model="storyForm.title" type="text" class="dash-input" placeholder="e.g. 5 British Phrases" required />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Title (Polish) *</label>
              <input v-model="storyForm.title_pl" type="text" class="dash-input" placeholder="np. 5 brytyjskich zwrotów" />
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-xs font-bold mb-1">Content Type *</label>
                <select v-model="storyForm.type" class="dash-input">
                  <option value="video">Video / Reel</option>
                  <option value="pdf">PDF Worksheet</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold mb-1">Storage Provider *</label>
                <select v-model="storyForm.storage_provider" class="dash-input">
                  <option value="cloudflare">Cloudflare R2 / Stream</option>
                  <option value="custom">External URL</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold mb-1">Category *</label>
              <select v-model="storyForm.category" class="dash-input">
                <option value="conversational">Conversational</option>
                <option value="business">Business English</option>
                <option value="grammar">Grammar & Slang</option>
                <option value="listening">Listening Hub</option>
                <option value="roleplays">Role-plays</option>
                <option value="all">All Categories</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold mb-1">Cloudflare Video / Media URL *</label>
              <input v-model="storyForm.media_url" type="text" class="dash-input" placeholder="https://pub-....r2.dev/video.mp4" required />
            </div>

            <div>
              <label class="block text-xs font-bold mb-1">Short Trial Video URL (30s teaser)</label>
              <input v-model="storyForm.trial_video_url" type="text" class="dash-input" placeholder="https://pub-....r2.dev/trial_teaser.mp4" />
            </div>

            <div>
              <label class="block text-xs font-bold mb-1">Round Avatar Thumbnail URL</label>
              <input v-model="storyForm.thumbnail_url" type="text" class="dash-input" placeholder="https://images... photo" />
            </div>

            <div>
              <label class="block text-xs font-bold mb-1">Caption / Notes for Polish Students</label>
              <textarea v-model="storyForm.caption" rows="2" class="dash-input" placeholder="Explain the key learning point..."></textarea>
            </div>

            <div class="flex items-center gap-2 mt-1">
              <input id="trendingCheck" v-model="storyForm.is_trending" type="checkbox" class="accent-pink-600" />
              <label for="trendingCheck" class="text-xs font-bold text-gray-800">🔥 Mark as Trending (Rainbow Pulsing Ring)</label>
            </div>

            <div class="flex gap-2 mt-3">
              <button class="button button-primary button-small flex-1" type="submit">
                {{ isEditingStory ? 'Update Story' : 'Publish Story 🚀' }}
              </button>
              <button v-if="isEditingStory" class="button button-outline button-small" type="button" @click="resetStoryForm">
                Cancel
              </button>
            </div>
          </form>
        </div>

        <!-- Story List -->
        <div class="dash-card lg:col-span-2">
          <h3 class="text-base font-black mb-1">Active Stories & Reels</h3>
          <p class="text-xs text-gray-500 mb-4">These appear in the round Instagram Stories bar on Home, Category, and Detail pages.</p>

          <div class="grid gap-3">
            <div
              v-for="story in stories"
              :key="story.id"
              class="dash-story-row"
            >
              <div class="story-preview-bubble" :class="{ 'is-trending': story.is_trending }">
                <img :src="story.thumbnail_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80'" :alt="story.title" />
              </div>
              <div class="flex-1">
                <div class="flex items-center gap-2">
                  <span class="type-pill" :class="story.type">{{ story.type.toUpperCase() }}</span>
                  <span v-if="story.is_trending" class="trending-badge">🔥 TRENDING</span>
                  <span class="text-xs font-bold text-pink-600">{{ story.category }}</span>
                  <span class="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-bold">Cloudflare</span>
                </div>
                <h4 class="text-sm font-black text-ink mt-1">{{ story.title }}</h4>
                <p class="text-xs text-gray-500">{{ story.title_pl }}</p>
                <p v-if="story.trial_video_url" class="text-[11px] text-green-700 mt-1">▶ Short trial teaser attached</p>
              </div>
              <div class="flex gap-2">
                <button class="dash-action-btn" type="button" @click="editStory(story)">Edit</button>
                <button class="dash-action-btn delete-btn" type="button" @click="deleteStory(story.id)">Delete</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 2: Worksheets & Freemium Content -->
      <div v-if="activeTab === 'materials'" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Material Form -->
        <div class="dash-card">
          <h3 class="text-base font-black mb-1">
            {{ isEditingMaterial ? 'Edit Worksheet / Guide' : 'Add Worksheet / Freemium PDF' }}
          </h3>
          <p class="text-xs text-gray-500 mb-4">
            Upload PDF to Cloudflare R2, provide free excerpt text for open display, and set locked content for paying students.
          </p>

          <form class="grid gap-3" @submit.prevent="saveMaterial">
            <div>
              <label class="block text-xs font-bold mb-1">Title (English) *</label>
              <input v-model="materialForm.title" type="text" class="dash-input" placeholder="e.g. British Slang & Idioms" required />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Title (Polish) *</label>
              <input v-model="materialForm.title_pl" type="text" class="dash-input" placeholder="np. Slang Brytyjski i Idiomy" />
            </div>
            <div class="grid grid-cols-3 gap-2">
              <div>
                <label class="block text-xs font-bold mb-1">Category *</label>
                <select v-model="materialForm.category" class="dash-input">
                  <option value="vocabulary">Vocabulary</option>
                  <option value="listening">Listening</option>
                  <option value="grammar">Grammar</option>
                  <option value="roleplays">Roleplays</option>
                  <option value="business">Business</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold mb-1">Level *</label>
                <select v-model="materialForm.level" class="dash-input">
                  <option value="A1–A2">A1–A2</option>
                  <option value="A2–B1">A2–B1</option>
                  <option value="B1–B2">B1–B2</option>
                  <option value="B2–C1">B2–C1</option>
                  <option value="All levels">All levels</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold mb-1">Price (£) *</label>
                <input v-model="materialForm.price" type="number" step="0.01" class="dash-input" required />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold mb-1">Cloudflare PDF File URL (Full Download)</label>
              <input v-model="materialForm.file_url" type="text" class="dash-input" placeholder="https://pub-....r2.dev/worksheet.pdf" />
            </div>

            <div>
              <label class="block text-xs font-bold mb-1">Cloudflare Video Teaser URL (Optional)</label>
              <input v-model="materialForm.trial_video_url" type="text" class="dash-input" placeholder="https://pub-....r2.dev/teaser.mp4" />
            </div>

            <div>
              <label class="block text-xs font-bold mb-1">Description (English) *</label>
              <textarea v-model="materialForm.description" rows="2" class="dash-input" required></textarea>
            </div>

            <div>
              <label class="block text-xs font-bold mb-1">Free Preview Text (Displayed openly on page) *</label>
              <textarea v-model="materialForm.free_preview_text" rows="3" class="dash-input" placeholder="Exercise 1 sample: First 5 sentences and vocabulary list..."></textarea>
            </div>

            <div>
              <label class="block text-xs font-bold mb-1">Locked Content Summary (Overlaid on blurred area)</label>
              <textarea v-model="materialForm.locked_content_summary" rows="2" class="dash-input" placeholder="Pages 2-15 contain full 50 exercises, audio files and answers..."></textarea>
            </div>

            <div class="flex gap-2 mt-3">
              <button class="button button-primary button-small flex-1" type="submit">
                {{ isEditingMaterial ? 'Update Material' : 'Save Material 📄' }}
              </button>
              <button v-if="isEditingMaterial" class="button button-outline button-small" type="button" @click="resetMaterialForm">
                Cancel
              </button>
            </div>
          </form>
        </div>

        <!-- Materials List -->
        <div class="dash-card lg:col-span-2">
          <h3 class="text-base font-black mb-1">Active Worksheets & Freemium Materials</h3>
          <p class="text-xs text-gray-500 mb-4">Students can preview free excerpts and purchase the full locked document via PayPal / Stripe.</p>

          <div class="grid gap-3">
            <div
              v-for="mat in materials"
              :key="mat.id"
              class="dash-story-row"
            >
              <div class="cat-mat-icon">📄</div>
              <div class="flex-1">
                <div class="flex items-center gap-2">
                  <span class="type-pill pdf">{{ mat.level }}</span>
                  <span class="text-xs font-bold text-ink">£{{ Number(mat.price).toFixed(2) }}</span>
                  <span v-if="Number(mat.price) === 0" class="text-[10px] bg-green-100 text-green-700 font-bold px-1.5 py-0.5 rounded">FREE</span>
                  <span v-else class="text-[10px] bg-purple-100 text-purple-700 font-bold px-1.5 py-0.5 rounded">🔒 Freemium</span>
                  <span class="text-[10px] text-gray-400">📥 {{ mat.downloads_count || 0 }} downloads</span>
                </div>
                <h4 class="text-sm font-black text-ink mt-1">{{ mat.title }}</h4>
                <p class="text-xs text-gray-500 line-clamp-1">{{ mat.description }}</p>
                <div v-if="mat.free_preview_text" class="text-[11px] text-green-700 mt-1 truncate">
                  ✓ Free preview excerpt configured
                </div>
              </div>
              <div class="flex gap-2">
                <Link :href="`/material/${mat.slug}`" class="dash-action-btn" target="_blank">View</Link>
                <button class="dash-action-btn" type="button" @click="editMaterial(mat)">Edit</button>
                <button class="dash-action-btn delete-btn" type="button" @click="deleteMaterial(mat.id)">Delete</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 3: Packages & Pricing -->
      <div v-if="activeTab === 'packages'" class="dash-card">
        <h3 class="text-base font-black mb-1">Manage Package Pricing & Details</h3>
        <p class="text-xs text-gray-500 mb-4">Update rates for 1-to-1 lessons, group courses, and trial packages.</p>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            v-for="pkg in packages"
            :key="pkg.id"
            class="p-4 border border-gray-200 rounded-2xl bg-gray-50/50 flex flex-col justify-between"
          >
            <div>
              <div class="flex justify-between items-start mb-2">
                <span class="text-2xl">{{ pkg.icon || '👩‍🏫' }}</span>
                <span v-if="pkg.featured" class="trending-badge">FEATURED</span>
              </div>
              <h4 class="font-black text-ink text-base">{{ pkg.name }}</h4>
              <p class="text-xs text-gray-500 mt-1">{{ pkg.description }}</p>
              <div class="mt-4 pt-3 border-t border-gray-200">
                <span class="text-2xl font-black text-ink">£{{ Number(pkg.price).toFixed(0) }}</span>
                <span class="text-xs text-gray-500 ml-1">{{ pkg.unit }}</span>
              </div>
            </div>
            <button
              class="button button-outline button-small mt-4 w-full"
              type="button"
              @click="startEditPackage(pkg)"
            >
              Edit Pricing ✏️
            </button>
          </div>
        </div>

        <!-- Package Edit Modal -->
        <div v-if="editingPackage" class="trial-modal-backdrop" @click.self="editingPackage = null">
          <div class="trial-modal-content p-6 max-w-lg">
            <h3 class="text-lg font-black mb-3">Edit Package: {{ editingPackage.name }}</h3>
            <form class="grid gap-3" @submit.prevent="savePackage">
              <div>
                <label class="block text-xs font-bold mb-1">Price (£ GBP)</label>
                <input v-model="editingPackage.price" type="number" step="0.5" class="dash-input" required />
              </div>
              <div>
                <label class="block text-xs font-bold mb-1">Billing Unit</label>
                <input v-model="editingPackage.unit" type="text" class="dash-input" required />
              </div>
              <div>
                <label class="block text-xs font-bold mb-1">Description (English)</label>
                <textarea v-model="editingPackage.description" rows="2" class="dash-input" required></textarea>
              </div>
              <div>
                <label class="block text-xs font-bold mb-1">Description (Polish)</label>
                <textarea v-model="editingPackage.description_pl" rows="2" class="dash-input"></textarea>
              </div>
              <div class="flex gap-2 mt-2">
                <button class="button button-primary button-small flex-1" type="submit">Save Changes</button>
                <button class="button button-outline button-small" type="button" @click="editingPackage = null">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- TAB 4: Consultations & Bookings -->
      <div v-if="activeTab === 'bookings'" class="dash-card">
        <h3 class="text-base font-black mb-1">Student Consultation Bookings</h3>
        <p class="text-xs text-gray-500 mb-4">Review incoming free consultation trials, schedule Google Meet / Zoom links, and update statuses.</p>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="border-b border-gray-200 text-gray-500 font-bold">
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
              <tr
                v-for="booking in bookings"
                :key="booking.id"
                class="border-b border-gray-100 hover:bg-gray-50"
              >
                <td class="py-3 font-bold text-ink">{{ booking.student_name }}</td>
                <td class="py-3">
                  <div>{{ booking.student_email }}</div>
                  <div class="text-[11px] text-gray-500">{{ booking.student_phone || 'No phone' }}</div>
                </td>
                <td class="py-3">
                  <div class="font-bold">{{ booking.booking_date }}</div>
                  <div class="text-gray-500">{{ booking.time_slot }} ({{ booking.timezone }})</div>
                </td>
                <td class="py-3 font-bold text-pink-600">{{ booking.lesson_type }}</td>
                <td class="py-3">
                  <span class="status-pill" :class="booking.status">{{ booking.status.toUpperCase() }}</span>
                </td>
                <td class="py-3">
                  <a
                    v-if="booking.meeting_link"
                    :href="booking.meeting_link"
                    target="_blank"
                    class="text-blue-600 underline"
                  >
                    Open Zoom / Meet ↗
                  </a>
                  <span v-else class="text-gray-400">Not assigned</span>
                </td>
                <td class="py-3">
                  <select
                    :value="booking.status"
                    class="dash-input text-xs py-1"
                    @change="updateBookingStatus(booking, $event.target.value)"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirm ✅</option>
                    <option value="completed">Completed 🎓</option>
                    <option value="cancelled">Cancel ✕</option>
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- TAB 5: Customer Orders & Billing Receipts (User Requirement: History of what paid & bills) -->
      <div v-if="activeTab === 'orders'" class="dash-card">
        <div class="flex justify-between items-center mb-4 flex-wrap gap-2">
          <div>
            <h3 class="text-base font-black">Customer Orders & Billing Receipts</h3>
            <p class="text-xs text-gray-500">
              Complete customer transaction history with PayPal Sandbox & Stripe. View and print official bills / receipts.
            </p>
          </div>
          <span class="text-xs font-bold bg-green-100 text-green-800 px-3 py-1 rounded-full">
            Total Revenue: £{{ Number(stats?.revenueGbp || 0).toFixed(2) }} GBP
          </span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="border-b border-gray-200 text-gray-500 font-bold">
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
              <tr
                v-for="order in orders"
                :key="order.id"
                class="border-b border-gray-100 hover:bg-gray-50"
              >
                <td class="py-3 font-mono font-bold text-ink">{{ order.order_number }}</td>
                <td class="py-3 text-gray-600">{{ new Date(order.created_at).toLocaleDateString() }}</td>
                <td class="py-3">
                  <div class="font-bold text-ink">{{ order.customer_name }}</div>
                  <div class="text-[11px] text-gray-500">{{ order.customer_email }}</div>
                </td>
                <td class="py-3">
                  <div v-for="(it, idx) in order.items" :key="idx" class="text-xs font-bold text-pink-600">
                    • {{ it.name }} (£{{ Number(it.price).toFixed(2) }})
                  </div>
                </td>
                <td class="py-3">
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold" :class="order.payment_method === 'paypal' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'">
                    {{ order.payment_method === 'paypal' ? 'PayPal Sandbox' : 'Stripe Card' }}
                  </span>
                  <div class="text-[10px] text-gray-400 font-mono truncate max-w-[120px]">{{ order.transaction_id }}</div>
                </td>
                <td class="py-3 font-black text-ink text-sm">
                  £{{ Number(order.total).toFixed(2) }}
                </td>
                <td class="py-3">
                  <span class="status-pill confirmed">PAID ✅</span>
                </td>
                <td class="py-3">
                  <button
                    type="button"
                    class="button button-outline button-tiny text-xs"
                    @click="openInvoiceModal(order)"
                  >
                    View Bill / Receipt 📄
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- TAB 6: Comment Moderation -->
      <div v-if="activeTab === 'comments'" class="dash-card">
        <h3 class="text-base font-black mb-1">Student Comments & Reviews Moderator</h3>
        <p class="text-xs text-gray-500 mb-4">Approve or hide student feedback submitted on detail and home pages.</p>

        <div class="grid gap-3">
          <div
            v-for="comm in comments"
            :key="comm.id"
            class="p-3 border border-gray-200 rounded-xl bg-gray-50/50 flex justify-between items-center"
          >
            <div>
              <div class="flex items-center gap-2">
                <strong class="text-xs text-ink">{{ comm.author_name }}</strong>
                <span class="text-xs text-yellow-500">{{ '★'.repeat(comm.rating) }}</span>
                <span class="text-[10px] text-gray-400">on {{ comm.commentable_type }}</span>
                <span class="status-pill" :class="comm.is_approved ? 'confirmed' : 'pending'">
                  {{ comm.is_approved ? 'Approved' : 'Pending' }}
                </span>
              </div>
              <p class="text-xs text-gray-700 mt-1">{{ comm.body }}</p>
            </div>
            <div class="flex gap-2">
              <button
                class="dash-action-btn"
                type="button"
                @click="toggleCommentApproval(comm)"
              >
                {{ comm.is_approved ? 'Hide' : 'Approve ✅' }}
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
        <h3 class="text-base font-black mb-1">Page SEO Meta Tags Manager</h3>
        <p class="text-xs text-gray-500 mb-4">Easily configure bilingual Google meta titles, descriptions, and OpenGraph tags for every page.</p>

        <div class="mb-4">
          <label class="block text-xs font-bold mb-1">Select Page to Edit SEO Tags:</label>
          <select v-model="selectedSeoKey" class="dash-input max-w-sm" @change="onSelectSeoPage">
            <option value="home">Home Page (Strona Główna)</option>
            <option value="about">About Me (O Mnie)</option>
            <option value="services">Services & Packages (Usługi i Pakiety)</option>
            <option value="booking">Booking / Trial Consultation (Rezerwacja)</option>
            <option value="contact">Contact & WhatsApp (Kontakt)</option>
            <option value="category-conversational">Category: Conversational English</option>
            <option value="category-business">Category: Business & IT English</option>
            <option value="category-grammar">Category: Grammar & False Friends</option>
            <option value="category-listening">Category: Listening & Accent</option>
            <option value="category-roleplays">Category: Travel Roleplays</option>
          </select>
        </div>

        <form class="grid gap-3 max-w-2xl" @submit.prevent="saveSeo">
          <div>
            <label class="block text-xs font-bold mb-1">Meta Title (English) *</label>
            <input v-model="currentSeo.meta_title" type="text" class="dash-input" required />
          </div>
          <div>
            <label class="block text-xs font-bold mb-1">Meta Title (Polish) *</label>
            <input v-model="currentSeo.meta_title_pl" type="text" class="dash-input" required />
          </div>
          <div>
            <label class="block text-xs font-bold mb-1">Meta Description (English) *</label>
            <textarea v-model="currentSeo.meta_description" rows="2" class="dash-input" required></textarea>
          </div>
          <div>
            <label class="block text-xs font-bold mb-1">Meta Description (Polish) *</label>
            <textarea v-model="currentSeo.meta_description_pl" rows="2" class="dash-input" required></textarea>
          </div>
          <div>
            <label class="block text-xs font-bold mb-1">Keywords (Comma separated)</label>
            <input v-model="currentSeo.keywords" type="text" class="dash-input" placeholder="english coach, polish students, london" />
          </div>
          <div>
            <label class="block text-xs font-bold mb-1">OpenGraph Social Share Image URL</label>
            <input v-model="currentSeo.og_image" type="text" class="dash-input" placeholder="https://..." />
          </div>

          <button class="button button-primary button-small mt-2" type="submit">
            Save SEO Tags for {{ selectedSeoKey }} 💾
          </button>
        </form>
      </div>

      <!-- TAB 8: Tracking Pixels & Payment Gateways -->
      <div v-if="activeTab === 'analytics'" class="dash-card">
        <h3 class="text-base font-black mb-1">Marketing Tracking & Payment Keys</h3>
        <p class="text-xs text-gray-500 mb-4">Configure Facebook/Meta Pixel, Google Analytics 4, PayPal Sandbox, and WhatsApp settings.</p>

        <form class="grid gap-4 max-w-2xl" @submit.prevent="saveSettings">
          <div>
            <label class="block text-xs font-bold mb-1">Meta / Facebook Pixel ID</label>
            <input v-model="settingsForm.meta_pixel_id" type="text" class="dash-input" placeholder="e.g. 123456789012345" />
          </div>

          <div>
            <label class="block text-xs font-bold mb-1">Google Analytics Measurement ID</label>
            <input v-model="settingsForm.google_analytics_id" type="text" class="dash-input" placeholder="e.g. G-ABC123XYZ" />
          </div>

          <div>
            <label class="block text-xs font-bold mb-1">Coach WhatsApp Number (with country code)</label>
            <input v-model="settingsForm.whatsapp_number" type="text" class="dash-input" placeholder="447700900077" />
          </div>

          <div>
            <label class="block text-xs font-bold mb-1">PayPal Sandbox Client ID</label>
            <input v-model="settingsForm.paypal_client_id" type="text" class="dash-input font-mono text-[11px]" />
          </div>

          <div>
            <label class="block text-xs font-bold mb-1">Contact Email Address</label>
            <input v-model="settingsForm.contact_email" type="email" class="dash-input" placeholder="asia@englishmama.co.uk" />
          </div>

          <button class="button button-primary button-small mt-2" type="submit">
            Save Analytics & Payment Settings 💾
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
      <div class="trial-modal-content invoice-modal-sheet p-8 max-w-xl">
        <div class="flex justify-between items-start border-b border-gray-200 pb-4 mb-4">
          <div>
            <span class="text-xl font-black text-pink-600">🇬🇧 English Mama Coaching</span>
            <p class="text-xs text-gray-500">London, United Kingdom · VAT Exempt Educational Services</p>
          </div>
          <div class="text-right">
            <span class="text-xs font-bold text-gray-500">OFFICIAL RECEIPT / INVOICE</span>
            <h4 class="text-sm font-mono font-black text-ink mt-0.5">{{ selectedOrderForInvoice.order_number }}</h4>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4 text-xs mb-6">
          <div>
            <strong class="text-gray-500 uppercase text-[10px] block">Billed To (Student):</strong>
            <div class="font-bold text-ink mt-0.5">{{ selectedOrderForInvoice.customer_name }}</div>
            <div class="text-gray-600">{{ selectedOrderForInvoice.customer_email }}</div>
          </div>
          <div class="text-right">
            <strong class="text-gray-500 uppercase text-[10px] block">Payment Info:</strong>
            <div class="font-bold text-ink mt-0.5">{{ selectedOrderForInvoice.payment_method === 'paypal' ? 'PayPal Sandbox' : 'Stripe Checkout' }}</div>
            <div class="text-gray-600 font-mono text-[10px]">{{ selectedOrderForInvoice.transaction_id }}</div>
            <div class="text-green-700 font-bold mt-1">Status: COMPLETED ✅</div>
          </div>
        </div>

        <!-- Line Items -->
        <table class="w-full text-xs text-left mb-6">
          <thead>
            <tr class="border-b border-gray-200 text-gray-500 font-bold">
              <th class="py-1">Description</th>
              <th class="py-1 text-right">Price</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(it, i) in selectedOrderForInvoice.items" :key="i" class="border-b border-gray-100">
              <td class="py-2 font-bold">{{ it.name }}</td>
              <td class="py-2 text-right">£{{ Number(it.price).toFixed(2) }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td class="py-2 font-black text-right">TOTAL PAID:</td>
              <td class="py-2 font-black text-right text-pink-600 text-base">£{{ Number(selectedOrderForInvoice.total).toFixed(2) }} GBP</td>
            </tr>
          </tfoot>
        </table>

        <div class="p-3 bg-gray-50 rounded-xl text-center text-xs text-gray-500 mb-6">
          Thank you for learning with English Mama! Purchased PDF guides are delivered via email.
        </div>

        <div class="flex justify-end gap-2 print:hidden">
          <button type="button" class="button button-outline button-small" @click="closeInvoiceModal">
            Close
          </button>
          <button type="button" class="button button-primary button-small" @click="printInvoice">
            Print Bill / Receipt 🖨️
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard-wrap {
  min-height: 100vh;
}

.dash-hero-card {
  background: linear-gradient(135deg, #fff0f8 0%, #fff8c9 100%);
  border: 1px solid #f2b9d7;
  border-radius: 28px;
  padding: 30px;
}

.dash-badge {
  font-size: 11px;
  font-weight: 900;
  color: #f20b83;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-mini-card {
  background: white;
  border: 1px solid #ebd9e6;
  border-radius: 16px;
  padding: 12px;
  text-align: center;
}

.highlight-mini {
  background: #fff8c9;
  border-color: #f1df7e;
}

.stat-icon {
  font-size: 20px;
  display: block;
}

.stat-mini-card strong {
  display: block;
  font-size: 18px;
  font-weight: 900;
  color: #17151b;
  margin: 2px 0;
}

.stat-mini-card small {
  font-size: 10px;
  color: #726b78;
  font-weight: 700;
}

.dash-tabs-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  border-bottom: 2px solid #f0e5ed;
  padding-bottom: 12px;
}

.dash-tab-btn {
  background: white;
  border: 1px solid #e7d8e4;
  border-radius: 30px;
  padding: 8px 16px;
  font-size: 12px;
  font-weight: 800;
  color: #3b3442;
  cursor: pointer;
  transition: all 0.2s;
}

.dash-tab-btn:hover {
  border-color: #f20b83;
  color: #f20b83;
}

.dash-tab-btn.active {
  background: #f20b83;
  color: white;
  border-color: #f20b83;
  box-shadow: 0 4px 12px rgba(242, 11, 131, 0.25);
}

.dash-card {
  background: white;
  border: 1px solid #f0e5ed;
  border-radius: 20px;
  padding: 24px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.03);
}

.dash-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd2dc;
  border-radius: 10px;
  font-size: 12px;
  background: #faf8fa;
  outline: none;
}
.dash-input:focus {
  border-color: #f20b83;
  background: white;
}

.dash-story-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 16px;
  background: #faf7f9;
  border: 1px solid #ede3eb;
  border-radius: 16px;
}

.story-preview-bubble {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  padding: 2px;
  background: linear-gradient(45deg, #f09433, #dc2743, #bc1888);
  flex-shrink: 0;
}
.story-preview-bubble.is-trending {
  background: linear-gradient(135deg, #ff0055, #ffcc00);
}

.story-preview-bubble img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid white;
}

.cat-mat-icon {
  width: 44px;
  height: 50px;
  background: #fff0f8;
  color: #f20b83;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 22px;
  flex-shrink: 0;
}

.type-pill {
  font-size: 9px;
  font-weight: 900;
  padding: 2px 6px;
  border-radius: 8px;
  color: white;
  background: #17151b;
}
.type-pill.pdf { background: #f20b83; }

.trending-badge {
  font-size: 9px;
  font-weight: 900;
  background: #ffdf24;
  color: #17151b;
  padding: 2px 6px;
  border-radius: 8px;
}

.dash-action-btn {
  background: white;
  border: 1px solid #ddd;
  border-radius: 10px;
  padding: 4px 10px;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
}
.dash-action-btn.delete-btn {
  color: #dc2626;
  border-color: #fca5a5;
}

.status-pill {
  font-size: 10px;
  font-weight: 900;
  padding: 3px 8px;
  border-radius: 12px;
}
.status-pill.confirmed { background: #dcfce7; color: #15803d; }
.status-pill.pending { background: #fef9c3; color: #854d0e; }
.status-pill.completed { background: #e0e7ff; color: #3730a3; }
.status-pill.cancelled { background: #fee2e2; color: #991b1b; }

/* Modal Styles */
.trial-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  z-index: 9999;
  display: grid;
  place-items: center;
  padding: 16px;
}

.trial-modal-content {
  background: white;
  border-radius: 20px;
  width: 100%;
  overflow: hidden;
  box-shadow: 0 25px 60px rgba(0,0,0,0.3);
}

.invoice-modal-sheet {
  background: white;
  border: 1px solid #e5e7eb;
}
</style>
