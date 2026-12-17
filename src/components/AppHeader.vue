<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { Menu, X, ArrowRight } from 'lucide-vue-next'
import { siteConfig } from '../data/siteConfig'

const mobileOpen = ref(false)
const isScrolled = ref(false)
const scrollProgress = ref(0)
let raf = 0

function updateScroll() {
  const y = window.scrollY || 0
  isScrolled.value = y > 36
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight
  scrollProgress.value = maxScroll > 0 ? Math.min(100, Math.max(0, (y / maxScroll) * 100)) : 0
}

function onScroll() {
  cancelAnimationFrame(raf)
  raf = requestAnimationFrame(updateScroll)
}

onMounted(() => {
  updateScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onUnmounted(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <header class="fixed top-3 inset-x-0 z-50 px-3 sm:px-6 pointer-events-none">
    <div
      class="relative mx-auto pointer-events-auto backdrop-blur-[20px] flex items-center justify-between gap-4 text-brand-navy transition-all duration-500 ease-out"
      :class="
        isScrolled
          ? 'max-w-6xl rounded-full h-16 px-5 sm:px-6 bg-white/90 border border-brand-pink/35 ring-4 ring-brand-navy/10 shadow-[0_18px_45px_-12px_rgba(65,4,131,0.42)]'
          : 'max-w-7xl rounded-2xl h-20 px-4 sm:px-7 bg-white/95 border border-brand-lavender/40 shadow-xl'
      "
    >
      <RouterLink to="/" class="flex items-center shrink-0" @click="mobileOpen = false">
        <img
          src="/images/rezolibri-logo.svg"
          alt="Logo Rézolibri"
          width="155"
          height="36"
          fetchpriority="high"
          decoding="async"
          class="w-auto object-contain transition-all duration-300"
          :class="isScrolled ? 'h-7 sm:h-8' : 'h-8 sm:h-9'"
        />
      </RouterLink>

      <nav class="hidden lg:flex items-center gap-5 xl:gap-7" aria-label="Navigation principale">
        <RouterLink
          v-for="item in siteConfig.navigation"
          :key="item.to"
          :to="item.to"
          class="relative whitespace-nowrap text-xs xl:text-sm font-bold uppercase tracking-wide text-brand-navy/85 hover:text-brand-pink transition-colors py-2"
          active-class="text-brand-pink after:content-[''] after:absolute after:left-0 after:right-0 after:-bottom-2 after:h-[3px] after:rounded-full after:bg-brand-pink"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="hidden lg:flex items-center gap-2.5 shrink-0">
        <RouterLink
          to="/simulateur?src=header"
          class="inline-flex items-center justify-center whitespace-nowrap px-4 sm:px-5 rounded-full border-2 border-brand-navy/25 text-brand-navy hover:border-brand-navy hover:bg-brand-soft text-xs xl:text-sm font-extrabold transition-all"
          :class="isScrolled ? 'min-h-[40px]' : 'min-h-[44px]'"
        >
          Simuler
        </RouterLink>
        <RouterLink
          :to="siteConfig.ctaNav.to"
          class="btn-primary whitespace-nowrap transition-all"
          :class="isScrolled ? '!min-h-[40px] !px-4 !text-xs xl:!text-sm' : ''"
        >
          <span>{{ siteConfig.ctaNav.label }}</span>
          <ArrowRight class="w-4 h-4" />
        </RouterLink>
      </div>

      <button
        type="button"
        class="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-brand-lavender/50 text-brand-navy hover:bg-brand-soft"
        :aria-expanded="mobileOpen"
        aria-label="Ouvrir le menu"
        @click="mobileOpen = !mobileOpen"
      >
        <X v-if="mobileOpen" class="w-6 h-6" />
        <Menu v-else class="w-6 h-6" />
      </button>

      <!-- Barre de progression de lecture au scroll -->
      <div
        v-show="isScrolled"
        class="absolute bottom-0 left-7 right-7 h-[3px] rounded-full bg-brand-soft/60 overflow-hidden pointer-events-none"
      >
        <div
          class="h-full rounded-full bg-gradient-to-r from-brand-navy via-brand-pink to-brand-lime transition-all duration-150"
          :style="{ width: `${scrollProgress}%` }"
        />
      </div>
    </div>

    <div
      v-if="mobileOpen"
      class="lg:hidden max-w-7xl mx-auto mt-2 pointer-events-auto rounded-2xl bg-white/95 backdrop-blur-[18px] border border-brand-lavender/40 px-4 py-5 space-y-2 text-brand-navy shadow-2xl"
    >
      <RouterLink
        v-for="item in siteConfig.navigation"
        :key="item.to"
        :to="item.to"
        class="flex items-center min-h-[48px] px-4 rounded-xl font-bold uppercase text-sm text-brand-navy/90 hover:bg-brand-soft"
        @click="mobileOpen = false"
      >
        {{ item.label }}
      </RouterLink>
      <RouterLink
        to="/contact"
        class="flex items-center min-h-[48px] px-4 rounded-xl font-bold uppercase text-sm text-brand-navy/90 hover:bg-brand-soft"
        @click="mobileOpen = false"
      >
        Contact
      </RouterLink>
      <div class="pt-2 grid grid-cols-2 gap-2.5">
        <RouterLink
          to="/simulateur?src=header-mobile"
          class="inline-flex items-center justify-center min-h-[44px] px-4 rounded-full border-2 border-brand-navy/25 text-brand-navy font-extrabold text-sm w-full"
          @click="mobileOpen = false"
        >
          Simuler
        </RouterLink>
        <RouterLink
          :to="siteConfig.ctaNav.to"
          class="btn-primary w-full justify-center"
          @click="mobileOpen = false"
        >
          <span>{{ siteConfig.ctaNav.label }}</span>
        </RouterLink>
      </div>
    </div>
  </header>
</template>
