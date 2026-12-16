import { json } from '../_lib/auth'

function mapArticle(row) {
  let categories = []
  try { categories = JSON.parse(row.categories || '[]') } catch {}
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    audience: row.audience || 'both',
    categories: Array.isArray(categories) ? categories : [],
    excerpt: row.excerpt || '',
    content: row.content || '',
    image: row.image || '',
    published: Boolean(row.published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function onRequestGet(context) {
  const slug = String(context.params?.slug || '').trim()
  if (!slug) return json({ ok: false, error: 'Slug manquant.' }, 400)

  try {
    const row = await context.env.DB.prepare(
      'SELECT * FROM articles WHERE slug = ? AND published = 1'
    )
      .bind(slug)
      .first()

    if (!row) return json({ ok: false, error: 'Article introuvable.' }, 404)

    const { results } = await context.env.DB.prepare(
      'SELECT * FROM articles WHERE slug != ? AND published = 1 ORDER BY created_at DESC LIMIT 3'
    )
      .bind(slug)
      .all()

    return json(
      {
        ok: true,
        article: mapArticle(row),
        related: (results || []).map(mapArticle),
      },
      200,
      { 'Cache-Control': 'public, max-age=60' }
    )
  } catch {
    return json({ ok: false, error: 'Erreur lecture article.' }, 500)
  }
}
