<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { Eye, MousePointerClick, UserCheck, BookOpen, BarChart3 } from 'lucide-vue-next'
import RzSelect from '../ui/RzSelect.vue'

const days = ref('30')
const loading = ref(false)
const error = ref('')
const stats = ref({
  totalViews: 0,
  totalClicks: 0,
  recruiterViews: 0,
  articleViews: 0,
  dailyViews: [],
  topPages: [],
  topRecruiters: [],
  clicksByType: {},
})

const periodOptions = [
  { label: '7 derniers jours', value: '7' },
  { label: '30 derniers jours', value: '30' },
  { label: '90 derniers jours', value: '90' },
]

const clickLabels = {
  click_phone: 'Clics téléphone',
  click_email: 'Clics e-mail',
  click_offer: 'Clics offres',
  form_submit: 'Envois formulaire',
}

async function loadStats() {
  loading.value = true
  error.value = ''
  try {
    const res = await fetch(`/api/admin/stats?days=${encodeURIComponent(days.value)}`)
    const data = await res.json()
    if (!res.ok || !data.ok) throw new Error(data.error || 'Chargement impossible')
    const payload = data.stats || data
    stats.value = {
      totalViews: payload.totalViews ?? 0,
      totalClicks: payload.totalClicks ?? 0,
      recruiterViews: payload.recruiterViews ?? 0,
      articleViews: payload.articleViews ?? 0,
      dailyViews: payload.dailyViews || [],
      topPages: payload.topPages || [],
      topRecruiters: payload.topRecruiters || [],
      clicksByType: payload.clicksByType || {},
    }
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

onMounted(loadStats)
watch(days, loadStats)

const last14Days = computed(() => stats.value.dailyViews.slice(-14))

const maxDailyViews = computed(() => {
  const max = Math.max(1, ...last14Days.value.map((d) => Number(d.views ?? d.count ?? 0)))
  return max
})

const clickRows = computed(() => {
  const raw = stats.value.clicksByType || {}
  return ['click_phone', 'click_email', 'click_offer', 'form_submit'].map((key) => ({
    key,
    label: clickLabels[key],
    count: Number(raw[key] ?? 0),
  }))
})

function barHeight(item) {
  const val = Number(item.views ?? item.count ?? 0)
  return `${Math.max(4, Math.round((val / maxDailyViews.value) * 100))}%`
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-extrabold text-brand-navy">Statistiques d'audience</h2>
        <p class="text-xs font-semibold text-slate-500">Suivi des vues et interactions sur la période sélectionnée</p>
      </div>

      <div class="w-full sm:w-56">
        <RzSelect
          v-model="days"
          :options="periodOptions"
          placeholder=""
          aria-label="Période des statistiques"
        />
      </div>
    </div>

    <p v-if="error" class="p-4 rounded-2xl bg-brand-pinkSoft text-brand-pinkHover text-sm font-bold">
      {{ error }}
    </p>

    <div v-if="loading" class="slash-card p-10 text-center text-slate-500 font-semibold">
      Calcul des statistiques...
    </div>

    <template v-else>
      <!-- 4 CARTES KPIs -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="slash-card p-5 flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-brand-navy text-brand-lime flex items-center justify-center shrink-0">
            <Eye class="w-6 h-6" />
          </div>
          <div>
            <p class="text-xs font-bold uppercase text-slate-500">Vues totales</p>
            <p class="text-2xl font-extrabold text-brand-navy">{{ stats.totalViews }}</p>
          </div>
        </div>

        <div class="slash-card p-5 flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-brand-pinkSoft text-brand-pinkHover flex items-center justify-center shrink-0">
            <MousePointerClick class="w-6 h-6" />
          </div>
          <div>
            <p class="text-xs font-bold uppercase text-slate-500">Clics d'actions</p>
            <p class="text-2xl font-extrabold text-brand-navy">{{ stats.totalClicks }}</p>
          </div>
        </div>

        <div class="slash-card p-5 flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-brand-soft text-brand-navy flex items-center justify-center shrink-0">
            <UserCheck class="w-6 h-6" />
          </div>
          <div>
            <p class="text-xs font-bold uppercase text-slate-500">Vues Fiches Recruteurs</p>
            <p class="text-2xl font-extrabold text-brand-navy">{{ stats.recruiterViews }}</p>
          </div>
        </div>

        <div class="slash-card p-5 flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-brand-lime text-brand-ink flex items-center justify-center shrink-0">
            <BookOpen class="w-6 h-6" />
          </div>
          <div>
            <p class="text-xs font-bold uppercase text-slate-500">Vues Guides/Articles</p>
            <p class="text-2xl font-extrabold text-brand-navy">{{ stats.articleViews }}</p>
          </div>
        </div>
      </div>

      <!-- GRAPHIQUE 14 DERNIERS JOURS -->
      <section class="slash-card p-6 space-y-4">
        <div class="flex items-center gap-2">
          <BarChart3 class="w-5 h-5 text-brand-pink" />
          <h3 class="text-lg font-extrabold text-brand-navy">Évolution des vues (14 derniers jours)</h3>
        </div>

        <div v-if="last14Days.length === 0" class="py-8 text-center text-sm text-slate-500">
          Aucune donnée journalière sur cette période.
        </div>

        <div v-else class="h-48 flex items-end gap-2 pt-6 border-b border-brand-lavender/40 pb-2 overflow-x-auto">
          <div
            v-for="item in last14Days"
            :key="item.date"
            class="flex-1 min-w-[20px] h-full flex flex-col justify-end items-center gap-1.5 group"
          >
            <span class="text-[11px] font-extrabold text-brand-navy opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
              {{ item.views ?? item.count ?? 0 }}
            </span>
            <div
              class="w-full max-w-[32px] rounded-t-xl bg-gradient-to-t from-brand-navy to-brand-pink transition-all duration-300"
              :style="{ height: barHeight(item) }"
              :title="`${item.date} : ${item.views ?? item.count ?? 0} vues`"
            />
            <span class="text-[10px] font-semibold text-slate-500 truncate max-w-full">
              {{ (item.date || '').slice(5) }}
            </span>
          </div>
        </div>
      </section>

      <!-- TABLEAUX -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- TOP PAGES -->
        <section class="slash-card p-6 space-y-4">
          <h3 class="text-lg font-extrabold text-brand-navy">Top Pages</h3>
          <div class="md:hidden space-y-2.5">
            <div
              v-for="row in stats.topPages"
              :key="`m-${row.path || row.page}`"
              class="p-3 rounded-2xl bg-brand-cream border border-brand-soft flex items-center justify-between gap-3 text-sm"
            >
              <span class="font-semibold text-brand-ink truncate min-w-0 flex-1">{{ row.path || row.page }}</span>
              <span class="font-extrabold text-brand-navy shrink-0">{{ row.views ?? row.count ?? 0 }}</span>
            </div>
            <p v-if="stats.topPages.length === 0" class="py-4 text-center text-xs text-slate-500">Aucune donnée</p>
          </div>
          <div class="hidden md:block overflow-x-auto">
            <table class="hidden md:table w-full text-sm">
              <thead>
                <tr class="text-left text-xs uppercase text-slate-500 border-b border-brand-lavender/35">
                  <th class="pb-2">Page</th>
                  <th class="pb-2 text-right">Vues</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-brand-soft">
                <tr v-for="row in stats.topPages" :key="row.path || row.page">
                  <td class="py-2.5 font-semibold text-brand-ink truncate max-w-[180px]">
                    {{ row.path || row.page }}
                  </td>
                  <td class="py-2.5 text-right font-extrabold text-brand-navy">
                    {{ row.views ?? row.count ?? 0 }}
                  </td>
                </tr>
                <tr v-if="stats.topPages.length === 0">
                  <td colspan="2" class="py-4 text-center text-xs text-slate-500">Aucune donnée</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- TOP RECRUTEURS -->
        <section class="slash-card p-6 space-y-4">
          <h3 class="text-lg font-extrabold text-brand-navy">Top Recruteurs</h3>
          <div class="md:hidden space-y-2.5">
            <div
              v-for="row in stats.topRecruiters"
              :key="`m-${row.id || row.name}`"
              class="p-3 rounded-2xl bg-brand-cream border border-brand-soft flex items-center justify-between gap-3 text-sm"
            >
              <span class="font-semibold text-brand-ink truncate min-w-0 flex-1">{{ row.name || row.label || row.id }}</span>
              <span class="font-extrabold text-brand-navy shrink-0">{{ row.views ?? row.count ?? 0 }}</span>
            </div>
            <p v-if="stats.topRecruiters.length === 0" class="py-4 text-center text-xs text-slate-500">Aucune donnée</p>
          </div>
          <div class="hidden md:block overflow-x-auto">
            <table class="hidden md:table w-full text-sm">
              <thead>
                <tr class="text-left text-xs uppercase text-slate-500 border-b border-brand-lavender/35">
                  <th class="pb-2">Manager</th>
                  <th class="pb-2 text-right">Vues</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-brand-soft">
                <tr v-for="row in stats.topRecruiters" :key="row.id || row.name">
                  <td class="py-2.5 font-semibold text-brand-ink truncate max-w-[180px]">
                    {{ row.name || row.label || row.id }}
                  </td>
                  <td class="py-2.5 text-right font-extrabold text-brand-navy">
                    {{ row.views ?? row.count ?? 0 }}
                  </td>
                </tr>
                <tr v-if="stats.topRecruiters.length === 0">
                  <td colspan="2" class="py-4 text-center text-xs text-slate-500">Aucune donnée</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- RÉPARTITION DES CLICS -->
        <section class="slash-card p-6 space-y-4">
          <h3 class="text-lg font-extrabold text-brand-navy">Répartition des clics</h3>
          <div class="md:hidden space-y-2.5">
            <div
              v-for="row in clickRows"
              :key="`m-${row.key}`"
              class="p-3 rounded-2xl bg-brand-cream border border-brand-soft flex items-center justify-between gap-3 text-sm"
            >
              <span class="font-semibold text-brand-ink">{{ row.label }}</span>
              <span class="font-extrabold text-brand-pink shrink-0">{{ row.count }}</span>
            </div>
          </div>
          <div class="hidden md:block overflow-x-auto">
            <table class="hidden md:table w-full text-sm">
              <thead>
                <tr class="text-left text-xs uppercase text-slate-500 border-b border-brand-lavender/35">
                  <th class="pb-2">Action</th>
                  <th class="pb-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-brand-soft">
                <tr v-for="row in clickRows" :key="row.key">
                  <td class="py-2.5 font-semibold text-brand-ink">{{ row.label }}</td>
                  <td class="py-2.5 text-right font-extrabold text-brand-pink">{{ row.count }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>
