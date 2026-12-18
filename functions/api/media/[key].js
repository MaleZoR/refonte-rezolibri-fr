const SAFE_KEY_RE = /^[a-z0-9][a-z0-9._-]{0,120}\.(png|jpe?g|webp)$/i
const SAFE_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp'])
const EXT_TO_MIME = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
}

export async function onRequestGet(context) {
  const key = context.params?.key
  if (!key || typeof key !== 'string' || !SAFE_KEY_RE.test(key) || key.includes('..')) {
    return new Response('Not found', { status: 404 })
  }

  const obj = await context.env.ASSETS_BUCKET.get(key)
  if (!obj) {
    return new Response('Not found', { status: 404 })
  }

  const ext = key.split('.').pop().toLowerCase()
  const metaType = obj.httpMetadata?.contentType
  const contentType = SAFE_IMAGE_TYPES.has(metaType) ? metaType : EXT_TO_MIME[ext]

  const headers = new Headers()
  headers.set('Content-Type', contentType)
  headers.set('etag', obj.httpEtag)
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('Content-Security-Policy', "default-src 'none'; sandbox")
  headers.set('Cross-Origin-Resource-Policy', 'same-origin')
  headers.set('Cache-Control', 'public, max-age=31536000, immutable')

  return new Response(obj.body, { status: 200, headers })
}
