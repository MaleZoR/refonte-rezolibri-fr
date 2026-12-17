import { buildSeoSlug } from './seoSlug.js'

const ENTITIES = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&rsquo;': '’',
  '&lsquo;': '‘',
  '&ldquo;': '“',
  '&rdquo;': '”',
  '&eacute;': 'é',
  '&egrave;': 'è',
  '&ecirc;': 'ê',
  '&agrave;': 'à',
  '&acirc;': 'â',
  '&ccedil;': 'ç',
  '&ocirc;': 'ô',
  '&ucirc;': 'û',
  '&ugrave;': 'ù',
  '&icirc;': 'î',
  '&iuml;': 'ï',
  '&euro;': '€',
  '&ndash;': '–',
  '&mdash;': '—',
}

export function decodeHtml(str = '') {
  return String(str)
    .replace(/&(nbsp|amp|lt|gt|quot|#39|rsquo|lsquo|ldquo|rdquo|eacute|egrave|ecirc|agrave|acirc|ccedil|ocirc|ucirc|ugrave|icirc|iuml|euro|ndash|mdash);/g, (m) => ENTITIES[m] || m)
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
}

export function stripHtml(html = '') {
  return decodeHtml(String(html).replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|div|h\d)>/gi, '\n').replace(/<[^>]*>/g, ' '))
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export function toParagraphs(html = '') {
  return stripHtml(html)
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
}

function fmtAmount(cents) {
  const val = Number(cents) / 100
  if (!Number.isFinite(val) || val <= 0) return null
  return Number.isInteger(val)
    ? val.toLocaleString('fr-FR')
    : val.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function formatSalary(o = {}) {
  const rate = o.contractRate || (o.monthlyRateMin ? 'MONTH' : o.yearlyRateMin ? 'YEAR' : 'HOUR')
  const map = {
    HOUR: [o.hourlyRateMin, o.hourlyRateMax, '€/h'],
    MONTH: [o.monthlyRateMin, o.monthlyRateMax, '€/mois'],
    YEAR: [o.yearlyRateMin, o.yearlyRateMax, '€/an'],
  }
  const [minC, maxC, unit] = map[rate] || map.HOUR
  const min = fmtAmount(minC)
  const max = fmtAmount(maxC)
  if (!min && !max) return ''
  if (min && max && min !== max) return `${min} - ${max} ${unit}`
  return `${min || max} ${unit}`
}

export function mapOfferSummary(o = {}) {
  const location = o.addressGeo || [o.addressZipCode, o.addressCity, o.addressCountry].filter(Boolean).join(' ')
  return {
    id: o.offerId,
    title: o.jobTitle,
    location,
    city: o.addressCity || '',
    zipCode: o.addressZipCode || '',
    contract: o.contractType || 'Intérim',
    salaryLabel: formatSalary(o),
    startDate: o.startDate || '',
    endDate: o.endDate || '',
    publishedAt: o.publishedAt || '',
    agencyUid: o.uidChildAgency || '',
    experience: o.experience ?? null,
    isDrivingLicence: Boolean(o.isDrivingLicence),
    isPersonalVehicle: Boolean(o.isPersonalVehicle),
    isMobilityPrime: Boolean(o.isMobilityPrime),
    slug: buildSeoSlug(o),
    rawSlug: o.slug,
    url: `/offres/${buildSeoSlug(o)}`,
    excerpt: stripHtml(o.description).slice(0, 150),
  }
}

export function mapOfferDetail(o = {}) {
  return {
    ...mapOfferSummary(o),
    updatedAt: o.updatedAt || '',
    contractRate: o.contractRate || '',
    hourlyRateMin: o.hourlyRateMin || null,
    hourlyRateMax: o.hourlyRateMax || null,
    monthlyRateMin: o.monthlyRateMin || null,
    monthlyRateMax: o.monthlyRateMax || null,
    yearlyRateMin: o.yearlyRateMin || null,
    yearlyRateMax: o.yearlyRateMax || null,
    experience: o.experience ?? null,
    contractDuration: o.contractDuration || '',
    isMobilityPrime: Boolean(o.isMobilityPrime),
    isMonth13th: Boolean(o.isMonth13th),
    isDrivingLicence: Boolean(o.isDrivingLicence),
    isPersonalVehicle: Boolean(o.isPersonalVehicle),
    descriptionParagraphs: toParagraphs(o.description),
    companyParagraphs: toParagraphs(o.companyDescription),
    profileParagraphs: toParagraphs(o.profileDescription),
    responsibilityParagraphs: toParagraphs(o.responsabilityDescription),
    additionalParagraphs: toParagraphs(o.additionalInformation),
    skills: String(o.essentialSkills || '').split(',').map((s) => s.trim()).filter(Boolean),
    authorizations: String(o.authorizations || '').split(',').map((s) => s.trim()).filter(Boolean),
  }
}
