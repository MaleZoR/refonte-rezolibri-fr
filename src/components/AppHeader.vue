<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { Menu, X, ArrowRight, ChevronRight, Sparkles } from 'lucide-vue-next'
import { siteConfig } from '../data/siteConfig'

const route = useRoute()
const mobileOpen = ref(false)
const headerRevealed = ref(route.path !== '/')
const morph = ref(0)
const scrollProgress = ref(0)
const viewportWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1440)
const hoverPill = ref({ left: 0, width: 0, height: 36, visible: false })

let targetMorph = 0
let raf = 0
let revealTimer = null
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
  if (!headerRevealed.value && y > 10) {
    clearTimeout(revealTimer)
    headerRevealed.value = true
  }
  targetMorph = Math.min(1, Math.max(0, y / 180))
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight
  scrollProgress.value = maxScroll > 0 ? Math.min(100, Math.max(0, (y / maxScroll) * 100)) : 0
  if (!raf) raf = requestAnimationFrame(tick)
}

function onResize() {
  viewportWidth.value = window.innerWidth || 1440
  updateScroll()
}

watch(
  () => route.path,
  (path) => {
    if (path !== '/') {
      clearTimeout(revealTimer)
      headerRevealed.value = true
    }
  }
)

onMounted(() => {
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  viewportWidth.value = window.innerWidth || 1440
  if (reducedMotion || route.path !== '/' || (window.scrollY || 0) > 20) {
    headerRevealed.value = true
  } else {
    revealTimer = setTimeout(() => {
      headerRevealed.value = true
    }, 2000)
  }
  updateScroll()
  window.addEventListener('scroll', updateScroll, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })
})

onUnmounted(() => {
  clearTimeout(revealTimer)
  cancelAnimationFrame(raf)
  window.removeEventListener('scroll', updateScroll)
  window.removeEventListener('resize', onResize)
})

function onItemEnter(e) {
  const el = e.currentTarget
  if (!el) return
  hoverPill.value = {
    left: el.offsetLeft,
    width: el.offsetWidth,
    height: el.offsetHeight,
    visible: true,
  }
}

function clearHover() {
  hoverPill.value = { ...hoverPill.value, visible: false }
}

const headerWrapperStyle = computed(() => {
  const t = morph.value
  const pad = viewportWidth.value < 640 ? lerp(12, 0, t) : lerp(24, 0, t)
  return {
    top: `calc(${lerp(12, 0, t).toFixed(1)}px + env(safe-area-inset-top, 0px))`,
    paddingLeft: `${pad.toFixed(1)}px`,
    paddingRight: `${pad.toFixed(1)}px`,
    transform: headerRevealed.value ? 'translate3d(0, 0, 0)' : 'translate3d(0, -140%, 0)',
    opacity: headerRevealed.value ? 1 : 0,
    transition: 'transform 750ms cubic-bezier(0.22, 1, 0.36, 1), opacity 550ms ease-out',
  }
})

const barStyle = computed(() => {
  const t = morph.value
  const bgR = lerpChannel(255, 65, t)
  const bgG = lerpChannel(255, 4, t)
  const bgB = lerpChannel(255, 131, t)
  const bgA = lerp(0.96, 0.9, t).toFixed(3)

  const brR = lerpChannel(196, 255, t)
  const brG = lerpChannel(159, 77, t)
  const brB = lerpChannel(255, 191, t)
  const brA = lerp(0.45, 0.35, t).toFixed(3)

  const txtR = lerpChannel(65, 255, t)
  const txtG = lerpChannel(4, 255, t)
  const txtB = lerpChannel(131, 255, t)

  const vw = viewportWidth.value
  const startMax = Math.min(1280, vw)
  const shadowA = lerp(0.14, 0.42, t).toFixed(3)

  return {
    backgroundColor: `rgba(${bgR}, ${bgG}, ${bgB}, ${bgA})`,
    borderColor: `rgba(${brR}, ${brG}, ${brB}, ${brA})`,
    borderTopWidth: t > 0.96 ? '0px' : '1px',
    borderLeftWidth: t > 0.96 ? '0px' : '1px',
    borderRightWidth: t > 0.96 ? '0px' : '1px',
    borderBottomWidth: '1px',
    color: `rgb(${txtR}, ${txtG}, ${txtB})`,
    height: `${lerp(80, 66, t).toFixed(1)}px`,
    maxWidth: `${lerp(startMax, vw, t).toFixed(0)}px`,
    borderRadius: `${lerp(16, 0, t).toFixed(1)}px`,
    boxShadow: `0 18px 42px -12px rgba(65, 4, 131, ${shadowA})`,
  }
})

const hoverPillStyle = computed(() => {
  const t = morph.value
  const p = hoverPill.value
  return {
    transform: `translate3d(${p.left}px, -50%, 0)`,
    width: `${p.width}px`,
    height: `${p.height}px`,
    opacity: p.visible ? 1 : 0,
    background:
      t > 0.5
        ? 'linear-gradient(90deg, rgba(255, 77, 191, 0.34), rgba(169, 254, 0, 0.26))'
        : 'rgba(255, 77, 191, 0.13)',
    border: t > 0.5 ? '1px solid rgba(169, 254, 0, 0.42)' : '1px solid rgba(255, 77, 191, 0.3)',
    boxShadow: t > 0.5 ? '0 0 20px rgba(255, 77, 191, 0.32)' : '0 4px 12px rgba(65, 4, 131, 0.08)',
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
  <header class="fixed inset-x-0 z-50 pointer-events-none" :style="headerWrapperStyle">
    <div
      class="relative mx-auto w-full backdrop-blur-[20px] flex items-center will-change-transform"
      :class="headerRevealed ? 'pointer-events-auto' : 'pointer-events-none'"
      :style="barStyle"
    >
      <div class="max-w-7xl mx-auto w-full px-4 sm:px-7 flex items-center justify-between gap-4">
        <RouterLink to="/" class="relative flex items-center shrink-0 min-h-[44px] py-1" @click="mobileOpen = false">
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
            class="absolute left-0 top-1/2 -translate-y-1/2 h-8 sm:h-9 w-auto object-contain pointer-events-none"
            :style="{ opacity: morph.toFixed(3) }"
          />
        </RouterLink>

        <nav
          class="hidden lg:flex relative items-center gap-1 xl:gap-2"
          aria-label="Navigation principale"
          @mouseleave="clearHover"
        >
          <span
            class="pointer-events-none absolute top-1/2 left-0 rounded-full transition-all duration-300 ease-out"
            :style="hoverPillStyle"
          />
          <RouterLink
            v-for="item in siteConfig.navigation"
            :key="item.to"
            :to="item.to"
            class="relative z-10 inline-flex items-center justify-center leading-none whitespace-nowrap px-3.5 py-2.5 rounded-full text-xs xl:text-sm font-bold uppercase tracking-wide opacity-90 hover:opacity-100 transition-opacity duration-200"
            active-class="!opacity-100 text-brand-pink after:content-[''] after:absolute after:left-3.5 after:right-3.5 after:bottom-0.5 after:h-[2.5px] after:rounded-full after:bg-brand-pink"
            @mouseenter="onItemEnter"
          >
            {{ item.label }}
          </RouterLink>
        </nav>

        <div class="hidden lg:flex items-center gap-2.5 shrink-0">
          <RouterLink
            to="/simulateur?src=header"
            class="inline-flex items-center justify-center whitespace-nowrap px-4 sm:px-5 rounded-full border-2 text-xs xl:text-sm font-extrabold hover:scale-[1.03] hover:bg-white/10 transition-transform duration-200"
            :style="simulerBtnStyle"
          >
            Simuler
          </RouterLink>
          <RouterLink
            :to="siteConfig.ctaNav.to"
            class="btn-primary whitespace-nowrap hover:scale-[1.03] transition-transform duration-200"
            :style="{ minHeight: `${lerp(48, 42, morph).toFixed(1)}px` }"
          >
            <span>{{ siteConfig.ctaNav.label }}</span>
            <ArrowRight class="w-4 h-4" />
          </RouterLink>
        </div>

        <button
          type="button"
          class="lg:hidden inline-flex items-center justify-center w-12 h-12 rounded-xl border hover:bg-white/10 active:scale-95 transition-transform"
          :style="burgerStyle"
          :aria-expanded="mobileOpen"
          aria-label="Ouvrir le menu"
          @click="mobileOpen = !mobileOpen"
        >
          <X v-if="mobileOpen" class="w-6 h-6" />
          <Menu v-else class="w-6 h-6" />
        </button>
      </div>

      <!-- Barre de progression de lecture pleine largeur -->
      <div
        class="absolute bottom-0 inset-x-0 h-[3px] bg-white/15 overflow-hidden pointer-events-none"
        :style="{ opacity: morph.toFixed(3) }"
      >
        <div
          class="h-full bg-gradient-to-r from-brand-lime via-brand-pink to-brand-pinkLight"
          :style="{ width: `${scrollProgress}%` }"
        />
      </div>
    </div>

    <div
      v-if="mobileOpen"
      class="lg:hidden fixed inset-0 bg-brand-navy/55 backdrop-blur-sm z-[-1] pointer-events-auto"
      aria-hidden="true"
      @click="mobileOpen = false"
    />

    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2 scale-[0.98]"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 -translate-y-2 scale-[0.98]"
    >
      <div
        v-if="mobileOpen"
        class="lg:hidden max-w-7xl mx-auto mt-2.5 pointer-events-auto rounded-3xl bg-white border border-brand-lavender/50 text-brand-navy shadow-2xl overflow-hidden max-h-[calc(100dvh-6.5rem)] overflow-y-auto overscroll-contain"
      >
        <nav class="divide-y divide-brand-soft/80 px-2 py-1.5" aria-label="Navigation mobile">
          <RouterLink
            v-for="item in siteConfig.navigation"
            :key="item.to"
            :to="item.to"
            class="flex items-center justify-between min-h-[50px] px-4 rounded-xl font-extrabold text-[15px] text-brand-navy hover:bg-brand-soft/60 transition-colors"
            active-class="bg-brand-soft text-brand-pink"
            @click="mobileOpen = false"
          >
            <span>{{ item.label }}</span>
            <ChevronRight class="w-4 h-4 text-brand-pink/70 shrink-0" />
          </RouterLink>
          <RouterLink
            to="/contact"
            class="flex items-center justify-between min-h-[50px] px-4 rounded-xl font-extrabold text-[15px] text-brand-navy hover:bg-brand-soft/60 transition-colors"
            active-class="bg-brand-soft text-brand-pink"
            @click="mobileOpen = false"
          >
            <span>Contact</span>
            <ChevronRight class="w-4 h-4 text-brand-pink/70 shrink-0" />
          </RouterLink>
        </nav>

        <div class="bg-brand-cream border-t border-brand-soft p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] space-y-2.5">
          <RouterLink
            :to="siteConfig.ctaNav.to"
            class="btn-primary w-full justify-center min-h-[48px] rounded-2xl whitespace-nowrap"
            @click="mobileOpen = false"
          >
            <span>{{ siteConfig.ctaNav.label }}</span>
            <ArrowRight class="w-4 h-4 shrink-0" />
          </RouterLink>
          <RouterLink
            to="/simulateur?src=header-mobile"
            class="w-full min-h-[48px] px-4 rounded-2xl bg-brand-navy text-brand-lime font-extrabold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap active:scale-95 transition-transform"
            @click="mobileOpen = false"
          >
            <Sparkles class="w-4 h-4 shrink-0" />
            <span>Simuler mes revenus</span>
          </RouterLink>
        </div>
      </div>
    </Transition>
  </header>
</template>
