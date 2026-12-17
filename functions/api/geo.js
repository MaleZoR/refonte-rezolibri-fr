export function onRequestGet({ request }) {
  const cf = request.cf || {}
  const country = String(cf.country || '')
  const postalCode = String(cf.postalCode || '')
  const city = String(cf.city || '')
  const region = String(cf.region || '')

  let department = ''
  if (country === 'FR' && /^\d{5}$/.test(postalCode)) {
    const prefix = postalCode.slice(0, 2)
    if (prefix === '20') {
      department = Number(postalCode) >= 20200 ? '2B' : '2A'
    } else {
      department = prefix
    }
  }

  return Response.json(
    { ok: true, city, postalCode, department, region, country },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}
