import { json } from './_lib/auth'

function mapTaxonomy(row) {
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
  try {
    const { results } = await context.env.DB.prepare(
      'SELECT * FROM taxonomies WHERE active = 1 ORDER BY sort_order ASC, label ASC'
    ).all()

    const items = (results || []).map(mapTaxonomy)
    return json(
      {
        ok: true,
        departments: items.filter((item) => item.type === 'department'),
        domains: items.filter((item) => item.type === 'domain'),
      },
      200,
      { 'Cache-Control': 'public, max-age=60' }
    )
  } catch {
    return json({ ok: false, error: 'Erreur lecture taxonomies.' }, 500)
  }
}
