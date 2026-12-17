import { json, requireAdmin } from '../../_lib/auth'

export async function onRequestGet(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  try {
    const url = new URL(context.request.url)
    const from = url.searchParams.get('from') || ''
    const to = url.searchParams.get('to') || ''
    const source = url.searchParams.get('source') || ''
    const step = url.searchParams.get('step') || ''
    const limit = Math.min(Math.max(Number(url.searchParams.get('limit') || 80), 1), 300)
    const offset = Math.max(Number(url.searchParams.get('offset') || 0), 0)

    const where = []
    const params = []
    if (from) {
      where.push('created_at >= ?')
      params.push(`${from} 00:00:00`)
    }
    if (to) {
      where.push('created_at <= ?')
      params.push(`${to} 23:59:59`)
    }
    if (source) {
      where.push('source = ?')
      params.push(source)
    }
    const baseWhere = where.length ? `WHERE ${where.join(' AND ')}` : ''
    const logWhere = step
      ? `${baseWhere ? `${baseWhere} AND` : 'WHERE'} step = ?`
      : baseWhere
    const logParams = step ? [...params, step] : [...params]

    const db = context.env.DB
    const [totalSessionsRow, funnelRes, dailyRes, sourceFunnelRes, activityRes, sourcesRes, lastLeadRow] =
      await Promise.all([
        db.prepare(`SELECT COUNT(DISTINCT session_id) AS total FROM simulator_tracking ${baseWhere}`).bind(...params).first(),
        db
          .prepare(`SELECT step, COUNT(DISTINCT session_id) AS sessions FROM simulator_tracking ${baseWhere} GROUP BY step`)
          .bind(...params)
          .all(),
        db
          .prepare(
            `SELECT substr(created_at, 1, 10) AS day,
                    COUNT(DISTINCT session_id) AS visits,
                    COUNT(DISTINCT CASE WHEN step = 'lead_submitted' THEN session_id END) AS leads
             FROM simulator_tracking ${baseWhere}
             GROUP BY day ORDER BY day DESC LIMIT 90`
          )
          .bind(...params)
          .all(),
        db
          .prepare(
            `SELECT source,
                    COUNT(DISTINCT CASE WHEN step = 'step_1' THEN session_id END) AS step1,
                    COUNT(DISTINCT CASE WHEN step = 'step_2' THEN session_id END) AS step2,
                    COUNT(DISTINCT CASE WHEN step = 'step_3' THEN session_id END) AS step3,
                    COUNT(DISTINCT CASE WHEN step = 'lead_submitted' THEN session_id END) AS leads
             FROM simulator_tracking ${baseWhere}
             GROUP BY source ORDER BY step1 DESC`
          )
          .bind(...params)
          .all(),
        db
          .prepare(
            `SELECT id, session_id AS sessionId, source, step, created_at AS createdAt
             FROM simulator_tracking ${logWhere}
             ORDER BY created_at DESC LIMIT ? OFFSET ?`
          )
          .bind(...logParams, limit, offset)
          .all(),
        db.prepare('SELECT DISTINCT source FROM simulator_tracking ORDER BY source ASC').all(),
        db.prepare('SELECT created_at AS createdAt FROM simulator_leads ORDER BY created_at DESC LIMIT 1').first(),
      ])

    const funnel = { step_1: 0, step_2: 0, step_3: 0, lead_submitted: 0 }
    for (const row of funnelRes.results || []) {
      if (row.step in funnel) funnel[row.step] = Number(row.sessions) || 0
    }

    return json({
      ok: true,
      totalSessions: Number(totalSessionsRow?.total) || 0,
      funnel,
      dailyStats: (dailyRes.results || []).reverse(),
      sourceFunnel: sourceFunnelRes.results || [],
      recentActivity: activityRes.results || [],
      availableSources: (sourcesRes.results || []).map((r) => r.source),
      lastLead: lastLeadRow?.createdAt || null,
    })
  } catch (err) {
    return json({ ok: false, error: err.message }, 500)
  }
}
