import { buildSeoSlug } from './lib/seoSlug.js'

const CANONICAL_ORIGIN = 'https://www.rezolibri.fr'
const STATIC_PATHS = [
  '/',
  '/offres',
  '/recruteurs',
  '/qui-sommes-nous',
  '/espace-entreprises',
  '/espace-entreprises-nos-solutions',
  '/espace-entreprises-guides-pratiques',
  '/espace-candidat-guide-emploi',
  '/espace-recruteurs-guides',
  '/category-entreprises-actualites-et-engagements',
  '/espace-recruteurs',
  '/espace-recruteurs-les-avantages',
  '/espace-recruteurs-rejoindre-le-reseau',
  '/simulateur',
  '/donner-mon-avis',
  '/envoyer-mon-cv',
  '/contact',
  '/mentions-legales',
]

async function fetchAllOfferUrls(origin) {
  const urls = []
  for (let page = 1; page <= 10; page++) {
    const res = await fetch(`https://offres.rezolibri.fr/api/v1/offers?perPage=100&page=${page}`, {
      headers: { Accept: 'application/json', 'User-Agent': 'Rezolibri-Sitemap/1.0' },
      cf: { cacheTtl: 300, cacheEverything: true },
    }).catch(() => null)
    if (!res || !res.ok) break
    const data = await res.json().catch(() => null)
    const offers = data?.offers || []
    for (const o of offers) {
      urls.push({
        loc: `${origin}/offres/${buildSeoSlug(o)}`,
        lastmod: (o.updatedAt || o.publishedAt || '').slice(0, 10),
      })
    }
    const totalPages = Number(data?.totalPages || 0)
    if (offers.length < 100 || (totalPages > 0 && page >= totalPages)) break
  }
  return urls
}

export async function onRequestGet(context) {
  const origin = CANONICAL_ORIGIN
  const dynamicMap = new Map()

  try {
    const [recs, arts, offerUrls] = await Promise.all([
      context.env.DB.prepare('SELECT id, updated_at FROM recruiters WHERE active = 1').all(),
      context.env.DB.prepare('SELECT slug, updated_at FROM articles WHERE published = 1').all(),
      fetchAllOfferUrls(origin),
    ])

    for (const r of recs.results || []) {
      dynamicMap.set(`${origin}/recruteurs/${r.id}`, (r.updated_at || '').slice(0, 10))
    }
    for (const a of arts.results || []) {
      dynamicMap.set(`${origin}/guides/${a.slug}`, (a.updated_at || '').slice(0, 10))
    }
    for (const u of offerUrls) {
      dynamicMap.set(u.loc, u.lastmod)
    }
  } catch {}

  const staticXml = STATIC_PATHS.map(
    (p) => `  <url><loc>${origin}${p}</loc><changefreq>weekly</changefreq></url>`
  ).join('\n')

  const dynamicXml = [...dynamicMap.entries()]
    .map(([loc, lastmod]) => `  <url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}<changefreq>daily</changefreq></url>`)
    .join('\n')

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${staticXml}\n${dynamicXml}\n</urlset>`,
    {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=600',
      },
    }
  )
}
