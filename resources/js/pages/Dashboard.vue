<script setup>
import { ref } from 'vue';
import { Head, router, Link } from '@inertiajs/vue3';
import { useTranslations } from '../composables/useTranslations';

const props = defineProps({
  stats: Object,
  stories: Array,
  packages: Array,
  bookings: Array,
  comments: Array,
  seoMetas: Array,
  settings: Object,
  orders: Array,
});

const { locale } = useTranslations();
const activeTab = ref('stories'); // stories, packages, bookings, comments, seo, analytics, orders

// 1. Story Form
const storyForm = ref({
  id: null,
  title: '',
  title_pl: '',
  category: 'conversational',
  type: 'video',
  media_url: '',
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
    media_url: '',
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
      alert('Instagram Story saved successfully!');
    },
  });
};

const deleteStory = (storyId) => {
  if (confirm('Are you sure you want to delete this story?')) {
    router.delete(`/admin/stories/${storyId}`);
  }
};

// 2. Package editing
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

// 3. Booking Status Update
const updateBookingStatus = (booking, newStatus) => {
  router.put(`/admin/bookings/${booking.id}`, { status: newStatus }, {
    preserveScroll: true,
  });
};

// 4. Comment Moderation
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

// 5. SEO Manager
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

// 6. Site Settings & Analytics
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
              Manage stories, lesson pricing, consultation slots, student reviews, SEO tags, and tracking pixels.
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
          📷 Instagram Stories & Content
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
          🗓️ Consultations & Bookings ({{ bookings?.length || 0 }})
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

      <!-- TAB 1: Stories & Content Uploader -->
      <div v-if="activeTab === 'stories'" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Story Form -->
        <div class="dash-card">
          <h3 class="text-base font-black mb-1">
            {{ isEditingStory ? 'Edit Instagram Story' : 'Upload / Add New Story' }}
          </h3>
          <p class="text-xs text-gray-500 mb-4">Mark content as video or PDF, and toggle trending for the round story avatar.</p>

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
            </div>

            <div>
              <label class="block text-xs font-bold mb-1">Media / File URL *</label>
              <input v-model="storyForm.media_url" type="text" class="dash-input" placeholder="https://... mp4 or pdf" required />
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
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <span class="type-pill" :class="story.type">{{ story.type?.toUpperCase() }}</span>
                  <span v-if="story.is_trending" class="trending-badge">🔥 TRENDING</span>
                  <span class="text-xs text-gray-400 font-bold">{{ story.category }}</span>
                </div>
                <h4 class="text-sm font-black truncate mt-1">{{ story.title }}</h4>
                <p class="text-xs text-gray-500 truncate">{{ story.caption }}</p>
              </div>
              <div class="flex items-center gap-2">
                <button class="dash-action-btn" type="button" @click="editStory(story)">Edit</button>
                <button class="dash-action-btn delete-btn" type="button" @click="deleteStory(story.id)">Delete</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 2: Packages & Pricing -->
      <div v-if="activeTab === 'packages'" class="dash-card">
        <h3 class="text-base font-black mb-1">Lesson Packages & Pricing</h3>
        <p class="text-xs text-gray-500 mb-4">Easily update prices, hourly rates, and package descriptions.</p>

        <!-- Edit modal / form -->
        <div v-if="editingPackage" class="mb-6 p-4 bg-pink-50 border border-pink-200 rounded-xl">
          <h4 class="text-sm font-black text-pink-700 mb-2">Edit: {{ editingPackage.name }}</h4>
          <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label class="block text-xs font-bold mb-1">Name (EN)</label>
              <input v-model="editingPackage.name" class="dash-input" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Name (PL)</label>
              <input v-model="editingPackage.name_pl" class="dash-input" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Price (£ GBP)</label>
              <input v-model="editingPackage.price" type="number" step="0.5" class="dash-input" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Unit</label>
              <input v-model="editingPackage.unit" class="dash-input" placeholder="per hour" />
            </div>
          </div>
          <div class="mt-3">
            <label class="block text-xs font-bold mb-1">Description</label>
            <textarea v-model="editingPackage.description" rows="2" class="dash-input"></textarea>
          </div>
          <div class="flex gap-2 mt-3">
            <button class="button button-primary button-small" type="button" @click="savePackage">Save Changes</button>
            <button class="button button-outline button-small" type="button" @click="editingPackage = null">Cancel</button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div v-for="pkg in packages" :key="pkg.id" class="p-4 border rounded-xl bg-white shadow-sm flex flex-col justify-between">
            <div>
              <div class="text-2xl mb-1">{{ pkg.icon || '👩‍🏫' }}</div>
              <h4 class="text-sm font-black">{{ pkg.name }}</h4>
              <p class="text-xs text-gray-500 mt-1 line-clamp-2">{{ pkg.description }}</p>
              <div class="text-xl font-black text-pink-600 mt-2">
                £{{ Number(pkg.price).toFixed(0) }} <small class="text-gray-500 text-xs">{{ pkg.unit }}</small>
              </div>
            </div>
            <button class="button button-outline button-tiny mt-4 w-full" type="button" @click="startEditPackage(pkg)">
              ✏️ Edit Pricing & Details
            </button>
          </div>
        </div>
      </div>

      <!-- TAB 3: Bookings & Consultations -->
      <div v-if="activeTab === 'bookings'" class="dash-card">
        <h3 class="text-base font-black mb-1">Free Consultations & Trial Bookings</h3>
        <p class="text-xs text-gray-500 mb-4">Review incoming student booking requests and update statuses.</p>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs border-collapse">
            <thead>
              <tr class="border-b bg-gray-50">
                <th class="p-3 font-bold">Student Name</th>
                <th class="p-3 font-bold">Email & Phone</th>
                <th class="p-3 font-bold">Date & Time</th>
                <th class="p-3 font-bold">Platform</th>
                <th class="p-3 font-bold">Level / Goal</th>
                <th class="p-3 font-bold">Status</th>
                <th class="p-3 font-bold">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="b in bookings" :key="b.id" class="border-b hover:bg-gray-50">
                <td class="p-3 font-black text-ink">{{ b.student_name }}</td>
                <td class="p-3">
                  <div>{{ b.student_email }}</div>
                  <div class="text-gray-400">{{ b.student_phone || 'No phone' }}</div>
                </td>
                <td class="p-3">
                  <div class="font-bold">{{ b.booking_date }}</div>
                  <div class="text-pink-600">{{ b.time_slot }} ({{ b.timezone }})</div>
                </td>
                <td class="p-3 uppercase font-bold">{{ b.platform }}</td>
                <td class="p-3">
                  <div>{{ b.english_level }}</div>
                  <small class="text-gray-500">{{ b.notes }}</small>
                </td>
                <td class="p-3">
                  <span
                    class="status-pill"
                    :class="b.status"
                  >
                    {{ b.status?.toUpperCase() }}
                  </span>
                </td>
                <td class="p-3">
                  <select
                    :value="b.status"
                    class="p-1 border rounded text-xs font-bold"
                    @change="updateBookingStatus(b, $event.target.value)"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- TAB 4: Student Reviews Moderator -->
      <div v-if="activeTab === 'comments'" class="dash-card">
        <h3 class="text-base font-black mb-1">Student Comments & Reviews Moderation</h3>
        <p class="text-xs text-gray-500 mb-4">Moderate reviews posted on Home and Category/Detail pages.</p>

        <div class="grid gap-3">
          <div
            v-for="c in comments"
            :key="c.id"
            class="p-4 border rounded-xl flex items-start gap-4"
            :class="c.is_approved ? 'bg-white' : 'bg-red-50 border-red-200'"
          >
            <div class="w-9 h-9 rounded-full bg-yellow-300 font-black grid place-items-center">
              {{ c.name.charAt(0) }}
            </div>
            <div class="flex-1">
              <div class="flex items-center gap-2">
                <strong>{{ c.name }}</strong>
                <span class="text-yellow-500 text-xs">{{ '★'.repeat(c.rating || 5) }}</span>
                <span class="text-xs text-gray-400">Page: {{ c.commentable_type }}</span>
                <span v-if="!c.is_approved" class="text-xs bg-red-200 text-red-800 px-2 py-0.5 rounded font-bold">Unapproved</span>
              </div>
              <p class="text-xs text-gray-700 mt-1">{{ c.content }}</p>
            </div>
            <div class="flex items-center gap-2">
              <button
                class="dash-action-btn"
                type="button"
                @click="toggleCommentApproval(c)"
              >
                {{ c.is_approved ? 'Hide / Unapprove' : 'Approve' }}
              </button>
              <button
                class="dash-action-btn delete-btn"
                type="button"
                @click="deleteComment(c.id)"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 5: SEO Meta Manager -->
      <div v-if="activeTab === 'seo'" class="dash-card">
        <div class="flex justify-between items-center mb-4">
          <div>
            <h3 class="text-base font-black mb-1">SEO Meta Tags Manager</h3>
            <p class="text-xs text-gray-500">Edit page titles, meta descriptions and OpenGraph tags for search engines & social previews.</p>
          </div>

          <div class="flex items-center gap-2">
            <label class="text-xs font-bold text-gray-700">Select Page:</label>
            <select v-model="selectedSeoKey" class="dash-input w-48" @change="onSelectSeoPage">
              <option value="home">Home (Start)</option>
              <option value="about">About Me (O Mnie)</option>
              <option value="services">Services & Packages</option>
              <option value="booking">Booking / Trial</option>
              <option value="contact">Contact</option>
              <option value="category-conversational">Category: Conversational</option>
              <option value="category-business">Category: Business English</option>
              <option value="category-grammar">Category: Grammar & False Friends</option>
              <option value="category-listening">Category: Listening Hub</option>
            </select>
          </div>
        </div>

        <form class="grid gap-3" @submit.prevent="saveSeo">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold mb-1">Meta Title (English) *</label>
              <input v-model="currentSeo.meta_title" type="text" class="dash-input" required />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Meta Title (Polish) *</label>
              <input v-model="currentSeo.meta_title_pl" type="text" class="dash-input" />
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold mb-1">Meta Description (English) *</label>
              <textarea v-model="currentSeo.meta_description" rows="3" class="dash-input" required></textarea>
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Meta Description (Polish) *</label>
              <textarea v-model="currentSeo.meta_description_pl" rows="3" class="dash-input"></textarea>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold mb-1">Keywords (Comma separated)</label>
              <input v-model="currentSeo.keywords" type="text" class="dash-input" placeholder="english coach, nauka angielskiego" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">OpenGraph Social Share Image URL</label>
              <input v-model="currentSeo.og_image" type="text" class="dash-input" placeholder="https://..." />
            </div>
          </div>

          <button class="button button-primary button-small w-48 mt-2" type="submit">
            Save SEO Meta Tags 💾
          </button>
        </form>
      </div>

      <!-- TAB 6: Analytics & Payment Configuration -->
      <div v-if="activeTab === 'analytics'" class="dash-card">
        <h3 class="text-base font-black mb-1">Marketing Analytics & Payment Gateway Settings</h3>
        <p class="text-xs text-gray-500 mb-4">Connect Facebook Pixel, Google Analytics (GA4), PayPal Client ID and Stripe keys.</p>

        <form class="grid grid-cols-1 md:grid-cols-2 gap-4" @submit.prevent="saveSettings">
          <div>
            <label class="block text-xs font-bold mb-1">Facebook / Meta Pixel ID</label>
            <input v-model="settingsForm.facebook_pixel_id" type="text" class="dash-input" placeholder="e.g. 123456789012345" />
            <small class="text-gray-400 text-xs">Used for tracking booking and checkout events on Meta Ads.</small>
          </div>

          <div>
            <label class="block text-xs font-bold mb-1">Google Analytics 4 (GA4 Measurement ID)</label>
            <input v-model="settingsForm.google_analytics_id" type="text" class="dash-input" placeholder="e.g. G-XXXXXXX" />
            <small class="text-gray-400 text-xs">Real-time visitor and page-view tracking.</small>
          </div>

          <div>
            <label class="block text-xs font-bold mb-1">PayPal Client ID</label>
            <input v-model="settingsForm.paypal_client_id" type="text" class="dash-input" placeholder="sb-demo-client-id or live" />
          </div>

          <div>
            <label class="block text-xs font-bold mb-1">Stripe Publishable Key</label>
            <input v-model="settingsForm.stripe_public_key" type="text" class="dash-input" placeholder="pk_test_..." />
          </div>

          <div class="col-span-full">
            <button class="button button-primary button-small" type="submit">
              Save Marketing & Payment Keys 🔒
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dash-hero-card {
  background: white;
  border: 1px solid #f0e5ed;
  border-radius: 24px;
  padding: 26px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.03);
}

.dash-badge {
  background: #fff0f8;
  color: #f20b83;
  font-size: 11px;
  font-weight: 900;
  padding: 4px 12px;
  border-radius: 20px;
}

.stat-mini-card {
  background: #faf7f9;
  border: 1px solid #f0e5ed;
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
  padding: 10px 14px;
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
</style>
