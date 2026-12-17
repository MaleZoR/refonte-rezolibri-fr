import { createRouter, createWebHistory } from 'vue-router'
import { trackEvent } from '../utils/tracker'
import HomeView from '../views/HomeView.vue'
import RecruitersView from '../views/RecruitersView.vue'
import RecruiterDetailView from '../views/RecruiterDetailView.vue'
import EnterpriseView from '../views/EnterpriseView.vue'
import EnterpriseSolutionsView from '../views/EnterpriseSolutionsView.vue'
import GuidesView from '../views/GuidesView.vue'
import ArticleDetailView from '../views/ArticleDetailView.vue'
import AboutView from '../views/AboutView.vue'
import ReviewsView from '../views/ReviewsView.vue'
import BecomeRecruiterView from '../views/BecomeRecruiterView.vue'
import RecruiterBenefitsView from '../views/RecruiterBenefitsView.vue'
import JoinNetworkView from '../views/JoinNetworkView.vue'
import SendCvView from '../views/SendCvView.vue'
import ContactView from '../views/ContactView.vue'
import LegalView from '../views/LegalView.vue'
import AdminView from '../views/AdminView.vue'
import JobsView from '../views/JobsView.vue'
import JobDetailView from '../views/JobDetailView.vue'
import SimulatorView from '../views/SimulatorView.vue'

const r = (path, name, component, title, description, props) => ({
  path,
  name,
  component,
  props,
  meta: { title, description },
})

const routes = [
  r('/', 'home', HomeView, 'Rézolibri : votre allié pour réussir votre recherche d\'emploi', 'Démarrez votre carrière avec Rézolibri, le réseau de recrutement et de managers de carrières locaux.'),
  r('/offres', 'jobs', JobsView, 'Offres d\'emploi en CDI, CDD et Intérim | Rézolibri', 'Consultez toutes nos offres d\'emploi en temps réel et postulez directement auprès d\'un Manager de carrières local Rézolibri.'),
  r('/offres/:slug', 'job-detail', JobDetailView, 'Détail de l\'offre d\'emploi | Rézolibri', 'Consultez le détail de l\'offre et postulez en direct sur Rézolibri.'),
  r('/recruteurs', 'recruiters', RecruitersView, 'Localisez des recruteurs près de chez vous facilement | Rézolibri', 'Accédez à des fiches détaillées et la carte interactive des managers de carrières locaux.'),
  r('/recruteurs/:id', 'recruiter-detail', RecruiterDetailView, 'Manager de carrières Rézolibri', 'Fiche détaillée et contact direct de votre manager de carrières Rézolibri.'),
  r('/qui-sommes-nous', 'about', AboutView, 'Qui sommes-nous ? | Rézolibri', 'Découvrez l\'équipe, la vision et l\'histoire du réseau Rézolibri.'),
  r('/donner-mon-avis', 'reviews', ReviewsView, 'Donner votre avis | Rézolibri', 'Partagez votre expérience avec le réseau Rézolibri.'),
  r('/espace-entreprises', 'enterprise', EnterpriseView, 'Des solutions RH innovantes pour les entreprises avec Rézolibri', 'Découvrez le géosourcing, l\'offsite, la CVthèque et la cantine des talents.'),
  r('/espace-entreprises-nos-solutions', 'enterprise-solutions', EnterpriseSolutionsView, 'Nos solutions RH : géosourcing, Off-Site, CVthèque | Rézolibri', 'Découvrez nos solutions innovantes pour optimiser votre recrutement de collaborateurs.'),
  r('/espace-candidat-guide-emploi', 'guides-candidat', GuidesView, 'Nos conseils et guides pour réussir votre recherche d\'emploi | Rézolibri', 'Conseils, guides et tutos sur la recherche d\'emploi et la reconversion.', { initialFilter: 'candidats' }),
  r('/espace-entreprises-guides-pratiques', 'guides-entreprises', GuidesView, 'Nos guides pratiques pour un recrutement efficace | Rézolibri', 'Guides pour accueillir un candidat et optimiser vos stratégies RH.', { initialFilter: 'entreprises' }),
  r('/espace-recruteurs-guides', 'guides-recruteurs', GuidesView, 'Guides & Articles pour Recruteurs Indépendants | Rézolibri', 'Ressources, rémunération et conseils pour devenir manager de carrières Rézolibri.', { initialFilter: 'recruteurs' }),
  r('/category-entreprises-actualites-et-engagements', 'guides-engagements', GuidesView, 'Actualités et engagements | Rézolibri', 'Actualités et engagements du réseau Rézolibri.', { initialFilter: 'engagements' }),
  r('/guides/:slug', 'article-detail', ArticleDetailView, 'Guide Rézolibri', 'Article et conseils pratiques Rézolibri.'),
  r('/espace-recruteurs', 'become-recruiter', BecomeRecruiterView, 'Développez votre activité de recruteur indépendant avec Rézolibri', 'Découvrez comment Rézolibri aide les managers de carrières indépendants à booster leur activité.'),
  r('/espace-recruteurs-les-avantages', 'recruiter-benefits', RecruiterBenefitsView, 'Les avantages du réseau | Rézolibri', 'Rémunération, formation continue, épanouissement professionnel avec Rézolibri.'),
  r('/espace-recruteurs-rejoindre-le-reseau', 'join-network', JoinNetworkView, 'Rejoindre le réseau | Rézolibri', 'Devenez un expert en intérim et recrutement en tant qu\'indépendant avec Rézolibri.'),
  r('/simulateur', 'simulator', SimulatorView, 'Simulateur de revenus | Rézolibri', 'Estimez gratuitement votre chiffre d\'affaires et votre revenu net en tant que manager de carrières indépendant Rézolibri.'),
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
  { path: '/:pathMatch(.*)*', redirect: '/' },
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
  if (to.meta?.title) document.title = to.meta.title
  const desc = document.querySelector('meta[name="description"]')
  if (desc && to.meta?.description) desc.setAttribute('content', to.meta.description)
  trackEvent('pageview', to.path)
})

export default router
