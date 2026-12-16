<script setup>
import { AlertTriangle } from 'lucide-vue-next'

const props = defineProps({
  open: Boolean,
  title: { type: String, default: 'Confirmation' },
  message: { type: String, default: '' },
  confirmLabel: { type: String, default: 'Confirmer' },
})

const emit = defineEmits(['confirm', 'cancel'])
</script>

<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="props.open"
      class="fixed inset-0 z-50 bg-brand-navy/60 backdrop-blur-sm flex items-center justify-center p-4"
      @click.self="emit('cancel')"
    >
      <div class="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 border-2 border-brand-lavender/50 shadow-2xl space-y-5">
        <div class="flex items-start gap-4">
          <div class="w-12 h-12 rounded-2xl bg-brand-pinkSoft text-brand-pinkHover flex items-center justify-center shrink-0">
            <AlertTriangle class="w-6 h-6" />
          </div>
          <div>
            <h3 class="text-xl font-extrabold text-brand-navy">{{ props.title }}</h3>
            <p class="mt-1.5 text-sm text-slate-600 leading-relaxed">{{ props.message }}</p>
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button type="button" class="btn-secondary" @click="emit('cancel')">Annuler</button>
          <button type="button" class="btn-primary" @click="emit('confirm')">{{ props.confirmLabel }}</button>
        </div>
      </div>
    </div>
  </Transition>
</template>
