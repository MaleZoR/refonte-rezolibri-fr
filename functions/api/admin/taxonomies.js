import { json, requireAdmin } from '../_lib/auth'

function slugifyCode(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function parseTaxonomy(row) {
  return {
    id: row.id,
    type: row.type,
    code: row.code,
    label: row.label,
    sortOrder: row.sort_order ?? 0,
    active: Boolean(row.active),
  }
}

export async function onRequestGet(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const { results } = await context.env.DB.prepare(
    'SELECT * FROM taxonomies ORDER BY type ASC, sort_order ASC, label ASC'
  ).all()
  return json({ ok: true, taxonomies: (results || []).map(parseTaxonomy) })
}

export async function onRequestPost(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const body = await context.request.json().catch(() => null)
  const type = String(body?.type || '').trim()
  const label = String(body?.label || '').trim()
  let code = String(body?.code || '').trim()
  if (type === 'domain' && !code) {
    code = slugifyCode(label)
  }
  if (!type || !label || !code) {
    return json({ ok: false, error: 'Type, code et label sont obligatoires.' }, 400)
  }

  const defaultId = type === 'domain' ? `dom-${code || crypto.randomUUID().slice(0, 8)}` : `dept-${code}`
  const id = String(body.id || defaultId)
  await context.env.DB.prepare(
    `INSERT INTO taxonomies (id, type, code, label, sort_order, active)
     VALUES (?, ?, ?, ?, ?, ?)`
  )
    .bind(
      id,
      type,
      code,
      label,
      Number(body.sortOrder || 0),
      body.active === false || body.active === 0 ? 0 : 1
    )
    .run()

  return json({ ok: true, id }, 201)
}

export async function onRequestPut(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const body = await context.request.json().catch(() => null)
  const type = String(body?.type || '').trim()
  const label = String(body?.label || '').trim()
  let code = String(body?.code || '').trim()
  if (type === 'domain' && !code) {
    code = slugifyCode(label)
  }
  if (!body?.id || !type || !code || !label) {
    return json({ ok: false, error: 'ID, type, code et label sont obligatoires.' }, 400)
  }

  await context.env.DB.prepare(
    `UPDATE taxonomies
     SET type = ?, code = ?, label = ?, sort_order = ?, active = ?
     WHERE id = ?`
  )
    .bind(
      type,
      code,
      label,
      Number(body.sortOrder || 0),
      body.active === false || body.active === 0 ? 0 : 1,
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

  await context.env.DB.prepare('DELETE FROM taxonomies WHERE id = ?').bind(id).run()
  return json({ ok: true })
}
