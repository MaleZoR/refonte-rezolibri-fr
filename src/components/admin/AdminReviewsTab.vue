<script setup>
import { ref, computed, onMounted } from 'vue'
import { Check, XCircle, Trash2, Star, MessageSquareQuote } from 'lucide-vue-next'
import RzSelect from '../ui/RzSelect.vue'
import RzConfirmModal from '../ui/RzConfirmModal.vue'

const reviews = ref([])
const loading = ref(false)
const error = ref('')
const statusFilter = ref('')
const pendingDelete = ref(null)

const statusOptions = [
  { label: 'En attente', value: 'pending' },
  { label: 'Validés', value: 'approved' },
  { label: 'Rejetés', value: 'rejected' },
]

const statusMeta = {
  pending: { label: 'En attente', classes: 'bg-brand-soft text-brand-navy' },
  approved: { label: 'Validé', classes: 'bg-brand-lime text-brand-ink' },
  rejected: { label: 'Rejeté', classes: 'bg-brand-pinkSoft text-brand-pinkHover' },
}

const filteredReviews = computed(() => {
  if (!statusFilter.value) return reviews.value
  return reviews.value.filter((r) => r.status === statusFilter.value)
})

async function loadReviews() {
  loading.value = true
  error.value = ''
  try {
    const res = await fetch('/api/admin/reviews')
    const data = await res.json()
    if (!res.ok || !data.ok) throw new Error(data.error || 'Chargement impossible')
    reviews.value = data.reviews || data.items || []
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

onMounted(loadReviews)

async function updateStatus(review, status) {
  error.value = ''
  try {
    const res = await fetch('/api/admin/reviews', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: review.id, status }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Mise à jour impossible')
    review.status = status
  } catch (err) {
    error.value = err.message
  }
}

async function confirmDelete() {
  if (!pendingDelete.value) return
  const id = pendingDelete.value.id
  pendingDelete.value = null
  try {
    const res = await fetch(`/api/admin/reviews?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Suppression impossible')
    await loadReviews()
  } catch (err) {
    error.value = err.message
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-extrabold text-brand-navy">Modération des avis</h2>
        <p class="text-xs font-semibold text-slate-500">{{ filteredReviews.length }} avis affiché(s)</p>
      </div>

      <div class="w-full sm:w-64">
        <RzSelect
          v-model="statusFilter"
          :options="statusOptions"
          placeholder="Tous les statuts"
          aria-label="Filtrer par statut"
        />
      </div>
    </div>

    <p v-if="error" class="p-4 rounded-2xl bg-brand-pinkSoft text-brand-pinkHover text-sm font-bold">
      {{ error }}
    </p>

    <div v-if="loading" class="slash-card p-10 text-center text-slate-500 font-semibold">
      Chargement des avis...
    </div>

    <div v-else-if="filteredReviews.length === 0" class="slash-card p-10 text-center space-y-2">
      <MessageSquareQuote class="w-10 h-10 text-brand-lavender mx-auto" />
      <p class="font-bold text-brand-navy">Aucun avis dans cette file</p>
      <p class="text-sm text-slate-500">Modifiez le filtre de statut pour voir les autres témoignages.</p>
    </div>

    <div v-else class="grid grid-cols-1 gap-4">
      <article
        v-for="review in filteredReviews"
        :key="review.id"
        class="slash-card p-5 space-y-4"
      >
        <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-lg font-extrabold text-brand-navy">{{ review.author }}</h3>
              <span
                class="px-2.5 py-0.5 rounded-full text-xs font-extrabold"
                :class="(statusMeta[review.status] || statusMeta.pending).classes"
              >
                {{ (statusMeta[review.status] || statusMeta.pending).label }}
              </span>
              <span v-if="review.audience" class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-cream border border-brand-lavender/50 text-brand-navy">
                {{ review.audience }}
              </span>
            </div>

            <p class="text-xs font-semibold text-slate-500">
              <span v-if="review.role">{{ review.role }}</span>
              <span v-if="review.role && (review.createdAt || review.date)"> · </span>
              <span v-if="review.createdAt || review.date">{{ review.createdAt || review.date }}</span>
            </p>
          </div>

          <div class="flex items-center gap-1 shrink-0" :aria-label="`Note ${review.rating || 5} sur 5`">
            <Star
              v-for="n in 5"
              :key="n"
              class="w-4 h-4"
              :class="n <= (Number(review.rating) || 0) ? 'text-brand-pink fill-brand-pink' : 'text-brand-lavender/40'"
            />
          </div>
        </div>

        <p class="text-sm text-brand-ink leading-relaxed bg-brand-cream p-4 rounded-2xl border border-brand-lavender/30">
          {{ review.comment }}
        </p>

        <div class="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            class="px-4 min-h-[44px] flex-1 sm:flex-initial justify-center rounded-full bg-brand-lime text-brand-ink font-extrabold text-xs inline-flex items-center gap-1.5 hover:bg-brand-limeHover transition-colors"
            @click="updateStatus(review, 'approved')"
          >
            <Check class="w-4 h-4" />
            <span>Valider</span>
          </button>
          <button
            type="button"
            class="px-4 min-h-[44px] flex-1 sm:flex-initial justify-center rounded-full bg-brand-soft text-brand-navy font-bold text-xs inline-flex items-center gap-1.5 hover:bg-brand-navy hover:text-white transition-colors"
            @click="updateStatus(review, 'rejected')"
          >
            <XCircle class="w-4 h-4" />
            <span>Rejeter</span>
          </button>
          <button
            type="button"
            class="px-4 min-h-[44px] flex-1 sm:flex-initial justify-center rounded-full bg-brand-pinkSoft text-brand-pinkHover font-bold text-xs inline-flex items-center gap-1.5 hover:bg-brand-pink hover:text-white transition-colors"
            @click="pendingDelete = review"
          >
            <Trash2 class="w-4 h-4" />
            <span>Supprimer</span>
          </button>
        </div>
      </article>
    </div>

    <RzConfirmModal
      :open="Boolean(pendingDelete)"
      title="Supprimer cet avis ?"
      :message="`L'avis de &quot;${pendingDelete?.author || ''}&quot; sera définitivement supprimé.`"
      confirm-label="Supprimer"
      @cancel="pendingDelete = null"
      @confirm="confirmDelete"
    />
  </div>
</template>
