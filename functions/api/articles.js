import { json } from './_lib/auth'

const VALID_AUDIENCES = ['candidats', 'entreprises', 'recruteurs']

function formatFrDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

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
    publishedDate: formatFrDate(row.created_at),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function onRequestGet(context) {
  try {
    const audience = new URL(context.request.url).searchParams.get('audience')
    const hasAudience = audience && VALID_AUDIENCES.includes(audience)
    const sql = hasAudience
      ? "SELECT * FROM articles WHERE published = 1 AND (audience = ? OR audience = 'both') ORDER BY created_at DESC"
      : 'SELECT * FROM articles WHERE published = 1 ORDER BY created_at DESC'

    const stmt = context.env.DB.prepare(sql)
    const { results } = hasAudience ? await stmt.bind(audience).all() : await stmt.all()

    return json(
      { ok: true, articles: (results || []).map(mapArticle) },
      200,
      { 'Cache-Control': 'public, max-age=60' }
    )
  } catch {
    return json({ ok: false, error: 'Erreur lecture articles.' }, 500)
  }
}
