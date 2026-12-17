import { json, requireAdmin } from '../_lib/auth'
import {
  calcDelta,
  buildDailySeries,
  buildRecruiterLeaderboard,
  buildClicksObject,
} from '../_lib/statsHelper'

async function safeAll(stmt) {
  try {
    const res = await stmt.all()
    return res.results || []
  } catch {
    return []
  }
}

async function safeFirst(stmt) {
  try {
    return (await stmt.first()) || {}
  } catch {
    return {}
  }
}

export async function onRequestGet(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const rawDays = Number(new URL(context.request.url).searchParams.get('days') || 30)
  const days = Number.isFinite(rawDays) ? Math.min(Math.max(Math.trunc(rawDays), 1), 365) : 30
  const since = new Date(Date.now() - days * 86400000).toISOString()
  const prevSince = new Date(Date.now() - days * 2 * 86400000).toISOString()
  const chartDays = Math.min(days, 30)
  const sinceChart = new Date(Date.now() - chartDays * 86400000).toISOString()
  const db = context.env.DB

  try {
    const [
      summary,
      prevSummary,
      topPages,
      recruiterPageRows,
      recruiterClickRows,
      recruitersList,
      contactByRecruiter,
      clicksRows,
      dailyRows,
      funnelEvents,
      simLeadsCount,
      contactsCount,
      territoryRows,
      sourcesRows,
      devicesRows,
      regionsRows,
    ] = await Promise.all([
      safeFirst(
        db.prepare(
          `SELECT
             SUM(CASE WHEN event_type = 'pageview' THEN 1 ELSE 0 END) AS totalViews,
             SUM(CASE WHEN event_type != 'pageview' THEN 1 ELSE 0 END) AS totalClicks,
             SUM(CASE WHEN event_type = 'pageview' AND path LIKE '/recruteurs/%' THEN 1 ELSE 0 END) AS recruiterViews,
             SUM(CASE WHEN event_type = 'pageview' AND (path LIKE '/guides/%' OR path LIKE '/espace-%guide%') THEN 1 ELSE 0 END) AS articlesViews
           FROM analytics_events WHERE created_at >= ?`
        ).bind(since)
      ),
      safeFirst(
        db.prepare(
          `SELECT
             SUM(CASE WHEN event_type = 'pageview' THEN 1 ELSE 0 END) AS totalViews,
             SUM(CASE WHEN event_type != 'pageview' THEN 1 ELSE 0 END) AS totalClicks,
             SUM(CASE WHEN event_type = 'pageview' AND path LIKE '/recruteurs/%' THEN 1 ELSE 0 END) AS recruiterViews,
             SUM(CASE WHEN event_type = 'pageview' AND (path LIKE '/guides/%' OR path LIKE '/espace-%guide%') THEN 1 ELSE 0 END) AS articlesViews
           FROM analytics_events WHERE created_at >= ? AND created_at < ?`
        ).bind(prevSince, since)
      ),
      safeAll(
        db.prepare(
          `SELECT path, COUNT(*) AS views FROM analytics_events
           WHERE event_type = 'pageview' AND created_at >= ?
           GROUP BY path ORDER BY views DESC LIMIT 8`
        ).bind(since)
      ),
      safeAll(
        db.prepare(
          `SELECT path, COUNT(*) AS views FROM analytics_events
           WHERE event_type = 'pageview' AND path LIKE '/recruteurs/%' AND created_at >= ?
           GROUP BY path ORDER BY views DESC`
        ).bind(since)
      ),
      safeAll(
        db.prepare(
          `SELECT path, event_type AS eventType, COUNT(*) AS count FROM analytics_events
           WHERE event_type != 'pageview' AND path LIKE '/recruteurs/%' AND created_at >= ?
           GROUP BY path, event_type`
        ).bind(since)
      ),
      safeAll(db.prepare('SELECT id, name, zone FROM recruiters ORDER BY sort_order ASC, name ASC')),
      safeAll(
        db.prepare(
          `SELECT recruiter_id, COUNT(*) AS count FROM contact_requests
           WHERE recruiter_id IS NOT NULL AND recruiter_id != '' AND created_at >= ?
           GROUP BY recruiter_id`
        ).bind(since)
      ),
      safeAll(
        db.prepare(
          `SELECT event_type AS eventType, COUNT(*) AS count FROM analytics_events
           WHERE event_type != 'pageview' AND created_at >= ?
           GROUP BY event_type ORDER BY count DESC`
        ).bind(since)
      ),
      safeAll(
        db.prepare(
          `SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS views FROM analytics_events
           WHERE event_type = 'pageview' AND created_at >= ?
           GROUP BY day ORDER BY day ASC`
        ).bind(sinceChart)
      ),
      safeFirst(
        db.prepare(
          `SELECT
             SUM(CASE WHEN event_type = 'pageview' AND path LIKE '/espace-recruteurs%' THEN 1 ELSE 0 END) AS colibriLanding,
             SUM(CASE WHEN event_type = 'pageview' AND path LIKE '/simulateur%' THEN 1 ELSE 0 END) AS simulatorViews,
             SUM(CASE WHEN event_type = 'pageview' AND path LIKE '/espace-recruteurs-rejoindre-le-reseau%' THEN 1 ELSE 0 END) AS joinViews,
             SUM(CASE WHEN event_type = 'pageview' AND path = '/offres' THEN 1 ELSE 0 END) AS offersListViews,
             SUM(CASE WHEN event_type = 'pageview' AND path LIKE '/offres/%' THEN 1 ELSE 0 END) AS offerDetailViews,
             SUM(CASE WHEN event_type = 'click_offer' THEN 1 ELSE 0 END) AS offerClicks,
             SUM(CASE WHEN event_type = 'pageview' AND path = '/envoyer-mon-cv' THEN 1 ELSE 0 END) AS cvViews,
             SUM(CASE WHEN event_type = 'pageview' AND path = '/espace-entreprises' THEN 1 ELSE 0 END) AS b2bViews,
             SUM(CASE WHEN event_type = 'pageview' AND path LIKE '/espace-entreprises-nos-solutions%' THEN 1 ELSE 0 END) AS solutionsViews
           FROM analytics_events WHERE created_at >= ?`
        ).bind(since)
      ),
      safeFirst(db.prepare('SELECT COUNT(*) AS count FROM simulator_leads WHERE created_at >= ?').bind(since)),
      safeFirst(db.prepare('SELECT COUNT(*) AS count FROM contact_requests WHERE created_at >= ?').bind(since)),
      safeAll(
        db.prepare(
          `SELECT target, COUNT(*) AS count FROM analytics_events
           WHERE (event_type = 'territory_demand' OR target LIKE 'territory:%') AND created_at >= ?
           GROUP BY target ORDER BY count DESC LIMIT 8`
        ).bind(since)
      ),
      safeAll(
        db.prepare(
          `SELECT CASE WHEN source = '' THEN 'Accès direct' ELSE source END AS source, COUNT(*) AS count
           FROM analytics_events WHERE event_type = 'pageview' AND created_at >= ?
           GROUP BY source ORDER BY count DESC`
        ).bind(since)
      ),
      safeAll(
        db.prepare(
          `SELECT CASE WHEN device = '' THEN 'desktop' ELSE device END AS device, COUNT(*) AS count
           FROM analytics_events WHERE event_type = 'pageview' AND created_at >= ?
           GROUP BY device ORDER BY count DESC`
        ).bind(since)
      ),
      safeAll(
        db.prepare(
          `SELECT region, COUNT(*) AS count FROM analytics_events
           WHERE event_type = 'pageview' AND region != '' AND created_at >= ?
           GROUP BY region ORDER BY count DESC LIMIT 6`
        ).bind(since)
      ),
    ])

    const totalViews = Number(summary.totalViews || 0)
    const totalClicks = Number(summary.totalClicks || 0)
    const recruiterViews = Number(summary.recruiterViews || 0)
    const articlesViews = Number(summary.articlesViews || 0)

    return json({
      ok: true,
      days,
      totalViews,
      totalClicks,
      recruiterViews,
      articlesViews,
      deltas: {
        totalViews: calcDelta(totalViews, prevSummary.totalViews),
        totalClicks: calcDelta(totalClicks, prevSummary.totalClicks),
        recruiterViews: calcDelta(recruiterViews, prevSummary.recruiterViews),
        articlesViews: calcDelta(articlesViews, prevSummary.articlesViews),
      },
      topPages,
      recruiterLeaderboard: buildRecruiterLeaderboard(recruitersList, recruiterPageRows, recruiterClickRows, contactByRecruiter),
      clicksByType: buildClicksObject(clicksRows),
      dailyViews: buildDailySeries(dailyRows, chartDays),
      funnels: {
        colibris: {
          landingViews: Number(funnelEvents.colibriLanding || 0),
          simulatorViews: Number(funnelEvents.simulatorViews || 0),
          simulatorLeads: Number(simLeadsCount.count || 0),
          joinViews: Number(funnelEvents.joinViews || 0),
        },
        candidates: {
          listViews: Number(funnelEvents.offersListViews || 0),
          detailViews: Number(funnelEvents.offerDetailViews || 0),
          offerClicks: Number(funnelEvents.offerClicks || 0),
          cvViews: Number(funnelEvents.cvViews || 0),
        },
        enterprises: {
          spaceViews: Number(funnelEvents.b2bViews || 0),
          solutionsViews: Number(funnelEvents.solutionsViews || 0),
          contactRequests: Number(contactsCount.count || 0),
        },
      },
      territoryDemands: territoryRows.map((r) => ({
        territory: String(r.target || '').replace(/^territory:/, ''),
        count: Number(r.count || 0),
      })),
      sources: sourcesRows.map((r) => ({ source: r.source, count: Number(r.count || 0) })),
      devices: devicesRows.map((r) => ({ device: r.device, count: Number(r.count || 0) })),
      regions: regionsRows.map((r) => ({ region: r.region, count: Number(r.count || 0) })),
    })
  } catch {
    return json({ ok: false, error: 'Erreur lecture statistiques.' }, 500)
  }
}
