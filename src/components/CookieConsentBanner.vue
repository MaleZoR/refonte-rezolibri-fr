<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ShieldCheck, SlidersHorizontal, X } from 'lucide-vue-next'
import RzCheckbox from './ui/RzCheckbox.vue'
import {
  bannerOpen,
  customizeOpen,
  consentState,
  acceptAll,
  rejectAll,
  savePreferences,
} from '../utils/cookieConsent'

const route = useRoute()
const chatChoice = ref(consentState.value.chat)

watch(customizeOpen, (open) => {
  if (open) chatChoice.value = consentState.value.chat
})

function closeWithoutChange() {
  bannerOpen.value = false
  customizeOpen.value = false
}
</script>

<template>
  <div
    v-if="bannerOpen && !route.path.startsWith('/admin')"
    role="dialog"
    aria-modal="false"
    aria-label="Gestion des cookies"
    class="fixed inset-x-3 sm:inset-x-auto sm:right-6 bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] md:bottom-6 z-[60] sm:max-w-lg rounded-3xl bg-brand-navy text-white border border-white/15 shadow-2xl p-5 sm:p-6 space-y-4"
  >
    <div class="flex items-start justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <span class="w-9 h-9 rounded-xl bg-brand-lime text-brand-ink flex items-center justify-center shrink-0">
          <ShieldCheck class="w-5 h-5" />
        </span>
        <div>
          <p class="font-extrabold text-sm sm:text-base leading-tight">Gestion de vos préférences</p>
          <p class="text-[11px] text-slate-300">Zéro traceur publicitaire, respect strict RGPD</p>
        </div>
      </div>
      <button
        v-if="consentState.updatedAt"
        type="button"
        aria-label="Fermer"
        class="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 cursor-pointer"
        @click="closeWithoutChange"
      >
        <X class="w-4 h-4" />
      </button>
    </div>

    <p v-if="!customizeOpen" class="text-xs sm:text-sm text-slate-200 leading-relaxed">
      Nous mesurons l'audience de façon anonyme sans cookie publicitaire. Vous pouvez choisir d'activer ou non le chat en ligne (Crisp) pour échanger en direct avec nos équipes.
      <RouterLink to="/mentions-legales" class="text-brand-lime underline font-semibold ml-1">En savoir plus</RouterLink>
    </p>

    <div v-else class="space-y-3">
      <div class="p-3.5 rounded-2xl bg-white/10 border border-white/15">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-extrabold text-white">Essentiels &amp; mesure anonyme</span>
          <span class="px-2.5 py-0.5 rounded-full bg-brand-lime/20 text-brand-lime text-[10px] font-extrabold uppercase">Toujours actif</span>
        </div>
        <p class="text-[11px] text-slate-300 mt-1">
          Fonctionnement du site, sécurité des formulaires et statistiques internes sans cookie tiers.
        </p>
      </div>

      <div class="p-3.5 rounded-2xl bg-white text-brand-ink">
        <RzCheckbox v-model="chatChoice">
          <span class="font-extrabold text-brand-navy block text-xs">Chat en ligne (Crisp)</span>
          <span class="text-[11px] text-slate-600 block mt-0.5">
            Permet de discuter en direct avec le siège Rézolibri (dépose des cookies Crisp uniquement si activé).
          </span>
        </RzCheckbox>
      </div>
    </div>

    <div v-if="!customizeOpen" class="grid grid-cols-1 sm:grid-cols-3 gap-2">
      <button
        type="button"
        class="min-h-[44px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold transition cursor-pointer"
        @click="rejectAll"
      >
        Tout refuser
      </button>
      <button
        type="button"
        class="min-h-[44px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
        @click="customizeOpen = true"
      >
        <SlidersHorizontal class="w-3.5 h-3.5" />
        <span>Personnaliser</span>
      </button>
      <button
        type="button"
        class="min-h-[44px] px-3.5 rounded-xl bg-brand-lime hover:bg-brand-pink hover:text-white text-brand-ink text-xs font-extrabold transition cursor-pointer"
        @click="acceptAll"
      >
        Tout accepter
      </button>
    </div>

    <div v-else class="grid grid-cols-2 gap-2">
      <button
        type="button"
        class="min-h-[44px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold transition cursor-pointer"
        @click="customizeOpen = false"
      >
        Retour
      </button>
      <button
        type="button"
        class="min-h-[44px] px-3.5 rounded-xl bg-brand-lime hover:bg-brand-pink hover:text-white text-brand-ink text-xs font-extrabold transition cursor-pointer"
        @click="savePreferences({ chat: chatChoice })"
      >
        Enregistrer mes choix
      </button>
    </div>
  </div>
</template>
