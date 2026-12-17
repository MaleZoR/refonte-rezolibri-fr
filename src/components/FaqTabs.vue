<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ChevronDown } from 'lucide-vue-next'
import { faqTabs } from '../data/faq'

const props = defineProps({
  defaultTab: { type: String, default: 'candidats' },
})

const activeTab = ref(props.defaultTab || faqTabs[0].id)
const openIndex = ref(0)

function selectTab(id) {
  activeTab.value = id
  openIndex.value = 0
}

function parseFaqSegments(text) {
  const segments = []
  const re = /\[([^\]]+)\]\(([^)]+)\)/g
  let last = 0
  let match
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) segments.push({ text: text.slice(last, match.index) })
    segments.push({ label: match[1], to: match[2] })
    last = match.index + match[0].length
  }
  if (last < text.length) segments.push({ text: text.slice(last) })
  return segments
}

let faqScriptEl = null

onMounted(() => {
  if (typeof document === 'undefined') return
  const existing = document.getElementById('rz-faq-jsonld')
  if (existing) existing.remove()
  const mainEntity = faqTabs.flatMap((t) =>
    t.items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') },
    }))
  )
  faqScriptEl = document.createElement('script')
  faqScriptEl.id = 'rz-faq-jsonld'
  faqScriptEl.type = 'application/ld+json'
  faqScriptEl.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity,
  })
  document.head.appendChild(faqScriptEl)
})

onUnmounted(() => {
  faqScriptEl?.remove()
})
</script>

<template>
  <section class="py-16 lg:py-24 bg-white">
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-10">
        <span class="section-tag mb-3">Une question ?</span>
        <h2 class="text-3xl sm:text-4xl font-extrabold text-brand-navy">Foire aux questions Rézolibri</h2>
        <p class="mt-3 text-slate-600 max-w-2xl mx-auto">
          Sélectionnez votre profil pour accéder aux réponses clés sur notre fonctionnement.
        </p>
      </div>

      <div class="flex flex-wrap justify-center gap-2.5 mb-8">
        <button
          v-for="tab in faqTabs"
          :key="tab.id"
          type="button"
          class="min-h-[48px] px-5 py-2.5 rounded-full font-bold text-sm active:scale-95 transition-all duration-300"
          :class="activeTab === tab.id
            ? 'bg-brand-navy text-white shadow-lg scale-[1.02]'
            : 'bg-brand-soft text-brand-navy hover:bg-brand-lavender/40'"
          @click="selectTab(tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>

      <div
        v-for="tab in faqTabs"
        v-show="activeTab === tab.id"
        :key="tab.id"
        class="space-y-3"
      >
        <div
          v-for="(item, idx) in tab.items"
          :key="item.q"
          class="border border-brand-lavender/40 rounded-2xl overflow-hidden bg-brand-cream transition-colors duration-300"
          :class="{ 'bg-white shadow-md': openIndex === idx }"
        >
          <button
            type="button"
            class="w-full min-h-[56px] px-4 sm:px-6 py-4 flex items-center justify-between gap-4 text-left font-bold text-brand-navy hover:bg-white transition-colors"
            @click="openIndex = openIndex === idx ? -1 : idx"
          >
            <span>{{ item.q }}</span>
            <ChevronDown
              class="w-5 h-5 shrink-0 text-brand-pink transition-transform duration-300"
              :class="{ 'rotate-180': openIndex === idx }"
            />
          </button>
          <div
            class="overflow-hidden transition-all duration-500 ease-in-out bg-white"
            :style="{ maxHeight: openIndex === idx ? '640px' : '0px', opacity: openIndex === idx ? 1 : 0 }"
          >
            <div class="px-4 sm:px-6 pb-5 text-slate-600 text-sm sm:text-base leading-relaxed">
              <template v-for="(seg, sIdx) in parseFaqSegments(item.a)" :key="sIdx">
                <RouterLink
                  v-if="seg.to"
                  :to="seg.to"
                  class="text-brand-pink font-bold underline decoration-brand-pink/50 hover:text-brand-royal transition"
                >
                  {{ seg.label }}
                </RouterLink>
                <template v-else>{{ seg.text }}</template>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
