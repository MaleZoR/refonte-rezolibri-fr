import { json } from './_lib/auth'

const ALLOWED_EVENTS = ['pageview', 'click_phone', 'click_email', 'click_offer', 'form_submit']

export async function onRequestPost(context) {
  const body = await context.request.json().catch(() => null)
  const eventType = String(body?.eventType || '').trim()
  if (!ALLOWED_EVENTS.includes(eventType)) {
    return json({ ok: false, error: 'Type d’événement invalide.' }, 400)
  }

  const path = String(body?.path || '/').trim().slice(0, 255) || '/'
  const target = String(body?.target || '').trim().slice(0, 255)

  try {
    await context.env.DB.prepare(
      'INSERT INTO analytics_events (id, event_type, path, target, created_at) VALUES (?, ?, ?, ?, ?)'
    )
      .bind(crypto.randomUUID(), eventType, path, target, new Date().toISOString())
      .run()

    return json({ ok: true }, 201)
  } catch {
    return json({ ok: false, error: 'Erreur enregistrement événement.' }, 500)
  }
}
