<script setup>
import { ref, computed } from 'vue'
import { ExternalLink, Calculator } from 'lucide-vue-next'
import { siteConfig } from '../data/siteConfig'

const etpCount = ref(8)
const isAcre = ref(false)

const estimatedMonthlyRevenue = computed(() => Math.round(etpCount.value * 650))
const estimatedAnnualRevenue = computed(() => estimatedMonthlyRevenue.value * 12)
const estimatedNetRate = computed(() => (isAcre.value ? 0.872 : 0.744))
const estimatedNetMonthly = computed(() => Math.round(estimatedMonthlyRevenue.value * estimatedNetRate.value))
</script>

<template>
  <div class="slash-card p-6 sm:p-10 bg-gradient-to-br from-white to-slate-50 border-2 border-brand-electric/20">
    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
      <div class="lg:w-1/2 space-y-4">
        <span class="section-tag">
          <Calculator class="w-4 h-4" />
          Projection indicative
        </span>
        <h3 class="text-2xl sm:text-3xl font-extrabold text-brand-navy">
          Simulez votre activité de manager de carrières
        </h3>
        <p class="text-sm sm:text-base text-slate-600 leading-relaxed">
          1 ETP correspond à 151,67 heures travaillées par mois. Ajustez le volume d'ETP suivis et lancez le simulateur officiel Rézolibri pour obtenir votre chiffrage exact.
        </p>

        <div class="pt-2 space-y-3">
          <div class="flex items-center justify-between text-sm font-bold">
            <span class="text-slate-700">Volume suivi :</span>
            <span class="text-brand-violet text-lg">{{ etpCount }} ETP / mois</span>
          </div>
          <input
            v-model.number="etpCount"
            type="range"
            min="1"
            max="25"
            step="1"
            class="w-full accent-brand-violet cursor-pointer h-2 bg-slate-200 rounded-lg"
            aria-label="Nombre d'ETP par mois"
          />
          <label class="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer pt-1">
            <input v-model="isAcre" type="checkbox" class="w-4 h-4 accent-brand-royal rounded" />
            <span>Je bénéficie de l'ACRE (cotisations réduites la 1re année)</span>
          </label>
        </div>
      </div>

      <div class="lg:w-1/2 bg-brand-navy text-white rounded-2xl p-6 sm:p-8 space-y-5">
        <div class="grid grid-cols-2 gap-4">
          <div class="bg-white/10 rounded-xl p-4">
            <p class="text-xs uppercase tracking-wider text-sky-300 font-bold">CA estimé / mois</p>
            <p class="text-2xl sm:text-3xl font-extrabold mt-1">{{ estimatedMonthlyRevenue.toLocaleString('fr-FR') }} €</p>
          </div>
          <div class="bg-white/10 rounded-xl p-4">
            <p class="text-xs uppercase tracking-wider text-sky-300 font-bold">CA estimé / an</p>
            <p class="text-2xl sm:text-3xl font-extrabold mt-1">{{ estimatedAnnualRevenue.toLocaleString('fr-FR') }} €</p>
          </div>
        </div>
        <div class="bg-brand-violet/30 border border-brand-violet/50 rounded-xl p-4 flex items-center justify-between">
          <span class="text-sm font-semibold text-slate-100">Net indicatif après cotisations :</span>
          <span class="text-xl font-extrabold text-white">{{ estimatedNetMonthly.toLocaleString('fr-FR') }} € / mois</span>
        </div>
        <a
          :href="siteConfig.externalLinks.simulator"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-cyan w-full justify-center"
        >
          <span>Ouvrir le simulateur officiel Rézolibri</span>
          <ExternalLink class="w-4 h-4" />
        </a>
      </div>
    </div>
  </div>
</template>
