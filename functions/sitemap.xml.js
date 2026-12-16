const STATIC_PATHS = [
  '/',
  '/recruteurs',
  '/espace-entreprises',
  '/espace-entreprises-nos-solutions',
  '/espace-entreprises-guides-pratiques',
  '/espace-candidat-guide-emploi',
  '/category-entreprises-actualites-et-engagements',
  '/espace-recruteurs',
  '/espace-recruteurs-les-avantages',
  '/espace-recruteurs-rejoindre-le-reseau',
  '/envoyer-mon-cv',
  '/contact',
  '/mentions-legales',
]

export async function onRequestGet(context) {
  const origin = new URL(context.request.url).origin
  let dynamicUrls = []

  try {
    const { results } = await context.env.DB.prepare(
      'SELECT id, updated_at FROM recruiters WHERE active = 1 ORDER BY sort_order ASC'
    ).all()
    dynamicUrls = (results || []).map((row) => ({
      loc: `${origin}/recruteurs/${row.id}`,
      lastmod: (row.updated_at || new Date().toISOString()).slice(0, 10),
    }))
  } catch {}

  const staticXml = STATIC_PATHS.map(
    (p) => `  <url><loc>${origin}${p}</loc><changefreq>weekly</changefreq></url>`
  ).join('\n')

  const dynamicXml = dynamicUrls
    .map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><changefreq>weekly</changefreq></url>`)
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticXml}
${dynamicXml}
</urlset>`

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=600',
    },
  })
}
