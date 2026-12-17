<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { MapPin, ArrowRight, Search, UserCheck } from 'lucide-vue-next'
import HighlightWord from './HighlightWord.vue'
import RzSelect from './ui/RzSelect.vue'
import { trackEvent } from '../utils/tracker'

const props = defineProps({
  jobs: { type: Array, default: () => [] },
  jobsTotal: { type: Number, default: 0 },
  loading: { type: Boolean, default: false },
  recruiterByAgency: { type: Object, default: () => ({}) },
})

const router = useRouter()
const searchTab = ref('job')
const quickQuery = ref('')
const quickLocation = ref('')
const quickContract = ref('')

const contractOptions = [
  { label: 'Tous contrats', value: '' },
  { label: 'CDI', value: 'CDI' },
  { label: 'CDD', value: 'CDD' },
  { label: 'Intérim', value: 'Interim' },
  { label: 'Saisonnier', value: 'Saisonnier' },
]

function interleaveByAgency(list) {
  const buckets = new Map()
  for (const job of list) {
    const key = job.agencyUid || 'other'
    if (!buckets.has(key)) buckets.set(key, [])
    buckets.get(key).push(job)
  }
  const queues = [...buckets.values()]
  const out = []
  let added = true
  while (added) {
    added = false
    for (const q of queues) {
      if (q.length) {
        out.push(q.shift())
        added = true
      }
    }
  }
  return out
}

const diversifiedJobs = computed(() => interleaveByAgency(props.jobs).slice(0, 18))

const rowOne = computed(() => diversifiedJobs.value.filter((_, i) => i % 2 === 0))
const rowTwo = computed(() => {
  const second = diversifiedJobs.value.filter((_, i) => i % 2 === 1)
  return second.length ? second : rowOne.value
})

function goSearch() {
  if (searchTab.value === 'job') {
    const query = {}
    if (quickQuery.value.trim()) query.q = quickQuery.value.trim()
    if (quickLocation.value.trim()) query.where = quickLocation.value.trim()
    if (quickContract.value) query.contract = quickContract.value
    router.push({ path: '/offres', query })
  } else {
    const q = quickLocation.value.trim() || quickQuery.value.trim()
    router.push({ path: '/recruteurs', query: q ? { q } : {} })
  }
}
</script>

<template>
  <section id="offres" class="py-16 lg:py-24 bg-white overflow-hidden">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="space-y-6 mb-10">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span class="section-tag mb-3 inline-flex items-center gap-2">
              <span class="relative flex h-2.5 w-2.5">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-lime opacity-75" />
                <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-lime" />
              </span>
              <span>{{ jobsTotal || jobs.length }} opportunités en cours</span>
            </span>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-brand-navy">
              Trouver votre <HighlightWord variant="stabilo" tone="pink">job</HighlightWord>
            </h2>
          </div>
        </div>

        <div class="rounded-2xl bg-brand-soft/60 border border-brand-lavender/40 p-4 sm:p-5">
          <div class="flex flex-wrap gap-2 mb-3">
            <button
              type="button"
              class="min-h-[48px] px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-all cursor-pointer"
              :class="searchTab === 'job' ? 'bg-brand-navy text-white shadow' : 'bg-white text-brand-navy border border-brand-lavender/40 hover:bg-brand-soft'"
              @click="searchTab = 'job'"
            >
              Trouver un job
            </button>
            <button
              type="button"
              class="min-h-[48px] px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-all cursor-pointer"
              :class="searchTab === 'recruiter' ? 'bg-brand-navy text-white shadow' : 'bg-white text-brand-navy border border-brand-lavender/40 hover:bg-brand-soft'"
              @click="searchTab = 'recruiter'"
            >
              Trouver un manager de carrières
            </button>
          </div>

          <form class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center" @submit.prevent="goSearch">
            <div class="relative" :class="searchTab === 'job' ? 'sm:col-span-4' : 'sm:col-span-5'">
              <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                v-model="quickQuery"
                type="search"
                inputmode="search"
                enterkeyhint="search"
                autocomplete="off"
                :placeholder="searchTab === 'job' ? 'Quoi ? (métier, secteur...)' : 'Secteur ou expertise...'"
                class="w-full min-h-[48px] pl-10 pr-3 rounded-xl border border-brand-lavender/50 bg-white text-base sm:text-sm slash-input"
              />
            </div>
            <div class="relative" :class="searchTab === 'job' ? 'sm:col-span-3' : 'sm:col-span-4'">
              <MapPin class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                v-model="quickLocation"
                type="text"
                inputmode="text"
                enterkeyhint="search"
                autocomplete="address-level2"
                placeholder="Où ? (ville, département)"
                class="w-full min-h-[48px] pl-10 pr-3 rounded-xl border border-brand-lavender/50 bg-white text-base sm:text-sm slash-input"
              />
            </div>
            <div v-if="searchTab === 'job'" class="sm:col-span-3">
              <RzSelect
                v-model="quickContract"
                :options="contractOptions"
                placeholder="Tous contrats"
                aria-label="Filtrer par contrat"
              />
            </div>
            <div :class="searchTab === 'job' ? 'sm:col-span-2' : 'sm:col-span-3'">
              <button type="submit" class="btn-primary w-full justify-center cursor-pointer">
                Rechercher
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <div v-if="loading" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-4">
      <div v-for="n in 3" :key="n" class="h-36 rounded-2xl bg-slate-100 animate-pulse" />
    </div>

    <div v-else-if="diversifiedJobs.length" class="relative py-2 space-y-5 overflow-hidden">
      <div class="hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-white to-transparent z-10" />
      <div class="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-white to-transparent z-10" />

      <div class="flex w-max gap-5 rz-marquee-left hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]">
        <RouterLink
          v-for="(job, idx) in [...rowOne, ...rowOne]"
          :key="`r1-${job.id}-${idx}`"
          :to="`/offres/${job.slug}`"
          class="group shrink-0 w-[300px] sm:w-[340px] rounded-2xl bg-white border border-brand-lavender/50 hover:border-brand-pink hover:-translate-y-1 hover:shadow-xl transition-all duration-300 p-5 flex flex-col justify-between"
          @click="trackEvent('click_offer', '/', job.title)"
        >
          <div>
            <div class="flex items-center justify-between gap-2 mb-3">
              <span class="px-2.5 py-1 rounded-md text-[11px] font-extrabold uppercase bg-brand-soft text-brand-navy">
                {{ job.contract }}
              </span>
              <span v-if="job.salaryLabel" class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-brand-limeSoft text-brand-ink">
                {{ job.salaryLabel }}
              </span>
            </div>
            <h3 class="font-extrabold text-brand-navy group-hover:text-brand-pink transition-colors line-clamp-1 text-base">
              {{ job.title }}
            </h3>
            <p class="text-xs text-slate-500 mt-1.5 flex items-center gap-1 truncate">
              <MapPin class="w-3.5 h-3.5 text-brand-pink shrink-0" />
              <span class="truncate">{{ job.location }}</span>
            </p>
          </div>
          <div class="mt-4 pt-3 border-t border-brand-soft flex items-center justify-between gap-2">
            <span v-if="job.agencyUid && recruiterByAgency[job.agencyUid]" class="min-w-0 inline-flex items-center gap-1.5 text-[11px] font-bold text-brand-royal truncate">
              <UserCheck class="w-3.5 h-3.5 text-brand-pink shrink-0" />
              <span class="truncate">{{ recruiterByAgency[job.agencyUid].name }}</span>
            </span>
            <span v-else class="text-[11px] font-bold text-brand-royal">Offre Rézolibri</span>
            <ArrowRight class="w-4 h-4 text-slate-400 group-hover:text-brand-pink group-hover:translate-x-1 transition-all shrink-0" />
          </div>
        </RouterLink>
      </div>

      <div class="flex w-max gap-5 rz-marquee-right hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]">
        <RouterLink
          v-for="(job, idx) in [...rowTwo, ...rowTwo]"
          :key="`r2-${job.id}-${idx}`"
          :to="`/offres/${job.slug}`"
          class="group shrink-0 w-[300px] sm:w-[340px] rounded-2xl bg-brand-cream/70 border border-brand-lavender/50 hover:border-brand-pink hover:bg-white hover:-translate-y-1 hover:shadow-xl transition-all duration-300 p-5 flex flex-col justify-between"
          @click="trackEvent('click_offer', '/', job.title)"
        >
          <div>
            <div class="flex items-center justify-between gap-2 mb-3">
              <span class="px-2.5 py-1 rounded-md text-[11px] font-extrabold uppercase bg-brand-soft text-brand-navy">
                {{ job.contract }}
              </span>
              <span v-if="job.salaryLabel" class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-brand-limeSoft text-brand-ink">
                {{ job.salaryLabel }}
              </span>
            </div>
            <h3 class="font-extrabold text-brand-navy group-hover:text-brand-pink transition-colors line-clamp-1 text-base">
              {{ job.title }}
            </h3>
            <p class="text-xs text-slate-500 mt-1.5 flex items-center gap-1 truncate">
              <MapPin class="w-3.5 h-3.5 text-brand-pink shrink-0" />
              <span class="truncate">{{ job.location }}</span>
            </p>
          </div>
          <div class="mt-4 pt-3 border-t border-brand-soft flex items-center justify-between gap-2">
            <span v-if="job.agencyUid && recruiterByAgency[job.agencyUid]" class="min-w-0 inline-flex items-center gap-1.5 text-[11px] font-bold text-brand-royal truncate">
              <UserCheck class="w-3.5 h-3.5 text-brand-pink shrink-0" />
              <span class="truncate">{{ recruiterByAgency[job.agencyUid].name }}</span>
            </span>
            <span v-else class="text-[11px] font-bold text-brand-royal">Offre Rézolibri</span>
            <ArrowRight class="w-4 h-4 text-slate-400 group-hover:text-brand-pink group-hover:translate-x-1 transition-all shrink-0" />
          </div>
        </RouterLink>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 flex flex-wrap justify-center gap-4">
      <RouterLink to="/offres" class="btn-primary">
        <span>Explorer les {{ jobsTotal || jobs.length }} offres</span>
        <ArrowRight class="w-4 h-4" />
      </RouterLink>
      <RouterLink to="/envoyer-mon-cv" class="btn-secondary">
        <span>Déposer mon CV</span>
        <ArrowRight class="w-4 h-4" />
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
@keyframes rzMarqueeLeft {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}
@keyframes rzMarqueeRight {
  0% { transform: translateX(-50%); }
  100% { transform: translateX(0); }
}
.rz-marquee-left {
  animation: rzMarqueeLeft 52s linear infinite;
}
.rz-marquee-right {
  animation: rzMarqueeRight 58s linear infinite;
}
</style>
