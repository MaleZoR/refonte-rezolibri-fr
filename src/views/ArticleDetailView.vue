<script setup>
import { ref, computed, watch, onUnmounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { ArrowLeft, Calendar, ChevronRight, MessageSquare, Sparkles, Tag } from 'lucide-vue-next'
import HighlightWord from '../components/HighlightWord.vue'

const route = useRoute()

const article = ref(null)
const relatedArticles = ref([])
const loading = ref(true)
const error = ref('')

const contentBlocks = computed(() => {
  const raw = article.value?.content || ''
  const lines = raw.split(/\r?\n/)
  const blocks = []
  let listItems = []

  const flushList = () => {
    if (listItems.length) {
      blocks.push({ type: 'list', items: [...listItems] })
      listItems = []
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) continue

    if (/^[-•✔]\s+/.test(line)) {
      listItems.push(line.replace(/^[-•✔]\s+/, ''))
      continue
    }

    flushList()

    if (/^###+\s+/.test(line)) {
      blocks.push({ type: 'h3', text: line.replace(/^###+\s+/, '') })
    } else if (/^##\s+/.test(line)) {
      blocks.push({ type: 'h2', text: line.replace(/^##\s+/, '') })
    } else {
      blocks.push({ type: 'p', text: line })
    }
  }
  flushList()
  return blocks
})

const categories = computed(() => {
  const cats = article.value?.categories
  if (Array.isArray(cats)) return cats
  if (typeof cats === 'string' && cats.trim()) {
    return cats.split(',').map((c) => c.trim()).filter(Boolean)
  }
  return []
})

function updateMetaTag(name, content) {
  if (!content) return
  let tag = document.querySelector(`meta[name="${name}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute('name', name)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function updateCanonical(url) {
  let link = document.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', url)
}

function removeJsonLd() {
  const existing = document.getElementById('article-jsonld')
  if (existing) existing.remove()
}

function injectJsonLd(art) {
  removeJsonLd()
  if (!art) return
  const origin = window.location.origin
  const pageUrl = `${origin}/guides/${art.slug || route.params.slug}`

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: art.title || '',
        description: art.excerpt || art.metaDescription || '',
        image: art.coverUrl || art.image ? [art.coverUrl || art.image] : undefined,
        datePublished: art.publishedAt || art.createdAt || art.date || undefined,
        dateModified: art.updatedAt || art.publishedAt || art.date || undefined,
        author: {
          '@type': 'Organization',
          name: 'Rézolibri',
          url: origin,
        },
        publisher: {
          '@type': 'Organization',
          name: 'Rézolibri — SASU COLIBRI SOLUTION RH',
          url: origin,
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': pageUrl,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Accueil',
            item: origin,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Guides',
            item: `${origin}/espace-candidat-guide-emploi`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: art.title || 'Article',
            item: pageUrl,
          },
        ],
      },
    ],
  }

  const script = document.createElement('script')
  script.id = 'article-jsonld'
  script.type = 'application/ld+json'
  script.textContent = JSON.stringify(schema)
  document.head.appendChild(script)
}

async function fetchArticle(slug) {
  if (!slug) return
  loading.value = true
  error.value = ''
  try {
    const res = await fetch(`/api/articles/${encodeURIComponent(slug)}`)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Article introuvable.')

    const item = data.article || data
    article.value = item
    relatedArticles.value = Array.isArray(data.related) ? data.related.slice(0, 3) : []

    const pageTitle = item.metaTitle || (item.title ? `${item.title} | Rézolibri` : 'Guide | Rézolibri')
    document.title = pageTitle
    updateMetaTag('description', item.metaDescription || item.excerpt || '')
    updateCanonical(`${window.location.origin}/guides/${item.slug || slug}`)
    injectJsonLd(item)
  } catch (e) {
    article.value = null
    relatedArticles.value = []
    error.value = e.message || 'Impossible de charger cet article.'
    removeJsonLd()
  } finally {
    loading.value = false
  }
}

watch(
  () => route.params.slug,
  (slug) => {
    if (slug) fetchArticle(String(slug))
  },
  { immediate: true }
)

onUnmounted(() => {
  removeJsonLd()
})
</script>

<template>
  <div class="bg-brand-cream min-h-screen min-h-dvh">
    <section class="bg-brand-navy text-white pt-32 pb-14 lg:pt-36 lg:pb-20 relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <nav aria-label="Fil d'Ariane" class="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold text-brand-lavender mb-6">
          <RouterLink to="/" class="inline-flex items-center min-h-[44px] px-1 hover:text-brand-lime transition-colors">Accueil</RouterLink>
          <ChevronRight class="w-4 h-4 opacity-70" />
          <RouterLink to="/espace-candidat-guide-emploi" class="inline-flex items-center min-h-[44px] px-1 hover:text-brand-lime transition-colors">Guides</RouterLink>
          <ChevronRight class="w-4 h-4 opacity-70" />
          <span class="text-white truncate min-w-0 max-w-full sm:max-w-md">{{ article?.title || 'Article' }}</span>
        </nav>

        <div v-if="loading" class="space-y-4 animate-pulse">
          <div class="h-6 w-40 bg-white/15 rounded-full" />
          <div class="h-12 w-full bg-white/15 rounded-2xl" />
          <div class="h-5 w-48 bg-white/15 rounded-full" />
        </div>

        <template v-else-if="article">
          <div v-if="categories.length" class="flex flex-wrap gap-2 mb-4">
            <span
              v-for="cat in categories"
              :key="cat"
              class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-brand-pink/20 border border-brand-pink/40 text-brand-pinkSoft text-xs font-extrabold uppercase tracking-wider"
            >
              <Tag class="w-3.5 h-3.5 text-brand-pink" />
              {{ cat }}
            </span>
          </div>

          <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight text-white max-w-4xl">
            {{ article.title }}
          </h1>

          <div class="mt-5 flex flex-wrap items-center gap-4 text-sm font-semibold text-brand-soft/90">
            <span v-if="article.date || article.publishedAt" class="inline-flex items-center gap-2">
              <Calendar class="w-4 h-4 text-brand-lime" />
              {{ article.date || article.publishedAt }}
            </span>
            <span v-if="article.readTime" class="px-3 py-1 rounded-full bg-white/10 text-xs font-bold">
              {{ article.readTime }}
            </span>
          </div>
        </template>

        <template v-else>
          <h1 class="text-3xl sm:text-4xl font-extrabold">
            Guide <HighlightWord tone="lime">introuvable</HighlightWord>
          </h1>
          <p class="mt-3 text-brand-soft/90">{{ error }}</p>
        </template>
      </div>
    </section>

    <section class="py-12 lg:py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div v-if="loading" class="slash-card p-8 sm:p-12 space-y-6 animate-pulse">
          <div class="h-72 w-full bg-brand-soft rounded-2xl" />
          <div class="space-y-3">
            <div class="h-4 w-full bg-brand-soft rounded" />
            <div class="h-4 w-11/12 bg-brand-soft rounded" />
            <div class="h-4 w-4/5 bg-brand-soft rounded" />
          </div>
        </div>

        <div v-else-if="error || !article" class="slash-card p-8 sm:p-12 text-center space-y-5">
          <p class="text-lg font-bold text-brand-navy">{{ error || 'Cet article n\'existe pas ou a été déplacé.' }}</p>
          <RouterLink to="/espace-candidat-guide-emploi" class="btn-primary">
            <ArrowLeft class="w-4 h-4" />
            Retour aux guides
          </RouterLink>
        </div>

        <article v-else class="space-y-12 break-words">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div class="lg:col-span-8 min-w-0 space-y-8">
              <div v-if="article.coverUrl || article.image" class="rounded-3xl overflow-hidden shadow-card border-2 border-brand-soft bg-white">
                <img
                  :src="article.coverUrl || article.image"
                  :alt="article.title"
                  class="w-full max-h-[460px] object-cover"
                />
              </div>

              <div class="slash-card p-6 sm:p-10 lg:p-12 space-y-6 bg-white">
                <p v-if="article.excerpt" class="text-lg sm:text-xl font-bold text-brand-navy leading-relaxed border-l-4 border-brand-pink pl-4">
                  {{ article.excerpt }}
                </p>

                <div class="space-y-4">
                  <template v-for="(block, idx) in contentBlocks" :key="idx">
                    <h2
                      v-if="block.type === 'h2'"
                      class="text-2xl sm:text-3xl font-extrabold text-brand-navy pt-5 leading-snug"
                    >
                      {{ block.text }}
                    </h2>
                    <h3
                      v-else-if="block.type === 'h3'"
                      class="text-lg sm:text-xl font-extrabold text-brand-royal pt-3 leading-snug"
                    >
                      {{ block.text }}
                    </h3>
                    <ul v-else-if="block.type === 'list'" class="space-y-2.5 pl-1 py-1">
                      <li
                        v-for="(item, liIdx) in block.items"
                        :key="liIdx"
                        class="flex items-start gap-3 text-brand-ink text-base sm:text-lg leading-relaxed"
                      >
                        <span class="w-2 h-2 rounded-full bg-brand-pink mt-2.5 shrink-0" />
                        <span>{{ item }}</span>
                      </li>
                    </ul>
                    <p v-else class="text-brand-ink text-base sm:text-lg leading-relaxed">
                      {{ block.text }}
                    </p>
                  </template>
                </div>
              </div>
            </div>

            <aside class="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
              <div class="rounded-3xl bg-brand-navy text-white p-7 sm:p-8 shadow-card relative overflow-hidden space-y-5">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-lime text-brand-ink text-xs font-extrabold uppercase tracking-wider">
                  <Sparkles class="w-3.5 h-3.5" />
                  Accompagnement humain
                </span>
                <h2 class="text-2xl font-extrabold leading-tight">
                  Échanger avec un <HighlightWord tone="pink">manager de carrières</HighlightWord>
                </h2>
                <p class="text-sm text-brand-soft/90 leading-relaxed">
                  Besoin d'un conseil personnalisé sur votre recherche d'emploi ou vos recrutements locaux ? Nos managers de carrières vous répondent en direct.
                </p>
                <div class="flex flex-col gap-3 pt-1">
                  <RouterLink to="/contact" class="btn-primary w-full justify-center">
                    <MessageSquare class="w-4 h-4" />
                    Nous contacter
                  </RouterLink>
                  <RouterLink to="/recruteurs" class="btn-lime w-full justify-center">
                    Trouver mon manager
                  </RouterLink>
                </div>
              </div>

              <div class="slash-card bg-white">
                <RouterLink
                  to="/espace-candidat-guide-emploi"
                  class="flex w-full min-h-[48px] items-center gap-2 p-5 text-sm font-extrabold text-brand-royal hover:text-brand-pink transition-colors"
                >
                  <ArrowLeft class="w-4 h-4" />
                  Retour à tous les guides
                </RouterLink>
              </div>
            </aside>
          </div>

          <div v-if="relatedArticles.length" class="pt-4">
            <h2 class="text-2xl sm:text-3xl font-extrabold text-brand-navy mb-6">
              À lire <HighlightWord variant="stabilo" tone="lime">aussi</HighlightWord>
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              <RouterLink
                v-for="rel in relatedArticles"
                :key="rel.slug || rel.id"
                :to="`/guides/${rel.slug || rel.id}`"
                class="slash-card overflow-hidden flex flex-col group hover:-translate-y-1 transition-transform duration-300 bg-white"
              >
                <img
                  v-if="rel.coverUrl || rel.image"
                  :src="rel.coverUrl || rel.image"
                  :alt="rel.title"
                  class="w-full h-40 object-cover"
                  loading="lazy"
                />
                <div class="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p v-if="rel.date || rel.publishedAt" class="text-xs font-bold text-brand-pink mb-1.5">
                      {{ rel.date || rel.publishedAt }}
                    </p>
                    <h3 class="text-base font-extrabold text-brand-navy group-hover:text-brand-violet transition-colors leading-snug">
                      {{ rel.title }}
                    </h3>
                  </div>
                  <span class="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-brand-royal">
                    Lire le guide
                    <ChevronRight class="w-3.5 h-3.5" />
                  </span>
                </div>
              </RouterLink>
            </div>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>
