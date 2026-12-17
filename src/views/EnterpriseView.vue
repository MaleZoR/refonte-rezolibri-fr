<script setup>
import { ref, onMounted } from 'vue'
import { Building2, ArrowRight, CheckCircle2 } from 'lucide-vue-next'
import EnterpriseModal from '../components/EnterpriseModal.vue'
import HighlightWord from '../components/HighlightWord.vue'
import { enterpriseSectors, enterpriseSolutions } from '../data/solutions'

const modalOpen = ref(false)
const enterpriseArticles = ref([])

onMounted(async () => {
  try {
    const res = await fetch('/api/articles?audience=entreprises')
    const data = await res.json()
    if (res.ok && data.ok) enterpriseArticles.value = (data.articles || []).slice(0, 3)
  } catch {
    enterpriseArticles.value = []
  }
})
</script>

<template>
  <div>
    <section class="relative overflow-hidden bg-brand-navy text-white pt-32 pb-16 lg:pt-36 lg:pb-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div class="lg:col-span-7 space-y-6">
          <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-extrabold uppercase tracking-wider text-brand-lime">
            <Building2 class="w-4 h-4" />
            Espace Entreprises
          </span>
          <h1 class="text-3xl sm:text-5xl font-extrabold leading-tight">
            Trouvez les <HighlightWord variant="stabilo" tone="lime">talents</HighlightWord> qui feront grandir votre entreprise
          </h1>
          <p class="text-base sm:text-lg text-slate-100/90 leading-relaxed">
            Parce que chaque besoin est unique, nous vous aidons à recruter les bons profils, simplement et efficacement. Un accompagnement humain et flexible pour construire une équipe performante et engagée !
          </p>
          <div class="flex flex-wrap gap-3">
            <button type="button" class="btn-lime" @click="modalOpen = true">
              Être rappelé par un recruteur
            </button>
            <RouterLink to="/espace-entreprises-nos-solutions" class="btn-slash-outline">
              <span>Découvrir nos solutions</span>
              <ArrowRight class="w-4 h-4" />
            </RouterLink>
          </div>
        </div>
        <div class="lg:col-span-5">
          <img
            src="/images/rezolibri-accueil-entreprise07.webp"
            alt="Solutions de recrutement Rézolibri pour entreprises"
            class="w-full h-80 object-cover rounded-3xl shadow-2xl border-4 border-white/20"
          />
        </div>
      </div>
    </section>

    <!-- 7 SECTEURS D'EXPERTISE -->
    <section class="py-14 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 class="text-2xl sm:text-3xl font-extrabold text-brand-navy mb-3">
          Votre futur collaborateur n'attend plus que vous !
        </h2>
        <p class="text-slate-600 mb-8">
          Nos recruteurs spécialisés sont présents sur l'ensemble du territoire dans 7 domaines d'expertise.
        </p>
        <div class="flex flex-wrap justify-center gap-3">
          <span
            v-for="sector in enterpriseSectors"
            :key="sector"
            class="px-5 py-2.5 rounded-full bg-brand-soft text-brand-navy font-extrabold text-sm border border-brand-lavender/60"
          >
            {{ sector }}
          </span>
        </div>
      </div>
    </section>

    <!-- 4 SOLUTIONS RH -->
    <section class="py-16 bg-brand-cream">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span class="section-tag mb-3">Sur-mesure</span>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-brand-navy">
              Des solutions qui font la <HighlightWord variant="wing" tone="pink">différence</HighlightWord>
            </h2>
          </div>
          <RouterLink to="/espace-entreprises-nos-solutions" class="btn-secondary shrink-0">
            Voir le détail des 4 solutions
          </RouterLink>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <article v-for="sol in enterpriseSolutions" :key="sol.id" class="slash-card p-6 sm:p-8 flex flex-col justify-between gap-4">
            <div class="flex items-start justify-between gap-4">
              <div class="space-y-2">
                <span class="inline-block text-xs font-extrabold px-3 py-1 rounded-full bg-brand-limeSoft text-brand-ink border border-brand-lime">
                  Solution {{ sol.number }}
                </span>
                <h3 class="text-2xl font-extrabold text-brand-navy">{{ sol.title }}</h3>
              </div>
              <img :src="sol.image" :alt="sol.title" class="w-20 h-20 object-contain shrink-0" loading="lazy" />
            </div>
            <p class="text-sm text-slate-600 leading-relaxed">{{ sol.summary }}</p>
            <ul class="space-y-2">
              <li v-for="b in sol.benefits.slice(0, 2)" :key="b" class="flex items-start gap-2 text-sm font-semibold text-slate-700">
                <CheckCircle2 class="w-4 h-4 text-brand-violet shrink-0 mt-0.5" />
                <span>{{ b }}</span>
              </li>
            </ul>
            <RouterLink :to="`/espace-entreprises-nos-solutions#${sol.id}`" class="btn-primary self-start mt-2">
              <span>En savoir plus</span>
              <ArrowRight class="w-4 h-4" />
            </RouterLink>
          </article>
        </div>
      </div>
    </section>

    <!-- ACTUALITÉS ENTREPRISES (100 % D1) -->
    <section v-if="enterpriseArticles.length" class="py-16 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 mb-8">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-brand-navy">Actualités &amp; Conseils pour bien recruter</h2>
          <RouterLink to="/espace-entreprises-guides-pratiques" class="inline-flex items-center min-h-[44px] shrink-0 text-sm font-extrabold text-brand-navy hover:text-brand-pink">
            Voir tous les guides →
          </RouterLink>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <RouterLink
            v-for="art in enterpriseArticles"
            :key="art.id"
            :to="`/guides/${art.slug}`"
            class="slash-card overflow-hidden group"
          >
            <img v-if="art.image" :src="art.image" :alt="art.title" class="w-full h-44 object-cover" loading="lazy" />
            <div class="p-5">
              <p class="text-xs font-bold text-brand-pink mb-1">{{ art.publishedDate }}</p>
              <h3 class="font-extrabold text-brand-navy group-hover:text-brand-pink transition-colors text-base leading-snug">
                {{ art.title }}
              </h3>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- CTA FINAL -->
    <section class="py-14 bg-brand-navy text-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div class="flex items-center gap-5">
          <img src="/images/optimiser-recrutement-rezolibri.webp" alt="Optimiser votre recrutement" class="w-20 h-20 rounded-2xl object-cover hidden sm:block" />
          <div>
            <h2 class="text-2xl font-extrabold">Prenez contact avec votre manager de carrière Rézolibri !</h2>
            <p class="text-sm text-slate-300 mt-1">Faites le choix d'un recrutement qui vous ressemble.</p>
          </div>
        </div>
        <button type="button" class="btn-lime shrink-0" @click="modalOpen = true">
          Être rappelé
        </button>
      </div>
    </section>

    <EnterpriseModal :open="modalOpen" @close="modalOpen = false" />
  </div>
</template>
