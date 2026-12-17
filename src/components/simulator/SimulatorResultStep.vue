<script setup>
import { reactive, ref } from 'vue'
import confetti from 'canvas-confetti'
import { Lock, Unlock, Download, Calendar, ArrowLeft, CheckCircle2, Sparkles } from 'lucide-vue-next'
import RzCheckbox from '../ui/RzCheckbox.vue'
import { generateSimulatorPdf } from '../../utils/simulatorPdf'
import { getSessionId } from '../../utils/simulatorEngine'

const props = defineProps({
  mode: { type: String, required: true },
  etp: { type: Number, required: true },
  targetIncome: { type: Number, required: true },
  summary: { type: Object, required: true },
  chargesFixes: { type: Array, required: true },
  chargesVariables: { type: Array, required: true },
  config: { type: Object, required: true },
  source: { type: String, default: 'direct' },
})

const emit = defineEmits(['prev'])

const unlocked = ref(false)
const submitting = ref(false)
const submitError = ref('')
const emailSentInfo = ref(false)

const lead = reactive({
  nom: '',
  prenom: '',
  email: '',
  telephone: '',
  codePostal: '',
  ville: '',
  experienceSecteur: '',
  experienceDevComm: '',
  travailHybride: 'Oui',
  envisageEntrepreneur: 'Oui',
  rgpdConsent: false,
  website: '', // honeypot anti-bot
})

function triggerConfetti() {
  confetti({
    particleCount: 90,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#410483', '#FF4DBF', '#A9FE00'],
  })
}

function downloadPdfOnly() {
  return generateSimulatorPdf({
    lead,
    mode: props.mode,
    etp: props.etp,
    summary: props.summary,
    chargesFixes: props.chargesFixes,
    chargesVariables: props.chargesVariables,
    calendlyUrl: props.config.calendlyUrl,
  })
}

async function handleUnlock() {
  submitError.value = ''
  if (!lead.rgpdConsent) {
    submitError.value = 'Merci d’accepter la politique de confidentialité pour recevoir votre synthèse.'
    return
  }
  submitting.value = true
  try {
    const { base64 } = downloadPdfOnly()
    const res = await fetch('/api/simulator/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: getSessionId(),
        source: props.source,
        mode: props.mode,
        etp: props.etp,
        targetIncome: props.targetIncome,
        caMensuel: props.summary.caMensuel,
        caAnnuel: props.summary.caAnnuel,
        chargesMensuelles: props.summary.chargesMensuelles,
        revenuNet: props.summary.revenuNet,
        charges: [...props.chargesFixes, ...props.chargesVariables],
        pdfBase64: base64,
        rgpdConsent: lead.rgpdConsent === true,
        lead: { ...lead },
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data.ok) throw new Error(data.error || 'Enregistrement impossible.')

    unlocked.value = true
    emailSentInfo.value = Boolean(data.emailSent)
    triggerConfetti()
  } catch (err) {
    submitError.value = err.message || 'Une erreur est survenue.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="space-y-8">
    <div class="rounded-3xl bg-brand-navy text-white p-5 sm:p-8 relative overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-lime text-brand-ink text-xs font-extrabold uppercase tracking-wider">
            <Unlock v-if="unlocked" class="w-3.5 h-3.5" />
            <Lock v-else class="w-3.5 h-3.5" />
            {{ unlocked ? 'Projection débloquée' : 'Résultat prêt à débloquer' }}
          </span>
          <p class="text-sm text-slate-200 mt-3">
            Marge disponible mensuelle estimée avant cotisations sociales et impôts ({{ etp }} ETP)
          </p>
        </div>

        <div class="text-left sm:text-right">
          <p
            class="text-4xl sm:text-5xl font-black tracking-tight transition-all duration-500"
            :class="unlocked ? 'text-brand-lime' : 'text-white blur-md select-none'"
          >
            {{ unlocked ? `${summary.revenuNet.toLocaleString('fr-FR')} €` : '• • • • €' }}
          </p>
          <p class="text-xs text-slate-300 mt-1">
            CA mensuel {{ summary.caMensuel.toLocaleString('fr-FR') }} € HT • Charges {{ summary.chargesMensuelles.toLocaleString('fr-FR') }} € HT
          </p>
          <p class="text-[11px] text-slate-300/80 mt-2 max-w-md sm:ml-auto">
            Simulation indicative non contractuelle établie selon vos hypothèses saisies, hors cotisations sociales et fiscalité propres à votre statut juridique.
          </p>
        </div>
      </div>
    </div>

    <div v-if="unlocked" class="space-y-6">
      <div class="p-6 rounded-2xl bg-brand-limeSoft border border-brand-lime flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-start gap-3">
          <CheckCircle2 class="w-6 h-6 text-brand-navy shrink-0 mt-0.5" />
          <div>
            <p class="font-extrabold text-brand-navy">Votre synthèse PDF 4 pages a été téléchargée.</p>
            <p class="text-xs text-slate-700 mt-0.5">
              {{ emailSentInfo ? 'Un double vient aussi de partir sur votre boîte mail.' : 'Vous pouvez la re-télécharger à tout moment ci-dessous.' }}
            </p>
          </div>
        </div>
        <button type="button" class="btn-secondary shrink-0 cursor-pointer" @click="downloadPdfOnly">
          <Download class="w-4 h-4" />
          <span>Télécharger le PDF</span>
        </button>
      </div>

      <div class="p-6 rounded-2xl bg-brand-soft/60 border border-brand-lavender/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p class="font-extrabold text-brand-navy flex items-center gap-2">
            <Sparkles class="w-4 h-4 text-brand-pink" />
            On en parle de vive voix ?
          </p>
          <p class="text-xs text-slate-600 mt-1">
            Réservez un créneau découverte de 60 minutes avec l'équipe Rézolibri.
          </p>
        </div>
        <a
          :href="config.calendlyUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-primary shrink-0"
        >
          <Calendar class="w-4 h-4" />
          <span>Prendre RDV</span>
        </a>
      </div>
    </div>

    <form v-else class="space-y-5" @submit.prevent="handleUnlock">
      <div class="hidden" aria-hidden="true">
        <input v-model="lead.website" type="text" tabindex="-1" autocomplete="off" />
      </div>

      <div class="p-4 rounded-2xl bg-brand-soft/50 border border-brand-lavender/40 text-xs font-semibold text-brand-navy">
        Renseignez vos coordonnées pour débloquer instantanément votre projection chiffrée et recevoir votre synthèse PDF complète.
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input v-model="lead.prenom" required type="text" autocomplete="given-name" placeholder="Prénom *" class="slash-input min-h-[48px] px-4 rounded-xl border border-slate-200 text-base sm:text-sm" />
        <input v-model="lead.nom" required type="text" autocomplete="family-name" placeholder="Nom *" class="slash-input min-h-[48px] px-4 rounded-xl border border-slate-200 text-base sm:text-sm" />
        <input v-model="lead.email" required type="email" inputmode="email" autocomplete="email" autocapitalize="none" placeholder="Email professionnel ou perso *" class="slash-input min-h-[48px] px-4 rounded-xl border border-slate-200 text-base sm:text-sm" />
        <input v-model="lead.telephone" required type="tel" inputmode="tel" autocomplete="tel" placeholder="Téléphone *" class="slash-input min-h-[48px] px-4 rounded-xl border border-slate-200 text-base sm:text-sm" />
        <input v-model="lead.codePostal" required type="text" inputmode="numeric" autocomplete="postal-code" placeholder="Code postal *" class="slash-input min-h-[48px] px-4 rounded-xl border border-slate-200 text-base sm:text-sm" />
        <input v-model="lead.ville" required type="text" autocomplete="address-level2" placeholder="Ville *" class="slash-input min-h-[48px] px-4 rounded-xl border border-slate-200 text-base sm:text-sm" />
        <input v-model="lead.experienceSecteur" required type="text" autocomplete="off" placeholder="Expérience RH / Intérim *" class="slash-input min-h-[48px] px-4 rounded-xl border border-slate-200 text-base sm:text-sm" />
        <input v-model="lead.experienceDevComm" required type="text" autocomplete="off" placeholder="Expérience développement commercial *" class="slash-input min-h-[48px] px-4 rounded-xl border border-slate-200 text-base sm:text-sm" />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="p-4 rounded-2xl bg-brand-cream border border-brand-soft flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span class="text-xs font-bold text-brand-navy">Travail hybride souhaité ?</span>
          <div class="flex gap-2">
            <button
              v-for="opt in ['Oui', 'Non']"
              :key="`hyb-${opt}`"
              type="button"
              class="min-h-[44px] min-w-[52px] px-4 py-1.5 rounded-full text-xs font-extrabold transition-colors cursor-pointer"
              :class="lead.travailHybride === opt ? 'bg-brand-navy text-white' : 'bg-white text-brand-navy border border-slate-200'"
              @click="lead.travailHybride = opt"
            >
              {{ opt }}
            </button>
          </div>
        </div>
        <div class="p-4 rounded-2xl bg-brand-cream border border-brand-soft flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span class="text-xs font-bold text-brand-navy">Envisagez-vous l'entrepreneuriat ?</span>
          <div class="flex gap-2">
            <button
              v-for="opt in ['Oui', 'Non']"
              :key="`ent-${opt}`"
              type="button"
              class="min-h-[44px] min-w-[52px] px-4 py-1.5 rounded-full text-xs font-extrabold transition-colors cursor-pointer"
              :class="lead.envisageEntrepreneur === opt ? 'bg-brand-navy text-white' : 'bg-white text-brand-navy border border-slate-200'"
              @click="lead.envisageEntrepreneur = opt"
            >
              {{ opt }}
            </button>
          </div>
        </div>
      </div>

      <RzCheckbox v-model="lead.rgpdConsent" required>
        J'accepte que mes données soient traitées par SASU COLIBRI SOLUTION RH pour recevoir ma synthèse et être recontacté, conformément à la
        <RouterLink to="/mentions-legales" class="text-brand-pink underline font-bold">politique de confidentialité</RouterLink>. *
      </RzCheckbox>

      <p v-if="submitError" class="p-3 rounded-xl bg-brand-pinkSoft text-brand-pink text-xs font-bold">
        {{ submitError }}
      </p>

      <div class="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <button type="button" class="btn-secondary w-full sm:w-auto text-center justify-center cursor-pointer" @click="emit('prev')">
          <ArrowLeft class="w-4 h-4" />
          <span>Modifier mes charges</span>
        </button>
        <button type="submit" :disabled="submitting" class="btn-lime w-full sm:w-auto text-center justify-center cursor-pointer disabled:opacity-60">
          <span>{{ submitting ? 'Génération en cours...' : 'Débloquer mon revenu & télécharger le PDF' }}</span>
        </button>
      </div>
    </form>
  </div>
</template>
