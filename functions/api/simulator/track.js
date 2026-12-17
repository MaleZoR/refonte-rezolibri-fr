import { json } from '../_lib/auth'

const ALLOWED_STEPS = new Set(['step_1', 'step_2', 'step_3', 'lead_submitted'])

export async function onRequestPost(context) {
  try {
    const body = await context.request.json().catch(() => ({}))
    const sessionId = String(body.sessionId || '').trim().slice(0, 80)
    const step = String(body.step || '').trim()
    const rawSource = String(body.source || 'direct').trim().toLowerCase()
    const source = rawSource.replace(/[^a-z0-9-_]/g, '').slice(0, 60) || 'direct'

    if (!sessionId || !ALLOWED_STEPS.has(step)) {
      return json({ ok: false, error: 'Paramètres de suivi invalides.' }, 400)
    }

    await context.env.DB.prepare(
      'INSERT INTO simulator_tracking (session_id, source, step) VALUES (?, ?, ?)'
    )
      .bind(sessionId, source, step)
      .run()

    return json({ ok: true })
  } catch {
    return json({ ok: false }, 500)
  }
}
