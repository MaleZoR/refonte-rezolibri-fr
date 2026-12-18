<script setup>
import { reactive, ref } from 'vue'
import { Phone, Mail, MapPin, CheckCircle2 } from 'lucide-vue-next'
import RzSelect from '../components/ui/RzSelect.vue'
import RzCheckbox from '../components/ui/RzCheckbox.vue'
import { siteConfig } from '../data/siteConfig'

const subjectOptions = [
  'Je suis un candidat',
  'Je suis une entreprise',
  'Je veux devenir manager de carrières',
  'Autre demande',
]

const form = reactive({
  prenom: '',
  nom: '',
  email: '',
  telephone: '',
  sujet: 'Je suis un candidat',
  localisation: '',
  message: '',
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
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'contact',
        nom: `${form.prenom} ${form.nom}`.trim(),
        email: form.email,
        telephone: form.telephone,
        message: `[${form.sujet}] (${form.localisation}) ${form.message}`,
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
    <section class="bg-brand-navy text-white pt-32 pb-14">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 class="text-3xl sm:text-5xl font-extrabold">Nous contacter</h1>
        <p class="mt-3 text-slate-100/90">« * » indique les champs nécessaires.</p>
      </div>
    </section>

    <section class="py-14 bg-brand-cream">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div class="lg:col-span-4 space-y-4">
          <div class="slash-card p-6 space-y-4">
            <h2 class="text-xl font-extrabold text-brand-navy">Coordonnées directes</h2>
            <div class="space-y-3 text-sm text-slate-700">
              <p class="flex items-start gap-2.5">
                <Phone class="w-4 h-4 text-brand-royal shrink-0 mt-0.5" />
                <a :href="siteConfig.phoneHref" class="inline-flex items-center min-h-[44px] py-1 font-bold hover:text-brand-violet">{{ siteConfig.phoneDisplay }}</a>
              </p>
              <p class="flex items-start gap-2.5">
                <Mail class="w-4 h-4 text-brand-royal shrink-0 mt-0.5" />
                <a :href="`mailto:${siteConfig.email}`" class="inline-flex items-center min-h-[44px] py-1 min-w-0 break-all font-semibold hover:text-brand-violet">{{ siteConfig.email }}</a>
              </p>
              <p class="flex items-start gap-2.5">
                <MapPin class="w-4 h-4 text-brand-royal shrink-0 mt-0.5" />
                <span>{{ siteConfig.addressMain }}</span>
              </p>
            </div>
          </div>
        </div>

        <div class="lg:col-span-8 slash-card p-6 sm:p-8">
          <div v-if="success" class="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3">
            <CheckCircle2 class="w-6 h-6 text-emerald-600 shrink-0" />
            <p class="font-semibold">{{ success }}</p>
          </div>

          <form v-else class="space-y-4" @submit.prevent="handleSubmit">
            <input v-model="form.website" type="text" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true" />
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="contact-prenom" class="block text-xs font-bold uppercase text-slate-600 mb-1">Prénom *</label>
                <input id="contact-prenom" v-model="form.prenom" required type="text" autocomplete="given-name" enterkeyhint="next" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
              </div>
              <div>
                <label for="contact-nom" class="block text-xs font-bold uppercase text-slate-600 mb-1">Nom *</label>
                <input id="contact-nom" v-model="form.nom" required type="text" autocomplete="family-name" enterkeyhint="next" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="contact-email" class="block text-xs font-bold uppercase text-slate-600 mb-1">E-mail *</label>
                <input id="contact-email" v-model="form.email" required type="email" inputmode="email" autocomplete="email" enterkeyhint="next" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
              </div>
              <div>
                <label for="contact-tel" class="block text-xs font-bold uppercase text-slate-600 mb-1">Téléphone *</label>
                <input id="contact-tel" v-model="form.telephone" required type="tel" inputmode="tel" autocomplete="tel" enterkeyhint="next" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Sujet *</label>
                <RzSelect v-model="form.sujet" :options="subjectOptions" placeholder="" aria-label="Sujet" />
              </div>
              <div>
                <label for="contact-loc" class="block text-xs font-bold uppercase text-slate-600 mb-1">Localisation *</label>
                <input id="contact-loc" v-model="form.localisation" required type="text" inputmode="text" autocomplete="address-level2" enterkeyhint="next" placeholder="Ville ou département" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
              </div>
            </div>

            <div>
              <label for="contact-msg" class="block text-xs font-bold uppercase text-slate-600 mb-1">Message *</label>
              <textarea id="contact-msg" v-model="form.message" required rows="4" enterkeyhint="send" class="w-full p-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
            </div>

            <RzCheckbox v-model="form.rgpd">
              J'accepte que mes données soient traitées par COLIBRI SOLUTION RH (RGPD). *
            </RzCheckbox>

            <p v-if="error" class="text-sm font-semibold text-red-600">{{ error }}</p>
            <button type="submit" :disabled="loading" class="btn-primary w-full justify-center">
              {{ loading ? 'Envoi en cours...' : 'Envoyer' }}
            </button>
          </form>
        </div>
      </div>
    </section>
  </div>
</template>
