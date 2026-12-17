const STOP_WORDS = new Set([
  'h', 'f', 'x', 'hfx', 'hf', 'cdi', 'cdd', 'interim', 'saisonnier', 'autres',
  'de', 'du', 'des', 'la', 'le', 'les', 'en', 'a', 'au', 'aux', 'sur', 'et', 'pour', 'par',
])

export function slugify(str = '') {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\bh\s*\/\s*f(\s*\/\s*x)?\b/gi, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function buildSeoSlug(o = {}) {
  const titlePart = slugify(o.jobTitle || 'offre')
  const cityPart = slugify(o.addressCity || '')
  const contractPart = slugify(o.contractType || '')
  const idPart = String(o.offerId || '').trim()
  const parts = [titlePart, cityPart, contractPart].filter(Boolean).join('-').slice(0, 80).replace(/-+$/g, '')
  if (!idPart) return o.slug || parts || 'offre'
  return parts ? `${parts}-${idPart}` : idPart
}

export function extractOfferId(slug = '') {
  const m = String(slug).match(/(\d{10,}x\d{10,})/)
  return m ? m[1] : String(slug).trim()
}

export function extractSlugKeywords(slug = '') {
  const cleaned = String(slug)
    .replace(/\d{10,}x\d{10,}/g, '')
    .split(/[^a-zA-Z0-9\u00C0-\u017F]+/)
    .map((w) => w.trim().toLowerCase())
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w))
  const unique = [...new Set(cleaned)]
  const label = unique
    .slice(0, 3)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
  return { keywords: unique, label }
}
