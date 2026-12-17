<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Search, MapPin, Briefcase, Banknote, Calendar, ArrowRight, RotateCcw, Sparkles } from 'lucide-vue-next'
import RzSelect from '../components/ui/RzSelect.vue'

const route = useRoute()
const router = useRouter()

const jobs = ref([])
const loading = ref(true)
const error = ref('')

const searchQuery = ref(String(route.query.q || ''))
const locationQuery = ref(String(route.query.where || ''))
const contractFilter = ref(String(route.query.contract || ''))

async function fetchJobs() {
  loading.value = true
  error.value = ''
  try {
    const res = await fetch('/api/jobs')
    const data = await res.json()
    if (!res.ok || !data.ok) throw new Error(data.error || 'Impossible de charger les offres.')
    jobs.value = data.offers || []
  } catch (e) {
    error.value = e.message || 'Erreur réseau.'
  } finally {
    loading.value = false
  }
}

const contractOptions = computed(() => {
  const types = [...new Set(jobs.value.map((j) => j.contract).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'))
  return [{ label: 'Tous les contrats', value: '' }, ...types.map((t) => ({ label: t, value: t }))]
})

const filteredJobs = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  const w = locationQuery.value.trim().toLowerCase()
  const c = contractFilter.value.trim().toLowerCase()

  return jobs.value.filter((j) => {
    if (c && (j.contract || '').toLowerCase() !== c) return false
    if (w) {
      const locHay = `${j.location} ${j.city} ${j.zipCode}`.toLowerCase()
      if (!locHay.includes(w)) return false
    }
    if (q) {
      const hay = `${j.title} ${j.location} ${j.contract} ${j.excerpt}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

function syncUrl() {
  const query = {}
  if (searchQuery.value.trim()) query.q = searchQuery.value.trim()
  if (locationQuery.value.trim()) query.where = locationQuery.value.trim()
  if (contractFilter.value.trim()) query.contract = contractFilter.value.trim()
  router.replace({ path: '/offres', query })
}

watch([searchQuery, locationQuery, contractFilter], syncUrl)

function resetFilters() {
  searchQuery.value = ''
  locationQuery.value = ''
  contractFilter.value = ''
}

function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

onMounted(fetchJobs)
</script>

<template>
  <div class="bg-brand-cream min-h-screen pb-24">
    <section class="relative bg-brand-deep text-white pt-32 pb-20 overflow-hidden">
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,77,191,0.22),transparent_55%)] pointer-events-none" />
      <div class="container-rezolibri relative z-10">
        <div class="max-w-3xl">
          <span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-brand-lime text-xs font-bold uppercase tracking-wider mb-5">
            <Sparkles class="w-3.5 h-3.5" /> Offres en temps réel • Clicnwork
          </span>
          <h1 class="font-display text-4xl md:text-5xl font-bold leading-tight mb-4">
            Toutes nos <span class="text-brand-pink italic font-normal">opportunités</span> d'emploi
          </h1>
          <p class="text-white/80 text-lg leading-relaxed">
            CDI, CDD et missions d'intérim suivis par un Manager de carrières local Rézolibri, partout en France.
          </p>
        </div>

        <div class="mt-10 bg-white rounded-card p-3 md:p-4 shadow-2xl grid grid-cols-1 md:grid-cols-12 gap-3 text-brand-ink">
          <div class="md:col-span-5 relative flex items-center">
            <Search class="w-4 h-4 text-brand-purple absolute left-4 pointer-events-none" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Métier, mot-clé (ex: Boucher, Soudeur...)"
              class="w-full pl-11 pr-4 py-3 rounded-xl bg-brand-cream/70 border border-brand-lavender/40 text-sm font-medium focus:outline-none focus:border-brand-pink"
            />
          </div>
          <div class="md:col-span-4 relative flex items-center">
            <MapPin class="w-4 h-4 text-brand-pink absolute left-4 pointer-events-none" />
            <input
              v-model="locationQuery"
              type="text"
              placeholder="Ville ou code postal (ex: Nantes, 44...)"
              class="w-full pl-11 pr-4 py-3 rounded-xl bg-brand-cream/70 border border-brand-lavender/40 text-sm font-medium focus:outline-none focus:border-brand-pink"
            />
          </div>
          <div class="md:col-span-3">
            <RzSelect
              v-model="contractFilter"
              :options="contractOptions"
              placeholder="Type de contrat"
              aria-label="Filtrer par type de contrat"
            />
          </div>
        </div>
      </div>
    </section>

    <section class="container-rezolibri mt-12">
      <div class="flex flex-wrap items-center justify-between gap-4 mb-8">
        <p class="text-sm font-semibold text-brand-deep">
          <span v-if="!loading">{{ filteredJobs.length }} offre(s) disponible(s)</span>
          <span v-else>Chargement des offres en cours...</span>
        </p>
        <div class="flex items-center gap-3">
          <button
            v-if="searchQuery || locationQuery || contractFilter"
            type="button"
            class="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full bg-white border border-brand-lavender/50 text-brand-deep hover:border-brand-pink cursor-pointer"
            @click="resetFilters"
          >
            <RotateCcw class="w-3.5 h-3.5" /> Réinitialiser
          </button>
          <RouterLink
            to="/envoyer-mon-cv"
            class="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full bg-brand-lavender/35 text-brand-deep hover:bg-brand-pink hover:text-white transition-colors"
          >
            Candidature spontanée <ArrowRight class="w-3.5 h-3.5" />
          </RouterLink>
        </div>
      </div>

      <div v-if="loading" class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="n in 6" :key="n" class="bg-white rounded-card p-6 border border-brand-lavender/30 animate-pulse h-64" />
      </div>

      <div v-else-if="error" class="bg-white rounded-card p-10 text-center border border-brand-pink/30">
        <p class="text-brand-deep font-bold text-lg mb-2">Connexion aux offres momentanément perturbée</p>
        <p class="text-brand-muted text-sm mb-6">{{ error }}</p>
        <button type="button" class="btn-primary cursor-pointer" @click="fetchJobs">Réessayer</button>
      </div>

      <div v-else-if="filteredJobs.length === 0" class="bg-white rounded-card p-12 text-center border border-brand-lavender/40">
        <p class="font-display text-2xl font-bold text-brand-deep mb-3">Aucune offre ne correspond à ces critères</p>
        <p class="text-brand-muted max-w-lg mx-auto mb-6">
          Élargissez votre recherche ou déposez votre CV directement pour qu'un Manager de carrières local vous contacte dès qu'un poste s'ouvre.
        </p>
        <div class="flex flex-wrap justify-center gap-3">
          <button type="button" class="btn-secondary cursor-pointer" @click="resetFilters">Voir toutes les offres</button>
          <RouterLink to="/envoyer-mon-cv" class="btn-primary">Déposer mon CV</RouterLink>
        </div>
      </div>

      <div v-else class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <RouterLink
          v-for="job in filteredJobs"
          :key="job.id"
          :to="`/offres/${job.slug}`"
          class="group bg-white rounded-card p-6 border border-brand-lavender/40 hover:border-brand-pink hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
        >
          <div>
            <div class="flex items-center justify-between gap-2 mb-4">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-lavender/40 text-brand-deep text-xs font-bold">
                <Briefcase class="w-3.5 h-3.5 text-brand-purple" /> {{ job.contract }}
              </span>
              <span v-if="job.publishedAt" class="inline-flex items-center gap-1 text-xs text-brand-muted">
                <Calendar class="w-3.5 h-3.5" /> {{ formatDate(job.publishedAt) }}
              </span>
            </div>

            <h2 class="font-display text-xl font-bold text-brand-deep group-hover:text-brand-pink transition-colors mb-2">
              {{ job.title }}
            </h2>

            <div class="flex flex-wrap gap-2 text-xs font-semibold mb-4">
              <span v-if="job.location" class="inline-flex items-center gap-1 text-brand-muted">
                <MapPin class="w-3.5 h-3.5 text-brand-pink" /> {{ job.location }}
              </span>
              <span v-if="job.salaryLabel" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand-lime/40 text-brand-deep font-bold">
                <Banknote class="w-3.5 h-3.5" /> {{ job.salaryLabel }}
              </span>
            </div>

            <p v-if="job.excerpt" class="text-sm text-brand-muted line-clamp-3 leading-relaxed">
              {{ job.excerpt }}...
            </p>
          </div>

          <div class="mt-6 pt-4 border-t border-brand-lavender/30 flex items-center justify-between text-sm font-bold text-brand-purple group-hover:text-brand-pink">
            <span>Consulter l'offre</span>
            <ArrowRight class="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
          </div>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
