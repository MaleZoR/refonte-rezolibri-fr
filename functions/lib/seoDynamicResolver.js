import { mapOfferDetail } from './clicnwork.js'
import { extractOfferId } from './seoSlug.js'
import { CANONICAL_ORIGIN, DEFAULT_IMAGE } from './seoStaticRoutes.js'

function stripText(str, max = 158) {
  return String(str || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max)
}

export async function resolveHomeMeta(baseMeta, env) {
  if (!env?.DB) return baseMeta
  try {
    const row = await env.DB.prepare(
      "SELECT COUNT(*) as cnt, AVG(rating) as avg FROM reviews WHERE status = 'approved'"
    ).first()
    const cnt = Number(row?.cnt || 0)
    if (cnt <= 0) return baseMeta
    const avg = Number(row?.avg || 5).toFixed(1)
    return {
      ...baseMeta,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'EmploymentAgency',
        name: 'Rézolibri',
        url: CANONICAL_ORIGIN,
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: avg,
          reviewCount: cnt,
          bestRating: '5',
          worstRating: '1',
        },
      },
    }
  } catch {
    return baseMeta
  }
}

const OFFER_EXPIRED_META = {
  title: 'Offre pourvue — Offres similaires | Rézolibri',
  description: 'Cette offre d\'emploi vient d\'être pourvue. Découvrez les offres similaires disponibles sur Rézolibri.',
  h1: 'Bonne nouvelle, ce poste vient d\'être pourvu',
  summary: 'Consultez nos autres opportunités en CDI, CDD et intérim sur le même secteur.',
  noindex: true,
}

async function resolveOfferMeta(slug) {
  const id = extractOfferId(slug)
  const upstream = await fetch(`https://offres.rezolibri.fr/api/v1/offers/${encodeURIComponent(id)}`, {
    headers: { Accept: 'application/json', 'User-Agent': 'Rezolibri-EdgeSEO/1.0' },
    cf: { cacheTtl: 120, cacheEverything: true },
  }).catch(() => null)

  if (!upstream || upstream.status === 404) return OFFER_EXPIRED_META
  if (!upstream.ok) return null
  const data = await upstream.json().catch(() => null)
  if (!data?.offer?.offerId) return OFFER_EXPIRED_META

  const o = mapOfferDetail(data.offer)
  const place = o.city || o.location || 'France'
  const empMap = { CDI: 'FULL_TIME', CDD: 'TEMPORARY', Interim: 'TEMPORARY', Intérim: 'TEMPORARY' }
  const canonical = `${CANONICAL_ORIGIN}/offres/${slug}`
  const summary = stripText(o.excerpt || o.descriptionParagraphs?.[0] || `${o.title} à ${place}.`, 240)

  return {
    title: `${o.title} - ${place} | Rézolibri`,
    description: stripText(summary, 158),
    h1: `${o.title} (${place})`,
    summary,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: o.title,
        description: stripText(o.descriptionParagraphs?.join('\n') || summary, 1200),
        datePosted: o.publishedAt ? o.publishedAt.slice(0, 10) : undefined,
        employmentType: empMap[o.contract] || 'OTHER',
        hiringOrganization: { '@type': 'Organization', name: 'Rézolibri', sameAs: CANONICAL_ORIGIN },
        jobLocation: {
          '@type': 'Place',
          address: { '@type': 'PostalAddress', addressLocality: o.city || place, postalCode: o.zipCode || undefined, addressCountry: 'FR' },
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${CANONICAL_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Offres d\'emploi', item: `${CANONICAL_ORIGIN}/offres` },
          { '@type': 'ListItem', position: 3, name: o.title, item: canonical },
        ],
      },
    ],
  }
}

async function resolveArticleMeta(slug, env) {
  if (!env?.DB) return null
  const row = await env.DB.prepare(
    'SELECT title, slug, excerpt, content, image, created_at, updated_at FROM articles WHERE slug = ? AND published = 1'
  ).bind(slug).first().catch(() => null)
  if (!row) return { notFound: true }
  const desc = stripText(row.excerpt || row.content || row.title, 158)
  const image = row.image ? (row.image.startsWith('http') ? row.image : `${CANONICAL_ORIGIN}${row.image}`) : DEFAULT_IMAGE
  return {
    title: `${row.title} | Rézolibri`,
    description: desc,
    image,
    h1: row.title,
    summary: stripText(row.excerpt || row.content, 260),
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: row.title,
      description: desc,
      image,
      datePublished: (row.created_at || '').slice(0, 10) || undefined,
      dateModified: (row.updated_at || row.created_at || '').slice(0, 10) || undefined,
      publisher: { '@type': 'Organization', name: 'Rézolibri', url: CANONICAL_ORIGIN },
    },
  }
}

async function resolveRecruiterMeta(id, env) {
  if (!env?.DB) return null
  const row = await env.DB.prepare('SELECT id, name, zone, predilection, bio, photo FROM recruiters WHERE id = ? AND active = 1').bind(id).first().catch(() => null)
  if (!row) return { notFound: true }
  const desc = stripText(`${row.name}, manager de carrières indépendant Rézolibri sur ${row.zone}. Prédilection : ${row.predilection || 'recrutement local'}.`, 158)
  const image = row.photo ? (row.photo.startsWith('http') ? row.photo : `${CANONICAL_ORIGIN}${row.photo}`) : DEFAULT_IMAGE
  return {
    title: `${row.name} — Manager de carrières (${row.zone}) | Rézolibri`,
    description: desc,
    image,
    h1: `${row.name} — Manager de carrières Rézolibri`,
    summary: stripText(row.bio || desc, 240),
    jsonLd: { '@context': 'https://schema.org', '@type': 'Person', name: row.name, jobTitle: 'Manager de carrières indépendant', workLocation: { '@type': 'Place', name: row.zone }, worksFor: { '@type': 'Organization', name: 'Rézolibri', url: CANONICAL_ORIGIN }, url: `${CANONICAL_ORIGIN}/recruteurs/${row.id}` },
  }
}

export async function resolveDynamicRoute(pathname, env) {
  if (pathname.startsWith('/offres/')) return resolveOfferMeta(pathname.slice('/offres/'.length))
  if (pathname.startsWith('/guides/')) return resolveArticleMeta(pathname.slice('/guides/'.length), env)
  if (pathname.startsWith('/recruteurs/')) return resolveRecruiterMeta(pathname.slice('/recruteurs/'.length), env)
  return { notFound: true }
}
