<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'
import { Star, MessageSquarePlus, Quote } from 'lucide-vue-next'
import HighlightWord from './HighlightWord.vue'

const reviews = ref([])
const average = ref(0)
const count = ref(0)
const loading = ref(true)

const audienceLabels = {
  candidat: { label: 'Candidat', classes: 'bg-brand-soft text-brand-navy' },
  entreprise: { label: 'Entreprise', classes: 'bg-brand-limeSoft text-brand-ink border border-brand-lime' },
  manager: { label: 'Manager', classes: 'bg-brand-pinkSoft text-brand-navy' },
}

const formattedAverage = computed(() => {
  if (!average.value) return '0.0'
  return Number(average.value).toFixed(1).replace('.', ',')
})

function removeJsonLd() {
  const existing = document.getElementById('reviews-jsonld')
  if (existing) existing.remove()
}

function injectJsonLd(avgVal, totalCount) {
  removeJsonLd()
  if (!totalCount || totalCount <= 0) return

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'EmploymentAgency',
    name: 'Rézolibri',
    url: window.location.origin,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: Number(avgVal).toFixed(1),
      reviewCount: totalCount,
      bestRating: '5',
      worstRating: '1',
    },
  }

  const script = document.createElement('script')
  script.id = 'reviews-jsonld'
  script.type = 'application/ld+json'
  script.textContent = JSON.stringify(schema)
  document.head.appendChild(script)
}

function badgeFor(audience) {
  const key = String(audience || 'candidat').toLowerCase()
  return audienceLabels[key] || audienceLabels.candidat
}

onMounted(async () => {
  try {
    const res = await fetch('/api/reviews')
    if (res.ok) {
      const data = await res.json()
      const list = Array.isArray(data) ? data : (data.reviews || data.items || [])
      reviews.value = list
      count.value = typeof data.count === 'number' ? data.count : list.length
      if (typeof data.average === 'number') {
        average.value = data.average
      } else if (list.length > 0) {
        const sum = list.reduce((acc, r) => acc + Number(r.rating || 0), 0)
        average.value = sum / list.length
      }
      if (count.value > 0) {
        injectJsonLd(average.value, count.value)
      }
    }
  } catch {
    reviews.value = []
  } finally {
    loading.value = false
  }
})

onUnmounted(() => {
  removeJsonLd()
})
</script>

<template>
  <section class="py-16 lg:py-24 bg-brand-cream overflow-x-clip">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div class="max-w-2xl">
          <h2 class="text-3xl sm:text-4xl font-extrabold text-brand-navy leading-tight">
            Ils nous font <HighlightWord variant="stabilo" tone="lime">confiance</HighlightWord>
          </h2>
          <p class="mt-3 text-slate-600 text-base sm:text-lg">
            Retours authentiques de candidats, d'entreprises et de managers de carrières du réseau Rézolibri.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-4">
          <div v-if="count > 0" class="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white border-2 border-brand-soft shadow-sm">
            <div class="flex items-center gap-0.5">
              <Star
                v-for="i in 5"
                :key="i"
                class="w-4 h-4"
                :class="i <= Math.round(average) ? 'text-brand-pink fill-brand-pink' : 'text-brand-lavender/50'"
              />
            </div>
            <span class="text-sm font-extrabold text-brand-navy">
              {{ formattedAverage }}/5
            </span>
            <span class="text-xs font-semibold text-slate-500">
              ({{ count }} avis)
            </span>
          </div>

          <RouterLink to="/donner-mon-avis" class="btn-primary">
            <MessageSquarePlus class="w-4 h-4" />
            Donner mon avis
          </RouterLink>
        </div>
      </div>

      <div v-if="loading" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div v-for="n in 3" :key="n" class="slash-card p-6 bg-white space-y-4 animate-pulse">
          <div class="h-5 w-24 bg-brand-soft rounded-full" />
          <div class="h-16 w-full bg-brand-soft rounded" />
          <div class="h-4 w-32 bg-brand-soft rounded" />
        </div>
      </div>

      <div v-else-if="reviews.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <article
          v-for="rev in reviews"
          :key="rev.id || `${rev.authorName}-${rev.createdAt}`"
          class="slash-card p-6 bg-white border-2 border-brand-soft flex flex-col justify-between gap-5"
        >
          <div class="space-y-4">
            <div class="flex items-center justify-between gap-2">
              <span
                class="px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider"
                :class="badgeFor(rev.audience).classes"
              >
                {{ badgeFor(rev.audience).label }}
              </span>

              <div role="img" class="flex items-center gap-0.5" :aria-label="`Note ${rev.rating} sur 5`">
                <Star
                  v-for="i in 5"
                  :key="i"
                  class="w-4 h-4"
                  :class="i <= Number(rev.rating || 5) ? 'text-amber-400 fill-amber-400' : 'text-slate-200'"
                />
              </div>
            </div>

            <div class="relative">
              <Quote class="w-5 h-5 text-brand-pink/40 mb-1.5" />
              <p class="text-sm sm:text-base text-brand-ink leading-relaxed">
                {{ rev.comment }}
              </p>
            </div>
          </div>

          <div class="pt-4 border-t border-brand-soft">
            <p class="text-sm font-extrabold text-brand-navy">{{ rev.authorName }}</p>
            <p v-if="rev.authorRole" class="text-xs font-semibold text-slate-500 mt-0.5">
              {{ rev.authorRole }}
            </p>
          </div>
        </article>
      </div>

      <div
        v-else
        class="slash-card p-8 sm:p-12 bg-white border-2 border-brand-soft text-center max-w-2xl mx-auto space-y-4"
      >
        <div class="w-14 h-14 mx-auto rounded-2xl bg-brand-soft text-brand-pink flex items-center justify-center">
          <Star class="w-7 h-7 fill-brand-pink" />
        </div>
        <h3 class="text-xl sm:text-2xl font-extrabold text-brand-navy">
          Soyez le premier à partager votre expérience
        </h3>
        <p class="text-sm sm:text-base text-slate-600">
          Vous avez échangé avec un manager de carrières Rézolibri ? Laissez votre avis en moins d'une minute.
        </p>
        <div class="pt-2">
          <RouterLink to="/donner-mon-avis" class="btn-primary">
            <MessageSquarePlus class="w-4 h-4" />
            Laisser le premier avis
          </RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>
