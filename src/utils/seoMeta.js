export const CANONICAL_ORIGIN = 'https://www.rezolibri.fr'
export const DEFAULT_OG_IMAGE = `${CANONICAL_ORIGIN}/images/rezolibri-hero01.webp`

function upsertMeta(attr, key, content) {
  if (typeof document === 'undefined') return
  let el = document.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertCanonical(url) {
  if (typeof document === 'undefined') return
  let link = document.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', url)
}

function syncRobots(noindex) {
  if (typeof document === 'undefined') return
  const existing = document.querySelector('meta[name="robots"]')
  if (noindex) {
    upsertMeta('name', 'robots', 'noindex, follow')
  } else if (existing) {
    existing.remove()
  }
}

export function applyRouteSeo({ title, description, path = '/', image = DEFAULT_OG_IMAGE, noindex = false } = {}) {
  if (typeof document === 'undefined') return
  const cleanPath = path === '/' ? '/' : `/${String(path).replace(/^\/+|\/+$/g, '')}`
  const canonicalUrl = `${CANONICAL_ORIGIN}${cleanPath}`
  const safeTitle = title || 'Rézolibri — Recrutement local, intérim, CDD et CDI'
  const safeDesc =
    description ||
    'Rézolibri relie candidats, entreprises et managers de carrières locaux en France : offres CDI, CDD, intérim et solutions RH territoriales.'
  const safeImage = image || DEFAULT_OG_IMAGE

  document.title = safeTitle
  upsertMeta('name', 'description', safeDesc)
  upsertCanonical(canonicalUrl)

  upsertMeta('property', 'og:title', safeTitle)
  upsertMeta('property', 'og:description', safeDesc)
  upsertMeta('property', 'og:url', canonicalUrl)
  upsertMeta('property', 'og:image', safeImage)

  upsertMeta('name', 'twitter:title', safeTitle)
  upsertMeta('name', 'twitter:description', safeDesc)
  upsertMeta('name', 'twitter:image', safeImage)

  syncRobots(noindex)
}
