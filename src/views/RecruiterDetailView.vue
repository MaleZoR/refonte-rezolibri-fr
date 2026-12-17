<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { MapPin, Phone, Mail, ExternalLink, CheckCircle2, ChevronDown, ArrowRight, Sparkles, Briefcase } from 'lucide-vue-next'
import HighlightWord from '../components/HighlightWord.vue'
import RzSelect from '../components/ui/RzSelect.vue'
import RzCheckbox from '../components/ui/RzCheckbox.vue'
import { trackEvent } from '../utils/tracker'
import { siteConfig } from '../data/siteConfig'
import { recruiterReasons } from '../data/recruiters'

const route = useRoute()
const recruiter = ref(null)
const others = ref([])
const recruiterJobs = ref([])
const loading = ref(true)
const notFound = ref(false)
const openFaq = ref(0)

const form = reactive({
  nom: '',
  email: '',
  telephone: '',
  sujet: 'Confier un recrutement (Entreprise)',
  message: '',
  rgpd: false,
  website: '',
})
const sending = ref(false)
const formError = ref('')
const formSuccess = ref('')

const subjectOptions = [
  'Confier un recrutement (Entreprise)',
  'Postuler / Déposer ma candidature (Candidat)',
  'Rejoindre son équipe (Devenir manager)',
]

const firstName = computed(() => (recruiter.value?.name || '').split(' ')[0] || 'ce manager')
const contactPhone = computed(() => recruiter.value?.phone || siteConfig.phoneDisplay)
const contactPhoneHref = computed(() => `tel:${contactPhone.value.replace(/\s+/g, '')}`)

const localSummary = computed(() => {
  const r = recruiter.value
  if (!r) return ''
  if (r.bio) return r.bio
  const sectors = (r.expertises || []).join(', ') || 'multi-secteurs'
  return `${r.name} est manager de carrières indépendant au sein du réseau Rézolibri sur le secteur ${r.zone} (prédilection : ${r.predilection || 'recrutement local'}). Accompagnement humain des candidats et des entreprises en intérim, CDD et CDI sur les domaines : ${sectors}.`
})

const localFaqs = computed(() => {
  const r = recruiter.value
  if (!r) return []
  return [
    {
      q: `Dans quelles zones intervient ${r.name} ?`,
      a: `${r.name} intervient sur le secteur ${r.zone} (départements : ${(r.departments || []).join(', ') || 'France'}) pour accompagner candidats et entreprises.`,
    },
    {
      q: `Quels sont les domaines d'expertise de ${firstName.value} ?`,
      a: `Secteur de prédilection : ${r.predilection || 'Multi-secteurs'}. Domaines couverts : ${(r.expertises || []).join(', ') || 'BTP, Industrie, Commerce, Tertiaire'}.`,
    },
    {
      q: `Comment contacter ${r.name} pour un recrutement ou une candidature ?`,
      a: `Vous pouvez appeler directement le ${contactPhone.value} ou utiliser le formulaire de contact direct sur cette page.`,
    },
  ]
})

function updateSeoAndJsonLd(r) {
  if (!r) return
  const title = `${r.name} — Manager de carrières Rézolibri (${r.zone})`
  const desc = `${r.name}, manager de carrières indépendant Rézolibri sur ${r.zone}. Prédilection : ${r.predilection || 'recrutement local'}. Contact direct candidats et entreprises.`
  const canonicalUrl = `${window.location.origin}/recruteurs/${r.id}`

  document.title = title
  const metaDesc = document.querySelector('meta[name="description"]')
  if (metaDesc) metaDesc.setAttribute('content', desc)

  let canonical = document.querySelector('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.setAttribute('rel', 'canonical')
    document.head.appendChild(canonical)
  }
  canonical.setAttribute('href', canonicalUrl)

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        name: r.name,
        jobTitle: 'Manager de carrières indépendant',
        description: localSummary.value,
        image: r.photo ? `${window.location.origin}${r.photo}` : undefined,
        telephone: contactPhone.value,
        sameAs: r.linkedin ? [r.linkedin] : undefined,
        areaServed: r.zone,
        knowsAbout: r.expertises,
        worksFor: {
          '@type': 'EmploymentAgency',
          name: 'Rézolibri — SASU COLIBRI SOLUTION RH',
          url: window.location.origin,
        },
        url: canonicalUrl,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: window.location.origin },
          { '@type': 'ListItem', position: 2, name: 'Managers de carrières', item: `${window.location.origin}/recruteurs` },
          { '@type': 'ListItem', position: 3, name: r.name, item: canonicalUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: localFaqs.value.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  }

  let script = document.getElementById('recruiter-jsonld')
  if (!script) {
    script = document.createElement('script')
    script.id = 'recruiter-jsonld'
    script.type = 'application/ld+json'
    document.head.appendChild(script)
  }
  script.textContent = JSON.stringify(graph)
}

async function fetchProfile(id) {
  loading.value = true
  notFound.value = false
  formSuccess.value = ''
  recruiterJobs.value = []
  try {
    const res = await fetch(`/api/recruiters/${encodeURIComponent(id)}`)
    if (!res.ok) {
      notFound.value = true
      recruiter.value = null
      return
    }
    const data = await res.json()
    recruiter.value = data.recruiter
    others.value = data.others || []
    updateSeoAndJsonLd(data.recruiter)

    if (data.recruiter?.clicnworkAgencyUid) {
      const jobsRes = await fetch(`/api/jobs?agencyUid=${encodeURIComponent(data.recruiter.clicnworkAgencyUid)}`)
      const jobsData = await jobsRes.json()
      if (jobsRes.ok && jobsData.ok) recruiterJobs.value = jobsData.offers || []
    }
  } catch {
    notFound.value = true
  } finally {
    loading.value = false
  }
}

async function submitContact() {
  formError.value = ''
  if (!form.rgpd) {
    formError.value = 'Veuillez accepter la politique de confidentialité.'
    return
  }
  sending.value = true
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'recruiter-direct',
        recruiterId: recruiter.value?.id || '',
        sujet: form.sujet,
        nom: form.nom,
        email: form.email,
        telephone: form.telephone,
        message: `[Pour ${recruiter.value?.name}] [${form.sujet}] ${form.message}`,
        website: form.website,
      }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Erreur lors de l\'envoi')
    formSuccess.value = `Votre message pour ${recruiter.value?.name} a bien été transmis.`
  } catch (e) {
    formError.value = e.message
  } finally {
    sending.value = false
  }
}

onMounted(() => fetchProfile(route.params.id))
watch(() => route.params.id, (id) => id && fetchProfile(id))
onUnmounted(() => {
  document.getElementById('recruiter-jsonld')?.remove()
})
</script>

<template>
  <div>
    <div v-if="loading" class="min-h-dvh bg-brand-cream pt-36 pb-20 px-4">
      <div class="max-w-5xl mx-auto h-72 rounded-3xl bg-white animate-pulse" />
    </div>

    <div v-else-if="notFound || !recruiter" class="min-h-dvh bg-brand-cream pt-36 pb-20 px-4 text-center">
      <div class="max-w-xl mx-auto slash-card p-10 space-y-5">
        <h1 class="text-3xl font-extrabold text-brand-navy">Manager de carrières introuvable</h1>
        <p class="text-slate-600">Ce profil n'est plus actif ou l'adresse est incorrecte.</p>
        <RouterLink to="/recruteurs" class="btn-primary">Retour à l'annuaire</RouterLink>
      </div>
    </div>

    <template v-else>
      <!-- HERO PROFIL FAÇON SLASH + COULEURS RÉZOLIBRI -->
      <section class="bg-brand-navy text-white pt-32 pb-16 lg:pt-36 lg:pb-20">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <nav aria-label="Fil d'Ariane" class="text-xs font-bold text-slate-300 flex flex-wrap items-center gap-2">
            <RouterLink to="/" class="inline-flex items-center min-h-[44px] hover:text-white">Accueil</RouterLink>
            <span>/</span>
            <RouterLink to="/recruteurs" class="inline-flex items-center min-h-[44px] hover:text-white">Managers de carrières</RouterLink>
            <span>/</span>
            <span class="text-brand-lime">{{ recruiter.name }}</span>
          </nav>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-4 flex justify-center lg:justify-start">
              <img
                v-if="recruiter.photo"
                :src="recruiter.photo"
                :alt="recruiter.name"
                class="w-64 h-64 sm:w-72 sm:h-72 rounded-full object-cover drop-shadow-2xl"
              />
              <div
                v-else
                class="w-64 h-64 rounded-full bg-brand-royal text-white text-5xl font-extrabold flex items-center justify-center drop-shadow-2xl"
              >
                {{ recruiter.initials }}
              </div>
            </div>

            <div class="lg:col-span-8 space-y-5">
              <span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 text-xs font-extrabold uppercase tracking-wider text-brand-lime">
                <Sparkles class="w-4 h-4" />
                Manager de carrières indépendant Rézolibri
              </span>
              <h1 class="text-4xl sm:text-5xl font-extrabold leading-tight">
                <HighlightWord variant="stabilo" tone="pink">{{ recruiter.name }}</HighlightWord>
              </h1>
              <p class="text-base sm:text-lg font-bold text-brand-pinkSoft flex items-center gap-2">
                <MapPin class="w-5 h-5 text-brand-lime shrink-0" />
                <span>{{ recruiter.zone }}</span>
              </p>
              <blockquote v-if="recruiter.motto" class="text-lg italic text-slate-100 border-l-4 border-brand-lime pl-4">
                "{{ recruiter.motto }}"
              </blockquote>

              <!-- 3 CARTES CONTACT DIRECT FAÇON SLASH -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <a
                  :href="contactPhoneHref"
                  class="slash-glass p-4 hover:bg-white/20 transition-colors"
                  @click="trackEvent('click_phone', `/recruteurs/${recruiter.id}`, recruiter.name)"
                >
                  <p class="text-xs uppercase font-extrabold text-brand-lime flex items-center gap-1.5">
                    <Phone class="w-3.5 h-3.5" /> Téléphone
                  </p>
                  <p class="font-bold text-sm mt-1 truncate">{{ contactPhone }}</p>
                </a>
                <a
                  href="#formulaire-contact"
                  class="slash-glass p-4 hover:bg-white/20 transition-colors"
                  @click="trackEvent('click_contact_form', `/recruteurs/${recruiter.id}`, recruiter.name)"
                >
                  <p class="text-xs uppercase font-extrabold text-brand-pinkSoft flex items-center gap-1.5">
                    <Mail class="w-3.5 h-3.5" /> Message direct
                  </p>
                  <p class="font-bold text-sm mt-1 truncate">Envoyer un message →</p>
                </a>
                <a
                  v-if="recruiter.linkedin"
                  :href="recruiter.linkedin"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="slash-glass p-4 hover:bg-white/20 transition-colors"
                >
                  <p class="text-xs uppercase font-extrabold text-brand-lime flex items-center gap-1.5">
                    <ExternalLink class="w-3.5 h-3.5" /> LinkedIn
                  </p>
                  <p class="font-bold text-sm mt-1">Voir le profil →</p>
                </a>
                <RouterLink
                  v-else
                  :to="`/envoyer-mon-cv?manager=${encodeURIComponent(recruiter.name)}`"
                  class="slash-glass p-4 hover:bg-white/20 transition-colors"
                >
                  <p class="text-xs uppercase font-extrabold text-brand-lime">Candidature</p>
                  <p class="font-bold text-sm mt-1">Déposer mon CV →</p>
                </RouterLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SYNTHÈSE GEO + FORMULAIRE CONTACT DIRECT -->
      <section class="py-16 bg-brand-cream">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div class="lg:col-span-6 space-y-6">
            <div class="slash-card p-6 sm:p-8 space-y-4">
              <span class="section-tag">Présentation &amp; secteurs</span>
              <h2 class="text-2xl sm:text-3xl font-extrabold text-brand-navy">
                Votre interlocuteur sur <HighlightWord variant="wing" tone="pink">{{ recruiter.zone }}</HighlightWord>
              </h2>
              <p class="text-slate-700 leading-relaxed">{{ localSummary }}</p>

              <div class="pt-2">
                <p class="text-xs font-extrabold uppercase text-slate-400 mb-2">Domaines d'expertise</p>
                <div class="flex flex-wrap gap-2">
                  <span
                    v-for="exp in recruiter.expertises"
                    :key="exp"
                    class="px-3 py-1.5 rounded-full bg-brand-soft text-brand-navy text-xs font-bold"
                  >
                    {{ exp }}
                  </span>
                </div>
              </div>

              <div v-if="recruiter.departments?.length" class="pt-2">
                <p class="text-xs font-extrabold uppercase text-slate-400 mb-2">Départements couverts</p>
                <div class="flex flex-wrap gap-1.5">
                  <span
                    v-for="dep in recruiter.departments"
                    :key="dep"
                    class="px-2.5 py-1 rounded-lg bg-brand-limeSoft text-brand-ink border border-brand-lime text-xs font-extrabold"
                  >
                    {{ dep }}
                  </span>
                </div>
              </div>
            </div>

            <div class="slash-card p-6 sm:p-8 space-y-4">
              <h2 class="text-xl font-extrabold text-brand-navy">
                Pourquoi travailler avec {{ firstName }} chez Rézolibri ?
              </h2>
              <ul class="space-y-2.5">
                <li v-for="r in recruiterReasons" :key="r" class="flex items-start gap-2.5 text-sm font-semibold text-slate-700">
                  <CheckCircle2 class="w-4 h-4 text-brand-pink shrink-0 mt-0.5" />
                  <span>{{ r }}</span>
                </li>
              </ul>
            </div>
          </div>

          <!-- FORMULAIRE DIRECT -->
          <div id="formulaire-contact" class="lg:col-span-6 slash-card p-6 sm:p-8 scroll-mt-28">
            <h2 class="text-2xl font-extrabold text-brand-navy mb-2">Contacter {{ firstName }}</h2>
            <p class="text-sm text-slate-600 mb-6">
              Entreprise avec un besoin de recrutement ou candidat à la recherche d'une mission : envoyez votre demande en direct.
            </p>

            <div v-if="formSuccess" class="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3">
              <CheckCircle2 class="w-6 h-6 text-emerald-600 shrink-0" />
              <p class="font-semibold">{{ formSuccess }}</p>
            </div>

            <form v-else class="space-y-4" @submit.prevent="submitContact">
              <input v-model="form.website" type="text" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true" />
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Nom / Prénom *</label>
                <input v-model="form.nom" required type="text" autocomplete="name" enterkeyhint="next" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-bold uppercase text-slate-600 mb-1">E-mail *</label>
                  <input v-model="form.email" required type="email" inputmode="email" autocomplete="email" enterkeyhint="next" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
                </div>
                <div>
                  <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Téléphone *</label>
                  <input v-model="form.telephone" required type="tel" inputmode="tel" autocomplete="tel" enterkeyhint="next" class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
                </div>
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Votre besoin *</label>
                <RzSelect v-model="form.sujet" :options="subjectOptions" placeholder="" aria-label="Votre besoin" />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Message *</label>
                <textarea v-model="form.message" required rows="4" enterkeyhint="done" class="w-full p-3.5 rounded-xl border border-slate-300 text-base sm:text-sm slash-input" />
              </div>
              <RzCheckbox v-model="form.rgpd">
                J'accepte que mes données soient traitées par COLIBRI SOLUTION RH (RGPD). *
              </RzCheckbox>
              <p v-if="formError" class="text-sm font-bold text-red-600">{{ formError }}</p>
              <button type="submit" :disabled="sending" class="btn-primary w-full justify-center">
                {{ sending ? 'Envoi...' : `Envoyer à ${firstName}` }}
              </button>
            </form>
          </div>
        </div>
      </section>

      <!-- OFFRES CLICNWORK DU MANAGER -->
      <section v-if="recruiterJobs.length" class="py-14 bg-white border-b border-brand-soft">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span class="section-tag mb-2">
                <Briefcase class="w-4 h-4" />
                Offres en cours
              </span>
              <h2 class="text-2xl sm:text-3xl font-extrabold text-brand-navy">
                Les offres en cours de <HighlightWord variant="wing" tone="pink">{{ firstName }}</HighlightWord> ({{ recruiterJobs.length }})
              </h2>
            </div>
            <RouterLink to="/offres" class="btn-secondary text-sm shrink-0">
              Voir toutes les offres
            </RouterLink>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <RouterLink
              v-for="job in recruiterJobs"
              :key="job.id"
              :to="`/offres/${job.slug}`"
              class="slash-card p-5 flex items-center justify-between gap-4 group"
              @click="trackEvent('click_offer', `/recruteurs/${recruiter.id}`, job.title)"
            >
              <div>
                <span class="inline-block px-2.5 py-1 rounded-md text-[11px] font-extrabold uppercase bg-brand-soft text-brand-navy mb-2">
                  {{ job.contract }}
                </span>
                <h3 class="font-extrabold text-brand-navy group-hover:text-brand-pink transition-colors">{{ job.title }}</h3>
                <p class="text-xs text-slate-500 mt-1 flex items-center gap-1">
                  <MapPin class="w-3.5 h-3.5 text-brand-pink" />
                  {{ job.location }}
                </p>
              </div>
              <ArrowRight class="w-5 h-5 text-slate-400 group-hover:text-brand-pink shrink-0" />
            </RouterLink>
          </div>
        </div>
      </section>

      <!-- FAQ LOCALE GEO -->
      <section class="py-14 bg-white">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-brand-navy mb-6">
            Questions fréquentes sur {{ recruiter.name }}
          </h2>
          <div
            v-for="(faq, idx) in localFaqs"
            :key="faq.q"
            class="border border-brand-lavender/40 rounded-2xl overflow-hidden bg-brand-cream"
          >
            <button
              type="button"
              class="w-full min-h-[56px] px-6 py-4 flex items-center justify-between gap-4 text-left font-bold text-brand-navy"
              @click="openFaq = openFaq === idx ? -1 : idx"
            >
              <span>{{ faq.q }}</span>
              <ChevronDown class="w-5 h-5 text-brand-pink transition-transform duration-300" :class="{ 'rotate-180': openFaq === idx }" />
            </button>
            <div
              class="overflow-hidden transition-all duration-500 ease-in-out bg-white"
              :style="{ maxHeight: openFaq === idx ? '240px' : '0px', opacity: openFaq === idx ? 1 : 0 }"
            >
              <p class="px-6 pb-5 text-sm text-slate-600 leading-relaxed">{{ faq.a }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- MAILLAGE INTERNE AUTRES MANAGERS -->
      <section v-if="others.length" class="py-14 bg-brand-soft">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 mb-8">
            <h2 class="text-2xl font-extrabold text-brand-navy">Autres managers de carrières Rézolibri</h2>
            <RouterLink to="/recruteurs" class="inline-flex items-center min-h-[44px] shrink-0 text-sm font-extrabold text-brand-navy hover:text-brand-pink">
              Voir tout l'annuaire →
            </RouterLink>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <RouterLink
              v-for="o in others"
              :key="o.id"
              :to="`/recruteurs/${o.id}`"
              class="slash-card p-5 flex items-center gap-3.5 group"
            >
              <img
                v-if="o.photo"
                :src="o.photo"
                :alt="o.name"
                class="w-12 h-12 rounded-xl object-cover bg-brand-soft shrink-0"
              />
              <div v-else class="w-12 h-12 rounded-xl bg-brand-navy text-white font-extrabold flex items-center justify-center shrink-0">
                {{ o.initials }}
              </div>
              <div class="min-w-0 flex-1">
                <p class="font-extrabold text-brand-navy group-hover:text-brand-pink truncate">{{ o.name }}</p>
                <p class="text-xs text-slate-500 truncate">{{ o.zone }}</p>
              </div>
              <ArrowRight class="w-4 h-4 text-brand-pink shrink-0" />
            </RouterLink>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>
