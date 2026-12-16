import { json, requireAdmin } from '../_lib/auth'

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function parseArticle(row) {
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
  const denied = await requireAdmin(context)
  if (denied) return denied

  const { results } = await context.env.DB.prepare(
    'SELECT * FROM articles ORDER BY created_at DESC'
  ).all()
  return json({ ok: true, articles: (results || []).map(parseArticle) })
}

export async function onRequestPost(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const body = await context.request.json().catch(() => null)
  const title = String(body?.title || '').trim()
  if (!title) return json({ ok: false, error: 'Le titre est obligatoire.' }, 400)

  const now = new Date().toISOString()
  const baseSlug = slugify(body.slug || title) || 'article'
  const slug = body.slug ? baseSlug : `${baseSlug}-${Date.now().toString(36)}`
  const id = String(body.id || crypto.randomUUID())

  await context.env.DB.prepare(
    `INSERT INTO articles (id, slug, title, audience, categories, excerpt, content, image, published, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      id,
      slug,
      title,
      String(body.audience || 'both').trim(),
      JSON.stringify(Array.isArray(body.categories) ? body.categories : []),
      String(body.excerpt || '').trim(),
      String(body.content || '').trim(),
      String(body.image || '').trim(),
      body.published === false || body.published === 0 ? 0 : 1,
      now,
      now
    )
    .run()

  return json({ ok: true, id, slug }, 201)
}

export async function onRequestPut(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const body = await context.request.json().catch(() => null)
  const title = String(body?.title || '').trim()
  if (!body?.id || !title) {
    return json({ ok: false, error: 'ID et titre sont obligatoires.' }, 400)
  }

  const slug = slugify(body.slug || title) || 'article'
  const now = new Date().toISOString()
  await context.env.DB.prepare(
    `UPDATE articles
     SET slug = ?, title = ?, audience = ?, categories = ?, excerpt = ?, content = ?, image = ?, published = ?, updated_at = ?
     WHERE id = ?`
  )
    .bind(
      slug,
      title,
      String(body.audience || 'both').trim(),
      JSON.stringify(Array.isArray(body.categories) ? body.categories : []),
      String(body.excerpt || '').trim(),
      String(body.content || '').trim(),
      String(body.image || '').trim(),
      body.published === false || body.published === 0 ? 0 : 1,
      now,
      String(body.id)
    )
    .run()

  return json({ ok: true })
}

export async function onRequestDelete(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const id = new URL(context.request.url).searchParams.get('id')
  if (!id) return json({ ok: false, error: 'ID manquant.' }, 400)

  await context.env.DB.prepare('DELETE FROM articles WHERE id = ?').bind(id).run()
  return json({ ok: true })
}
