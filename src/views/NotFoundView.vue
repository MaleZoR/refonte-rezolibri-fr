<script setup>
import { RouterLink } from 'vue-router'
import { ArrowLeft, Briefcase, Users, Building2 } from 'lucide-vue-next'
import HighlightWord from '../components/HighlightWord.vue'
</script>

<template>
  <div class="bg-brand-cream min-h-screen min-h-dvh">
    <section class="bg-brand-navy text-white pt-32 pb-16 lg:pt-40 lg:pb-24">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <span class="inline-flex items-center px-4 py-1.5 rounded-full bg-white/15 text-brand-lime text-xs font-extrabold uppercase tracking-wider mb-5">
          Erreur 404
        </span>
        <h1 class="text-3xl sm:text-5xl font-extrabold leading-tight">
          Cette page est <HighlightWord variant="stabilo" tone="pink">introuvable</HighlightWord>
        </h1>
        <p class="mt-4 text-base sm:text-lg text-brand-soft/90 max-w-2xl mx-auto">
          L'adresse demandée n'existe plus ou a été déplacée. Retrouvez rapidement nos offres d'emploi, nos managers locaux et nos solutions RH.
        </p>
      </div>
    </section>

    <section class="py-14 lg:py-20">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="text-2xl font-extrabold text-brand-navy text-center mb-8">
          Où souhaitez-vous aller ?
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <RouterLink to="/offres" class="slash-card p-6 bg-white hover:border-brand-pink transition-colors flex flex-col gap-3">
            <Briefcase class="w-6 h-6 text-brand-pink" />
            <span class="font-extrabold text-brand-navy">Offres d'emploi</span>
            <span class="text-sm text-slate-600">Postes en intérim, CDD et CDI partout en France.</span>
          </RouterLink>
          <RouterLink to="/recruteurs" class="slash-card p-6 bg-white hover:border-brand-pink transition-colors flex flex-col gap-3">
            <Users class="w-6 h-6 text-brand-royal" />
            <span class="font-extrabold text-brand-navy">Managers locaux</span>
            <span class="text-sm text-slate-600">Trouvez votre interlocuteur par département.</span>
          </RouterLink>
          <RouterLink to="/espace-entreprises" class="slash-card p-6 bg-white hover:border-brand-pink transition-colors flex flex-col gap-3">
            <Building2 class="w-6 h-6 text-brand-navy" />
            <span class="font-extrabold text-brand-navy">Espace Entreprises</span>
            <span class="text-sm text-slate-600">Géosourcing, CVthèque partagée et Off-Site.</span>
          </RouterLink>
        </div>
        <div class="text-center">
          <RouterLink to="/" class="btn-primary">
            <ArrowLeft class="w-4 h-4" />
            Retour à l'accueil Rézolibri
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>
