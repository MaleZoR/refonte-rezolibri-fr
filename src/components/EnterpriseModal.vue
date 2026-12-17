<script setup>
import { reactive, ref } from 'vue'
import { X, CheckCircle2 } from 'lucide-vue-next'
import RzCheckbox from './ui/RzCheckbox.vue'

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
        newsletter: Boolean(form.newsletter),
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
  <div
    v-if="props.open"
    class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain"
    @click.self="emit('close')"
  >
    <div class="bg-white rounded-t-3xl rounded-b-none sm:rounded-3xl max-w-lg w-full p-6 sm:p-8 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] sm:pb-8 shadow-2xl relative max-h-[92dvh] overflow-y-auto overscroll-contain">
      <div class="w-12 h-1.5 rounded-full bg-slate-300 mx-auto mb-4 sm:hidden" aria-hidden="true" />
      <button
        type="button"
        aria-label="Fermer"
        class="btn-close-modal absolute top-4 right-4"
        @click="emit('close')"
      >
        <X class="w-5 h-5" />
      </button>

      <h3 class="text-2xl font-extrabold text-brand-navy mb-1">
        Comptez sur Rézolibri pour optimiser vos recrutements
      </h3>
      <p class="text-sm font-semibold text-brand-royal mb-2">
        Libérez-vous des contraintes du recrutement avec Rézolibri.
      </p>
      <p class="text-xs text-slate-500 mb-5">Tous les champs marqués * sont obligatoires.</p>

      <div v-if="success" class="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3">
        <CheckCircle2 class="w-6 h-6 text-emerald-600 shrink-0" />
        <p class="text-sm font-semibold">{{ success }}</p>
      </div>

      <form v-else class="space-y-4" @submit.prevent="submitForm">
        <input v-model="form.website" type="text" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true" />
        <div>
          <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Société *</label>
          <input v-model="form.societe" required type="text" autocomplete="organization" enterkeyhint="next" placeholder="Nom de mon entreprise" class="w-full min-h-[48px] px-3.5 text-base sm:text-sm rounded-xl border border-slate-300 slash-input" />
        </div>
        <div>
          <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Nom / Prénom *</label>
          <input v-model="form.nom" required type="text" autocomplete="name" enterkeyhint="next" placeholder="Dupont" class="w-full min-h-[48px] px-3.5 text-base sm:text-sm rounded-xl border border-slate-300 slash-input" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Email *</label>
            <input v-model="form.email" required type="email" inputmode="email" autocomplete="email" enterkeyhint="next" placeholder="dupont@monadressemail.com" class="w-full min-h-[48px] px-3.5 text-base sm:text-sm rounded-xl border border-slate-300 slash-input" />
          </div>
          <div>
            <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Téléphone *</label>
            <input v-model="form.telephone" required type="tel" inputmode="tel" autocomplete="tel" enterkeyhint="next" placeholder="06 06 06 06 06" class="w-full min-h-[48px] px-3.5 text-base sm:text-sm rounded-xl border border-slate-300 slash-input" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Votre demande *</label>
          <textarea v-model="form.message" required rows="3" enterkeyhint="send" class="w-full min-h-[48px] p-3.5 text-base sm:text-sm rounded-xl border border-slate-300 slash-input" />
        </div>
        <div class="flex items-start gap-2">
          <RzCheckbox v-model="form.rgpd">
            En envoyant ce formulaire, j'accepte que mes données personnelles soient utilisées pour mener à bien ma demande. *
          </RzCheckbox>
          <RouterLink to="/mentions-legales" class="shrink-0 py-1.5 text-xs sm:text-sm underline font-bold text-brand-royal hover:text-brand-pink" @click="emit('close')">
            En savoir plus
          </RouterLink>
        </div>
        <div class="p-3.5 rounded-xl bg-brand-soft/50 border border-brand-lavender/40 space-y-2">
          <p class="text-xs font-extrabold text-brand-navy">Ne manquez aucune actualité !</p>
          <RzCheckbox v-model="form.newsletter">
            J’accepte de recevoir les newsletters et communications commerciales de Rézolibri
          </RzCheckbox>
        </div>
        <p v-if="error" class="text-sm font-semibold text-red-600">{{ error }}</p>
        <button type="submit" :disabled="loading" class="btn-primary w-full justify-center">
          {{ loading ? 'Envoi en cours...' : 'Envoyer ma demande' }}
        </button>
      </form>
    </div>
  </div>
</template>
