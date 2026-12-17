import { json, requireAdmin } from '../_lib/auth'

function parseMember(row) {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    bio: row.bio || '',
    photo: row.photo || '',
    linkedin: row.linkedin || '',
    active: Boolean(row.active),
    sortOrder: row.sort_order ?? 0,
    updatedAt: row.updated_at,
  }
}

export async function onRequestGet(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  try {
    const { results } = await context.env.DB.prepare(
      'SELECT * FROM team_members ORDER BY sort_order ASC, name ASC'
    ).all()
    return json({ ok: true, members: (results || []).map(parseMember) })
  } catch (err) {
    return json({ ok: false, error: err?.message || 'Erreur lecture équipe.' }, 500)
  }
}

export async function onRequestPost(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const body = await context.request.json().catch(() => null)
  const name = String(body?.name || '').trim()
  const role = String(body?.role || '').trim()
  if (!name || !role) {
    return json({ ok: false, error: 'Nom et rôle sont obligatoires.' }, 400)
  }

  try {
    const now = new Date().toISOString()
    const id = String(body.id || crypto.randomUUID())
    await context.env.DB.prepare(
      `INSERT INTO team_members (id, name, role, bio, photo, linkedin, active, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        id,
        name,
        role,
        String(body.bio || '').trim(),
        String(body.photo || '').trim(),
        String(body.linkedin || '').trim(),
        body.active === false || body.active === 0 ? 0 : 1,
        Number(body.sortOrder || 0),
        now,
        now
      )
      .run()

    return json({ ok: true, id }, 201)
  } catch (err) {
    return json({ ok: false, error: err?.message || 'Erreur création membre.' }, 500)
  }
}

export async function onRequestPut(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const body = await context.request.json().catch(() => null)
  const name = String(body?.name || '').trim()
  const role = String(body?.role || '').trim()
  if (!body?.id || !name || !role) {
    return json({ ok: false, error: 'ID, nom et rôle sont obligatoires.' }, 400)
  }

  try {
    const now = new Date().toISOString()
    await context.env.DB.prepare(
      `UPDATE team_members
       SET name = ?, role = ?, bio = ?, photo = ?, linkedin = ?, active = ?, sort_order = ?, updated_at = ?
       WHERE id = ?`
    )
      .bind(
        name,
        role,
        String(body.bio || '').trim(),
        String(body.photo || '').trim(),
        String(body.linkedin || '').trim(),
        body.active === false || body.active === 0 ? 0 : 1,
        Number(body.sortOrder || 0),
        now,
        String(body.id)
      )
      .run()

    return json({ ok: true })
  } catch (err) {
    return json({ ok: false, error: err?.message || 'Erreur mise à jour membre.' }, 500)
  }
}

export async function onRequestDelete(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const id = new URL(context.request.url).searchParams.get('id')
  if (!id) return json({ ok: false, error: 'ID manquant.' }, 400)

  try {
    await context.env.DB.prepare('DELETE FROM team_members WHERE id = ?').bind(id).run()
    return json({ ok: true })
  } catch (err) {
    return json({ ok: false, error: err?.message || 'Erreur suppression membre.' }, 500)
  }
}
