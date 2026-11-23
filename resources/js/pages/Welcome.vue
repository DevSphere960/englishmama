<script setup>
import SiteHeader from '../components/SiteHeader.vue'
import HeroBanner from '../components/HeroBanner.vue'
import TrendingShorts from '../components/TrendingShorts.vue'
import BenefitStrip from '../components/BenefitStrip.vue'
import LearningHub from '../components/LearningHub.vue'
import ServicesPackages from '../components/ServicesPackages.vue'
import BookingBanner from '../components/BookingBanner.vue'
import TestimonialsComments from '../components/TestimonialsComments.vue'
import SiteFooter from '../components/SiteFooter.vue'
import {
  siteContent, shorts, benefits, learningTabs, packages, testimonials, initialComments,
} from '../data/home'
import '../../css/english-coach.css'
</script>

<template>
  <div class="english-coach-page">
    <SiteHeader />
    <main>
      <HeroBanner :content="siteContent" />
      <TrendingShorts :videos="shorts" />
      <BenefitStrip :benefits="benefits" />
      <LearningHub :tabs="learningTabs" />
      <ServicesPackages :packages="packages" />
      <BookingBanner :content="siteContent" />
      <TestimonialsComments :testimonials="testimonials" :initial-comments="initialComments" />
    </main>
    <SiteFooter />
  </div>
</template>
