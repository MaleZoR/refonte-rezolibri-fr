import { json, requireAdmin } from '../_lib/auth'

export async function onRequestGet(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const rawDays = Number(new URL(context.request.url).searchParams.get('days') || 30)
  const days = Number.isFinite(rawDays) ? Math.min(Math.max(Math.trunc(rawDays), 1), 365) : 30
  const since = new Date(Date.now() - days * 86400000).toISOString()
  const since14 = new Date(Date.now() - 14 * 86400000).toISOString()
  const db = context.env.DB

  try {
    const [summary, topPagesRes, topRecruitersRes, clicksRes, dailyRes] = await Promise.all([
      db
        .prepare(
          `SELECT
             SUM(CASE WHEN event_type = 'pageview' THEN 1 ELSE 0 END) AS totalViews,
             SUM(CASE WHEN event_type != 'pageview' THEN 1 ELSE 0 END) AS totalClicks,
             SUM(CASE WHEN event_type = 'pageview' AND path LIKE '/recruteurs/%' THEN 1 ELSE 0 END) AS recruiterViews,
             SUM(CASE WHEN event_type = 'pageview' AND path LIKE '/guides/%' THEN 1 ELSE 0 END) AS articlesViews
           FROM analytics_events WHERE created_at >= ?`
        )
        .bind(since)
        .first(),
      db
        .prepare(
          `SELECT path, COUNT(*) AS views
           FROM analytics_events
           WHERE event_type = 'pageview' AND created_at >= ?
           GROUP BY path ORDER BY views DESC LIMIT 8`
        )
        .bind(since)
        .all(),
      db
        .prepare(
          `SELECT path, COUNT(*) AS views
           FROM analytics_events
           WHERE event_type = 'pageview' AND path LIKE '/recruteurs/%' AND created_at >= ?
           GROUP BY path ORDER BY views DESC LIMIT 6`
        )
        .bind(since)
        .all(),
      db
        .prepare(
          `SELECT event_type AS eventType, COUNT(*) AS count
           FROM analytics_events
           WHERE event_type != 'pageview' AND created_at >= ?
           GROUP BY event_type ORDER BY count DESC`
        )
        .bind(since)
        .all(),
      db
        .prepare(
          `SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS views
           FROM analytics_events
           WHERE event_type = 'pageview' AND created_at >= ?
           GROUP BY day ORDER BY day ASC`
        )
        .bind(since14)
        .all(),
    ])

    return json({
      ok: true,
      days,
      totalViews: Number(summary?.totalViews || 0),
      totalClicks: Number(summary?.totalClicks || 0),
      recruiterViews: Number(summary?.recruiterViews || 0),
      articlesViews: Number(summary?.articlesViews || 0),
      topPages: topPagesRes.results || [],
      topRecruiters: topRecruitersRes.results || [],
      clicksByType: clicksRes.results || [],
      dailyViews: dailyRes.results || [],
    })
  } catch {
    return json({ ok: false, error: 'Erreur lecture statistiques.' }, 500)
  }
}
