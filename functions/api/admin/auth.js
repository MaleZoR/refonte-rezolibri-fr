import { json, createSessionCookie, clearSessionCookie, isAuthenticated, timingSafeEqualStr } from '../_lib/auth'
import { checkRateLimit, recordRateLimitHit, resetRateLimit } from '../_lib/rateLimit'

export async function onRequestGet(context) {
  const authenticated = await isAuthenticated(context.request, context.env)
  return json({ ok: true, authenticated })
}

export async function onRequestPost(context) {
  const rl = await checkRateLimit(context.env?.DB, context.request, 'admin_auth', 5, 15 * 60 * 1000)
  if (!rl.allowed) {
    return json(
      { ok: false, error: 'Trop de tentatives. Réessayez dans quelques minutes.' },
      429,
      { 'Retry-After': String(rl.retryAfter) }
    )
  }

  let body
  try {
    body = await context.request.json()
  } catch {
    return json({ ok: false, error: 'JSON invalide.' }, 400)
  }

  const password = String(body.password || '')
  const valid =
    Boolean(context.env?.ADMIN_PASSWORD) && (await timingSafeEqualStr(password, context.env.ADMIN_PASSWORD))
  if (!valid) {
    await recordRateLimitHit(context.env?.DB, context.request, 'admin_auth', 15 * 60 * 1000)
    return json({ ok: false, error: 'Mot de passe incorrect.' }, 401)
  }

  await resetRateLimit(context.env?.DB, context.request, 'admin_auth')
  const cookie = await createSessionCookie(context.env.ADMIN_SESSION_SECRET)
  return json({ ok: true, authenticated: true }, 200, { 'Set-Cookie': cookie })
}

export function onRequestDelete() {
  return json({ ok: true, authenticated: false }, 200, { 'Set-Cookie': clearSessionCookie() })
}
