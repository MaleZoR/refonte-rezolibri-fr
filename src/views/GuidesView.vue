<script setup>
import { ref, computed, watch } from 'vue'
import { articlesList } from '../data/articles'

const props = defineProps({
  initialFilter: { type: String, default: 'all' },
})

const activeFilter = ref(props.initialFilter)

watch(() => props.initialFilter, (val) => {
  activeFilter.value = val || 'all'
})

const filterTabs = [
  { id: 'all', label: 'Tous les guides' },
  { id: 'candidats', label: 'Guides Candidats' },
  { id: 'entreprises', label: 'Guides Entreprises' },
  { id: 'engagements', label: 'Actualités & engagements' },
]

const filteredArticles = computed(() => {
  if (activeFilter.value === 'all') return articlesList
  if (activeFilter.value === 'engagements') {
    return articlesList.filter((a) => a.categories.includes('Actualités et engagements'))
  }
  return articlesList.filter((a) => a.audience === activeFilter.value || a.audience === 'both')
})
</script>

<template>
  <div>
    <section class="bg-gradient-to-r from-brand-navy via-brand-royal to-brand-violet text-white py-14 lg:py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <span class="inline-block px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-extrabold uppercase tracking-wider text-sky-200 mb-4">
          Ressources &amp; Guides
        </span>
        <h1 class="text-3xl sm:text-5xl font-extrabold max-w-3xl leading-tight">
          Les guides pratiques Rézolibri
        </h1>
        <p class="mt-4 text-slate-100/90 max-w-2xl">
          Conseils recherche d'emploi, stratégies RH pour les entreprises et actualités du réseau Rézolibri.
        </p>

        <div class="mt-8 flex flex-wrap gap-2.5">
          <button
            v-for="tab in filterTabs"
            :key="tab.id"
            type="button"
            class="min-h-[48px] px-5 py-2.5 rounded-xl font-bold text-sm transition-all"
            :class="activeFilter === tab.id ? 'bg-white text-brand-navy shadow-lg' : 'bg-white/15 text-white hover:bg-white/25'"
            @click="activeFilter = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>
    </section>

    <section class="py-14 lg:py-20 bg-slate-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <article v-for="art in filteredArticles" :key="art.id" class="slash-card overflow-hidden flex flex-col">
          <img :src="art.image" :alt="art.title" class="w-full h-48 object-cover" loading="lazy" />
          <div class="p-6 flex-1 flex flex-col justify-between">
            <div>
              <div class="flex flex-wrap gap-1.5 mb-2.5">
                <span
                  v-for="cat in art.categories"
                  :key="cat"
                  class="px-2.5 py-0.5 rounded-md bg-brand-electric/10 text-brand-royal text-[11px] font-bold"
                >
                  {{ cat }}
                </span>
              </div>
              <p class="text-xs font-bold text-brand-cyan mb-1.5">{{ art.date }}</p>
              <h2 class="text-lg font-extrabold text-brand-navy leading-snug mb-2">{{ art.title }}</h2>
              <p class="text-sm text-slate-600 leading-relaxed">{{ art.excerpt }}</p>
            </div>
            <RouterLink to="/contact" class="mt-4 text-sm font-extrabold text-brand-royal hover:text-brand-violet">
              Échanger avec un manager →
            </RouterLink>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>
