<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, MapPin, Briefcase, ArrowRight, ArrowDown, ChevronLeft, ChevronRight, Users, Sparkles, ExternalLink } from 'lucide-vue-next'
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
const loadingRecruiters = ref(true)
const jobs = ref([])
const jobsTotal = ref(0)
const loadingJobs = ref(true)
const homeArticles = ref([])

async function loadRecruiters() {
  loadingRecruiters.value = true
  try {
    const res = await fetch('/api/recruiters')
    const data = await res.json()
    if (res.ok && data.ok) recruiters.value = data.recruiters || []
  } catch {
    recruiters.value = []
  } finally {
    loadingRecruiters.value = false
  }
}

async function loadJobs() {
  loadingJobs.value = true
  try {
    const res = await fetch('/api/jobs?perPage=12')
    const data = await res.json()
    if (res.ok && data.ok) {
      jobs.value = data.offers || []
      jobsTotal.value = data.total || jobs.value.length
    }
  } catch {
    jobs.value = []
  } finally {
    loadingJobs.value = false
  }
}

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
  'Parce que chaque parcours est unique,',
  'nous réinventons la rencontre entre talents,',
  'entreprises et managers de carrières locaux.',
]

function lineGradient(index) {
  const start = index * 28
  const local = Math.max(0, Math.min(100, ((karaokeProgress.value - start) / 38) * 100))
  const activeColors = ['#FFFFFF', '#FF7AD9', '#A9FE00']
  const c = activeColors[index] || '#FFFFFF'
  return {
    backgroundImage: `linear-gradient(to right, ${c} ${local}%, rgba(255,255,255,0.22) ${local}%)`,
  }
}

const manifestoCards = [
  { num: '01', tag: 'Futurs Colibris', title: 'Devenez indépendant', desc: '0 commission sur vos filleuls, outils & liberté totale.', to: '/espace-recruteurs', tone: 'text-brand-lime border-brand-lime/40 bg-brand-lime/10' },
  { num: '02', tag: 'Candidats', title: 'Boostez votre carrière', desc: 'Offres Clicnwork en direct & suivi local humain.', to: '/envoyer-mon-cv', tone: 'text-brand-pinkSoft border-brand-pink/40 bg-brand-pink/15' },
  { num: '03', tag: 'Entreprises', title: 'Recrutez les bons profils', desc: 'Géosourcing, CVthèque partagée & Off-Site.', to: '/espace-entreprises', tone: 'text-brand-lavender border-brand-lavender/40 bg-brand-lavender/15' },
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

const contractOptions = [
  { label: 'Intérim', value: 'Interim' },
  { label: 'CDD', value: 'CDD' },
  { label: 'CDI', value: 'CDI' },
  { label: 'Saisonnier', value: 'Saisonnier' },
]

const filteredJobs = computed(() => {
  return jobs.value.filter((job) => {
    const matchContract =
      !jobFilterContract.value ||
      job.contract.toLowerCase() === jobFilterContract.value.toLowerCase()
    const q = jobFilterText.value.trim().toLowerCase()
    const matchText = !q || job.title.toLowerCase().includes(q) || job.location.toLowerCase().includes(q)
    return matchContract && matchText
  })
})

function handleHeroSearch() {
  if (searchTab.value === 'job') {
    const el = document.getElementById('offres-emploi')
    jobFilterText.value = heroQuery.value || heroLocation.value
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  } else {
    router.push({ path: '/recruteurs', query: { q: heroLocation.value || heroQuery.value } })
  }
}

function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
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

        <div class="mt-10 flex justify-center">
          <button
            type="button"
            aria-label="Découvrir la suite"
            class="w-12 h-12 rounded-full border-2 border-brand-lime text-brand-lime hover:bg-brand-lime hover:text-brand-ink flex items-center justify-center transition-colors duration-300 animate-bounce"
            @click="scrollToSection('manifeste-karaoke')"
          >
            <ArrowDown class="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>

    <!-- BLOC MANIFESTE KARAOKÉ SIGNATURE RÉZOLIBRI -->
    <section
      id="manifeste-karaoke"
      ref="karaokeRef"
      class="relative overflow-hidden bg-[#16072B] py-20 lg:py-28 text-white"
    >
      <!-- Trame points & halos lumineux -->
      <div
        aria-hidden="true"
        class="absolute inset-0 opacity-35 pointer-events-none"
        style="background-image: radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px); background-size: 28px 28px;"
      />
      <div
        aria-hidden="true"
        class="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-brand-pink/25 blur-[110px] pointer-events-none"
        :style="{ transform: `translate3d(0, ${(scrollOffset * 0.04).toFixed(1)}px, 0)` }"
      />
      <div
        aria-hidden="true"
        class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[32rem] h-[32rem] rounded-full bg-brand-violet/35 blur-[120px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        class="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-brand-lime/20 blur-[110px] pointer-events-none"
        :style="{ transform: `translate3d(0, ${(-scrollOffset * 0.03).toFixed(1)}px, 0)` }"
      />
      <div aria-hidden="true" class="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-brand-pink/60 to-transparent" />
      <div aria-hidden="true" class="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-brand-lime/60 to-transparent" />

      <div class="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div class="flex flex-col items-center gap-3">
          <div class="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-extrabold uppercase tracking-widest text-brand-lime">
            <span class="relative flex h-2.5 w-2.5">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-lime opacity-75" />
              <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-lime" />
            </span>
            Manifeste Rézolibri
          </div>
          <div class="w-36 h-1 rounded-full bg-white/15 overflow-hidden">
            <div
              class="h-full rounded-full bg-gradient-to-r from-brand-lime via-brand-pink to-brand-lavender transition-all duration-150"
              :style="{ width: `${Math.max(12, karaokeProgress)}%` }"
            />
          </div>
        </div>

        <div class="space-y-2 text-center max-w-5xl mx-auto">
          <p
            v-for="(line, idx) in karaokeLines"
            :key="line"
            class="karaoke-line text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold leading-[1.12] tracking-tight"
            :style="lineGradient(idx)"
          >
            {{ line }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <RouterLink
            v-for="card in manifestoCards"
            :key="card.num"
            :to="card.to"
            class="group rounded-2xl bg-white/[0.06] backdrop-blur-md border border-white/15 p-5 hover:bg-white/[0.12] hover:border-white/30 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-3"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider border" :class="card.tone">
                {{ card.num }} • {{ card.tag }}
              </span>
              <ArrowRight class="w-4 h-4 text-white/60 group-hover:text-brand-lime group-hover:translate-x-1 transition-all" />
            </div>
            <div>
              <h3 class="text-lg font-extrabold text-white">{{ card.title }}</h3>
              <p class="text-xs text-slate-300 mt-1 leading-relaxed">{{ card.desc }}</p>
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
              Tous les recruteurs
            </RouterLink>
          </div>
        </div>

        <div
          v-if="loadingRecruiters"
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5"
        >
          <div v-for="n in 5" :key="n" class="h-56 rounded-3xl bg-slate-100 animate-pulse" />
        </div>

        <div
          v-else
          ref="teamTrackRef"
          class="flex lg:grid lg:grid-cols-5 gap-5 overflow-x-auto lg:overflow-visible pb-4 snap-x snap-mandatory scroll-smooth"
        >
          <article
            v-for="(rec, idx) in recruiters"
            :key="rec.id"
            class="min-w-[260px] lg:min-w-0 snap-start slash-card p-5 flex flex-col justify-between lg:odd:mt-0 lg:even:mt-10"
          >
            <div>
              <div class="flex items-center gap-3 mb-4">
                <img
                  v-if="rec.photo"
                  :src="rec.photo"
                  :alt="rec.name"
                  class="w-14 h-14 rounded-2xl object-cover bg-brand-soft border-2 border-brand-lavender/50 shrink-0"
                  loading="lazy"
                />
                <div
                  v-else
                  class="w-14 h-14 rounded-2xl bg-brand-navy text-white font-extrabold flex items-center justify-center shrink-0"
                >
                  {{ rec.initials }}
                </div>
                <div>
                  <h3 class="font-extrabold text-brand-navy leading-snug">{{ rec.name }}</h3>
                  <p class="text-xs font-semibold text-brand-pink">{{ rec.zone }}</p>
                </div>
              </div>
              <p class="text-xs font-bold uppercase tracking-wide text-slate-400 mb-1">Prédilection</p>
              <p class="text-sm font-semibold text-slate-800 mb-3">{{ rec.predilection }}</p>
              <p class="text-xs italic text-slate-600 leading-relaxed">"{{ rec.motto }}"</p>
            </div>
            <RouterLink
              :to="`/recruteurs/${rec.id}`"
              class="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-royal hover:text-brand-pink"
            >
              <span>Consulter sa fiche</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </RouterLink>
          </article>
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
            <p class="mt-3 text-base font-bold text-slate-200">Offres d'emploi synchronisées en temps réel avec Clicnwork</p>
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

        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <a
            v-for="job in filteredJobs"
            :key="job.id"
            :href="job.url"
            target="_blank"
            rel="noopener noreferrer"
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
              <p v-if="job.agencyUid && recruiterByAgency[job.agencyUid]" class="text-[11px] font-bold text-brand-royal mt-1">
                Publiée par {{ recruiterByAgency[job.agencyUid].name }}
              </p>
            </div>
            <ExternalLink class="w-5 h-5 text-slate-400 group-hover:text-brand-pink shrink-0" />
          </a>
        </div>

        <div class="mt-10 flex flex-wrap justify-center gap-4">
          <a :href="siteConfig.externalLinks.offers" target="_blank" rel="noopener noreferrer" class="btn-primary">
            <span>Voir toutes les offres</span>
            <ExternalLink class="w-4 h-4" />
          </a>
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
