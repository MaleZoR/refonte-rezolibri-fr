<script setup>
import { computed } from 'vue'
import { Sliders, Target, Minus, Plus, ArrowRight, Sparkles } from 'lucide-vue-next'

const props = defineProps({
  mode: { type: String, required: true },
  etp: { type: Number, required: true },
  targetIncome: { type: Number, required: true },
  config: { type: Object, required: true },
  caMensuel: { type: Number, required: true },
  caAnnuel: { type: Number, required: true },
})

const emit = defineEmits(['update:mode', 'update:etp', 'update:targetIncome', 'next'])

const sliderPercent = computed(() => {
  const clamped = Math.min(Math.max(Number(props.etp) || 0.5, 0.5), 50)
  return ((clamped - 0.5) / 49.5) * 100
})

function stepEtp(delta) {
  const next = Math.min(100, Math.max(0.5, Math.round((props.etp + delta) * 2) / 2))
  emit('update:etp', next)
}

function handleEtpInput(e) {
  const val = parseFloat(e.target.value)
  if (!Number.isNaN(val)) {
    emit('update:etp', Math.min(100, Math.max(0.5, val)))
  }
}

function handleTargetInput(e) {
  const val = parseFloat(e.target.value)
  if (!Number.isNaN(val)) {
    emit('update:targetIncome', Math.min(20000, Math.max(0, val)))
  }
}
</script>

<template>
  <div class="space-y-8">
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-1.5 rounded-2xl bg-brand-soft/70 border border-brand-lavender/40">
      <button
        type="button"
        class="flex items-center justify-center gap-2.5 min-h-[48px] px-4 rounded-xl text-sm font-extrabold transition-all cursor-pointer"
        :class="mode === 'libre' ? 'bg-brand-navy text-white shadow-md' : 'text-brand-navy hover:bg-white/70'"
        @click="emit('update:mode', 'libre')"
      >
        <Sliders class="w-4 h-4 text-brand-lime" />
        Simulation Libre (ETP)
      </button>
      <button
        type="button"
        class="flex items-center justify-center gap-2.5 min-h-[48px] px-4 rounded-xl text-sm font-extrabold transition-all cursor-pointer"
        :class="mode === 'objectif' ? 'bg-brand-navy text-white shadow-md' : 'text-brand-navy hover:bg-white/70'"
        @click="emit('update:mode', 'objectif')"
      >
        <Target class="w-4 h-4 text-brand-pink" />
        Votre Ambition (Objectif net)
      </button>
    </div>

    <div v-if="mode === 'libre'" class="space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <label for="sim-etp-input" class="text-base font-extrabold text-brand-navy block">
            Nombre d'intérimaires en poste (ETP)
          </label>
          <p class="text-xs text-slate-500 mt-0.5">
            1 ETP équivaut à 151,67 heures facturées par mois.
          </p>
        </div>
        <div class="inline-flex items-center gap-2">
          <button
            type="button"
            aria-label="Diminuer les ETP"
            class="w-12 h-12 min-w-[48px] min-h-[48px] active:scale-95 rounded-xl bg-brand-soft text-brand-navy hover:bg-brand-navy hover:text-white flex items-center justify-center font-bold transition-all cursor-pointer"
            @click="stepEtp(-0.5)"
          >
            <Minus class="w-4 h-4" />
          </button>
          <input
            id="sim-etp-input"
            :value="etp"
            type="number"
            inputmode="decimal"
            autocomplete="off"
            min="0.5"
            max="100"
            step="0.5"
            class="w-24 min-h-[48px] text-center font-black text-lg text-brand-navy rounded-xl border-2 border-brand-lavender/60 bg-white slash-input"
            @input="handleEtpInput"
          />
          <button
            type="button"
            aria-label="Augmenter les ETP"
            class="w-12 h-12 min-w-[48px] min-h-[48px] active:scale-95 rounded-xl bg-brand-soft text-brand-navy hover:bg-brand-navy hover:text-white flex items-center justify-center font-bold transition-all cursor-pointer"
            @click="stepEtp(0.5)"
          >
            <Plus class="w-4 h-4" />
          </button>
        </div>
      </div>

      <div>
        <div class="relative flex items-center min-h-[44px]">
          <div class="w-full h-2.5 rounded-full bg-brand-lavender/35 overflow-hidden pointer-events-none">
            <div
              class="h-full rounded-full bg-gradient-to-r from-brand-navy via-brand-royal to-brand-pink"
              :style="{ width: `${sliderPercent}%` }"
            />
          </div>
          <input
            :value="Math.min(etp, 50)"
            type="range"
            min="0.5"
            max="50"
            step="0.5"
            aria-label="Curseur ETP"
            class="rz-range absolute inset-0 w-full h-full bg-transparent cursor-pointer"
            @input="(e) => emit('update:etp', parseFloat(e.target.value))"
          />
        </div>
        <div class="flex justify-between text-xs font-bold text-slate-400 mt-1">
          <span>0,5 ETP</span>
          <span>15 ETP</span>
          <span>30 ETP</span>
          <span>50+ ETP</span>
        </div>
      </div>
    </div>

    <div v-else class="space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <label for="sim-target-input" class="text-base font-extrabold text-brand-navy block">
            Quel revenu mensuel visez-vous ?
          </label>
          <p class="text-xs text-slate-500 mt-0.5">
            Nous calculons le volume d'intérimaires (ETP) nécessaire pour l'atteindre.
          </p>
        </div>
        <div class="relative w-44">
          <input
            id="sim-target-input"
            :value="targetIncome"
            type="number"
            inputmode="numeric"
            autocomplete="off"
            min="1000"
            max="20000"
            step="100"
            class="w-full min-h-[48px] pl-4 pr-10 font-black text-lg text-brand-navy rounded-xl border-2 border-brand-pink/50 bg-white slash-input"
            @input="handleTargetInput"
          />
          <span class="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-extrabold text-brand-pink">€</span>
        </div>
      </div>

      <div class="p-4 rounded-2xl bg-brand-limeSoft border border-brand-lime flex items-center justify-between gap-4">
        <span class="inline-flex items-center gap-2 text-sm font-bold text-brand-ink">
          <Sparkles class="w-4 h-4 text-brand-navy shrink-0" />
          Volume d'activité estimé pour cet objectif
        </span>
        <span class="text-lg font-black text-brand-navy shrink-0">{{ etp }} ETP</span>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div class="p-5 rounded-2xl bg-brand-soft/60 border border-brand-lavender/50">
        <p class="text-xs font-extrabold uppercase tracking-wider text-brand-royal">CA mensuel HT estimé</p>
        <p class="text-3xl font-black text-brand-navy mt-1">{{ caMensuel.toLocaleString('fr-FR') }} €</p>
        <p class="text-xs text-slate-500 mt-1">Base {{ config.marginPerEtp }} € HT / ETP</p>
      </div>
      <div class="p-5 rounded-2xl bg-brand-navy text-white">
        <p class="text-xs font-extrabold uppercase tracking-wider text-brand-lime">CA annuel HT estimé</p>
        <p class="text-3xl font-black mt-1">{{ caAnnuel.toLocaleString('fr-FR') }} €</p>
        <p class="text-xs text-slate-300 mt-1">Projection sur 12 mois d'activité</p>
      </div>
    </div>

    <div class="flex justify-end">
      <button type="button" class="btn-primary w-full sm:w-auto justify-center cursor-pointer" @click="emit('next')">
        <span>Étape suivante : vos charges</span>
        <ArrowRight class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>
