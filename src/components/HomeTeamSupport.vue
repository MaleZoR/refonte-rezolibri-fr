<script setup>
import { ref, computed, onMounted } from 'vue'
import { ArrowRight, Compass, Rocket, ShieldCheck, Linkedin } from 'lucide-vue-next'
import HighlightWord from './HighlightWord.vue'

const members = ref([])

onMounted(async () => {
  try {
    const res = await fetch('/api/team')
    const data = await res.json()
    if (res.ok && data.ok) members.value = data.members || []
  } catch {}
})

const displayMembers = computed(() => {
  if (members.value.length) return members.value.slice(0, 2)
  return [
    {
      id: 'support-demarrage',
      name: 'Accompagnement dédié',
      role: 'Lancement & Développement',
      bio: 'Un interlocuteur à vos côtés pour démarrer sereinement et structurer votre activité locale.',
      photo: '/images/rezolibri-recruteur01.webp',
      linkedin: '',
    },
    {
      id: 'support-outils',
      name: 'Pôle Métiers & Outils',
      role: 'Formation & Back-office',
      bio: 'Contrats, paie, facturation et outils de sourcing gérés pour vous laisser 100 % sur le terrain.',
      photo: '/images/rezolibri-recruteur-03.webp',
      linkedin: '',
    },
  ]
})

const pillars = [
  {
    icon: Compass,
    text: 'Pour accompagner votre lancement en toute autonomie, vous orienter et booster votre démarrage dès le premier jour.',
  },
  {
    icon: Rocket,
    text: 'Pour vous transmettre nos méthodes terrain, nos outils de sourcing et notre force de marque.',
  },
  {
    icon: ShieldCheck,
    text: 'Pour vous libérer de toute la gestion administrative : contrats, paie et facturation inclus.',
  },
]
</script>

<template>
  <section class="py-16 lg:py-20 bg-brand-cream">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="rounded-[2rem] bg-brand-ink text-white p-8 sm:p-12 lg:p-14 relative overflow-hidden shadow-2xl">
        <div class="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-brand-pink/20 blur-3xl pointer-events-none" />
        <div class="absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-brand-royal/30 blur-3xl pointer-events-none" />

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center relative z-10">
          <div class="lg:col-span-6 space-y-5">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <article
                v-for="m in displayMembers"
                :key="m.id"
                class="rounded-3xl bg-white/5 border border-white/10 p-5 flex flex-col justify-between hover:border-brand-pink/60 transition-colors duration-300"
              >
                <div>
                  <div class="relative aspect-square rounded-2xl overflow-hidden bg-brand-navy/60 mb-4">
                    <img
                      v-if="m.photo"
                      :src="m.photo"
                      :alt="m.name"
                      class="w-full h-full object-cover object-top"
                      loading="lazy"
                    />
                    <a
                      v-if="m.linkedin"
                      :href="m.linkedin"
                      target="_blank"
                      rel="noopener noreferrer"
                      :aria-label="`LinkedIn de ${m.name}`"
                      class="absolute bottom-2.5 right-2.5 w-11 h-11 rounded-full bg-white text-brand-navy flex items-center justify-center shadow-lg hover:bg-brand-lime transition-colors"
                    >
                      <Linkedin class="w-4 h-4" />
                    </a>
                  </div>
                  <h3 class="text-lg font-extrabold text-white leading-tight">{{ m.name }}</h3>
                  <p class="text-xs font-extrabold uppercase tracking-wider text-brand-lime mt-1">{{ m.role }}</p>
                  <p v-if="m.bio" class="text-xs text-slate-300 leading-relaxed mt-2.5 line-clamp-3">{{ m.bio }}</p>
                </div>
              </article>
            </div>

            <RouterLink
              v-if="members.length > 2"
              to="/qui-sommes-nous"
              class="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/10 hover:border-brand-lime/60 transition-colors"
            >
              <div class="flex -space-x-2">
                <img
                  v-for="m in members.slice(2, 6)"
                  :key="m.id"
                  :src="m.photo"
                  :alt="m.name"
                  class="w-9 h-9 rounded-full object-cover object-top border-2 border-brand-ink bg-brand-navy"
                />
              </div>
              <span class="min-w-0 text-xs font-bold text-slate-200">+ {{ members.length - 2 }} autres personnes au support</span>
              <ArrowRight class="w-4 h-4 text-brand-lime shrink-0" />
            </RouterLink>
          </div>

          <div class="lg:col-span-6 space-y-6">
            <h2 class="text-3xl sm:text-4xl font-extrabold leading-tight">
              Chez Rézolibri, vous êtes <HighlightWord variant="stabilo" tone="pink">indépendant</HighlightWord>... mais jamais seul
            </h2>
            <p class="text-slate-300 text-sm sm:text-base leading-relaxed">
              Derrière chaque Manager de carrières, il y a une équipe siège engagée pour vous épauler à chaque étape de votre aventure entrepreneuriale.
            </p>

            <div class="space-y-3.5">
              <div v-for="(p, idx) in pillars" :key="idx" class="flex items-start gap-3.5">
                <span class="w-9 h-9 rounded-xl bg-brand-lime/15 text-brand-lime flex items-center justify-center shrink-0 mt-0.5">
                  <component :is="p.icon" class="w-4 h-4" />
                </span>
                <p class="text-sm text-slate-200 leading-relaxed">{{ p.text }}</p>
              </div>
            </div>

            <div class="pt-2">
              <RouterLink to="/qui-sommes-nous" class="btn-primary">
                <span>Découvrir l'équipe Rézolibri</span>
                <ArrowRight class="w-4 h-4" />
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
