import { json, createSessionCookie, clearSessionCookie, isAuthenticated } from '../_lib/auth'

export async function onRequestGet(context) {
  const authenticated = await isAuthenticated(context.request, context.env)
  return json({ ok: true, authenticated })
}

export async function onRequestPost(context) {
  let body
  try {
    body = await context.request.json()
  } catch {
    return json({ ok: false, error: 'JSON invalide.' }, 400)
  }

  const password = String(body.password || '')
  if (!context.env?.ADMIN_PASSWORD || password !== context.env.ADMIN_PASSWORD) {
    return json({ ok: false, error: 'Mot de passe incorrect.' }, 401)
  }

  const cookie = await createSessionCookie(context.env.ADMIN_SESSION_SECRET)
  return json({ ok: true, authenticated: true }, 200, { 'Set-Cookie': cookie })
}

export function onRequestDelete() {
  return json({ ok: true, authenticated: false }, 200, { 'Set-Cookie': clearSessionCookie() })
}
