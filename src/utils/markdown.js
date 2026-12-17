/**
 * Utilitaires Markdown pour l'éditeur admin et le rendu public sécurisé.
 */

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function sanitizeHref(url) {
  const trimmed = String(url || '').trim()
  if (/^(https?:\/\/|\/|mailto:)/i.test(trimmed)) return trimmed
  return '#'
}

export function renderInlineMarkdown(text) {
  let html = escapeHtml(text)
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const safeUrl = escapeHtml(sanitizeHref(url))
    return `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="text-brand-pink font-semibold underline decoration-brand-pink/50 hover:text-brand-royal transition">${label}</a>`
  })
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-brand-navy">$1</strong>')
  html = html.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em class="italic">$2</em>')
  return html
}

export function parseArticleBlocks(raw) {
  const lines = String(raw || '').split(/\r?\n/)
  const blocks = []
  let listItems = []

  const flushList = () => {
    if (!listItems.length) return
    blocks.push({ type: 'list', items: [...listItems] })
    listItems = []
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) {
      flushList()
      continue
    }

    if (/^[-•✔*]\s+/.test(line)) {
      listItems.push(line.replace(/^[-•✔*]\s+/, ''))
      continue
    }

    flushList()

    if (/^###+\s+/.test(line)) {
      blocks.push({ type: 'h3', text: line.replace(/^###+\s+/, '') })
    } else if (/^##\s+/.test(line)) {
      blocks.push({ type: 'h2', text: line.replace(/^##\s+/, '') })
    } else if (/^#\s+/.test(line)) {
      blocks.push({ type: 'h2', text: line.replace(/^#\s+/, '') })
    } else if (/^>\s+/.test(line)) {
      blocks.push({ type: 'quote', text: line.replace(/^>\s+/, '') })
    } else {
      blocks.push({ type: 'p', text: line })
    }
  }
  flushList()
  return blocks
}

function nodeToMd(node, listDepth = 0) {
  if (node.nodeType === 3) return node.textContent.replace(/\u00a0/g, ' ')
  if (node.nodeType !== 1) return ''

  const tag = node.tagName.toLowerCase()
  const childrenMd = () => Array.from(node.childNodes).map((c) => nodeToMd(c, listDepth)).join('')

  if (tag === 'h1' || tag === 'h2') return `\n\n## ${childrenMd().trim()}\n\n`
  if (tag === 'h3' || tag === 'h4') return `\n\n### ${childrenMd().trim()}\n\n`
  if (tag === 'strong' || tag === 'b') {
    const inner = childrenMd().trim()
    return inner ? `**${inner}**` : ''
  }
  if (tag === 'em' || tag === 'i') {
    const inner = childrenMd().trim()
    return inner ? `*${inner}*` : ''
  }
  if (tag === 'a') {
    const href = node.getAttribute('href') || ''
    const label = childrenMd().trim()
    return href && label ? `[${label}](${href})` : label
  }
  if (tag === 'blockquote') {
    const inner = childrenMd().trim().replace(/\n+/g, ' ')
    return inner ? `\n\n> ${inner}\n\n` : ''
  }
  if (tag === 'li') {
    const inner = childrenMd().trim().replace(/\n+/g, ' ')
    return inner ? `- ${inner}\n` : ''
  }
  if (tag === 'ul' || tag === 'ol') return `\n${childrenMd()}\n`
  if (tag === 'br') return '\n'
  if (tag === 'p' || tag === 'div' || tag === 'section') {
    const inner = childrenMd().trim()
    return inner ? `\n\n${inner}\n\n` : ''
  }
  if (tag === 'style' || tag === 'script' || tag === 'meta') return ''
  return childrenMd()
}

export function htmlToMarkdown(html) {
  if (!html || typeof DOMParser === 'undefined') return ''
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return nodeToMd(doc.body)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
