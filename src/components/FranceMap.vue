<script setup>
import { ref, computed } from 'vue'
import { MapPin, RotateCcw } from 'lucide-vue-next'
import { franceDepartmentsSvg } from '../data/franceDepartmentsSvg'

const props = defineProps({
  recruiters: { type: Array, default: () => [] },
  selectedDeptCode: { type: String, default: '' },
})
const emit = defineEmits(['select-department'])

const hovered = ref(null)

const departmentsWithCounts = computed(() => {
  return franceDepartmentsSvg.map((dep) => {
    const count = props.recruiters.filter((rec) => {
      const codes = rec.departments || []
      if (dep.code === '2A' || dep.code === '2B') {
        return codes.includes(dep.code) || codes.includes('20')
      }
      return codes.includes(dep.code)
    }).length
    return { ...dep, count }
  })
})

const coveredCount = computed(() => departmentsWithCounts.value.filter((d) => d.count > 0).length)

const selectedItem = computed(() =>
  departmentsWithCounts.value.find((d) => d.code === props.selectedDeptCode) || null
)

function deptFill(dep) {
  if (props.selectedDeptCode === dep.code) return '#A9FE00'
  if (hovered.value?.code === dep.code) return dep.count > 0 ? '#FF4DBF' : '#D9C2FF'
  return dep.count > 0 ? '#5C06B9' : '#EFE6FF'
}
</script>

<template>
  <div class="slash-card p-6 space-y-4">
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <MapPin class="w-5 h-5 text-brand-pink shrink-0" />
        <div>
          <h2 class="text-lg font-extrabold text-brand-navy leading-tight">Carte des départements</h2>
          <p class="text-[11px] font-bold text-brand-royal">{{ coveredCount }} / 96 départements couverts</p>
        </div>
      </div>
      <button
        v-if="props.selectedDeptCode"
        type="button"
        class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-brand-soft text-brand-navy text-xs font-bold hover:bg-brand-lavender/50 transition-colors"
        @click="emit('select-department', null)"
      >
        <RotateCcw class="w-3.5 h-3.5" />
        Tout voir
      </button>
    </div>

    <div class="h-[60px] px-4 overflow-hidden rounded-xl bg-brand-cream border border-brand-lavender/40 text-xs font-semibold text-brand-navy flex items-center">
      <span v-if="hovered" class="line-clamp-2 leading-snug">
        {{ hovered.code }} – {{ hovered.name }} —
        <template v-if="hovered.count > 0">
          <strong class="text-brand-pink">{{ hovered.count }}</strong> manager(s)
        </template>
        <template v-else>
          <strong class="text-brand-violet">Territoire disponible !</strong> Devenez le 1er Colibri
        </template>
      </span>
      <span v-else-if="selectedItem" class="line-clamp-2 leading-snug">
        Département sélectionné : <strong class="text-brand-royal">{{ selectedItem.code }} – {{ selectedItem.name }}</strong>
      </span>
      <span v-else class="text-slate-600 line-clamp-2 leading-snug">
        Survolez ou cliquez sur un département pour filtrer ou revendiquer une zone.
      </span>
    </div>

    <svg
      viewBox="0 0 600 580"
      class="w-full h-auto max-h-[430px] select-none drop-shadow-sm"
      role="img"
      aria-label="Carte interactive des 96 départements de France Rézolibri"
    >
      <path
        v-for="dep in departmentsWithCounts"
        :key="dep.code"
        :d="dep.d"
        :fill="deptFill(dep)"
        stroke="#FFFFFF"
        stroke-width="1.1"
        stroke-linejoin="round"
        class="cursor-pointer transition-colors duration-150"
        @mouseenter="hovered = dep"
        @mouseleave="hovered = null"
        @click="emit('select-department', dep)"
      />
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
        Sélectionné
      </span>
    </div>
  </div>
</template>
