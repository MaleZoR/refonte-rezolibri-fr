<script setup>
import { ref, computed, onMounted } from 'vue'
import { Plus, Pencil, Trash2, LogOut, Eye, EyeOff, Lock } from 'lucide-vue-next'
import AdminRecruiterForm from '../components/AdminRecruiterForm.vue'
import AdminArticlesTab from '../components/admin/AdminArticlesTab.vue'
import AdminTaxonomiesTab from '../components/admin/AdminTaxonomiesTab.vue'
import AdminTeamTab from '../components/admin/AdminTeamTab.vue'
import AdminReviewsTab from '../components/admin/AdminReviewsTab.vue'
import AdminStatsTab from '../components/admin/AdminStatsTab.vue'
import AdminSimulatorTab from '../components/admin/AdminSimulatorTab.vue'
import RzConfirmModal from '../components/ui/RzConfirmModal.vue'

const authenticated = ref(false)
const checking = ref(true)
const password = ref('')
const loginError = ref('')
const loggingIn = ref(false)

const activeTab = ref('recruiters')
const tabs = [
  { id: 'recruiters', label: 'Recruteurs' },
  { id: 'articles', label: 'Articles' },
  { id: 'taxonomies', label: 'Localisations & Domaines' },
  { id: 'team', label: 'Équipe' },
  { id: 'reviews', label: 'Avis' },
  { id: 'stats', label: 'Statistiques' },
  { id: 'simulator', label: 'Simulateur' },
]

const recruiters = ref([])
const loading = ref(false)
const search = ref('')
const modalOpen = ref(false)
const editingRecruiter = ref(null)
const pendingDelete = ref(null)

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return recruiters.value
  return recruiters.value.filter(
    (r) => r.name.toLowerCase().includes(q) || r.zone.toLowerCase().includes(q)
  )
})

async function loadRecruiters() {
  loading.value = true
  try {
    const res = await fetch('/api/admin/recruiters')
    const data = await res.json()
    if (res.ok && data.ok) recruiters.value = data.recruiters || []
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  try {
    const res = await fetch('/api/admin/auth')
    const data = await res.json()
    authenticated.value = Boolean(data.authenticated)
    if (authenticated.value) await loadRecruiters()
  } finally {
    checking.value = false
  }
})

async function handleLogin() {
  loginError.value = ''
  loggingIn.value = true
  try {
    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: password.value }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Connexion refusée')
    authenticated.value = true
    password.value = ''
    await loadRecruiters()
  } catch (e) {
    loginError.value = e.message
  } finally {
    loggingIn.value = false
  }
}

async function logout() {
  await fetch('/api/admin/auth', { method: 'DELETE' })
  authenticated.value = false
  recruiters.value = []
}

function openCreate() {
  editingRecruiter.value = null
  modalOpen.value = true
}

function openEdit(rec) {
  editingRecruiter.value = rec
  modalOpen.value = true
}

async function toggleActive(rec) {
  await fetch('/api/admin/recruiters', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...rec, active: !rec.active }),
  })
  await loadRecruiters()
}

async function confirmDeleteRecruiter() {
  if (!pendingDelete.value) return
  const id = pendingDelete.value.id
  pendingDelete.value = null
  await fetch(`/api/admin/recruiters?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
  await loadRecruiters()
}
</script>

<template>
  <div class="min-h-screen min-h-dvh bg-brand-cream pt-32 pb-20">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div v-if="checking" class="text-center py-20 text-slate-500 font-semibold">Vérification de session...</div>

      <!-- CONNEXION -->
      <div v-else-if="!authenticated" class="max-w-md mx-auto slash-card p-8 space-y-6">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-2xl bg-brand-navy text-brand-lime flex items-center justify-center">
            <Lock class="w-6 h-6" />
          </div>
          <div>
            <h1 class="text-2xl font-extrabold text-brand-navy">Back-Office Rézolibri</h1>
            <p class="text-xs font-semibold text-slate-500">Administration Marketing &amp; Réseau</p>
          </div>
        </div>

        <form class="space-y-4" @submit.prevent="handleLogin">
          <div>
            <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Mot de passe administrateur</label>
            <input
              v-model="password"
              type="password"
              required
              autocomplete="current-password"
              class="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 text-base sm:text-sm slash-input"
            />
          </div>
          <p v-if="loginError" class="text-sm font-bold text-red-600">{{ loginError }}</p>
          <button type="submit" :disabled="loggingIn" class="btn-primary w-full justify-center">
            {{ loggingIn ? 'Connexion...' : 'Accéder au back-office' }}
          </button>
        </form>
      </div>

      <!-- HUB 6 ONGLETS -->
      <div v-else class="space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span class="section-tag mb-2">Espace d'administration</span>
            <h1 class="text-3xl font-extrabold text-brand-navy">Back-Office Marketing — Pilotage Rézolibri</h1>
          </div>
          <button type="button" class="btn-secondary self-start" @click="logout">
            <LogOut class="w-4 h-4" />
            <span>Déconnexion</span>
          </button>
        </div>

        <div class="flex overflow-x-auto sm:flex-wrap gap-2 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 border-b border-brand-lavender/40">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            class="shrink-0 whitespace-nowrap min-h-[48px] px-5 py-2 rounded-full text-sm font-bold transition-all"
            :class="activeTab === tab.id ? 'bg-brand-navy text-white shadow-md' : 'bg-white text-brand-navy border border-brand-lavender/50 hover:bg-brand-soft'"
            @click="activeTab = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>

        <!-- ONGLET RECRUTEURS -->
        <div v-if="activeTab === 'recruiters'" class="space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <input
              v-model="search"
              type="search"
              inputmode="search"
              enterkeyhint="search"
              autocomplete="off"
              placeholder="Rechercher par nom ou zone..."
              class="w-full sm:w-80 min-h-[48px] px-4 rounded-xl border border-slate-300 bg-white text-base sm:text-sm slash-input"
            />
            <button type="button" class="btn-primary" @click="openCreate">
              <Plus class="w-4 h-4" />
              <span>Nouveau manager</span>
            </button>
          </div>

          <div v-if="loading" class="text-center py-12 text-slate-500">Chargement des données...</div>

          <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <article
              v-for="rec in filtered"
              :key="rec.id"
              class="slash-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              :class="{ 'opacity-60': !rec.active }"
            >
              <div class="flex items-center gap-4 min-w-0">
                <img
                  v-if="rec.photo"
                  :src="rec.photo"
                  :alt="rec.name"
                  class="w-16 h-16 rounded-full object-cover object-top shrink-0"
                />
                <div v-else class="w-16 h-16 rounded-full bg-brand-navy text-white font-extrabold flex items-center justify-center shrink-0">
                  {{ rec.name.slice(0, 2).toUpperCase() }}
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-2">
                    <h2 class="font-extrabold text-brand-navy truncate">{{ rec.name }}</h2>
                    <span
                      class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase"
                      :class="rec.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'"
                    >
                      {{ rec.active ? 'Actif' : 'Masqué' }}
                    </span>
                  </div>
                  <p class="text-xs font-semibold text-brand-pink truncate">{{ rec.zone }}</p>
                  <p class="text-xs text-slate-500 truncate">{{ rec.predilection || 'Multi-secteurs' }}</p>
                </div>
              </div>

              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  :title="rec.active ? 'Masquer' : 'Activer'"
                  class="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-brand-soft hover:bg-brand-lavender/40 text-brand-navy flex items-center justify-center transition-colors"
                  @click="toggleActive(rec)"
                >
                  <Eye v-if="rec.active" class="w-4 h-4" />
                  <EyeOff v-else class="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Modifier"
                  class="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-brand-soft hover:bg-brand-navy hover:text-white text-brand-navy flex items-center justify-center transition-colors"
                  @click="openEdit(rec)"
                >
                  <Pencil class="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Supprimer"
                  class="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-brand-pinkSoft hover:bg-brand-pink hover:text-white text-brand-pinkHover flex items-center justify-center transition-colors"
                  @click="pendingDelete = rec"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
              </div>
            </article>
          </div>
        </div>

        <AdminArticlesTab v-else-if="activeTab === 'articles'" />
        <AdminTaxonomiesTab v-else-if="activeTab === 'taxonomies'" />
        <AdminTeamTab v-else-if="activeTab === 'team'" />
        <AdminReviewsTab v-else-if="activeTab === 'reviews'" />
        <AdminStatsTab v-else-if="activeTab === 'stats'" />
        <AdminSimulatorTab v-else-if="activeTab === 'simulator'" />
      </div>
    </div>

    <AdminRecruiterForm
      :open="modalOpen"
      :recruiter="editingRecruiter"
      :recruiters="recruiters"
      @close="modalOpen = false"
      @saved="loadRecruiters"
    />

    <RzConfirmModal
      :open="Boolean(pendingDelete)"
      title="Supprimer ce manager ?"
      :message="`Voulez-vous vraiment supprimer définitivement ${pendingDelete?.name || ''} ?`"
      confirm-label="Supprimer"
      @cancel="pendingDelete = null"
      @confirm="confirmDeleteRecruiter"
    />
  </div>
</template>
