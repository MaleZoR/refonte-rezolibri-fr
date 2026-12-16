<script setup>
import { reactive, ref } from 'vue'
import { X, CheckCircle2 } from 'lucide-vue-next'

const props = defineProps({
  open: Boolean,
})
const emit = defineEmits(['close'])

const form = reactive({
  societe: '',
  nom: '',
  email: '',
  telephone: '',
  message: '',
  rgpd: false,
  newsletter: false,
  website: '',
})

const loading = ref(false)
const error = ref('')
const success = ref('')

async function submitForm() {
  error.value = ''
  if (!form.rgpd) {
    error.value = 'Veuillez accepter la politique de confidentialité.'
    return
  }
  loading.value = true
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'entreprise',
        nom: `${form.societe} - ${form.nom}`,
        email: form.email,
        telephone: form.telephone,
        message: form.message,
        website: form.website,
      }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Erreur lors de l\'envoi.')
    success.value = data.message
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div v-if="props.open" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
      <button
        type="button"
        aria-label="Fermer"
        class="absolute top-4 right-4 w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
        @click="emit('close')"
      >
        <X class="w-5 h-5" />
      </button>

      <h3 class="text-2xl font-extrabold text-brand-navy mb-2">Contact entreprises</h3>
      <p class="text-sm text-slate-600 mb-6">Prenez contact avec votre manager de carrière Rézolibri.</p>

      <div v-if="success" class="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3">
        <CheckCircle2 class="w-6 h-6 text-emerald-600 shrink-0" />
        <p class="text-sm font-semibold">{{ success }}</p>
      </div>

      <form v-else class="space-y-4" @submit.prevent="submitForm">
        <input v-model="form.website" type="text" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true" />
        <div>
          <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Société *</label>
          <input v-model="form.societe" required type="text" class="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 focus:border-brand-electric outline-none" />
        </div>
        <div>
          <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Nom / Prénom *</label>
          <input v-model="form.nom" required type="text" class="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 focus:border-brand-electric outline-none" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Email *</label>
            <input v-model="form.email" required type="email" class="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 focus:border-brand-electric outline-none" />
          </div>
          <div>
            <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Téléphone *</label>
            <input v-model="form.telephone" required type="tel" class="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 focus:border-brand-electric outline-none" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Votre demande *</label>
          <textarea v-model="form.message" required rows="3" class="w-full p-3.5 rounded-xl border border-slate-300 focus:border-brand-electric outline-none" />
        </div>
        <label class="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
          <input v-model="form.rgpd" type="checkbox" class="mt-0.5 accent-brand-royal" />
          <span>J'accepte que mes données soient traitées par COLIBRI SOLUTION RH dans le cadre de ma demande (RGPD). *</span>
        </label>
        <p v-if="error" class="text-sm font-semibold text-red-600">{{ error }}</p>
        <button type="submit" :disabled="loading" class="btn-primary w-full justify-center">
          {{ loading ? 'Envoi en cours...' : 'Envoyer ma demande' }}
        </button>
      </form>
    </div>
  </div>
</template>
