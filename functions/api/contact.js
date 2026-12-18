import { getCorsHeaders } from './_lib/auth'
import { consumeRateLimit } from './_lib/rateLimit'

function jsonResponse(payload, status = 200, request = null, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...getCorsHeaders(request, 'POST, OPTIONS'),
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  })
}

export function onRequestOptions({ request }) {
  return new Response(null, { status: 204, headers: getCorsHeaders(request, 'POST, OPTIONS') })
}

export async function onRequestPost(context) {
  let body
  try {
    body = await context.request.json()
  } catch {
    return jsonResponse({ ok: false, error: 'Corps JSON invalide.' }, 400, context.request)
  }

  // Honeypot anti-spam invisible
  if (body.website && String(body.website).trim() !== '') {
    return jsonResponse({ ok: true, message: 'Votre demande a bien été transmise à l\'équipe Rézolibri.' }, 200, context.request)
  }

  const rl = await consumeRateLimit(context.env?.DB, context.request, 'contact', 5, 15 * 60 * 1000)
  if (!rl.allowed) {
    return jsonResponse(
      { ok: false, error: 'Trop de demandes envoyées. Merci de réessayer dans quelques minutes.' },
      429,
      context.request,
      { 'Retry-After': String(rl.retryAfter) }
    )
  }

  const nom = String(body.nom || '').trim().slice(0, 120)
  const email = String(body.email || '').trim().slice(0, 160)
  const telephone = String(body.telephone || '').replace(/\D/g, '').slice(0, 20)
  const message = String(body.message || body.demande || '').trim().slice(0, 4000)
  const type = String(body.type || 'contact').trim().slice(0, 40)
  const recruiterId = String(body.recruiterId || '').trim().slice(0, 80)
  const sujet = String(body.sujet || '').trim().slice(0, 160)

  if (nom.length < 2) {
    return jsonResponse({ ok: false, error: 'Veuillez renseigner votre nom complet.' }, 400, context.request)
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return jsonResponse({ ok: false, error: 'Adresse e-mail invalide.' }, 400, context.request)
  }

  if (telephone.length < 8) {
    return jsonResponse({ ok: false, error: 'Numéro de téléphone invalide.' }, 400, context.request)
  }

  if (message.length < 3) {
    return jsonResponse({ ok: false, error: 'Veuillez préciser votre demande.' }, 400, context.request)
  }

  const db = context.env?.DB
  let targetEmail = String(context.env?.CONTACT_FALLBACK_EMAIL || 'contact@rezolibri.fr').trim()
  let targetName = 'Équipe Rézolibri'

  if (recruiterId && db) {
    try {
      const rec = await db
        .prepare('SELECT name, email FROM recruiters WHERE id = ? AND active = 1')
        .bind(recruiterId)
        .first()
      if (rec?.email && emailRegex.test(String(rec.email).trim())) {
        targetEmail = String(rec.email).trim()
        targetName = rec.name || targetName
      }
    } catch {}
  }

  const requestId = crypto.randomUUID()
  const createdAt = new Date().toISOString()
  let mailStatus = 'stored'

  const emailSubject = sujet
    ? `[Rézolibri] ${sujet} — ${nom}`
    : `[Rézolibri] Nouvelle demande de ${nom}`
  const emailBody = [
    `Destinataire : ${targetName}`,
    `Nom : ${nom}`,
    `E-mail : ${email}`,
    `Téléphone : ${String(body.telephone || '').trim()}`,
    sujet ? `Objet : ${sujet}` : '',
    '',
    'Message :',
    message,
  ]
    .filter(Boolean)
    .join('\n')

  if (context.env?.RESEND_API_KEY) {
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${context.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: context.env.MAIL_FROM || 'Rézolibri <no-reply@rezolibri.fr>',
          to: [targetEmail],
          reply_to: email,
          subject: emailSubject,
          text: emailBody,
        }),
      })
      if (r.ok) mailStatus = 'sent'
    } catch {}
  } else if (context.env?.BREVO_API_KEY) {
    try {
      const r = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': context.env.BREVO_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: 'Rézolibri', email: context.env.MAIL_FROM || 'no-reply@rezolibri.fr' },
          to: [{ email: targetEmail, name: targetName }],
          replyTo: { email, name: nom },
          subject: emailSubject,
          textContent: emailBody,
        }),
      })
      if (r.ok) mailStatus = 'sent'
    } catch {}
  }

  if (db) {
    try {
      await db
        .prepare(
          `INSERT INTO contact_requests (id, type, recruiter_id, target_email, sender_name, sender_email, sender_phone, subject, message, mail_status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          requestId,
          type,
          recruiterId || null,
          targetEmail,
          nom,
          email,
          String(body.telephone || '').trim(),
          sujet || null,
          message,
          mailStatus,
          createdAt
        )
        .run()
    } catch {}
  }

  return jsonResponse(
    {
      ok: true,
      type,
      message: 'Votre demande a bien été transmise à l\'équipe Rézolibri.',
    },
    200,
    context.request
  )
}
