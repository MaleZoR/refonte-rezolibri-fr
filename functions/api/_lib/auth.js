const COOKIE_NAME = 'rz_admin_session'

export function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  })
}

async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message))
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('')
}

export function getCorsHeaders(request, methods = 'POST, OPTIONS') {
  const origin = request?.headers?.get('Origin') || ''
  const allowed =
    origin === 'https://www.rezolibri.fr' ||
    origin === 'https://rezolibri.fr' ||
    origin === 'https://refonte-rezolibri-fr.pages.dev' ||
    /^https:\/\/[a-z0-9-]+\.refonte-rezolibri-fr\.pages\.dev$/i.test(origin) ||
    origin === 'http://localhost:5173'
      ? origin
      : 'https://www.rezolibri.fr'
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': methods,
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  }
}

export async function createSessionCookie(secret) {
  if (!secret) throw new Error('ADMIN_SESSION_SECRET manquant')
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000
  const sig = await hmacHex(secret, String(exp))
  const token = `${exp}.${sig}`
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=604800`
}

export function clearSessionCookie() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`
}

export async function timingSafeEqualStr(a, b) {
  const enc = new TextEncoder()
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(String(a ?? ''))),
    crypto.subtle.digest('SHA-256', enc.encode(String(b ?? ''))),
  ])
  const bufA = new Uint8Array(hashA)
  const bufB = new Uint8Array(hashB)
  let diff = 0
  for (let i = 0; i < bufA.length; i++) {
    diff |= bufA[i] ^ bufB[i]
  }
  return diff === 0
}

export async function isAuthenticated(request, env) {
  if (!env?.ADMIN_SESSION_SECRET) return false
  const cookieHeader = request.headers.get('Cookie') || ''
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`))
  if (!match) return false
  const [expStr, sig] = match[1].split('.')
  const exp = Number(expStr)
  if (!exp || !sig || Date.now() > exp) return false
  const expected = await hmacHex(env.ADMIN_SESSION_SECRET, expStr)
  return timingSafeEqualStr(sig, expected)
}

export async function requireAdmin(context) {
  const ok = await isAuthenticated(context.request, context.env)
  if (!ok) return json({ ok: false, error: 'Non autorisé.' }, 401)
  return null
}
