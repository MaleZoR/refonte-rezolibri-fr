<script setup>
import { reactive, ref } from 'vue'
import { CheckCircle2 } from 'lucide-vue-next'

const form = reactive({
  nom: '',
  prenom: '',
  email: '',
  telephone: '',
  codePostal: '',
  ville: '',
  expRecrutement: '0-2 ans',
  expCommercial: '0-2 ans',
  hybride: 'Oui',
  entrepreneur: 'Oui',
  rgpd: false,
  website: '',
})

const loading = ref(false)
const error = ref('')
const success = ref('')

async function handleSubmit() {
  error.value = ''
  if (!form.rgpd) {
    error.value = 'Veuillez accepter la politique de confidentialité.'
    return
  }
  loading.value = true
  try {
    const details = `CP: ${form.codePostal} ${form.ville} | Exp recrutement: ${form.expRecrutement} | Exp commerciale: ${form.expCommercial} | Hybride: ${form.hybride} | Entrepreneur: ${form.entrepreneur}`
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'recruteur',
        nom: `${form.prenom} ${form.nom}`,
        email: form.email,
        telephone: form.telephone,
        message: details,
        website: form.website,
      }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Erreur lors de l\'envoi.')
    success.value = form.entrepreneur === 'Oui'
      ? 'Nous reviendrons vers vous rapidement pour discuter de votre projet professionnel au sein des "Colibris".'
      : 'Nous vous souhaitons une belle réussite professionnelle pour la suite et serions ravis de vous proposer des opportunités d\'emploi salarié dans le domaine de l\'intérim et du recrutement !'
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
        <h1 class="text-3xl sm:text-5xl font-extrabold leading-tight">
          Devenez un expert en intérim et recrutement en tant qu'indépendant !
        </h1>
        <p class="mt-4 text-slate-100/90">
          Offrez-vous l'opportunité d'apprendre un nouveau métier tout en accédant à une gestion autonome de votre carrière.
        </p>
      </div>
    </section>

    <section class="py-14 bg-slate-50">
      <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="slash-card p-6 sm:p-10">
          <h2 class="text-2xl font-extrabold text-brand-navy mb-6">Être rappelé</h2>

          <div v-if="success" class="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3">
            <CheckCircle2 class="w-6 h-6 text-emerald-600 shrink-0" />
            <p class="font-semibold">{{ success }}</p>
          </div>

          <form v-else class="space-y-4" @submit.prevent="handleSubmit">
            <input v-model="form.website" type="text" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true" />
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Nom *</label>
                <input v-model="form.nom" required type="text" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 outline-none focus:border-brand-electric" />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Prénom *</label>
                <input v-model="form.prenom" required type="text" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 outline-none focus:border-brand-electric" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">E-mail *</label>
                <input v-model="form.email" required type="email" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 outline-none focus:border-brand-electric" />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Téléphone *</label>
                <input v-model="form.telephone" required type="tel" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 outline-none focus:border-brand-electric" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Code postal *</label>
                <input v-model="form.codePostal" required type="text" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 outline-none focus:border-brand-electric" />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Ville *</label>
                <input v-model="form.ville" required type="text" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 outline-none focus:border-brand-electric" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Expérience Recrutement *</label>
                <select v-model="form.expRecrutement" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-white">
                  <option>Aucune</option>
                  <option>0-2 ans</option>
                  <option>2-5 ans</option>
                  <option>5 ans et +</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Expérience Développement commercial *</label>
                <select v-model="form.expCommercial" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-white">
                  <option>Aucune</option>
                  <option>0-2 ans</option>
                  <option>2-5 ans</option>
                  <option>5 ans et +</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Travail hybride (distance + site) ? *</label>
                <select v-model="form.hybride" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-white">
                  <option>Oui</option>
                  <option>Non</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Envisagez-vous de devenir entrepreneur(e) ? *</label>
                <select v-model="form.entrepreneur" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-white">
                  <option>Oui</option>
                  <option>Non</option>
                </select>
              </div>
            </div>

            <label class="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer pt-2">
              <input v-model="form.rgpd" type="checkbox" class="mt-0.5 accent-brand-royal" />
              <span>J'accepte que mes données soient traitées par COLIBRI SOLUTION RH (RGPD). *</span>
            </label>

            <p v-if="error" class="text-sm font-semibold text-red-600">{{ error }}</p>
            <button type="submit" :disabled="loading" class="btn-primary w-full justify-center">
              {{ loading ? 'Envoi...' : 'Envoyer ma demande' }}
            </button>
          </form>
        </div>
      </div>
    </section>
  </div>
</template>
