<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { Plus, Pencil, Trash2, UploadCloud, X, FileText, Calendar } from 'lucide-vue-next'
import RzSelect from '../ui/RzSelect.vue'
import RzCheckbox from '../ui/RzCheckbox.vue'
import RzConfirmModal from '../ui/RzConfirmModal.vue'

const articles = ref([])
const loading = ref(false)
const error = ref('')
const audienceFilter = ref('')

const modalOpen = ref(false)
const saving = ref(false)
const uploading = ref(false)
const formError = ref('')
const pendingDelete = ref(null)

const audienceFilterOptions = [
  { label: 'Candidats', value: 'candidats' },
  { label: 'Entreprises', value: 'entreprises' },
  { label: 'Recruteurs', value: 'recruteurs' },
]

const audienceFormOptions = [
  { label: 'Candidats', value: 'candidats' },
  { label: 'Entreprises', value: 'entreprises' },
  { label: 'Recruteurs', value: 'recruteurs' },
]

const audienceLabels = {
  candidats: 'Candidats',
  entreprises: 'Entreprises',
  recruteurs: 'Recruteurs',
  both: 'Tous publics',
}

const form = reactive({
  id: '',
  title: '',
  slug: '',
  audience: 'candidats',
  categoriesText: '',
  publishedAt: '',
  coverImage: '',
  excerpt: '',
  content: '',
  published: true,
})

const filteredArticles = computed(() => {
  if (!audienceFilter.value) return articles.value
  return articles.value.filter((a) => a.audience === audienceFilter.value)
})

async function loadArticles() {
  loading.value = true
  error.value = ''
  try {
    const res = await fetch('/api/admin/articles')
    const data = await res.json()
    if (!res.ok || !data.ok) throw new Error(data.error || 'Chargement impossible')
    articles.value = data.articles || data.items || []
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

onMounted(loadArticles)

function resetForm(article = null) {
  formError.value = ''
  form.id = article?.id || ''
  form.title = article?.title || ''
  form.slug = article?.slug || ''
  form.audience = article?.audience || 'candidats'
  const cats = Array.isArray(article?.categories)
    ? article.categories
    : typeof article?.categories === 'string'
      ? article.categories.split(',').map((c) => c.trim()).filter(Boolean)
      : []
  form.categoriesText = cats.join(', ')
  form.publishedAt = article?.publishedAt || article?.date || new Date().toISOString().slice(0, 10)
  form.coverImage = article?.coverImage || article?.image || ''
  form.excerpt = article?.excerpt || ''
  form.content = article?.content || ''
  form.published = article?.published ?? true
}

function openCreate() {
  resetForm(null)
  modalOpen.value = true
}

function openEdit(article) {
  resetForm(article)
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
    form.coverImage = data.url
  } catch (err) {
    formError.value = err.message
  } finally {
    uploading.value = false
  }
}

async function saveArticle() {
  saving.value = true
  formError.value = ''
  try {
    const categories = form.categoriesText
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)

    const payload = {
      id: form.id || undefined,
      title: form.title.trim(),
      slug: form.slug.trim() || undefined,
      audience: form.audience,
      categories,
      publishedAt: form.publishedAt,
      coverImage: form.coverImage.trim(),
      excerpt: form.excerpt.trim(),
      content: form.content,
      published: form.published,
    }

    const method = form.id ? 'PUT' : 'POST'
    const res = await fetch('/api/admin/articles', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Enregistrement impossible')
    modalOpen.value = false
    await loadArticles()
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
    const res = await fetch(`/api/admin/articles?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Suppression impossible')
    await loadArticles()
  } catch (err) {
    error.value = err.message
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="w-full sm:w-64">
        <RzSelect
          v-model="audienceFilter"
          :options="audienceFilterOptions"
          placeholder="Toutes les audiences"
          aria-label="Filtrer par audience"
        />
      </div>

      <button type="button" class="btn-primary shrink-0" @click="openCreate">
        <Plus class="w-4 h-4" />
        <span>Nouvel article</span>
      </button>
    </div>

    <p v-if="error" class="p-4 rounded-2xl bg-brand-pinkSoft text-brand-pinkHover text-sm font-bold">
      {{ error }}
    </p>

    <div v-if="loading" class="slash-card p-10 text-center text-slate-500 font-semibold">
      Chargement des articles...
    </div>

    <div v-else-if="filteredArticles.length === 0" class="slash-card p-10 text-center space-y-2">
      <FileText class="w-10 h-10 text-brand-lavender mx-auto" />
      <p class="font-bold text-brand-navy">Aucun article trouvé</p>
      <p class="text-sm text-slate-500">Créez votre premier guide ou modifiez le filtre d'audience.</p>
    </div>

    <div v-else class="grid grid-cols-1 gap-4">
      <article
        v-for="article in filteredArticles"
        :key="article.id"
        class="slash-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div class="flex items-start gap-4 min-w-0">
          <img
            v-if="article.coverImage || article.image"
            :src="article.coverImage || article.image"
            :alt="article.title"
            class="w-20 h-20 rounded-2xl object-cover border border-brand-lavender/40 shrink-0 bg-brand-soft"
          />
          <div
            v-else
            class="w-20 h-20 rounded-2xl bg-brand-soft text-brand-navy flex items-center justify-center shrink-0"
          >
            <FileText class="w-7 h-7" />
          </div>

          <div class="min-w-0 space-y-1.5">
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="px-2.5 py-0.5 rounded-full text-xs font-extrabold"
                :class="article.published ? 'bg-brand-lime text-brand-ink' : 'bg-brand-soft text-brand-navy'"
              >
                {{ article.published ? 'Publié' : 'Brouillon' }}
              </span>
              <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-pinkSoft text-brand-navy">
                {{ audienceLabels[article.audience] || article.audience || 'Général' }}
              </span>
              <span v-if="article.publishedAt || article.date" class="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                <Calendar class="w-3.5 h-3.5" />
                {{ article.publishedAt || article.date }}
              </span>
            </div>

            <h3 class="text-lg font-extrabold text-brand-navy truncate">{{ article.title }}</h3>
            <p v-if="article.excerpt" class="text-sm text-slate-600 line-clamp-2">{{ article.excerpt }}</p>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0 self-end md:self-center">
          <button
            type="button"
            class="px-4 min-h-[44px] rounded-full bg-brand-soft text-brand-navy font-bold text-xs inline-flex items-center gap-1.5 hover:bg-brand-navy hover:text-white transition-colors"
            @click="openEdit(article)"
          >
            <Pencil class="w-3.5 h-3.5" />
            <span>Modifier</span>
          </button>
          <button
            type="button"
            aria-label="Supprimer l'article"
            class="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-brand-pinkSoft text-brand-pinkHover flex items-center justify-center hover:bg-brand-pink hover:text-white transition-colors"
            @click="pendingDelete = article"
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
      <div class="bg-white rounded-t-3xl sm:rounded-3xl max-w-3xl w-full p-5 sm:p-8 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] sm:pb-8 shadow-2xl border-2 border-brand-lavender/40 relative max-h-[92dvh] overflow-y-auto overscroll-contain">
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
          {{ form.id ? "Modifier l'article" : 'Nouvel article' }}
        </h3>

        <form class="space-y-5" @submit.prevent="saveArticle">
          <div class="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-brand-soft/60 border border-brand-lavender/40">
            <img
              v-if="form.coverImage"
              :src="form.coverImage"
              alt="Aperçu couverture"
              class="w-28 h-20 rounded-2xl object-cover bg-white border border-brand-lavender shrink-0"
            />
            <div v-else class="w-28 h-20 rounded-2xl bg-brand-navy text-brand-lime text-xs font-extrabold flex items-center justify-center shrink-0">
              Cover
            </div>
            <div class="flex-1 space-y-2 w-full">
              <label class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-brand-navy text-white text-xs font-bold cursor-pointer hover:bg-brand-violet transition-colors">
                <UploadCloud class="w-4 h-4" />
                <span>{{ uploading ? 'Envoi en cours...' : 'Importer une image cover' }}</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" class="hidden" @change="handleUpload" />
              </label>
              <input
                v-model="form.coverImage"
                type="text"
                inputmode="url"
                autocomplete="off"
                placeholder="Ou URL image (/api/media/... ou /images/...)"
                class="w-full min-h-[48px] px-3.5 rounded-xl bg-white border border-brand-lavender/50 text-base sm:text-xs slash-input"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Titre *</label>
              <input
                v-model="form.title"
                required
                type="text"
                autocomplete="off"
                placeholder="Titre de l'article"
                class="w-full min-h-[48px] px-4 rounded-xl bg-brand-cream border border-brand-lavender/50 text-base sm:text-sm slash-input"
              />
            </div>
            <div>
              <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Slug (optionnel)</label>
              <input
                v-model="form.slug"
                type="text"
                autocomplete="off"
                placeholder="mon-article-rezolibri"
                class="w-full min-h-[48px] px-4 rounded-xl bg-brand-cream border border-brand-lavender/50 text-base sm:text-sm slash-input"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Audience</label>
              <RzSelect
                v-model="form.audience"
                :options="audienceFormOptions"
                placeholder=""
                aria-label="Audience de l'article"
              />
            </div>
            <div>
              <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Catégories (virgules)</label>
              <input
                v-model="form.categoriesText"
                type="text"
                autocomplete="off"
                placeholder="Candidats, Conseils"
                class="w-full min-h-[48px] px-4 rounded-xl bg-brand-cream border border-brand-lavender/50 text-base sm:text-sm slash-input"
              />
            </div>
            <div>
              <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Date publiée</label>
              <input
                v-model="form.publishedAt"
                type="date"
                class="w-full min-h-[48px] px-4 rounded-xl bg-brand-cream border border-brand-lavender/50 text-base sm:text-sm slash-input"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Extrait</label>
            <textarea
              v-model="form.excerpt"
              rows="2"
              placeholder="Résumé court affiché dans la liste des guides..."
              class="w-full min-h-[48px] p-3.5 rounded-xl bg-brand-cream border border-brand-lavender/50 text-base sm:text-sm slash-input"
            />
          </div>

          <div>
            <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Contenu</label>
            <textarea
              v-model="form.content"
              rows="7"
              placeholder="Contenu complet de l'article (HTML ou Markdown)..."
              class="w-full min-h-[48px] p-3.5 rounded-xl bg-brand-cream border border-brand-lavender/50 text-base sm:text-sm slash-input"
            />
          </div>

          <div class="pt-1">
            <RzCheckbox v-model="form.published" variant="switch" label="Article publié (visible sur le site)" />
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
      title="Supprimer cet article ?"
      :message="`L'article &quot;${pendingDelete?.title || ''}&quot; sera définitivement supprimé.`"
      confirm-label="Supprimer"
      @cancel="pendingDelete = null"
      @confirm="confirmDelete"
    />
  </div>
</template>
