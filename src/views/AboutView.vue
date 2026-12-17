<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { Building2, HeartHandshake, MapPin, ShieldCheck, Users, Linkedin, Sparkles } from 'lucide-vue-next'
import HighlightWord from '../components/HighlightWord.vue'
import { useTilt3D } from '../composables/useParallaxMotion'

const pageRef = ref(null)
const team = ref([])
const loading = ref(true)
useTilt3D(pageRef)

const cardThemes = [
  {
    banner: 'from-brand-navy via-brand-royal to-brand-medium',
    badge: 'bg-brand-soft text-brand-royal',
    accentBar: 'from-brand-royal via-brand-violet to-brand-medium',
    glow: 'bg-brand-lavender/30',
  },
  {
    banner: 'from-brand-navy via-brand-ink to-brand-lime',
    badge: 'bg-brand-limeSoft text-brand-navy border border-brand-lime/50',
    accentBar: 'from-brand-navy via-brand-lime to-brand-royal',
    glow: 'bg-brand-lime/35',
  },
  {
    banner: 'from-brand-navy via-brand-pink to-brand-pinkLight',
    badge: 'bg-brand-pinkSoft text-brand-pink',
    accentBar: 'from-brand-pink via-brand-pinkLight to-brand-royal',
    glow: 'bg-brand-pinkLight/35',
  },
]

const indexedTeam = computed(() =>
  team.value.map((member, idx) => ({ ...member, _themeIdx: idx }))
)

const founderMember = computed(() => {
  if (!indexedTeam.value.length) return null
  return (
    indexedTeam.value.find((m) => (m.role || '').toLowerCase().includes('fondateur')) ||
    indexedTeam.value[0]
  )
})

const otherMembers = computed(() => {
  if (!founderMember.value) return indexedTeam.value
  return indexedTeam.value.filter(
    (m) => (m.id && founderMember.value.id ? m.id !== founderMember.value.id : m !== founderMember.value)
  )
})

const values = [
  {
    title: 'Proximité',
    description: 'Chaque manager de carrières connaît son bassin d\'emploi sur le bout des doigts. Pas de plateforme anonyme, mais des échanges humains et locaux.',
    icon: HeartHandshake,
  },
  {
    title: 'Transparence',
    description: 'Des règles claires pour les candidats, les entreprises et nos managers indépendants. Aucun prélèvement caché sur les filleuls.',
    icon: ShieldCheck,
  },
  {
    title: 'Collectif',
    description: 'Un réseau solidaire où chaque indépendant profite de la force d\'un siège ancré, d\'outils partagés et d\'une entraide quotidienne.',
    icon: Users,
  },
]

function getInitials(name) {
  if (!name) return 'RZ'
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
}

onMounted(async () => {
  try {
    const res = await fetch('/api/team')
    if (res.ok) {
      const data = await res.json()
      team.value = Array.isArray(data) ? data : (data.team || data.members || [])
    }
  } catch {
    team.value = []
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div ref="pageRef" class="bg-brand-cream">
    <section class="bg-brand-navy text-white pt-32 pb-16 lg:pt-36 lg:pb-24 relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 text-brand-lime text-xs font-extrabold uppercase tracking-wider mb-5">
          <Sparkles class="w-4 h-4" />
          À propos de Rézolibri
        </span>
        <h1 class="text-3xl sm:text-5xl lg:text-6xl font-extrabold max-w-4xl leading-tight">
          Le recrutement humain, ancré dans <HighlightWord tone="pink">vos territoires</HighlightWord>
        </h1>
        <p class="mt-5 text-base sm:text-lg text-brand-soft/90 max-w-2xl leading-relaxed">
          Né à Doué-en-Anjou, Rézolibri rassemble des managers de carrières indépendants qui replacent l'écoute, le bon sens et la proximité au cœur de l'emploi.
        </p>
      </div>
    </section>

    <section class="py-14 lg:py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div class="lg:col-span-7 space-y-5">
          <h2 class="text-2xl sm:text-4xl font-extrabold text-brand-navy leading-tight">
            L'histoire de <HighlightWord variant="stabilo" tone="lime">Rézolibri</HighlightWord>
          </h2>
          <p class="text-base sm:text-lg text-brand-ink leading-relaxed">
            Rézolibri est né d'une conviction simple. Le recrutement ne se résume pas à trier des CV derrière un écran. Il repose sur la connaissance réelle des entreprises locales et des femmes et des hommes qui font vivre les territoires.
          </p>
          <p class="text-base sm:text-lg text-slate-600 leading-relaxed">
            Installé au cœur du Maine-et-Loire, notre siège accompagne au quotidien un réseau national de managers de carrières indépendants en intérim, CDD et CDI, avec des outils modernes et une liberté d'action totale.
          </p>
        </div>

        <div class="lg:col-span-5">
          <div class="slash-card p-7 sm:p-8 bg-white border-2 border-brand-soft space-y-4">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-soft text-brand-navy text-xs font-extrabold uppercase tracking-wider">
              <Building2 class="w-4 h-4 text-brand-pink" />
              Ancrage &amp; collectif
            </div>
            <h3 class="text-xl font-extrabold text-brand-navy">Un réseau humain, partout en France</h3>
            <ul class="space-y-3 text-sm font-semibold text-slate-700">
              <li class="flex items-start gap-2.5">
                <MapPin class="w-4 h-4 text-brand-pink shrink-0 mt-0.5" />
                <span>Siège ancré à Doué-en-Anjou, au plus près du terrain</span>
              </li>
              <li class="flex flex-wrap items-center justify-between gap-2 border-t border-brand-soft pt-3">
                <span class="text-slate-500">Contrats gérés</span>
                <span class="font-extrabold text-brand-navy">CDI, CDD &amp; Intérim</span>
              </li>
              <li class="flex flex-wrap items-center justify-between gap-2 border-t border-brand-soft pt-3">
                <span class="text-slate-500">Modèle réseau</span>
                <span class="font-extrabold text-brand-navy">0 commission sur filleuls</span>
              </li>
            </ul>
            <RouterLink to="/recruteurs" class="inline-flex items-center gap-1.5 min-h-[44px] py-2 text-xs font-extrabold text-brand-royal hover:text-brand-pink">
              <span>Découvrir nos Managers sur la carte</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <section class="py-14 lg:py-20 bg-white border-y border-brand-soft">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-2xl mb-10">
          <h2 class="text-2xl sm:text-4xl font-extrabold text-brand-navy">
            Nos valeurs <HighlightWord tone="pink">humaines</HighlightWord>
          </h2>
          <p class="mt-3 text-slate-600">
            Trois piliers guident chacune de nos décisions avec nos candidats, nos clients et nos managers.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="val in values"
            :key="val.title"
            class="slash-card p-7 bg-brand-cream border-2 border-brand-soft flex flex-col gap-4"
          >
            <div class="w-12 h-12 rounded-2xl bg-brand-navy text-brand-lime flex items-center justify-center shadow-sm">
              <component :is="val.icon" class="w-6 h-6" />
            </div>
            <h3 class="text-xl font-extrabold text-brand-navy">{{ val.title }}</h3>
            <p class="text-sm sm:text-base text-slate-600 leading-relaxed">
              {{ val.description }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="py-14 lg:py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-2xl mb-10">
          <h2 class="text-2xl sm:text-4xl font-extrabold text-brand-navy">
            L'équipe <HighlightWord variant="stabilo" tone="lime">siège</HighlightWord>
          </h2>
          <p class="mt-3 text-slate-600">
            Celles et ceux qui pilotent le réseau, la formation, l'administratif et les outils depuis Doué-en-Anjou.
          </p>
        </div>

        <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="n in 3" :key="n" class="slash-card p-6 bg-white space-y-4 animate-pulse">
            <div class="w-20 h-20 rounded-2xl bg-brand-soft" />
            <div class="h-5 w-40 bg-brand-soft rounded" />
            <div class="h-4 w-28 bg-brand-soft rounded" />
            <div class="h-14 w-full bg-brand-soft rounded" />
          </div>
        </div>

        <div v-else-if="team.length" class="space-y-10">
          <!-- Fondateur seul en vedette sur sa ligne -->
          <article
            v-if="founderMember"
            data-tilt
            class="rz-tilt-card group relative max-w-4xl mx-auto rounded-3xl bg-white border border-brand-soft/90 shadow-md hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 overflow-hidden"
          >
            <div class="grid grid-cols-1 md:grid-cols-[260px_1fr] items-stretch">
              <div
                class="relative p-8 flex items-center justify-center bg-gradient-to-br overflow-hidden"
                :class="cardThemes[founderMember._themeIdx % cardThemes.length].banner"
              >
                <div
                  class="absolute -right-8 -top-8 w-36 h-36 rounded-full blur-2xl opacity-75 pointer-events-none"
                  :class="cardThemes[founderMember._themeIdx % cardThemes.length].glow"
                ></div>
                <div
                  class="absolute -left-8 -bottom-10 w-28 h-28 rounded-full bg-white/10 pointer-events-none"
                ></div>
                <div
                  class="relative w-36 h-36 md:w-40 md:h-40 rounded-full ring-4 ring-white shadow-2xl bg-white overflow-hidden transition-transform duration-300 group-hover:scale-105"
                >
                  <img
                    v-if="founderMember.photoUrl || founderMember.photo || founderMember.avatar"
                    :src="founderMember.photoUrl || founderMember.photo || founderMember.avatar"
                    :alt="founderMember.name"
                    class="w-full h-full object-cover object-top"
                    loading="lazy"
                  />
                  <div
                    v-else
                    class="w-full h-full bg-brand-navy text-brand-lime font-extrabold text-4xl flex items-center justify-center"
                  >
                    {{ getInitials(founderMember.name) }}
                  </div>
                </div>
              </div>

              <div class="p-7 md:p-9 flex flex-col justify-center text-center md:text-left">
                <div>
                  <span
                    class="inline-flex items-center px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider"
                    :class="cardThemes[founderMember._themeIdx % cardThemes.length].badge"
                  >
                    {{ founderMember.role }}
                  </span>
                </div>

                <h3 class="mt-3 text-2xl md:text-3xl font-extrabold text-brand-navy leading-snug">
                  {{ founderMember.name }}
                </h3>

                <p v-if="founderMember.bio" class="mt-4 text-base text-slate-600 leading-relaxed">
                  {{ founderMember.bio }}
                </p>

                <div
                  v-if="founderMember.linkedinUrl || founderMember.linkedin"
                  class="mt-5 flex justify-center md:justify-start"
                >
                  <a
                    :href="founderMember.linkedinUrl || founderMember.linkedin"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-brand-soft/60 hover:bg-brand-soft text-xs font-extrabold text-brand-royal hover:text-brand-pink transition-colors"
                  >
                    <Linkedin class="w-3.5 h-3.5" />
                    Profil LinkedIn
                  </a>
                </div>
              </div>
            </div>

            <div
              class="h-1.5 w-full bg-gradient-to-r origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"
              :class="cardThemes[founderMember._themeIdx % cardThemes.length].accentBar"
            ></div>
          </article>

          <!-- Reste de l'équipe centré -->
          <div v-if="otherMembers.length" class="flex flex-wrap justify-center gap-7">
            <article
              v-for="member in otherMembers"
              :key="member.id || member.name"
              data-tilt
              class="rz-tilt-card w-full sm:w-[calc(50%-0.875rem)] lg:w-[calc(33.333%-1.17rem)] group relative rounded-3xl bg-white border border-brand-soft/90 shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div
                  class="relative h-28 bg-gradient-to-br overflow-hidden"
                  :class="cardThemes[member._themeIdx % cardThemes.length].banner"
                >
                  <div
                    class="absolute -right-6 -top-8 w-28 h-28 rounded-full blur-xl opacity-70 pointer-events-none"
                    :class="cardThemes[member._themeIdx % cardThemes.length].glow"
                  ></div>
                  <div
                    class="absolute -left-6 -bottom-10 w-24 h-24 rounded-full bg-white/10 pointer-events-none"
                  ></div>
                </div>

                <div class="px-6 pb-6 text-center">
                  <div class="-mt-16 mb-4 flex justify-center">
                    <div
                      class="relative w-32 h-32 rounded-full ring-4 ring-white shadow-xl bg-white overflow-hidden transition-transform duration-300 group-hover:scale-105"
                    >
                      <img
                        v-if="member.photoUrl || member.photo || member.avatar"
                        :src="member.photoUrl || member.photo || member.avatar"
                        :alt="member.name"
                        class="w-full h-full object-cover object-top"
                        loading="lazy"
                      />
                      <div
                        v-else
                        class="w-full h-full bg-brand-navy text-brand-lime font-extrabold text-3xl flex items-center justify-center"
                      >
                        {{ getInitials(member.name) }}
                      </div>
                    </div>
                  </div>

                  <h3 class="text-xl font-extrabold text-brand-navy leading-snug">
                    {{ member.name }}
                  </h3>

                  <div class="mt-2 flex justify-center">
                    <span
                      class="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider"
                      :class="cardThemes[member._themeIdx % cardThemes.length].badge"
                    >
                      {{ member.role }}
                    </span>
                  </div>

                  <p v-if="member.bio" class="mt-4 text-sm text-slate-600 leading-relaxed">
                    {{ member.bio }}
                  </p>
                </div>
              </div>

              <div>
                <div
                  v-if="member.linkedinUrl || member.linkedin"
                  class="px-6 pb-5 flex justify-center"
                >
                  <a
                    :href="member.linkedinUrl || member.linkedin"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-brand-soft/60 hover:bg-brand-soft text-xs font-extrabold text-brand-royal hover:text-brand-pink transition-colors"
                  >
                    <Linkedin class="w-3.5 h-3.5" />
                    Profil LinkedIn
                  </a>
                </div>
                <div
                  class="h-1.5 w-full bg-gradient-to-r origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"
                  :class="cardThemes[member._themeIdx % cardThemes.length].accentBar"
                ></div>
              </div>
            </article>
          </div>
        </div>

        <div v-else class="slash-card p-8 bg-white text-center text-slate-600 font-semibold">
          Notre équipe siège vous accompagne au quotidien depuis Doué-en-Anjou.
        </div>
      </div>
    </section>

    <section class="py-14 lg:py-20 bg-brand-navy text-white">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <h2 class="text-2xl sm:text-4xl font-extrabold">
          Envie de travailler <HighlightWord tone="lime">avec nous</HighlightWord> ?
        </h2>
        <p class="text-brand-soft/90 max-w-2xl mx-auto">
          Que vous cherchiez votre prochain poste près de chez vous ou que vous souhaitiez rejoindre l'aventure en tant que manager de carrières indépendant.
        </p>
        <div class="flex flex-wrap justify-center gap-4 pt-2">
          <RouterLink to="/recruteurs" class="btn-primary">
            Trouver un manager local
          </RouterLink>
          <RouterLink to="/espace-recruteurs" class="btn-lime">
            Devenir manager de carrières
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>
