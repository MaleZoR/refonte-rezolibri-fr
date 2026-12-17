import { mapOfferSummary } from '../lib/clicnwork.js'

const CLICNWORK_API = 'https://offres.rezolibri.fr/api/v1/offers'

export async function onRequestGet({ request }) {
  try {
    const url = new URL(request.url)
    const agencyUid = (url.searchParams.get('agencyUid') || '').trim()
    const contractType = (url.searchParams.get('contractType') || '').trim().toLowerCase()
    const q = (url.searchParams.get('q') || '').trim().toLowerCase()

    const upstream = await fetch(`${CLICNWORK_API}?perPage=100&page=1`, {
      headers: { Accept: 'application/json', 'User-Agent': 'Rezolibri-Proxy/1.0' },
      cf: { cacheTtl: 120, cacheEverything: true },
    })

    if (!upstream.ok) {
      return Response.json({ ok: false, error: 'Source Clicnwork indisponible', offers: [] }, { status: 502 })
    }

    const data = await upstream.json()
    const mapped = (data.offers || []).map(mapOfferSummary)

    const filtered = mapped.filter((o) => {
      if (agencyUid && o.agencyUid !== agencyUid) return false
      if (contractType && o.contract.toLowerCase() !== contractType) return false
      if (q) {
        const hay = `${o.title} ${o.location} ${o.contract} ${o.excerpt}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    return Response.json(
      { ok: true, total: filtered.length, agencyUids: [...new Set(mapped.map((o) => o.agencyUid).filter(Boolean))], offers: filtered },
      { headers: { 'Cache-Control': 'public, max-age=120' } }
    )
  } catch (err) {
    return Response.json({ ok: false, error: err.message, offers: [] }, { status: 500 })
  }
}
