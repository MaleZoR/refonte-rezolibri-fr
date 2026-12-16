<script setup>
import { ArrowRight, Sparkles, CheckCircle2 } from 'lucide-vue-next'
import IncomeSimulator from '../components/IncomeSimulator.vue'
import FaqTabs from '../components/FaqTabs.vue'
import { recruiterCorePillars, recruiterAdvantageCards } from '../data/recruiterProgram'
</script>

<template>
  <div>
    <section class="bg-gradient-to-br from-brand-navy via-brand-royal to-brand-violet text-white py-16 lg:py-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div class="lg:col-span-7 space-y-6">
          <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-extrabold uppercase tracking-wider text-sky-200">
            <Sparkles class="w-4 h-4" />
            Espace Recruteurs Indépendants
          </span>
          <h1 class="text-4xl sm:text-5xl font-extrabold leading-tight">
            Recrutez autrement avec Rézolibri
          </h1>
          <p class="text-base sm:text-lg text-slate-100/90 leading-relaxed max-w-2xl">
            Liberté, accompagnement, succès : rejoignez Rézolibri et dynamisez votre carrière en devenant manager de carrières, avec un réseau solidaire et des outils performants.
          </p>
          <div class="flex flex-wrap gap-3">
            <RouterLink to="/espace-recruteurs-rejoindre-le-reseau" class="btn-cyan">
              <span>Devenir manager de carrières</span>
              <ArrowRight class="w-4 h-4" />
            </RouterLink>
            <RouterLink to="/espace-recruteurs-les-avantages" class="inline-flex items-center gap-2 min-h-[48px] px-5 py-3 rounded-xl font-bold bg-white/15 hover:bg-white/25 transition-colors">
              Découvrir nos avantages
            </RouterLink>
          </div>
        </div>

        <div class="lg:col-span-5 space-y-5">
          <img
            src="/images/rezolibri-recruteur01.png"
            alt="Devenir manager de carrières indépendant Rézolibri"
            class="w-full h-64 object-cover rounded-3xl shadow-2xl border-4 border-white/20"
          />
          <div class="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 space-y-4">
            <h2 class="text-xl font-extrabold">Rézolibri : indépendant, mais jamais seul !</h2>
            <ul class="space-y-3">
              <li v-for="p in recruiterCorePillars" :key="p.title" class="flex items-start gap-3">
                <CheckCircle2 class="w-5 h-5 text-brand-lime shrink-0 mt-0.5" />
                <div>
                  <p class="font-bold text-sm">{{ p.title }}</p>
                  <p class="text-xs text-slate-200">{{ p.description }}</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- 3 AVANTAGES CLÉS -->
    <section class="py-16 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-12">
          <span class="section-tag mb-3">Pourquoi nous rejoindre</span>
          <h2 class="text-3xl sm:text-4xl font-extrabold text-brand-navy">Les avantages de Rézolibri</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <article v-for="card in recruiterAdvantageCards" :key="card.title" class="slash-card p-6 sm:p-8 space-y-3">
            <h3 class="text-xl font-extrabold text-brand-navy leading-snug">{{ card.title }}</h3>
            <p class="text-sm text-slate-600 leading-relaxed">{{ card.description }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- SIMULATEUR DE REVENUS FAÇON SLASH -->
    <section class="py-16 bg-slate-50">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <IncomeSimulator />
      </div>
    </section>

    <!-- CTA FINAL -->
    <section class="py-14 bg-gradient-to-r from-brand-royal to-brand-violet text-white">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h2 class="text-2xl sm:text-3xl font-extrabold">Prêt à donner un nouvel élan à votre carrière ?</h2>
          <p class="text-sm text-slate-100 mt-1">Faites le choix d'un recrutement qui vous ressemble au sein des Colibris.</p>
        </div>
        <RouterLink to="/espace-recruteurs-rejoindre-le-reseau" class="btn-cyan shrink-0">
          Rejoindre le réseau
        </RouterLink>
      </div>
    </section>

    <FaqTabs />
  </div>
</template>
