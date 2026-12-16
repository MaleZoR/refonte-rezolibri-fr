<script setup>
import { reactive, ref } from 'vue'
import { UploadCloud, CheckCircle2 } from 'lucide-vue-next'

const form = reactive({
  prenom: '',
  nom: '',
  telephone: '',
  email: '',
  poste: '',
  cvName: '',
  rgpd: false,
  website: '',
})

const loading = ref(false)
const error = ref('')
const success = ref('')

function handleFile(e) {
  const file = e.target.files?.[0]
  if (!file) return
  if (file.size > 8 * 1024 * 1024) {
    error.value = 'Le fichier dépasse la limite de 8 Mo.'
    form.cvName = ''
    return
  }
  error.value = ''
  form.cvName = file.name
}

async function handleSubmit() {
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
        type: 'cv',
        nom: `${form.prenom} ${form.nom}`.trim(),
        email: form.email,
        telephone: form.telephone,
        message: `Dépôt CV — Poste recherché : ${form.poste || 'Non précisé'} | Fichier : ${form.cvName || 'Non joint'}`,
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
  <div>
    <section class="bg-gradient-to-r from-brand-navy via-brand-royal to-brand-violet text-white py-14">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 class="text-3xl sm:text-5xl font-extrabold">Déposer mon CV</h1>
        <p class="mt-3 text-slate-100/90">
          Mettez toutes les chances de votre côté pour votre recherche d'emploi avec Rézolibri !
        </p>
      </div>
    </section>

    <section class="py-14 bg-slate-50">
      <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="slash-card p-6 sm:p-10">
          <div v-if="success" class="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3">
            <CheckCircle2 class="w-6 h-6 text-emerald-600 shrink-0" />
            <p class="font-semibold">{{ success }}</p>
          </div>

          <form v-else class="space-y-4" @submit.prevent="handleSubmit">
            <input v-model="form.website" type="text" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true" />
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Prénom</label>
                <input v-model="form.prenom" type="text" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 outline-none focus:border-brand-electric" />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Nom *</label>
                <input v-model="form.nom" required type="text" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 outline-none focus:border-brand-electric" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Téléphone *</label>
                <input v-model="form.telephone" required type="tel" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 outline-none focus:border-brand-electric" />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">E-mail *</label>
                <input v-model="form.email" required type="email" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 outline-none focus:border-brand-electric" />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Poste recherché</label>
              <input v-model="form.poste" type="text" placeholder="Ex : Électricien, Conseiller-vendeur..." class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 outline-none focus:border-brand-electric" />
            </div>

            <div>
              <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Votre CV (pdf, jpg, png, doc, docx, odt — max 8 Mo)</label>
              <label class="flex items-center justify-center gap-3 p-5 rounded-xl border-2 border-dashed border-brand-electric/40 bg-brand-electric/5 cursor-pointer hover:bg-brand-electric/10 transition-colors">
                <UploadCloud class="w-6 h-6 text-brand-royal" />
                <span class="text-sm font-bold text-brand-navy">{{ form.cvName || 'Sélectionner votre CV' }}</span>
                <input type="file" accept=".pdf,.jpg,.jpeg,.png,.txt,.doc,.docx,.odt" class="hidden" @change="handleFile" />
              </label>
            </div>

            <label class="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer pt-2">
              <input v-model="form.rgpd" type="checkbox" class="mt-0.5 accent-brand-royal" />
              <span>J'accepte que mes données soient traitées par COLIBRI SOLUTION RH (RGPD). *</span>
            </label>

            <p v-if="error" class="text-sm font-semibold text-red-600">{{ error }}</p>
            <button type="submit" :disabled="loading" class="btn-primary w-full justify-center">
              {{ loading ? 'Envoi...' : 'Envoyer' }}
            </button>
          </form>
        </div>
      </div>
    </section>
  </div>
</template>
