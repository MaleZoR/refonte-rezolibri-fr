<script setup>
import { ref } from 'vue'
import { CheckCircle2, PhoneCall, ArrowRight, Sparkles } from 'lucide-vue-next'
import EnterpriseModal from '../components/EnterpriseModal.vue'
import HighlightWord from '../components/HighlightWord.vue'
import { enterpriseSolutions } from '../data/solutions'
import { useTilt3D } from '../composables/useParallaxMotion'

const pageRef = ref(null)
const modalOpen = ref(false)
useTilt3D(pageRef)
</script>

<template>
  <div ref="pageRef" class="bg-brand-cream">
    <!-- HERO COMPLET -->
    <section class="relative overflow-hidden bg-brand-navy text-white pt-32 pb-16 lg:pt-36 lg:pb-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div class="lg:col-span-7 space-y-5">
          <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-extrabold uppercase tracking-wider text-brand-lime">
            <Sparkles class="w-4 h-4" />
            Nos solutions RH
          </span>
          <h1 class="text-3xl sm:text-5xl font-extrabold leading-tight">
            Des solutions qui font la <HighlightWord variant="stabilo" tone="lime">différence</HighlightWord>
          </h1>
          <p class="text-slate-100/90 text-base sm:text-lg leading-relaxed">
            Découvrez les solutions innovantes de Rézolibri conçues pour transformer votre processus de recrutement. Du géosourcing à l’off-site, chaque service est pensé pour vous offrir une approche sur mesure, adaptée aux besoins spécifiques de votre entreprise. Explorez comment ces outils peuvent dynamiser votre stratégie RH dès aujourd’hui.
          </p>
        </div>
        <div class="lg:col-span-5">
          <img
            src="/images/rezolibri-accueil-entreprise07.webp"
            alt="Des solutions RH qui font la différence avec Rézolibri"
            class="w-full h-72 sm:h-80 object-cover rounded-3xl shadow-2xl border-4 border-white/20"
          />
        </div>
      </div>
    </section>

    <!-- CARREFOUR : DÉCOUVREZ NOS SOLUTIONS -->
    <section class="py-14 bg-white border-b border-brand-soft">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-10">
          <span class="section-tag mb-3 inline-flex">Accès rapide</span>
          <h2 class="text-3xl sm:text-4xl font-extrabold text-brand-navy">
            Découvrez nos <HighlightWord variant="wing" tone="pink">solutions</HighlightWord>
          </h2>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <a
            v-for="sol in enterpriseSolutions"
            :key="`nav-${sol.id}`"
            :href="`#${sol.id}`"
            data-tilt
            class="rz-tilt-card group rounded-3xl bg-brand-cream border-2 border-brand-soft hover:border-brand-pink p-6 flex flex-col items-center text-center justify-between gap-4 shadow-sm hover:shadow-xl transition-all"
          >
            <img :src="sol.image" :alt="sol.title" class="w-20 h-20 object-contain" loading="lazy" />
            <div class="space-y-1">
              <span class="text-[11px] font-extrabold uppercase tracking-wider text-brand-pink">
                Solution {{ sol.number }}
              </span>
              <h3 class="text-lg font-extrabold text-brand-navy">{{ sol.title }}</h3>
            </div>
            <span class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-navy text-white group-hover:bg-brand-pink text-xs font-extrabold transition-colors">
              <span>{{ sol.ctaLabel }}</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </span>
          </a>
        </div>
      </div>
    </section>

    <!-- TITRE DE TRANSITION + 4 BLOCS SOLUTIONS INTÉGRAUX -->
    <section class="py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div class="text-center max-w-3xl mx-auto">
          <h2 class="text-3xl sm:text-4xl font-extrabold text-brand-navy">
            Rézolibri, un monde <HighlightWord variant="stabilo" tone="lime">de possibilités</HighlightWord> pour votre entreprise
          </h2>
        </div>

        <article
          v-for="(sol, idx) in enterpriseSolutions"
          :id="sol.id"
          :key="sol.id"
          class="slash-card p-6 sm:p-10 lg:p-12 bg-white grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start scroll-mt-28"
        >
          <div class="lg:col-span-7 space-y-6" :class="{ 'lg:order-2': idx % 2 === 1 }">
            <div class="space-y-2.5">
              <span class="inline-flex items-center px-3.5 py-1 rounded-full bg-brand-royal text-white text-xs font-extrabold">
                Solution {{ sol.number }}
              </span>
              <h2 class="text-2xl sm:text-4xl font-extrabold text-brand-navy">{{ sol.title }}</h2>
              <p class="text-base sm:text-lg font-bold text-brand-violet leading-snug">{{ sol.subtitle }}</p>
            </div>

            <p class="text-slate-700 text-base leading-relaxed">{{ sol.intro }}</p>

            <div class="pt-2 space-y-5">
              <h3 class="text-lg sm:text-xl font-extrabold text-brand-navy border-l-4 border-brand-pink pl-3.5">
                {{ sol.changeTitle }}
              </h3>

              <div class="space-y-4">
                <div
                  v-for="sec in sol.sections"
                  :key="sec.title"
                  class="p-4 sm:p-5 rounded-2xl bg-brand-cream/80 border border-brand-soft space-y-2"
                >
                  <h4 class="text-base font-extrabold text-brand-navy">{{ sec.title }}</h4>
                  <p v-if="sec.text" class="text-sm text-slate-700 leading-relaxed">{{ sec.text }}</p>
                  <ul v-if="sec.bullets?.length" class="space-y-2 pt-1">
                    <li
                      v-for="bullet in sec.bullets"
                      :key="bullet"
                      class="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                    >
                      <span class="w-2 h-2 rounded-full bg-brand-pink mt-2 shrink-0" />
                      <span>{{ bullet }}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div
            class="lg:col-span-5 bg-brand-soft/60 rounded-3xl p-6 sm:p-7 border border-brand-lavender/40 space-y-5 lg:sticky lg:top-28"
            :class="{ 'lg:order-1': idx % 2 === 1 }"
          >
            <img :src="sol.image" :alt="sol.title" class="w-full h-48 object-contain rounded-2xl bg-white p-4 shadow-sm" loading="lazy" />
            <h3 class="text-sm font-extrabold uppercase tracking-wider text-brand-navy">
              {{ sol.benefitsTitle }}
            </h3>
            <ul class="space-y-3">
              <li v-for="b in sol.benefits" :key="b" class="flex items-start gap-2.5 text-sm font-semibold text-slate-700 leading-relaxed">
                <CheckCircle2 class="w-4 h-4 text-brand-pink shrink-0 mt-0.5" />
                <span>{{ b }}</span>
              </li>
            </ul>
          </div>
        </article>

        <!-- ENCART CTA FINAL COMPLET -->
        <div class="rounded-3xl bg-brand-navy text-white p-8 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-xl">
          <div class="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
            <img
              src="/images/optimiser-recrutement-rezolibri.webp"
              alt="Équipe Rézolibri à votre écoute"
              class="w-24 h-24 rounded-2xl object-cover border-2 border-brand-lime shrink-0"
              loading="lazy"
            />
            <div class="space-y-2 max-w-2xl">
              <h3 class="text-2xl sm:text-3xl font-extrabold">Besoin de plus d'informations ?</h3>
              <p class="text-sm sm:text-base text-slate-200 leading-relaxed">
                Notre équipe est à votre disposition pour vous aider à explorer nos solutions sur mesure. Laissez-nous vos coordonnées, et nous vous rappellerons rapidement pour discuter de vos besoins spécifiques et vous proposer des options adaptées à votre entreprise.
              </p>
            </div>
          </div>
          <button type="button" class="btn-lime shrink-0 cursor-pointer" @click="modalOpen = true">
            <PhoneCall class="w-4 h-4" />
            <span>Être rappelé par notre équipe</span>
          </button>
        </div>
      </div>
    </section>

    <EnterpriseModal :open="modalOpen" @close="modalOpen = false" />
  </div>
</template>
