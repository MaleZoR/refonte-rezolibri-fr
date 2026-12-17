<script setup>
import { Lock, Plus, Trash2, ArrowLeft, ArrowRight } from 'lucide-vue-next'

const props = defineProps({
  chargesFixes: { type: Array, required: true },
  chargesVariables: { type: Array, required: true },
  totalCharges: { type: Number, required: true },
})

const emit = defineEmits(['update:chargesFixes', 'update:chargesVariables', 'prev', 'next'])

function updateFixed(idx, value) {
  const next = props.chargesFixes.map((item, i) =>
    i === idx ? { ...item, value: Math.max(0, parseFloat(value) || 0) } : item
  )
  emit('update:chargesFixes', next)
}

function updateVariable(idx, patch) {
  const next = props.chargesVariables.map((item, i) => (i === idx ? { ...item, ...patch } : item))
  emit('update:chargesVariables', next)
}

function addVariable() {
  emit('update:chargesVariables', [
    ...props.chargesVariables,
    { id: Date.now(), label: 'Nouvelle charge', value: 0 },
  ])
}

function removeVariable(idx) {
  emit(
    'update:chargesVariables',
    props.chargesVariables.filter((_, i) => i !== idx)
  )
}
</script>

<template>
  <div class="space-y-8">
    <div class="space-y-3">
      <h3 class="text-base font-extrabold text-brand-navy">Charges fixes mensuelles (HT)</h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div
          v-for="(item, idx) in chargesFixes"
          :key="item.id"
          class="p-4 rounded-2xl border flex items-center justify-between gap-3"
          :class="item.locked ? 'bg-brand-soft/60 border-brand-lavender/60' : 'bg-white border-slate-200'"
        >
          <div class="min-w-0">
            <p class="text-sm font-bold text-brand-navy flex items-center gap-1.5 truncate">
              <Lock v-if="item.locked" class="w-3.5 h-3.5 text-brand-pink shrink-0" />
              <span class="truncate">{{ item.label }}</span>
            </p>
            <p v-if="item.locked" class="text-[11px] font-semibold text-brand-royal">Tarif réseau inclus</p>
          </div>
          <div class="relative w-28 shrink-0">
            <input
              :value="item.value"
              :disabled="item.locked"
              type="number"
              inputmode="decimal"
              autocomplete="off"
              min="0"
              step="1"
              class="w-full min-h-[48px] pl-3 pr-7 rounded-xl border text-right font-extrabold text-base sm:text-sm slash-input disabled:opacity-75 disabled:bg-white/70"
              @input="(e) => updateFixed(idx, e.target.value)"
            />
            <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">€</span>
          </div>
        </div>
      </div>
    </div>

    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h3 class="text-base font-extrabold text-brand-navy">Charges variables &amp; frais annexes (HT)</h3>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 min-h-[44px] shrink-0 px-3.5 py-2 rounded-full bg-brand-soft text-brand-navy hover:bg-brand-navy hover:text-white text-xs font-extrabold transition-colors cursor-pointer"
          @click="addVariable"
        >
          <Plus class="w-3.5 h-3.5" />
          Ajouter une ligne
        </button>
      </div>

      <div class="space-y-2.5">
        <div
          v-for="(item, idx) in chargesVariables"
          :key="item.id"
          class="flex flex-col sm:flex-row sm:items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200"
        >
          <input
            :value="item.label"
            type="text"
            autocomplete="off"
            placeholder="Nom de la charge..."
            class="flex-1 min-h-[48px] px-3 rounded-xl border border-slate-200 text-base sm:text-sm font-semibold text-brand-navy slash-input"
            @input="(e) => updateVariable(idx, { label: e.target.value })"
          />
          <div class="flex items-center gap-2">
            <div class="relative flex-1 sm:flex-initial sm:w-32">
              <input
                :value="item.value"
                type="number"
                inputmode="decimal"
                autocomplete="off"
                min="0"
                step="1"
                class="w-full min-h-[48px] pl-3 pr-7 rounded-xl border border-slate-200 text-right font-extrabold text-base sm:text-sm slash-input"
                @input="(e) => updateVariable(idx, { value: Math.max(0, parseFloat(e.target.value) || 0) })"
              />
              <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">€</span>
            </div>
            <button
              type="button"
              aria-label="Supprimer cette charge"
              class="w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl bg-brand-pinkSoft text-brand-pink hover:bg-brand-pink hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              @click="removeVariable(idx)"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="p-5 rounded-2xl bg-brand-cream border border-brand-lavender/50 flex items-center justify-between gap-4">
      <span class="text-sm font-extrabold text-brand-navy">Total des charges mensuelles HT</span>
      <span class="text-2xl font-black text-brand-pink">{{ totalCharges.toLocaleString('fr-FR') }} €</span>
    </div>

    <div class="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
      <button type="button" class="btn-secondary w-full sm:w-auto justify-center cursor-pointer" @click="emit('prev')">
        <ArrowLeft class="w-4 h-4" />
        <span>Retour</span>
      </button>
      <button type="button" class="btn-primary w-full sm:w-auto justify-center cursor-pointer" @click="emit('next')">
        <span>Voir mon résultat personnalisé</span>
        <ArrowRight class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>
