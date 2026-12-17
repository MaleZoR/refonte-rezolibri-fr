# Rapport d'Audit GEO (AI Search) — Rézolibri (`refonte-rezolibri-fr`)

**Date :** 2026-12-17  
**Score de Citabilité LLM :** 54/100

> La présence de `public/llms.txt`, d'une FAQ structurée et d'un bloc `EmploymentAgency` complet dans `index.html` place déjà Rézolibri au-dessus de la moyenne des sites d'emploi français. Cependant, l'architecture SPA client-only (`<div id="app"></div>`) bloque la lecture de 95 % des pages par les crawlers IA sans rendu JS, et le discours commercial contient trop de formulations marketing génériques sans preuves chiffrées.

---

## 1. Analyse de Citabilité & Ratios de Factuel

- **Niveau de Fluff** — Modéré à Élevé sur les pages commerciales (`src/data/solutions.js`, `src/data/recruiterProgram.js`). On retrouve de nombreuses formules creuses peu citables par un LLM (`"approche innovante"`, `"meilleurs talents"`, `"gain de temps précieux"`, `"métier passionnant"`, `"rémunération à la hauteur"`).
- **Phrases citables identifiées**
  - Extrait de `public/llms.txt` — `"Rézolibri met en relation candidats, entreprises et managers de carrières indépendants partout en France. Siège social : 14 Pl. Théophane Vénard – Doué-la-Fontaine, 49700 Doué-en-Anjou (RCS Angers 940 118 904)."`
  - Extrait de `public/llms.txt` — `"7 domaines d'expertise : Bâtiment & Travaux publics, Industrie, Transport, Commerce, Hôtellerie & Restauration, Médical, Tertiaire."`
  - Extrait de `src/data/faq.js` — `"Un manager de carrières intervient ponctuellement directement dans vos locaux pour mener les entretiens et gérer vos pics d'activité, sans aucun engagement exclusif et sans contrainte administrative."`
- **Présence de données chiffrées** — Faible dans les pages éditoriales statiques.
  - Les compteurs clés de `HomeView.vue` (départements couverts, offres actives, domaines) sont chargés dynamiquement depuis `/api/recruiters`, `/api/jobs` et `/api/taxonomies` — donc absents du HTML initial.
  - Les données économiques du simulateur (`src/utils/simulatorEngine.js` — accès plateforme à `284 €` HT/mois, marge moyenne `350 €` par ETP) ne sont pas exposées en clair dans les pages de présentation ni dans `public/llms.txt`.
- **Autorité & Preuve sociale** — Bon socle identitaire avec les 4 profils officiels (`LinkedIn`, `Instagram`, `Facebook`, `YouTube`) dans `sameAs` (`index.html`), mais aucune page d'auteur/expert détaillée (ex. fiche dirigeant Fabrice Anger) ni d'études de cas clients chiffrées.

---

## 2. Structure Conversationnelle & FAQ

- **Section FAQ présente** — Oui (`src/components/FaqTabs.vue` + `src/data/faq.js`), avec 10 questions-réponses réparties en 3 profils (`Je suis un candidat`, `Je suis une entreprise`, `Je veux devenir manager de carrières`).
- **Réponses formulées de manière directe** — Oui, chaque réponse attaque directement par le fait principal en 1 à 2 phrases claires.
- **Angles morts détectés**
  - Les onglets et accordéons de `FaqTabs.vue` sont rendus côté client en Vue et le JSON-LD `FAQPage` est injecté uniquement au `onMounted()`. Un crawler IA sans moteur JS ne voit aucune question.
  - Absence de questions à forte intention comparative sur les moteurs IA ("Quel est le coût exact pour devenir manager de carrières Rézolibri ?", "Quelle différence entre Rézolibri et une agence d'intérim ou Le Mercato de l'Emploi ?", "Quel statut juridique faut-il pour rejoindre Rézolibri ?").

---

## 3. Données Structurées pour Crawlers IA

- **Schema `EmploymentAgency`** — Configuré en statique dans `index.html` (excellent socle d'entité avec raison sociale, SIREN, RCS, code NAF `7820Z`, adresse, zone desservie et réseaux sociaux).
- **Schemas `FAQPage`, `JobPosting`, `Article`, `Person`** — Injectés dynamiquement côté client uniquement (`FaqTabs.vue`, `JobDetailView.vue`, `ArticleDetailView.vue`, `RecruiterDetailView.vue`), donc non lus par GPTBot, PerplexityBot, ClaudeBot ou OAI-SearchBot.
- **Accessibilité du contenu sans JS** — **Bloqué (critique)**. `index.html` ne contient que `<div id="app"></div>` côté corps de page. Sans SSR ou pré-rendu edge, les bots IA ne lisent que `public/llms.txt` et le bloc JSON-LD de `index.html`.
- **Tableaux comparatifs & listes ordonnées** — Quasi absents des données statiques (`solutions.js`, `recruiterProgram.js`). Les LLMs privilégient les tableaux markdown/HTML clairs pour extraire des comparatifs (ex. Off-Site vs On-Site, Rézolibri vs Franchise Intérim).

---

## 4. Recommandations GEO pour Dominer Perplexity & ChatGPT Search

1. **Rendre le contenu lisible sans JavaScript** — Mettre en place un pré-rendu statique (`vite-ssg`) ou un rendu edge sélectif pour les bots IA dans `functions/_middleware.js` afin de servir du HTML sémantique complet (titres, paragraphes, tableaux, FAQ et JSON-LD).
2. **Passer `FAQPage` et `WebSite` (`SearchAction`) en JSON-LD statique** — Injecter ces schémas directement dans le HTML servi aux crawlers plutôt qu'au `onMounted` client, et ajouter un balisage `AggregateRating` sur les avis vérifiés.
3. **Transformer `public/llms.txt` en source de vérité exhaustive (et ajouter `llms-full.txt`)** — Y intégrer les chiffres vérifiés (0 € de droit d'entrée, coût plateforme, 7 secteurs, couverture nationale, fonctionnement Off-Site sans exclusivité, lien vers le simulateur `/simulateur`, FAQ complète).
4. **Dé-fluffer `src/data/solutions.js` et `src/data/recruiterProgram.js`** — Remplacer les adjectifs génériques par des éléments factuels vérifiables (délais moyens de présentation de profils, volume d'offres ou de départements couverts, outils exacts fournis, étapes numérotées).
5. **Créer des tableaux comparatifs explicites** — Ajouter un tableau HTML comparant `Off-Site vs On-Site vs Intérim classique` côté entreprises, et `Manager Rézolibri vs Franchise Intérim vs Recruteur Freelance solo` côté recruteurs.
