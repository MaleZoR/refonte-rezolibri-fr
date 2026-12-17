import { json, requireAdmin } from '../../_lib/auth'

export async function onRequestGet(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const res = await context.env.DB.prepare(
    'SELECT id, name, url, created_at AS createdAt FROM simulator_campaigns ORDER BY created_at DESC'
  ).all()
  return json({ ok: true, campaigns: res.results || [] })
}

export async function onRequestPost(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const body = await context.request.json().catch(() => ({}))
  const slug = String(body.name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)

  if (!slug) return json({ ok: false, error: 'Nom de campagne requis' }, 400)

  const origin = new URL(context.request.url).origin
  const url = `${origin}/simulateur?src=${encodeURIComponent(slug)}`

  await context.env.DB.prepare(
    'INSERT OR REPLACE INTO simulator_campaigns (name, url) VALUES (?, ?)'
  )
    .bind(slug, url)
    .run()

  return json({ ok: true, campaign: { name: slug, url } })
}

export async function onRequestDelete(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const id = Number(new URL(context.request.url).searchParams.get('id'))
  if (!Number.isFinite(id) || id <= 0) return json({ ok: false, error: 'ID invalide' }, 400)

  await context.env.DB.prepare('DELETE FROM simulator_campaigns WHERE id = ?').bind(id).run()
  return json({ ok: true })
}
