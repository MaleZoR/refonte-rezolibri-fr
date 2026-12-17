import { json, requireAdmin } from '../_lib/auth'

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function parseRow(row) {
  let departments = []
  let expertises = []
  try { departments = JSON.parse(row.departments || '[]') } catch {}
  try { expertises = JSON.parse(row.expertises || '[]') } catch {}
  return {
    id: row.id,
    name: row.name,
    zone: row.zone,
    departments,
    predilection: row.predilection,
    expertises,
    motto: row.motto,
    bio: row.bio || '',
    photo: row.photo,
    email: row.email,
    phone: row.phone,
    linkedin: row.linkedin,
    clicnworkAgencyUid: row.clicnwork_agency_uid || '',
    active: Boolean(row.active),
    sortOrder: row.sort_order,
    updatedAt: row.updated_at,
  }
}

export async function onRequestGet(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const { results } = await context.env.DB.prepare(
    'SELECT * FROM recruiters ORDER BY sort_order ASC, name ASC'
  ).all()
  return json({ ok: true, recruiters: (results || []).map(parseRow) })
}

export async function onRequestPost(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const body = await context.request.json().catch(() => null)
  if (!body?.name || !body?.zone) {
    return json({ ok: false, error: 'Nom et zone sont obligatoires.' }, 400)
  }

  const now = new Date().toISOString()
  const id = `${slugify(body.name) || 'manager'}-${Date.now().toString(36)}`
  await context.env.DB.prepare(
    `INSERT INTO recruiters (id, name, zone, departments, predilection, expertises, motto, bio, photo, email, phone, linkedin, clicnwork_agency_uid, active, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      id,
      String(body.name).trim(),
      String(body.zone).trim(),
      JSON.stringify(Array.isArray(body.departments) ? body.departments : []),
      String(body.predilection || '').trim(),
      JSON.stringify(Array.isArray(body.expertises) ? body.expertises : []),
      String(body.motto || '').trim(),
      String(body.bio || '').trim(),
      String(body.photo || '').trim(),
      String(body.email || '').trim(),
      String(body.phone || '').trim(),
      String(body.linkedin || '').trim(),
      String(body.clicnworkAgencyUid || '').trim(),
      body.active === false ? 0 : 1,
      Number(body.sortOrder || 0),
      now,
      now
    )
    .run()

  return json({ ok: true, id }, 201)
}

export async function onRequestPut(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const body = await context.request.json().catch(() => null)
  if (!body?.id || !body?.name || !body?.zone) {
    return json({ ok: false, error: 'ID, nom et zone sont obligatoires.' }, 400)
  }

  const now = new Date().toISOString()
  await context.env.DB.prepare(
    `UPDATE recruiters
     SET name = ?, zone = ?, departments = ?, predilection = ?, expertises = ?, motto = ?, bio = ?, photo = ?, email = ?, phone = ?, linkedin = ?, clicnwork_agency_uid = ?, active = ?, sort_order = ?, updated_at = ?
     WHERE id = ?`
  )
    .bind(
      String(body.name).trim(),
      String(body.zone).trim(),
      JSON.stringify(Array.isArray(body.departments) ? body.departments : []),
      String(body.predilection || '').trim(),
      JSON.stringify(Array.isArray(body.expertises) ? body.expertises : []),
      String(body.motto || '').trim(),
      String(body.bio || '').trim(),
      String(body.photo || '').trim(),
      String(body.email || '').trim(),
      String(body.phone || '').trim(),
      String(body.linkedin || '').trim(),
      String(body.clicnworkAgencyUid || '').trim(),
      body.active === false ? 0 : 1,
      Number(body.sortOrder || 0),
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

  await context.env.DB.prepare('DELETE FROM recruiters WHERE id = ?').bind(id).run()
  return json({ ok: true })
}
