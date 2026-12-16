<script setup>
import { CheckCircle2, ArrowRight } from 'lucide-vue-next'
import { jobFacets, independenceAssets, ecosystemTools, sponsorshipModel } from '../data/recruiterProgram'
</script>

<template>
  <div>
    <section class="bg-gradient-to-r from-brand-navy via-brand-royal to-brand-violet text-white py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div class="max-w-2xl">
          <span class="inline-block px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-extrabold uppercase tracking-wider text-sky-200 mb-3">
            Modèle Rézolibri
          </span>
          <h1 class="text-3xl sm:text-5xl font-extrabold">Les avantages du réseau Rézolibri</h1>
          <p class="mt-3 text-slate-100/90">
            Rémunération, formation continue, outils digitaux et modèle collaboratif transparent.
          </p>
        </div>
        <RouterLink to="/espace-recruteurs-rejoindre-le-reseau" class="btn-cyan shrink-0">
          <span>Devenir manager de carrières</span>
          <ArrowRight class="w-4 h-4" />
        </RouterLink>
      </div>
    </section>

    <section class="py-16 bg-slate-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div class="slash-card p-6 sm:p-8 space-y-4">
          <h2 class="text-2xl font-extrabold text-brand-navy">5 facettes du métier de manager de carrières</h2>
          <ul class="space-y-3">
            <li v-for="item in jobFacets" :key="item" class="flex items-start gap-2.5 text-sm text-slate-700 font-medium">
              <CheckCircle2 class="w-5 h-5 text-brand-electric shrink-0 mt-0.5" />
              <span>{{ item }}</span>
            </li>
          </ul>
        </div>

        <div class="slash-card p-6 sm:p-8 space-y-4">
          <h2 class="text-2xl font-extrabold text-brand-navy">5 atouts de l'indépendance</h2>
          <ul class="space-y-3">
            <li v-for="item in independenceAssets" :key="item" class="flex items-start gap-2.5 text-sm text-slate-700 font-medium">
              <CheckCircle2 class="w-5 h-5 text-brand-violet shrink-0 mt-0.5" />
              <span>{{ item }}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section class="py-14 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="text-2xl sm:text-3xl font-extrabold text-brand-navy mb-8">Écosystème d'outils et d'accompagnement</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
          <div v-for="tool in ecosystemTools" :key="tool.title" class="p-5 rounded-2xl bg-slate-50 border border-slate-200">
            <h3 class="font-extrabold text-brand-royal mb-2">{{ tool.title }}</h3>
            <p class="text-sm text-slate-600">{{ tool.text }}</p>
          </div>
        </div>

        <div class="rounded-2xl bg-gradient-to-r from-brand-navy to-brand-royal text-white p-8 space-y-5">
          <h2 class="text-2xl font-extrabold">Modèle collaboratif &amp; Parrainage</h2>
          <p class="text-slate-100 leading-relaxed">{{ sponsorshipModel.rule }}</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div v-for="b in sponsorshipModel.benefits" :key="b" class="flex items-center gap-2.5 text-sm font-semibold">
              <CheckCircle2 class="w-4 h-4 text-sky-300 shrink-0" />
              <span>{{ b }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
