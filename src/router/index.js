import { createRouter, createWebHistory } from 'vue-router'
import { trackEvent } from '../utils/tracker'
import { applyRouteSeo } from '../utils/seoMeta'
import HomeView from '../views/HomeView.vue'
const NotFoundView = () => import('../views/NotFoundView.vue')
const RecruitersView = () => import('../views/RecruitersView.vue')
const RecruiterDetailView = () => import('../views/RecruiterDetailView.vue')
const EnterpriseView = () => import('../views/EnterpriseView.vue')
const EnterpriseSolutionsView = () => import('../views/EnterpriseSolutionsView.vue')
const GuidesView = () => import('../views/GuidesView.vue')
const ArticleDetailView = () => import('../views/ArticleDetailView.vue')
const AboutView = () => import('../views/AboutView.vue')
const ReviewsView = () => import('../views/ReviewsView.vue')
const BecomeRecruiterView = () => import('../views/BecomeRecruiterView.vue')
const RecruiterBenefitsView = () => import('../views/RecruiterBenefitsView.vue')
const JoinNetworkView = () => import('../views/JoinNetworkView.vue')
const SendCvView = () => import('../views/SendCvView.vue')
const ContactView = () => import('../views/ContactView.vue')
const LegalView = () => import('../views/LegalView.vue')
const AdminView = () => import('../views/AdminView.vue')
const JobsView = () => import('../views/JobsView.vue')
const JobDetailView = () => import('../views/JobDetailView.vue')
const SimulatorView = () => import('../views/SimulatorView.vue')

const r = (path, name, component, title, description, props) => ({
  path,
  name,
  component,
  props,
  meta: { title, description },
})

const routes = [
  r('/', 'home', HomeView, 'Rézolibri — Recrutement local, intérim, CDD et CDI', 'Rézolibri relie candidats, entreprises et managers de carrières locaux en France : offres CDI, CDD, intérim et solutions RH territoriales.'),
  r('/offres', 'jobs', JobsView, 'Offres d\'emploi CDI, CDD et Intérim | Rézolibri', 'Consultez toutes nos offres d\'emploi en temps réel et postulez directement auprès d\'un Manager de carrières local Rézolibri.'),
  r('/offres/:slug', 'job-detail', JobDetailView, 'Détail de l\'offre d\'emploi | Rézolibri', 'Consultez le détail de l\'offre et postulez en direct sur Rézolibri.'),
  r('/recruteurs', 'recruiters', RecruitersView, 'Managers de carrières près de chez vous | Rézolibri', 'Accédez à des fiches détaillées et la carte interactive des managers de carrières locaux.'),
  r('/recruteurs/:id', 'recruiter-detail', RecruiterDetailView, 'Manager de carrières | Rézolibri', 'Fiche détaillée et contact direct de votre manager de carrières Rézolibri.'),
  r('/qui-sommes-nous', 'about', AboutView, 'Qui sommes-nous ? | Rézolibri', 'Découvrez l\'équipe, la vision et l\'histoire du réseau Rézolibri.'),
  r('/donner-mon-avis', 'reviews', ReviewsView, 'Donner votre avis | Rézolibri', 'Partagez votre expérience avec le réseau Rézolibri.'),
  r('/espace-entreprises', 'enterprise', EnterpriseView, 'Solutions RH pour entreprises | Rézolibri', 'Découvrez le sourcing territorial, l\'Off-Site, la CVthèque partagée et le sourcing digital Rézolibri.'),
  r('/espace-entreprises-nos-solutions', 'enterprise-solutions', EnterpriseSolutionsView, 'Nos solutions RH territoriales | Rézolibri', 'Sourcing territorial, CVthèque partagée, Off-Site sans exclusivité et sourcing social personnalisé.'),
  r('/espace-candidat-guide-emploi', 'guides-candidat', GuidesView, 'Guides recherche d\'emploi | Rézolibri', 'Conseils, guides et tutos sur la recherche d\'emploi et la reconversion.', { initialFilter: 'candidats' }),
  r('/espace-entreprises-guides-pratiques', 'guides-entreprises', GuidesView, 'Guides recrutement entreprises | Rézolibri', 'Guides pour accueillir un candidat et optimiser vos stratégies RH.', { initialFilter: 'entreprises' }),
  r('/espace-recruteurs-guides', 'guides-recruteurs', GuidesView, 'Guides recruteurs indépendants | Rézolibri', 'Ressources, rémunération et conseils pour devenir manager de carrières Rézolibri.', { initialFilter: 'recruteurs' }),
  r('/category-entreprises-actualites-et-engagements', 'guides-engagements', GuidesView, 'Actualités et engagements | Rézolibri', 'Actualités et engagements du réseau Rézolibri.', { initialFilter: 'engagements' }),
  r('/guides/:slug', 'article-detail', ArticleDetailView, 'Guide Rézolibri', 'Article et conseils pratiques Rézolibri.'),
  r('/espace-recruteurs', 'become-recruiter', BecomeRecruiterView, 'Devenir recruteur indépendant | Rézolibri', 'Développez votre activité de manager de carrières indépendant avec 0 € de droit d\'entrée et le support du siège.'),
  r('/espace-recruteurs-les-avantages', 'recruiter-benefits', RecruiterBenefitsView, 'Avantages du réseau Rézolibri | Rézolibri', 'Rémunération transparente, formation continue, outils digitaux et support administratif avec Rézolibri.'),
  r('/espace-recruteurs-rejoindre-le-reseau', 'join-network', JoinNetworkView, 'Rejoindre le réseau | Rézolibri', 'Devenez un expert en intérim et recrutement en tant qu\'indépendant avec Rézolibri.'),
  r('/simulateur', 'simulator', SimulatorView, 'Simulateur de revenus | Rézolibri', 'Estimez gratuitement votre chiffre d\'affaires et votre marge disponible en tant que manager de carrières indépendant Rézolibri.'),
  r('/envoyer-mon-cv', 'send-cv', SendCvView, 'Déposer mon CV | Rézolibri', 'Mettez toutes les chances de votre côté pour votre recherche d\'emploi avec Rézolibri.'),
  r('/contact', 'contact', ContactView, 'Nous contacter | Rézolibri', 'Contactez l\'équipe Rézolibri ou un manager de carrières près de chez vous.'),
  r('/mentions-legales', 'legal', LegalView, 'Mentions légales et RGPD | Rézolibri', 'Mentions légales, politique de confidentialité et gestion des cookies de SASU COLIBRI SOLUTION RH.'),
  r('/admin', 'admin', AdminView, 'Back-Office Rézolibri | Administration', 'Espace d\'administration Rézolibri.'),
  // Redirections SEO des anciennes URLs WordPress
  { path: '/espace-entreprises/nos-solutions', redirect: (to) => ({ path: '/espace-entreprises-nos-solutions', hash: to.hash }) },
  { path: '/espace-entreprises/guides-pratiques', redirect: '/espace-entreprises-guides-pratiques' },
  { path: '/espace-candidat/guide-emploi', redirect: '/espace-candidat-guide-emploi' },
  { path: '/espace-recruteurs/les-avantages', redirect: '/espace-recruteurs-les-avantages' },
  { path: '/espace-recruteurs/rejoindre-le-reseau', redirect: '/espace-recruteurs-rejoindre-le-reseau' },
  { path: '/category/entreprises/actualites-et-engagements', redirect: '/category-entreprises-actualites-et-engagements' },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView,
    meta: {
      title: 'Page introuvable | Rézolibri',
      description: 'Cette page est introuvable ou a été déplacée.',
      noindex: true,
    },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to) {
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  },
})

router.afterEach((to) => {
  applyRouteSeo({
    title: to.meta?.title,
    description: to.meta?.description,
    path: to.path,
    noindex: Boolean(to.meta?.noindex || to.path.startsWith('/admin')),
  })
  trackEvent('pageview', to.path)
})

export default router
