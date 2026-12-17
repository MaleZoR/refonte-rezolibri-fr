function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&rsquo;/g, "'")
    .replace(/&eacute;/g, 'é')
    .replace(/&egrave;/g, 'è')
    .replace(/&agrave;/g, 'à')
    .replace(/&ccedil;/g, 'ç')
    .replace(/\s+/g, ' ')
    .trim()
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url)
  const agencyUid = url.searchParams.get('agencyUid') || ''
  const q = (url.searchParams.get('q') || '').trim().toLowerCase()
  const contractType = (url.searchParams.get('contractType') || '').trim().toLowerCase()
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('perPage') || 18)))

  try {
    const res = await fetch('https://offres.rezolibri.fr/api/v1/offers?perPage=100&page=1', {
      headers: { Accept: 'application/json', 'User-Agent': 'Rezolibri-Web/1.0' },
    })
    if (!res.ok) {
      return new Response(JSON.stringify({ ok: false, error: 'Source Clicnwork indisponible' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      })
    }

    const data = await res.json()
    const mapped = (data.offers || []).map((o) => ({
      id: o.offerId,
      title: o.jobTitle,
      location: o.addressGeo || [o.addressZipCode, o.addressCity, o.addressCountry].filter(Boolean).join(' '),
      city: o.addressCity || '',
      zipCode: o.addressZipCode || '',
      contract: o.contractType || 'Intérim',
      startDate: o.startDate || '',
      endDate: o.endDate || '',
      publishedAt: o.publishedAt || '',
      agencyUid: o.uidChildAgency || '',
      slug: o.slug,
      url: `https://offres.rezolibri.fr/offres/${o.slug}`,
      excerpt: stripHtml(o.description).slice(0, 150),
    }))

    const agencyUids = [...new Set(mapped.map((o) => o.agencyUid).filter(Boolean))]
    const filtered = mapped.filter((o) => {
      if (agencyUid && o.agencyUid !== agencyUid) return false
      if (contractType && o.contract.toLowerCase() !== contractType) return false
      if (q) {
        const hay = `${o.title} ${o.location} ${o.city} ${o.zipCode} ${o.excerpt}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    const hasFilters = Boolean(agencyUid || q || contractType)
    return new Response(
      JSON.stringify({
        ok: true,
        total: hasFilters ? filtered.length : (data.total ?? filtered.length),
        agencyUids,
        offers: filtered.slice(0, limit),
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=180' },
      }
    )
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Erreur réseau vers offres.rezolibri.fr' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    })
  }
}
