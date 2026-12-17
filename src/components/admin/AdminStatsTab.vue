<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import {
  Eye,
  MousePointerClick,
  UserCheck,
  BookOpen,
  BarChart3,
  Download,
  TrendingUp,
  Compass,
  Globe,
  Smartphone,
  Monitor,
  MapPin,
} from 'lucide-vue-next'
import RzSelect from '../ui/RzSelect.vue'

const days = ref('30')
const loading = ref(false)
const error = ref('')
const stats = ref({
  totalViews: 0,
  totalClicks: 0,
  recruiterViews: 0,
  articlesViews: 0,
  deltas: { totalViews: 0, totalClicks: 0, recruiterViews: 0, articlesViews: 0 },
  dailyViews: [],
  topPages: [],
  recruiterLeaderboard: [],
  clicksByType: {},
  funnels: {
    colibris: { landingViews: 0, simulatorViews: 0, simulatorLeads: 0, joinViews: 0 },
    candidates: { listViews: 0, detailViews: 0, offerClicks: 0, cvViews: 0 },
    enterprises: { spaceViews: 0, solutionsViews: 0, contactRequests: 0 },
  },
  territoryDemands: [],
  sources: [],
  devices: [],
  regions: [],
})

const periodOptions = [
  { label: '7 derniers jours', value: '7' },
  { label: '30 derniers jours', value: '30' },
  { label: '90 derniers jours', value: '90' },
]

const clickLabels = {
  click_phone: 'Clics téléphone',
  click_contact_form: 'Clics message direct',
  click_email: 'Clics e-mail',
  click_offer: 'Clics offres',
  form_submit: 'Envois formulaire',
  territory_demand: 'Clics territoires vides',
}

async function loadStats() {
  loading.value = true
  error.value = ''
  try {
    const res = await fetch(`/api/admin/stats?days=${encodeURIComponent(days.value)}`)
    const data = await res.json()
    if (!res.ok || !data.ok) throw new Error(data.error || 'Chargement impossible')
    stats.value = {
      totalViews: data.totalViews ?? 0,
      totalClicks: data.totalClicks ?? 0,
      recruiterViews: data.recruiterViews ?? 0,
      articlesViews: data.articlesViews ?? 0,
      deltas: data.deltas || { totalViews: 0, totalClicks: 0, recruiterViews: 0, articlesViews: 0 },
      dailyViews: data.dailyViews || [],
      topPages: data.topPages || [],
      recruiterLeaderboard: data.recruiterLeaderboard || [],
      clicksByType: data.clicksByType || {},
      funnels: data.funnels || stats.value.funnels,
      territoryDemands: data.territoryDemands || [],
      sources: data.sources || [],
      devices: data.devices || [],
      regions: data.regions || [],
    }
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

onMounted(loadStats)
watch(days, loadStats)

const maxDailyViews = computed(() =>
  Math.max(1, ...stats.value.dailyViews.map((d) => Number(d.views ?? 0)))
)

const clickRows = computed(() =>
  Object.keys(clickLabels).map((key) => ({
    key,
    label: clickLabels[key],
    count: Number(stats.value.clicksByType?.[key] ?? 0),
  }))
)

const deviceSummary = computed(() => {
  const mobile = stats.value.devices.find((d) => d.device === 'mobile')?.count || 0
  const desktop = stats.value.devices.find((d) => d.device === 'desktop')?.count || 0
  const total = mobile + desktop
  return {
    mobile,
    desktop,
    mobilePct: total ? Math.round((mobile / total) * 100) : 0,
    desktopPct: total ? Math.round((desktop / total) * 100) : 0,
  }
})

function pctRate(part, total) {
  const t = Number(total || 0)
  if (!t) return '0 %'
  return `${Math.round((Number(part || 0) / t) * 100)} %`
}

function deltaBadge(val) {
  const n = Number(val || 0)
  if (n > 0) return { text: `+${n} %`, cls: 'bg-brand-limeSoft text-brand-ink' }
  if (n < 0) return { text: `${n} %`, cls: 'bg-brand-pinkSoft text-brand-pinkHover' }
  return { text: '0 %', cls: 'bg-slate-100 text-slate-600' }
}

function barHeight(item) {
  const val = Number(item.views ?? 0)
  return `${Math.max(4, Math.round((val / maxDailyViews.value) * 100))}%`
}

function exportCsv() {
  const lines = [
    ['Section', 'Libellé', 'Valeur 1', 'Valeur 2', 'Valeur 3'],
    ['KPI', 'Vues totales', stats.value.totalViews, `${stats.value.deltas.totalViews}%`, ''],
    ['KPI', 'Clics actions', stats.value.totalClicks, `${stats.value.deltas.totalClicks}%`, ''],
    ['KPI', 'Vues fiches recruteurs', stats.value.recruiterViews, `${stats.value.deltas.recruiterViews}%`, ''],
    ['KPI', 'Vues guides/articles', stats.value.articlesViews, `${stats.value.deltas.articlesViews}%`, ''],
    ...stats.value.recruiterLeaderboard.map((r) => [
      'Colibri',
      r.name,
      `${r.views} vues`,
      `${r.phoneClicks} tel / ${r.messageClicks} msg`,
      `${r.contactRequests} demandes`,
    ]),
    ...stats.value.territoryDemands.map((t) => ['Territoire demandé', t.territory, t.count, '', '']),
    ...stats.value.sources.map((s) => ['Source', s.source, s.count, '', '']),
    ...stats.value.topPages.map((p) => ['Top Page', p.path, p.views, '', '']),
  ]
  const csv = '\uFEFF' + lines.map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `stats-rezolibri-${days.value}j.csv`
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-extrabold text-brand-navy">Cockpit Audience &amp; Acquisition</h2>
        <p class="text-xs font-semibold text-slate-500">
          Entonnoirs, performance par Colibri, radar territoires et sources SEO / GEO sans cookie
        </p>
      </div>

      <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
        <div class="w-full sm:w-52">
          <RzSelect v-model="days" :options="periodOptions" placeholder="" aria-label="Période des statistiques" />
        </div>
        <button type="button" class="btn-secondary min-h-[48px] justify-center shrink-0" @click="exportCsv">
          <Download class="w-4 h-4" />
          <span>Exporter CSV</span>
        </button>
      </div>
    </div>

    <p v-if="error" class="p-4 rounded-2xl bg-brand-pinkSoft text-brand-pinkHover text-sm font-bold">{{ error }}</p>

    <div v-if="loading" class="slash-card p-10 text-center text-slate-500 font-semibold">
      Chargement des statistiques...
    </div>

    <template v-else>
      <!-- 4 KPIs -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          v-for="kpi in [
            { label: 'Vues totales', val: stats.totalViews, delta: stats.deltas.totalViews, icon: Eye, bg: 'bg-brand-navy text-brand-lime' },
            { label: 'Clics d\'actions', val: stats.totalClicks, delta: stats.deltas.totalClicks, icon: MousePointerClick, bg: 'bg-brand-pinkSoft text-brand-pinkHover' },
            { label: 'Vues fiches Colibris', val: stats.recruiterViews, delta: stats.deltas.recruiterViews, icon: UserCheck, bg: 'bg-brand-soft text-brand-royal' },
            { label: 'Vues guides / articles', val: stats.articlesViews, delta: stats.deltas.articlesViews, icon: BookOpen, bg: 'bg-brand-lime text-brand-ink' },
          ]"
          :key="kpi.label"
          class="slash-card p-5 flex items-center justify-between gap-3"
        >
          <div class="flex items-center gap-3.5 min-w-0">
            <div class="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" :class="kpi.bg">
              <component :is="kpi.icon" class="w-6 h-6" />
            </div>
            <div class="min-w-0">
              <p class="text-[11px] font-bold uppercase text-slate-400 truncate">{{ kpi.label }}</p>
              <p class="text-3xl font-extrabold text-brand-navy">{{ kpi.val }}</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full text-xs font-extrabold shrink-0" :class="deltaBadge(kpi.delta).cls">
            {{ deltaBadge(kpi.delta).text }}
          </span>
        </div>
      </div>

      <!-- ENTONNOIRS DE CONVERSION -->
      <section class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div class="slash-card p-5 space-y-3 border-t-4 border-brand-lime">
          <div class="flex items-center justify-between gap-2">
            <h3 class="font-extrabold text-brand-navy flex items-center gap-2">
              <TrendingUp class="w-4 h-4 text-brand-pink" /> Futurs Colibris (N°1)
            </h3>
            <span class="px-2.5 py-0.5 rounded-full bg-brand-limeSoft text-brand-ink text-xs font-extrabold">
              {{ pctRate(stats.funnels.colibris.simulatorLeads, stats.funnels.colibris.simulatorViews) }} conv. simu
            </span>
          </div>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div class="p-3 rounded-xl bg-brand-cream"><p class="text-slate-500 font-semibold">Espace Recruteurs</p><p class="text-lg font-extrabold text-brand-navy">{{ stats.funnels.colibris.landingViews }}</p></div>
            <div class="p-3 rounded-xl bg-brand-cream"><p class="text-slate-500 font-semibold">Simulateur</p><p class="text-lg font-extrabold text-brand-navy">{{ stats.funnels.colibris.simulatorViews }}</p></div>
            <div class="p-3 rounded-xl bg-brand-cream"><p class="text-slate-500 font-semibold">Leads Simulateur</p><p class="text-lg font-extrabold text-brand-pink">{{ stats.funnels.colibris.simulatorLeads }}</p></div>
            <div class="p-3 rounded-xl bg-brand-cream"><p class="text-slate-500 font-semibold">Rejoindre réseau</p><p class="text-lg font-extrabold text-brand-navy">{{ stats.funnels.colibris.joinViews }}</p></div>
          </div>
        </div>

        <div class="slash-card p-5 space-y-3 border-t-4 border-brand-pink">
          <div class="flex items-center justify-between gap-2">
            <h3 class="font-extrabold text-brand-navy">Candidats &amp; Offres</h3>
            <span class="px-2.5 py-0.5 rounded-full bg-brand-pinkSoft text-brand-pinkHover text-xs font-extrabold">
              {{ pctRate(stats.funnels.candidates.offerClicks, stats.funnels.candidates.listViews) }} clics/liste
            </span>
          </div>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div class="p-3 rounded-xl bg-brand-cream"><p class="text-slate-500 font-semibold">Page /offres</p><p class="text-lg font-extrabold text-brand-navy">{{ stats.funnels.candidates.listViews }}</p></div>
            <div class="p-3 rounded-xl bg-brand-cream"><p class="text-slate-500 font-semibold">Fiches offres</p><p class="text-lg font-extrabold text-brand-navy">{{ stats.funnels.candidates.detailViews }}</p></div>
            <div class="p-3 rounded-xl bg-brand-cream"><p class="text-slate-500 font-semibold">Clics sur offres</p><p class="text-lg font-extrabold text-brand-pink">{{ stats.funnels.candidates.offerClicks }}</p></div>
            <div class="p-3 rounded-xl bg-brand-cream"><p class="text-slate-500 font-semibold">Page Dépôt CV</p><p class="text-lg font-extrabold text-brand-navy">{{ stats.funnels.candidates.cvViews }}</p></div>
          </div>
        </div>

        <div class="slash-card p-5 space-y-3 border-t-4 border-brand-royal">
          <div class="flex items-center justify-between gap-2">
            <h3 class="font-extrabold text-brand-navy">Entreprises (B2B)</h3>
            <span class="px-2.5 py-0.5 rounded-full bg-brand-soft text-brand-navy text-xs font-extrabold">
              {{ stats.funnels.enterprises.contactRequests }} demandes
            </span>
          </div>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div class="p-3 rounded-xl bg-brand-cream"><p class="text-slate-500 font-semibold">Espace Entreprises</p><p class="text-lg font-extrabold text-brand-navy">{{ stats.funnels.enterprises.spaceViews }}</p></div>
            <div class="p-3 rounded-xl bg-brand-cream"><p class="text-slate-500 font-semibold">Nos Solutions RH</p><p class="text-lg font-extrabold text-brand-navy">{{ stats.funnels.enterprises.solutionsViews }}</p></div>
            <div class="col-span-2 p-3 rounded-xl bg-brand-cream flex items-center justify-between">
              <span class="text-slate-500 font-semibold">Messages &amp; rappels enregistrés</span>
              <span class="text-lg font-extrabold text-brand-pink">{{ stats.funnels.enterprises.contactRequests }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- COURBE QUOTIDIENNE -->
      <section class="slash-card p-6 space-y-4">
        <div class="flex items-center gap-2.5">
          <BarChart3 class="w-5 h-5 text-brand-pink" />
          <h3 class="text-lg font-extrabold text-brand-navy">Évolution des vues ({{ stats.dailyViews.length }} derniers jours)</h3>
        </div>
        <div class="overflow-x-auto pb-2">
          <div class="h-48 flex items-end gap-1.5 pt-8 pb-2 border-b border-brand-lavender/35 min-w-[480px]">
            <div
              v-for="item in stats.dailyViews"
              :key="item.day"
              class="flex-1 min-w-[16px] flex flex-col items-center justify-end gap-1 h-full group"
            >
              <span class="text-[10px] font-extrabold text-brand-navy opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                {{ item.views }}
              </span>
              <div
                class="w-full max-w-[28px] rounded-t-lg transition-all"
                :class="item.views > 0 ? 'bg-gradient-to-t from-brand-navy to-brand-pink' : 'bg-slate-200/70'"
                :style="{ height: barHeight(item) }"
              />
            </div>
          </div>
          <div class="flex justify-between text-[10px] font-bold text-slate-400 pt-1.5 min-w-[480px]">
            <span>{{ stats.dailyViews[0]?.label }}</span>
            <span>{{ stats.dailyViews[Math.floor(stats.dailyViews.length / 2)]?.label }}</span>
            <span>{{ stats.dailyViews[stats.dailyViews.length - 1]?.label }}</span>
          </div>
        </div>
      </section>

      <!-- PERFORMANCE PAR COLIBRI -->
      <section class="slash-card p-6 space-y-4">
        <h3 class="text-lg font-extrabold text-brand-navy">Performance par Manager de carrières</h3>
        <div class="md:hidden space-y-2.5">
          <div v-for="r in stats.recruiterLeaderboard" :key="r.id" class="p-3.5 rounded-2xl bg-brand-cream border border-brand-lavender/35 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="font-extrabold text-brand-navy text-sm">{{ r.name }}</span>
              <span class="px-2.5 py-0.5 rounded-full bg-brand-navy text-white text-xs font-extrabold">{{ r.views }} vues</span>
            </div>
            <div class="grid grid-cols-3 gap-2 text-center text-xs">
              <div class="p-2 rounded-xl bg-white"><p class="text-slate-400 font-bold">Tél</p><p class="font-extrabold text-brand-navy">{{ r.phoneClicks }}</p></div>
              <div class="p-2 rounded-xl bg-white"><p class="text-slate-400 font-bold">Form</p><p class="font-extrabold text-brand-navy">{{ r.messageClicks }}</p></div>
              <div class="p-2 rounded-xl bg-white"><p class="text-slate-400 font-bold">Demandes</p><p class="font-extrabold text-brand-pink">{{ r.contactRequests }}</p></div>
            </div>
          </div>
        </div>
        <div class="hidden md:block overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="text-left text-xs uppercase text-slate-400 border-b border-brand-lavender/35">
                <th class="pb-2">Manager</th>
                <th class="pb-2">Secteur</th>
                <th class="pb-2 text-right">Vues fiche</th>
                <th class="pb-2 text-right">Clics tél</th>
                <th class="pb-2 text-right">Clics message</th>
                <th class="pb-2 text-right">Demandes D1</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-brand-soft">
              <tr v-for="r in stats.recruiterLeaderboard" :key="r.id">
                <td class="py-2.5 font-extrabold text-brand-navy">{{ r.name }}</td>
                <td class="py-2.5 text-xs text-slate-500">{{ r.zone || '—' }}</td>
                <td class="py-2.5 text-right font-extrabold text-brand-royal">{{ r.views }}</td>
                <td class="py-2.5 text-right font-bold text-slate-700">{{ r.phoneClicks }}</td>
                <td class="py-2.5 text-right font-bold text-slate-700">{{ r.messageClicks }}</td>
                <td class="py-2.5 text-right font-extrabold text-brand-pink">{{ r.contactRequests }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- RADAR TERRITOIRES + SOURCES SEO/GEO + APPAREILS & RÉGIONS -->
      <section class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="slash-card p-6 space-y-4">
          <h3 class="text-lg font-extrabold text-brand-navy flex items-center gap-2">
            <Compass class="w-5 h-5 text-brand-pink" /> Territoires à conquérir
          </h3>
          <p class="text-xs text-slate-500">Départements cliqués sans Colibri sur la carte ou recherchés sans résultat.</p>
          <ul v-if="stats.territoryDemands.length" class="space-y-2 text-sm">
            <li v-for="t in stats.territoryDemands" :key="t.territory" class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-brand-cream">
              <span class="font-bold text-brand-navy truncate">{{ t.territory }}</span>
              <span class="px-2.5 py-0.5 rounded-full bg-brand-pinkSoft text-brand-pinkHover text-xs font-extrabold shrink-0">{{ t.count }}</span>
            </li>
          </ul>
          <p v-else class="text-sm text-slate-400">Aucune demande sur zone vide pour le moment.</p>
        </div>

        <div class="slash-card p-6 space-y-4">
          <h3 class="text-lg font-extrabold text-brand-navy flex items-center gap-2">
            <Globe class="w-5 h-5 text-brand-royal" /> Sources SEO / GEO
          </h3>
          <ul v-if="stats.sources.length" class="space-y-2 text-sm">
            <li v-for="s in stats.sources" :key="s.source" class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-brand-cream">
              <span class="font-bold text-brand-navy">{{ s.source }}</span>
              <span class="font-extrabold text-brand-royal">{{ s.count }}</span>
            </li>
          </ul>
          <p v-else class="text-sm text-slate-400">Pas encore de sources enregistrées.</p>
        </div>

        <div class="slash-card p-6 space-y-4">
          <h3 class="text-lg font-extrabold text-brand-navy flex items-center gap-2">
            <MapPin class="w-5 h-5 text-brand-pink" /> Appareils &amp; Régions
          </h3>
          <div class="grid grid-cols-2 gap-2.5 text-xs">
            <div class="p-3 rounded-xl bg-brand-cream flex items-center gap-2">
              <Smartphone class="w-4 h-4 text-brand-pink shrink-0" />
              <div><p class="text-slate-500 font-semibold">Mobile</p><p class="text-base font-extrabold text-brand-navy">{{ deviceSummary.mobilePct }} % ({{ deviceSummary.mobile }})</p></div>
            </div>
            <div class="p-3 rounded-xl bg-brand-cream flex items-center gap-2">
              <Monitor class="w-4 h-4 text-brand-royal shrink-0" />
              <div><p class="text-slate-500 font-semibold">Desktop</p><p class="text-base font-extrabold text-brand-navy">{{ deviceSummary.desktopPct }} % ({{ deviceSummary.desktop }})</p></div>
            </div>
          </div>
          <ul v-if="stats.regions.length" class="space-y-1.5 text-xs pt-1">
            <li v-for="reg in stats.regions" :key="reg.region" class="flex items-center justify-between gap-2 py-1.5 border-b border-brand-soft last:border-0">
              <span class="font-bold text-brand-navy truncate">{{ reg.region }}</span>
              <span class="font-extrabold text-brand-royal shrink-0">{{ reg.count }}</span>
            </li>
          </ul>
        </div>
      </section>

      <!-- TOP PAGES & RÉPARTITION DES CLICS -->
      <section class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="slash-card p-6 space-y-4">
          <h3 class="text-lg font-extrabold text-brand-navy">Top Pages</h3>
          <ul class="divide-y divide-brand-soft text-sm">
            <li v-for="row in stats.topPages" :key="row.path" class="py-2.5 flex items-center justify-between gap-3">
              <span class="font-semibold text-brand-navy truncate">{{ row.path }}</span>
              <span class="font-extrabold text-brand-royal shrink-0">{{ row.views }}</span>
            </li>
          </ul>
        </div>

        <div class="slash-card p-6 space-y-4">
          <h3 class="text-lg font-extrabold text-brand-navy">Répartition des clics</h3>
          <ul class="divide-y divide-brand-soft text-sm">
            <li v-for="item in clickRows" :key="item.key" class="py-2.5 flex items-center justify-between gap-3">
              <span class="font-semibold text-brand-navy">{{ item.label }}</span>
              <span class="font-extrabold text-brand-pink shrink-0">{{ item.count }}</span>
            </li>
          </ul>
        </div>
      </section>
    </template>
  </div>
</template>
