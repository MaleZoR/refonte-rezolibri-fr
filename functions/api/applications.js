import { getCorsHeaders } from './_lib/auth'
import { consumeRateLimit } from './_lib/rateLimit'

const UPSTREAM = 'https://offres.rezolibri.fr/api/v1/applications'
const DEFAULT_AGENCY = '1749133145266x811487441563156500'
const MAX_CV_BYTES = 8 * 1024 * 1024

export function onRequestOptions({ request }) {
  return new Response(null, { status: 204, headers: getCorsHeaders(request, 'POST, OPTIONS') })
}

function jsonResp(payload, status = 200, request = null, extraHeaders = {}) {
  return Response.json(payload, {
    status,
    headers: {
      ...getCorsHeaders(request, 'POST, OPTIONS'),
      ...extraHeaders,
    },
  })
}

export async function onRequestPost({ request, env }) {
  let form
  try {
    form = await request.formData()
  } catch {
    return jsonResp({ ok: false, error: 'Format de requête invalide.' }, 400, request)
  }

  if (String(form.get('website') || '').trim() !== '') {
    return jsonResp({ ok: true, message: 'Votre candidature a bien été transmise.' }, 200, request)
  }

  const rl = await consumeRateLimit(env?.DB, request, 'applications', 10, 60 * 60 * 1000)
  if (!rl.allowed) {
    return jsonResp(
      { ok: false, error: 'Trop de candidatures envoyées. Merci de réessayer plus tard.' },
      429,
      request,
      { 'Retry-After': String(rl.retryAfter) }
    )
  }

  const offerId = String(form.get('offer_id') || '').trim()
  const agency = String(form.get('agency') || '').trim()
  const lastName = String(form.get('last_name') || '').trim()
  const firstName = String(form.get('first_name') || '').trim()
  const email = String(form.get('email') || '').trim()
  const phone = String(form.get('phone') || '').trim()
  const phoneDigits = phone.replace(/\D/g, '')
  const cv = form.get('cv')

  if (firstName.length < 2 || lastName.length < 2) {
    return jsonResp({ ok: false, error: 'Merci de renseigner votre prénom et votre nom.' }, 400, request)
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResp({ ok: false, error: 'Adresse e-mail invalide.' }, 400, request)
  }
  if (phoneDigits.length < 8) {
    return jsonResp({ ok: false, error: 'Numéro de téléphone invalide.' }, 400, request)
  }

  const out = new FormData()
  if (offerId) {
    out.append('offer_id', offerId)
  } else {
    out.append('agency', agency || DEFAULT_AGENCY)
  }
  out.append('last_name', lastName)
  out.append('first_name', firstName)
  out.append('email', email)
  out.append('phone', phone)

  if (cv && typeof cv === 'object' && typeof cv.arrayBuffer === 'function' && cv.size > 0) {
    if (cv.size > MAX_CV_BYTES) {
      return jsonResp({ ok: false, error: 'Votre CV dépasse la taille maximale de 8 Mo.' }, 400, request)
    }
    out.append('cv', cv, cv.name || 'cv.pdf')
  }

  try {
    const upstream = await fetch(UPSTREAM, {
      method: 'POST',
      body: out,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Rezolibri-Proxy/1.0',
      },
    })

    let data = null
    try {
      data = await upstream.json()
    } catch {}

    if (!upstream.ok) {
      const errMsg =
        (Array.isArray(data?.errors) && data.errors[0]) ||
        data?.message ||
        data?.error ||
        'Impossible de transmettre votre candidature pour le moment.'
      return jsonResp({ ok: false, error: String(errMsg) }, upstream.status >= 400 && upstream.status < 500 ? 400 : 502, request)
    }

    return jsonResp({
      ok: true,
      message: 'Votre candidature a bien été transmise au Manager de carrières en charge.',
    }, 200, request)
  } catch {
    return jsonResp({ ok: false, error: 'Service momentanément indisponible, merci de réessayer.' }, 502, request)
  }
}
