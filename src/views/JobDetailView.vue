<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vue-router'
import { MapPin, Briefcase, Banknote, Calendar, CheckCircle2, Phone, ArrowLeft, ArrowRight, ShieldCheck, Car, Award } from 'lucide-vue-next'
import RzCheckbox from '../components/ui/RzCheckbox.vue'

const route = useRoute()

const offer = ref(null)
const recruiter = ref(null)
const loading = ref(true)
const error = ref('')

const form = ref({
  nom: '',
  email: '',
  telephone: '',
  message: '',
  rgpd: false,
  website: '',
})
const sending = ref(false)
const submitSuccess = ref('')
const submitError = ref('')

let jsonLdEl = null

function updateSeo(o) {
  if (!o) return
  const place = o.city || o.location || 'France'
  document.title = `${o.title} - ${place} | Rézolibri`
  const empMap = { CDI: 'FULL_TIME', CDD: 'TEMPORARY', Interim: 'TEMPORARY', Intérim: 'TEMPORARY' }
  const payload = [
    {
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: o.title,
      description: o.descriptionParagraphs?.join('\n') || o.excerpt || o.title,
      datePosted: o.publishedAt ? o.publishedAt.slice(0, 10) : undefined,
      employmentType: empMap[o.contract] || 'OTHER',
      hiringOrganization: {
        '@type': 'Organization',
        name: 'Rézolibri',
        sameAs: 'https://www.rezolibri.fr',
      },
      jobLocation: {
        '@type': 'Place',
        address: {
          '@type': 'PostalAddress',
          addressLocality: o.city || undefined,
          postalCode: o.zipCode || undefined,
          addressCountry: 'FR',
        },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${window.location.origin}/` },
        { '@type': 'ListItem', position: 2, name: "Offres d'emploi", item: `${window.location.origin}/offres` },
        { '@type': 'ListItem', position: 3, name: o.title, item: window.location.href },
      ],
    },
  ]

  if (jsonLdEl) jsonLdEl.remove()
  jsonLdEl = document.createElement('script')
  jsonLdEl.type = 'application/ld+json'
  jsonLdEl.textContent = JSON.stringify(payload)
  document.head.appendChild(jsonLdEl)
}

async function fetchOffer(slug) {
  loading.value = true
  error.value = ''
  offer.value = null
  recruiter.value = null
  try {
    const res = await fetch(`/api/jobs/${encodeURIComponent(slug)}`)
    const data = await res.json()
    if (!res.ok || !data.ok) throw new Error(data.error || 'Offre introuvable.')
    offer.value = data.offer
    recruiter.value = data.recruiter || null
    form.value.message = `Bonjour, je souhaite postuler à l'offre "${data.offer.title}" (${data.offer.city || data.offer.location}).`
    updateSeo(data.offer)
  } catch (e) {
    error.value = e.message || 'Erreur lors du chargement de l’offre.'
  } finally {
    loading.value = false
  }
}

const formattedDate = computed(() => {
  if (!offer.value?.publishedAt) return ''
  const d = new Date(offer.value.publishedAt)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
})

async function submitApplication() {
  submitError.value = ''
  submitSuccess.value = ''
  if (!form.value.rgpd) {
    submitError.value = 'Merci de valider le consentement RGPD avant d’envoyer votre candidature.'
    return
  }
  sending.value = true
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'candidature-offre',
        offerSlug: offer.value?.slug,
        offerTitle: offer.value?.title,
        recruiterId: recruiter.value?.id || '',
        nom: form.value.nom,
        email: form.value.email,
        telephone: form.value.telephone,
        message: form.value.message,
        website: form.value.website,
      }),
    })
    const data = await res.json()
    if (!res.ok || !data.ok) throw new Error(data.error || 'Envoi impossible.')
    submitSuccess.value = data.message || 'Votre candidature a bien été transmise au Manager de carrières en charge du poste.'
    form.value.nom = ''
    form.value.email = ''
    form.value.telephone = ''
  } catch (e) {
    submitError.value = e.message || 'Erreur lors de l’envoi.'
  } finally {
    sending.value = false
  }
}

onMounted(() => fetchOffer(route.params.slug))
watch(() => route.params.slug, (s) => { if (s) fetchOffer(s) })
onBeforeUnmount(() => { if (jsonLdEl) jsonLdEl.remove() })
</script>

<template>
  <div class="bg-brand-cream min-h-screen pb-24">
    <section class="bg-brand-deep text-white pt-32 pb-14">
      <div class="container-rezolibri">
        <RouterLink to="/offres" class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-lime hover:underline mb-6">
          <ArrowLeft class="w-4 h-4" /> Retour aux offres d'emploi
        </RouterLink>

        <div v-if="loading" class="h-28 animate-pulse bg-white/10 rounded-card" />

        <div v-else-if="offer">
          <div class="flex flex-wrap items-center gap-3 mb-4">
            <span class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-brand-pink text-white text-xs font-bold">
              <Briefcase class="w-3.5 h-3.5" /> {{ offer.contract }}
            </span>
            <span v-if="offer.location" class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 text-white text-xs font-semibold">
              <MapPin class="w-3.5 h-3.5 text-brand-lime" /> {{ offer.location }}
            </span>
            <span v-if="offer.salaryLabel" class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-brand-lime text-brand-deep text-xs font-extrabold">
              <Banknote class="w-3.5 h-3.5" /> {{ offer.salaryLabel }}
            </span>
            <span v-if="formattedDate" class="inline-flex items-center gap-1.5 text-xs text-white/70">
              <Calendar class="w-3.5 h-3.5" /> Publiée le {{ formattedDate }}
            </span>
          </div>
          <h1 class="font-display text-3xl md:text-5xl font-bold leading-tight">{{ offer.title }}</h1>
        </div>
      </div>
    </section>

    <section class="container-rezolibri mt-10">
      <div v-if="error" class="bg-white rounded-card p-10 text-center border border-brand-pink/30">
        <p class="font-display text-2xl font-bold text-brand-deep mb-3">Offre indisponible</p>
        <p class="text-brand-muted mb-6">{{ error }}</p>
        <RouterLink to="/offres" class="btn-primary">Voir toutes les offres</RouterLink>
      </div>

      <div v-else-if="offer" class="grid lg:grid-cols-12 gap-8 items-start">
        <div class="lg:col-span-7 space-y-6">
          <div class="bg-white rounded-card p-6 md:p-8 border border-brand-lavender/40">
            <div class="flex flex-wrap gap-2 mb-6">
              <span v-if="offer.experience" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-cream text-brand-deep text-xs font-bold border border-brand-lavender/40">
                <Award class="w-3.5 h-3.5 text-brand-purple" /> Expérience : {{ offer.experience }} an(s)
              </span>
              <span v-if="offer.isDrivingLicence" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-cream text-brand-deep text-xs font-bold border border-brand-lavender/40">
                <Car class="w-3.5 h-3.5 text-brand-pink" /> Permis B requis
              </span>
              <span v-if="offer.isPersonalVehicle" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-cream text-brand-deep text-xs font-bold border border-brand-lavender/40">
                Véhicule personnel
              </span>
              <span v-if="offer.isMonth13th" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-lime/30 text-brand-deep text-xs font-bold">
                13e mois
              </span>
              <span v-if="offer.isMobilityPrime" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-lime/30 text-brand-deep text-xs font-bold">
                Prime de mobilité
              </span>
            </div>

            <div v-if="offer.descriptionParagraphs?.length" class="mb-6">
              <h2 class="font-display text-xl font-bold text-brand-deep mb-3">À propos du poste</h2>
              <p v-for="(p, i) in offer.descriptionParagraphs" :key="'d'+i" class="text-brand-ink/85 leading-relaxed mb-3">{{ p }}</p>
            </div>

            <div v-if="offer.responsibilityParagraphs?.length" class="mb-6">
              <h2 class="font-display text-xl font-bold text-brand-deep mb-3">Vos missions</h2>
              <p v-for="(p, i) in offer.responsibilityParagraphs" :key="'r'+i" class="text-brand-ink/85 leading-relaxed mb-2">{{ p }}</p>
            </div>

            <div v-if="offer.profileParagraphs?.length" class="mb-6">
              <h2 class="font-display text-xl font-bold text-brand-deep mb-3">Profil recherché</h2>
              <p v-for="(p, i) in offer.profileParagraphs" :key="'p'+i" class="text-brand-ink/85 leading-relaxed mb-2">{{ p }}</p>
            </div>

            <div v-if="offer.companyParagraphs?.length" class="mb-6">
              <h2 class="font-display text-xl font-bold text-brand-deep mb-3">L'entreprise</h2>
              <p v-for="(p, i) in offer.companyParagraphs" :key="'c'+i" class="text-brand-ink/85 leading-relaxed mb-2">{{ p }}</p>
            </div>

            <div v-if="offer.skills?.length" class="mb-6">
              <h2 class="font-display text-xl font-bold text-brand-deep mb-3">Compétences clés</h2>
              <div class="flex flex-wrap gap-2">
                <span v-for="s in offer.skills" :key="s" class="px-3 py-1 rounded-full bg-brand-lavender/30 text-brand-deep text-xs font-semibold">
                  {{ s }}
                </span>
              </div>
            </div>

            <div v-if="offer.additionalParagraphs?.length">
              <h2 class="font-display text-xl font-bold text-brand-deep mb-3">Informations complémentaires</h2>
              <p v-for="(p, i) in offer.additionalParagraphs" :key="'a'+i" class="text-brand-ink/85 leading-relaxed mb-2">{{ p }}</p>
            </div>
          </div>
        </div>

        <aside class="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
          <div v-if="recruiter" class="bg-white rounded-card p-6 border border-brand-lavender/50 shadow-sm">
            <p class="text-xs font-bold uppercase tracking-wider text-brand-purple mb-4">Votre Manager de carrières dédié</p>
            <div class="flex items-center gap-4 mb-4">
              <img
                v-if="recruiter.photoUrl"
                :src="recruiter.photoUrl"
                :alt="recruiter.name"
                class="w-16 h-16 rounded-2xl object-cover border-2 border-brand-lavender"
              />
              <div>
                <h3 class="font-display text-lg font-bold text-brand-deep">{{ recruiter.name }}</h3>
                <p class="text-xs text-brand-pink font-semibold">{{ recruiter.city || recruiter.department }}</p>
              </div>
            </div>
            <div class="flex flex-wrap gap-3">
              <a
                v-if="recruiter.phone"
                :href="`tel:${recruiter.phone.replace(/\s+/g, '')}`"
                class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-brand-lime text-brand-deep text-xs font-extrabold hover:opacity-90"
              >
                <Phone class="w-3.5 h-3.5" /> {{ recruiter.phone }}
              </a>
              <RouterLink
                :to="`/recruteurs/${recruiter.id}`"
                class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-brand-lavender/35 text-brand-deep text-xs font-bold hover:bg-brand-pink hover:text-white transition-colors"
              >
                Voir sa fiche <ArrowRight class="w-3.5 h-3.5" />
              </RouterLink>
            </div>
          </div>

          <div class="bg-white rounded-card p-6 md:p-8 border border-brand-lavender/50 shadow-lg">
            <h2 class="font-display text-2xl font-bold text-brand-deep mb-2">Postuler à cette offre</h2>
            <p class="text-xs text-brand-muted mb-6 flex items-center gap-1.5">
              <ShieldCheck class="w-4 h-4 text-brand-purple shrink-0" /> Réponse rapide et échange humain direct avec le réseau Rézolibri.
            </p>

            <div v-if="submitSuccess" class="p-4 rounded-xl bg-brand-lime/30 border border-brand-lime text-brand-deep text-sm font-semibold flex items-start gap-2.5">
              <CheckCircle2 class="w-5 h-5 shrink-0 mt-0.5" />
              <span>{{ submitSuccess }}</span>
            </div>

            <form v-else class="space-y-4" @submit.prevent="submitApplication">
              <input v-model="form.website" type="text" class="hidden" tabindex="-1" autocomplete="off" />
              <div>
                <label class="block text-xs font-bold text-brand-deep mb-1.5">Nom complet *</label>
                <input v-model="form.nom" type="text" required placeholder="Votre nom et prénom" class="w-full px-4 py-3 rounded-xl bg-brand-cream/70 border border-brand-lavender/50 text-sm focus:outline-none focus:border-brand-pink" />
              </div>
              <div>
                <label class="block text-xs font-bold text-brand-deep mb-1.5">E-mail *</label>
                <input v-model="form.email" type="email" required placeholder="vous@exemple.fr" class="w-full px-4 py-3 rounded-xl bg-brand-cream/70 border border-brand-lavender/50 text-sm focus:outline-none focus:border-brand-pink" />
              </div>
              <div>
                <label class="block text-xs font-bold text-brand-deep mb-1.5">Téléphone *</label>
                <input v-model="form.telephone" type="tel" required placeholder="06 00 00 00 00" class="w-full px-4 py-3 rounded-xl bg-brand-cream/70 border border-brand-lavender/50 text-sm focus:outline-none focus:border-brand-pink" />
              </div>
              <div>
                <label class="block text-xs font-bold text-brand-deep mb-1.5">Message / disponibilités *</label>
                <textarea v-model="form.message" rows="3" required class="w-full px-4 py-3 rounded-xl bg-brand-cream/70 border border-brand-lavender/50 text-sm focus:outline-none focus:border-brand-pink" />
              </div>

              <RzCheckbox
                v-model="form.rgpd"
                label="J'accepte que mes informations soient transmises au Manager de carrières Rézolibri pour traiter ma candidature."
              />

              <p v-if="submitError" class="text-xs font-bold text-brand-pink">{{ submitError }}</p>

              <button type="submit" :disabled="sending" class="w-full btn-primary justify-center cursor-pointer disabled:opacity-60">
                {{ sending ? 'Envoi en cours...' : 'Envoyer ma candidature' }}
              </button>
            </form>
          </div>
        </aside>
      </div>
    </section>
  </div>
</template>
