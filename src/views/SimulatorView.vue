<script setup>
import { Sparkles, CheckCircle2 } from 'lucide-vue-next'
import SimulatorFlow from '../components/simulator/SimulatorFlow.vue'
import HighlightWord from '../components/HighlightWord.vue'
</script>

<template>
  <div class="bg-brand-cream min-h-screen min-h-dvh">
    <section class="bg-brand-navy text-white pt-32 pb-16 lg:pt-36 lg:pb-20 relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 text-brand-lime text-xs font-extrabold uppercase tracking-wider mb-4">
          <Sparkles class="w-4 h-4" />
          Projection transparente
        </span>
        <h1 class="text-3xl sm:text-5xl font-extrabold max-w-4xl leading-tight">
          Simulez vos <HighlightWord variant="stabilo" tone="lime">revenus</HighlightWord> d'indépendant Rézolibri
        </h1>
        <p class="mt-4 text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
          Calculez en 3 étapes votre chiffre d'affaires, vos charges réelles et votre revenu net d'exploitation avec synthèse PDF personnalisée.
        </p>
        <div class="mt-6 flex flex-wrap gap-4 text-xs font-bold text-brand-soft">
          <span class="inline-flex items-center gap-1.5">
            <CheckCircle2 class="w-4 h-4 text-brand-lime" />
            0 € de droit d'entrée
          </span>
          <span class="inline-flex items-center gap-1.5">
            <CheckCircle2 class="w-4 h-4 text-brand-lime" />
            Abonnement outils transparent
          </span>
          <span class="inline-flex items-center gap-1.5">
            <CheckCircle2 class="w-4 h-4 text-brand-lime" />
            Synthèse PDF 4 pages offerte
          </span>
        </div>
      </div>
    </section>

    <section class="py-12 lg:py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="sr-only">Calculez votre chiffre d'affaires et votre revenu net en 3 étapes</h2>
        <SimulatorFlow />
      </div>
    </section>
  </div>
</template>
