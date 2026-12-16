import { json, requireAdmin } from '../_lib/auth'

const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp'])
const MAX_SIZE = 5 * 1024 * 1024

export async function onRequestPost(context) {
  const denied = await requireAdmin(context)
  if (denied) return denied

  const formData = await context.request.formData().catch(() => null)
  const file = formData?.get('file')
  if (!file || typeof file === 'string') {
    return json({ ok: false, error: 'Fichier image requis.' }, 400)
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return json({ ok: false, error: 'Format accepté : PNG, JPG ou WebP.' }, 400)
  }
  if (file.size > MAX_SIZE) {
    return json({ ok: false, error: 'Image trop lourde (max 5 Mo).' }, 400)
  }

  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const key = `manager-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}.${ext}`
  const bytes = await file.arrayBuffer()

  await context.env.ASSETS_BUCKET.put(key, bytes, {
    httpMetadata: { contentType: file.type },
  })

  return json({ ok: true, url: `/api/media/${key}` }, 201)
}
