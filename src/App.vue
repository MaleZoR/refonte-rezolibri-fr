<script setup>
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
import MobileQuickBar from './components/MobileQuickBar.vue'
</script>

<template>
  <div class="min-h-screen flex flex-col bg-brand-cream">
    <AppHeader />
    <main class="flex-1">
      <RouterView />
    </main>
    <AppFooter />
    <MobileQuickBar />
  </div>
</template>
