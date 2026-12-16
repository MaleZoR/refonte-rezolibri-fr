import { json, requireAdmin } from '../_lib/auth'

const ALLOWED_STATUSES = ['approved', 'rejected', 'pending']

function mapReview(row) {
  return {
    id: row.id,
    authorName: row.author_name,
    authorRole: row.author_role || '',
    audience: row.audience,
    rating: Number(row.rating),
    comment: row.comment,
    status: row.status,
    createdAt: row.created_at,
  }
}

export async function onRequestGet(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const { results } = await context.env.DB.prepare(
    'SELECT * FROM reviews ORDER BY created_at DESC'
  ).all()
  return json({ ok: true, reviews: (results || []).map(mapReview) })
}

export async function onRequestPut(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const body = await context.request.json().catch(() => null)
  const id = String(body?.id || '').trim()
  const status = String(body?.status || '').trim()
  if (!id || !ALLOWED_STATUSES.includes(status)) {
    return json({ ok: false, error: 'ID ou statut invalide.' }, 400)
  }

  await context.env.DB.prepare('UPDATE reviews SET status = ? WHERE id = ?')
    .bind(status, id)
    .run()
  return json({ ok: true })
}

export async function onRequestDelete(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const id = new URL(context.request.url).searchParams.get('id')
  if (!id) return json({ ok: false, error: 'ID manquant.' }, 400)

  await context.env.DB.prepare('DELETE FROM reviews WHERE id = ?').bind(id).run()
  return json({ ok: true })
}
