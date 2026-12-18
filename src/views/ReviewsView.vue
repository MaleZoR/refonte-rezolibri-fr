<script setup>
import { reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Star, CheckCircle2, Send, ArrowLeft } from 'lucide-vue-next'
import HighlightWord from '../components/HighlightWord.vue'
import RzSelect from '../components/ui/RzSelect.vue'
import RzCheckbox from '../components/ui/RzCheckbox.vue'

const audienceOptions = [
  { label: 'Candidat', value: 'candidat' },
  { label: 'Entreprise', value: 'entreprise' },
  { label: 'Manager de carrières', value: 'manager' },
]

const form = reactive({
  authorName: '',
  authorRole: '',
  audience: 'candidat',
  rating: 5,
  comment: '',
  rgpd: false,
  website: '',
})

const hoverRating = ref(0)
const loading = ref(false)
const error = ref('')
const success = ref('')

async function handleSubmit() {
  error.value = ''

  if (!form.authorName.trim()) {
    error.value = 'Merci d\'indiquer votre nom ou prénom.'
    return
  }
  if (!form.rating || form.rating < 1 || form.rating > 5) {
    error.value = 'Merci de sélectionner une note entre 1 et 5 étoiles.'
    return
  }
  if (!form.comment.trim()) {
    error.value = 'Merci de rédiger votre commentaire.'
    return
  }
  if (!form.rgpd) {
    error.value = 'Veuillez accepter la politique de confidentialité pour publier votre avis.'
    return
  }

  loading.value = true
  try {
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        authorName: form.authorName.trim(),
        authorRole: form.authorRole.trim(),
        audience: form.audience,
        rating: form.rating,
        comment: form.comment.trim(),
        website: form.website,
      }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Impossible d\'enregistrer votre avis.')
    success.value = data.message || 'Merci pour votre avis ! Il sera publié après validation par notre équipe.'
  } catch (e) {
    error.value = e.message || 'Erreur lors de l\'envoi.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="bg-brand-cream min-h-screen min-h-dvh">
    <section class="bg-brand-navy text-white pt-32 pb-14 lg:pt-36 lg:pb-20">
      <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 class="text-3xl sm:text-5xl font-extrabold leading-tight">
          Donner votre <HighlightWord tone="lime">avis</HighlightWord>
        </h1>
        <p class="mt-4 text-brand-soft/90 text-base sm:text-lg">
          Votre retour aide d'autres candidats, entreprises et managers à découvrir l'accompagnement Rézolibri.
        </p>
      </div>
    </section>

    <section class="py-12 lg:py-16">
      <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="slash-card p-6 sm:p-10 bg-white border-2 border-brand-soft">
          <h2 class="text-xl font-extrabold text-brand-navy mb-5">Partagez votre retour d'expérience</h2>
          <div v-if="success" class="space-y-6 text-center py-4">
            <div class="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 class="w-8 h-8" />
            </div>
            <p class="text-lg font-extrabold text-brand-navy">{{ success }}</p>
            <RouterLink to="/" class="btn-secondary">
              <ArrowLeft class="w-4 h-4" />
              Retour à l'accueil
            </RouterLink>
          </div>

          <form v-else class="space-y-5" @submit.prevent="handleSubmit">
            <div aria-hidden="true" class="sr-only">
              <label for="review-website">Site web</label>
              <input
                id="review-website"
                v-model="form.website"
                type="text"
                name="website"
                tabindex="-1"
                autocomplete="off"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="authorName" class="block text-sm font-bold text-brand-navy mb-1.5">
                  Nom / Prénom <span class="text-brand-pink">*</span>
                </label>
                <input
                  id="authorName"
                  v-model="form.authorName"
                  type="text"
                  required
                  autocomplete="name"
                  enterkeyhint="next"
                  placeholder="Ex. Camille D."
                  class="w-full min-h-[48px] px-4 rounded-xl bg-white border-2 border-brand-lavender/50 text-base sm:text-sm font-semibold text-brand-ink focus:border-brand-pink focus:outline-none"
                />
              </div>

              <div>
                <label for="authorRole" class="block text-sm font-bold text-brand-navy mb-1.5">
                  Fonction / Ville
                </label>
                <input
                  id="authorRole"
                  v-model="form.authorRole"
                  type="text"
                  autocomplete="organization-title"
                  enterkeyhint="next"
                  placeholder="Ex. Conducteur de travaux — Angers"
                  class="w-full min-h-[48px] px-4 rounded-xl bg-white border-2 border-brand-lavender/50 text-base sm:text-sm font-semibold text-brand-ink focus:border-brand-pink focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label class="block text-sm font-bold text-brand-navy mb-1.5">
                Vous êtes
              </label>
              <RzSelect
                v-model="form.audience"
                :options="audienceOptions"
                aria-label="Votre profil"
              />
            </div>

            <div>
              <span class="block text-sm font-bold text-brand-navy mb-2">
                Votre note <span class="text-brand-pink">*</span>
              </span>
              <div class="flex flex-wrap items-center gap-2">
                <button
                  v-for="star in 5"
                  :key="star"
                  type="button"
                  :aria-label="`${star} étoile${star > 1 ? 's' : ''}`"
                  class="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl hover:bg-brand-soft transition-colors"
                  @mouseenter="hoverRating = star"
                  @mouseleave="hoverRating = 0"
                  @click="form.rating = star"
                >
                  <Star
                    class="w-8 h-8 transition-transform duration-150"
                    :class="star <= (hoverRating || form.rating)
                      ? 'text-brand-pink fill-brand-pink scale-105'
                      : 'text-brand-lavender/60'"
                  />
                </button>
                <span class="ml-2 text-sm font-extrabold text-brand-navy">
                  {{ form.rating }}/5
                </span>
              </div>
            </div>

            <div>
              <label for="comment" class="block text-sm font-bold text-brand-navy mb-1.5">
                Votre avis <span class="text-brand-pink">*</span>
              </label>
              <textarea
                id="comment"
                v-model="form.comment"
                rows="4"
                required
                enterkeyhint="send"
                placeholder="Racontez votre expérience avec Rézolibri..."
                class="w-full p-4 rounded-xl bg-white border-2 border-brand-lavender/50 text-base sm:text-sm font-semibold text-brand-ink focus:border-brand-pink focus:outline-none"
              />
            </div>

            <div class="pt-1">
              <RzCheckbox v-model="form.rgpd">
                J'accepte que mon avis soit publié sur le site Rézolibri conformément à la
                <RouterLink to="/mentions-legales" class="inline-block py-1.5 underline text-brand-royal hover:text-brand-pink">
                  politique de confidentialité
                </RouterLink>. <span class="text-brand-pink">*</span>
              </RzCheckbox>
            </div>

            <p v-if="error" class="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-bold">
              {{ error }}
            </p>

            <button
              type="submit"
              :disabled="loading"
              class="btn-primary w-full justify-center disabled:opacity-60"
            >
              <Send class="w-4 h-4" />
              {{ loading ? 'Envoi en cours...' : 'Envoyer mon avis' }}
            </button>
          </form>
        </div>
      </div>
    </section>
  </div>
</template>
