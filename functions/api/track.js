import { json } from './_lib/auth'

const ALLOWED_EVENTS = [
  'pageview',
  'click_phone',
  'click_email',
  'click_contact_form',
  'click_offer',
  'form_submit',
  'territory_demand',
]

function classifySource(referrer, utmSource, currentHost) {
  const ref = String(referrer || '').toLowerCase()
  if (/chatgpt\.com|openai\.com|perplexity\.ai|gemini\.google|claude\.ai|copilot\.microsoft|you\.com/.test(ref)) {
    return 'Moteurs IA (GEO)'
  }
  if (/google\.|bing\.|duckduckgo\.|qwant\.|ecosia\.|search\.yahoo\./.test(ref)) {
    return 'SEO / Moteurs'
  }
  if (/linkedin\.|facebook\.|instagram\.|tiktok\.|t\.co|x\.com|twitter\./.test(ref)) {
    return 'Réseaux sociaux'
  }
  if (utmSource) {
    return 'Campagne UTM'
  }
  if (ref) {
    try {
      const refHost = new URL(referrer).hostname
      if (refHost && currentHost && !refHost.includes(currentHost)) {
        return 'Référent externe'
      }
    } catch {}
  }
  return 'Accès direct'
}

export async function onRequestPost(context) {
  const body = await context.request.json().catch(() => null)
  const eventType = String(body?.eventType || '').trim()
  if (!ALLOWED_EVENTS.includes(eventType)) {
    return json({ ok: false, error: 'Type d’événement invalide.' }, 400)
  }

  const path = String(body?.path || '/').trim().slice(0, 255) || '/'
  const target = String(body?.target || '').trim().slice(0, 255)
  const referrer = String(body?.referrer || '').trim().slice(0, 500)
  const utmSource = String(body?.utmSource || '').trim().slice(0, 120)
  const device = body?.device === 'mobile' ? 'mobile' : 'desktop'

  let currentHost = ''
  try {
    currentHost = new URL(context.request.url).hostname
  } catch {}
  const source = classifySource(referrer, utmSource, currentHost)

  const cf = context.request.cf || {}
  const regionParts = [cf.region, cf.city].filter(Boolean)
  const region = (regionParts.length ? regionParts.join(' · ') : cf.country || '').slice(0, 120)

  try {
    await context.env.DB.prepare(
      `INSERT INTO analytics_events (event_type, path, target, referrer, source, utm_source, device, region, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(eventType, path, target, referrer, source, utmSource, device, region, new Date().toISOString())
      .run()

    return json({ ok: true }, 201)
  } catch {
    return json({ ok: false, error: 'Erreur enregistrement événement.' }, 500)
  }
}
