<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import SimulatorActivityStep from './SimulatorActivityStep.vue'
import SimulatorChargesStep from './SimulatorChargesStep.vue'
import SimulatorResultStep from './SimulatorResultStep.vue'
import {
  DEFAULT_SIM_CONFIG,
  calcRequiredEtp,
  calcSimulation,
  getDefaultChargesFixes,
  getDefaultChargesVariables,
  getSourceFromUrl,
  trackSimStep,
} from '../../utils/simulatorEngine'

defineProps({
  embedded: { type: Boolean, default: false },
})

const step = ref(1)
const mode = ref('libre')
const etp = ref(10)
const targetIncome = ref(3000)
const config = ref({ ...DEFAULT_SIM_CONFIG })
const chargesFixes = ref(getDefaultChargesFixes(DEFAULT_SIM_CONFIG.platformFee))
const chargesVariables = ref(getDefaultChargesVariables())
const source = ref('direct')

const stepsMeta = [
  { num: 1, label: 'Activité' },
  { num: 2, label: 'Charges' },
  { num: 3, label: 'Résultat & PDF' },
]

watch(mode, (val) => {
  if (val === 'objectif') {
    etp.value = calcRequiredEtp(targetIncome.value, config.value)
  }
})

watch(targetIncome, (val) => {
  if (mode.value === 'objectif') {
    etp.value = calcRequiredEtp(val, config.value)
  }
})

const summary = computed(() =>
  calcSimulation({
    etp: etp.value,
    chargesFixes: chargesFixes.value,
    chargesVariables: chargesVariables.value,
    config: config.value,
  })
)

function goToStep(nextStep) {
  step.value = nextStep
  trackSimStep(`step_${nextStep}`, source.value)
}

onMounted(async () => {
  source.value = getSourceFromUrl()
  trackSimStep('step_1', source.value)
  try {
    const res = await fetch('/api/simulator/config')
    const data = await res.json()
    if (res.ok && data.ok && data.config) {
      config.value = { ...DEFAULT_SIM_CONFIG, ...data.config }
      chargesFixes.value = chargesFixes.value.map((item) =>
        item.locked ? { ...item, value: Number(config.value.platformFee) || 284 } : item
      )
    }
  } catch {
    // Fallback sur DEFAULT_SIM_CONFIG
  }
})
</script>

<template>
  <div class="slash-card p-4 sm:p-10 bg-white border-2 border-brand-soft shadow-xl space-y-8">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-brand-soft">
      <div>
        <span class="section-tag">Simulateur officiel Rézolibri</span>
        <h2 class="text-2xl sm:text-3xl font-extrabold text-brand-navy mt-2">
          Estimez votre revenu de Manager de carrières
        </h2>
      </div>

      <div class="flex items-center gap-2 shrink-0 overflow-x-auto max-w-full">
        <button
          v-for="s in stepsMeta"
          :key="s.num"
          type="button"
          class="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 min-h-[44px] min-w-[44px] px-4 py-2 rounded-full text-xs font-extrabold transition-colors cursor-pointer"
          :class="step === s.num ? 'bg-brand-navy text-white shadow' : step > s.num ? 'bg-brand-limeSoft text-brand-navy' : 'bg-brand-soft/60 text-slate-500'"
          @click="goToStep(s.num)"
        >
          <span
            class="w-5 h-5 shrink-0 rounded-full flex items-center justify-center text-[11px] font-black"
            :class="step === s.num ? 'bg-brand-pink text-white' : 'bg-white text-brand-navy'"
          >
            {{ s.num }}
          </span>
          <span class="hidden sm:inline">{{ s.label }}</span>
        </button>
      </div>
    </div>

    <SimulatorActivityStep
      v-if="step === 1"
      v-model:mode="mode"
      v-model:etp="etp"
      v-model:target-income="targetIncome"
      :config="config"
      :ca-mensuel="summary.caMensuel"
      :ca-annuel="summary.caAnnuel"
      @next="goToStep(2)"
    />

    <SimulatorChargesStep
      v-else-if="step === 2"
      v-model:charges-fixes="chargesFixes"
      v-model:charges-variables="chargesVariables"
      :total-charges="summary.chargesMensuelles"
      @prev="goToStep(1)"
      @next="goToStep(3)"
    />

    <SimulatorResultStep
      v-else
      :mode="mode"
      :etp="etp"
      :target-income="targetIncome"
      :summary="summary"
      :charges-fixes="chargesFixes"
      :charges-variables="chargesVariables"
      :config="config"
      :source="source"
      @prev="goToStep(2)"
    />
  </div>
</template>
