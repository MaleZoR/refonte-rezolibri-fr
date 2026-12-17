function mapRecruiter(row) {
  let departments = []
  let expertises = []
  try { departments = JSON.parse(row.departments || '[]') } catch {}
  try { expertises = JSON.parse(row.expertises || '[]') } catch {}
  const initials = String(row.name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')

  return {
    id: row.id,
    name: row.name,
    initials: initials || 'RZ',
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
    sortOrder: row.sort_order,
  }
}

export async function onRequestGet(context) {
  try {
    const { results } = await context.env.DB.prepare(
      'SELECT * FROM recruiters WHERE active = 1 ORDER BY sort_order ASC, name ASC'
    ).all()

    return new Response(
      JSON.stringify({
        ok: true,
        recruiters: (results || []).map(mapRecruiter),
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=60',
        },
      }
    )
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Erreur lecture base D1' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    })
  }
}
