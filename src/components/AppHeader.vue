<script setup>
import { ref } from 'vue'
import { Menu, X, ArrowRight } from 'lucide-vue-next'
import { siteConfig } from '../data/siteConfig'

const mobileOpen = ref(false)
</script>

<template>
  <header class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
      <RouterLink to="/" class="flex items-center gap-3 shrink-0 group" @click="mobileOpen = false">
        <img src="/favicon.png" alt="Logo Rézolibri" class="w-10 h-10 rounded-xl object-contain" />
        <div class="leading-tight">
          <span class="text-xl font-extrabold tracking-tight text-brand-navy group-hover:text-brand-electric transition-colors">
            Rézolibri
          </span>
          <span class="block text-[11px] font-semibold text-brand-cyan tracking-wide uppercase">
            Réseau de recrutement
          </span>
        </div>
      </RouterLink>

      <nav class="hidden lg:flex items-center gap-7" aria-label="Navigation principale">
        <RouterLink
          v-for="item in siteConfig.navigation"
          :key="item.to"
          :to="item.to"
          class="text-sm font-bold text-slate-700 hover:text-brand-royal transition-colors"
          active-class="text-brand-royal"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="hidden lg:flex items-center gap-3">
        <RouterLink to="/contact" class="text-sm font-bold text-slate-600 hover:text-brand-navy px-3 py-2">
          Contact
        </RouterLink>
        <RouterLink :to="siteConfig.ctaNav.to" class="btn-primary text-sm py-2.5 px-5">
          <span>{{ siteConfig.ctaNav.label }}</span>
          <ArrowRight class="w-4 h-4" />
        </RouterLink>
      </div>

      <button
        type="button"
        class="lg:hidden inline-flex items-center justify-center w-12 h-12 rounded-xl border border-slate-200 text-brand-navy hover:bg-slate-100"
        :aria-expanded="mobileOpen"
        aria-label="Ouvrir le menu"
        @click="mobileOpen = !mobileOpen"
      >
        <X v-if="mobileOpen" class="w-6 h-6" />
        <Menu v-else class="w-6 h-6" />
      </button>
    </div>

    <div v-if="mobileOpen" class="lg:hidden border-t border-slate-200 bg-white px-4 py-5 space-y-2">
      <RouterLink
        v-for="item in siteConfig.navigation"
        :key="item.to"
        :to="item.to"
        class="flex items-center min-h-[48px] px-4 rounded-xl font-bold text-slate-800 hover:bg-brand-royal/5 hover:text-brand-royal"
        @click="mobileOpen = false"
      >
        {{ item.label }}
      </RouterLink>
      <RouterLink
        to="/contact"
        class="flex items-center min-h-[48px] px-4 rounded-xl font-bold text-slate-800 hover:bg-brand-royal/5"
        @click="mobileOpen = false"
      >
        Contact
      </RouterLink>
      <RouterLink
        :to="siteConfig.ctaNav.to"
        class="btn-primary w-full justify-center mt-3"
        @click="mobileOpen = false"
      >
        <span>{{ siteConfig.ctaNav.label }}</span>
        <ArrowRight class="w-4 h-4" />
      </RouterLink>
    </div>
  </header>
</template>
