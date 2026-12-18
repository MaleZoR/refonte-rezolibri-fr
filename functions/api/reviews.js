import { json } from './_lib/auth'
import { consumeRateLimit } from './_lib/rateLimit'

const ALLOWED_AUDIENCES = ['candidat', 'entreprise', 'manager']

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
  try {
    const { results } = await context.env.DB.prepare(
      "SELECT * FROM reviews WHERE status = 'approved' ORDER BY created_at DESC"
    ).all()

    const reviews = (results || []).map(mapReview)
    const count = reviews.length
    const avgRating = count
      ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / count) * 10) / 10
      : 0

    return json(
      { ok: true, count, avgRating, reviews },
      200,
      { 'Cache-Control': 'public, max-age=60' }
    )
  } catch {
    return json({ ok: false, error: 'Erreur lecture avis.' }, 500)
  }
}

export async function onRequestPost(context) {
  const body = await context.request.json().catch(() => null)
  if (!body) return json({ ok: false, error: 'Corps JSON invalide.' }, 400)

  if (body.website && String(body.website).trim() !== '') {
    return json({ ok: true, message: 'Merci pour votre avis !' }, 200)
  }

  const rl = await consumeRateLimit(context.env?.DB, context.request, 'reviews', 5, 60 * 60 * 1000)
  if (!rl.allowed) {
    return json(
      { ok: false, error: 'Trop d’avis soumis. Merci de réessayer plus tard.' },
      429,
      { 'Retry-After': String(rl.retryAfter) }
    )
  }

  const authorName = String(body.authorName || '').trim().slice(0, 120)
  const authorRole = String(body.authorRole || '').trim().slice(0, 120)
  const audience = String(body.audience || '').trim()
  const rating = Number(body.rating)
  const comment = String(body.comment || '').trim().slice(0, 2000)

  if (authorName.length < 2) {
    return json({ ok: false, error: 'Nom requis (2 caractères minimum).' }, 400)
  }
  if (!ALLOWED_AUDIENCES.includes(audience)) {
    return json({ ok: false, error: 'Audience invalide.' }, 400)
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return json({ ok: false, error: 'Note invalide (1 à 5).' }, 400)
  }
  if (comment.length < 10) {
    return json({ ok: false, error: 'Commentaire trop court (10 caractères minimum).' }, 400)
  }

  try {
    const id = crypto.randomUUID()
    const now = new Date().toISOString()
    await context.env.DB.prepare(
      `INSERT INTO reviews (id, author_name, author_role, audience, rating, comment, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`
    )
      .bind(id, authorName, authorRole, audience, rating, comment, now)
      .run()

    return json({ ok: true, id, message: 'Avis enregistré, en attente de modération.' }, 201)
  } catch {
    return json({ ok: false, error: 'Erreur enregistrement avis.' }, 500)
  }
}
