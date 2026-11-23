<script setup>
import { ref } from 'vue'
import { navLinks, siteContent } from '../data/home'

const menuOpen = ref(false)
const language = ref('EN')
const toggleLanguage = () => { language.value = language.value === 'EN' ? 'PL' : 'EN' }
</script>

<template>
  <header class="site-header">
    <a class="brand" href="#home" aria-label="English Coach home">
      <span>English</span><strong>Coach<span class="brand-dot">.</span></strong>
    </a>
    <button class="mobile-menu" type="button" aria-label="Toggle navigation" @click="menuOpen = !menuOpen">☰</button>
    <nav class="main-nav" :class="{ 'nav-open': menuOpen }">
      <a v-for="link in navLinks" :key="link.href" :href="link.href" @click="menuOpen = false">{{ link.label }}</a>
    </nav>
    <div class="header-actions">
      <button class="language-switch" type="button" @click="toggleLanguage"><span>🇬🇧</span> {{ language }} <span class="language-divider">|</span> 🇵🇱 {{ language === 'EN' ? 'PL' : 'EN' }}</button>
      <a class="button button-primary button-small" href="#booking">Book a lesson <span>↗</span></a>
    </div>
  </header>
</template>
