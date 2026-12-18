<script setup>
import { watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
import MobileQuickBar from './components/MobileQuickBar.vue'
import CookieConsentBanner from './components/CookieConsentBanner.vue'
import { loadCrispIfConsented, consentState } from './utils/cookieConsent'

const route = useRoute()
let lastCrispState = null

function syncCrispVisibility() {
  if (typeof window === 'undefined' || !consentState.value.chat) return
  let shouldShow = true
  if (route.path.startsWith('/admin')) {
    shouldShow = false
  } else if (route.path === '/') {
    shouldShow = (window.scrollY || 0) >= Math.max(320, window.innerHeight * 0.65)
  }

  if (shouldShow !== lastCrispState) {
    lastCrispState = shouldShow
    if (window.$crisp && typeof window.$crisp.push === 'function') {
      window.$crisp.push(['do', shouldShow ? 'chat:show' : 'chat:hide'])
    }
  }
}

watch(() => route.path, syncCrispVisibility)

onMounted(() => {
  loadCrispIfConsented(syncCrispVisibility)
  syncCrispVisibility()
  window.addEventListener('scroll', syncCrispVisibility, { passive: true })
  window.addEventListener('resize', syncCrispVisibility, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', syncCrispVisibility)
  window.removeEventListener('resize', syncCrispVisibility)
})
</script>

<template>
  <div class="min-h-screen min-h-dvh overflow-x-clip flex flex-col bg-brand-cream">
    <AppHeader />
    <main class="flex-1 min-h-screen">
      <RouterView />
    </main>
    <AppFooter />
    <MobileQuickBar v-if="!route.path.startsWith('/admin')" />
    <CookieConsentBanner />
  </div>
</template>
