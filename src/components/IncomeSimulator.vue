<script setup>
import { ref, computed } from 'vue'
import { ExternalLink, Calculator } from 'lucide-vue-next'
import { siteConfig } from '../data/siteConfig'

const etpCount = ref(8)
const isAcre = ref(false)
const maxEtp = 30

const sliderFill = computed(() => {
  const pct = Math.max(0, Math.min(100, (Number(etpCount.value || 0) / maxEtp) * 100))
  return `linear-gradient(to right, #A9FE00 0%, #FF4DBF ${pct}%, rgba(65, 4, 131, 0.14) ${pct}%, rgba(65, 4, 131, 0.14) 100%)`
})

const estimatedMonthlyRevenue = computed(() => Math.round((Number(etpCount.value) || 0) * 650))
const estimatedAnnualRevenue = computed(() => estimatedMonthlyRevenue.value * 12)
const estimatedNetRate = computed(() => (isAcre.value ? 0.872 : 0.744))
const estimatedNetMonthly = computed(() => Math.round(estimatedMonthlyRevenue.value * estimatedNetRate.value))
</script>

<template>
  <div class="slash-card p-6 sm:p-10 bg-gradient-to-br from-white to-brand-soft/40 border-2 border-brand-lavender/50">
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
          1 ETP correspond à 151,67 heures travaillées par mois. Ajustez le curseur ou saisissez votre objectif pour estimer vos revenus en temps réel.
        </p>

        <div class="pt-2 space-y-3">
          <div class="flex items-center justify-between gap-4 text-sm font-bold">
            <span class="text-slate-700">Nombre d'ETP / mois :</span>
            <input
              v-model.number="etpCount"
              type="number"
              min="0"
              :max="maxEtp"
              aria-label="Saisir le nombre d'ETP"
              class="w-24 min-h-[42px] px-3 rounded-xl border-2 border-brand-lavender bg-white text-center font-extrabold text-brand-navy slash-input"
            />
          </div>
          <input
            v-model.number="etpCount"
            type="range"
            min="0"
            :max="maxEtp"
            step="1"
            :style="{ background: sliderFill }"
            class="w-full appearance-none h-2.5 rounded-full cursor-pointer accent-brand-pink"
            aria-label="Curseur ETP par mois"
          />
          <label class="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer pt-1">
            <input v-model="isAcre" type="checkbox" class="w-4 h-4 accent-brand-pink rounded" />
            <span>Je bénéficie de l'ACRE (cotisations réduites la 1re année)</span>
          </label>
        </div>
      </div>

      <div class="lg:w-1/2 bg-brand-navy text-white rounded-3xl p-6 sm:p-8 space-y-5 shadow-xl">
        <div class="grid grid-cols-2 gap-4">
          <div class="bg-white/10 rounded-2xl p-4">
            <p class="text-xs uppercase tracking-wider text-brand-lime font-bold">CA estimé / mois</p>
            <p class="text-2xl sm:text-3xl font-extrabold mt-1">{{ estimatedMonthlyRevenue.toLocaleString('fr-FR') }} €</p>
          </div>
          <div class="bg-white/10 rounded-2xl p-4">
            <p class="text-xs uppercase tracking-wider text-brand-pinkSoft font-bold">CA estimé / an</p>
            <p class="text-2xl sm:text-3xl font-extrabold mt-1">{{ estimatedAnnualRevenue.toLocaleString('fr-FR') }} €</p>
          </div>
        </div>
        <div class="bg-brand-pink/20 border border-brand-pink/50 rounded-2xl p-4 flex items-center justify-between">
          <span class="text-sm font-semibold text-slate-100">Net indicatif après cotisations :</span>
          <span class="text-xl font-extrabold text-brand-lime">{{ estimatedNetMonthly.toLocaleString('fr-FR') }} € / mois</span>
        </div>
        <a
          :href="siteConfig.externalLinks.simulator"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-primary w-full justify-center"
        >
          <span>Ouvrir le simulateur officiel Rézolibri</span>
          <ExternalLink class="w-4 h-4" />
        </a>
      </div>
    </div>
  </div>
</template>
