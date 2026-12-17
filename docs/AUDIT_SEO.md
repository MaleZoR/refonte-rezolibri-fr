# Rapport d'Audit SEO — Rézolibri (`refonte-rezolibri-fr`)

**Date :** 2026-12-17  
**Score SEO Global :** 68/100

> Le socle technique Cloudflare (headers HTTP, `sitemap.xml` dynamique sur D1/API, redirections 301 WordPress, balises `alt`, JSON-LD ciblés) est solide. En revanche, l'architecture 100 % SPA client-side pénalise lourdement l'indexation des pages internes (balise `canonical` figée sur `/` dans `index.html`, métas OpenGraph statiques, absence de Twitter Cards et JSON-LD injectés uniquement en JS).

---

## 1. Métadonnées & Réseaux Sociaux

| Balise | Statut | Valeur actuelle | Recommandation |
| :--- | :--- | :--- | :--- |
| `Title` | 🟠 Trop long | `"Rézolibri : votre allié pour réussir votre recherche d'emploi et vos recrutements"` (82 car. dans `index.html`) | Raccourcir à 50-60 car. (ex. `"Rézolibri — Recrutement local, intérim, CDD & CDI"`). Uniformiser les routes longues dans `src/router/index.js`. |
| `Description` | 🟠 Trop longue | 226 car. dans `index.html` (`"Démarrez votre carrière avec Rézolibri..."`) | Condenser entre 140 et 160 car. avec mot-clé principal + bénéfice concret. |
| `OpenGraph` | 🟠 Partiel | `og:title`, `og:description`, `og:type`, `og:locale`, `og:url`, `og:image` définis en dur dans `index.html` | Jamais mis à jour lors de la navigation SPA ni injectés côté edge pour les crawlers sociaux (LinkedIn, Facebook, Slack). |
| `Twitter Cards` | 🔴 Manquant | Aucune balise `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image` | Ajouter `twitter:card` (`summary_large_image`) et les balises associées dans `index.html` et le middleware edge. |
| `Canonical` | 🔴 Critique | `<link rel="canonical" href="https://www.rezolibri.fr/" />` figé dans `index.html` | Mis à jour uniquement dans `ArticleDetailView.vue` et `RecruiterDetailView.vue`. Absent de `router.afterEach` et de `JobDetailView.vue` — toutes les autres pages pointent vers `/` en canonical. |
| `Viewport & Charset` | 🟢 OK | `UTF-8`, `viewport-fit=cover`, manifest PWA, `theme-color` `#410483` | Conserver tel quel. |

### Redirections & Gestion 404
- `public/_redirects` gère proprement 18 redirections 301 issues de l'ancien site WordPress ainsi que le fallback SPA `/* /index.html 200`.
- `src/router/index.js` (ligne 61) redirige `/:pathMatch(.*)*` vers `/`, ce qui génère des **Soft 404** auprès de Googlebot au lieu d'afficher une vraie page 404 avec `<meta name="robots" content="noindex" />`.

---

## 2. Structure Sémantique

- `H1` unique — **Valide à l'exécution**. Les vues contenant 2 balises `<h1>` dans leur template (`JobDetailView.vue`, `ArticleDetailView.vue`, `RecruiterDetailView.vue`, `AdminView.vue`) utilisent des branches `v-if` / `v-else` mutuellement exclusives.
- Hiérarchie des titres — **Propre dans l'ensemble** (`h1` -> `h2` -> `h3`, aucun saut vers `h4` détecté sur l'ensemble des 19 vues). `ReviewsView.vue` et `SimulatorView.vue` ne possèdent aucun `<h2>` et gagneraient à structurer leurs sections éditoriales.
- Balises `alt` des images — **Très bon**. 0 image sans attribut `alt` sur 24 `<img>` dans `src/views/*.vue` et 12 `<img>` dans `src/components/*.vue`. Seules 2 images décoratives (`HomeView.vue`, `AppHeader.vue`) portent un `alt=""` volontaire.
- Maillage interne & ancres — **Améliorable**. Quelques libellés CTA dans `src/data/solutions.js` restent génériques (`"Nos processus"`, `"Booster le recrutement"`). Remplacer par des ancres descriptives métier (`"Découvrir la CVthèque partagée Rézolibri"`, `"Lancer une campagne sourcing social"`).

---

## 3. Données Structurées & Fichiers Moteurs

- `robots.txt` (`public/robots.txt`) — **Présent et valide**. Autorise `/` (`Allow: /`), bloque `/admin` (`Disallow: /admin`) et déclare `Sitemap: https://www.rezolibri.fr/sitemap.xml`.
- `sitemap.xml` (`functions/sitemap.xml.js`) — **Dynamique via Cloudflare Pages Function**. Agrège 18 routes statiques, les fiches recruteurs actives (D1), les articles publiés (D1) et les offres via `https://offres.rezolibri.fr/api/v1/offers`.
  - **Limitation 1** — L'appel API est figé à `perPage=100&page=1`. Au-delà de 100 offres actives, les offres suivantes disparaissent du sitemap.
  - **Limitation 2** — `origin` est dérivé de `new URL(context.request.url).origin`. Si le sitemap est crawlé via un domaine preview `*.pages.dev`, les URLs générées ne seront pas canoniques.
- `JSON-LD Schema` — **Bien conçu mais limité par le client-side rendering**.
  - `EmploymentAgency` dans `index.html` (statique, lu par tous les bots — nom légal `SASU COLIBRI SOLUTION RH`, SIREN `940118904`, RCS Angers, code NAF `7820Z`, adresse, `sameAs`).
  - `FAQPage` dans `src/components/FaqTabs.vue`, `JobPosting` + `BreadcrumbList` dans `JobDetailView.vue`, `Article` dans `ArticleDetailView.vue`, `Person` + `BreadcrumbList` dans `RecruiterDetailView.vue` — injectés uniquement dans le DOM via JS (`onMounted`), donc invisibles sans exécution JavaScript.
- Sécurité & Performance (`public/_headers`) — **Solide**. HSTS preload (`max-age=63072000`), CSP stricte, `X-Frame-Options: DENY`, cache `immutable` (1 an) sur `/images/*`, et chargement différé de la vidéo hero dans `HomeView.vue` respectant `prefers-reduced-motion` et `navigator.connection.saveData`.

---

## 4. Plan d'Action SEO Immédiat

1. **Corriger la balise `canonical` dynamique dès maintenant** — Mettre à jour `<link rel="canonical">` dans `router.afterEach` (`src/router/index.js`) pour toutes les routes et dans `JobDetailView.vue` pour les offres.
2. **Déployer un `functions/_middleware.js` (HTMLRewriter Cloudflare Pages)** — Injecter côté edge le `<title>`, `<meta name="description">`, `<link rel="canonical">`, les balises `og:*` / `twitter:*` et le JSON-LD (`JobPosting`, `Article`, `Person`, `FAQPage`) avant d'envoyer le HTML aux bots et réseaux sociaux.
3. **Ajouter les Twitter Cards et raccourcir Title/Description dans `index.html`** — Passer le `title` sous 60 caractères, la `description` sous 160 caractères, et ajouter `twitter:card` (`summary_large_image`), `twitter:title`, `twitter:description`, `twitter:image`.
4. **Fiabiliser `functions/sitemap.xml.js`** — Forcer le domaine canonique `https://www.rezolibri.fr` et boucler sur toutes les pages de l'API `offres.rezolibri.fr` tant que des offres restent à récupérer.
5. **Remplacer la redirection catch-all `/:pathMatch(.*)*` vers `/` par une vraie vue 404** — Afficher une page dédiée avec `<meta name="robots" content="noindex" />` et des liens vers `/offres` et `/recruteurs`.
