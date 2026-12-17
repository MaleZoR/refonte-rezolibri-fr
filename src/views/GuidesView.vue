<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { ArrowRight } from 'lucide-vue-next'

const props = defineProps({
  initialFilter: { type: String, default: 'all' },
})

const activeFilter = ref(props.initialFilter || 'all')
const articles = ref([])
const loading = ref(true)

watch(() => props.initialFilter, (val) => {
  activeFilter.value = val || 'all'
})

const filterTabs = [
  { id: 'all', label: 'Tous les guides' },
  { id: 'candidats', label: 'Guides Candidats' },
  { id: 'entreprises', label: 'Guides Entreprises' },
  { id: 'recruteurs', label: 'Guides Recruteurs' },
  { id: 'engagements', label: 'Actualités & engagements' },
]

onMounted(async () => {
  try {
    const res = await fetch('/api/articles')
    const data = await res.json()
    if (res.ok && data.ok) articles.value = data.articles || []
  } finally {
    loading.value = false
  }
})

const filteredArticles = computed(() => {
  if (activeFilter.value === 'all') return articles.value
  if (activeFilter.value === 'engagements') {
    return articles.value.filter((a) => (a.categories || []).includes('Actualités et engagements'))
  }
  return articles.value.filter((a) => a.audience === activeFilter.value || a.audience === 'both')
})
</script>

<template>
  <div>
    <section class="bg-brand-navy text-white pt-32 pb-14 lg:pt-36 lg:pb-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <span class="inline-block px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-extrabold uppercase tracking-wider text-brand-lime mb-4">
          Ressources &amp; Guides
        </span>
        <h1 class="text-3xl sm:text-5xl font-extrabold max-w-3xl leading-tight">
          Les guides pratiques Rézolibri
        </h1>
        <p class="mt-4 text-slate-100/90 max-w-2xl">
          Conseils recherche d'emploi, stratégies RH pour les entreprises et guides dédiés aux managers de carrières indépendants.
        </p>

        <div class="mt-8 flex flex-wrap gap-2.5">
          <button
            v-for="tab in filterTabs"
            :key="tab.id"
            type="button"
            class="min-h-[48px] px-5 py-2.5 rounded-full font-bold text-sm transition-all"
            :class="activeFilter === tab.id ? 'bg-brand-pink text-white shadow-lg' : 'bg-white/15 text-white hover:bg-white/25'"
            @click="activeFilter = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>
    </section>

    <section class="py-14 lg:py-20 bg-brand-cream">
      <div v-if="loading" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div v-for="n in 6" :key="n" class="h-80 rounded-3xl bg-white animate-pulse" />
      </div>

      <div v-else class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <RouterLink
          v-for="art in filteredArticles"
          :key="art.id"
          :to="`/guides/${art.slug}`"
          class="slash-card overflow-hidden flex flex-col group"
        >
          <img
            v-if="art.image"
            :src="art.image"
            :alt="art.title"
            class="w-full h-48 object-cover"
            loading="lazy"
          />
          <div class="p-6 flex-1 flex flex-col justify-between">
            <div>
              <div class="flex flex-wrap gap-1.5 mb-2.5">
                <span
                  v-for="cat in art.categories"
                  :key="cat"
                  class="px-2.5 py-0.5 rounded-md bg-brand-soft text-brand-navy text-[11px] font-bold"
                >
                  {{ cat }}
                </span>
              </div>
              <p class="text-xs font-bold text-brand-pink mb-1.5">{{ art.publishedDate }}</p>
              <h2 class="text-lg font-extrabold text-brand-navy group-hover:text-brand-pink transition-colors leading-snug mb-2 break-words">
                {{ art.title }}
              </h2>
              <p class="text-sm text-slate-600 leading-relaxed break-words">{{ art.excerpt }}</p>
            </div>
            <span class="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-brand-royal group-hover:text-brand-pink">
              <span>Lire l'article</span>
              <ArrowRight class="w-4 h-4" />
            </span>
          </div>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
