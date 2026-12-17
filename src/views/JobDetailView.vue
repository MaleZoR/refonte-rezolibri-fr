<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { applyRouteSeo } from '../utils/seoMeta'
import { MapPin, Briefcase, Banknote, Calendar, CheckCircle2, Phone, ArrowLeft, ArrowRight, ShieldCheck, Car, Award, UploadCloud, Sparkles } from 'lucide-vue-next'
import RzCheckbox from '../components/ui/RzCheckbox.vue'

const route = useRoute()
const router = useRouter()

const offer = ref(null)
const recruiter = ref(null)
const expired = ref(false)
const expiredLabel = ref('')
const similarOffers = ref([])
const loading = ref(true)
const error = ref('')

const form = ref({
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  rgpd: false,
  website: '',
})
const cvFile = ref(null)
const cvName = ref('')
const parsingCv = ref(false)
const cvPrefilled = ref(false)
const sending = ref(false)
const submitSuccess = ref('')
const submitError = ref('')

let jsonLdEl = null
let robotsMetaEl = null

function clearSeoInjections() {
  if (jsonLdEl) {
    jsonLdEl.remove()
    jsonLdEl = null
  }
  if (robotsMetaEl) {
    robotsMetaEl.remove()
    robotsMetaEl = null
  }
}

function buildBaseSalary(o) {
  const rate = o.contractRate || (o.monthlyRateMin ? 'MONTH' : o.yearlyRateMin ? 'YEAR' : 'HOUR')
  const map = {
    HOUR: [o.hourlyRateMin, o.hourlyRateMax, 'HOUR'],
    MONTH: [o.monthlyRateMin, o.monthlyRateMax, 'MONTH'],
    YEAR: [o.yearlyRateMin, o.yearlyRateMax, 'YEAR'],
  }
  const [minC, maxC, unitText] = map[rate] || map.HOUR
  const minVal = minC ? Number(minC) / 100 : null
  const maxVal = maxC ? Number(maxC) / 100 : null
  if (!minVal && !maxVal) return undefined
  const value = { '@type': 'QuantitativeValue', unitText }
  if (minVal && maxVal && minVal !== maxVal) {
    value.minValue = minVal
    value.maxValue = maxVal
  } else {
    value.value = minVal || maxVal
  }
  return { '@type': 'MonetaryAmount', currency: 'EUR', value }
}

function computeValidThrough(o) {
  if (o.endDate) return String(o.endDate).slice(0, 10)
  const base = o.publishedAt ? new Date(o.publishedAt) : new Date()
  if (Number.isNaN(base.getTime())) return undefined
  base.setDate(base.getDate() + 60)
  return base.toISOString().slice(0, 10)
}

function updateSeoActive(o) {
  clearSeoInjections()
  if (!o) return
  const place = o.city || o.location || 'France'
  const rawDesc = o.excerpt || o.descriptionParagraphs?.[0] || `${o.title} à ${place} avec Rézolibri.`
  applyRouteSeo({
    title: `${o.title} - ${place} | Rézolibri`,
    description: rawDesc.slice(0, 158),
    path: window.location.pathname,
  })
  const empMap = { CDI: 'FULL_TIME', CDD: 'TEMPORARY', Interim: 'TEMPORARY', Intérim: 'TEMPORARY' }
  const jobPosting = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: o.title,
    identifier: { '@type': 'PropertyValue', name: 'Rézolibri', value: o.id },
    description: o.descriptionParagraphs?.join('\n') || o.excerpt || o.title,
    datePosted: o.publishedAt ? o.publishedAt.slice(0, 10) : undefined,
    validThrough: computeValidThrough(o),
    employmentType: empMap[o.contract] || 'OTHER',
    baseSalary: buildBaseSalary(o),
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
  }
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${window.location.origin}/` },
      { '@type': 'ListItem', position: 2, name: "Offres d'emploi", item: `${window.location.origin}/offres` },
      { '@type': 'ListItem', position: 3, name: o.title, item: window.location.href },
    ],
  }
  jsonLdEl = document.createElement('script')
  jsonLdEl.type = 'application/ld+json'
  jsonLdEl.textContent = JSON.stringify([jobPosting, breadcrumb])
  document.head.appendChild(jsonLdEl)
}

function updateSeoExpired() {
  clearSeoInjections()
  document.title = 'Offre pourvue - Offres similaires | Rézolibri'
  robotsMetaEl = document.createElement('meta')
  robotsMetaEl.name = 'robots'
  robotsMetaEl.content = 'noindex, follow'
  document.head.appendChild(robotsMetaEl)
}

async function fetchOffer(slug) {
  loading.value = true
  error.value = ''
  offer.value = null
  recruiter.value = null
  expired.value = false
  expiredLabel.value = ''
  similarOffers.value = []
  try {
    const res = await fetch(`/api/jobs/${encodeURIComponent(slug)}`)
    const data = await res.json()
    if (data.expired) {
      expired.value = true
      expiredLabel.value = data.expiredLabel || ''
      similarOffers.value = data.similarOffers || []
      updateSeoExpired()
      return
    }
    if (!res.ok || !data.ok) throw new Error(data.error || 'Offre introuvable.')
    offer.value = data.offer
    recruiter.value = data.recruiter || null
    if (data.offer?.slug && route.params.slug !== data.offer.slug) {
      router.replace(`/offres/${data.offer.slug}`)
    }
    updateSeoActive(data.offer)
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

async function handleCvSelect(e) {
  const file = e.target.files?.[0]
  if (!file) return
  submitError.value = ''
  cvPrefilled.value = false
  if (file.size > 8 * 1024 * 1024) {
    submitError.value = 'Le fichier dépasse la limite de 8 Mo.'
    cvFile.value = null
    cvName.value = ''
    return
  }
  cvFile.value = file
  cvName.value = file.name
  parsingCv.value = true
  try {
    const fd = new FormData()
    fd.append('cv', file)
    const res = await fetch('/api/cv-parse', { method: 'POST', body: fd })
    const json = await res.json()
    const parsed = json?.data?.data || json?.data || null
    if (json.ok && parsed && typeof parsed === 'object') {
      let filled = false
      if (!form.value.first_name && (parsed.first_name || parsed.firstName)) {
        form.value.first_name = String(parsed.first_name || parsed.firstName)
        filled = true
      }
      if (!form.value.last_name && (parsed.last_name || parsed.lastName)) {
        form.value.last_name = String(parsed.last_name || parsed.lastName)
        filled = true
      }
      if (!form.value.email && parsed.email) {
        form.value.email = String(parsed.email)
        filled = true
      }
      if (!form.value.phone && (parsed.phone || parsed.telephone)) {
        form.value.phone = String(parsed.phone || parsed.telephone)
        filled = true
      }
      cvPrefilled.value = filled
    }
  } catch {
  } finally {
    parsingCv.value = false
  }
}

async function submitApplication() {
  submitError.value = ''
  submitSuccess.value = ''
  if (!form.value.rgpd) {
    submitError.value = 'Merci de valider le consentement RGPD avant d’envoyer votre candidature.'
    return
  }
  sending.value = true
  try {
    const fd = new FormData()
    fd.append('offer_id', offer.value?.id || '')
    fd.append('first_name', form.value.first_name.trim())
    fd.append('last_name', form.value.last_name.trim())
    fd.append('email', form.value.email.trim())
    fd.append('phone', form.value.phone.trim())
    fd.append('website', form.value.website)
    if (cvFile.value) fd.append('cv', cvFile.value, cvFile.value.name)

    const res = await fetch('/api/applications', { method: 'POST', body: fd })
    const data = await res.json()
    if (!res.ok || !data.ok) throw new Error(data.error || 'Envoi impossible.')
    submitSuccess.value = data.message || 'Votre candidature a bien été transmise au Manager de carrières en charge du poste.'
    form.value.first_name = ''
    form.value.last_name = ''
    form.value.email = ''
    form.value.phone = ''
    cvFile.value = null
    cvName.value = ''
    cvPrefilled.value = false
  } catch (e) {
    submitError.value = e.message || 'Erreur lors de l’envoi.'
  } finally {
    sending.value = false
  }
}

onMounted(() => fetchOffer(route.params.slug))
watch(() => route.params.slug, (s) => { if (s) fetchOffer(s) })
onBeforeUnmount(clearSeoInjections)
</script>

<template>
  <div class="bg-brand-cream min-h-dvh pb-24">
    <section class="bg-brand-navy text-white pt-32 pb-14">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RouterLink to="/offres" class="inline-flex items-center gap-2 min-h-[44px] text-xs font-extrabold uppercase tracking-wider text-brand-lime hover:underline mb-6">
          <ArrowLeft class="w-4 h-4" /> Retour aux offres d'emploi
        </RouterLink>

        <div v-if="loading" class="h-28 animate-pulse bg-white/10 rounded-2xl" />

        <div v-else-if="expired">
          <span class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-brand-lime text-brand-ink text-xs font-extrabold uppercase tracking-wider mb-4">
            <Sparkles class="w-3.5 h-3.5" /> Offre pourvue
          </span>
          <h1 class="text-3xl md:text-5xl font-extrabold leading-tight max-w-3xl">
            Bonne nouvelle, ce poste <span v-if="expiredLabel">({{ expiredLabel }})</span> vient d'être pourvu !
          </h1>
          <p class="mt-3 text-slate-200 max-w-2xl text-base sm:text-lg">
            Pas d'inquiétude, nos Managers de carrières recrutent en continu sur des postes proches. Découvrez les opportunités disponibles ou déposez votre CV.
          </p>
        </div>

        <div v-else-if="offer">
          <div class="flex flex-wrap items-center gap-3 mb-4">
            <span class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-brand-pink text-white text-xs font-bold">
              <Briefcase class="w-3.5 h-3.5" /> {{ offer.contract }}
            </span>
            <span v-if="offer.location" class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 text-white text-xs font-semibold">
              <MapPin class="w-3.5 h-3.5 text-brand-lime" /> {{ offer.location }}
            </span>
            <span v-if="offer.salaryLabel" class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-brand-lime text-brand-ink text-xs font-extrabold">
              <Banknote class="w-3.5 h-3.5" /> {{ offer.salaryLabel }}
            </span>
            <span v-if="formattedDate" class="inline-flex items-center gap-1.5 text-xs text-white/75">
              <Calendar class="w-3.5 h-3.5" /> Publiée le {{ formattedDate }}
            </span>
          </div>
          <h1 class="text-3xl md:text-5xl font-extrabold leading-tight">{{ offer.title }}</h1>
        </div>
      </div>
    </section>

    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
      <div v-if="expired" class="space-y-10">
        <div v-if="similarOffers.length">
          <h2 class="text-2xl font-extrabold text-brand-navy mb-6">Offres similaires actuellement ouvertes</h2>
          <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <RouterLink
              v-for="item in similarOffers"
              :key="item.id"
              :to="`/offres/${item.slug}`"
              class="slash-card p-6 flex flex-col justify-between group bg-white"
            >
              <div>
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-soft text-brand-navy text-xs font-extrabold mb-3">
                  <Briefcase class="w-3.5 h-3.5 text-brand-royal" /> {{ item.contract }}
                </span>
                <h3 class="text-lg font-extrabold text-brand-navy group-hover:text-brand-pink transition-colors mb-2">{{ item.title }}</h3>
                <p v-if="item.location" class="text-xs text-slate-600 flex items-center gap-1 mb-2">
                  <MapPin class="w-3.5 h-3.5 text-brand-pink" /> {{ item.location }}
                </p>
                <span v-if="item.salaryLabel" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand-limeSoft border border-brand-lime/60 text-brand-ink text-xs font-bold">
                  <Banknote class="w-3.5 h-3.5" /> {{ item.salaryLabel }}
                </span>
              </div>
              <div class="mt-5 pt-3 border-t border-brand-soft flex items-center justify-between text-xs font-extrabold text-brand-royal group-hover:text-brand-pink">
                <span>Consulter l'offre</span>
                <ArrowRight class="w-4 h-4" />
              </div>
            </RouterLink>
          </div>
        </div>

        <div class="slash-card p-8 md:p-10 bg-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 class="text-2xl font-extrabold text-brand-navy mb-2">Ne passez pas à côté du prochain poste</h2>
            <p class="text-slate-600 max-w-xl text-sm sm:text-base">
              Déposez votre CV en 30 secondes pour être contacté en priorité par le Manager de carrières de votre secteur.
            </p>
          </div>
          <div class="flex flex-wrap gap-3 w-full sm:w-auto">
            <RouterLink :to="expiredLabel ? `/envoyer-mon-cv?poste=${encodeURIComponent(expiredLabel)}` : '/envoyer-mon-cv'" class="btn-primary">
              Déposer ma candidature spontanée
            </RouterLink>
            <RouterLink to="/offres" class="btn-secondary">
              Voir toutes nos offres
            </RouterLink>
          </div>
        </div>
      </div>

      <div v-else-if="error" class="slash-card p-10 text-center bg-white">
        <p class="text-2xl font-extrabold text-brand-navy mb-3">Offre indisponible</p>
        <p class="text-slate-600 mb-6">{{ error }}</p>
        <RouterLink to="/offres" class="btn-primary">Voir toutes les offres</RouterLink>
      </div>

      <div v-else-if="offer" class="grid lg:grid-cols-12 gap-8 items-start">
        <div class="lg:col-span-7 space-y-6">
          <div class="slash-card p-6 md:p-8 bg-white">
            <div class="flex flex-wrap gap-2 mb-6">
              <span v-if="offer.experience" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-soft text-brand-navy text-xs font-bold">
                <Award class="w-3.5 h-3.5 text-brand-royal" /> Expérience : {{ offer.experience }} an(s)
              </span>
              <span v-if="offer.isDrivingLicence" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-soft text-brand-navy text-xs font-bold">
                <Car class="w-3.5 h-3.5 text-brand-pink" /> Permis B requis
              </span>
              <span v-if="offer.isPersonalVehicle" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-soft text-brand-navy text-xs font-bold">
                Véhicule personnel
              </span>
              <span v-if="offer.isMonth13th" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-limeSoft border border-brand-lime/60 text-brand-ink text-xs font-bold">
                13e mois
              </span>
              <span v-if="offer.isMobilityPrime" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-limeSoft border border-brand-lime/60 text-brand-ink text-xs font-bold">
                Prime de mobilité
              </span>
            </div>

            <div v-if="offer.descriptionParagraphs?.length" class="mb-6">
              <h2 class="text-xl font-extrabold text-brand-navy mb-3">À propos du poste</h2>
              <p v-for="(p, i) in offer.descriptionParagraphs" :key="'d'+i" class="text-slate-700 leading-relaxed mb-3">{{ p }}</p>
            </div>

            <div v-if="offer.responsibilityParagraphs?.length" class="mb-6">
              <h2 class="text-xl font-extrabold text-brand-navy mb-3">Vos missions</h2>
              <p v-for="(p, i) in offer.responsibilityParagraphs" :key="'r'+i" class="text-slate-700 leading-relaxed mb-2">{{ p }}</p>
            </div>

            <div v-if="offer.profileParagraphs?.length" class="mb-6">
              <h2 class="text-xl font-extrabold text-brand-navy mb-3">Profil recherché</h2>
              <p v-for="(p, i) in offer.profileParagraphs" :key="'p'+i" class="text-slate-700 leading-relaxed mb-2">{{ p }}</p>
            </div>

            <div v-if="offer.companyParagraphs?.length" class="mb-6">
              <h2 class="text-xl font-extrabold text-brand-navy mb-3">L'entreprise</h2>
              <p v-for="(p, i) in offer.companyParagraphs" :key="'c'+i" class="text-slate-700 leading-relaxed mb-2">{{ p }}</p>
            </div>

            <div v-if="offer.skills?.length" class="mb-6">
              <h2 class="text-xl font-extrabold text-brand-navy mb-3">Compétences clés</h2>
              <div class="flex flex-wrap gap-2">
                <span v-for="s in offer.skills" :key="s" class="px-3 py-1 rounded-full bg-brand-soft text-brand-navy text-xs font-semibold">
                  {{ s }}
                </span>
              </div>
            </div>

            <div v-if="offer.additionalParagraphs?.length">
              <h2 class="text-xl font-extrabold text-brand-navy mb-3">Informations complémentaires</h2>
              <p v-for="(p, i) in offer.additionalParagraphs" :key="'a'+i" class="text-slate-700 leading-relaxed mb-2">{{ p }}</p>
            </div>
          </div>

          <div class="slash-card p-6 bg-white">
            <h2 class="text-lg font-extrabold text-brand-navy mb-2">
              Recrutement {{ offer.title }} à {{ offer.city || offer.location || 'votre secteur' }} avec Rézolibri
            </h2>
            <p class="text-sm text-slate-600 leading-relaxed">
              Ce poste en {{ offer.contract }} basé à {{ offer.city || offer.location || 'proximité' }} est suivi directement par
              <span v-if="recruiter" class="font-bold text-brand-navy">{{ recruiter.name }}</span>
              <span v-else>un Manager de carrières local Rézolibri</span>.
              Chaque candidature est étudiée humainement pour vous garantir un accompagnement réactif de la prise de contact jusqu'à votre intégration.
            </p>
            <div class="mt-4 flex flex-wrap gap-4 text-xs font-bold text-brand-royal">
              <RouterLink to="/offres" class="inline-flex items-center min-h-[44px] hover:text-brand-pink">Toutes nos offres d'emploi →</RouterLink>
              <RouterLink to="/recruteurs" class="inline-flex items-center min-h-[44px] hover:text-brand-pink">Localiser un Manager de carrières →</RouterLink>
            </div>
          </div>
        </div>

        <aside class="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
          <div v-if="recruiter" class="slash-card p-6 bg-white">
            <p class="text-xs font-extrabold uppercase tracking-wider text-brand-royal mb-4">Votre Manager de carrières dédié</p>
            <div class="flex items-center gap-4 mb-4">
              <img
                v-if="recruiter.photo || recruiter.photoUrl"
                :src="recruiter.photo || recruiter.photoUrl"
                :alt="recruiter.name"
                class="w-16 h-16 rounded-full object-cover object-top shrink-0"
              />
              <div>
                <h3 class="text-lg font-extrabold text-brand-navy">{{ recruiter.name }}</h3>
                <p class="text-xs text-brand-pink font-bold">{{ recruiter.city || recruiter.department }}</p>
              </div>
            </div>
            <div class="flex flex-wrap gap-3">
              <a
                v-if="recruiter.phone"
                :href="`tel:${recruiter.phone.replace(/\s+/g, '')}`"
                class="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-brand-lime text-brand-ink text-xs font-extrabold hover:bg-brand-limeHover transition-colors"
              >
                <Phone class="w-3.5 h-3.5" /> {{ recruiter.phone }}
              </a>
              <RouterLink
                :to="`/recruteurs/${recruiter.id}`"
                class="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-brand-soft text-brand-navy text-xs font-bold hover:bg-brand-pink hover:text-white transition-colors"
              >
                Voir sa fiche <ArrowRight class="w-3.5 h-3.5" />
              </RouterLink>
            </div>
          </div>

          <div class="slash-card p-6 md:p-8 bg-white">
            <h2 class="text-2xl font-extrabold text-brand-navy mb-2">Postuler à cette offre</h2>
            <p class="text-xs text-slate-600 mb-6 flex items-center gap-1.5">
              <ShieldCheck class="w-4 h-4 text-brand-royal shrink-0" /> Réponse rapide et échange humain direct avec le réseau Rézolibri.
            </p>

            <div v-if="submitSuccess" class="p-4 rounded-xl bg-brand-limeSoft border border-brand-lime text-brand-ink text-sm font-semibold flex items-start gap-2.5">
              <CheckCircle2 class="w-5 h-5 shrink-0 mt-0.5 text-brand-navy" />
              <span>{{ submitSuccess }}</span>
            </div>

            <form v-else class="space-y-4" @submit.prevent="submitApplication">
              <input v-model="form.website" type="text" class="hidden" tabindex="-1" autocomplete="off" />

              <div>
                <label class="block text-xs font-bold text-brand-navy mb-1.5">Votre CV (PDF, Word, image — max 8 Mo)</label>
                <label class="flex items-center justify-center gap-3 min-w-0 p-4 rounded-xl border-2 border-dashed border-brand-lavender bg-brand-soft/40 cursor-pointer hover:bg-brand-soft transition-colors">
                  <UploadCloud class="w-5 h-5 text-brand-navy shrink-0" />
                  <span class="text-xs sm:text-sm font-bold text-brand-navy truncate min-w-0 flex-1">{{ cvName || 'Glisser ou sélectionner votre CV' }}</span>
                  <input type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" class="hidden" @change="handleCvSelect" />
                </label>
                <p v-if="parsingCv" class="text-[11px] font-semibold text-brand-royal mt-1">Analyse du CV en cours...</p>
                <p v-else-if="cvPrefilled" class="text-[11px] font-semibold text-emerald-700 mt-1">Informations pré-remplies depuis votre CV.</p>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-brand-navy mb-1.5">Prénom *</label>
                  <input v-model="form.first_name" type="text" autocomplete="given-name" enterkeyhint="next" required placeholder="Votre prénom" class="w-full min-h-[48px] px-4 rounded-xl bg-slate-50 border border-slate-200 text-base sm:text-sm slash-input" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-brand-navy mb-1.5">Nom *</label>
                  <input v-model="form.last_name" type="text" autocomplete="family-name" enterkeyhint="next" required placeholder="Votre nom" class="w-full min-h-[48px] px-4 rounded-xl bg-slate-50 border border-slate-200 text-base sm:text-sm slash-input" />
                </div>
              </div>

              <div>
                <label class="block text-xs font-bold text-brand-navy mb-1.5">E-mail *</label>
                <input v-model="form.email" type="email" inputmode="email" autocomplete="email" enterkeyhint="next" required placeholder="vous@exemple.fr" class="w-full min-h-[48px] px-4 rounded-xl bg-slate-50 border border-slate-200 text-base sm:text-sm slash-input" />
              </div>
              <div>
                <label class="block text-xs font-bold text-brand-navy mb-1.5">Téléphone *</label>
                <input v-model="form.phone" type="tel" inputmode="tel" autocomplete="tel" enterkeyhint="done" required placeholder="06 00 00 00 00" class="w-full min-h-[48px] px-4 rounded-xl bg-slate-50 border border-slate-200 text-base sm:text-sm slash-input" />
              </div>

              <RzCheckbox
                v-model="form.rgpd"
                label="J'accepte que mes informations soient transmises au Manager de carrières Rézolibri pour traiter ma candidature."
              />

              <p v-if="submitError" class="text-xs font-bold text-brand-pink">{{ submitError }}</p>

              <button type="submit" :disabled="sending || !form.rgpd" class="w-full btn-primary justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                {{ sending ? 'Envoi en cours...' : 'Envoyer ma candidature' }}
              </button>
            </form>
          </div>
        </aside>
      </div>
    </section>
  </div>
</template>
