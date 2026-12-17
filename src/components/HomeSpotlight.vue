<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { ChevronLeft, ChevronRight, ArrowRight, MapPin, Briefcase, Users } from 'lucide-vue-next'
import HighlightWord from './HighlightWord.vue'

const props = defineProps({
  recruiters: { type: Array, default: () => [] },
  jobsCountByAgency: { type: Object, default: () => ({}) },
  loading: { type: Boolean, default: false },
})

const activeIdx = ref(0)
const paused = ref(false)
const progressKey = ref(0)
let timer = null

const active = computed(() => props.recruiters[activeIdx.value] || null)

function goTo(idx) {
  if (!props.recruiters.length) return
  activeIdx.value = (idx + props.recruiters.length) % props.recruiters.length
  progressKey.value += 1
}

function step(delta) {
  goTo(activeIdx.value + delta)
}

function startTimer() {
  stopTimer()
  timer = setInterval(() => {
    if (!paused.value && props.recruiters.length > 1) {
      step(1)
    }
  }, 5500)
}

function stopTimer() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

watch(
  () => props.recruiters.length,
  () => {
    activeIdx.value = 0
    progressKey.value += 1
  }
)

onMounted(startTimer)
onBeforeUnmount(stopTimer)
</script>

<template>
  <section
    class="py-16 lg:py-24 bg-brand-navy text-white relative overflow-hidden"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
  >
    <div class="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-brand-pink/20 blur-3xl pointer-events-none" />
    <div class="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-brand-lime/10 blur-3xl pointer-events-none" />

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-extrabold uppercase tracking-wider text-brand-lime mb-3">
            <Users class="w-4 h-4" />
            Réseau humain &amp; national
          </span>
          <h2 class="text-3xl sm:text-4xl font-extrabold text-white">
            Ils font vivre <HighlightWord variant="wing" tone="pink">Rézolibri</HighlightWord>
          </h2>
        </div>
        <RouterLink to="/recruteurs" class="btn-slash-outline self-start md:self-auto">
          <span>Carte &amp; tous les managers</span>
          <ArrowRight class="w-4 h-4" />
        </RouterLink>
      </div>

      <div v-if="loading" class="h-80 rounded-3xl bg-white/10 animate-pulse" />

      <div v-else-if="active">
        <Transition name="rz-spot" mode="out-in">
          <div :key="active.id" class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div class="lg:col-span-5 flex justify-center">
              <div class="relative inline-flex items-center justify-center">
                <div class="absolute inset-0 rounded-full bg-gradient-to-tr from-brand-pink/40 to-brand-lime/30 blur-2xl scale-105 pointer-events-none" />
                <svg class="w-14 h-14 text-brand-lime absolute -top-3 -left-3 z-20 drop-shadow-lg" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">
                  <path d="M14 26c-3.3 0-6-2.7-6-6 0-5.5 4.5-10 10-10v5c-2.8 0-5 2.2-5 5h1c2.8 0 5 2.2 5 5v6c0 2.8-2.2 5-5 5h-4v-10h4zm19 0c-3.3 0-6-2.7-6-6 0-5.5 4.5-10 10-10v5c-2.8 0-5 2.2-5 5h1c2.8 0 5 2.2 5 5v6c0 2.8-2.2 5-5 5h-4v-10h4z" />
                </svg>

                <img
                  v-if="active.photo"
                  :src="active.photo"
                  :alt="active.name"
                  class="relative z-10 w-56 h-56 sm:w-64 sm:h-64 rounded-full object-cover object-top drop-shadow-2xl"
                />
                <div
                  v-else
                  class="relative z-10 w-56 h-56 sm:w-64 sm:h-64 rounded-full bg-gradient-to-br from-brand-royal to-brand-pink text-white text-5xl font-extrabold flex items-center justify-center drop-shadow-2xl"
                >
                  {{ active.initials }}
                </div>

                <span
                  v-if="active.clicnworkAgencyUid && jobsCountByAgency[active.clicnworkAgencyUid]"
                  class="absolute -bottom-2 right-2 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-brand-lime text-brand-ink text-xs font-extrabold shadow-lg"
                >
                  <Briefcase class="w-3.5 h-3.5" />
                  {{ jobsCountByAgency[active.clicnworkAgencyUid] }} offre(s) en cours
                </span>
              </div>
            </div>

            <div class="lg:col-span-7 space-y-5">
              <div class="flex flex-wrap items-center gap-2.5">
                <span class="text-xs font-extrabold uppercase tracking-wider text-brand-lime">
                  {{ active.predilection || 'Multi-secteurs' }}
                </span>
                <span class="text-white/30">•</span>
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-slate-100">
                  <MapPin class="w-3.5 h-3.5 text-brand-pink" />
                  {{ active.zone }}
                </span>
              </div>

              <h3 class="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                {{ active.name }}
              </h3>

              <blockquote v-if="active.motto" class="text-xl sm:text-2xl font-semibold text-white/95 leading-snug">
                "{{ active.motto }}"
              </blockquote>

              <p v-if="active.bio" class="text-sm sm:text-base text-slate-200/85 leading-relaxed line-clamp-3">
                {{ active.bio }}
              </p>

              <div class="flex flex-wrap gap-3 pt-2">
                <RouterLink :to="`/recruteurs/${active.id}`" class="btn-lime">
                  <span>Découvrir sa fiche</span>
                  <ArrowRight class="w-4 h-4" />
                </RouterLink>
                <RouterLink to="/espace-recruteurs" class="btn-slash-outline">
                  Devenir Manager à mon tour
                </RouterLink>
              </div>
            </div>
          </div>
        </Transition>

        <div class="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div class="flex flex-wrap items-center gap-2.5">
            <button
              v-for="(rec, idx) in recruiters"
              :key="rec.id"
              type="button"
              :aria-label="`Afficher ${rec.name}`"
              :title="rec.name"
              class="rounded-full transition-all duration-300 cursor-pointer"
              :class="idx === activeIdx ? 'ring-2 ring-brand-lime scale-110 opacity-100' : 'opacity-60 hover:opacity-100'"
              @click="goTo(idx)"
            >
              <img
                v-if="rec.photo"
                :src="rec.photo"
                :alt="rec.name"
                class="w-11 h-11 rounded-full object-cover object-top"
              />
              <span
                v-else
                class="w-11 h-11 rounded-full bg-brand-royal text-white text-xs font-extrabold flex items-center justify-center"
              >
                {{ rec.initials }}
              </span>
            </button>
          </div>

          <div class="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Manager précédent"
              class="w-11 h-11 rounded-full border border-white/25 text-white hover:border-brand-lime hover:text-brand-lime flex items-center justify-center transition-colors cursor-pointer"
              @click="step(-1)"
            >
              <ChevronLeft class="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Manager suivant"
              class="w-11 h-11 rounded-full border border-white/25 text-white hover:border-brand-lime hover:text-brand-lime flex items-center justify-center transition-colors cursor-pointer"
              @click="step(1)"
            >
              <ChevronRight class="w-5 h-5" />
            </button>
          </div>
        </div>

        <div class="mt-4 h-1 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            :key="progressKey"
            class="h-full bg-gradient-to-r from-brand-pink to-brand-lime rz-progress"
            :class="{ 'rz-paused': paused }"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.rz-spot-enter-active,
.rz-spot-leave-active {
  transition: opacity 0.35s ease, transform 0.35s ease;
}
.rz-spot-enter-from {
  opacity: 0;
  transform: translateY(10px);
}
.rz-spot-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@keyframes rzProgress {
  from { width: 0%; }
  to { width: 100%; }
}
.rz-progress {
  animation: rzProgress 5.5s linear forwards;
}
.rz-paused {
  animation-play-state: paused;
}
</style>
