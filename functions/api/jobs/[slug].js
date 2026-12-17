import { mapOfferDetail, mapOfferSummary } from '../../lib/clicnwork.js'
import { extractOfferId, extractSlugKeywords } from '../../lib/seoSlug.js'

const CLICNWORK_API = 'https://offres.rezolibri.fr/api/v1/offers'

async function buildExpiredPayload(slug) {
  const { keywords, label } = extractSlugKeywords(slug)
  let similarOffers = []
  try {
    const res = await fetch(`${CLICNWORK_API}?perPage=100&page=1`, {
      headers: { Accept: 'application/json', 'User-Agent': 'Rezolibri-Proxy/1.0' },
      cf: { cacheTtl: 120, cacheEverything: true },
    })
    if (res.ok) {
      const list = await res.json()
      const mapped = (list.offers || []).map(mapOfferSummary)
      similarOffers = mapped
        .map((item) => {
          const hay = `${item.title} ${item.location} ${item.contract} ${item.excerpt}`.toLowerCase()
          const score = keywords.reduce((acc, kw) => (hay.includes(kw) ? acc + 1 : acc), 0)
          return { item, score }
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 6)
        .map((x) => x.item)
    }
  } catch {}

  return Response.json(
    { ok: false, expired: true, expiredLabel: label, similarOffers },
    { status: 200, headers: { 'Cache-Control': 'public, max-age=120' } }
  )
}

export async function onRequestGet({ params, env }) {
  try {
    const slug = String(params.slug || '').trim()
    if (!slug) {
      return Response.json({ ok: false, error: 'Slug manquant' }, { status: 400 })
    }

    const lookupId = extractOfferId(slug)
    const upstream = await fetch(`${CLICNWORK_API}/${encodeURIComponent(lookupId)}`, {
      headers: { Accept: 'application/json', 'User-Agent': 'Rezolibri-Proxy/1.0' },
      cf: { cacheTtl: 120, cacheEverything: true },
    })

    if (upstream.status === 404) {
      return await buildExpiredPayload(slug)
    }
    if (!upstream.ok) {
      return Response.json({ ok: false, error: 'Source momentanément indisponible' }, { status: 502 })
    }

    const data = await upstream.json()
    if (!data?.offer?.offerId) {
      return await buildExpiredPayload(slug)
    }

    const offer = mapOfferDetail(data.offer)
    let recruiter = null

    if (env.DB && offer.agencyUid) {
      const row = await env.DB.prepare(
        'SELECT id, name, zone, predilection, photo, phone, email, bio FROM recruiters WHERE clicnwork_agency_uid = ? LIMIT 1'
      )
        .bind(offer.agencyUid)
        .first()
      if (row) {
        recruiter = {
          id: row.id,
          name: row.name,
          zone: row.zone,
          city: row.zone,
          department: row.predilection || '',
          photoUrl: row.photo,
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
