<script setup>
import { ref, computed } from 'vue'
import { MapPin, RotateCcw } from 'lucide-vue-next'
import { franceRegionsSvg } from '../data/franceRegionsSvg'

const props = defineProps({
  recruiters: { type: Array, default: () => [] },
  selectedRegion: { type: String, default: '' },
})
const emit = defineEmits(['select-region'])

const hovered = ref(null)

const regionsWithCounts = computed(() => {
  return franceRegionsSvg.map((r) => {
    const count = props.recruiters.filter((rec) =>
      (rec.departments || []).some((d) => r.departments.includes(d))
    ).length
    return { ...r, count }
  })
})

function regionFill(region) {
  if (props.selectedRegion === region.name) return '#A9FE00'
  if (hovered.value?.name === region.name) return region.count > 0 ? '#FF4DBF' : '#D9C2FF'
  return region.count > 0 ? '#5C06B9' : '#EFE6FF'
}
</script>

<template>
  <div class="slash-card p-6 space-y-4">
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <MapPin class="w-5 h-5 text-brand-pink shrink-0" />
        <h2 class="text-lg font-extrabold text-brand-navy">Carte des régions</h2>
      </div>
      <button
        v-if="props.selectedRegion"
        type="button"
        class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-brand-soft text-brand-navy text-xs font-bold hover:bg-brand-lavender/50 transition-colors"
        @click="emit('select-region', null)"
      >
        <RotateCcw class="w-3.5 h-3.5" />
        Tout voir
      </button>
    </div>

    <div class="min-h-[44px] px-4 py-2.5 rounded-xl bg-brand-cream border border-brand-lavender/40 text-xs font-semibold text-brand-navy flex items-center justify-between">
      <span v-if="hovered">
        <template v-if="hovered.count > 0">
          {{ hovered.name }} — <strong class="text-brand-pink">{{ hovered.count }}</strong> manager(s)
        </template>
        <template v-else>
          {{ hovered.name }} — <strong class="text-brand-violet">Territoire disponible !</strong> Devenez le 1er Colibri
        </template>
      </span>
      <span v-else-if="props.selectedRegion">
        Région active : <strong class="text-brand-royal">{{ props.selectedRegion }}</strong>
      </span>
      <span v-else class="text-slate-600">
        Survolez ou cliquez sur une région pour filtrer les managers de carrières.
      </span>
    </div>

    <svg
      viewBox="0 0 600 580"
      class="w-full h-auto max-h-[420px] select-none drop-shadow-sm"
      role="img"
      aria-label="Carte interactive des régions de France Rézolibri"
    >
      <g v-for="reg in regionsWithCounts" :key="reg.code">
        <path
          :d="reg.d"
          :fill="regionFill(reg)"
          stroke="#FFFFFF"
          stroke-width="2"
          stroke-linejoin="round"
          class="cursor-pointer transition-colors duration-200"
          @mouseenter="hovered = reg"
          @mouseleave="hovered = null"
          @click="emit('select-region', reg)"
        />
        <g
          v-if="reg.count > 0"
          class="pointer-events-none"
        >
          <circle
            :cx="reg.cx"
            :cy="reg.cy"
            r="14"
            fill="#FFFFFF"
            stroke="#410483"
            stroke-width="2"
          />
          <text
            :x="reg.cx"
            :y="reg.cy + 4.5"
            text-anchor="middle"
            fill="#410483"
            font-size="12"
            font-weight="800"
          >
            {{ reg.count }}
          </text>
        </g>
      </g>
    </svg>

    <div class="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-600 pt-2 border-t border-brand-soft">
      <span class="inline-flex items-center gap-1.5">
        <span class="w-3.5 h-3.5 rounded-full bg-[#EFE6FF] border border-brand-lavender" />
        Territoire à pourvoir
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="w-3.5 h-3.5 rounded-full bg-[#5C06B9]" />
        Présence active
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="w-3.5 h-3.5 rounded-full bg-brand-lime border border-brand-navy/30" />
        Sélectionnée
      </span>
    </div>
  </div>
</template>
