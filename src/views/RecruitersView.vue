<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { MapPin, CheckCircle2, ArrowRight, Search } from 'lucide-vue-next'
import FaqTabs from '../components/FaqTabs.vue'
import HighlightWord from '../components/HighlightWord.vue'
import { departments, expertiseDomains, recruiterReasons } from '../data/recruiters'

const route = useRoute()
const searchText = ref(typeof route.query.q === 'string' ? route.query.q : '')
const selectedDept = ref('')
const selectedDomain = ref('')

const recruiters = ref([])
const loading = ref(true)

onMounted(async () => {
  try {
    const res = await fetch('/api/recruiters')
    const data = await res.json()
    if (res.ok && data.ok) recruiters.value = data.recruiters || []
  } catch {
    recruiters.value = []
  } finally {
    loading.value = false
  }
})

const filteredRecruiters = computed(() => {
  return recruiters.value.filter((rec) => {
    const q = searchText.value.trim().toLowerCase()
    const matchText =
      !q ||
      rec.name.toLowerCase().includes(q) ||
      rec.zone.toLowerCase().includes(q) ||
      rec.predilection.toLowerCase().includes(q)
    const deptCode = selectedDept.value ? selectedDept.value.slice(0, 2) : ''
    const matchDept = !deptCode || (rec.departments || []).includes(deptCode)
    const matchDomain = !selectedDomain.value || (rec.expertises || []).includes(selectedDomain.value)
    return matchText && matchDept && matchDomain
  })
})
</script>

<template>
  <div>
    <section class="bg-brand-navy text-white pt-32 pb-16 lg:pt-36 lg:pb-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <span class="inline-block px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-extrabold uppercase tracking-wider text-sky-200 mb-4">
          Annuaire Rézolibri
        </span>
        <h1 class="text-3xl sm:text-5xl font-extrabold max-w-3xl leading-tight">
          Trouvez votre <HighlightWord variant="stabilo" tone="pink">manager de carrière</HighlightWord> Rézolibri
        </h1>
        <p class="mt-4 text-slate-100/90 max-w-2xl text-base sm:text-lg">
          Accédez aux fiches détaillées de nos recruteurs indépendants locaux pour optimiser votre recherche d'emploi ou vos recrutements.
        </p>

        <div class="mt-8 bg-white rounded-2xl p-4 shadow-xl text-slate-900 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div class="relative">
            <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              v-model="searchText"
              type="text"
              placeholder="Nom, ville, secteur..."
              class="w-full min-h-[48px] pl-10 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-sm slash-input"
            />
          </div>
          <select
            v-model="selectedDept"
            aria-label="Filtrer par département"
            class="min-h-[48px] px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold slash-input"
          >
            <option value="">Tous les départements (25)</option>
            <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
          </select>
          <select
            v-model="selectedDomain"
            aria-label="Filtrer par domaine d'expertise"
            class="min-h-[48px] px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold slash-input"
          >
            <option value="">Tous les domaines d'expertise</option>
            <option v-for="dom in expertiseDomains" :key="dom" :value="dom">{{ dom }}</option>
          </select>
        </div>
      </div>
    </section>

    <section class="py-14 lg:py-20 bg-slate-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p class="text-sm font-extrabold text-brand-royal mb-6">
          <span v-if="loading">Chargement des managers de carrières...</span>
          <span v-else>{{ filteredRecruiters.length }} manager(s) de carrières affiché(s)</span>
        </p>

        <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="n in 3" :key="n" class="h-72 rounded-3xl bg-white border border-slate-200 animate-pulse" />
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <article v-for="rec in filteredRecruiters" :key="rec.id" class="slash-card p-6 flex flex-col justify-between">
            <div class="space-y-4">
              <div class="flex items-center gap-4">
                <img
                  v-if="rec.photo"
                  :src="rec.photo"
                  :alt="rec.name"
                  class="w-16 h-16 rounded-2xl object-cover bg-brand-soft border-2 border-brand-lavender/60 shrink-0"
                  loading="lazy"
                />
                <div
                  v-else
                  class="w-16 h-16 rounded-2xl bg-brand-navy text-white font-extrabold text-lg flex items-center justify-center shrink-0"
                >
                  {{ rec.initials }}
                </div>
                <div>
                  <h2 class="text-xl font-extrabold text-brand-navy">{{ rec.name }}</h2>
                  <p class="text-sm font-semibold text-brand-pink flex items-center gap-1 mt-0.5">
                    <MapPin class="w-4 h-4 shrink-0" />
                    {{ rec.zone }}
                  </p>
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

            <RouterLink to="/contact" class="btn-primary w-full justify-center mt-6 text-sm">
              <span>Contacter {{ rec.name.split(' ')[0] }}</span>
              <ArrowRight class="w-4 h-4" />
            </RouterLink>
          </article>
        </div>
      </div>
    </section>

    <section class="py-14 bg-white">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="text-2xl sm:text-3xl font-extrabold text-brand-navy mb-6">
          Les bonnes raisons de choisir un manager de carrières Rézolibri
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          <div v-for="reason in recruiterReasons" :key="reason" class="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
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

    <FaqTabs />
  </div>
</template>
