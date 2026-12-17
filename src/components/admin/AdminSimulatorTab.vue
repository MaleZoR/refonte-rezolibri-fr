<script setup>
import { ref, computed, onMounted } from 'vue'
import { Download, Copy, Check, Trash2, Plus, Save, RefreshCw } from 'lucide-vue-next'
import RzSelect from '../ui/RzSelect.vue'
import RzConfirmModal from '../ui/RzConfirmModal.vue'

const subTab = ref('stats')
const loading = ref(false)
const feedback = ref('')

const filterSource = ref('')
const filterFrom = ref('')
const filterTo = ref('')

const stats = ref({
  totalSessions: 0,
  funnel: { step_1: 0, step_2: 0, step_3: 0, lead_submitted: 0 },
  dailyStats: [],
  sourceFunnel: [],
  recentActivity: [],
  availableSources: [],
  lastLead: null,
})

const leads = ref([])
const campaigns = ref([])
const newCampaignName = ref('')
const copiedId = ref(null)
const pendingDelete = ref(null)

const config = ref({
  marginPerEtp: 350,
  platformFee: 284,
  ambitionTaxRate: 0.256,
  calendlyUrl: 'https://calendly.com/stephanie-laval/60min',
  notifyEmail: 'recruteurs@rezolibri.fr',
  fromEmail: 'simulation@rezolibri.fr',
})

const sourceOptions = computed(() => [
  { label: 'Toutes provenances', value: '' },
  ...(stats.value.availableSources || []).map((s) => ({ label: s, value: s })),
])

const conversionRate = computed(() => {
  const s = stats.value.totalSessions || 0
  const l = stats.value.funnel?.lead_submitted || 0
  return s ? ((l / s) * 100).toFixed(1) : '0.0'
})

const maxDailyVisits = computed(() =>
  Math.max(1, ...(stats.value.dailyStats || []).map((d) => Number(d.visits) || 0))
)

async function loadAll() {
  loading.value = true
  try {
    const q = new URLSearchParams()
    if (filterSource.value) q.set('source', filterSource.value)
    if (filterFrom.value) q.set('from', filterFrom.value)
    if (filterTo.value) q.set('to', filterTo.value)

    const [sRes, lRes, cRes, cfgRes] = await Promise.all([
      fetch(`/api/admin/simulator/stats?${q.toString()}`),
      fetch('/api/admin/simulator/leads'),
      fetch('/api/admin/simulator/campaigns'),
      fetch('/api/admin/simulator/config'),
    ])
    const [sData, lData, cData, cfgData] = await Promise.all([
      sRes.json(),
      lRes.json(),
      cRes.json(),
      cfgRes.json(),
    ])
    if (sData.ok) stats.value = sData
    if (lData.ok) leads.value = lData.leads || []
    if (cData.ok) campaigns.value = cData.campaigns || []
    if (cfgData.ok && cfgData.config) config.value = cfgData.config
  } finally {
    loading.value = false
  }
}

async function createCampaign() {
  if (!newCampaignName.value.trim()) return
  const res = await fetch('/api/admin/simulator/campaigns', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: newCampaignName.value }),
  })
  const data = await res.json()
  if (data.ok) {
    newCampaignName.value = ''
    await loadAll()
  }
}

async function saveConfig() {
  feedback.value = ''
  const res = await fetch('/api/admin/simulator/config', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config.value),
  })
  const data = await res.json()
  feedback.value = data.ok ? 'Paramètres enregistrés.' : data.error || 'Erreur.'
}

async function confirmDelete() {
  if (!pendingDelete.value) return
  const { type, id } = pendingDelete.value
  await fetch(`/api/admin/simulator/${type}?id=${id}`, { method: 'DELETE' })
  pendingDelete.value = null
  await loadAll()
}

function copyUrl(c) {
  navigator.clipboard?.writeText(c.url)
  copiedId.value = c.id
  setTimeout(() => (copiedId.value = null), 1500)
}

function exportLeadsCsv() {
  const headers = [
    'Date', 'Source', 'Mode', 'ETP', 'CA Mensuel', 'Charges', 'Revenu Net',
    'Prénom', 'Nom', 'Email', 'Téléphone', 'CP', 'Ville', 'Exp Secteur', 'Exp Dev', 'Hybride', 'Entrepreneur',
  ]
  const rows = leads.value.map((l) => [
    l.createdAt, l.source, l.mode, l.etp, l.caMensuel, l.chargesMensuelles, l.revenuNet,
    l.prenom, l.nom, l.email, l.telephone, l.codePostal, l.ville,
    l.experienceSecteur, l.experienceDevComm, l.travailHybride, l.envisageEntrepreneur,
  ])
  const csv = [headers, ...rows]
    .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';'))
    .join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `leads-simulateur-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

onMounted(loadAll)
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="tab in [
            { id: 'stats', label: 'Stats & Entonnoir' },
            { id: 'leads', label: `Leads reçus (${leads.length})` },
            { id: 'settings', label: 'Campagnes & Paramètres' },
          ]"
          :key="tab.id"
          type="button"
          class="min-h-[44px] px-4 py-2 rounded-full text-xs font-extrabold transition-colors cursor-pointer"
          :class="subTab === tab.id ? 'bg-brand-pink text-white' : 'bg-white text-brand-navy border border-brand-lavender/50'"
          @click="subTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>

      <button type="button" class="btn-secondary text-xs cursor-pointer" @click="loadAll">
        <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
        <span>Actualiser</span>
      </button>
    </div>

    <!-- SOUS-VUE 1 : STATS & ENTONNOIR -->
    <div v-if="subTab === 'stats'" class="space-y-6">
      <div class="slash-card p-4 bg-white flex flex-wrap items-center gap-3">
        <div class="w-full sm:w-52">
          <RzSelect v-model="filterSource" :options="sourceOptions" placeholder="Provenance" />
        </div>
        <input v-model="filterFrom" type="date" class="slash-input min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-base sm:text-xs w-full sm:w-auto" />
        <input v-model="filterTo" type="date" class="slash-input min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-base sm:text-xs w-full sm:w-auto" />
        <button type="button" class="btn-primary min-h-[44px] w-full sm:w-auto justify-center text-xs cursor-pointer" @click="loadAll">Filtrer</button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="slash-card p-5 bg-white">
          <p class="text-xs font-extrabold uppercase text-slate-400">Sessions uniques</p>
          <p class="text-3xl font-black text-brand-navy mt-1">{{ stats.totalSessions }}</p>
        </div>
        <div class="slash-card p-5 bg-white">
          <p class="text-xs font-extrabold uppercase text-slate-400">Leads générés</p>
          <p class="text-3xl font-black text-brand-pink mt-1">{{ stats.funnel.lead_submitted }}</p>
        </div>
        <div class="slash-card p-5 bg-white">
          <p class="text-xs font-extrabold uppercase text-slate-400">Taux de conversion</p>
          <p class="text-3xl font-black text-brand-royal mt-1">{{ conversionRate }} %</p>
        </div>
        <div class="slash-card p-5 bg-white">
          <p class="text-xs font-extrabold uppercase text-slate-400">Étape 3 atteinte</p>
          <p class="text-3xl font-black text-brand-navy mt-1">{{ stats.funnel.step_3 }}</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="slash-card p-6 bg-white space-y-4">
          <h3 class="text-base font-extrabold text-brand-navy">Entonnoir de conversion</h3>
          <div
            v-for="row in [
              { label: 'Étape 1 — Activité', val: stats.funnel.step_1, color: 'bg-brand-navy' },
              { label: 'Étape 2 — Charges', val: stats.funnel.step_2, color: 'bg-brand-royal' },
              { label: 'Étape 3 — Résultat', val: stats.funnel.step_3, color: 'bg-brand-pink' },
              { label: 'Lead débloqué', val: stats.funnel.lead_submitted, color: 'bg-brand-lime' },
            ]"
            :key="row.label"
            class="space-y-1"
          >
            <div class="flex justify-between text-xs font-bold text-brand-navy">
              <span>{{ row.label }}</span>
              <span>{{ row.val }}</span>
            </div>
            <div class="h-2.5 rounded-full bg-brand-soft overflow-hidden">
              <div
                class="h-full rounded-full transition-all"
                :class="row.color"
                :style="{ width: `${Math.min(100, Math.round((row.val / Math.max(1, stats.totalSessions)) * 100))}%` }"
              />
            </div>
          </div>
        </div>

        <div class="slash-card p-6 bg-white space-y-4">
          <h3 class="text-base font-extrabold text-brand-navy">Activité journalière</h3>
          <div v-if="!stats.dailyStats.length" class="text-xs text-slate-400">Aucune donnée sur cette période.</div>
          <div v-else class="flex items-end gap-1.5 h-40 pt-4 overflow-x-auto">
            <div
              v-for="d in stats.dailyStats.slice(-24)"
              :key="d.day"
              class="flex-1 flex flex-col items-center gap-1 group"
              :title="`${d.day} : ${d.visits} visites / ${d.leads} leads`"
            >
              <div class="w-full bg-brand-soft rounded-t-md flex items-end justify-center h-28 overflow-hidden">
                <div
                  class="w-full bg-brand-royal group-hover:bg-brand-pink transition-colors rounded-t-md"
                  :style="{ height: `${Math.max(6, Math.round((d.visits / maxDailyVisits) * 100))}%` }"
                />
              </div>
              <span class="text-[9px] font-bold text-slate-400 truncate max-w-full">{{ d.day.slice(5) }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="slash-card p-6 bg-white overflow-x-auto">
        <h3 class="text-base font-extrabold text-brand-navy mb-4">Performance par provenance</h3>
        <div class="md:hidden space-y-2.5">
          <div
            v-for="s in stats.sourceFunnel"
            :key="`m-${s.source}`"
            class="p-3.5 rounded-2xl bg-brand-cream border border-brand-soft space-y-2 text-xs"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="font-extrabold text-brand-navy">{{ s.source }}</span>
              <span class="px-2.5 py-0.5 rounded-full bg-brand-pinkSoft text-brand-pink font-extrabold">{{ s.leads }} leads</span>
            </div>
            <div class="grid grid-cols-3 gap-2 text-center pt-1 border-t border-brand-soft">
              <div><span class="block text-[10px] text-slate-400 uppercase">Étape 1</span><span class="font-bold text-brand-navy">{{ s.step1 }}</span></div>
              <div><span class="block text-[10px] text-slate-400 uppercase">Étape 2</span><span class="font-bold text-brand-navy">{{ s.step2 }}</span></div>
              <div><span class="block text-[10px] text-slate-400 uppercase">Étape 3</span><span class="font-bold text-brand-navy">{{ s.step3 }}</span></div>
            </div>
          </div>
        </div>
        <table class="hidden md:table w-full text-xs text-left">
          <thead class="text-slate-400 uppercase border-b border-brand-soft">
            <tr>
              <th class="py-2 pr-4">Source</th>
              <th class="py-2 pr-4">Étape 1</th>
              <th class="py-2 pr-4">Étape 2</th>
              <th class="py-2 pr-4">Étape 3</th>
              <th class="py-2">Leads</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in stats.sourceFunnel" :key="s.source" class="border-b border-brand-soft/50">
              <td class="py-2.5 pr-4 font-extrabold text-brand-navy">{{ s.source }}</td>
              <td class="py-2.5 pr-4">{{ s.step1 }}</td>
              <td class="py-2.5 pr-4">{{ s.step2 }}</td>
              <td class="py-2.5 pr-4">{{ s.step3 }}</td>
              <td class="py-2.5 font-extrabold text-brand-pink">{{ s.leads }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- SOUS-VUE 2 : LEADS REÇUS -->
    <div v-else-if="subTab === 'leads'" class="slash-card p-6 bg-white space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h3 class="text-base font-extrabold text-brand-navy">Leads enregistrés en D1</h3>
        <button type="button" class="btn-lime text-xs cursor-pointer" @click="exportLeadsCsv">
          <Download class="w-4 h-4" />
          <span>Exporter CSV</span>
        </button>
      </div>

      <div class="md:hidden space-y-2.5">
        <div
          v-for="l in leads"
          :key="`m-${l.id}`"
          class="p-4 rounded-2xl bg-brand-cream border border-brand-soft space-y-2 text-xs"
        >
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="font-extrabold text-brand-navy text-sm">{{ l.prenom }} {{ l.nom }}</p>
              <p class="text-slate-500">{{ String(l.createdAt || '').slice(0, 16) }}</p>
            </div>
            <button
              type="button"
              aria-label="Supprimer ce lead"
              class="w-11 h-11 inline-flex items-center justify-center rounded-lg text-brand-pink hover:bg-brand-pinkSoft cursor-pointer shrink-0"
              @click="pendingDelete = { type: 'leads', id: l.id }"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
          <div class="space-y-0.5 text-slate-600">
            <p class="truncate">{{ l.email }}</p>
            <p>{{ l.telephone }} • {{ l.codePostal }} {{ l.ville }}</p>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-brand-soft">
            <span class="font-bold text-brand-royal">{{ l.etp }} ETP — {{ Math.round(l.revenuNet).toLocaleString('fr-FR') }} €</span>
            <span class="px-2 py-0.5 rounded-full bg-brand-soft text-brand-navy font-bold">{{ l.source }}</span>
          </div>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="hidden md:table w-full text-xs text-left">
          <thead class="text-slate-400 uppercase border-b border-brand-soft">
            <tr>
              <th class="py-2 pr-3">Date</th>
              <th class="py-2 pr-3">Candidat</th>
              <th class="py-2 pr-3">Contact</th>
              <th class="py-2 pr-3">Ville</th>
              <th class="py-2 pr-3">ETP / Net</th>
              <th class="py-2 pr-3">Source</th>
              <th class="py-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="l in leads" :key="l.id" class="border-b border-brand-soft/50">
              <td class="py-3 pr-3 text-slate-500 whitespace-nowrap">{{ String(l.createdAt || '').slice(0, 16) }}</td>
              <td class="py-3 pr-3 font-extrabold text-brand-navy">{{ l.prenom }} {{ l.nom }}</td>
              <td class="py-3 pr-3">
                <div>{{ l.email }}</div>
                <div class="text-slate-400">{{ l.telephone }}</div>
              </td>
              <td class="py-3 pr-3">{{ l.codePostal }} {{ l.ville }}</td>
              <td class="py-3 pr-3 font-bold text-brand-royal">
                {{ l.etp }} ETP — {{ Math.round(l.revenuNet).toLocaleString('fr-FR') }} €
              </td>
              <td class="py-3 pr-3">
                <span class="px-2 py-0.5 rounded-full bg-brand-soft text-brand-navy font-bold">{{ l.source }}</span>
              </td>
              <td class="py-3 text-right">
                <button
                  type="button"
                  class="w-11 h-11 inline-flex items-center justify-center rounded-lg text-brand-pink hover:bg-brand-pinkSoft cursor-pointer"
                  @click="pendingDelete = { type: 'leads', id: l.id }"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- SOUS-VUE 3 : CAMPAGNES & PARAMÈTRES -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="slash-card p-6 bg-white space-y-5">
        <h3 class="text-base font-extrabold text-brand-navy">Paramètres de calcul &amp; RDV</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label class="space-y-1 text-xs font-bold text-brand-navy">
            <span>Marge / ETP (€ HT)</span>
            <input v-model.number="config.marginPerEtp" type="number" inputmode="numeric" step="1" class="w-full min-h-[48px] px-3 py-2.5 rounded-xl border border-slate-200 text-base sm:text-sm slash-input" />
          </label>
          <label class="space-y-1 text-xs font-bold text-brand-navy">
            <span>Accès Plateforme (€ HT)</span>
            <input v-model.number="config.platformFee" type="number" inputmode="numeric" step="1" class="w-full min-h-[48px] px-3 py-2.5 rounded-xl border border-slate-200 text-base sm:text-sm slash-input" />
          </label>
          <label class="space-y-1 text-xs font-bold text-brand-navy">
            <span>Taux objectif (ex: 0.256)</span>
            <input v-model.number="config.ambitionTaxRate" type="number" inputmode="decimal" step="0.001" class="w-full min-h-[48px] px-3 py-2.5 rounded-xl border border-slate-200 text-base sm:text-sm slash-input" />
          </label>
          <label class="space-y-1 text-xs font-bold text-brand-navy">
            <span>Email notification interne</span>
            <input v-model="config.notifyEmail" type="email" inputmode="email" autocomplete="email" autocapitalize="none" class="w-full min-h-[48px] px-3 py-2.5 rounded-xl border border-slate-200 text-base sm:text-sm slash-input" />
          </label>
        </div>
        <label class="block space-y-1 text-xs font-bold text-brand-navy">
          <span>Lien Calendly de prise de RDV</span>
          <input v-model="config.calendlyUrl" type="url" inputmode="url" autocomplete="url" class="w-full min-h-[48px] px-3 py-2.5 rounded-xl border border-slate-200 text-base sm:text-sm slash-input" />
        </label>
        <div class="flex items-center justify-between gap-3">
          <span class="text-xs font-bold text-brand-royal">{{ feedback }}</span>
          <button type="button" class="btn-primary text-xs cursor-pointer" @click="saveConfig">
            <Save class="w-4 h-4" />
            <span>Enregistrer</span>
          </button>
        </div>
      </div>

      <div class="slash-card p-6 bg-white space-y-4">
        <h3 class="text-base font-extrabold text-brand-navy">Liens de campagnes (?src=)</h3>
        <form class="flex flex-col sm:flex-row gap-2" @submit.prevent="createCampaign">
          <input
            v-model="newCampaignName"
            type="text"
            autocomplete="off"
            placeholder="Ex: linkedin-janvier"
            class="flex-1 min-h-[48px] px-3 py-2.5 rounded-xl border border-slate-200 text-base sm:text-xs slash-input"
          />
          <button type="submit" class="btn-lime min-h-[48px] justify-center text-xs cursor-pointer">
            <Plus class="w-4 h-4" />
            <span>Créer</span>
          </button>
        </form>
        <div class="space-y-2 max-h-64 overflow-y-auto">
          <div
            v-for="c in campaigns"
            :key="c.id"
            class="p-3 rounded-xl bg-brand-cream border border-brand-soft flex items-center justify-between gap-2 text-xs"
          >
            <div class="min-w-0">
              <p class="font-extrabold text-brand-navy">{{ c.name }}</p>
              <p class="text-slate-500 truncate">{{ c.url }}</p>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" class="w-11 h-11 inline-flex items-center justify-center rounded-lg hover:bg-brand-soft text-brand-royal cursor-pointer" @click="copyUrl(c)">
                <Check v-if="copiedId === c.id" class="w-4 h-4 text-brand-navy" />
                <Copy v-else class="w-4 h-4" />
              </button>
              <button type="button" class="w-11 h-11 inline-flex items-center justify-center rounded-lg hover:bg-brand-pinkSoft text-brand-pink cursor-pointer" @click="pendingDelete = { type: 'campaigns', id: c.id }">
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <RzConfirmModal
      :open="Boolean(pendingDelete)"
      title="Confirmer la suppression"
      message="Cet élément sera définitivement supprimé de la base D1."
      confirm-label="Supprimer"
      @confirm="confirmDelete"
      @cancel="pendingDelete = null"
    />
  </div>
</template>
