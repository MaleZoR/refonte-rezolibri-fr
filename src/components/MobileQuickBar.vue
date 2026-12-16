<script setup>
import { Phone, Send } from 'lucide-vue-next'
import { siteConfig } from '../data/siteConfig'
</script>

<template>
  <div class="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2 flex items-center gap-2.5 shadow-lg">
    <a
      :href="siteConfig.phoneHref"
      class="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl font-bold text-brand-royal bg-brand-royal/10 border border-brand-royal/20"
    >
      <Phone class="w-4 h-4" />
      <span>Appeler</span>
    </a>
    <RouterLink
      to="/envoyer-mon-cv"
      class="flex-1 btn-primary text-sm min-h-[48px] py-2 px-3"
    >
      <Send class="w-4 h-4" />
      <span>Déposer mon CV</span>
    </RouterLink>
  </div>
</template>
