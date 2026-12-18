# Rapport d'Audit de Sécurité — REZOLIBRI (refonte-rezolibri-fr)

**Date :** 2026-12-18  
**Statut Global :** 🟠 Risques Élevés (0 secret exposé, 1 CVE SCA critique atténuée côté navigateur, 3 failles backend élevées)

---

## 1. Synthèse des Risques

| Niveau | Nombre | Description résumée |
| :--- | :--- | :--- |
| 🔴 **Critique** | 1 | `jspdf@^2.5.2` (CVE-2025-68428 / CVE-2025-29907 — LFI Node atténuée car exécution navigateur uniquement, mise à jour vers `>= 4.2.1` recommandée) |
| 🟠 **Élevé** | 3 | Absence d'anti-bruteforce sur `POST /api/admin/auth`, proxy R2 `media/[key].js` sans `nosniff` ni whitelist MIME/clé, abus mail-bombing + `pdfBase64` arbitraire sur `simulator/lead.js` et formulaires publics sans rate limiting |
| 🟡 **Modéré** | 7 | `vite@^5.4.11` (GHSA-vg6x-rcgg-rjx6 en dev), `.gitignore` incomplet (`*.pem`, `*.key`, credentials), HMAC non timing-safe et regex cookie non ancrée dans `auth.js`, upload sans magic bytes et CV sans filtre MIME, `:href` dynamiques non filtrés `https?://`, fuite `err.message` sur erreurs 500, CORS `localhost:5173` + bug `request` omis + XML non échappé dans `sitemap.xml.js` |
| 🟢 **Faible** | 5 | Sessions admin non révocables côté serveur, `limit`/`offset` `NaN` dans `admin/simulator/stats.js`, `//...` accepté dans `markdown.js`, CSP `'unsafe-inline'` et `frame-ancestors` absent dans `public/_headers` + absence de bornes de longueur sur formulaires, email pro recruteur exposé dans `jobs/[slug].js` |

---

## 2. Secrets & Clés Privées (Étape 1)

- **Scan automatisé (`scan.mjs`)** :
  - Fuites de clés / tokens dans le code : **0**
  - Fichiers sensibles locaux non ignorés : **0**
  - Dépôt sans protection `.env` dans `.gitignore` : **0**
- **Vérification `.gitignore`** :
  - `.env*`, `!.env.example`, `.dev.vars`, `node_modules`, `dist`, `.wrangler` sont bien présents.
  - **Point de conformité** : ajouter explicitement `*.pem`, `*.key`, `*service-account*.json` et `*credentials*.json` dans `.gitignore` pour verrouiller le standard de sécurité.

---

## 3. Dépendances & CVE

`node_modules` et `package-lock.json` étant absents en local (projet hébergé sur Google Drive), l'audit SCA porte sur les versions déclarées dans `package.json`.

| Paquet | Version déclarée | Sévérité | Détail CVE / Avis | Cible recommandée |
| :--- | :--- | :--- | :--- | :--- |
| `jspdf` | `^2.5.2` | 🔴 **Critique** | **CVE-2025-68428** (LFI / Path Traversal en env. Node.js, CVSS ~9.2), **CVE-2025-29907** (ReDoS sur `addImage`), vecteurs XSS branche 2.x. Risque atténué en prod car utilisé uniquement côté navigateur (`src/utils/simulatorPdf.js`). | `>= 4.2.1` |
| `vite` (dev) | `^5.4.11` | 🟡 **Modéré** | **GHSA-vg6x-rcgg-rjx6** (absence de validation `Origin`/`Host` sur serveur dev et WebSocket) et contournements `server.fs.deny` (CVE-2025-30208, CVE-2025-31486, CVE-2025-32395). Impact limité au serveur de dev local. | `>= 5.4.18` (ou `6.x` dernière patch) |

---

## 4. Vulnérabilités Code (SAST) & Headers HTTP

### Points positifs vérifiés
- **Contrôle d'accès admin (`functions/api/admin/*`)** : toutes les routes (`articles.js`, `recruiters.js`, `reviews.js`, `stats.js`, `taxonomies.js`, `team.js`, `upload.js`, `simulator/campaigns.js`, `simulator/config.js`, `simulator/leads.js`, `simulator/stats.js`) appellent `requireAdmin(context)` sur chaque méthode HTTP exportée.
- **Injections SQL (D1)** : aucune injection SQL détectée, toutes les requêtes passent par `.prepare(...).bind(...)`.
- **Sinks DOM dans `src/`** : aucun usage de `innerHTML`, `outerHTML`, `document.write`, `eval`, `new Function` ou `window.open`. Aucun token d'authentification dans `localStorage` ou `sessionStorage`. Les usages de `v-html` passent par `renderInlineMarkdown` (`src/utils/markdown.js`) qui échappe le HTML avant transformation.

### Failles détectées

#### 🟠 Sévérité Élevée

1. **Absence d'anti-bruteforce sur la connexion admin** — `functions/api/admin/auth.js` (L8-23, L17)
   - Aucun rate limiting, verrouillage temporaire, délai progressif ou Cloudflare Turnstile sur `POST /api/admin/auth` avec mot de passe unique (`ADMIN_PASSWORD`) et comparaison directe `password !== context.env.ADMIN_PASSWORD`.

2. **Proxy média R2 sans `nosniff`, sans whitelist MIME et sans restriction de clé** — `functions/api/media/[key].js` (L1-18)
   - `public/_headers` ne s'applique qu'aux fichiers statiques Pages, pas aux Pages Functions (`/api/*`).
   - L'endpoint copie les métadonnées R2 (`obj.writeHttpMetadata(headers)`) sans forcer `X-Content-Type-Options: nosniff` ni restreindre le `Content-Type` aux images sûres (`image/png`, `image/jpeg`, `image/webp`), et permet de lire n'importe quelle clé du bucket `ASSETS_BUCKET`. Un fichier SVG ou HTML présent dans R2 serait servi inline sur la même origine (risque Stored XSS).

3. **Abus d'envoi d'e-mails (mail-bombing / falsification) et absence de rate limiting** — `functions/api/simulator/lead.js` (L16-128, L98-118), `functions/api/contact.js` (L17-162), `functions/api/reviews.js` (L40-81), `functions/api/applications.js` (L15-95), `functions/api/track.js` (L38-73), `functions/api/simulator/track.js` (L5-27)
   - Aucun rate limiting (Cloudflare Rate Limiting / Turnstile) sur les endpoints publics, uniquement un honeypot `website` trivial à contourner par script.
   - `simulator/lead.js` accepte `caMensuel`, `revenuNet`, `etp` et `pdfBase64` fournis par le client sans recalcul serveur ni validation, puis envoie un e-mail officiel Rézolibri avec la pièce jointe vers n'importe quel `lead.email`.
   - `track.js`, `simulator/track.js` et `reviews.js` permettent l'insertion illimitée de lignes dans D1.

#### 🟡 Sévérité Modérée

4. **Parsing cookie non ancré et comparaison HMAC non timing-safe** — `functions/api/_lib/auth.js` (L56-66)
   - `cookieHeader.match(new RegExp(\`${COOKIE_NAME}=([^;]+)\`))` sans ancre `(?:^|;\s*)` peut matcher un cookie préfixé.
   - `sig === expected` n'utilise pas une comparaison en temps constant.

5. **Validation d'upload basée sur le MIME client ou absente sur les CV** — `functions/api/admin/upload.js` (L16-29), `functions/api/applications.js` (L57-62), `functions/api/cv-parse.js` (L14-24)
   - `admin/upload.js` vérifie uniquement `file.type` sans contrôler les magic bytes PNG/JPEG/WebP.
   - `applications.js` et `cv-parse.js` ne contrôlent que la taille (`8 Mo`) sans filtrer le MIME ou l'extension (`.pdf`, `.doc`, `.docx`) avant relais vers `offres.rezolibri.fr`.

6. **Liens `:href` dynamiques non filtrés sur le protocole (risque `javascript:` depuis D1)** — `src/views/RecruiterDetailView.vue` (L287), `src/views/AboutView.vue` (L267, L353), `src/components/HomeTeamSupport.vue` (L80), `src/components/admin/AdminTeamTab.vue` (L196), `src/components/simulator/SimulatorResultStep.vue` (L165), `functions/api/_lib/simulatorEmails.js` (L12, L39)
   - Les URLs `linkedin` (non validées `https?://` en base) et `calendlyUrl` sont injectées dans `href` sans filtrage de schéma.

7. **Fuite de `err.message` dans les réponses API 500** — `functions/api/jobs.js` (L87), `functions/api/jobs/[slug].js` (L89), `functions/api/simulator/lead.js` (L128), `functions/api/admin/team.js` (L27, L65, L102, L117), `functions/api/admin/simulator/leads.js` (L23), `functions/api/admin/simulator/stats.js` (L94), `functions/api/applications.js` (L80-85)
   - Exposition directe des messages d'erreurs D1 ou upstream vers le client.

8. **Configuration CORS boguée et `localhost:5173` autorisé en prod** — `functions/api/_lib/auth.js` (L26-42), `functions/api/contact.js` (L27, L39, L44, L48, L52, L160), `functions/api/applications.js` (L20, L24, L37, L40, L43, L59, L85, L93)
   - `http://localhost:5173` est autorisé en dur dans la liste blanche CORS.
   - `contact.js` et `applications.js` omettent de passer `request` à `jsonResponse` / `jsonResp` sur plusieurs retours, renvoyant `https://www.rezolibri.fr` même pour `https://rezolibri.fr` ou les previews `.pages.dev`.

9. **Absence d'échappement XML dans le sitemap dynamique** — `functions/sitemap.xml.js` (L69-75)
   - Les URLs issues de D1 ou de l'API offres (`loc`, `lastmod`) sont interpolées directement sans échapper `&`, `<`, `>`, `"` et `'`.

#### 🟢 Sévérité Faible

10. **Sessions admin non révocables côté serveur** — `functions/api/_lib/auth.js` (L44-54), `functions/api/admin/auth.js` (L25-27)
    - Un cookie volé reste valide 7 jours même après déconnexion (`DELETE /api/admin/auth` efface uniquement le cookie client).

11. **Paramètres `limit` et `offset` non protégés contre `NaN`** — `functions/api/admin/simulator/stats.js` (L13-14)
    - `Number('abc')` produit `NaN`, ce qui fait échouer `.bind()` sur D1 (500).

12. **URLs protocol-relative (`//...`) acceptées dans `sanitizeHref`** — `src/utils/markdown.js` (L14-18)
    - La regex `/^(https?:\/\/|\/|mailto:)/i` laisse passer `//exemple.com`.

13. **CSP permissive (`'unsafe-inline'`) et absence de bornes de longueur sur les formulaires** — `public/_headers` (L1-8), `functions/api/contact.js` (L30-36), `functions/api/reviews.js` (L48-52), `functions/api/simulator/lead.js` (L26-80, L98-100)
    - `script-src 'self' 'unsafe-inline'` affaiblit la CSP et `frame-ancestors 'none'` manque dans la directive CSP (même si `X-Frame-Options: DENY` est présent).
    - Absence de plafonds `.slice(...)` / taille max sur `message`, `comment`, `nom`, `pdfBase64`.

14. **Exposition de l'e-mail pro du recruteur sur l'endpoint public des offres** — `functions/api/jobs/[slug].js` (L65, L78)
    - `email: row.email` est retourné dans le JSON public de l'offre alors que `/api/recruiters` le masque.

---

## 5. Plan d'Action Recommandé

1. [ ] **P0 — Bloquer le bruteforce admin** : activer Cloudflare Turnstile ou un rate limiting strict sur `POST /api/admin/auth` et passer la comparaison de `ADMIN_PASSWORD` + signature HMAC en temps constant (`crypto.subtle.timingSafeEqual` ou double HMAC).
2. [ ] **P0 — Verrouiller `functions/api/media/[key].js`** : forcer `X-Content-Type-Options: nosniff`, n'autoriser que les clés image attendues et une whitelist stricte de `Content-Type` (`image/png`, `image/jpeg`, `image/webp`).
3. [ ] **P0 — Sécuriser `functions/api/simulator/lead.js` et formulaires publics** : recalculer les projections côté serveur (ou supprimer l'envoi libre de montants/PDF arbitraires), ajouter Turnstile/rate limiting Cloudflare et borner les champs texte + `pdfBase64`.
4. [ ] **P1 — Mettre à jour `jspdf` (`>= 4.2.1`) et `vite` (`>= 5.4.18`)** puis valider le build sur Cloudflare Pages.
5. [ ] **P1 — Corriger les points modérés** : ancrer la regex du cookie dans `auth.js`, vérifier les magic bytes dans `admin/upload.js` et les extensions/MIME CV dans `applications.js` / `cv-parse.js`, filtrer les `:href` (`https?://`) côté front et `simulatorEmails.js`, masquer `err.message` sur les 500, passer `request` partout dans `contact.js` / `applications.js`, échapper le XML dans `sitemap.xml.js`, compléter `.gitignore`.
6. [ ] **P2 — Durcissement** : retirer `email` de `jobs/[slug].js`, sécuriser `Number.isFinite` dans `admin/simulator/stats.js`, bloquer `//` dans `markdown.js`, ajouter `frame-ancestors 'none'` dans `public/_headers`.
