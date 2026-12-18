<script setup>
import { reactive, ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { CheckCircle2, MapPin } from 'lucide-vue-next'
import RzSelect from '../components/ui/RzSelect.vue'
import RzCheckbox from '../components/ui/RzCheckbox.vue'

const route = useRoute()
const selectedZone = ref('')

const expOptions = ['Aucune', '0-2 ans', '2-5 ans', '5 ans et +']
const yesNoOptions = ['Oui', 'Non']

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

onMounted(() => {
  if (typeof route.query.zone === 'string' && route.query.zone.trim()) {
    selectedZone.value = route.query.zone.trim()
    form.ville = selectedZone.value
  }
})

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
    <section class="bg-brand-navy text-white pt-32 pb-14">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 class="text-3xl sm:text-5xl font-extrabold leading-tight">
          Devenez un expert en intérim et recrutement en tant qu'indépendant !
        </h1>
        <p class="mt-4 text-slate-100/90">
          Offrez-vous l'opportunité d'apprendre un nouveau métier tout en accédant à une gestion autonome de votre carrière.
        </p>
      </div>
    </section>

    <section class="py-14 bg-brand-cream">
      <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="slash-card p-6 sm:p-10">
          <h2 class="text-2xl font-extrabold text-brand-navy mb-6">Être rappelé</h2>

          <div v-if="selectedZone" class="mb-6 p-4 rounded-2xl bg-brand-limeSoft border border-brand-lime text-brand-ink flex items-center gap-3 text-sm font-bold">
            <MapPin class="w-5 h-5 text-brand-navy shrink-0" />
            <span>Territoire sélectionné : <strong>{{ selectedZone }}</strong> — Discutons de votre lancement sur cette zone !</span>
          </div>

          <div v-if="success" class="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3">
            <CheckCircle2 class="w-6 h-6 text-emerald-600 shrink-0" />
            <p class="font-semibold">{{ success }}</p>
          </div>

          <form v-else class="space-y-4" @submit.prevent="handleSubmit">
            <input v-model="form.website" type="text" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true" />
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="join-nom" class="block text-xs font-bold uppercase text-slate-600 mb-1">Nom *</label>
                <input id="join-nom" v-model="form.nom" required type="text" autocomplete="family-name" enterkeyhint="next" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
              </div>
              <div>
                <label for="join-prenom" class="block text-xs font-bold uppercase text-slate-600 mb-1">Prénom *</label>
                <input id="join-prenom" v-model="form.prenom" required type="text" autocomplete="given-name" enterkeyhint="next" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="join-email" class="block text-xs font-bold uppercase text-slate-600 mb-1">E-mail *</label>
                <input id="join-email" v-model="form.email" required type="email" inputmode="email" autocomplete="email" enterkeyhint="next" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
              </div>
              <div>
                <label for="join-tel" class="block text-xs font-bold uppercase text-slate-600 mb-1">Téléphone *</label>
                <input id="join-tel" v-model="form.telephone" required type="tel" inputmode="tel" autocomplete="tel" enterkeyhint="next" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="join-cp" class="block text-xs font-bold uppercase text-slate-600 mb-1">Code postal *</label>
                <input id="join-cp" v-model="form.codePostal" required type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="postal-code" enterkeyhint="next" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
              </div>
              <div>
                <label for="join-ville" class="block text-xs font-bold uppercase text-slate-600 mb-1">Ville *</label>
                <input id="join-ville" v-model="form.ville" required type="text" autocomplete="address-level2" enterkeyhint="done" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Expérience Recrutement *</label>
                <RzSelect v-model="form.expRecrutement" :options="expOptions" placeholder="" aria-label="Expérience Recrutement" />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Expérience Développement commercial *</label>
                <RzSelect v-model="form.expCommercial" :options="expOptions" placeholder="" aria-label="Expérience Développement commercial" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Travail hybride (distance + site) ? *</label>
                <RzSelect v-model="form.hybride" :options="yesNoOptions" placeholder="" aria-label="Travail hybride" />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Envisagez-vous de devenir entrepreneur(e) ? *</label>
                <RzSelect v-model="form.entrepreneur" :options="yesNoOptions" placeholder="" aria-label="Entrepreneur" />
              </div>
            </div>

            <div class="pt-2">
              <RzCheckbox v-model="form.rgpd">
                J'accepte que mes données soient traitées par COLIBRI SOLUTION RH (RGPD). *
              </RzCheckbox>
            </div>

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
