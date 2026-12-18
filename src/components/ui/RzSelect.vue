<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ChevronDown, Check, Search } from 'lucide-vue-next'

const props = defineProps({
  modelValue: { type: String, default: '' },
  options: { type: Array, default: () => [] },
  placeholder: { type: String, default: 'Sélectionner...' },
  searchable: { type: Boolean, default: false },
  ariaLabel: { type: String, default: 'Liste déroulante' },
})

const emit = defineEmits(['update:modelValue'])

const open = ref(false)
const query = ref('')
const rootRef = ref(null)

const normalizedOptions = computed(() =>
  props.options.map((o) => (typeof o === 'string' ? { label: o, value: o } : o))
)

const filteredOptions = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return normalizedOptions.value
  return normalizedOptions.value.filter((o) => o.label.toLowerCase().includes(q))
})

const hasEmptyOption = computed(() => normalizedOptions.value.some((o) => o.value === ''))

const currentLabel = computed(() => {
  const found = normalizedOptions.value.find((o) => o.value === props.modelValue)
  return found ? found.label : props.placeholder
})

function selectOption(val) {
  emit('update:modelValue', val)
  open.value = false
  query.value = ''
}

function onClickOutside(e) {
  if (rootRef.value && !rootRef.value.contains(e.target)) {
    open.value = false
  }
}

function onKeyDown(e) {
  if (e.key === 'Escape') open.value = false
}

onMounted(() => {
  document.addEventListener('click', onClickOutside)
  document.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  document.removeEventListener('click', onClickOutside)
  document.removeEventListener('keydown', onKeyDown)
})
</script>

<template>
  <div ref="rootRef" class="relative w-full">
    <button
      type="button"
      :aria-label="props.ariaLabel ? `${props.ariaLabel} : ${currentLabel}` : undefined"
      :aria-expanded="open"
      class="w-full min-h-[48px] px-4 rounded-xl bg-white border-2 text-left text-base sm:text-sm font-semibold flex items-center justify-between gap-2 transition-all duration-200"
      :class="open
        ? 'border-brand-pink shadow-[0_0_0_4px_rgba(255,77,191,0.20)] text-brand-navy'
        : 'border-brand-lavender/50 text-brand-ink hover:border-brand-violet'"
      @click="open = !open"
    >
      <span class="truncate" :class="{ 'text-slate-500 font-medium': !props.modelValue && props.placeholder }">
        {{ currentLabel }}
      </span>
      <ChevronDown
        class="w-4 h-4 shrink-0 text-brand-pink transition-transform duration-300"
        :class="{ 'rotate-180': open }"
      />
    </button>

    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 scale-95 -translate-y-1"
      enter-to-class="opacity-100 scale-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div
        v-if="open"
        class="absolute left-0 right-0 mt-2 z-50 rounded-2xl bg-white border-2 border-brand-lavender/60 shadow-2xl overflow-hidden"
      >
        <div v-if="props.searchable" class="p-2 border-b border-brand-soft bg-brand-cream">
          <div class="relative">
            <Search class="w-4 h-4 text-brand-royal absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              v-model="query"
              type="search"
              inputmode="search"
              enterkeyhint="search"
              autocomplete="off"
              placeholder="Filtrer..."
              class="w-full min-h-[44px] sm:min-h-[40px] pl-9 pr-3 rounded-xl bg-white border border-brand-lavender/60 text-base sm:text-sm font-semibold text-brand-ink slash-input"
            />
          </div>
        </div>

        <ul class="max-h-[min(18rem,45dvh)] overflow-y-auto overscroll-contain p-2 space-y-1.5">
          <li v-if="props.placeholder && !hasEmptyOption">
            <button
              type="button"
              class="w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between transition-colors"
              :class="props.modelValue === '' ? 'bg-brand-navy text-white' : 'text-slate-600 hover:bg-brand-soft hover:text-brand-navy'"
              @click="selectOption('')"
            >
              <span>{{ props.placeholder }}</span>
              <Check v-if="props.modelValue === ''" class="w-4 h-4 text-brand-lime shrink-0" />
            </button>
          </li>
          <li v-for="opt in filteredOptions" :key="opt.value">
            <button
              type="button"
              class="w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between gap-2 transition-colors"
              :class="props.modelValue === opt.value ? 'bg-brand-navy text-white' : 'text-brand-ink hover:bg-brand-soft hover:text-brand-navy'"
              @click="selectOption(opt.value)"
            >
              <span class="leading-snug">{{ opt.label }}</span>
              <Check v-if="props.modelValue === opt.value" class="w-4 h-4 text-brand-lime shrink-0" />
            </button>
          </li>
          <li v-if="filteredOptions.length === 0" class="px-3.5 py-3 text-xs text-slate-400 text-center">
            Aucun résultat
          </li>
        </ul>
      </div>
    </Transition>
  </div>
</template>
