<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Menu, X, ArrowRight } from 'lucide-vue-next'
import { siteConfig } from '../data/siteConfig'

const mobileOpen = ref(false)
const morph = ref(0)
const scrollProgress = ref(0)

let targetMorph = 0
let raf = 0
let reducedMotion = false

const lerp = (a, b, t) => a + (b - a) * t
const lerpChannel = (a, b, t) => Math.round(lerp(a, b, t))

function tick() {
  if (reducedMotion) {
    morph.value = targetMorph
    raf = 0
    return
  }
  const diff = targetMorph - morph.value
  if (Math.abs(diff) < 0.002) {
    morph.value = targetMorph
    raf = 0
    return
  }
  morph.value += diff * 0.16
  raf = requestAnimationFrame(tick)
}

function updateScroll() {
  const y = window.scrollY || 0
  targetMorph = Math.min(1, Math.max(0, y / 180))
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight
  scrollProgress.value = maxScroll > 0 ? Math.min(100, Math.max(0, (y / maxScroll) * 100)) : 0
  if (!raf) raf = requestAnimationFrame(tick)
}

onMounted(() => {
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  updateScroll()
  window.addEventListener('scroll', updateScroll, { passive: true })
})

onUnmounted(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('scroll', updateScroll)
})

const barStyle = computed(() => {
  const t = morph.value
  const bgR = lerpChannel(255, 65, t)
  const bgG = lerpChannel(255, 4, t)
  const bgB = lerpChannel(255, 131, t)
  const bgA = lerp(0.96, 0.88, t).toFixed(3)

  const brR = lerpChannel(196, 255, t)
  const brG = lerpChannel(159, 77, t)
  const brB = lerpChannel(255, 191, t)
  const brA = lerp(0.45, 0.38, t).toFixed(3)

  const txtR = lerpChannel(65, 255, t)
  const txtG = lerpChannel(4, 255, t)
  const txtB = lerpChannel(131, 255, t)

  const shadowA = lerp(0.14, 0.42, t).toFixed(3)

  return {
    backgroundColor: `rgba(${bgR}, ${bgG}, ${bgB}, ${bgA})`,
    borderColor: `rgba(${brR}, ${brG}, ${brB}, ${brA})`,
    color: `rgb(${txtR}, ${txtG}, ${txtB})`,
    height: `${lerp(80, 64, t).toFixed(1)}px`,
    maxWidth: `${lerp(1280, 1152, t).toFixed(0)}px`,
    borderRadius: `${lerp(16, 40, t).toFixed(1)}px`,
    boxShadow: `0 18px 42px -12px rgba(65, 4, 131, ${shadowA})`,
  }
})

const simulerBtnStyle = computed(() => {
  const t = morph.value
  const brR = lerpChannel(65, 169, t)
  const brG = lerpChannel(4, 254, t)
  const brB = lerpChannel(131, 0, t)
  const brA = lerp(0.28, 0.72, t).toFixed(3)

  const txtR = lerpChannel(65, 255, t)
  const txtG = lerpChannel(4, 255, t)
  const txtB = lerpChannel(131, 255, t)

  return {
    borderColor: `rgba(${brR}, ${brG}, ${brB}, ${brA})`,
    color: `rgb(${txtR}, ${txtG}, ${txtB})`,
    minHeight: `${lerp(44, 40, t).toFixed(1)}px`,
  }
})

const burgerStyle = computed(() => {
  const t = morph.value
  const c = `${lerpChannel(65, 255, t)}, ${lerpChannel(4, 255, t)}, ${lerpChannel(131, 255, t)}`
  return {
    borderColor: `rgba(${c}, 0.32)`,
    color: `rgb(${c})`,
  }
})
</script>

<template>
  <header class="fixed top-3 inset-x-0 z-50 px-3 sm:px-6 pointer-events-none">
    <div
      class="relative mx-auto pointer-events-auto backdrop-blur-[20px] border px-4 sm:px-7 flex items-center justify-between gap-4 will-change-transform"
      :style="barStyle"
    >
      <RouterLink to="/" class="relative flex items-center shrink-0 h-8 sm:h-9" @click="mobileOpen = false">
        <img
          src="/images/rezolibri-logo.svg"
          alt="Logo Rézolibri"
          width="155"
          height="36"
          fetchpriority="high"
          decoding="async"
          class="h-8 sm:h-9 w-auto object-contain"
          :style="{ opacity: (1 - morph).toFixed(3) }"
        />
        <img
          src="/images/rezolibri-logo-footer.svg"
          alt=""
          aria-hidden="true"
          width="155"
          height="36"
          decoding="async"
          class="absolute inset-0 h-8 sm:h-9 w-auto object-contain pointer-events-none"
          :style="{ opacity: morph.toFixed(3) }"
        />
      </RouterLink>

      <nav class="hidden lg:flex items-center gap-5 xl:gap-7" aria-label="Navigation principale">
        <RouterLink
          v-for="item in siteConfig.navigation"
          :key="item.to"
          :to="item.to"
          class="relative whitespace-nowrap text-xs xl:text-sm font-bold uppercase tracking-wide opacity-90 hover:opacity-100 hover:text-brand-pink transition-opacity py-2"
          active-class="!opacity-100 text-brand-pink after:content-[''] after:absolute after:left-0 after:right-0 after:-bottom-2 after:h-[3px] after:rounded-full after:bg-brand-pink"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="hidden lg:flex items-center gap-2.5 shrink-0">
        <RouterLink
          to="/simulateur?src=header"
          class="inline-flex items-center justify-center whitespace-nowrap px-4 sm:px-5 rounded-full border-2 text-xs xl:text-sm font-extrabold hover:bg-white/10"
          :style="simulerBtnStyle"
        >
          Simuler
        </RouterLink>
        <RouterLink
          :to="siteConfig.ctaNav.to"
          class="btn-primary whitespace-nowrap"
          :style="{ minHeight: `${lerp(48, 42, morph).toFixed(1)}px` }"
        >
          <span>{{ siteConfig.ctaNav.label }}</span>
          <ArrowRight class="w-4 h-4" />
        </RouterLink>
      </div>

      <button
        type="button"
        class="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border hover:bg-white/10"
        :style="burgerStyle"
        :aria-expanded="mobileOpen"
        aria-label="Ouvrir le menu"
        @click="mobileOpen = !mobileOpen"
      >
        <X v-if="mobileOpen" class="w-6 h-6" />
        <Menu v-else class="w-6 h-6" />
      </button>

      <!-- Barre de progression de lecture continue -->
      <div
        class="absolute bottom-0 left-7 right-7 h-[3px] rounded-full bg-white/15 overflow-hidden pointer-events-none"
        :style="{ opacity: morph.toFixed(3) }"
      >
        <div
          class="h-full rounded-full bg-gradient-to-r from-brand-lime via-brand-pink to-brand-pinkLight"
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
