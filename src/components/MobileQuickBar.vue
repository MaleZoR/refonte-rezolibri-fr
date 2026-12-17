<script setup>
import { Phone, Send } from 'lucide-vue-next'
import { siteConfig } from '../data/siteConfig'
</script>

<template>
  <div class="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom,0px))] flex items-center gap-2.5 shadow-lg">
    <a
      :href="siteConfig.phoneHref"
      class="btn-secondary flex-1 text-[13px] min-[380px]:text-sm min-h-[48px] py-2 px-2.5 active:scale-95"
    >
      <Phone class="w-4 h-4 shrink-0" />
      <span>Appeler</span>
    </a>
    <RouterLink
      to="/envoyer-mon-cv"
      class="flex-1 btn-primary text-[13px] min-[380px]:text-sm min-h-[48px] py-2 px-2.5 active:scale-95"
    >
      <Send class="w-4 h-4 shrink-0" />
      <span>Déposer mon CV</span>
    </RouterLink>
  </div>
</template>
