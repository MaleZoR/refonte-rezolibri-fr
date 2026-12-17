<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Plus, Pencil, Trash2, UploadCloud, X, Users, Linkedin } from 'lucide-vue-next'
import RzCheckbox from '../ui/RzCheckbox.vue'
import RzConfirmModal from '../ui/RzConfirmModal.vue'

const members = ref([])
const loading = ref(false)
const error = ref('')

const modalOpen = ref(false)
const saving = ref(false)
const uploading = ref(false)
const formError = ref('')
const pendingDelete = ref(null)

const form = reactive({
  id: '',
  name: '',
  role: '',
  bio: '',
  photo: '',
  linkedin: '',
  sortOrder: 0,
  active: true,
})

async function loadTeam() {
  loading.value = true
  error.value = ''
  try {
    const res = await fetch('/api/admin/team')
    const data = await res.json()
    if (!res.ok || !data.ok) throw new Error(data.error || 'Chargement impossible')
    members.value = data.team || data.members || data.items || []
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

onMounted(loadTeam)

function resetForm(member = null) {
  formError.value = ''
  form.id = member?.id || ''
  form.name = member?.name || ''
  form.role = member?.role || ''
  form.bio = member?.bio || ''
  form.photo = member?.photo || ''
  form.linkedin = member?.linkedin || ''
  form.sortOrder = member?.sortOrder ?? 0
  form.active = member?.active ?? member?.visible ?? true
}

function openCreate() {
  resetForm(null)
  modalOpen.value = true
}

function openEdit(member) {
  resetForm(member)
  modalOpen.value = true
}

async function handleUpload(e) {
  const file = e.target.files?.[0]
  if (!file) return
  uploading.value = true
  formError.value = ''
  try {
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Upload échoué')
    form.photo = data.url
  } catch (err) {
    formError.value = err.message
  } finally {
    uploading.value = false
  }
}

async function saveMember() {
  saving.value = true
  formError.value = ''
  try {
    const payload = {
      id: form.id || undefined,
      name: form.name.trim(),
      role: form.role.trim(),
      bio: form.bio.trim(),
      photo: form.photo.trim(),
      linkedin: form.linkedin.trim(),
      sortOrder: Number(form.sortOrder) || 0,
      active: form.active,
      visible: form.active,
    }
    const method = form.id ? 'PUT' : 'POST'
    const res = await fetch('/api/admin/team', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Enregistrement impossible')
    modalOpen.value = false
    await loadTeam()
  } catch (err) {
    formError.value = err.message
  } finally {
    saving.value = false
  }
}

async function confirmDelete() {
  if (!pendingDelete.value) return
  const id = pendingDelete.value.id
  pendingDelete.value = null
  try {
    const res = await fetch(`/api/admin/team?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Suppression impossible')
    await loadTeam()
  } catch (err) {
    error.value = err.message
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-extrabold text-brand-navy">Équipe Siège</h2>
        <p class="text-xs font-semibold text-slate-500">Membres affichés sur la page /qui-sommes-nous</p>
      </div>

      <button type="button" class="btn-primary shrink-0" @click="openCreate">
        <Plus class="w-4 h-4" />
        <span>Nouveau membre</span>
      </button>
    </div>

    <p v-if="error" class="p-4 rounded-2xl bg-brand-pinkSoft text-brand-pinkHover text-sm font-bold">
      {{ error }}
    </p>

    <div v-if="loading" class="slash-card p-10 text-center text-slate-500 font-semibold">
      Chargement de l'équipe...
    </div>

    <div v-else-if="members.length === 0" class="slash-card p-10 text-center space-y-2">
      <Users class="w-10 h-10 text-brand-lavender mx-auto" />
      <p class="font-bold text-brand-navy">Aucun membre enregistré</p>
      <p class="text-sm text-slate-500">Ajoutez les membres du siège Rézolibri.</p>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <article
        v-for="member in members"
        :key="member.id"
        class="slash-card p-5 flex items-start justify-between gap-4"
      >
        <div class="flex items-start gap-4 min-w-0">
          <img
            v-if="member.photo"
            :src="member.photo"
            :alt="member.name"
            class="w-16 h-16 rounded-2xl object-cover border border-brand-lavender/50 shrink-0 bg-brand-soft"
          />
          <div
            v-else
            class="w-16 h-16 rounded-2xl bg-brand-navy text-brand-lime font-extrabold flex items-center justify-center shrink-0"
          >
            {{ member.name?.slice(0, 2).toUpperCase() }}
          </div>

          <div class="min-w-0 space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="px-2.5 py-0.5 rounded-full text-xs font-extrabold"
                :class="(member.active ?? member.visible) ? 'bg-brand-lime text-brand-ink' : 'bg-brand-soft text-brand-navy'"
              >
                {{ (member.active ?? member.visible) ? 'Visible' : 'Masqué' }}
              </span>
              <span class="text-xs font-bold text-slate-400">#{{ member.sortOrder ?? 0 }}</span>
            </div>
            <h3 class="text-lg font-extrabold text-brand-navy truncate">{{ member.name }}</h3>
            <p class="text-xs font-bold text-brand-pink">{{ member.role }}</p>
            <p v-if="member.bio" class="text-xs text-slate-600 line-clamp-2">{{ member.bio }}</p>
            <a
              v-if="member.linkedin"
              :href="member.linkedin"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 text-xs font-bold text-brand-navy hover:text-brand-pink pt-1"
            >
              <Linkedin class="w-3.5 h-3.5" />
              <span>LinkedIn</span>
            </a>
          </div>
        </div>

        <div class="flex flex-col gap-2 shrink-0">
          <button
            type="button"
            aria-label="Modifier le membre"
            class="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-brand-soft text-brand-navy flex items-center justify-center hover:bg-brand-navy hover:text-white transition-colors"
            @click="openEdit(member)"
          >
            <Pencil class="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Supprimer le membre"
            class="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-brand-pinkSoft text-brand-pinkHover flex items-center justify-center hover:bg-brand-pink hover:text-white transition-colors"
            @click="pendingDelete = member"
          >
            <Trash2 class="w-4 h-4" />
          </button>
        </div>
      </article>
    </div>

    <!-- MODALE CRÉATION / ÉDITION -->
    <div
      v-if="modalOpen"
      class="fixed inset-0 z-50 bg-brand-navy/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain"
      @click.self="modalOpen = false"
    >
      <div class="bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full p-5 sm:p-8 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] sm:pb-8 shadow-2xl border-2 border-brand-lavender/40 relative max-h-[92dvh] overflow-y-auto overscroll-contain">
        <div class="w-12 h-1.5 rounded-full bg-slate-300 mx-auto mb-4 sm:hidden"></div>
        <button
          type="button"
          aria-label="Fermer"
          class="absolute top-4 right-4 w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-brand-soft text-brand-navy hover:bg-brand-navy hover:text-white flex items-center justify-center transition-colors"
          @click="modalOpen = false"
        >
          <X class="w-5 h-5" />
        </button>

        <h3 class="text-2xl font-extrabold text-brand-navy mb-6">
          {{ form.id ? 'Modifier le membre' : 'Nouveau membre' }}
        </h3>

        <form class="space-y-5" @submit.prevent="saveMember">
          <div class="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-brand-soft/60 border border-brand-lavender/40">
            <img
              v-if="form.photo"
              :src="form.photo"
              alt="Aperçu photo"
              class="w-20 h-20 rounded-2xl object-cover bg-white border border-brand-lavender shrink-0"
            />
            <div v-else class="w-20 h-20 rounded-2xl bg-brand-navy text-brand-lime font-extrabold flex items-center justify-center shrink-0">
              Photo
            </div>
            <div class="flex-1 space-y-2 w-full">
              <label class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-brand-navy text-white text-xs font-bold cursor-pointer hover:bg-brand-violet transition-colors">
                <UploadCloud class="w-4 h-4" />
                <span>{{ uploading ? 'Envoi en cours...' : 'Importer une photo' }}</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" class="hidden" @change="handleUpload" />
              </label>
              <input
                v-model="form.photo"
                type="text"
                inputmode="url"
                autocomplete="off"
                placeholder="Ou URL image (/api/media/...)"
                class="w-full min-h-[48px] px-3.5 rounded-xl bg-white border border-brand-lavender/50 text-base sm:text-xs slash-input"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Nom *</label>
              <input
                v-model="form.name"
                required
                type="text"
                autocomplete="name"
                placeholder="Prénom Nom"
                class="w-full min-h-[48px] px-4 rounded-xl bg-brand-cream border border-brand-lavender/50 text-base sm:text-sm slash-input"
              />
            </div>
            <div>
              <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Rôle *</label>
              <input
                v-model="form.role"
                required
                type="text"
                autocomplete="organization-title"
                placeholder="Ex : Fondatrice & Dirigeante"
                class="w-full min-h-[48px] px-4 rounded-xl bg-brand-cream border border-brand-lavender/50 text-base sm:text-sm slash-input"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Bio</label>
            <textarea
              v-model="form.bio"
              rows="3"
              placeholder="Présentation courte du parcours..."
              class="w-full min-h-[48px] p-3.5 rounded-xl bg-brand-cream border border-brand-lavender/50 text-base sm:text-sm slash-input"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div class="sm:col-span-2">
              <label class="block text-xs font-bold uppercase text-slate-600 mb-1">LinkedIn</label>
              <input
                v-model="form.linkedin"
                type="url"
                inputmode="url"
                autocomplete="url"
                placeholder="https://www.linkedin.com/in/..."
                class="w-full min-h-[48px] px-4 rounded-xl bg-brand-cream border border-brand-lavender/50 text-base sm:text-xs slash-input"
              />
            </div>
            <div>
              <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Ordre</label>
              <input
                v-model.number="form.sortOrder"
                type="number"
                inputmode="numeric"
                autocomplete="off"
                min="0"
                class="w-full min-h-[48px] px-4 rounded-xl bg-brand-cream border border-brand-lavender/50 text-base sm:text-sm slash-input"
              />
            </div>
          </div>

          <div class="pt-1">
            <RzCheckbox v-model="form.active" variant="switch" label="Visible sur /qui-sommes-nous" />
          </div>

          <p v-if="formError" class="text-sm font-bold text-red-600">{{ formError }}</p>

          <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
            <button type="button" class="btn-secondary w-full sm:w-auto justify-center" @click="modalOpen = false">Annuler</button>
            <button type="submit" :disabled="saving" class="btn-primary w-full sm:w-auto justify-center">
              {{ saving ? 'Enregistrement...' : 'Enregistrer' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <RzConfirmModal
      :open="Boolean(pendingDelete)"
      title="Supprimer ce membre ?"
      :message="`Le membre &quot;${pendingDelete?.name || ''}&quot; sera définitivement supprimé.`"
      confirm-label="Supprimer"
      @cancel="pendingDelete = null"
      @confirm="confirmDelete"
    />
  </div>
</template>
