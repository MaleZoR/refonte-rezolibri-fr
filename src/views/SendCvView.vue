<script setup>
import { reactive, ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { UploadCloud, CheckCircle2, UserCheck, Sparkles, ShieldCheck, ArrowRight, X, FileText, Phone } from 'lucide-vue-next'
import HighlightWord from '../components/HighlightWord.vue'
import RzCheckbox from '../components/ui/RzCheckbox.vue'
import RzSelect from '../components/ui/RzSelect.vue'

const DEFAULT_AGENCY = '1749133145266x811487441563156500'

const route = useRoute()
const recruiters = ref([])
const featuredRecruiters = ref([])
const visitorGeo = ref(null)
const targetManager = ref('')
const cvFile = ref(null)
const dragging = ref(false)
const parsingCv = ref(false)
const cvPrefilled = ref(false)

function shuffle(list) {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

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

const activeDept = computed(() => {
  const match = String(form.localisation || '').match(/\b(\d{2}|2A|2B)\b/i)
  if (match) return match[1].toUpperCase()
  return visitorGeo.value?.department || ''
})

const agencyOptions = computed(() => {
  const dept = activeDept.value
  const mapped = recruiters.value.filter((r) => r.clicnworkAgencyUid)
  const local = dept ? mapped.filter((r) => (r.departments || []).includes(dept)) : []
  const others = dept ? mapped.filter((r) => !(r.departments || []).includes(dept)) : mapped
  return [
    ...local.map((r) => ({ label: `📍 ${r.name} — ${r.zone}`, value: r.clicnworkAgencyUid })),
    { label: 'Rézolibri — Orientation automatique (toute la France)', value: DEFAULT_AGENCY },
    ...others.map((r) => ({ label: `${r.name} — ${r.zone}`, value: r.clicnworkAgencyUid })),
  ]
})

const selectedRecruiter = computed(() =>
  recruiters.value.find((r) => r.clicnworkAgencyUid && r.clicnworkAgencyUid === form.agency) || null
)

onMounted(async () => {
  try {
    const [recRes, geoRes] = await Promise.all([
      fetch('/api/recruiters'),
      fetch('/api/geo').catch(() => null),
    ])
    const data = await recRes.json()
    if (recRes.ok && data.ok) recruiters.value = data.recruiters || []

    if (geoRes && geoRes.ok) {
      const geo = await geoRes.json()
      if (geo.ok) visitorGeo.value = geo
    }
  } catch {}

  const dept = visitorGeo.value?.department || ''
  const locals = dept ? recruiters.value.filter((r) => (r.departments || []).includes(dept)) : []
  const rest = dept ? recruiters.value.filter((r) => !(r.departments || []).includes(dept)) : recruiters.value
  featuredRecruiters.value = [...shuffle(locals), ...shuffle(rest)].slice(0, 5)

  if (typeof route.query.manager === 'string' && route.query.manager.trim()) {
    const q = route.query.manager.trim()
    targetManager.value = q
    const found = recruiters.value.find(
      (r) => r.id === q || r.name.toLowerCase() === q.toLowerCase()
    )
    if (found?.clicnworkAgencyUid) form.agency = found.clicnworkAgencyUid
  } else if (dept) {
    const localWithUid = locals.find((r) => r.clicnworkAgencyUid)
    if (localWithUid) form.agency = localWithUid.clicnworkAgencyUid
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

async function processFile(file) {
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

function handleFile(e) {
  processFile(e.target.files?.[0])
}

function handleDrop(e) {
  dragging.value = false
  processFile(e.dataTransfer?.files?.[0])
}

function clearFile() {
  cvFile.value = null
  form.cvName = ''
  cvPrefilled.value = false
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

const steps = [
  { num: '01', title: 'Dépôt express en 30 secondes', desc: 'Glissez votre CV, vos coordonnées se pré-remplissent automatiquement.' },
  { num: '02', title: 'Lecture 100 % humaine', desc: 'Votre profil arrive directement chez le Manager de carrières de votre secteur.' },
  { num: '03', title: 'Accès au marché caché', desc: 'CDI, CDD ou intérim : recevez les opportunités avant même leur publication.' },
]
</script>

<template>
  <div>
    <section class="bg-brand-navy text-white pt-28 pb-20 lg:pt-36 lg:pb-24 relative overflow-hidden">
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,77,191,0.22),transparent_55%)] pointer-events-none" />
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div class="lg:col-span-5 space-y-6">
            <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-extrabold uppercase tracking-wider text-brand-lime">
              <Sparkles class="w-3.5 h-3.5" /> Candidature spontanée • 100 % humain
            </span>

            <h1 class="text-3xl sm:text-5xl font-extrabold leading-tight">
              Déposez votre CV, on s'occupe du <HighlightWord variant="stabilo" tone="pink">reste</HighlightWord>
            </h1>

            <p class="text-slate-100/90 text-base sm:text-lg leading-relaxed">
              Chez Rézolibri, aucun robot ne trie votre parcours. Votre candidature part en direct vers un Manager de carrières local qui connaît les entreprises de votre bassin d'emploi.
            </p>

            <div class="space-y-3 pt-2">
              <div
                v-for="s in steps"
                :key="s.num"
                class="flex items-start gap-4 p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm"
              >
                <span class="w-9 h-9 rounded-xl bg-brand-lime text-brand-ink font-extrabold text-sm flex items-center justify-center shrink-0">
                  {{ s.num }}
                </span>
                <div>
                  <p class="font-extrabold text-white text-sm sm:text-base">{{ s.title }}</p>
                  <p class="text-xs sm:text-sm text-slate-200/85 mt-0.5">{{ s.desc }}</p>
                </div>
              </div>
            </div>

            <div v-if="featuredRecruiters.length" class="pt-2 space-y-3 w-full">
              <div
                class="grid gap-3 w-full"
                :class="recruiters.length > 5 ? 'grid-cols-4 sm:grid-cols-6' : 'grid-cols-4 sm:grid-cols-5'"
              >
                <RouterLink
                  v-for="rec in featuredRecruiters"
                  :key="rec.id"
                  :to="`/recruteurs/${rec.id}`"
                  :title="`${rec.name} — ${rec.zone}`"
                  class="group block rounded-full"
                >
                  <img
                    :src="rec.photo"
                    :alt="rec.name"
                    class="w-full aspect-square rounded-full object-cover border-2 border-white/25 bg-brand-soft shadow-md group-hover:scale-105 group-hover:border-brand-lime transition-all duration-200"
                  />
                </RouterLink>
                <RouterLink
                  v-if="recruiters.length > 5"
                  to="/recruteurs"
                  title="Voir tous les Managers de carrières"
                  class="w-full aspect-square rounded-full bg-brand-lime text-brand-ink border-2 border-white/25 font-extrabold text-sm flex items-center justify-center shadow-md hover:scale-105 transition-transform duration-200"
                >
                  +{{ recruiters.length - 5 }}
                </RouterLink>
              </div>
              <p class="text-xs sm:text-sm text-slate-200 font-medium">
                Votre CV est lu par de vrais <strong class="text-white">Managers de carrières locaux</strong>.
              </p>
            </div>
          </div>

          <div class="lg:col-span-7">
            <div class="slash-card p-6 sm:p-8 bg-white text-brand-ink shadow-2xl">
              <div v-if="targetManager" class="mb-5 p-4 rounded-2xl bg-brand-soft border border-brand-lavender text-brand-navy flex items-center gap-3 text-sm font-bold">
                <UserCheck class="w-5 h-5 text-brand-pink shrink-0" />
                <span>Candidature transmise en priorité à : <strong>{{ targetManager }}</strong></span>
              </div>

              <div v-if="success" class="p-6 rounded-2xl bg-brand-limeSoft border border-brand-lime text-brand-ink flex items-start gap-3">
                <CheckCircle2 class="w-6 h-6 text-brand-navy shrink-0 mt-0.5" />
                <div>
                  <p class="font-extrabold text-brand-navy mb-1">Candidature transmise !</p>
                  <p class="text-sm font-medium">{{ success }}</p>
                </div>
              </div>

              <form v-else class="space-y-4" @submit.prevent="handleSubmit">
                <input v-model="form.website" type="text" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true" />

                <div>
                  <label class="block text-xs font-extrabold uppercase tracking-wider text-brand-navy mb-1.5">
                    Votre CV (PDF, Word, image — max 8 Mo)
                  </label>
                  <label
                    class="flex flex-col sm:flex-row items-center justify-center gap-3 p-5 rounded-2xl border-2 border-dashed cursor-pointer transition-all"
                    :class="dragging ? 'border-brand-pink bg-brand-pinkSoft/40 scale-[1.01]' : 'border-brand-lavender bg-brand-soft/40 hover:bg-brand-soft'"
                    @dragover.prevent="dragging = true"
                    @dragleave="dragging = false"
                    @drop.prevent="handleDrop"
                  >
                    <UploadCloud class="w-6 h-6 text-brand-pink shrink-0" />
                    <span class="text-sm font-bold text-brand-navy text-center">
                      {{ form.cvName ? 'Fichier prêt à l\'envoi' : 'Glissez votre CV ici ou cliquez pour parcourir' }}
                    </span>
                    <input type="file" accept=".pdf,.jpg,.jpeg,.png,.txt,.doc,.docx,.odt" class="hidden" @change="handleFile" />
                  </label>

                  <div v-if="form.cvName" class="mt-2 flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-brand-cream border border-brand-lavender/50 text-xs font-bold text-brand-navy">
                    <span class="inline-flex items-center gap-2 truncate">
                      <FileText class="w-4 h-4 text-brand-royal shrink-0" />
                      <span class="truncate">{{ form.cvName }}</span>
                    </span>
                    <button type="button" class="text-slate-500 hover:text-brand-pink shrink-0 cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center -mr-2" aria-label="Retirer le fichier" @click="clearFile">
                      <X class="w-4 h-4" />
                    </button>
                  </div>
                  <p v-if="parsingCv" class="text-xs font-semibold text-brand-royal mt-1">Analyse du CV en cours...</p>
                  <p v-else-if="cvPrefilled" class="text-xs font-semibold text-emerald-700 mt-1">Informations pré-remplies depuis votre CV.</p>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label for="cv-prenom" class="block text-xs font-bold uppercase text-slate-600 mb-1">Prénom *</label>
                    <input id="cv-prenom" v-model="form.prenom" required type="text" autocomplete="given-name" enterkeyhint="next" placeholder="Votre prénom" class="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-base sm:text-sm slash-input" />
                  </div>
                  <div>
                    <label for="cv-nom" class="block text-xs font-bold uppercase text-slate-600 mb-1">Nom *</label>
                    <input id="cv-nom" v-model="form.nom" required type="text" autocomplete="family-name" enterkeyhint="next" placeholder="Votre nom" class="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-base sm:text-sm slash-input" />
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label for="cv-tel" class="block text-xs font-bold uppercase text-slate-600 mb-1">Téléphone *</label>
                    <input id="cv-tel" v-model="form.telephone" required type="tel" inputmode="tel" autocomplete="tel" enterkeyhint="next" placeholder="06 00 00 00 00" class="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-base sm:text-sm slash-input" />
                  </div>
                  <div>
                    <label for="cv-email" class="block text-xs font-bold uppercase text-slate-600 mb-1">E-mail *</label>
                    <input id="cv-email" v-model="form.email" required type="email" inputmode="email" autocomplete="email" enterkeyhint="next" placeholder="vous@exemple.fr" class="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-base sm:text-sm slash-input" />
                  </div>
                </div>

                <div>
                  <label for="cv-loc" class="block text-xs font-bold uppercase text-slate-600 mb-1">Ville / Département</label>
                  <input id="cv-loc" v-model="form.localisation" type="text" autocomplete="address-level2" enterkeyhint="done" placeholder="Ex : Nantes (44), Angers (49)..." class="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-base sm:text-sm slash-input" />
                </div>

                <div>
                  <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Manager destinataire</label>
                  <RzSelect
                    v-model="form.agency"
                    :options="agencyOptions"
                    placeholder="Orientation automatique"
                    searchable
                    aria-label="Choisir un manager de carrières"
                  />
                </div>

                <div v-if="selectedRecruiter" class="p-3.5 rounded-2xl bg-brand-soft/60 border border-brand-lavender/50 flex flex-wrap items-center justify-between gap-3">
                  <div class="flex items-center gap-3 min-w-0">
                    <img
                      v-if="selectedRecruiter.photo"
                      :src="selectedRecruiter.photo"
                      :alt="selectedRecruiter.name"
                      class="w-11 h-11 rounded-xl object-cover border border-brand-lavender shrink-0"
                    />
                    <div class="min-w-0">
                      <p class="text-sm font-extrabold text-brand-navy truncate">{{ selectedRecruiter.name }}</p>
                      <p class="text-xs text-brand-pink font-semibold truncate">{{ selectedRecruiter.zone }}</p>
                    </div>
                  </div>
                  <a
                    v-if="selectedRecruiter.phone"
                    :href="`tel:${selectedRecruiter.phone.replace(/\s+/g, '')}`"
                    class="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-1.5 rounded-full bg-brand-lime text-brand-ink text-xs font-extrabold shrink-0"
                  >
                    <Phone class="w-3.5 h-3.5" /> {{ selectedRecruiter.phone }}
                  </a>
                </div>

                <div class="pt-1">
                  <RzCheckbox v-model="form.rgpd">
                    J'accepte que mes données soient traitées par COLIBRI SOLUTION RH (RGPD). *
                  </RzCheckbox>
                </div>

                <p v-if="error" class="text-sm font-bold text-brand-pink">{{ error }}</p>
                <button type="submit" :disabled="loading || !form.rgpd" class="btn-primary w-full justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                  {{ loading ? 'Envoi en cours...' : 'Envoyer mon CV' }}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="py-16 bg-brand-cream">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div class="grid md:grid-cols-3 gap-6">
          <div class="slash-card p-6 bg-white">
            <div class="w-11 h-11 rounded-2xl bg-brand-soft text-brand-royal flex items-center justify-center mb-4">
              <UserCheck class="w-5 h-5" />
            </div>
            <h2 class="text-lg font-extrabold text-brand-navy mb-2">Accompagnement de proximité</h2>
            <p class="text-sm text-slate-600 leading-relaxed">
              Un interlocuteur unique qui connaît votre secteur et vous prépare avant chaque entretien.
            </p>
          </div>
          <div class="slash-card p-6 bg-white">
            <div class="w-11 h-11 rounded-2xl bg-brand-pinkSoft text-brand-pink flex items-center justify-center mb-4">
              <Sparkles class="w-5 h-5" />
            </div>
            <h2 class="text-lg font-extrabold text-brand-navy mb-2">Accès au marché caché</h2>
            <p class="text-sm text-slate-600 leading-relaxed">
              De nombreuses entreprises recrutent directement via notre vivier sans même publier d'annonce.
            </p>
          </div>
          <div class="slash-card p-6 bg-white">
            <div class="w-11 h-11 rounded-2xl bg-brand-limeSoft text-brand-ink flex items-center justify-center mb-4">
              <ShieldCheck class="w-5 h-5" />
            </div>
            <h2 class="text-lg font-extrabold text-brand-navy mb-2">Confidentialité garantie</h2>
            <p class="text-sm text-slate-600 leading-relaxed">
              Votre profil n'est jamais diffusé sans votre accord préalable auprès des recruteurs finaux.
            </p>
          </div>
        </div>

        <div class="bg-brand-soft/60 border border-brand-lavender/40 rounded-3xl p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 class="text-2xl font-extrabold text-brand-navy mb-1">Vous préférez cibler une offre précise ?</h2>
            <p class="text-sm sm:text-base text-slate-600">
              Consultez nos opportunités actives en CDI, CDD et intérim ou contactez directement votre Manager local.
            </p>
          </div>
          <div class="flex flex-wrap gap-3 lg:shrink-0">
            <RouterLink to="/offres" class="btn-primary">
              <span>Voir nos offres en cours</span>
              <ArrowRight class="w-4 h-4" />
            </RouterLink>
            <RouterLink to="/recruteurs" class="btn-secondary">
              Localiser un Manager
            </RouterLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
