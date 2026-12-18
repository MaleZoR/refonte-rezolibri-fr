let tableReady = false

async function ensureTable(db) {
  if (tableReady || !db) return
  await db
    .prepare(
      'CREATE TABLE IF NOT EXISTS rate_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, reset_at INTEGER NOT NULL)'
    )
    .run()
  tableReady = true
}

async function hashIp(request) {
  const rawIp =
    request?.headers?.get('CF-Connecting-IP') ||
    request?.headers?.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown'
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rawIp))
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 16)
}

async function buildKey(request, scope) {
  return `${scope}:${await hashIp(request)}`
}

export async function checkRateLimit(db, request, scope, max, windowMs) {
  if (!db) return { allowed: true, retryAfter: 0 }
  try {
    await ensureTable(db)
    const key = await buildKey(request, scope)
    const row = await db.prepare('SELECT count, reset_at FROM rate_limits WHERE key = ?').bind(key).first()
    const now = Date.now()
    if (row && Number(row.reset_at) > now && Number(row.count) >= max) {
      const retryAfter = Math.max(1, Math.ceil((Number(row.reset_at) - now) / 1000))
      return { allowed: false, retryAfter }
    }
    return { allowed: true, retryAfter: 0 }
  } catch {
    return { allowed: true, retryAfter: 0 }
  }
}

export async function recordRateLimitHit(db, request, scope, windowMs) {
  if (!db) return
  try {
    await ensureTable(db)
    const key = await buildKey(request, scope)
    const now = Date.now()
    const row = await db.prepare('SELECT reset_at FROM rate_limits WHERE key = ?').bind(key).first()
    if (!row || Number(row.reset_at) <= now) {
      await db
        .prepare('INSERT OR REPLACE INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?)')
        .bind(key, now + windowMs)
        .run()
    } else {
      await db.prepare('UPDATE rate_limits SET count = count + 1 WHERE key = ?').bind(key).run()
    }
    if (Math.random() < 0.05) {
      await db.prepare('DELETE FROM rate_limits WHERE reset_at < ?').bind(now).run()
    }
  } catch {}
}

export async function resetRateLimit(db, request, scope) {
  if (!db) return
  try {
    await ensureTable(db)
    const key = await buildKey(request, scope)
    await db.prepare('DELETE FROM rate_limits WHERE key = ?').bind(key).run()
  } catch {}
}

export async function consumeRateLimit(db, request, scope, max, windowMs) {
  const res = await checkRateLimit(db, request, scope, max, windowMs)
  if (!res.allowed) return res
  await recordRateLimitHit(db, request, scope, windowMs)
  return { allowed: true, retryAfter: 0 }
}
