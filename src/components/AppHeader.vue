<script setup>
import { ref } from 'vue'
import { Menu, X, ArrowRight } from 'lucide-vue-next'
import { siteConfig } from '../data/siteConfig'

const mobileOpen = ref(false)
</script>

<template>
  <header class="fixed top-3 inset-x-0 z-50 px-3 sm:px-6 pointer-events-none">
    <div class="max-w-7xl mx-auto pointer-events-auto rounded-2xl bg-white/95 backdrop-blur-[18px] border border-brand-lavender/40 shadow-xl px-4 sm:px-7 h-20 flex items-center justify-between gap-4 text-brand-navy">
      <RouterLink to="/" class="flex items-center shrink-0" @click="mobileOpen = false">
        <img
          src="/images/rezolibri-logo.svg"
          alt="Logo Rézolibri"
          width="155"
          height="36"
          fetchpriority="high"
          decoding="async"
          class="h-8 sm:h-9 w-auto object-contain"
        />
      </RouterLink>

      <nav class="hidden lg:flex items-center gap-7" aria-label="Navigation principale">
        <RouterLink
          v-for="item in siteConfig.navigation"
          :key="item.to"
          :to="item.to"
          class="relative text-xs xl:text-sm font-bold uppercase tracking-wide text-brand-navy/85 hover:text-brand-pink transition-colors py-2"
          active-class="text-brand-pink after:content-[''] after:absolute after:left-0 after:right-0 after:-bottom-2 after:h-[3px] after:rounded-full after:bg-brand-pink"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="hidden lg:flex items-center gap-3">
        <RouterLink
          to="/simulateur?src=header"
          class="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full border-2 border-brand-navy/25 text-brand-navy hover:border-brand-navy hover:bg-brand-soft text-xs xl:text-sm font-extrabold transition-colors"
        >
          Simuler
        </RouterLink>
        <RouterLink :to="siteConfig.ctaNav.to" class="btn-primary">
          <span>{{ siteConfig.ctaNav.label }}</span>
          <ArrowRight class="w-4 h-4" />
        </RouterLink>
      </div>

      <button
        type="button"
        class="lg:hidden inline-flex items-center justify-center w-12 h-12 rounded-xl border border-brand-lavender/50 text-brand-navy hover:bg-brand-soft"
        :aria-expanded="mobileOpen"
        aria-label="Ouvrir le menu"
        @click="mobileOpen = !mobileOpen"
      >
        <X v-if="mobileOpen" class="w-6 h-6" />
        <Menu v-else class="w-6 h-6" />
      </button>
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
