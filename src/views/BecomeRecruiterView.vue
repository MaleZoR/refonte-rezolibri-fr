<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ArrowLeft, ArrowRight, Sparkles, CheckCircle2, Rocket, GraduationCap, Briefcase, Users } from 'lucide-vue-next'
import IncomeSimulator from '../components/IncomeSimulator.vue'
import FaqTabs from '../components/FaqTabs.vue'
import HighlightWord from '../components/HighlightWord.vue'
import { useRevealOnScroll, useCountUp } from '../composables/useScrollEffects'
import { useHeroParallax, useTilt3D } from '../composables/useParallaxMotion'
import { recruiterCorePillars, recruiterAdvantageCards } from '../data/recruiterProgram'

const pageRef = ref(null)
const heroRef = ref(null)
const activeStep = ref(0)
const stepRefs = ref([])

useRevealOnScroll(pageRef)
useCountUp(pageRef)
useTilt3D(pageRef)
const { orbPinkStyle, orbLimeStyle, mediaFloatStyle } = useHeroParallax(heroRef)

const journeySteps = [
  {
    num: '01',
    title: 'Rejoignez le collectif',
    subtitle: 'Zéro droit d’entrée, zéro barrière',
    description: 'Un échange humain direct avec Fabrice et le siège pour échanger sur votre projet entrepreneurial, votre zone d’intervention souhaitée et vos ambitions de développement. Vous démarrez sans droit d’entrée (0 €) et avec un abonnement outils mensuel transparent.',
    metric: '0 €',
    metricLabel: 'droit d’entrée',
    icon: Rocket,
  },
  {
    num: '02',
    title: 'Formation & outils clés en main',
    subtitle: 'Prêt à lancer dès la semaine 1',
    description: 'Accès complet à Clicnwork, diffusion automatique de vos offres, accompagnement performance avec Floriane et kits marketing/communication prêts à l’emploi.',
    metric: '100 %',
    metricLabel: 'outillé dès le départ',
    icon: GraduationCap,
  },
  {
    num: '03',
    title: 'Recrutez sur votre terrain',
    subtitle: 'Liberté totale d’organisation',
    description: 'Vous pilotez vos clients et vos candidats sur votre bassin d’emploi, à votre rythme. Le siège gère toute la partie administrative, paie et facturation.',
    metric: '100 %',
    metricLabel: 'autonome sur le terrain',
    icon: Briefcase,
  },
  {
    num: '04',
    title: 'Développez vos revenus librement',
    subtitle: 'Modèle transparent et solidaire',
    description: 'Votre rémunération reflète directement votre activité selon une grille contractuelle claire dès le premier jour, sans aucun frais caché.',
    metric: '100 %',
    metricLabel: 'grille transparente dès le jour 1',
    icon: Users,
  },
]

function scrollToStep(idx) {
  activeStep.value = idx
  stepRefs.value[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

let stepRaf = 0

function updateActiveStepFromScroll() {
  const els = stepRefs.value.filter(Boolean)
  if (!els.length) return
  const focusLine = (window.innerHeight || 800) * 0.38
  const firstRect = els[0].getBoundingClientRect()
  if (firstRect.top > focusLine) {
    activeStep.value = 0
    return
  }
  let bestIdx = 0
  let bestDist = Infinity
  els.forEach((el, idx) => {
    const rect = el.getBoundingClientRect()
    const center = rect.top + rect.height / 2
    const dist = Math.abs(center - focusLine)
    if (dist < bestDist) {
      bestDist = dist
      bestIdx = idx
    }
  })
  activeStep.value = bestIdx
}

function onStepsScroll() {
  cancelAnimationFrame(stepRaf)
  stepRaf = requestAnimationFrame(updateActiveStepFromScroll)
}

onMounted(() => {
  updateActiveStepFromScroll()
  window.addEventListener('scroll', onStepsScroll, { passive: true })
})

onUnmounted(() => {
  cancelAnimationFrame(stepRaf)
  window.removeEventListener('scroll', onStepsScroll)
})
</script>

<template>
  <div ref="pageRef">
    <section ref="heroRef" class="relative overflow-hidden bg-brand-navy text-white pt-32 pb-16 lg:pt-36 lg:pb-24">
      <div
        class="absolute -top-24 -right-24 w-96 h-96 rounded-full border-[36px] border-brand-lime/20 pointer-events-none will-change-transform"
        :style="orbLimeStyle"
      />
      <div
        class="absolute -bottom-28 -left-20 w-80 h-80 rounded-full border-[28px] border-brand-pink/25 pointer-events-none will-change-transform"
        :style="orbPinkStyle"
      />
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div class="lg:col-span-7 min-w-0 space-y-6">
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

        <div class="lg:col-span-5 min-w-0 space-y-5 hero-line-enter hero-delay-2">
          <img
            src="/images/rezolibri-recruteur01.webp"
            alt="Devenir manager de carrières indépendant Rézolibri"
            class="w-full h-64 object-cover rounded-3xl shadow-2xl border-4 border-white/20 will-change-transform"
            :style="mediaFloatStyle"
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

    <!-- STICKY STORYTELLING : VOTRE ENVOL EN 4 ÉTAPES -->
    <section class="py-16 lg:py-24 bg-brand-cream border-b border-brand-soft">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-2xl mb-12 slash-reveal">
          <span class="section-tag mb-3 inline-flex">Parcours Colibri</span>
          <h2 class="text-3xl sm:text-4xl font-extrabold text-brand-navy">
            Votre envol en <HighlightWord variant="stabilo" tone="lime">4 étapes</HighlightWord>
          </h2>
          <p class="mt-3 text-slate-600">
            Un démarrage accompagné par le siège en toute autonomie pour ne jamais rester isolé.
          </p>
        </div>

        <!-- MOBILE : CARTE INTERACTIVE UNIFIÉE SANS DOUBLON -->
        <div class="lg:hidden space-y-4">
          <div class="rounded-3xl bg-white border-2 border-brand-pink/30 shadow-xl overflow-hidden">
            <div class="bg-brand-navy text-white p-6 space-y-4">
              <div class="flex items-center justify-between gap-4">
                <span class="px-3 py-1 rounded-full bg-brand-lime text-brand-ink text-xs font-extrabold uppercase tracking-wider">
                  Étape {{ journeySteps[activeStep].num }} / 04
                </span>
                <component :is="journeySteps[activeStep].icon" class="w-6 h-6 text-brand-pink" />
              </div>

              <div>
                <p class="text-4xl font-black tracking-tight text-brand-lime">
                  {{ journeySteps[activeStep].metric }}
                </p>
                <p class="text-xs font-extrabold uppercase tracking-widest text-slate-300 mt-1">
                  {{ journeySteps[activeStep].metricLabel }}
                </p>
              </div>

              <div class="space-y-2.5">
                <div class="h-2 rounded-full bg-white/15 overflow-hidden">
                  <div
                    class="h-full rounded-full bg-gradient-to-r from-brand-pink via-brand-pinkLight to-brand-lime transition-all duration-300"
                    :style="{ width: `${(activeStep + 1) * 25}%` }"
                  />
                </div>
                <div class="grid grid-cols-4 gap-2">
                  <button
                    v-for="(step, idx) in journeySteps"
                    :key="`mob-${step.num}`"
                    type="button"
                    class="min-h-[44px] py-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer"
                    :class="activeStep === idx ? 'bg-brand-pink text-white shadow' : 'bg-white/10 text-slate-200 hover:bg-white/20'"
                    @click="activeStep = idx"
                  >
                    {{ step.num }}
                  </button>
                </div>
              </div>
            </div>

            <div class="p-6 space-y-3">
              <p class="text-xs font-extrabold uppercase tracking-wider text-brand-royal">
                {{ journeySteps[activeStep].subtitle }}
              </p>
              <h3 class="text-xl font-extrabold text-brand-navy leading-snug">
                {{ journeySteps[activeStep].title }}
              </h3>
              <p class="text-sm text-slate-600 leading-relaxed">
                {{ journeySteps[activeStep].description }}
              </p>

              <div class="pt-3 flex items-center justify-between gap-2 border-t border-brand-soft">
                <button
                  type="button"
                  :disabled="activeStep === 0"
                  class="min-h-[44px] px-4 rounded-xl bg-brand-soft text-brand-navy text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  @click="activeStep = Math.max(0, activeStep - 1)"
                >
                  <ArrowLeft class="w-4 h-4" />
                  <span>Précédent</span>
                </button>
                <button
                  type="button"
                  :disabled="activeStep === journeySteps.length - 1"
                  class="min-h-[44px] px-4 rounded-xl bg-brand-navy text-brand-lime text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  @click="activeStep = Math.min(journeySteps.length - 1, activeStep + 1)"
                >
                  <span>Suivant</span>
                  <ArrowRight class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- DESKTOP : STICKY STORYTELLING -->
        <div class="hidden lg:grid lg:grid-cols-12 gap-10 items-start">
          <div class="lg:col-span-5 min-w-0 lg:sticky lg:top-28">
            <div class="rounded-3xl bg-brand-navy text-white p-7 sm:p-8 shadow-2xl border border-white/15 space-y-6">
              <div class="flex items-center justify-between gap-4">
                <span class="px-3 py-1 rounded-full bg-brand-lime text-brand-ink text-xs font-extrabold uppercase tracking-wider">
                  Étape {{ journeySteps[activeStep].num }} / 04
                </span>
                <component :is="journeySteps[activeStep].icon" class="w-6 h-6 text-brand-pink" />
              </div>

              <div>
                <p class="text-4xl sm:text-5xl font-black tracking-tight text-brand-lime">
                  {{ journeySteps[activeStep].metric }}
                </p>
                <p class="text-xs font-extrabold uppercase tracking-widest text-slate-300 mt-1">
                  {{ journeySteps[activeStep].metricLabel }}
                </p>
              </div>

              <div class="space-y-2">
                <h3 class="text-2xl font-extrabold leading-snug">
                  {{ journeySteps[activeStep].title }}
                </h3>
                <p class="text-sm text-slate-200 leading-relaxed">
                  {{ journeySteps[activeStep].subtitle }}
                </p>
              </div>

              <div class="space-y-2">
                <div class="h-2 rounded-full bg-white/15 overflow-hidden">
                  <div
                    class="h-full rounded-full bg-gradient-to-r from-brand-pink via-brand-pinkLight to-brand-lime transition-all duration-300"
                    :style="{ width: `${(activeStep + 1) * 25}%` }"
                  />
                </div>
                <div class="grid grid-cols-4 gap-2 pt-1">
                  <button
                    v-for="(step, idx) in journeySteps"
                    :key="step.num"
                    type="button"
                    class="min-h-[44px] py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer"
                    :class="activeStep === idx ? 'bg-brand-pink text-white' : 'bg-white/10 text-slate-300 hover:bg-white/20'"
                    @click="scrollToStep(idx)"
                  >
                    {{ step.num }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="lg:col-span-7 min-w-0 space-y-8 lg:space-y-10">
            <article
              v-for="(step, idx) in journeySteps"
              :key="step.num"
              :ref="(el) => (stepRefs[idx] = el)"
              :data-step-index="idx"
              class="min-h-[200px] sm:min-h-[220px] flex items-center rounded-3xl bg-white p-6 sm:p-8 border-2 transition-all duration-300 cursor-pointer"
              :class="activeStep === idx ? 'border-brand-pink shadow-xl sm:scale-[1.01]' : 'border-brand-soft/90 opacity-85 hover:opacity-100'"
              @mouseenter="activeStep = idx"
              @click="scrollToStep(idx)"
            >
              <div class="flex items-start gap-4">
                <span
                  class="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 font-black text-base transition-colors"
                  :class="activeStep === idx ? 'bg-brand-pink text-white' : 'bg-brand-soft text-brand-navy'"
                >
                  {{ step.num }}
                </span>
                <div class="space-y-2">
                  <p class="text-xs font-extrabold uppercase tracking-wider text-brand-royal">
                    {{ step.subtitle }}
                  </p>
                  <h3 class="text-xl font-extrabold text-brand-navy">
                    {{ step.title }}
                  </h3>
                  <p class="text-sm text-slate-600 leading-relaxed">
                    {{ step.description }}
                  </p>
                </div>
              </div>
            </article>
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
          <div v-for="(card, idx) in recruiterAdvantageCards" :key="card.title" data-tilt class="rz-tilt-card slash-grad-border slash-reveal" :data-delay="idx * 100">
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
