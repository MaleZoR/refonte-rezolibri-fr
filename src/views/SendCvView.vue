<script setup>
import { reactive, ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { UploadCloud, CheckCircle2, UserCheck } from 'lucide-vue-next'
import RzCheckbox from '../components/ui/RzCheckbox.vue'
import RzSelect from '../components/ui/RzSelect.vue'

const DEFAULT_AGENCY = '1749133145266x811487441563156500'

const route = useRoute()
const recruiters = ref([])
const targetManager = ref('')
const cvFile = ref(null)
const parsingCv = ref(false)
const cvPrefilled = ref(false)

const form = reactive({
  prenom: '',
  nom: '',
  telephone: '',
  email: '',
  localisation: '',
  agency: DEFAULT_AGENCY,
  cvName: '',
  rgpd: false,
  website: '',
})

const loading = ref(false)
const error = ref('')
const success = ref('')

const agencyOptions = computed(() => {
  const mapped = recruiters.value
    .filter((r) => r.clicnworkAgencyUid)
    .map((r) => ({ label: `${r.name} — ${r.zone}`, value: r.clicnworkAgencyUid }))
  return [
    { label: 'Rézolibri — Réseau national (orientation automatique)', value: DEFAULT_AGENCY },
    ...mapped,
  ]
})

onMounted(async () => {
  try {
    const res = await fetch('/api/recruiters')
    const data = await res.json()
    if (res.ok && data.ok) recruiters.value = data.recruiters || []
  } catch {}

  if (typeof route.query.manager === 'string' && route.query.manager.trim()) {
    const q = route.query.manager.trim()
    targetManager.value = q
    const found = recruiters.value.find(
      (r) => r.id === q || r.name.toLowerCase() === q.toLowerCase()
    )
    if (found?.clicnworkAgencyUid) form.agency = found.clicnworkAgencyUid
  }
})

watch(
  () => form.localisation,
  (val) => {
    const match = String(val || '').match(/\b(\d{2}|2A|2B)\b/i)
    if (!match) return
    const dept = match[1].toUpperCase()
    const found = recruiters.value.find(
      (r) => r.clicnworkAgencyUid && (r.departments || []).includes(dept)
    )
    if (found) form.agency = found.clicnworkAgencyUid
  }
)

async function handleFile(e) {
  const file = e.target.files?.[0]
  if (!file) return
  cvPrefilled.value = false
  if (file.size > 8 * 1024 * 1024) {
    error.value = 'Le fichier dépasse la limite de 8 Mo.'
    form.cvName = ''
    cvFile.value = null
    return
  }
  error.value = ''
  cvFile.value = file
  form.cvName = file.name
  parsingCv.value = true
  try {
    const fd = new FormData()
    fd.append('cv', file)
    const res = await fetch('/api/cv-parse', { method: 'POST', body: fd })
    const json = await res.json()
    const parsed = json?.data?.data || json?.data || null
    if (json.ok && parsed && typeof parsed === 'object') {
      let filled = false
      if (!form.prenom && (parsed.first_name || parsed.firstName)) {
        form.prenom = String(parsed.first_name || parsed.firstName)
        filled = true
      }
      if (!form.nom && (parsed.last_name || parsed.lastName)) {
        form.nom = String(parsed.last_name || parsed.lastName)
        filled = true
      }
      if (!form.email && parsed.email) {
        form.email = String(parsed.email)
        filled = true
      }
      if (!form.telephone && (parsed.phone || parsed.telephone)) {
        form.telephone = String(parsed.phone || parsed.telephone)
        filled = true
      }
      cvPrefilled.value = filled
    }
  } catch {
  } finally {
    parsingCv.value = false
  }
}

async function handleSubmit() {
  error.value = ''
  if (!form.rgpd) {
    error.value = 'Veuillez accepter la politique de confidentialité.'
    return
  }
  loading.value = true
  try {
    const fd = new FormData()
    fd.append('agency', form.agency || DEFAULT_AGENCY)
    fd.append('first_name', form.prenom.trim())
    fd.append('last_name', form.nom.trim())
    fd.append('email', form.email.trim())
    fd.append('phone', form.telephone.trim())
    fd.append('website', form.website)
    if (cvFile.value) fd.append('cv', cvFile.value, cvFile.value.name)

    const res = await fetch('/api/applications', { method: 'POST', body: fd })
    const data = await res.json()
    if (!res.ok || !data.ok) throw new Error(data.error || 'Erreur lors de l\'envoi.')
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
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 class="text-3xl sm:text-5xl font-extrabold">Déposer mon CV</h1>
        <p class="mt-3 text-slate-100/90">
          Mettez toutes les chances de votre côté pour votre recherche d'emploi avec Rézolibri !
        </p>
      </div>
    </section>

    <section class="py-14 bg-brand-cream">
      <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="slash-card p-6 sm:p-10">
          <div v-if="targetManager" class="mb-6 p-4 rounded-2xl bg-brand-soft border border-brand-lavender text-brand-navy flex items-center gap-3 text-sm font-bold">
            <UserCheck class="w-5 h-5 text-brand-pink shrink-0" />
            <span>Candidature transmise en priorité à : <strong>{{ targetManager }}</strong></span>
          </div>

          <div v-if="success" class="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3">
            <CheckCircle2 class="w-6 h-6 text-emerald-600 shrink-0" />
            <p class="font-semibold">{{ success }}</p>
          </div>

          <form v-else class="space-y-4" @submit.prevent="handleSubmit">
            <input v-model="form.website" type="text" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true" />

            <div>
              <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Votre CV (pdf, jpg, png, doc, docx, odt — max 8 Mo)</label>
              <label class="flex items-center justify-center gap-3 p-5 rounded-xl border-2 border-dashed border-brand-lavender bg-brand-soft/40 cursor-pointer hover:bg-brand-soft transition-colors">
                <UploadCloud class="w-6 h-6 text-brand-navy" />
                <span class="text-sm font-bold text-brand-navy">{{ form.cvName || 'Sélectionner votre CV' }}</span>
                <input type="file" accept=".pdf,.jpg,.jpeg,.png,.txt,.doc,.docx,.odt" class="hidden" @change="handleFile" />
              </label>
              <p v-if="parsingCv" class="text-xs font-semibold text-brand-royal mt-1">Analyse du CV en cours...</p>
              <p v-else-if="cvPrefilled" class="text-xs font-semibold text-emerald-700 mt-1">Informations pré-remplies depuis votre CV.</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="cv-prenom" class="block text-xs font-bold uppercase text-slate-600 mb-1">Prénom *</label>
                <input id="cv-prenom" v-model="form.prenom" required type="text" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 slash-input" />
              </div>
              <div>
                <label for="cv-nom" class="block text-xs font-bold uppercase text-slate-600 mb-1">Nom *</label>
                <input id="cv-nom" v-model="form.nom" required type="text" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 slash-input" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="cv-tel" class="block text-xs font-bold uppercase text-slate-600 mb-1">Téléphone *</label>
                <input id="cv-tel" v-model="form.telephone" required type="tel" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 slash-input" />
              </div>
              <div>
                <label for="cv-email" class="block text-xs font-bold uppercase text-slate-600 mb-1">E-mail *</label>
                <input id="cv-email" v-model="form.email" required type="email" class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 slash-input" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="cv-loc" class="block text-xs font-bold uppercase text-slate-600 mb-1">Ville / Département</label>
                <input id="cv-loc" v-model="form.localisation" type="text" placeholder="Ex : Nantes (44), Angers (49)..." class="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 slash-input" />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Manager de carrières destinataire</label>
                <RzSelect
                  v-model="form.agency"
                  :options="agencyOptions"
                  placeholder="Orientation automatique"
                  aria-label="Choisir un manager de carrières"
                />
              </div>
            </div>

            <div class="pt-2">
              <RzCheckbox v-model="form.rgpd">
                J'accepte que mes données soient traitées par COLIBRI SOLUTION RH (RGPD). *
              </RzCheckbox>
            </div>

            <p v-if="error" class="text-sm font-semibold text-red-600">{{ error }}</p>
            <button type="submit" :disabled="loading || !form.rgpd" class="btn-primary w-full justify-center disabled:opacity-50 disabled:cursor-not-allowed">
              {{ loading ? 'Envoi...' : 'Envoyer' }}
            </button>
          </form>
        </div>
      </div>
    </section>
  </div>
</template>
