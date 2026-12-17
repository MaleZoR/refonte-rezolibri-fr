import {
  CANONICAL_ORIGIN,
  DEFAULT_IMAGE,
  STATIC_SEO_ROUTES,
  buildFallbackHtml,
  escapeHtml,
} from './lib/seoStaticRoutes.js'
import { resolveHomeMeta, resolveDynamicRoute } from './lib/seoDynamicResolver.js'

const NOT_FOUND_META = {
  title: 'Page introuvable | Rézolibri',
  description: 'Cette page est introuvable ou a été déplacée.',
  h1: 'Page introuvable',
  summary: 'L\'adresse demandée n\'existe plus. Retrouvez nos offres d\'emploi et managers locaux sur Rézolibri.',
  noindex: true,
  status: 404,
}

function normalizePath(pathname) {
  if (!pathname || pathname === '/') return '/'
  return pathname.replace(/\/+$/, '') || '/'
}

function buildRewriter(meta, canonicalUrl) {
  const title = meta.title || STATIC_SEO_ROUTES['/'].title
  const desc = meta.description || STATIC_SEO_ROUTES['/'].description
  const image = meta.image || DEFAULT_IMAGE

  const setAttr = (attr, val) => ({
    element(el) {
      el.setAttribute(attr, val)
    },
  })

  return new HTMLRewriter()
    .on('title', {
      element(el) {
        el.setInnerContent(title)
      },
    })
    .on('meta[name="description"]', setAttr('content', desc))
    .on('link[rel="canonical"]', setAttr('href', canonicalUrl))
    .on('meta[property="og:title"]', setAttr('content', title))
    .on('meta[property="og:description"]', setAttr('content', desc))
    .on('meta[property="og:url"]', setAttr('content', canonicalUrl))
    .on('meta[property="og:image"]', setAttr('content', image))
    .on('meta[name="twitter:title"]', setAttr('content', title))
    .on('meta[name="twitter:description"]', setAttr('content', desc))
    .on('meta[name="twitter:image"]', setAttr('content', image))
    .on('head', {
      element(el) {
        if (meta.noindex) {
          el.append('<meta name="robots" content="noindex, follow" />', { html: true })
        }
        if (meta.jsonLd) {
          const json = JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')
          el.append(`<script type="application/ld+json">${json}</script>`, { html: true })
        }
      },
    })
    .on('div#app', {
      element(el) {
        el.setInnerContent(buildFallbackHtml(meta), { html: true })
      },
    })
}

export async function onRequest(context) {
  const url = new URL(context.request.url)
  const pathname = normalizePath(url.pathname)

  if (context.request.method !== 'GET' || pathname.startsWith('/api/')) {
    return context.next()
  }
  if (pathname !== '/' && /\.[a-z0-9]+$/i.test(pathname)) {
    return context.next()
  }

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const res = await context.next()
    const headers = new Headers(res.headers)
    headers.set('X-Robots-Tag', 'noindex, nofollow')
    return new Response(res.body, { status: res.status, headers })
  }

  let meta = STATIC_SEO_ROUTES[pathname] || null
  if (pathname === '/' && meta) {
    meta = await resolveHomeMeta(meta, context.env)
  } else if (!meta) {
    const dynamic = await resolveDynamicRoute(pathname, context.env)
    meta = dynamic?.notFound ? NOT_FOUND_META : (dynamic || STATIC_SEO_ROUTES['/'])
  }

  const response = await context.next()
  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('text/html')) {
    return response
  }

  const canonicalUrl = `${CANONICAL_ORIGIN}${pathname}`
  const rewritten = buildRewriter(meta, canonicalUrl).transform(response)
  const headers = new Headers(rewritten.headers)
  if (meta.noindex) headers.set('X-Robots-Tag', 'noindex, follow')

  return new Response(rewritten.body, {
    status: meta.status || response.status,
    headers,
  })
}
