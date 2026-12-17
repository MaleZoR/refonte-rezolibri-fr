import { mapOfferDetail } from '../../lib/clicnwork.js'

const CLICNWORK_API = 'https://offres.rezolibri.fr/api/v1/offers'

export async function onRequestGet({ params, env }) {
  try {
    const slug = String(params.slug || '').trim()
    if (!slug) {
      return Response.json({ ok: false, error: 'Slug manquant' }, { status: 400 })
    }

    const upstream = await fetch(`${CLICNWORK_API}/${encodeURIComponent(slug)}`, {
      headers: { Accept: 'application/json', 'User-Agent': 'Rezolibri-Proxy/1.0' },
      cf: { cacheTtl: 120, cacheEverything: true },
    })

    if (!upstream.ok) {
      const status = upstream.status === 404 ? 404 : 502
      return Response.json({ ok: false, error: status === 404 ? 'Offre introuvable' : 'Source Clicnwork indisponible' }, { status })
    }

    const data = await upstream.json()
    if (!data?.offer?.slug) {
      return Response.json({ ok: false, error: 'Offre introuvable' }, { status: 404 })
    }

    const offer = mapOfferDetail(data.offer)
    let recruiter = null

    if (env.DB && offer.agencyUid) {
      const row = await env.DB.prepare(
        'SELECT id, name, role, city, department, photo_url, phone, email, bio FROM recruiters WHERE clicnwork_agency_uid = ? LIMIT 1'
      )
        .bind(offer.agencyUid)
        .first()
      if (row) {
        recruiter = {
          id: row.id,
          name: row.name,
          role: row.role,
          city: row.city,
          department: row.department,
          photoUrl: row.photo_url,
          phone: row.phone,
          email: row.email,
          bio: row.bio,
        }
      }
    }

    return Response.json(
      { ok: true, offer, recruiter },
      { headers: { 'Cache-Control': 'public, max-age=120' } }
    )
  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500 })
  }
}
