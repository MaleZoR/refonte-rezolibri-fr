export function trackEvent(eventType, path, target = '') {
  if (typeof window === 'undefined') return
  const cleanPath = path || window.location.pathname
  if (cleanPath.startsWith('/admin')) return
  try {
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType, path: cleanPath, target }),
      keepalive: true,
    }).catch(() => {})
  } catch {}
}
