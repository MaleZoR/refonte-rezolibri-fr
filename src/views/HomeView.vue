<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Search, MapPin, Briefcase, ArrowRight, Users, Sparkles, ExternalLink } from 'lucide-vue-next'
import FaqTabs from '../components/FaqTabs.vue'
import { siteConfig } from '../data/siteConfig'
import { candidatePillars, reassuranceVisuals, realJobs } from '../data/jobs'
import { recruitersList } from '../data/recruiters'
import { articlesList } from '../data/articles'

const router = useRouter()
const searchTab = ref('job')
const heroQuery = ref('')
const heroLocation = ref('')
const jobFilterText = ref('')
const jobFilterContract = ref('Tous')

const filteredJobs = computed(() => {
  return realJobs.filter((job) => {
    const matchContract = jobFilterContract.value === 'Tous' || job.contract === jobFilterContract.value
    const q = jobFilterText.value.trim().toLowerCase()
    const matchText = !q || job.title.toLowerCase().includes(q) || job.location.toLowerCase().includes(q)
    return matchContract && matchText
  })
})

const homeArticles = articlesList.slice(0, 6)

function handleHeroSearch() {
  if (searchTab.value === 'job') {
    const el = document.getElementById('offres-emploi')
    jobFilterText.value = heroQuery.value || heroLocation.value
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  } else {
    router.push({ path: '/recruteurs', query: { q: heroLocation.value || heroQuery.value } })
  }
}
</script>

<template>
  <div>
    <!-- HERO FAÇON SLASH + VRAIE CHARTE RÉZOLIBRI (#410483 + #FF4DBF) -->
    <section class="relative overflow-hidden bg-brand-navy text-white">
      <div class="absolute -top-24 -right-24 w-96 h-96 rounded-full border-[36px] border-brand-pink/35 pointer-events-none" />
      <div class="absolute -bottom-28 -left-20 w-80 h-80 rounded-full border-[28px] border-brand-lavender/20 pointer-events-none" />
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div class="lg:col-span-7 space-y-6">
            <span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur text-xs font-extrabold uppercase tracking-wider text-brand-pinkSoft">
              <Sparkles class="w-4 h-4 text-brand-pink" />
              Votre réseau de recrutement humain &amp; local
            </span>
            <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.08] tracking-tight">
              Révélez votre potentiel,
              <span class="font-display text-brand-pink">boostez votre avenir pro</span>
            </h1>
            <p class="text-base sm:text-lg text-slate-100/90 max-w-2xl leading-relaxed">
              Parce que chaque parcours est unique, nous vous accompagnons à trouver l'opportunité qui vous correspond. Un accompagnement humain et personnalisé pour donner un nouvel élan à votre carrière !
            </p>

            <!-- DOUBLE BARRE DE RECHERCHE FAÇON SLASH -->
            <div class="bg-white rounded-2xl p-3 sm:p-4 shadow-2xl text-slate-900">
              <div class="flex gap-2 mb-3 border-b border-slate-100 pb-2.5">
                <button
                  type="button"
                  class="px-4 py-2 rounded-xl text-sm font-bold transition-colors"
                  :class="searchTab === 'job' ? 'bg-brand-royal text-white' : 'text-slate-600 hover:bg-slate-100'"
                  @click="searchTab = 'job'"
                >
                  Trouver un job
                </button>
                <button
                  type="button"
                  class="px-4 py-2 rounded-xl text-sm font-bold transition-colors"
                  :class="searchTab === 'recruiter' ? 'bg-brand-violet text-white' : 'text-slate-600 hover:bg-slate-100'"
                  @click="searchTab = 'recruiter'"
                >
                  Trouver un manager de carrières
                </button>
              </div>
              <form class="grid grid-cols-1 sm:grid-cols-12 gap-2.5" @submit.prevent="handleHeroSearch">
                <div class="sm:col-span-5 relative">
                  <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    v-model="heroQuery"
                    type="text"
                    :placeholder="searchTab === 'job' ? 'Quoi ? (métier, secteur...)' : 'Secteur ou expertise...'"
                    class="w-full min-h-[48px] pl-10 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:border-brand-electric outline-none"
                  />
                </div>
                <div class="sm:col-span-4 relative">
                  <MapPin class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    v-model="heroLocation"
                    type="text"
                    placeholder="Où ? (ville, département)"
                    class="w-full min-h-[48px] pl-10 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:border-brand-electric outline-none"
                  />
                </div>
                <div class="sm:col-span-3">
                  <button type="submit" class="btn-primary w-full justify-center text-sm px-4">
                    Rechercher
                  </button>
                </div>
              </form>
            </div>

            <div class="flex flex-wrap items-center gap-4 pt-1">
              <RouterLink to="/envoyer-mon-cv" class="btn-cyan">
                <span>J'envoie mon CV</span>
                <ArrowRight class="w-4 h-4" />
              </RouterLink>
              <RouterLink
                to="/espace-entreprises"
                class="inline-flex items-center gap-2 min-h-[48px] px-5 py-3 rounded-xl font-bold bg-white/10 hover:bg-white/20 text-white border border-white/25 transition-colors"
              >
                Je suis une entreprise
              </RouterLink>
            </div>
          </div>

          <div class="lg:col-span-5 space-y-5">
            <div class="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white/20 bg-white/10">
              <img
                src="/images/rezolibri-hero01.webp"
                alt="Rézolibri accompagnement carrière et recrutement"
                class="w-full h-72 sm:h-80 object-cover"
              />
            </div>

            <!-- CARTE CTA SECONDAIRE FAÇON SLASH -->
            <RouterLink
              to="/espace-recruteurs"
              class="block rounded-2xl bg-white/10 backdrop-blur-md border border-white/25 p-5 hover:bg-white/20 transition-all group"
            >
              <div class="flex items-center justify-between gap-4">
                <div>
                  <p class="text-xs font-extrabold uppercase tracking-wider text-sky-300">Devenir manager de carrières</p>
                  <p class="text-lg font-extrabold text-white mt-0.5">Je me lance avec Rézolibri — indépendant, mais jamais seul !</p>
                </div>
                <span class="w-11 h-11 rounded-xl bg-white text-brand-royal flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <ArrowRight class="w-5 h-5" />
                </span>
              </div>
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- GRILLE MANAGERS DE CARRIÈRES (FORME ÉQUIPE SLASH) -->
    <section class="py-16 lg:py-20 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span class="section-tag mb-3">
              <Users class="w-4 h-4" />
              Proximité &amp; terrain
            </span>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-brand-navy">
              Vos managers de carrières locaux
            </h2>
            <p class="mt-2 text-slate-600 max-w-2xl">
              Un interlocuteur unique, réactif et disponible près de chez vous pour étudier votre parcours et ouvrir les bonnes portes.
            </p>
          </div>
          <RouterLink to="/recruteurs" class="btn-secondary shrink-0">
            <span>Voir tous les recruteurs</span>
            <ArrowRight class="w-4 h-4" />
          </RouterLink>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          <article
            v-for="rec in recruitersList"
            :key="rec.id"
            class="slash-card p-5 flex flex-col justify-between"
          >
            <div>
              <div class="flex items-center gap-3 mb-4">
                <img
                  :src="rec.photo"
                  :alt="rec.name"
                  class="w-14 h-14 rounded-2xl object-cover bg-brand-soft border-2 border-brand-lavender/50 shrink-0"
                  loading="lazy"
                />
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
              to="/recruteurs"
              class="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-electric hover:text-brand-violet"
            >
              <span>Consulter sa fiche</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </RouterLink>
          </article>
        </div>
      </div>
    </section>

    <!-- 3 PILIERS CANDIDATS -->
    <section class="py-16 lg:py-20 bg-brand-cream">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-3xl mx-auto mb-12">
          <span class="section-tag mb-3">Accompagnement étape par étape</span>
          <h2 class="text-3xl sm:text-4xl font-extrabold text-brand-navy">
            Votre futur job <span class="font-display text-brand-pink">n'attend plus que vous !</span>
          </h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-7">
          <article v-for="pillar in candidatePillars" :key="pillar.id" class="slash-card overflow-hidden flex flex-col">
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

    <!-- MANIFESTE & RÉASSURANCE RÉZOLIBRI -->
    <section class="py-16 lg:py-20 bg-brand-navy text-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div class="lg:col-span-5 space-y-5">
            <span class="inline-block px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-extrabold uppercase tracking-wider text-sky-200">
              Notre engagement
            </span>
            <h2 class="text-3xl sm:text-4xl font-extrabold leading-tight">
              Faites le choix d'un recrutement qui vous ressemble
            </h2>
            <p class="text-slate-100/90 leading-relaxed">
              Votre talent mérite d'être remarqué. Que vous soyez candidat à l'écoute d'une mission, entreprise en quête de talents ou futur manager de carrières indépendant, Rézolibri place l'humain au cœur de chaque mise en relation.
            </p>
            <div class="flex flex-wrap gap-3 pt-2">
              <RouterLink to="/espace-entreprises" class="btn-cyan">
                Découvrir nos solutions RH
              </RouterLink>
              <RouterLink to="/espace-recruteurs" class="inline-flex items-center min-h-[48px] px-5 py-3 rounded-xl font-bold bg-white text-brand-navy hover:bg-slate-100 transition-colors">
                Rejoindre le réseau
              </RouterLink>
            </div>
          </div>

          <div class="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div
              v-for="vis in reassuranceVisuals"
              :key="vis.title"
              class="rounded-2xl overflow-hidden bg-white/10 border border-white/20 p-2 text-center"
            >
              <img :src="vis.image" :alt="vis.title" class="w-full h-32 object-cover rounded-xl mb-2.5 bg-white" loading="lazy" />
              <p class="text-xs font-bold text-white pb-1">{{ vis.title }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- JOBBOARD LIVE (14 OFFRES RÉELLES) -->
    <section id="offres-emploi" class="py-16 lg:py-20 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <span class="section-tag mb-3">
              <Briefcase class="w-4 h-4" />
              Opportunités en cours
            </span>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-brand-navy">Trouver votre job</h2>
            <p class="mt-2 text-slate-600">
              Trouvez facilement l'opportunité qui vous correspond et postulez en toute liberté.
            </p>
          </div>

          <div class="flex flex-wrap gap-2.5">
            <input
              v-model="jobFilterText"
              type="text"
              placeholder="Filtrer par poste ou ville..."
              class="min-h-[48px] px-4 rounded-xl border border-slate-300 text-sm focus:border-brand-electric outline-none"
            />
            <select
              v-model="jobFilterContract"
              aria-label="Filtrer par contrat"
              class="min-h-[48px] px-4 rounded-xl border border-slate-300 text-sm font-semibold bg-white focus:border-brand-electric outline-none"
            >
              <option value="Tous">Tous contrats</option>
              <option value="Intérim">Intérim</option>
              <option value="CDD">CDD</option>
              <option value="Saisonnier">Saisonnier</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <a
            v-for="job in filteredJobs"
            :key="job.id"
            :href="job.url"
            target="_blank"
            rel="noopener noreferrer"
            class="slash-card p-5 flex items-center justify-between gap-4 group"
          >
            <div>
              <span class="inline-block px-2.5 py-1 rounded-md text-[11px] font-extrabold uppercase bg-brand-electric/10 text-brand-royal mb-2">
                {{ job.contract }}
              </span>
              <h3 class="font-extrabold text-brand-navy group-hover:text-brand-violet transition-colors">
                {{ job.title }}
              </h3>
              <p class="text-xs text-slate-500 mt-1 flex items-center gap-1">
                <MapPin class="w-3.5 h-3.5 text-brand-cyan" />
                {{ job.location }}
              </p>
            </div>
            <ExternalLink class="w-5 h-5 text-slate-400 group-hover:text-brand-violet shrink-0" />
          </a>
        </div>

        <div class="mt-10 flex flex-wrap justify-center gap-4">
          <a :href="siteConfig.externalLinks.offers" target="_blank" rel="noopener noreferrer" class="btn-primary">
            <span>Voir toutes les offres</span>
            <ExternalLink class="w-4 h-4" />
          </a>
          <RouterLink to="/envoyer-mon-cv" class="btn-secondary">
            <span>Candidature spontanée / Déposer mon CV</span>
            <ArrowRight class="w-4 h-4" />
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- ACTUALITÉS & CONSEILS (FOND LAVANDE OFFICIEL #F0E5FF) -->
    <section class="py-16 lg:py-20 bg-brand-soft">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span class="section-tag bg-white mb-3">Guides &amp; conseils</span>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-brand-navy">
              Actualités &amp; Conseils <span class="font-display text-brand-pink">pour booster votre carrière</span>
            </h2>
          </div>
          <RouterLink to="/espace-candidat-guide-emploi" class="btn-secondary shrink-0">
            Voir toutes les actualités
          </RouterLink>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <article v-for="art in homeArticles" :key="art.id" class="slash-card overflow-hidden flex flex-col">
            <img :src="art.image" :alt="art.title" class="w-full h-48 object-cover" loading="lazy" />
            <div class="p-6 flex-1 flex flex-col justify-between">
              <div>
                <p class="text-xs font-bold text-brand-cyan mb-2">{{ art.date }}</p>
                <h3 class="text-lg font-extrabold text-brand-navy leading-snug mb-2">{{ art.title }}</h3>
                <p class="text-sm text-slate-600 leading-relaxed">{{ art.excerpt }}</p>
              </div>
              <RouterLink
                to="/espace-candidat-guide-emploi"
                class="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-brand-royal hover:text-brand-violet"
              >
                <span>Lire le guide</span>
                <ArrowRight class="w-4 h-4" />
              </RouterLink>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- FAQ MULTI-AUDIENCES -->
    <FaqTabs />
  </div>
</template>
