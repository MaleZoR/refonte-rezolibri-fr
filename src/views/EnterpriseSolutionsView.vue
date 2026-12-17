<script setup>
import { ref } from 'vue'
import { CheckCircle2, PhoneCall } from 'lucide-vue-next'
import EnterpriseModal from '../components/EnterpriseModal.vue'
import HighlightWord from '../components/HighlightWord.vue'
import { enterpriseSolutions } from '../data/solutions'

const modalOpen = ref(false)
</script>

<template>
  <div>
    <section class="bg-brand-navy text-white pt-32 pb-16 lg:pt-36 lg:pb-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <span class="inline-block px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-extrabold uppercase tracking-wider text-brand-lime mb-4">
          Nos solutions RH
        </span>
        <h1 class="text-3xl sm:text-5xl font-extrabold max-w-3xl leading-tight">
          Des solutions qui font la <HighlightWord variant="stabilo" tone="lime">différence</HighlightWord>
        </h1>
        <p class="mt-4 text-slate-100/90 max-w-2xl text-base sm:text-lg">
          Rézolibri, un monde de possibilités pour votre entreprise : géosourcing, CVthèque partagée, Off-Site et sourcing digital personnalisé.
        </p>
      </div>
    </section>

    <section class="py-16 bg-brand-cream">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <article
          v-for="sol in enterpriseSolutions"
          :id="sol.id"
          :key="sol.id"
          class="slash-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start scroll-mt-28"
        >
          <div class="lg:col-span-7 space-y-3">
            <span class="inline-flex items-center px-3 py-1 rounded-lg bg-brand-royal text-white text-xs font-extrabold">
              Solution {{ sol.number }}
            </span>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-brand-navy">{{ sol.title }}</h2>
            <p class="text-base font-bold text-brand-violet">{{ sol.subtitle }}</p>
            <p class="text-slate-700 leading-relaxed">{{ sol.summary }}</p>
            <p class="text-sm text-slate-600 leading-relaxed">{{ sol.details }}</p>
          </div>
          <div class="lg:col-span-5 bg-brand-soft/60 rounded-2xl p-6 border border-brand-lavender/40 space-y-4">
            <img :src="sol.image" :alt="sol.title" class="w-full h-44 object-contain rounded-xl bg-white p-3" loading="lazy" />
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-brand-navy">Bénéfices clés</h3>
            <ul class="space-y-2.5">
              <li v-for="b in sol.benefits" :key="b" class="flex items-start gap-2.5 text-sm font-semibold text-slate-700">
                <CheckCircle2 class="w-4 h-4 text-brand-violet shrink-0 mt-0.5" />
                <span>{{ b }}</span>
              </li>
            </ul>
          </div>
        </article>

        <div class="rounded-2xl bg-brand-navy text-white p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 class="text-2xl font-extrabold">Besoin de plus d'informations ?</h3>
            <p class="text-sm text-slate-300 mt-1">Échangez avec notre équipe pour bâtir votre dispositif sur mesure.</p>
          </div>
          <button type="button" class="btn-lime shrink-0" @click="modalOpen = true">
            <PhoneCall class="w-4 h-4" />
            <span>Être rappelé par notre équipe</span>
          </button>
        </div>
      </div>
    </section>

    <EnterpriseModal :open="modalOpen" @close="modalOpen = false" />
  </div>
</template>
