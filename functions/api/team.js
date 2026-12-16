import { json } from './_lib/auth'

function mapMember(row) {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    bio: row.bio || '',
    photo: row.photo || '',
    email: row.email || '',
    linkedin: row.linkedin || '',
    sortOrder: row.sort_order ?? 0,
  }
}

export async function onRequestGet(context) {
  try {
    const { results } = await context.env.DB.prepare(
      'SELECT * FROM team_members WHERE active = 1 ORDER BY sort_order ASC, name ASC'
    ).all()

    return json(
      { ok: true, members: (results || []).map(mapMember) },
      200,
      { 'Cache-Control': 'public, max-age=60' }
    )
  } catch {
    return json({ ok: false, error: 'Erreur lecture équipe.' }, 500)
  }
}
