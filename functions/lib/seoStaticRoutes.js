export const CANONICAL_ORIGIN = 'https://www.rezolibri.fr'
export const DEFAULT_IMAGE = `${CANONICAL_ORIGIN}/images/rezolibri-hero01.webp`

export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const r = (title, description, h1, summary, bullets = []) => ({
  title,
  description,
  h1,
  summary,
  bullets,
})

export const STATIC_SEO_ROUTES = {
  '/': r(
    'Rézolibri — Recrutement local, intérim, CDD et CDI',
    'Rézolibri relie candidats, entreprises et managers de carrières locaux en France : offres CDI, CDD, intérim et solutions RH territoriales.',
    'Votre allié pour réussir votre recherche d\'emploi et vos recrutements',
    'Réseau national de recrutement humain et local opéré par SASU COLIBRI SOLUTION RH (RCS Angers 940 118 904), actif en intérim, CDD et CDI.',
    [
      'Offres d\'emploi en direct (intérim, CDD, CDI, saisonnier)',
      'Managers de carrières indépendants implantés localement partout en France',
      'Solutions RH entreprises : sourcing territorial, CVthèque partagée, Off-Site sans exclusivité, sourcing social',
      '7 domaines : BTP, Industrie, Transport, Commerce, Hôtellerie-Restauration, Médical, Tertiaire',
    ]
  ),
  '/offres': r(
    'Offres d\'emploi CDI, CDD et Intérim | Rézolibri',
    'Consultez toutes nos offres d\'emploi en temps réel et postulez directement auprès d\'un Manager de carrières local Rézolibri.',
    'Offres d\'emploi en CDI, CDD et Intérim',
    'Parcourez les postes ouverts sur l\'ensemble du territoire français et échangez directement avec le manager de carrières local en charge du recrutement.'
  ),
  '/recruteurs': r(
    'Managers de carrières près de chez vous | Rézolibri',
    'Accédez à des fiches détaillées et la carte interactive des managers de carrières locaux.',
    'Trouvez votre manager de carrières Rézolibri',
    'Sélectionnez un département ou un secteur d\'activité pour contacter directement un recruteur indépendant Rézolibri.'
  ),
  '/qui-sommes-nous': r(
    'Qui sommes-nous ? | Rézolibri',
    'Découvrez l\'équipe, la vision et l\'histoire du réseau Rézolibri.',
    'À propos de Rézolibri',
    'Rézolibri (SASU COLIBRI SOLUTION RH) est basé à Doué-en-Anjou (49700) et dirigé par Fabrice Anger, avec un modèle de recrutement de proximité.'
  ),
  '/donner-mon-avis': r(
    'Donner votre avis | Rézolibri',
    'Partagez votre expérience avec le réseau Rézolibri.',
    'Donner votre avis sur Rézolibri',
    'Candidats, entreprises et managers de carrières partagent leur retour d\'expérience vérifié sur l\'accompagnement Rézolibri.'
  ),
  '/espace-entreprises': r(
    'Solutions RH pour entreprises | Rézolibri',
    'Découvrez le sourcing territorial, l\'Off-Site, la CVthèque partagée et le sourcing digital Rézolibri.',
    'Solutions RH territoriales pour les entreprises',
    'Recrutez plus vite grâce au sourcing territorial, à la CVthèque partagée, à l\'Off-Site sans engagement exclusif et aux campagnes sociales ciblées.'
  ),
  '/espace-entreprises-nos-solutions': r(
    'Nos solutions RH territoriales | Rézolibri',
    'Sourcing territorial, CVthèque partagée, Off-Site sans exclusivité et sourcing social personnalisé.',
    'Nos 4 solutions de recrutement B2B',
    'Sourcing territorial, CVthèque qualifiée en continu, intervention Off-Site sur site sans exclusivité et sourcing social (TikTok, Instagram, LinkedIn).'
  ),
  '/espace-candidat-guide-emploi': r(
    'Guides recherche d\'emploi | Rézolibri',
    'Conseils, guides et tutos sur la recherche d\'emploi et la reconversion.',
    'Guides et conseils pour votre recherche d\'emploi',
    'Ressources pratiques pour optimiser votre CV, préparer vos entretiens et réussir votre prise de poste en intérim, CDD ou CDI.'
  ),
  '/espace-entreprises-guides-pratiques': r(
    'Guides recrutement entreprises | Rézolibri',
    'Guides pour accueillir un candidat et optimiser vos stratégies RH.',
    'Guides pratiques RH pour les entreprises',
    'Bonnes pratiques de recrutement local, d\'intégration et de fidélisation des équipes.'
  ),
  '/espace-recruteurs-guides': r(
    'Guides recruteurs indépendants | Rézolibri',
    'Ressources, rémunération et conseils pour devenir manager de carrières Rézolibri.',
    'Guides pour devenir manager de carrières indépendant',
    'Informations pratiques sur le métier de consultant en recrutement et intérim indépendant.'
  ),
  '/category-entreprises-actualites-et-engagements': r(
    'Actualités et engagements | Rézolibri',
    'Actualités et engagements du réseau Rézolibri.',
    'Actualités et engagements Rézolibri',
    'Toutes les actualités du réseau Rézolibri et ses engagements territoriaux.'
  ),
  '/espace-recruteurs': r(
    'Devenir recruteur indépendant | Rézolibri',
    'Développez votre activité de manager de carrières indépendant avec 0 € de droit d\'entrée et le support du siège.',
    'Devenez manager de carrières indépendant Rézolibri',
    'Entreprenez sans local commercial ni droit d\'entrée, avec un pack mensuel fixe donnant accès aux outils digitaux et à la gestion administrative du siège.'
  ),
  '/espace-recruteurs-les-avantages': r(
    'Avantages du réseau Rézolibri | Rézolibri',
    'Rémunération transparente, formation continue, outils digitaux et support administratif avec Rézolibri.',
    'Les avantages du réseau Rézolibri',
    'Zéro droit d\'entrée, pack mensuel fixe, CRM, CVthèque partagée, multidiffusion et prise en charge des contrats, paies et facturation intérim.'
  ),
  '/espace-recruteurs-rejoindre-le-reseau': r(
    'Rejoindre le réseau | Rézolibri',
    'Devenez un expert en intérim et recrutement en tant qu\'indépendant avec Rézolibri.',
    'Rejoindre le réseau des Colibris',
    'Déposez votre candidature pour échanger avec le siège Rézolibri et lancer votre activité locale de manager de carrières.'
  ),
  '/simulateur': r(
    'Simulateur de revenus | Rézolibri',
    'Estimez gratuitement votre chiffre d\'affaires et votre marge disponible en tant que manager de carrières indépendant Rézolibri.',
    'Simulateur de revenus d\'indépendant Rézolibri',
    'Calculez en 3 étapes votre chiffre d\'affaires, vos charges réelles et votre marge disponible avec synthèse PDF personnalisée.'
  ),
  '/envoyer-mon-cv': r(
    'Déposer mon CV | Rézolibri',
    'Mettez toutes les chances de votre côté pour votre recherche d\'emploi avec Rézolibri.',
    'Déposer votre CV auprès de Rézolibri',
    'Transmettez votre CV pour être mis en relation avec le manager de carrières correspondant à votre bassin d\'emploi.'
  ),
  '/contact': r(
    'Nous contacter | Rézolibri',
    'Contactez l\'équipe Rézolibri ou un manager de carrières près de chez vous.',
    'Contacter Rézolibri',
    'Siège social : 14 Pl. Théophane Vénard, 49700 Doué-en-Anjou. Téléphone : 02 85 35 63 47 — Email : contact@rezolibri.fr.'
  ),
  '/mentions-legales': r('Mentions légales et RGPD | Rézolibri', 'Mentions légales, politique de confidentialité et gestion des cookies de SASU COLIBRI SOLUTION RH.', 'Mentions légales et politique de confidentialité', 'Informations légales de SASU COLIBRI SOLUTION RH, SIREN 940 118 904, RCS Angers.'),
}

export function buildFallbackHtml(meta) {
  const bulletsHtml = (meta.bullets || []).length ? `<ul>${meta.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''
  return `<style>@keyframes rz-fb-in{to{opacity:1}}[data-ssr-fallback]{min-height:100vh;background:#410483;color:#fff;padding:6rem 1.5rem;font-family:Figtree,system-ui,sans-serif}[data-ssr-fallback] .rz-fb-inner{max-width:64rem;margin:0 auto;opacity:0;animation:rz-fb-in .35s ease .4s forwards}[data-ssr-fallback] a{color:#A9FE00;margin-right:1rem}</style><main data-ssr-fallback="1"><div class="rz-fb-inner"><h1>${escapeHtml(meta.h1 || meta.title)}</h1><p>${escapeHtml(meta.summary || meta.description)}</p>${bulletsHtml}<nav aria-label="Navigation principale"><a href="/offres">Offres d'emploi</a><a href="/recruteurs">Managers de carrières</a><a href="/espace-entreprises">Espace Entreprises</a><a href="/espace-recruteurs">Devenir manager</a><a href="/simulateur">Simulateur de revenus</a></nav></div></main>`
}
