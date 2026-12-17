<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Plus, Trash2, Briefcase } from 'lucide-vue-next'
import RzCheckbox from '../ui/RzCheckbox.vue'
import RzConfirmModal from '../ui/RzConfirmModal.vue'

const domains = ref([])
const loading = ref(false)
const error = ref('')
const pendingDelete = ref(null)

const newDomain = reactive({ label: '', saving: false })

function normalizeTaxonomies(data) {
  if (Array.isArray(data.domains)) {
    domains.value = data.domains || []
    return
  }
  const all = data.taxonomies || data.items || []
  domains.value = all.filter((item) => item.type === 'domain')
}

async function loadTaxonomies() {
  loading.value = true
  error.value = ''
  try {
    const res = await fetch('/api/admin/taxonomies')
    const data = await res.json()
    if (!res.ok || !data.ok) throw new Error(data.error || 'Chargement impossible')
    normalizeTaxonomies(data)
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

onMounted(loadTaxonomies)

async function addDomain() {
  if (!newDomain.label.trim()) return
  newDomain.saving = true
  error.value = ''
  try {
    const res = await fetch('/api/admin/taxonomies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'domain',
        label: newDomain.label.trim(),
        active: true,
      }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Ajout impossible')
    newDomain.label = ''
    await loadTaxonomies()
  } catch (err) {
    error.value = err.message
  } finally {
    newDomain.saving = false
  }
}

async function toggleActive(item, nextActive) {
  const prev = item.active
  item.active = nextActive
  error.value = ''
  try {
    const res = await fetch('/api/admin/taxonomies', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...item, active: nextActive }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Mise à jour impossible')
  } catch (err) {
    item.active = prev
    error.value = err.message
  }
}

async function confirmDelete() {
  if (!pendingDelete.value) return
  const id = pendingDelete.value.id
  pendingDelete.value = null
  try {
    const res = await fetch(`/api/admin/taxonomies?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Suppression impossible')
    await loadTaxonomies()
  } catch (err) {
    error.value = err.message
  }
}
</script>

<template>
  <div class="space-y-6">
    <p v-if="error" class="p-4 rounded-2xl bg-brand-pinkSoft text-brand-pinkHover text-sm font-bold">
      {{ error }}
    </p>

    <div v-if="loading" class="slash-card p-10 text-center text-slate-500 font-semibold">
      Chargement des domaines...
    </div>

    <div v-else>
      <!-- DOMAINES D'ACTIVITÉ -->
      <section class="slash-card p-6 space-y-5">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-2xl bg-brand-pinkSoft text-brand-pinkHover flex items-center justify-center shrink-0">
            <Briefcase class="w-5 h-5" />
          </div>
          <div>
            <h2 class="text-xl font-extrabold text-brand-navy">Domaines d'activité</h2>
            <p class="text-xs font-semibold text-slate-500">
              {{ domains.length }} domaine(s) configuré(s) · Les 101 départements français sont actifs automatiquement.
            </p>
          </div>
        </div>

        <form class="flex flex-col sm:flex-row gap-2.5" @submit.prevent="addDomain">
          <input
            v-model="newDomain.label"
            required
            type="text"
            autocomplete="off"
            placeholder="Ex : BTP & Construction"
            class="flex-1 min-h-[48px] px-3.5 rounded-xl bg-brand-cream border border-brand-lavender/50 text-base sm:text-sm slash-input"
          />
          <button type="submit" :disabled="newDomain.saving" class="btn-primary px-4 min-h-[48px] shrink-0 justify-center">
            <Plus class="w-4 h-4" />
            <span>Ajouter</span>
          </button>
        </form>

        <ul class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <li
            v-for="domain in domains"
            :key="domain.id"
            class="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-brand-cream border border-brand-lavender/35"
          >
            <span class="min-w-0 flex-1 text-sm font-bold text-brand-navy truncate">{{ domain.label }}</span>

            <div class="flex items-center gap-3 shrink-0">
              <RzCheckbox
                :model-value="Boolean(domain.active)"
                variant="switch"
                :label="domain.active ? 'Actif' : 'Masqué'"
                @update:model-value="(val) => toggleActive(domain, val)"
              />
              <button
                type="button"
                aria-label="Supprimer le domaine"
                class="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-brand-pinkSoft text-brand-pinkHover flex items-center justify-center hover:bg-brand-pink hover:text-white transition-colors"
                @click="pendingDelete = domain"
              >
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </li>
          <li v-if="domains.length === 0" class="md:col-span-2 text-center py-6 text-sm text-slate-500">
            Aucun domaine enregistré.
          </li>
        </ul>
      </section>
    </div>

    <RzConfirmModal
      :open="Boolean(pendingDelete)"
      title="Supprimer ce domaine ?"
      :message="`L'élément &quot;${pendingDelete?.label || ''}&quot; sera définitivement supprimé.`"
      confirm-label="Supprimer"
      @cancel="pendingDelete = null"
      @confirm="confirmDelete"
    />
  </div>
</template>
