export function calcDelta(current, previous) {
  const c = Number(current || 0)
  const p = Number(previous || 0)
  if (!p) return c > 0 ? 100 : 0
  return Math.round(((c - p) / p) * 100)
}

export function buildDailySeries(rows, daysCount) {
  const byDay = new Map()
  for (const r of rows || []) {
    byDay.set(r.day, Number(r.views || 0))
  }
  const len = Math.min(Math.max(daysCount, 7), 30)
  const out = []
  const now = new Date()
  for (let i = len - 1; i >= 0; i -= 1) {
    const d = new Date(now.getTime() - i * 86400000)
    const iso = d.toISOString().slice(0, 10)
    const label = `${iso.slice(8, 10)}/${iso.slice(5, 7)}`
    out.push({ day: iso, label, views: byDay.get(iso) || 0 })
  }
  return out
}

export function buildRecruiterLeaderboard(recruiters, pageRows, clickRows, contactRows) {
  const map = new Map()
  for (const r of recruiters || []) {
    map.set(r.id, {
      id: r.id,
      name: r.name,
      zone: r.zone || '',
      views: 0,
      phoneClicks: 0,
      messageClicks: 0,
      contactRequests: 0,
    })
  }

  for (const row of pageRows || []) {
    const slug = String(row.path || '').replace(/^\/recruteurs\//, '').split('/')[0]
    if (!slug) continue
    if (!map.has(slug)) {
      map.set(slug, { id: slug, name: slug, zone: '', views: 0, phoneClicks: 0, messageClicks: 0, contactRequests: 0 })
    }
    map.get(slug).views += Number(row.views || 0)
  }

  for (const row of clickRows || []) {
    const slug = String(row.path || '').replace(/^\/recruteurs\//, '').split('/')[0]
    const entry = map.get(slug)
    if (!entry) continue
    const n = Number(row.count || 0)
    if (row.eventType === 'click_phone') entry.phoneClicks += n
    else if (row.eventType === 'click_contact_form' || row.eventType === 'click_email') entry.messageClicks += n
  }

  for (const row of contactRows || []) {
    const entry = map.get(row.recruiter_id)
    if (entry) entry.contactRequests += Number(row.count || 0)
  }

  return [...map.values()].sort((a, b) => b.views - a.views || b.contactRequests - a.contactRequests)
}

export function buildClicksObject(rows) {
  const obj = {
    click_phone: 0,
    click_email: 0,
    click_contact_form: 0,
    click_offer: 0,
    form_submit: 0,
    territory_demand: 0,
  }
  for (const r of rows || []) {
    if (r.eventType) obj[r.eventType] = Number(r.count || 0)
  }
  return obj
}
