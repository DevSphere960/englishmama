<script setup>
import SiteHeader from '../components/SiteHeader.vue';
import HeroBanner from '../components/HeroBanner.vue';
import InstagramStoriesBar from '../components/InstagramStoriesBar.vue';
import BenefitStrip from '../components/BenefitStrip.vue';
import LearningHub from '../components/LearningHub.vue';
import ServicesPackages from '../components/ServicesPackages.vue';
import BookingBanner from '../components/BookingBanner.vue';
import TestimonialsComments from '../components/TestimonialsComments.vue';
import SiteFooter from '../components/SiteFooter.vue';
import CartDrawer from '../components/CartDrawer.vue';
import WhatsAppBubble from '../components/WhatsAppBubble.vue';
import SeoHead from '../components/SeoHead.vue';

import '../../css/english-coach.css';

defineProps({
  stories: {
    type: Array,
    default: () => [],
  },
  packages: {
    type: Array,
    default: () => [],
  },
  learningTabs: {
    type: Array,
    default: () => [],
  },
  comments: {
    type: Array,
    default: () => [],
  },
  seo: {
    type: Object,
    default: () => null,
  },
  settings: {
    type: Object,
    default: () => ({}),
  },
});
</script>

<template>
  <SeoHead :seo="seo" />

  <div class="english-coach-page">
    <SiteHeader />

    <main>
      <!-- Hero with Coach Introduction, UK/PL Stickers, Intro Video Modal -->
      <HeroBanner :content="settings" />

      <!-- Instagram Round Stories Carousel (Video & PDF, Trending badges) -->
      <div class="section-wrap">
        <InstagramStoriesBar :stories="stories" />
      </div>

      <!-- High-Energy Benefits tailored for Polish Students -->
      <BenefitStrip />

      <!-- Interactive Learning Hub with Free PDFs & Audio -->
      <LearningHub :tabs="learningTabs" />

      <!-- Services & Packages with Add-to-Cart Filter (Level, Category, Price) -->
      <ServicesPackages :packages="packages" />

      <!-- Booking Free Consultation Call-to-Action -->
      <BookingBanner :content="settings" />

      <!-- Student Reviews & Live Interactive Comment Section -->
      <TestimonialsComments :initial-comments="comments" commentable-type="home" />
    </main>

    <!-- Global Cart Slide-over Drawer with PayPal & Stripe Checkout -->
    <CartDrawer />

    <!-- Floating WhatsApp Direct Chat Widget -->
    <WhatsAppBubble />

    <SiteFooter />
  </div>
</template>
