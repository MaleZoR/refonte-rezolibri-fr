<script setup>
import { ref } from 'vue'
import { ArrowRight, Sparkles, CheckCircle2 } from 'lucide-vue-next'
import IncomeSimulator from '../components/IncomeSimulator.vue'
import FaqTabs from '../components/FaqTabs.vue'
import HighlightWord from '../components/HighlightWord.vue'
import { useRevealOnScroll } from '../composables/useScrollEffects'
import { recruiterCorePillars, recruiterAdvantageCards } from '../data/recruiterProgram'

const pageRef = ref(null)
useRevealOnScroll(pageRef)
</script>

<template>
  <div ref="pageRef">
    <section class="bg-brand-navy text-white pt-32 pb-16 lg:pt-36 lg:pb-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div class="lg:col-span-7 space-y-6">
          <span class="hero-line-enter inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-extrabold uppercase tracking-wider text-brand-lime">
            <Sparkles class="w-4 h-4" />
            Espace Recruteurs Indépendants
          </span>
          <h1 class="hero-line-enter hero-delay-1 text-4xl sm:text-5xl font-extrabold leading-tight">
            Recrutez <HighlightWord variant="stabilo" tone="lime">autrement</HighlightWord> avec Rézolibri
          </h1>
          <p class="hero-line-enter hero-delay-2 text-base sm:text-lg text-slate-100/90 leading-relaxed max-w-2xl">
            Liberté, accompagnement, succès : rejoignez Rézolibri et dynamisez votre carrière en devenant manager de carrières, avec un réseau solidaire et des outils performants.
          </p>
          <div class="hero-line-enter hero-delay-3 flex flex-wrap gap-3">
            <RouterLink to="/espace-recruteurs-rejoindre-le-reseau" class="btn-lime">
              <span>Devenir manager de carrières</span>
              <ArrowRight class="w-4 h-4" />
            </RouterLink>
            <RouterLink to="/espace-recruteurs-les-avantages" class="btn-slash-outline">
              Découvrir nos avantages
            </RouterLink>
          </div>
        </div>

        <div class="lg:col-span-5 space-y-5 hero-line-enter hero-delay-2">
          <img
            src="/images/rezolibri-recruteur01.png"
            alt="Devenir manager de carrières indépendant Rézolibri"
            class="w-full h-64 object-cover rounded-3xl shadow-2xl border-4 border-white/20"
          />
          <div class="slash-glass p-6 space-y-4">
            <h2 class="text-xl font-extrabold">Rézolibri : indépendant, mais jamais seul !</h2>
            <ul class="space-y-3">
              <li v-for="p in recruiterCorePillars" :key="p.title" class="flex items-start gap-3">
                <span class="w-7 h-7 rounded-lg bg-brand-lime text-brand-ink flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 class="w-4 h-4" />
                </span>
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

    <!-- 3 CARTES BORDURE DÉGRADÉE DIAGONALE 1PX FAÇON SLASH -->
    <section class="py-16 bg-brand-ink text-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-12 slash-reveal">
          <span class="inline-block px-4 py-1.5 rounded-full bg-white/10 text-brand-lime text-xs font-extrabold uppercase tracking-wider mb-3">
            Pourquoi nous rejoindre
          </span>
          <h2 class="text-3xl sm:text-4xl font-extrabold">
            Les <HighlightWord variant="wing" tone="lime">avantages</HighlightWord> de Rézolibri
          </h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div v-for="(card, idx) in recruiterAdvantageCards" :key="card.title" class="slash-grad-border slash-reveal" :data-delay="idx * 100">
            <article class="bg-brand-ink rounded-3xl p-6 sm:p-8 h-full space-y-4">
              <span class="inline-block px-3 py-1 rounded-md bg-white/15 text-brand-lime text-xs font-extrabold">
                0{{ idx + 1 }}
              </span>
              <h3 class="text-xl font-extrabold leading-snug">{{ card.title }}</h3>
              <p class="text-sm text-slate-300 leading-relaxed">{{ card.description }}</p>
            </article>
          </div>
        </div>
      </div>
    </section>

    <!-- SIMULATEUR DE REVENUS -->
    <section id="simulateur" class="py-16 bg-brand-cream">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 slash-reveal">
        <IncomeSimulator />
      </div>
    </section>

    <!-- CTA FINAL -->
    <section class="py-14 bg-brand-navy text-white">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h2 class="text-2xl sm:text-3xl font-extrabold">Prêt à donner un nouvel élan à votre carrière ?</h2>
          <p class="text-sm text-slate-200 mt-1">Faites le choix d'un recrutement qui vous ressemble au sein des Colibris.</p>
        </div>
        <RouterLink to="/espace-recruteurs-rejoindre-le-reseau" class="btn-lime shrink-0">
          Rejoindre le réseau
        </RouterLink>
      </div>
    </section>

    <FaqTabs default-tab="managers" />
  </div>
</template>
