function getUtmSource() {
  try {
    const params = new URLSearchParams(window.location.search)
    const utm = params.get('utm_source')?.trim()
    if (utm) {
      sessionStorage.setItem('rz_utm_source', utm)
      return utm
    }
    return sessionStorage.getItem('rz_utm_source') || ''
  } catch {
    return ''
  }
}

export function trackEvent(eventType, path, target = '') {
  if (typeof window === 'undefined') return
  const cleanPath = path || window.location.pathname
  if (cleanPath.startsWith('/admin')) return
  try {
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType,
        path: cleanPath,
        target,
        referrer: document.referrer || '',
        utmSource: getUtmSource(),
        device: window.innerWidth < 768 ? 'mobile' : 'desktop',
      }),
      keepalive: true,
    }).catch(() => {})
  } catch {}
}
