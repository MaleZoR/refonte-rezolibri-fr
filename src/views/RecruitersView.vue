<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { MapPin, CheckCircle2, ArrowRight, Search, Sparkles } from 'lucide-vue-next'
import FaqTabs from '../components/FaqTabs.vue'
import HighlightWord from '../components/HighlightWord.vue'
import RzSelect from '../components/ui/RzSelect.vue'
import FranceMap from '../components/FranceMap.vue'
import { trackEvent } from '../utils/tracker'
import { departments as fallbackDepts, expertiseDomains as fallbackDomains, recruiterReasons } from '../data/recruiters'

const route = useRoute()
const searchText = ref(typeof route.query.q === 'string' ? route.query.q : '')
const selectedDept = ref('')
const selectedDomain = ref('')
const selectedMapDept = ref(null)

const departments = ref(fallbackDepts)
const expertiseDomains = ref(fallbackDomains)
const recruiters = ref([])
const jobsByAgency = ref({})
const loading = ref(true)

onMounted(async () => {
  try {
    const [recRes, taxRes, jobsRes] = await Promise.all([
      fetch('/api/recruiters'),
      fetch('/api/taxonomies'),
      fetch('/api/jobs?perPage=100'),
    ])
    const recData = await recRes.json()
    if (recRes.ok && recData.ok) recruiters.value = recData.recruiters || []

    const taxData = await taxRes.json()
    if (taxRes.ok && taxData.ok) {
      if (taxData.departments?.length) departments.value = taxData.departments.map((d) => d.label)
      if (taxData.domains?.length) expertiseDomains.value = taxData.domains.map((d) => d.label)
    }

    const jobsData = await jobsRes.json()
    if (jobsRes.ok && jobsData.ok) {
      const counts = {}
      for (const o of jobsData.offers || []) {
        if (o.agencyUid) counts[o.agencyUid] = (counts[o.agencyUid] || 0) + 1
      }
      jobsByAgency.value = counts
    }
  } catch {
    recruiters.value = []
  } finally {
    loading.value = false
  }
})

function handleSelectDepartment(dep) {
  if (!dep || selectedMapDept.value?.code === dep.code) {
    selectedMapDept.value = null
    return
  }
  selectedMapDept.value = { code: dep.code, name: dep.name }
  selectedDept.value = ''
  if (dep.count === 0) {
    trackEvent('territory_demand', '/recruteurs', `${dep.code} – ${dep.name}`)
  }
}

function resetFilters() {
  searchText.value = ''
  selectedDept.value = ''
  selectedDomain.value = ''
  selectedMapDept.value = null
}

const activeDeptCode = computed(() => {
  if (selectedMapDept.value?.code) return selectedMapDept.value.code
  return selectedDept.value ? selectedDept.value.slice(0, 2) : ''
})

const activeTerritoryLabel = computed(() => {
  if (selectedMapDept.value) return `${selectedMapDept.value.code} – ${selectedMapDept.value.name}`
  if (selectedDept.value) return selectedDept.value
  if (searchText.value.trim()) return searchText.value.trim()
  return 'votre territoire'
})

const mapRecruiters = computed(() => {
  return recruiters.value.filter((rec) => {
    const q = searchText.value.trim().toLowerCase()
    const matchText =
      !q ||
      rec.name.toLowerCase().includes(q) ||
      rec.zone.toLowerCase().includes(q) ||
      rec.predilection.toLowerCase().includes(q) ||
      (rec.expertises || []).some((e) => e.toLowerCase().includes(q))
    const matchDomain = !selectedDomain.value || (rec.expertises || []).includes(selectedDomain.value)
    return matchText && matchDomain
  })
})

const filteredRecruiters = computed(() => {
  const code = activeDeptCode.value
  return mapRecruiters.value.filter((rec) => {
    if (!code) return true
    return (rec.departments || []).some((d) => {
      if (code === '2A' || code === '2B') return d === code || d === '20'
      return d === code
    })
  })
})
</script>

<template>
  <div>
    <section class="bg-brand-navy text-white pt-32 pb-16 lg:pt-36 lg:pb-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <span class="inline-block px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-extrabold uppercase tracking-wider text-brand-lime mb-4">
          Annuaire Rézolibri
        </span>
        <h1 class="text-3xl sm:text-5xl font-extrabold max-w-3xl leading-tight">
          Trouvez votre <HighlightWord variant="stabilo" tone="pink">manager de carrière</HighlightWord> Rézolibri
        </h1>
        <p class="mt-4 text-slate-100/90 max-w-2xl text-base sm:text-lg">
          Filtrez par région sur la carte interactive, par département ou par domaine d'expertise.
        </p>

        <div class="mt-8 bg-white rounded-2xl p-4 shadow-xl text-slate-900 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div class="relative">
            <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              v-model="searchText"
              type="search"
              inputmode="search"
              enterkeyhint="search"
              autocomplete="off"
              placeholder="Nom, ville, secteur..."
              class="w-full min-h-[48px] pl-10 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-base sm:text-sm slash-input"
            />
          </div>
          <RzSelect
            v-model="selectedDept"
            :options="departments"
            placeholder="Tous les départements"
            searchable
            aria-label="Filtrer par département"
          />
          <RzSelect
            v-model="selectedDomain"
            :options="expertiseDomains"
            placeholder="Tous les domaines d'expertise"
            searchable
            aria-label="Filtrer par domaine d'expertise"
          />
        </div>
      </div>
    </section>

    <section class="py-12 lg:py-16 bg-brand-cream">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div class="lg:col-span-5 min-w-0 lg:sticky lg:top-28">
          <FranceMap
            :recruiters="mapRecruiters"
            :selected-dept-code="activeDeptCode"
            @select-department="handleSelectDepartment"
          />
        </div>

        <div class="lg:col-span-7 min-w-0">
          <p class="text-sm font-extrabold text-brand-royal mb-5">
            <span v-if="loading">Chargement des managers de carrières...</span>
            <span v-else>{{ filteredRecruiters.length }} manager(s) de carrières affiché(s)</span>
          </p>

          <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div v-for="n in 4" :key="n" class="h-72 rounded-3xl bg-white border border-slate-200 animate-pulse" />
          </div>

          <div v-else-if="filteredRecruiters.length === 0 && activeDeptCode" class="slash-grad-border">
            <div class="bg-brand-navy text-white rounded-3xl p-8 sm:p-10 space-y-6">
              <span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 text-xs font-extrabold uppercase tracking-wider text-brand-lime">
                <Sparkles class="w-4 h-4" />
                Secteur sans manager Rézolibri référencé
              </span>
              <h2 class="text-2xl sm:text-4xl font-extrabold leading-tight">
                Devenez le 1er Colibri sur <HighlightWord variant="stabilo" tone="lime">{{ activeTerritoryLabel }}</HighlightWord>
              </h2>
              <p class="text-slate-100/90 leading-relaxed">
                Aucun manager de carrières n'est encore positionné sur ce département. C'est l'opportunité idéale pour développer votre activité d'indépendant sur un secteur ouvert avec tout l'écosystème Rézolibri.
              </p>
              <ul class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-bold">
                <li class="p-3.5 rounded-2xl bg-white/10 border border-white/15">Secteur ouvert à fort potentiel</li>
                <li class="p-3.5 rounded-2xl bg-white/10 border border-white/15">Outils CRM, CVthèque &amp; Sourcing territorial</li>
                <li class="p-3.5 rounded-2xl bg-white/10 border border-white/15">Zéro droit d'entrée, grille claire</li>
              </ul>
              <div class="flex flex-wrap gap-3 pt-2">
                <RouterLink
                  :to="`/espace-recruteurs-rejoindre-le-reseau?zone=${encodeURIComponent(activeTerritoryLabel)}`"
                  class="btn-lime"
                  @click="trackEvent('form_submit', '/recruteurs', `territory:${activeTerritoryLabel}`)"
                >
                  <span>Développer ce territoire</span>
                  <ArrowRight class="w-4 h-4" />
                </RouterLink>
                <RouterLink to="/espace-recruteurs#simulateur" class="btn-slash-outline">
                  Simuler mes revenus
                </RouterLink>
                <button type="button" class="inline-flex items-center min-h-[44px] text-xs font-bold text-slate-300 hover:text-white underline px-3" @click="resetFilters">
                  Voir tous les managers
                </button>
              </div>
            </div>
          </div>

          <div v-else-if="filteredRecruiters.length === 0" class="slash-card p-8 sm:p-10 text-center space-y-5">
            <h2 class="text-2xl font-extrabold text-brand-navy">
              Aucun manager trouvé pour "{{ searchText || selectedDomain }}"
            </h2>
            <p class="text-sm text-slate-600 max-w-lg mx-auto">
              Nos managers interviennent sur plusieurs secteurs et métiers proches. Déposez votre CV ou réinitialisez les filtres pour découvrir toute l'équipe.
            </p>
            <div class="flex flex-wrap justify-center gap-3">
              <RouterLink
                :to="`/envoyer-mon-cv${searchText ? `?poste=${encodeURIComponent(searchText)}` : ''}`"
                class="btn-primary"
              >
                Déposer mon CV
              </RouterLink>
              <button type="button" class="btn-secondary" @click="resetFilters">
                Voir tous les managers
              </button>
            </div>
          </div>

          <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <article v-for="rec in filteredRecruiters" :key="rec.id" class="slash-card p-6 flex flex-col justify-between min-w-0">
              <div class="space-y-4">
                <div class="flex items-center gap-4">
                  <img
                    v-if="rec.photo"
                    :src="rec.photo"
                    :alt="rec.name"
                    class="w-16 h-16 rounded-full object-cover object-top shrink-0"
                    loading="lazy"
                  />
                  <div
                    v-else
                    class="w-16 h-16 rounded-full bg-brand-navy text-white font-extrabold text-lg flex items-center justify-center shrink-0"
                  >
                    {{ rec.initials }}
                  </div>
                  <div class="min-w-0">
                    <h2 class="text-xl font-extrabold text-brand-navy">{{ rec.name }}</h2>
                    <p class="text-sm font-semibold text-brand-pink flex items-center gap-1 mt-0.5">
                      <MapPin class="w-4 h-4 shrink-0" />
                      {{ rec.zone }}
                    </p>
                    <span
                      v-if="rec.clicnworkAgencyUid && jobsByAgency[rec.clicnworkAgencyUid]"
                      class="inline-block mt-1.5 px-2.5 py-0.5 rounded-full bg-brand-limeSoft text-brand-ink border border-brand-lime text-[11px] font-extrabold"
                    >
                      {{ jobsByAgency[rec.clicnworkAgencyUid] }} offre(s) en cours
                    </span>
                  </div>
                </div>

                <div>
                  <p class="text-xs font-extrabold uppercase text-slate-400">Prédilection</p>
                  <p class="text-sm font-bold text-slate-800">{{ rec.predilection || 'Multi-secteurs' }}</p>
                </div>

                <div class="flex flex-wrap gap-1.5">
                  <span
                    v-for="exp in rec.expertises"
                    :key="exp"
                    class="px-2.5 py-1 rounded-lg bg-brand-soft text-brand-navy text-xs font-bold"
                  >
                    {{ exp }}
                  </span>
                </div>

                <blockquote v-if="rec.motto" class="text-sm italic text-slate-600 border-l-4 border-brand-pink pl-3">
                  "{{ rec.motto }}"
                </blockquote>
              </div>

              <RouterLink :to="`/recruteurs/${rec.id}`" class="btn-primary w-full justify-center mt-6 text-sm">
                <span>Contacter {{ rec.name.split(' ')[0] }}</span>
                <ArrowRight class="w-4 h-4" />
              </RouterLink>
            </article>
          </div>
        </div>
      </div>
    </section>

    <section class="py-14 bg-white">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="text-2xl sm:text-3xl font-extrabold text-brand-navy mb-6">
          Les bonnes raisons de choisir un manager de carrières Rézolibri
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          <div v-for="reason in recruiterReasons" :key="reason" class="flex items-start gap-3 p-4 rounded-xl bg-brand-cream border border-brand-lavender/40">
            <CheckCircle2 class="w-5 h-5 text-brand-violet shrink-0 mt-0.5" />
            <p class="text-sm font-semibold text-slate-800">{{ reason }}</p>
          </div>
        </div>

        <div class="rounded-2xl bg-brand-navy text-white p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 class="text-2xl font-extrabold">Trouver le job qui vous correspond !</h3>
            <p class="text-sm text-slate-100 mt-1">Transmettez votre CV pour être rappelé rapidement par un manager local.</p>
          </div>
          <RouterLink to="/envoyer-mon-cv" class="btn-primary shrink-0">
            Envoyer votre CV
          </RouterLink>
        </div>
      </div>
    </section>

    <FaqTabs default-tab="candidats" />
  </div>
</template>
