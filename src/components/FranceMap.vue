<script setup>
import { ref, computed } from 'vue'
import { MapPin, RotateCcw } from 'lucide-vue-next'

const props = defineProps({
  recruiters: {
    type: Array,
    default: () => [],
  },
  selectedRegion: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['select-region'])

const hoveredRegion = ref('')

const REGIONS = [
  {
    id: 'hdf',
    name: 'Hauts-de-France',
    departments: ['02', '59', '60', '62', '80'],
    path: 'M 295 30 L 348 26 L 382 60 L 372 104 L 346 118 L 320 112 L 296 105 L 284 78 L 282 48 Z',
    labelX: 332,
    labelY: 72,
  },
  {
    id: 'normandie',
    name: 'Normandie',
    departments: ['14', '27', '50', '61', '76'],
    path: 'M 155 112 L 195 108 L 238 92 L 284 78 L 296 105 L 278 134 L 245 148 L 204 150 L 165 144 L 154 128 Z',
    labelX: 228,
    labelY: 122,
  },
  {
    id: 'idf',
    name: 'Île-de-France',
    departments: ['75', '77', '78', '91', '92', '93', '94', '95'],
    path: 'M 296 105 L 320 112 L 346 118 L 348 148 L 318 158 L 284 152 L 278 134 Z',
    labelX: 314,
    labelY: 134,
  },
  {
    id: 'grand-est',
    name: 'Grand Est',
    departments: ['08', '10', '51', '52', '54', '55', '57', '67', '68', '88'],
    path: 'M 382 60 L 448 80 L 502 106 L 494 168 L 478 212 L 424 206 L 384 186 L 348 148 L 346 118 L 372 104 Z',
    labelX: 426,
    labelY: 142,
  },
  {
    id: 'bretagne',
    name: 'Bretagne',
    departments: ['22', '29', '35', '56'],
    path: 'M 44 152 L 98 136 L 155 144 L 162 184 L 122 198 L 66 186 L 42 170 Z',
    labelX: 108,
    labelY: 168,
  },
  {
    id: 'pdl',
    name: 'Pays de la Loire',
    departments: ['44', '49', '53', '72', '85'],
    path: 'M 155 144 L 204 150 L 236 178 L 222 228 L 178 248 L 138 232 L 122 198 L 162 184 Z',
    labelX: 178,
    labelY: 196,
  },
  {
    id: 'cvl',
    name: 'Centre-Val de Loire',
    departments: ['18', '28', '36', '37', '41', '45'],
    path: 'M 204 150 L 245 148 L 278 134 L 284 152 L 318 158 L 326 208 L 304 252 L 244 252 L 222 228 L 236 178 Z',
    labelX: 274,
    labelY: 198,
  },
  {
    id: 'bfc',
    name: 'Bourgogne-Franche-Comté',
    departments: ['21', '25', '39', '58', '70', '71', '89', '90'],
    path: 'M 318 158 L 348 148 L 384 186 L 424 206 L 478 212 L 456 266 L 418 286 L 352 280 L 304 252 L 326 208 Z',
    labelX: 392,
    labelY: 228,
  },
  {
    id: 'naq',
    name: 'Nouvelle-Aquitaine',
    departments: ['16', '17', '19', '23', '24', '33', '40', '47', '64', '79', '86', '87'],
    path: 'M 138 232 L 178 248 L 222 228 L 244 252 L 290 278 L 286 338 L 256 380 L 210 416 L 146 446 L 116 420 L 144 352 L 132 284 Z',
    labelX: 204,
    labelY: 326,
  },
  {
    id: 'ara',
    name: 'Auvergne-Rhône-Alpes',
    departments: ['01', '03', '07', '15', '26', '38', '42', '43', '63', '69', '73', '74'],
    path: 'M 304 252 L 352 280 L 418 286 L 456 266 L 478 308 L 466 364 L 416 382 L 366 378 L 320 364 L 286 338 L 290 278 Z',
    labelX: 382,
    labelY: 326,
  },
  {
    id: 'occitanie',
    name: 'Occitanie',
    departments: ['09', '11', '12', '30', '31', '32', '34', '46', '48', '65', '66', '81', '82'],
    path: 'M 256 380 L 286 338 L 320 364 L 366 378 L 378 424 L 342 448 L 298 486 L 236 482 L 182 464 L 146 446 L 210 416 Z',
    labelX: 280,
    labelY: 422,
  },
  {
    id: 'paca',
    name: "Provence-Alpes-Côte d'Azur",
    departments: ['04', '05', '06', '13', '83', '84'],
    path: 'M 366 378 L 416 382 L 466 364 L 496 402 L 478 446 L 424 460 L 378 424 Z',
    labelX: 432,
    labelY: 416,
  },
  {
    id: 'corse',
    name: 'Corse',
    departments: ['2A', '2B', '20'],
    path: 'M 538 432 L 558 444 L 560 486 L 542 522 L 522 504 L 520 460 Z',
    labelX: 540,
    labelY: 478,
  },
]

function extractDeptCodes(recruiter) {
  const codes = new Set()
  const addCode = (raw) => {
    if (!raw) return
    const str = String(raw).trim().toUpperCase()
    if (!str) return
    if (str === '2A' || str === '2B') {
      codes.add(str)
      return
    }
    const digits = str.replace(/\D/g, '')
    if (digits.length >= 2) {
      codes.add(digits.slice(0, 2))
    } else if (digits.length === 1) {
      codes.add(`0${digits}`)
    }
  }

  if (Array.isArray(recruiter.departments)) {
    recruiter.departments.forEach(addCode)
  }
  addCode(recruiter.department)
  addCode(recruiter.dept)
  addCode(recruiter.dpt)
  addCode(recruiter.postalCode || recruiter.postal_code || recruiter.zip)
  return codes
}

const regionStats = computed(() => {
  const counts = {}
  REGIONS.forEach((r) => {
    counts[r.name] = 0
  })

  for (const rec of props.recruiters) {
    if (rec.active === false || rec.status === 'inactive') continue
    const recDepts = extractDeptCodes(rec)
    if (!recDepts.size) continue

    for (const region of REGIONS) {
      const hasMatch = region.departments.some((d) => recDepts.has(d))
      if (hasMatch) counts[region.name] += 1
    }
  }
  return counts
})

const activeRegionInfo = computed(() => {
  const targetName = hoveredRegion.value || props.selectedRegion
  if (!targetName) return null
  const region = REGIONS.find((r) => r.name === targetName)
  if (!region) return null
  return {
    name: region.name,
    count: regionStats.value[region.name] || 0,
    departments: region.departments,
  }
})

function regionFill(region) {
  if (props.selectedRegion === region.name) return '#A9FE00'
  const count = regionStats.value[region.name] || 0
  if (count === 0) return '#F0E5FF'
  if (hoveredRegion.value === region.name) return '#FF4DBF'
  return '#7607ED'
}

function handleRegionClick(region) {
  if (props.selectedRegion === region.name) {
    emit('select-region', { name: '', departments: [] })
    return
  }
  emit('select-region', {
    name: region.name,
    departments: region.departments,
  })
}

function resetSelection() {
  emit('select-region', { name: '', departments: [] })
}
</script>

<template>
  <div class="relative rounded-3xl bg-white border-2 border-brand-soft p-5 sm:p-7 shadow-card">
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div class="flex items-center gap-2">
        <MapPin class="w-5 h-5 text-brand-pink" />
        <h3 class="text-base sm:text-lg font-extrabold text-brand-navy">
          Carte des régions
        </h3>
      </div>

      <button
        v-if="props.selectedRegion"
        type="button"
        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-brand-navy text-white text-xs font-extrabold hover:bg-brand-violet transition-colors"
        @click="resetSelection"
      >
        <RotateCcw class="w-3.5 h-3.5 text-brand-lime" />
        Tout voir
      </button>
    </div>

    <div
      class="mb-4 min-h-[46px] px-4 py-2.5 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-3"
      :class="activeRegionInfo
        ? 'bg-brand-soft/70 border-brand-lavender/60 text-brand-navy'
        : 'bg-brand-cream border-brand-soft text-slate-500'"
    >
      <template v-if="activeRegionInfo">
        <span class="text-sm font-extrabold truncate">{{ activeRegionInfo.name }}</span>
        <span
          class="px-3 py-0.5 rounded-full text-xs font-extrabold shrink-0"
          :class="activeRegionInfo.count > 0 ? 'bg-brand-navy text-brand-lime' : 'bg-white text-slate-500'"
        >
          {{ activeRegionInfo.count }} {{ activeRegionInfo.count > 1 ? 'managers' : 'manager' }}
        </span>
      </template>
      <span v-else class="text-xs sm:text-sm font-semibold">
        Survolez ou cliquez sur une région pour filtrer les managers de carrières.
      </span>
    </div>

    <div class="w-full max-w-[520px] mx-auto">
      <svg
        viewBox="0 0 600 545"
        role="img"
        aria-label="Carte des 13 régions de France métropolitaine"
        class="w-full h-auto select-none"
      >
        <g v-for="region in REGIONS" :key="region.id">
          <path
            :d="region.path"
            :fill="regionFill(region)"
            stroke="#FFFFFF"
            stroke-width="2.5"
            stroke-linejoin="round"
            tabindex="0"
            role="button"
            :aria-label="`${region.name} : ${regionStats[region.name] || 0} manager(s)`"
            class="cursor-pointer transition-colors duration-200 outline-none focus:stroke-brand-navy"
            @mouseenter="hoveredRegion = region.name"
            @mouseleave="hoveredRegion = ''"
            @focus="hoveredRegion = region.name"
            @blur="hoveredRegion = ''"
            @click="handleRegionClick(region)"
            @keydown.enter.prevent="handleRegionClick(region)"
            @keydown.space.prevent="handleRegionClick(region)"
          />

          <g class="pointer-events-none">
            <circle
              :cx="region.labelX"
              :cy="region.labelY"
              r="14"
              :fill="props.selectedRegion === region.name ? '#410483' : (regionStats[region.name] > 0 ? '#FFFFFF' : '#C49FFF')"
              fill-opacity="0.92"
            />
            <text
              :x="region.labelX"
              :y="region.labelY + 4.5"
              text-anchor="middle"
              font-size="12"
              font-weight="800"
              :fill="props.selectedRegion === region.name ? '#A9FE00' : (regionStats[region.name] > 0 ? '#410483' : '#FFFFFF')"
            >
              {{ regionStats[region.name] || 0 }}
            </text>
          </g>
        </g>
      </svg>
    </div>

    <div class="mt-4 pt-3 border-t border-brand-soft flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-600">
      <span class="inline-flex items-center gap-1.5">
        <span class="w-3.5 h-3.5 rounded-full bg-brand-soft border border-brand-lavender inline-block" />
        0 manager
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="w-3.5 h-3.5 rounded-full bg-brand-violet inline-block" />
        Présence active
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="w-3.5 h-3.5 rounded-full bg-brand-lime border border-brand-navy/20 inline-block" />
        Région sélectionnée
      </span>
    </div>
  </div>
</template>
