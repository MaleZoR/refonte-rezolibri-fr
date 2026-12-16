const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json; charset=utf-8',
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: corsHeaders,
  })
}

export function onRequestOptions() {
  return new Response(null, { status: 204, headers: corsHeaders })
}

export async function onRequestPost(context) {
  let body
  try {
    body = await context.request.json()
  } catch {
    return jsonResponse({ ok: false, error: 'Corps JSON invalide.' }, 400)
  }

  // Honeypot anti-spam invisible
  if (body.website && String(body.website).trim() !== '') {
    return jsonResponse({ ok: true, message: 'Votre demande a bien été transmise à l\'équipe Rézolibri.' }, 200)
  }

  const nom = String(body.nom || '').trim()
  const email = String(body.email || '').trim()
  const telephone = String(body.telephone || '').replace(/\D/g, '')
  const message = String(body.message || body.demande || '').trim()

  if (nom.length < 2) {
    return jsonResponse({ ok: false, error: 'Veuillez renseigner votre nom complet.' }, 400)
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return jsonResponse({ ok: false, error: 'Adresse e-mail invalide.' }, 400)
  }

  if (telephone.length < 8) {
    return jsonResponse({ ok: false, error: 'Numéro de téléphone invalide.' }, 400)
  }

  if (message.length < 3) {
    return jsonResponse({ ok: false, error: 'Veuillez préciser votre demande.' }, 400)
  }

  return jsonResponse(
    {
      ok: true,
      type: String(body.type || 'contact'),
      message: 'Votre demande a bien été transmise à l\'équipe Rézolibri.',
    },
    200
  )
}
