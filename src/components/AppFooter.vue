<script setup>
import { Phone, Mail, MapPin, Heart } from 'lucide-vue-next'
import { siteConfig } from '../data/siteConfig'
import { openPreferences } from '../utils/cookieConsent'
</script>

<template>
  <footer class="bg-brand-navy text-white pt-12 pb-[calc(6rem+env(safe-area-inset-bottom,0px))] md:pb-10">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-9 border-b border-white/15">
        <div class="space-y-4">
          <div class="flex items-center gap-3">
            <img src="/images/rezolibri-logo-footer.svg" alt="Rézolibri" width="62" height="36" class="h-9 w-auto" />
          </div>
          <p class="text-sm text-slate-300 leading-relaxed">
            Révélez votre potentiel, boostez votre avenir pro. Un accompagnement humain et local pour candidats, entreprises et managers de carrières.
          </p>
          <div class="flex flex-wrap gap-2 pt-1">
            <a
              v-for="s in siteConfig.socials"
              :key="s.label"
              :href="s.url"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center min-h-[40px] md:min-h-0 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/10 hover:bg-brand-violet transition-colors"
            >
              {{ s.label }}
            </a>
          </div>
        </div>

        <div>
          <h3 class="text-sm font-extrabold uppercase tracking-wider text-brand-lime mb-3">Candidats</h3>
          <ul class="space-y-0.5 text-sm text-slate-200">
            <li><RouterLink to="/offres" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white">Consulter nos offres</RouterLink></li>
            <li><RouterLink to="/envoyer-mon-cv" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white">Déposer mon CV</RouterLink></li>
            <li><RouterLink to="/recruteurs" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white">Trouver un manager de carrières</RouterLink></li>
            <li><RouterLink to="/espace-candidat-guide-emploi" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white">Guides pratiques emploi</RouterLink></li>
          </ul>
        </div>

        <div>
          <h3 class="text-sm font-extrabold uppercase tracking-wider text-brand-lime mb-3">Entreprises &amp; Recruteurs</h3>
          <ul class="space-y-0.5 text-sm text-slate-200">
            <li><RouterLink to="/espace-entreprises" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white">Espace Entreprises</RouterLink></li>
            <li><RouterLink to="/espace-entreprises-nos-solutions" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white">Nos solutions RH</RouterLink></li>
            <li><RouterLink to="/espace-entreprises-guides-pratiques" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white">Guides Entreprises</RouterLink></li>
            <li><RouterLink to="/espace-recruteurs" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white">Devenir manager de carrières</RouterLink></li>
            <li><RouterLink to="/espace-recruteurs-les-avantages" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white">Avantages du réseau</RouterLink></li>
            <li><RouterLink to="/espace-recruteurs-guides" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white">Guides Recruteurs</RouterLink></li>
            <li><RouterLink to="/qui-sommes-nous" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white">Qui sommes-nous</RouterLink></li>
            <li><RouterLink to="/donner-mon-avis" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white">Donner mon avis</RouterLink></li>
            <li><RouterLink to="/simulateur?src=footer" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white">Simulateur de revenus</RouterLink></li>
          </ul>
        </div>

        <div>
          <h3 class="text-sm font-extrabold uppercase tracking-wider text-brand-lime mb-3">Contact &amp; Siège</h3>
          <ul class="space-y-1 text-sm text-slate-200">
            <li class="flex items-center gap-2.5">
              <Phone class="w-4 h-4 text-brand-pinkSoft shrink-0" />
              <a :href="siteConfig.phoneHref" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white font-semibold">{{ siteConfig.phoneDisplay }}</a>
            </li>
            <li class="flex items-center gap-2.5">
              <Mail class="w-4 h-4 text-brand-pinkSoft shrink-0" />
              <a :href="`mailto:${siteConfig.email}`" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white">{{ siteConfig.email }}</a>
            </li>
            <li class="flex items-start gap-2.5 pt-2">
              <MapPin class="w-4 h-4 mt-0.5 text-brand-pinkSoft shrink-0" />
              <span>{{ siteConfig.addressMain }}</span>
            </li>
          </ul>
        </div>
      </div>

      <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-300">
        <p class="text-center sm:text-left">© {{ new Date().getFullYear() }} {{ siteConfig.brandName }} — {{ siteConfig.legalName }} ({{ siteConfig.rcs }}).</p>
        <div class="flex flex-wrap justify-center items-center gap-x-5 gap-y-1">
          <RouterLink to="/mentions-legales" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white">Mentions légales &amp; RGPD</RouterLink>
          <button type="button" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white cursor-pointer" @click="openPreferences">
            Gérer mes cookies
          </button>
          <RouterLink to="/contact" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white">Contact</RouterLink>
          <RouterLink to="/admin" class="inline-flex items-center min-h-[40px] md:min-h-0 md:py-1 hover:text-white opacity-75">Espace Admin</RouterLink>
        </div>
      </div>

      <div class="pt-5 mt-5 border-t border-white/10 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-center text-xs">
        <span class="inline-flex items-center gap-1.5 text-slate-200">
          Imaginé avec
          <Heart class="w-3.5 h-3.5 text-brand-pink fill-current inline" />
          pour Rézolibri
        </span>
        <span class="text-white/30 hidden sm:inline">•</span>
        <a
          href="https://mide.support"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 text-slate-200 hover:text-brand-lime transition group"
        >
          <span>Réalisé par</span>
          <span class="font-semibold text-white group-hover:text-brand-lime underline underline-offset-4 decoration-brand-pink/70">
            MIDE by Addecom Support
          </span>
        </a>
      </div>
    </div>
  </footer>
</template>
