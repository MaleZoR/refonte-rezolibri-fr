const UPSTREAM = 'https://offres.rezolibri.fr/api/v1/cv/parse'
const MAX_CV_BYTES = 8 * 1024 * 1024

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

export function onRequestOptions() {
  return new Response(null, { status: 204, headers: corsHeaders })
}

export async function onRequestPost({ request }) {
  try {
    const form = await request.formData()
    const cv = form.get('cv')
    if (!cv || typeof cv !== 'object' || typeof cv.arrayBuffer !== 'function' || cv.size <= 0) {
      return Response.json({ ok: false, error: 'Fichier CV manquant.' }, { status: 400, headers: corsHeaders })
    }
    if (cv.size > MAX_CV_BYTES) {
      return Response.json({ ok: false, error: 'Fichier trop volumineux (max 8 Mo).' }, { status: 400, headers: corsHeaders })
    }

    const out = new FormData()
    out.append('cv', cv, cv.name || 'cv.pdf')

    const upstream = await fetch(UPSTREAM, {
      method: 'POST',
      body: out,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Rezolibri-Proxy/1.0',
      },
    })

    if (!upstream.ok) {
      return Response.json({ ok: false, data: null }, { status: 200, headers: corsHeaders })
    }

    const data = await upstream.json()
    return Response.json({ ok: true, data }, { status: 200, headers: corsHeaders })
  } catch {
    return Response.json({ ok: false, data: null }, { status: 200, headers: corsHeaders })
  }
}
