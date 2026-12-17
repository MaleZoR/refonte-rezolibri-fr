<script setup>
import { ref, computed, nextTick } from 'vue'
import { Bold, Italic, List, Quote, Link as LinkIcon, Eye, Edit3, Sparkles } from 'lucide-vue-next'
import { parseArticleBlocks, renderInlineMarkdown, htmlToMarkdown } from '../../utils/markdown'

const props = defineProps({
  modelValue: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])

const tab = ref('write')
const textareaRef = ref(null)
const pasteConverted = ref(false)
const linkModalOpen = ref(false)
const linkUrl = ref('https://')
let pasteTimer = null

const content = computed({
  get: () => props.modelValue || '',
  set: (val) => emit('update:modelValue', val),
})

const previewBlocks = computed(() => parseArticleBlocks(content.value))

const insertAtCursor = async (before, after = '', placeholder = '') => {
  const el = textareaRef.value
  if (!el) return
  const start = el.selectionStart ?? content.value.length
  const end = el.selectionEnd ?? content.value.length
  const selected = content.value.slice(start, end) || placeholder
  const next = content.value.slice(0, start) + before + selected + after + content.value.slice(end)
  content.value = next
  await nextTick()
  el.focus()
  const cursorStart = start + before.length
  el.setSelectionRange(cursorStart, cursorStart + selected.length)
}

const prefixLine = async (prefix, placeholder = 'Titre') => {
  const el = textareaRef.value
  if (!el) return
  const start = el.selectionStart ?? content.value.length
  const lineStart = content.value.lastIndexOf('\n', Math.max(0, start - 1)) + 1
  const lineEnd = content.value.indexOf('\n', start)
  const endPos = lineEnd === -1 ? content.value.length : lineEnd
  const currentLine = content.value.slice(lineStart, endPos)
  const cleaned = currentLine.replace(/^(#{1,3}|[-•✔*]|>)\s+/, '')
  const inserted = prefix + (cleaned || placeholder)
  content.value = content.value.slice(0, lineStart) + inserted + content.value.slice(endPos)
  await nextTick()
  el.focus()
  el.setSelectionRange(lineStart + prefix.length, lineStart + inserted.length)
}

const insertLink = () => {
  linkUrl.value = 'https://'
  linkModalOpen.value = !linkModalOpen.value
}

const confirmInsertLink = () => {
  const url = linkUrl.value.trim()
  if (url && url !== 'https://') {
    insertAtCursor('[', `](${url})`, 'texte du lien')
  }
  linkModalOpen.value = false
}

const onPaste = (e) => {
  const html = e.clipboardData?.getData('text/html')
  if (!html || !/<(h[1-4]|strong|b|em|i|ul|ol|li|blockquote|a|p|div)\b/i.test(html)) return
  const md = htmlToMarkdown(html)
  if (!md) return
  e.preventDefault()
  const el = textareaRef.value
  const start = el?.selectionStart ?? content.value.length
  const end = el?.selectionEnd ?? content.value.length
  content.value = content.value.slice(0, start) + md + content.value.slice(end)
  pasteConverted.value = true
  clearTimeout(pasteTimer)
  pasteTimer = setTimeout(() => { pasteConverted.value = false }, 3500)
}
</script>

<template>
  <div class="rounded-2xl border border-brand-lavender/50 bg-brand-cream overflow-hidden">
    <div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-white border-b border-brand-lavender/40">
      <div class="flex flex-wrap items-center gap-1">
        <button
          type="button"
          :disabled="tab === 'preview'"
          @click="prefixLine('## ', 'Grand titre')"
          class="min-h-[44px] px-2.5 rounded-lg text-xs font-extrabold text-brand-navy hover:bg-brand-cream disabled:opacity-40 transition"
          title="Grand titre (H2)"
        >
          H2
        </button>
        <button
          type="button"
          :disabled="tab === 'preview'"
          @click="prefixLine('### ', 'Sous-titre')"
          class="min-h-[44px] px-2.5 rounded-lg text-xs font-extrabold text-brand-royal hover:bg-brand-cream disabled:opacity-40 transition"
          title="Sous-titre (H3)"
        >
          H3
        </button>
        <button
          type="button"
          :disabled="tab === 'preview'"
          @click="insertAtCursor('**', '**', 'texte en gras')"
          class="min-h-[44px] px-2.5 rounded-lg text-brand-navy hover:bg-brand-cream disabled:opacity-40 transition"
          title="Gras"
        >
          <Bold class="w-4 h-4" />
        </button>
        <button
          type="button"
          :disabled="tab === 'preview'"
          @click="insertAtCursor('*', '*', 'texte en italique')"
          class="min-h-[44px] px-2.5 rounded-lg text-brand-navy hover:bg-brand-cream disabled:opacity-40 transition"
          title="Italique"
        >
          <Italic class="w-4 h-4" />
        </button>
        <button
          type="button"
          :disabled="tab === 'preview'"
          @click="prefixLine('- ', 'Élément de liste')"
          class="min-h-[44px] px-2.5 rounded-lg text-brand-navy hover:bg-brand-cream disabled:opacity-40 transition"
          title="Liste à puces"
        >
          <List class="w-4 h-4" />
        </button>
        <button
          type="button"
          :disabled="tab === 'preview'"
          @click="prefixLine('> ', 'Citation')"
          class="min-h-[44px] px-2.5 rounded-lg text-brand-navy hover:bg-brand-cream disabled:opacity-40 transition"
          title="Citation"
        >
          <Quote class="w-4 h-4" />
        </button>
        <button
          type="button"
          :disabled="tab === 'preview'"
          @click="insertLink"
          class="min-h-[44px] px-2.5 rounded-lg text-brand-navy hover:bg-brand-cream disabled:opacity-40 transition"
          title="Insérer un lien"
        >
          <LinkIcon class="w-4 h-4" />
        </button>
      </div>

      <div class="flex items-center gap-1 bg-brand-cream p-1 rounded-xl">
        <button
          type="button"
          @click="tab = 'write'"
          :class="tab === 'write' ? 'bg-white text-brand-navy shadow-sm' : 'text-slate-600'"
          class="min-h-[38px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition"
        >
          <Edit3 class="w-3.5 h-3.5" /> Écrire
        </button>
        <button
          type="button"
          @click="tab = 'preview'"
          :class="tab === 'preview' ? 'bg-white text-brand-navy shadow-sm' : 'text-slate-600'"
          class="min-h-[38px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition"
        >
          <Eye class="w-3.5 h-3.5" /> Aperçu
        </button>
      </div>
    </div>

    <div v-if="linkModalOpen && tab === 'write'" class="px-3.5 py-2.5 bg-white border-b border-brand-lavender/40 flex flex-wrap items-center gap-2">
      <input
        v-model="linkUrl"
        type="url"
        placeholder="https://..."
        class="flex-1 min-w-[200px] min-h-[44px] px-3 rounded-xl bg-brand-cream border border-brand-lavender/50 text-base sm:text-sm text-brand-navy"
        @keydown.enter.prevent="confirmInsertLink"
      />
      <button type="button" class="min-h-[44px] px-3.5 rounded-xl bg-brand-navy text-white text-xs font-bold cursor-pointer" @click="confirmInsertLink">
        Insérer
      </button>
      <button type="button" class="min-h-[44px] px-3 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer" @click="linkModalOpen = false">
        Annuler
      </button>
    </div>

    <div v-if="pasteConverted" class="px-3.5 py-2 bg-brand-lime/20 text-brand-navy text-xs font-bold flex items-center gap-1.5">
      <Sparkles class="w-3.5 h-3.5 text-brand-royal shrink-0" />
      Mise en forme Word / Google Docs convertie automatiquement en Markdown propre.
    </div>

    <textarea
      v-if="tab === 'write'"
      ref="textareaRef"
      v-model="content"
      @paste="onPaste"
      rows="10"
      placeholder="Rédigez ou collez directement depuis Word, Google Docs ou ChatGPT..."
      class="w-full min-h-[220px] p-3.5 bg-brand-cream text-base sm:text-sm text-brand-ink focus:outline-none"
    />

    <div v-else class="p-4 sm:p-5 bg-white min-h-[220px] space-y-3">
      <p v-if="!previewBlocks.length" class="text-sm text-slate-400 italic">Aucun contenu à prévisualiser.</p>
      <template v-for="(block, idx) in previewBlocks" :key="idx">
        <h2 v-if="block.type === 'h2'" class="text-xl font-extrabold text-brand-navy pt-2" v-html="renderInlineMarkdown(block.text)" />
        <h3 v-else-if="block.type === 'h3'" class="text-base font-extrabold text-brand-royal pt-1" v-html="renderInlineMarkdown(block.text)" />
        <blockquote v-else-if="block.type === 'quote'" class="border-l-4 border-brand-pink pl-3.5 py-1 italic text-slate-700 bg-brand-cream/60 rounded-r-xl" v-html="renderInlineMarkdown(block.text)" />
        <ul v-else-if="block.type === 'list'" class="space-y-1.5 pl-1">
          <li v-for="(item, i) in block.items" :key="i" class="flex items-start gap-2.5 text-sm text-brand-ink">
            <span class="w-2 h-2 rounded-full bg-brand-pink mt-1.5 shrink-0" />
            <span v-html="renderInlineMarkdown(item)" />
          </li>
        </ul>
        <p v-else class="text-sm text-brand-ink leading-relaxed" v-html="renderInlineMarkdown(block.text)" />
      </template>
    </div>

    <div class="px-3.5 py-2 bg-white/70 border-t border-brand-lavender/30 text-[11px] text-slate-500">
      Astuce — Collez directement un texte depuis Word, Google Docs ou ChatGPT, la mise en forme est convertie toute seule.
    </div>
  </div>
</template>
