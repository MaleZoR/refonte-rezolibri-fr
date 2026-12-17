<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, MapPin, Briefcase, ArrowRight, ChevronLeft, ChevronRight, Users, Sparkles, ExternalLink } from 'lucide-vue-next'
import FaqTabs from '../components/FaqTabs.vue'
import HighlightWord from '../components/HighlightWord.vue'
import RzSelect from '../components/ui/RzSelect.vue'
import ReviewsSection from '../components/ReviewsSection.vue'
import { trackEvent } from '../utils/tracker'
import { useRevealOnScroll, useCountUp, useKaraokeScroll, useScrollSticker } from '../composables/useScrollEffects'
import { siteConfig } from '../data/siteConfig'
import { candidatePillars, reassuranceVisuals } from '../data/jobs'

const router = useRouter()
const pageRef = ref(null)
const karaokeRef = ref(null)
const teamTrackRef = ref(null)

useRevealOnScroll(pageRef)
useCountUp(pageRef)
const karaokeProgress = useKaraokeScroll(karaokeRef)
const scrollOffset = useScrollSticker()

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
    const [recRes, geoRes] = await Promise.all([
      fetch('/api/recruiters'),
      fetch('/api/geo').catch(() => null),
    ])
    const data = await recRes.json()
    if (recRes.ok && data.ok) recruiters.value = data.recruiters || []

    let dept = ''
    if (geoRes && geoRes.ok) {
      const geo = await geoRes.json()
      if (geo.ok && geo.department) dept = geo.department
    }
    const locals = dept ? recruiters.value.filter((r) => (r.departments || []).includes(dept)) : []
    const rest = dept ? recruiters.value.filter((r) => !(r.departments || []).includes(dept)) : recruiters.value
    homeRecruiters.value = [...shuffleList(locals), ...shuffleList(rest)].slice(0, 8)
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
  loadRecruiters()
  loadJobs()
  loadArticles()
})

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
    const q = [heroQuery.value, heroLocation.value].filter(Boolean).join(' ').trim()
    jobFilterText.value = q
    loadJobs(q, jobFilterContract.value)
    document.getElementById('offres-emploi')?.scrollIntoView({ behavior: 'smooth' })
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
    <!-- HERO FAÇON SLASH (SPLIT-LINE + DOUBLE RECHERCHE SWITCHER + FLÈCHE SCROLL) -->
    <section class="relative overflow-hidden bg-brand-navy text-white pt-32 pb-16 lg:pt-36 lg:pb-24">
      <div class="absolute -top-24 -right-24 w-96 h-96 rounded-full border-[36px] border-brand-pink/30 pointer-events-none" />
      <div class="absolute -bottom-28 -left-20 w-80 h-80 rounded-full border-[28px] border-brand-lime/20 pointer-events-none" />
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
            <div class="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white/20 bg-white/10">
              <img
                src="/images/rezolibri-hero01.webp"
                alt="Rézolibri accompagnement carrière et recrutement"
                class="w-full h-72 sm:h-80 object-cover"
              />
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
            class="group block rounded-2xl bg-white p-5 border-2 border-brand-lavender/40 shadow-card hover:border-brand-pink hover:translate-x-1.5 transition-all duration-300"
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

    <!-- CARROUSEL MANAGERS EN QUINCONCE FAÇON SLASH -->
    <section class="py-16 lg:py-24 bg-white overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 slash-reveal">
          <div>
            <span class="section-tag mb-3">
              <Users class="w-4 h-4" />
              Proximité &amp; terrain
            </span>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-brand-navy">
              Vos managers de carrières <HighlightWord variant="wing" tone="pink">locaux</HighlightWord>
            </h2>
          </div>
          <div class="flex items-center gap-3">
            <button
              type="button"
              aria-label="Précédent"
              class="w-12 h-12 rounded-full border-2 border-brand-navy text-brand-navy hover:bg-brand-navy hover:text-white flex items-center justify-center transition-colors duration-300"
              @click="slideTeam(-1)"
            >
              <ChevronLeft class="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Suivant"
              class="w-12 h-12 rounded-full border-2 border-brand-navy text-brand-navy hover:bg-brand-navy hover:text-white flex items-center justify-center transition-colors duration-300"
              @click="slideTeam(1)"
            >
              <ChevronRight class="w-5 h-5" />
            </button>
            <RouterLink to="/recruteurs" class="btn-secondary ml-2">
              Carte &amp; tous les managers
            </RouterLink>
          </div>
        </div>

        <div
          v-if="loadingRecruiters"
          class="flex gap-5 overflow-hidden"
        >
          <div v-for="n in 5" :key="n" class="shrink-0 w-[270px] sm:w-[290px] h-[390px] rounded-3xl bg-slate-100 animate-pulse" />
        </div>

        <div
          v-else
          ref="teamTrackRef"
          class="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
        >
          <RouterLink
            v-for="rec in homeRecruiters"
            :key="rec.id"
            :to="`/recruteurs/${rec.id}`"
            class="group relative shrink-0 w-[270px] sm:w-[290px] h-[390px] rounded-3xl overflow-hidden snap-start shadow-card hover:shadow-2xl transition-all duration-300 bg-brand-navy block"
          >
            <img
              v-if="rec.photo"
              :src="rec.photo"
              :alt="rec.name"
              class="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
            <div
              v-else
              class="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-brand-royal to-brand-pink text-white text-5xl font-extrabold"
            >
              {{ rec.initials }}
            </div>

            <div class="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/45 to-brand-navy/10" />

            <div class="absolute top-4 left-4 right-4 flex items-start justify-between gap-2">
              <span class="px-3 py-1 rounded-full bg-brand-navy/65 backdrop-blur-md border border-white/15 text-white text-[11px] font-bold truncate max-w-[175px]">
                {{ rec.zone }}
              </span>
              <span
                v-if="rec.clicnworkAgencyUid && jobsCountByAgency[rec.clicnworkAgencyUid]"
                class="px-2.5 py-1 rounded-full bg-brand-lime text-brand-ink text-[11px] font-extrabold shrink-0"
              >
                {{ jobsCountByAgency[rec.clicnworkAgencyUid] }} offre(s)
              </span>
            </div>

            <div class="absolute inset-x-0 bottom-0 p-5 text-white">
              <p class="text-[11px] font-extrabold uppercase tracking-wider text-brand-lime mb-1 truncate">
                {{ rec.predilection }}
              </p>
              <h3 class="text-2xl font-extrabold leading-tight mb-1.5">{{ rec.name }}</h3>
              <p class="text-xs italic text-slate-200/90 line-clamp-2 mb-4">"{{ rec.motto }}"</p>
              <span class="inline-flex items-center gap-1.5 text-xs font-extrabold text-white group-hover:text-brand-lime transition-colors">
                <span>Découvrir sa fiche</span>
                <ArrowRight class="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </RouterLink>

          <RouterLink
            to="/espace-recruteurs"
            class="group relative shrink-0 w-[270px] sm:w-[290px] h-[390px] rounded-3xl overflow-hidden snap-start shadow-card hover:shadow-2xl transition-all duration-300 bg-gradient-to-br from-brand-navy via-brand-royal to-brand-pink p-6 flex flex-col justify-between text-white"
          >
            <div class="flex items-center justify-between">
              <span class="px-3 py-1 rounded-full bg-brand-lime text-brand-ink text-[11px] font-extrabold uppercase tracking-wider">
                Territoires ouverts
              </span>
            </div>
            <div>
              <h3 class="text-2xl font-extrabold leading-tight mb-3">
                Et si c'était vous sur votre département ?
              </h3>
              <p class="text-sm text-white/85 leading-relaxed">
                Rejoignez le réseau Rézolibri en tant que Manager de carrières indépendant, avec 0 commission prélevée sur vos filleuls.
              </p>
            </div>
            <span class="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-full bg-brand-lime text-brand-ink font-extrabold text-sm group-hover:bg-brand-limeHover transition-colors">
              <span>Devenir Manager</span>
              <ArrowRight class="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </span>
          </RouterLink>
        </div>
      </div>
    </section>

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

    <!-- JOBBOARD LIVE -->
    <section id="offres-emploi" class="py-16 lg:py-20 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 slash-reveal">
          <div>
            <span class="section-tag mb-3">
              <Briefcase class="w-4 h-4" />
              Opportunités en cours
            </span>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-brand-navy">Trouver votre job</h2>
          </div>
          <div class="flex flex-wrap gap-2.5 items-center">
            <input
              v-model="jobFilterText"
              type="text"
              placeholder="Filtrer par poste ou ville..."
              class="min-h-[48px] px-4 rounded-xl border-2 border-brand-lavender/50 text-sm slash-input"
            />
            <div class="w-48">
              <RzSelect
                v-model="jobFilterContract"
                :options="contractOptions"
                placeholder="Tous contrats"
                aria-label="Filtrer par contrat"
              />
            </div>
          </div>
        </div>

        <div v-if="loadingJobs" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div v-for="n in 6" :key="n" class="h-28 rounded-3xl bg-slate-100 animate-pulse" />
        </div>

        <div v-else-if="filteredJobs.length === 0" class="slash-card p-8 sm:p-10 text-center space-y-5 bg-brand-cream">
          <p class="text-xl font-extrabold text-brand-navy">
            Aucune offre en cours ne correspond à "{{ jobFilterText || jobFilterContract }}"
          </p>
          <p class="text-sm text-slate-600 max-w-xl mx-auto">
            Nos managers de carrières ont aussi des postes confidentiels non publiés. Déposez votre CV ou élargissez votre recherche sur le portail complet.
          </p>
          <div class="flex flex-wrap justify-center gap-3">
            <RouterLink
              :to="`/envoyer-mon-cv${jobFilterText ? `?poste=${encodeURIComponent(jobFilterText)}` : ''}`"
              class="btn-primary"
            >
              Déposer mon CV
            </RouterLink>
            <RouterLink :to="offersRoute" class="btn-secondary">
              Voir toutes nos offres
            </RouterLink>
            <button type="button" class="text-sm font-bold text-brand-navy underline px-3" @click="jobFilterText = ''; jobFilterContract = ''">
              Réinitialiser
            </button>
          </div>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <RouterLink
            v-for="job in filteredJobs"
            :key="job.id"
            :to="`/offres/${job.slug}`"
            class="slash-card p-5 flex items-center justify-between gap-4 group"
            @click="trackEvent('click_offer', '/', job.title)"
          >
            <div>
              <span class="inline-block px-2.5 py-1 rounded-md text-[11px] font-extrabold uppercase bg-brand-soft text-brand-navy mb-2">
                {{ job.contract }}
              </span>
              <h3 class="font-extrabold text-brand-navy group-hover:text-brand-pink transition-colors">{{ job.title }}</h3>
              <p class="text-xs text-slate-500 mt-1 flex items-center gap-1">
                <MapPin class="w-3.5 h-3.5 text-brand-pink" />
                {{ job.location }}
              </p>
              <p v-if="job.salaryLabel" class="text-[11px] font-bold text-brand-royal mt-1">
                {{ job.salaryLabel }}
              </p>
              <p v-if="job.agencyUid && recruiterByAgency[job.agencyUid]" class="text-[11px] font-bold text-brand-royal mt-1">
                Publiée par {{ recruiterByAgency[job.agencyUid].name }}
              </p>
            </div>
            <ArrowRight class="w-5 h-5 text-slate-400 group-hover:text-brand-pink shrink-0" />
          </RouterLink>
        </div>

        <div class="mt-10 flex flex-wrap justify-center gap-4">
          <RouterLink :to="offersRoute" class="btn-primary">
            <span>Voir toutes les offres</span>
            <ArrowRight class="w-4 h-4" />
          </RouterLink>
          <RouterLink to="/envoyer-mon-cv" class="btn-secondary">
            <span>Déposer mon CV</span>
            <ArrowRight class="w-4 h-4" />
          </RouterLink>
        </div>
      </div>
    </section>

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
