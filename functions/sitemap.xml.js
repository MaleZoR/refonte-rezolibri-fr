import { buildSeoSlug } from './lib/seoSlug.js'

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

export async function onRequestGet(context) {
  const origin = new URL(context.request.url).origin
  const dynamicUrls = []

  try {
    const [recs, arts, jobsRes] = await Promise.all([
      context.env.DB.prepare('SELECT id, updated_at FROM recruiters WHERE active = 1').all(),
      context.env.DB.prepare('SELECT slug, updated_at FROM articles WHERE published = 1').all(),
      fetch('https://offres.rezolibri.fr/api/v1/offers?perPage=100&page=1', {
        headers: { Accept: 'application/json', 'User-Agent': 'Rezolibri-Sitemap/1.0' },
        cf: { cacheTtl: 300, cacheEverything: true },
      }).catch(() => null),
    ])

    for (const r of recs.results || []) {
      dynamicUrls.push({ loc: `${origin}/recruteurs/${r.id}`, lastmod: (r.updated_at || '').slice(0, 10) })
    }
    for (const a of arts.results || []) {
      dynamicUrls.push({ loc: `${origin}/guides/${a.slug}`, lastmod: (a.updated_at || '').slice(0, 10) })
    }
    if (jobsRes && jobsRes.ok) {
      const jobsData = await jobsRes.json()
      for (const o of jobsData.offers || []) {
        dynamicUrls.push({
          loc: `${origin}/offres/${buildSeoSlug(o)}`,
          lastmod: (o.updatedAt || o.publishedAt || '').slice(0, 10),
        })
      }
    }
  } catch {}

  const staticXml = STATIC_PATHS.map(
    (p) => `  <url><loc>${origin}${p}</loc><changefreq>weekly</changefreq></url>`
  ).join('\n')
  const dynamicXml = dynamicUrls
    .map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<changefreq>daily</changefreq></url>`)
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
