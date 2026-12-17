<script setup>
import { legalSections } from '../data/legal'
</script>

<template>
  <div>
    <section class="bg-brand-navy text-white pt-32 pb-14">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 class="text-3xl sm:text-5xl font-extrabold">Mentions légales &amp; RGPD</h1>
        <p class="mt-3 text-slate-200">Informations réglementaires de SASU COLIBRI SOLUTION RH — Rézolibri.</p>
      </div>
    </section>

    <section class="py-14 bg-brand-cream">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <article v-for="sec in legalSections" :key="sec.title" class="slash-card p-6 sm:p-8 space-y-3">
          <h2 class="text-xl font-extrabold text-brand-navy">{{ sec.title }}</h2>
          <ul class="space-y-2 text-sm text-slate-700 leading-relaxed list-disc pl-5 break-words [overflow-wrap:anywhere]">
            <li v-for="item in sec.items" :key="item">{{ item }}</li>
          </ul>
        </article>
      </div>
    </section>
  </div>
</template>
