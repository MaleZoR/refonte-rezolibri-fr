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
  const upstream = new URL('https://offres.rezolibri.fr/api/v1/offers')

  const perPage = agencyUid ? '100' : url.searchParams.get('perPage') || '18'
  const page = agencyUid ? '1' : url.searchParams.get('page') || '1'
  upstream.searchParams.set('perPage', perPage)
  upstream.searchParams.set('page', page)

  for (const key of ['q', 'contractType', 'city']) {
    const val = url.searchParams.get(key)
    if (val) upstream.searchParams.set(key, val)
  }

  try {
    const res = await fetch(upstream.toString(), {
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
    const offers = agencyUid ? mapped.filter((o) => o.agencyUid === agencyUid) : mapped

    return new Response(
      JSON.stringify({
        ok: true,
        total: agencyUid ? offers.length : (data.total ?? offers.length),
        page: data.page ?? 1,
        perPage: data.perPage ?? Number(perPage),
        totalPages: data.totalPages ?? 1,
        agencyUids,
        offers,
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
