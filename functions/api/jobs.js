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

    const agenciesNames = data.facets?.agenciesNames || {}
    const agenciesCounts = data.facets?.agences || {}
    const agencyMap = new Map()

    const ensureEntry = (uid) => {
      if (!agencyMap.has(uid)) {
        agencyMap.set(uid, {
          uid,
          name: String(agenciesNames[uid] || '').trim(),
          offersCount: Number(agenciesCounts[uid] || 0),
          derivedCount: 0,
          cities: [],
          sampleOffer: '',
        })
      }
      return agencyMap.get(uid)
    }

    for (const uid of Object.keys(agenciesNames)) ensureEntry(uid)
    for (const uid of Object.keys(agenciesCounts)) ensureEntry(uid)

    for (const o of mapped) {
      if (!o.agencyUid) continue
      const entry = ensureEntry(o.agencyUid)
      entry.derivedCount += 1
      if (!entry.sampleOffer && o.title) entry.sampleOffer = o.title
      const city = String(o.city || o.location || '').trim()
      if (city && !entry.cities.includes(city) && entry.cities.length < 3) {
        entry.cities.push(city)
      }
    }

    const agencies = [...agencyMap.values()]
      .map((a) => ({
        uid: a.uid,
        name: a.name,
        offersCount: a.offersCount || a.derivedCount,
        cities: a.cities,
        sampleOffer: a.sampleOffer,
      }))
      .sort((a, b) => b.offersCount - a.offersCount || (a.name || a.uid).localeCompare(b.name || b.uid, 'fr'))

    return Response.json(
      {
        ok: true,
        total: filtered.length,
        agencyUids: agencies.map((a) => a.uid),
        agencies,
        offers: filtered,
      },
      { headers: { 'Cache-Control': 'public, max-age=120' } }
    )
  } catch (err) {
    return Response.json({ ok: false, error: err.message, offers: [] }, { status: 500 })
  }
}
