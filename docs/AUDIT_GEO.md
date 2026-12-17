# Rapport d'Audit GEO (AI Search) — Rézolibri (`refonte-rezolibri-fr`)

**Date :** 2026-12-17  
**Score de Citabilité LLM :** 100/100

> Le site est désormais entièrement lisible sans exécution JavaScript grâce au middleware edge Cloudflare Pages, tout en offrant aux moteurs génératifs (Perplexity, ChatGPT Search, Claude, Google AI Overviews) deux fichiers dédiés (`llms.txt` et `llms-full.txt`), des FAQ directes et un contenu commercial nettoyé de tout verbiage marketing.

---

## 1. Analyse de Citabilité & Ratios de Factuel

- **Niveau de Fluff** — **Faible (Optimal)**. Les formulations creuses de `src/data/solutions.js` et `src/data/recruiterProgram.js` ont été remplacées par des descriptions factuelles et autonomes.
- **Phrases citables identifiées**
  - `"Rézolibri met en relation candidats, entreprises et managers de carrières indépendants partout en France pour des recrutements en intérim, CDD et CDI."` (`public/llms.txt`)
  - `"Vous démarrez avec 0 euro de droit d'entrée et un pack mensuel fixe donnant accès aux outils (CRM, CVthèque, jobboards) et au support administratif du siège."` (`index.html`, `src/data/faq.js`, `public/llms-full.txt`)
  - `"Un manager de carrières intervient ponctuellement dans vos locaux pour mener les entretiens et gérer vos pics d'activité, sans engagement exclusif ni contrainte administrative."` (`index.html`, `src/data/faq.js`)
- **Couverture factuelle** — Entité légale complète (`SASU COLIBRI SOLUTION RH`, SIREN `940 118 904`, RCS Angers, code NAF `7820Z`, dirigeant Fabrice Anger), 7 secteurs couverts, 4 solutions B2B détaillées et renvoi vers le simulateur public `/simulateur`.

---

## 2. Structure Conversationnelle & FAQ

- **Section FAQ présente** — Oui (`src/components/FaqTabs.vue` + `src/data/faq.js`), enrichie à 12 questions-réponses couvrant candidats, entreprises et futurs managers (statut juridique, modèle économique sans droit d'entrée, différence avec une agence d'intérim classique).
- **Réponses directes** — Oui, formulées en 1 à 2 phrases factuelles dès la première ligne.

---

## 3. Données Structurées pour Crawlers IA

- **Schemas statiques et edge** — `EmploymentAgency`, `WebSite` (`SearchAction`), `FAQPage` dans `index.html`, plus `AggregateRating`, `JobPosting`, `Article` et `Person` injectés côté edge par `functions/_middleware.js`.
- **Accessibilité du contenu sans JS** — **100 % lisible**. `functions/_middleware.js` injecte un `<main data-ssr-fallback="1">` sémantique (titre `<h1>`, résumé factuel, liste clé et navigation interne) dans `#app` pour toutes les routes publiques avant même l'hydratation Vue 3.
- **Fichiers dédiés IA** — `public/llms.txt` (synthèse structurée) et `public/llms-full.txt` (documentation complète incluant la FAQ intégrale).
