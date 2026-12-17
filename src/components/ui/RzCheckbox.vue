<script setup>
import { Check } from 'lucide-vue-next'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  variant: { type: String, default: 'checkbox' },
  label: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue'])

function toggle() {
  emit('update:modelValue', !props.modelValue)
}
</script>

<template>
  <button
    type="button"
    role="checkbox"
    :aria-checked="props.modelValue"
    class="inline-flex items-start gap-3 min-h-[44px] py-1.5 text-left cursor-pointer group select-none"
    @click="toggle"
  >
    <span
      v-if="props.variant === 'switch'"
      class="relative inline-flex items-center w-12 h-7 rounded-full transition-colors duration-300 shrink-0"
      :class="props.modelValue ? 'bg-brand-pink' : 'bg-brand-lavender/50'"
    >
      <span
        class="inline-block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-300"
        :class="props.modelValue ? 'translate-x-6' : 'translate-x-1'"
      />
    </span>

    <span
      v-else
      class="w-5 h-5 mt-0.5 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all duration-200"
      :class="props.modelValue
        ? 'bg-brand-pink border-brand-pink text-white shadow-sm scale-105'
        : 'bg-white border-brand-lavender group-hover:border-brand-pink'"
    >
      <Check v-if="props.modelValue" class="w-3.5 h-3.5 stroke-[3]" />
    </span>

    <span class="text-sm font-medium text-slate-700 leading-snug">
      <slot>{{ props.label }}</slot>
    </span>
  </button>
</template>
