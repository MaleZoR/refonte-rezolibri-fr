<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CheckCircle2, PhoneCall, ChevronDown, Sparkles } from 'lucide-vue-next'
import EnterpriseModal from '../components/EnterpriseModal.vue'
import HighlightWord from '../components/HighlightWord.vue'
import { enterpriseSolutions } from '../data/solutions'
import { useTilt3D } from '../composables/useParallaxMotion'

const route = useRoute()
const router = useRouter()
const pageRef = ref(null)
const modalOpen = ref(false)
const activeId = ref(enterpriseSolutions[0].id)
const openSectionIdx = ref(0)

useTilt3D(pageRef)

const activeSolution = computed(
  () => enterpriseSolutions.find((s) => s.id === activeId.value) || enterpriseSolutions[0]
)

watch(
  () => route.hash,
  (hash) => {
    const clean = String(hash || '').replace(/^#/, '')
    if (clean && enterpriseSolutions.some((s) => s.id === clean)) {
      activeId.value = clean
      openSectionIdx.value = 0
    }
  },
  { immediate: true }
)

function selectSolution(id) {
  activeId.value = id
  openSectionIdx.value = 0
  router.replace({ hash: `#${id}` })
  document.getElementById('solution-viewer')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function toggleSection(idx) {
  openSectionIdx.value = openSectionIdx.value === idx ? -1 : idx
}
</script>

<template>
  <div ref="pageRef" class="bg-brand-cream">
    <!-- HERO AÉRÉ -->
    <section class="bg-brand-navy text-white pt-32 pb-14 lg:pt-36 lg:pb-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-extrabold uppercase tracking-wider text-brand-lime mb-4">
          <Sparkles class="w-4 h-4" />
          Nos solutions RH
        </span>
        <h1 class="text-3xl sm:text-5xl font-extrabold max-w-4xl leading-tight">
          Des solutions qui font la <HighlightWord variant="stabilo" tone="lime">différence</HighlightWord>
        </h1>
        <p class="mt-4 text-slate-100/90 max-w-2xl text-base sm:text-lg leading-relaxed">
          Sourcing territorial, CVthèque partagée, Off-Site et sourcing digital : explorez nos 4 leviers sur mesure sans surcharger vos équipes.
        </p>
      </div>
    </section>

    <!-- SÉLECTEUR 4 ONGLETS + VUE UNIQUE ACCORDÉON -->
    <section class="py-12 lg:py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            v-for="sol in enterpriseSolutions"
            :key="sol.id"
            type="button"
            data-tilt
            class="rz-tilt-card text-left rounded-2xl p-5 border-2 transition-all cursor-pointer flex items-center gap-4"
            :class="
              activeId === sol.id
                ? 'bg-brand-navy text-white border-brand-pink shadow-xl'
                : 'bg-white text-brand-navy border-brand-soft hover:border-brand-lavender'
            "
            @click="selectSolution(sol.id)"
          >
            <img :src="sol.image" :alt="sol.title" class="w-12 h-12 object-contain rounded-xl bg-white p-1.5 shrink-0" />
            <div class="min-w-0">
              <span
                class="text-[10px] font-extrabold uppercase tracking-wider block"
                :class="activeId === sol.id ? 'text-brand-lime' : 'text-brand-pink'"
              >
                Solution {{ sol.number }}
              </span>
              <span class="font-extrabold text-sm sm:text-base truncate block">{{ sol.title }}</span>
            </div>
          </button>
        </div>

        <article
          id="solution-viewer"
          class="slash-card p-6 sm:p-10 lg:p-12 bg-white grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start scroll-mt-28"
        >
          <div class="lg:col-span-7 min-w-0 space-y-6">
            <div class="space-y-2">
              <span class="inline-flex items-center px-3.5 py-1 rounded-full bg-brand-royal text-white text-xs font-extrabold">
                Solution {{ activeSolution.number }}
              </span>
              <h2 class="text-2xl sm:text-4xl font-extrabold text-brand-navy">{{ activeSolution.title }}</h2>
              <p class="text-base sm:text-lg font-bold text-brand-violet leading-snug">
                {{ activeSolution.subtitle }}
              </p>
            </div>

            <p class="text-slate-700 text-base leading-relaxed">{{ activeSolution.intro }}</p>

            <div class="pt-2 space-y-3">
              <h3 class="text-base font-extrabold text-brand-navy uppercase tracking-wider">
                {{ activeSolution.changeTitle }}
              </h3>

              <div
                v-for="(sec, idx) in activeSolution.sections"
                :key="sec.title"
                class="rounded-2xl border transition-colors overflow-hidden"
                :class="openSectionIdx === idx ? 'border-brand-pink bg-brand-cream/70' : 'border-brand-soft bg-white'"
              >
                <button
                  type="button"
                  class="w-full min-h-[48px] px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                  @click="toggleSection(idx)"
                >
                  <span class="font-extrabold text-sm sm:text-base text-brand-navy">{{ sec.title }}</span>
                  <ChevronDown
                    class="w-5 h-5 text-brand-pink shrink-0 transition-transform duration-200"
                    :class="{ 'rotate-180': openSectionIdx === idx }"
                  />
                </button>

                <div v-show="openSectionIdx === idx" class="px-5 pb-5 space-y-2.5">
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

          <div class="lg:col-span-5 min-w-0 bg-brand-soft/60 rounded-3xl p-6 sm:p-7 border border-brand-lavender/40 space-y-5 lg:sticky lg:top-28">
            <img
              :src="activeSolution.image"
              :alt="activeSolution.title"
              class="w-full h-44 object-contain rounded-2xl bg-white p-4 shadow-sm"
            />
            <h3 class="text-sm font-extrabold uppercase tracking-wider text-brand-navy">
              {{ activeSolution.benefitsTitle }}
            </h3>
            <ul class="space-y-3">
              <li
                v-for="b in activeSolution.benefits"
                :key="b"
                class="flex items-start gap-2.5 text-sm font-semibold text-slate-700 leading-relaxed"
              >
                <CheckCircle2 class="w-4 h-4 text-brand-pink shrink-0 mt-0.5" />
                <span>{{ b }}</span>
              </li>
            </ul>
            <button type="button" class="btn-primary w-full justify-center cursor-pointer" @click="modalOpen = true">
              <PhoneCall class="w-4 h-4" />
              <span>Être rappelé pour cette solution</span>
            </button>
          </div>
        </article>

        <!-- ENCART CTA FINAL COMPACT -->
        <div class="rounded-3xl bg-brand-navy text-white p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div class="flex items-center gap-5">
            <img
              src="/images/optimiser-recrutement-rezolibri.webp"
              alt="Équipe Rézolibri à votre écoute"
              class="w-20 h-20 rounded-2xl object-cover border-2 border-brand-lime hidden sm:block shrink-0"
              loading="lazy"
            />
            <div>
              <h3 class="text-2xl font-extrabold">Besoin de plus d'informations ?</h3>
              <p class="text-sm text-slate-200 mt-1 max-w-xl">
                Laissez-nous vos coordonnées, notre équipe vous rappelle rapidement pour bâtir votre dispositif sur mesure.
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
