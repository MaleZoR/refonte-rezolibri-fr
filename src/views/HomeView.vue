<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, MapPin, Briefcase, ArrowRight, ChevronLeft, ChevronRight, Users, Sparkles, ExternalLink, Play, Pause, CheckCircle2 } from 'lucide-vue-next'
import FaqTabs from '../components/FaqTabs.vue'
import HighlightWord from '../components/HighlightWord.vue'
import RzSelect from '../components/ui/RzSelect.vue'
import ReviewsSection from '../components/ReviewsSection.vue'
import HomeSpotlight from '../components/HomeSpotlight.vue'
import HomeTeamSupport from '../components/HomeTeamSupport.vue'
import HomeJobsMarquee from '../components/HomeJobsMarquee.vue'
import { trackEvent } from '../utils/tracker'
import { useRevealOnScroll, useCountUp, useKaraokeScroll, useScrollSticker } from '../composables/useScrollEffects'
import { useHeroParallax, useTilt3D } from '../composables/useParallaxMotion'
import { siteConfig } from '../data/siteConfig'
import { candidatePillars, reassuranceVisuals } from '../data/jobs'

const router = useRouter()
const pageRef = ref(null)
const heroRef = ref(null)
const heroVideoRef = ref(null)
const karaokeRef = ref(null)
const teamTrackRef = ref(null)
const canLoadVideo = ref(false)
const videoPlaying = ref(false)

useRevealOnScroll(pageRef)
useCountUp(pageRef)
const karaokeProgress = useKaraokeScroll(karaokeRef)
const scrollOffset = useScrollSticker()
const { orbPinkStyle, orbLimeStyle, mediaFloatStyle, badgeFloatStyle } = useHeroParallax(heroRef)
useTilt3D(pageRef)

const searchTab = ref('job')
const heroQuery = ref('')
const heroLocation = ref('')
const jobFilterText = ref('')
const jobFilterContract = ref('')

const recruiters = ref([])
const homeRecruiters = ref([])
const loadingRecruiters = ref(true)
const jobs = ref([])
const jobsTotal = ref(0)
const loadingJobs = ref(true)
const homeArticles = ref([])

function shuffleList(list) {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

async function loadRecruiters() {
  loadingRecruiters.value = true
  try {
    const recRes = await fetch('/api/recruiters')
    const data = await recRes.json()
    if (recRes.ok && data.ok) recruiters.value = data.recruiters || []
    homeRecruiters.value = shuffleList(recruiters.value).slice(0, 8)
  } catch {
    recruiters.value = []
    homeRecruiters.value = []
  } finally {
    loadingRecruiters.value = false
  }
}

async function loadJobs(q = '', contract = '') {
  loadingJobs.value = true
  try {
    const params = new URLSearchParams({ perPage: '12' })
    if (q.trim()) params.set('q', q.trim())
    if (contract) params.set('contractType', contract)
    const res = await fetch(`/api/jobs?${params.toString()}`)
    const data = await res.json()
    if (res.ok && data.ok) {
      jobs.value = data.offers || []
      if (!q && !contract) jobsTotal.value = data.total || jobs.value.length
    }
  } catch {
    jobs.value = []
  } finally {
    loadingJobs.value = false
  }
}

let jobDebounce = null
watch([jobFilterText, jobFilterContract], ([q, c]) => {
  clearTimeout(jobDebounce)
  jobDebounce = setTimeout(() => loadJobs(q, c), 260)
})

async function loadArticles() {
  try {
    const res = await fetch('/api/articles')
    const data = await res.json()
    if (res.ok && data.ok) homeArticles.value = (data.articles || []).slice(0, 6)
  } catch {
    homeArticles.value = []
  }
}

onMounted(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const saveData = Boolean(navigator.connection && navigator.connection.saveData)
  canLoadVideo.value = !reduced && !saveData
  loadRecruiters()
  loadJobs()
  loadArticles()
})

function toggleHeroVideo() {
  const v = heroVideoRef.value
  if (!v) return
  if (v.paused) {
    v.play().catch(() => {})
  } else {
    v.pause()
  }
}

const karaokeLines = [
  'Chaque parcours est unique.',
  'Nous réinventons la rencontre',
  'entre talents, entreprises et Colibris.',
]

function lineGradient(index) {
  const start = index * 28
  const local = Math.max(0, Math.min(100, ((karaokeProgress.value - start) / 38) * 100))
  const activeColors = ['#410483', '#FF4DBF', '#410483']
  const c = activeColors[index] || '#410483'
  return {
    backgroundImage: `linear-gradient(to right, ${c} ${local}%, rgba(65,4,131,0.18) ${local}%)`,
  }
}

const manifestoCards = [
  { num: '01', tag: 'Futurs Colibris', title: 'Devenez indépendant', desc: '0 commission sur vos filleuls, outils & liberté totale.', to: '/espace-recruteurs', badgeClass: 'bg-brand-lime text-brand-ink' },
  { num: '02', tag: 'Candidats', title: 'Boostez votre carrière', desc: 'Offres en direct & suivi local humain.', to: '/offres', badgeClass: 'bg-brand-pink text-white' },
  { num: '03', tag: 'Entreprises', title: 'Recrutez les bons profils', desc: 'Géosourcing, CVthèque partagée & Off-Site.', to: '/espace-entreprises', badgeClass: 'bg-brand-navy text-white' },
]

const stickerStyle = computed(() => {
  const deg = -10 + Math.sin(scrollOffset.value * 0.004) * 6
  const ty = Math.cos(scrollOffset.value * 0.003) * 10
  return { transform: `translate3d(0, ${ty.toFixed(1)}px, 0) rotate(${deg.toFixed(1)}deg)` }
})

const recruiterByAgency = computed(() => {
  const map = {}
  for (const r of recruiters.value) {
    if (r.clicnworkAgencyUid) map[r.clicnworkAgencyUid] = r
  }
  return map
})

const jobsCountByAgency = computed(() => {
  const counts = {}
  for (const j of jobs.value) {
    if (j.agencyUid) counts[j.agencyUid] = (counts[j.agencyUid] || 0) + 1
  }
  return counts
})

const contractOptions = [
  { label: 'Intérim', value: 'Interim' },
  { label: 'CDD', value: 'CDD' },
  { label: 'CDI', value: 'CDI' },
  { label: 'Saisonnier', value: 'Saisonnier' },
]

const filteredJobs = computed(() => jobs.value)

const offersRoute = computed(() => {
  const q = jobFilterText.value.trim()
  return q ? { path: '/offres', query: { q } } : { path: '/offres' }
})

function handleHeroSearch() {
  if (searchTab.value === 'job') {
    const query = {}
    if (heroQuery.value.trim()) query.q = heroQuery.value.trim()
    if (heroLocation.value.trim()) query.where = heroLocation.value.trim()
    router.push({ path: '/offres', query })
  } else {
    router.push({ path: '/recruteurs', query: { q: heroLocation.value || heroQuery.value } })
  }
}

function slideTeam(dir) {
  teamTrackRef.value?.scrollBy({ left: dir * 320, behavior: 'smooth' })
}
</script>

<template>
  <div ref="pageRef">
    <!-- HERO FAÇON SLASH (VIDÉO PLEIN ÉCRAN EN BACKGROUND + PARALLAX + DOUBLE RECHERCHE) -->
    <section ref="heroRef" class="relative overflow-hidden bg-brand-navy text-white pt-32 pb-16 lg:pt-36 lg:pb-24">
      <video
        v-if="canLoadVideo"
        ref="heroVideoRef"
        src="/videos/hero-rezolibri.mp4"
        poster="/images/rezolibri-hero01.webp"
        autoplay
        muted
        loop
        playsinline
        preload="none"
        class="absolute inset-0 w-full h-full object-cover pointer-events-none"
        @play="videoPlaying = true"
        @pause="videoPlaying = false"
      />
      <img
        v-else
        src="/images/rezolibri-hero01.webp"
        alt=""
        class="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none"
      />
      <div class="absolute inset-0 bg-gradient-to-br from-brand-navy/90 via-brand-navy/75 to-brand-royal/65 pointer-events-none" />
      <div
        class="absolute -top-24 -right-24 w-96 h-96 rounded-full border-[36px] border-brand-pink/30 pointer-events-none will-change-transform"
        :style="orbPinkStyle"
      />
      <div
        class="absolute -bottom-28 -left-20 w-80 h-80 rounded-full border-[28px] border-brand-lime/20 pointer-events-none will-change-transform"
        :style="orbLimeStyle"
      />
      <button
        v-if="canLoadVideo"
        type="button"
        aria-label="Lire ou mettre en pause la vidéo"
        class="absolute bottom-5 right-5 z-20 w-10 h-10 rounded-full bg-brand-navy/80 hover:bg-brand-pink text-white border border-white/25 backdrop-blur flex items-center justify-center transition-colors shadow-lg cursor-pointer"
        @click="toggleHeroVideo"
      >
        <Pause v-if="videoPlaying" class="w-4 h-4" />
        <Play v-else class="w-4 h-4 ml-0.5" />
      </button>
      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div class="lg:col-span-7 space-y-6">
            <span class="hero-line-enter inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur text-xs font-extrabold uppercase tracking-wider text-brand-pinkSoft">
              <Sparkles class="w-4 h-4 text-brand-pink" />
              Votre réseau de recrutement humain &amp; local
            </span>
            <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.12] tracking-tight">
              <span class="block hero-line-enter hero-delay-1">Révélez votre <HighlightWord variant="stabilo" tone="pink">potentiel</HighlightWord>,</span>
              <span class="block hero-line-enter hero-delay-2 mt-1">boostez votre avenir pro</span>
            </h1>
            <p class="hero-line-enter hero-delay-3 text-base sm:text-lg text-slate-100/90 max-w-2xl leading-relaxed">
              Parce que chaque parcours est unique, nous vous accompagnons à trouver l'opportunité qui vous correspond. Un accompagnement humain et personnalisé pour donner un nouvel élan à votre carrière !
            </p>

            <!-- DOUBLE BARRE DE RECHERCHE À SWITCH COULEUR DYNAMIQUE FAÇON SLASH -->
            <div
              class="hero-line-enter hero-delay-3 rounded-2xl p-3 sm:p-4 shadow-2xl transition-colors duration-300"
              :class="searchTab === 'job' ? 'bg-brand-pink text-white' : 'bg-brand-lime text-brand-ink'"
            >
              <div class="flex flex-wrap gap-2 mb-3">
                <button
                  type="button"
                  class="px-4 py-2 rounded-xl text-sm font-extrabold transition-all"
                  :class="searchTab === 'job' ? 'bg-brand-navy text-white shadow' : 'bg-white/60 text-brand-ink hover:bg-white'"
                  @click="searchTab = 'job'"
                >
                  Trouver un job
                </button>
                <button
                  type="button"
                  class="px-4 py-2 rounded-xl text-sm font-extrabold transition-all"
                  :class="searchTab === 'recruiter' ? 'bg-brand-navy text-white shadow' : 'bg-white/25 text-white hover:bg-white/35'"
                  @click="searchTab = 'recruiter'"
                >
                  Trouver un manager de carrières
                </button>
              </div>
              <form class="grid grid-cols-1 sm:grid-cols-12 gap-2.5" @submit.prevent="handleHeroSearch">
                <div class="sm:col-span-5 relative text-brand-ink">
                  <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    v-model="heroQuery"
                    type="text"
                    :placeholder="searchTab === 'job' ? 'Quoi ? (métier, secteur...)' : 'Secteur ou expertise...'"
                    class="w-full min-h-[48px] pl-10 pr-3 rounded-xl bg-white text-sm slash-input"
                  />
                </div>
                <div class="sm:col-span-4 relative text-brand-ink">
                  <MapPin class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    v-model="heroLocation"
                    type="text"
                    placeholder="Où ? (ville, département)"
                    class="w-full min-h-[48px] pl-10 pr-3 rounded-xl bg-white text-sm slash-input"
                  />
                </div>
                <div class="sm:col-span-3">
                  <button
                    type="submit"
                    class="w-full min-h-[48px] px-4 rounded-xl font-extrabold text-sm bg-brand-navy text-white hover:bg-brand-violet transition-colors duration-200"
                  >
                    Rechercher
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div class="lg:col-span-5 space-y-5 hero-line-enter hero-delay-2">
            <div
              class="rounded-3xl bg-brand-navy/55 backdrop-blur-md border border-white/20 p-6 space-y-4 shadow-2xl will-change-transform"
              :style="mediaFloatStyle"
            >
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[11px] font-extrabold uppercase tracking-wider text-brand-lime">
                <span class="w-2 h-2 rounded-full bg-brand-lime animate-pulse" />
                Le modèle Rézolibri
              </div>
              <ul class="space-y-3 text-sm font-semibold text-white/95">
                <li class="flex items-start gap-2.5">
                  <CheckCircle2 class="w-4 h-4 text-brand-lime shrink-0 mt-0.5" />
                  <span>0 € de droit d'entrée &amp; 0 % prélevé sur vos filleuls</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <CheckCircle2 class="w-4 h-4 text-brand-pink shrink-0 mt-0.5" />
                  <span>Offres CDI, CDD &amp; Intérim synchronisées en temps réel</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <CheckCircle2 class="w-4 h-4 text-brand-lime shrink-0 mt-0.5" />
                  <span>Des managers de carrières locaux partout en France</span>
                </li>
              </ul>
            </div>

            <!-- CARTE CTA SECONDAIRE INVERSIBLE FAÇON SLASH -->
            <RouterLink to="/espace-recruteurs" class="block slash-cta-card group">
              <div class="flex items-center justify-between gap-4">
                <div>
                  <p class="text-xs font-extrabold uppercase tracking-wider opacity-80">Devenir manager de carrières</p>
                  <p class="text-lg font-extrabold mt-0.5">Je me lance avec Rézolibri — indépendant, mais jamais seul !</p>
                </div>
                <span class="w-12 h-12 rounded-full bg-brand-ink text-brand-lime group-hover:bg-brand-lime group-hover:text-brand-ink flex items-center justify-center shrink-0 transition-colors duration-300">
                  <ArrowRight class="w-5 h-5" />
                </span>
              </div>
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- BLOC MANIFESTE BENTO LUMINEUX RÉZOLIBRI -->
    <section
      id="manifeste-karaoke"
      ref="karaokeRef"
      class="bg-brand-soft py-16 lg:py-24 border-y border-brand-lavender/40"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <!-- Colonne Gauche : Jauge + Karaoké -->
        <div class="lg:col-span-7 space-y-8">
          <div class="max-w-sm space-y-2.5">
            <div class="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-widest">
              <span class="transition-colors duration-300" :class="karaokeProgress >= 10 ? 'text-brand-navy' : 'text-brand-navy/35'">
                Humain
              </span>
              <span class="transition-colors duration-300" :class="karaokeProgress >= 45 ? 'text-brand-pink' : 'text-brand-navy/35'">
                Local
              </span>
              <span class="transition-colors duration-300" :class="karaokeProgress >= 80 ? 'text-brand-royal' : 'text-brand-navy/35'">
                Collectif
              </span>
            </div>
            <div class="relative h-2.5 rounded-full bg-white border border-brand-lavender/60 shadow-inner">
              <div
                class="h-full rounded-full bg-gradient-to-r from-brand-navy via-brand-pink to-brand-lime transition-all duration-150"
                :style="{ width: `${Math.max(6, karaokeProgress)}%` }"
              />
              <span
                class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-brand-lime border-2 border-brand-navy shadow-md transition-all duration-150"
                :style="{ left: `${Math.max(6, karaokeProgress)}%` }"
              />
            </div>
          </div>

          <div class="space-y-1.5">
            <p
              v-for="(line, idx) in karaokeLines"
              :key="line"
              class="karaoke-line text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.14] tracking-tight"
              :style="lineGradient(idx)"
            >
              {{ line }}
            </p>
          </div>
        </div>

        <!-- Colonne Droite : 3 Cartes Bento blanches -->
        <div class="lg:col-span-5 space-y-3.5">
          <RouterLink
            v-for="card in manifestoCards"
            :key="card.num"
            :to="card.to"
            data-tilt
            class="rz-tilt-card group block rounded-2xl bg-white p-5 border-2 border-brand-lavender/40 shadow-card hover:border-brand-pink"
          >
            <div class="flex items-center justify-between gap-4">
              <div class="space-y-1.5">
                <span class="inline-block px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider" :class="card.badgeClass">
                  {{ card.num }} • {{ card.tag }}
                </span>
                <h3 class="text-lg font-extrabold text-brand-navy group-hover:text-brand-pink transition-colors">
                  {{ card.title }}
                </h3>
                <p class="text-xs text-slate-600 leading-relaxed">{{ card.desc }}</p>
              </div>
              <span class="w-10 h-10 rounded-full bg-brand-soft text-brand-navy group-hover:bg-brand-pink group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                <ArrowRight class="w-4 h-4" />
              </span>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <HomeSpotlight
      :recruiters="homeRecruiters"
      :jobs-count-by-agency="jobsCountByAgency"
      :loading="loadingRecruiters"
    />

    <HomeTeamSupport />

    <!-- BANDEAU COMPTEURS ANIMÉS XXL + STICKER ROTATIF AU SCROLL FAÇON SLASH -->
    <section class="relative overflow-hidden py-16 lg:py-24 bg-brand-ink text-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div class="slash-reveal">
            <p class="text-xs font-extrabold uppercase tracking-widest text-brand-lime mb-2">Rézolibri en chiffres</p>
            <h2 class="text-3xl sm:text-5xl font-extrabold">
              Une nouvelle <HighlightWord variant="wing" tone="lime">dynamique</HighlightWord> d'emploi
            </h2>
          </div>
          <div
            :style="stickerStyle"
            class="inline-flex items-center px-5 py-3 rounded-2xl bg-brand-pink text-white font-extrabold text-sm shadow-glow self-start"
          >
            HUMAIN • PROXIMITÉ • RÉACTIVITÉ
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div class="slash-reveal" data-delay="0">
            <p class="text-6xl sm:text-7xl font-extrabold text-brand-lime leading-none">
              +<span class="slash-counter" data-target="25">0</span>
            </p>
            <p class="mt-3 text-base font-bold text-slate-200">Départements couverts par nos managers de carrières</p>
          </div>
          <div class="slash-reveal" data-delay="120">
            <p class="text-6xl sm:text-7xl font-extrabold text-brand-pink leading-none">
              +<span>{{ jobsTotal || 50 }}</span>
            </p>
            <p class="mt-3 text-base font-bold text-slate-200">Offres d'emploi actualisées en direct partout en France</p>
          </div>
          <div class="slash-reveal" data-delay="240">
            <p class="text-6xl sm:text-7xl font-extrabold text-brand-lavender leading-none">
              +<span class="slash-counter" data-target="7">0</span>
            </p>
            <p class="mt-3 text-base font-bold text-slate-200">Grands secteurs d'expertise du BTP au Tertiaire</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 3 PILIERS CANDIDATS -->
    <section class="py-16 lg:py-20 bg-brand-cream">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-3xl mx-auto mb-12 slash-reveal">
          <span class="section-tag mb-3">Accompagnement étape par étape</span>
          <h2 class="text-3xl sm:text-4xl font-extrabold text-brand-navy">
            Votre futur job <HighlightWord variant="wing" tone="pink">n'attend plus que vous !</HighlightWord>
          </h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-7">
          <article
            v-for="(pillar, idx) in candidatePillars"
            :key="pillar.id"
            class="slash-card overflow-hidden flex flex-col slash-reveal"
            :data-delay="idx * 110"
          >
            <img :src="pillar.image" :alt="pillar.title" class="w-full h-52 object-cover" loading="lazy" />
            <div class="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <div class="w-11 h-11 rounded-2xl bg-brand-soft flex items-center justify-center mb-3 p-2">
                  <img :src="pillar.picto" :alt="pillar.title" class="w-full h-full object-contain" />
                </div>
                <h3 class="text-xl font-extrabold text-brand-navy mb-2">{{ pillar.title }}</h3>
                <p class="text-sm text-slate-600 leading-relaxed">{{ pillar.description }}</p>
              </div>
              <a
                v-if="pillar.external"
                :href="pillar.ctaHref"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-primary w-full justify-center text-sm"
              >
                <span>{{ pillar.ctaLabel }}</span>
                <ExternalLink class="w-4 h-4" />
              </a>
              <RouterLink v-else :to="pillar.ctaTo" class="btn-secondary w-full justify-center text-sm">
                <span>{{ pillar.ctaLabel }}</span>
                <ArrowRight class="w-4 h-4" />
              </RouterLink>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- MANIFESTE & RÉASSURANCE -->
    <section class="py-16 lg:py-20 bg-brand-navy text-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div class="lg:col-span-5 space-y-5 slash-reveal">
          <span class="inline-block px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-extrabold uppercase tracking-wider text-brand-lime">
            Notre engagement
          </span>
          <h2 class="text-3xl sm:text-4xl font-extrabold leading-tight">
            Faites le choix d'un recrutement qui vous <HighlightWord variant="wing" tone="lime">ressemble</HighlightWord>
          </h2>
          <p class="text-slate-100/90 leading-relaxed">
            Votre talent mérite d'être remarqué. Que vous soyez candidat, entreprise ou futur manager de carrières indépendant, Rézolibri place l'humain au cœur de chaque mise en relation.
          </p>
          <div class="flex flex-wrap gap-3 pt-2">
            <RouterLink to="/espace-entreprises" class="btn-lime">Découvrir nos solutions RH</RouterLink>
            <RouterLink to="/espace-recruteurs" class="btn-primary">Rejoindre le réseau</RouterLink>
          </div>
        </div>
        <div class="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div
            v-for="(vis, idx) in reassuranceVisuals"
            :key="vis.title"
            class="rounded-2xl overflow-hidden bg-white/10 border border-white/20 p-2 text-center slash-reveal"
            :data-delay="idx * 90"
          >
            <img :src="vis.image" :alt="vis.title" class="w-full h-32 object-cover rounded-xl mb-2.5 bg-white" loading="lazy" />
            <p class="text-xs font-bold text-white pb-1">{{ vis.title }}</p>
          </div>
        </div>
      </div>
    </section>

    <HomeJobsMarquee
      :jobs="jobs"
      :jobs-total="jobsTotal"
      :loading="loadingJobs"
      :recruiter-by-agency="recruiterByAgency"
    />

    <!-- ACTUALITÉS & CONSEILS -->
    <section class="py-16 lg:py-20 bg-brand-soft">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 slash-reveal">
          <div>
            <span class="section-tag bg-white mb-3">Guides &amp; conseils</span>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-brand-navy">
              Actualités &amp; Conseils pour <HighlightWord variant="wing" tone="pink">booster votre carrière</HighlightWord>
            </h2>
          </div>
          <RouterLink to="/espace-candidat-guide-emploi" class="btn-purple shrink-0">Voir toutes les actualités</RouterLink>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <RouterLink
            v-for="(art, idx) in homeArticles"
            :key="art.id"
            :to="`/guides/${art.slug}`"
            class="slash-card overflow-hidden flex flex-col group"
          >
            <img v-if="art.image" :src="art.image" :alt="art.title" class="w-full h-48 object-cover" loading="lazy" />
            <div class="p-6 flex-1 flex flex-col justify-between">
              <div>
                <p class="text-xs font-bold text-brand-pink mb-2">{{ art.publishedDate }}</p>
                <h3 class="text-lg font-extrabold text-brand-navy group-hover:text-brand-pink transition-colors leading-snug mb-2">{{ art.title }}</h3>
                <p class="text-sm text-slate-600 leading-relaxed">{{ art.excerpt }}</p>
              </div>
              <span class="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-brand-navy group-hover:text-brand-pink">
                <span>Lire le guide</span>
                <ArrowRight class="w-4 h-4" />
              </span>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <ReviewsSection />

    <FaqTabs />
  </div>
</template>
