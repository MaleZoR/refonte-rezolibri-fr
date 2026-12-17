<script setup>
import { reactive, ref, computed, watch, onMounted } from 'vue'
import { X, UploadCloud } from 'lucide-vue-next'
import RzCheckbox from './ui/RzCheckbox.vue'
import RzSelect from './ui/RzSelect.vue'
import { departments as fallbackDepts, expertiseDomains as fallbackDomains } from '../data/recruiters'

const departments = ref(fallbackDepts)
const expertiseDomains = ref(fallbackDomains)
const detectedAgencies = ref([])

onMounted(async () => {
  try {
    const [taxRes, jobsRes] = await Promise.all([
      fetch('/api/taxonomies'),
      fetch('/api/jobs?perPage=100&_v=2'),
    ])
    const data = await taxRes.json()
    if (taxRes.ok && data.ok) {
      if (data.departments?.length) departments.value = data.departments.map((d) => d.label)
      if (data.domains?.length) expertiseDomains.value = data.domains.map((d) => d.label)
    }
    const jobsData = await jobsRes.json()
    if (jobsRes.ok && jobsData.ok) {
      detectedAgencies.value = jobsData.agencies?.length
        ? jobsData.agencies
        : (jobsData.agencyUids || []).map((uid) => ({ uid, offersCount: 0, cities: [], sampleOffer: '' }))
    }
  } catch {}
})

const props = defineProps({
  open: Boolean,
  recruiter: { type: Object, default: null },
  recruiters: { type: Array, default: () => [] },
})
const emit = defineEmits(['close', 'saved'])

const form = reactive({
  id: '',
  name: '',
  zone: '',
  predilection: '',
  motto: '',
  bio: '',
  photo: '',
  email: '',
  phone: '',
  linkedin: '',
  clicnworkAgencyUid: '',
  sortOrder: 0,
  active: true,
  departments: [],
  expertises: [],
})

const uploading = ref(false)
const saving = ref(false)
const error = ref('')

watch(
  () => [props.open, props.recruiter],
  () => {
    error.value = ''
    const r = props.recruiter
    form.id = r?.id || ''
    form.name = r?.name || ''
    form.zone = r?.zone || ''
    form.predilection = r?.predilection || ''
    form.motto = r?.motto || ''
    form.bio = r?.bio || ''
    form.photo = r?.photo || ''
    form.email = r?.email || ''
    form.phone = r?.phone || ''
    form.linkedin = r?.linkedin || ''
    form.clicnworkAgencyUid = r?.clicnworkAgencyUid || ''
    form.sortOrder = r?.sortOrder ?? 0
    form.active = r?.active ?? true
    form.departments = [...(r?.departments || [])]
    form.expertises = [...(r?.expertises || [])]
  },
  { immediate: true }
)

function toggleItem(list, val) {
  const idx = list.indexOf(val)
  if (idx === -1) list.push(val)
  else list.splice(idx, 1)
}

const agencyOptions = computed(() => {
  const ownerByUid = new Map()
  for (const r of props.recruiters || []) {
    if (r.clicnworkAgencyUid) ownerByUid.set(r.clicnworkAgencyUid, r)
  }

  const enriched = detectedAgencies.value.map((a) => {
    const owner = ownerByUid.get(a.uid)
    const isCurrent = Boolean(form.clicnworkAgencyUid && a.uid === form.clicnworkAgencyUid)
    let priority = 1
    let statusTag = 'Non attribuée'
    let icon = '🟢'
    if (isCurrent) {
      priority = 0
      statusTag = 'Actuel'
      icon = '✅'
    } else if (owner && owner.id !== form.id) {
      priority = 2
      statusTag = `Liée à ${owner.name}`
      icon = '🔒'
    }
    const agencyName = a.name || `Agence ${a.uid.slice(-6)}`
    const citiesStr = (a.cities || []).join(', ')
    const label = `${icon} ${agencyName} · ${a.offersCount} offre(s) — ${statusTag}${citiesStr ? ` (${citiesStr})` : ''}`
    return { priority, label, value: a.uid }
  })

  enriched.sort((a, b) => a.priority - b.priority || a.label.localeCompare(b.label, 'fr'))

  const options = [{ label: 'Aucune agence reliée', value: '' }]
  if (form.clicnworkAgencyUid && !detectedAgencies.value.some((a) => a.uid === form.clicnworkAgencyUid)) {
    options.push({ label: `Identifiant saisi (${form.clicnworkAgencyUid})`, value: form.clicnworkAgencyUid })
  }
  for (const item of enriched) {
    options.push({ label: item.label, value: item.value })
  }
  return options
})

async function handleUpload(e) {
  const file = e.target.files?.[0]
  if (!file) return
  uploading.value = true
  error.value = ''
  try {
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Upload échoué')
    form.photo = data.url
  } catch (err) {
    error.value = err.message
  } finally {
    uploading.value = false
  }
}

async function saveRecruiter() {
  saving.value = true
  error.value = ''
  try {
    const method = form.id ? 'PUT' : 'POST'
    const res = await fetch('/api/admin/recruiters', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Enregistrement impossible')
    emit('saved')
    emit('close')
  } catch (err) {
    error.value = err.message
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div v-if="props.open" class="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain">
    <div class="bg-white rounded-t-3xl sm:rounded-3xl max-w-3xl w-full p-5 sm:p-8 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] sm:pb-8 shadow-2xl relative max-h-[92dvh] overflow-y-auto overscroll-contain">
      <div class="w-12 h-1.5 rounded-full bg-slate-300 mx-auto mb-4 sm:hidden"></div>
      <button
        type="button"
        aria-label="Fermer"
        class="btn-close-modal w-11 h-11 min-w-[44px] min-h-[44px] absolute top-4 right-4"
        @click="emit('close')"
      >
        <X class="w-5 h-5" />
      </button>

      <h3 class="text-2xl font-extrabold text-brand-navy mb-6">
        {{ form.id ? 'Modifier le manager de carrières' : 'Nouveau manager de carrières' }}
      </h3>

      <form class="space-y-5" @submit.prevent="saveRecruiter">
        <div class="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-brand-soft/50 border border-brand-lavender/40">
          <img
            v-if="form.photo"
            :src="form.photo"
            alt="Aperçu portrait"
            class="w-20 h-20 rounded-full object-cover object-top shrink-0"
          />
          <div v-else class="w-20 h-20 rounded-full bg-brand-navy text-white font-extrabold flex items-center justify-center shrink-0">
            Photo
          </div>
          <div class="flex-1 space-y-2 w-full">
            <label class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-brand-navy text-white text-xs font-bold cursor-pointer hover:bg-brand-violet">
              <UploadCloud class="w-4 h-4" />
              <span>{{ uploading ? 'Envoi en cours...' : 'Importer une photo portrait' }}</span>
              <input type="file" accept="image/png,image/jpeg,image/webp" class="hidden" @change="handleUpload" />
            </label>
            <input
              v-model="form.photo"
              type="text"
              inputmode="url"
              autocomplete="off"
              placeholder="Ou URL image (/api/media/... ou /images/...)"
              class="w-full min-h-[48px] px-3 rounded-xl border border-slate-300 text-base sm:text-xs slash-input"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Nom complet *</label>
            <input v-model="form.name" required type="text" autocomplete="name" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
          </div>
          <div>
            <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Zone géographique *</label>
            <input v-model="form.zone" required type="text" autocomplete="off" placeholder="Ex : Maine-et-Loire, Loire-Atlantique" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Prédilection</label>
            <input v-model="form.predilection" type="text" autocomplete="off" placeholder="Ex : BTP, Second œuvre" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
          </div>
          <div>
            <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Ordre d'affichage</label>
            <input v-model.number="form.sortOrder" type="number" inputmode="numeric" autocomplete="off" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
          </div>
          <div class="flex items-end pb-2">
            <RzCheckbox v-model="form.active" variant="switch">
              <span class="font-bold text-brand-navy">Visible sur le site</span>
            </RzCheckbox>
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Devise / Accroche</label>
          <input v-model="form.motto" type="text" autocomplete="off" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
        </div>

        <div>
          <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Bio / Présentation SEO &amp; GEO</label>
          <textarea v-model="form.bio" rows="3" placeholder="Présentation détaillée pour sa page profil..." class="w-full min-h-[48px] p-3.5 rounded-xl border border-slate-300 slash-input text-base sm:text-sm" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs font-bold uppercase text-slate-600 mb-1">E-mail</label>
            <input v-model="form.email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
          </div>
          <div>
            <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Téléphone</label>
            <input v-model="form.phone" type="tel" inputmode="tel" autocomplete="tel" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
          </div>
          <div>
            <label class="block text-xs font-bold uppercase text-slate-600 mb-1">LinkedIn URL</label>
            <input v-model="form.linkedin" type="url" inputmode="url" autocomplete="url" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-xs slash-input" />
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-brand-cream border border-brand-lavender/40 space-y-2.5">
          <div>
            <label class="block text-xs font-bold uppercase text-brand-navy">Agence Clicnwork reliée</label>
            <p class="text-[11px] text-slate-500 mt-0.5">
              Sélectionnez l'agence Clicnwork par son nom (ex : JMOULLE, MDIMEO). Les agences non attribuées apparaissent en premier.
            </p>
          </div>
          <RzSelect
            v-model="form.clicnworkAgencyUid"
            :options="agencyOptions"
            placeholder="Choisir ou rechercher une agence..."
            searchable
          />
          <details class="pt-1">
            <summary class="text-[11px] font-bold text-brand-royal cursor-pointer select-none">
              Saisir ou coller un identifiant manuellement (si aucune offre publiée)
            </summary>
            <input
              v-model="form.clicnworkAgencyUid"
              type="text"
              autocomplete="off"
              placeholder="Ex : 1772475856839x344768434420022340"
              class="mt-2 w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-base sm:text-xs font-mono slash-input"
            />
          </details>
        </div>

        <div>
          <p class="text-xs font-bold uppercase text-slate-600 mb-2">Domaines d'expertise</p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="dom in expertiseDomains"
              :key="dom"
              type="button"
              class="min-h-[44px] px-3 py-1.5 rounded-full text-xs font-bold border transition-colors"
              :class="form.expertises.includes(dom) ? 'bg-brand-navy text-white border-brand-navy' : 'bg-brand-cream text-slate-700 border-brand-lavender/50'"
              @click="toggleItem(form.expertises, dom)"
            >
              {{ dom }}
            </button>
          </div>
        </div>

        <div>
          <p class="text-xs font-bold uppercase text-slate-600 mb-2">Départements couverts</p>
          <div class="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 rounded-xl bg-brand-cream border border-brand-lavender/40">
            <button
              v-for="dept in departments"
              :key="dept"
              type="button"
              class="min-h-[44px] px-3 py-1 rounded-lg text-xs font-bold border transition-colors"
              :class="form.departments.includes(dept.slice(0, 2)) ? 'bg-brand-pink text-white border-brand-pink' : 'bg-white text-slate-700 border-slate-200'"
              @click="toggleItem(form.departments, dept.slice(0, 2))"
            >
              {{ dept }}
            </button>
          </div>
        </div>

        <p v-if="error" class="text-sm font-bold text-red-600">{{ error }}</p>
        <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
          <button type="button" class="btn-secondary w-full sm:w-auto justify-center" @click="emit('close')">Annuler</button>
          <button type="submit" :disabled="saving" class="btn-primary w-full sm:w-auto justify-center">
            {{ saving ? 'Enregistrement...' : 'Enregistrer' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
