# DramIA — Roadmap pas à pas

Deux jours, deux applications dans un seul projet :

- **Jour 1 : le site public**, pour regarder les séries.
- **Jour 2 : le Studio**, le back-office éditorial pour gérer le catalogue et programmer l'accueil.

Chaque étape a un objectif, ce que tu dois faire, ce que tu apprends, le signe que c'est fini et le commit à faire.

**Règles du jeu**
- Une étape = au moins un commit. Pousse à la fin de chaque étape.
- Fonctionnel d'abord, joli ensuite.
- Bloqué plus de 30 minutes ? Simplifie, note-le dans « Limites et suite » du README et avance.
- Les maquettes validées servent de référence pour chaque écran : écrans 1 à 3 et 6 pour le site public, 7 à 9 pour le Studio.

---

## Jour 1 — Le socle et le site public

### Étape 1 · Créer le projet (45 min)
- [ ] Créer le projet avec Vite, template `react-ts`
- [ ] Installer `@reduxjs/toolkit`, `react-redux`, `react-router`, `msw`
- [ ] Installer pour le Studio : `@mui/material`, `@emotion/react`, `@emotion/styled`, `redux-saga`, `react-table@7`, `react-dnd`, `react-dnd-html5-backend`, `jodit-react`, `dompurify`
- [ ] Installer en dev : `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`, `redux-saga-test-plan`, `cypress`
- [ ] Activer `strict` dans `tsconfig`, vérifier qu'ESLint tourne
- [ ] Créer l'arborescence `src/app`, `src/services`, `src/features`, `src/mocks`, `src/components`
- [ ] Créer le dépôt GitHub public **et** un dépôt GitLab. Ajoute les deux comme adresses de push du même remote : un seul `git push` met alors les deux à jour, et la pipeline GitLab CI tourne

**Fini quand :** `npm run dev` affiche une page, et le dépôt est en ligne sur GitHub et GitLab.
**Commit :** `chore: initialiser le projet Vite React 19 TypeScript`

### Étape 2 · Les données (45 min)
- [ ] Écrire `src/mocks/data.ts` : une douzaine de séries et leurs épisodes. Pour chaque série : id, titre, ville, genre, synopsis en HTML, nombre d'épisodes, couleur d'affiche, statut (`draft`, `scheduled` ou `published`), date de mise à jour
- [ ] Définir les rangées de l'accueil : `{ id, title, seriesIds }`
- [ ] Reprendre les titres des maquettes : *Trahison à Dijon*, *La Belle-Mère*, *Marseille Confidentiel*…
- [ ] Définir les types dans `src/types.ts` : `Series`, `Episode`, `HomeRow`, `SeriesStatus`

**Tu apprends :** à modéliser les données avant d'écrire l'interface.
**Fini quand :** les types compilent et les données les respectent.
**Commit :** `feat(mocks): ajouter le catalogue de séries`

### Étape 3 · La fausse API avec MSW (1 h)
- [ ] Générer le service worker avec `npx msw init public/`
- [ ] Routes du site public : `GET /api/home`, `GET /api/series/:id`, `GET/POST/DELETE /api/watchlist`
- [ ] Routes du Studio :
  - `GET /api/admin/series?page=&size=&sort=&status=&q=`, qui filtre, trie et pagine côté « serveur » comme le ferait Elasticsearch ;
  - `PATCH /api/admin/series/:id` ;
  - `PUT /api/admin/home/:rowId`.
- [ ] Les données vivent en mémoire dans les handlers : un `PATCH` modifie bien ce que renverra le prochain `GET`
- [ ] Ajouter une latence (`delay()`) sur chaque réponse
- [ ] Faire échouer volontairement environ 1 ajout sur 5 à « Ma liste »
- [ ] Démarrer MSW dans `main.tsx` avant le rendu, en dev **et** en production

**Tu apprends :** à simuler un vrai backend, avec ses lenteurs, ses erreurs et ses paramètres de recherche.
**Fini quand :** `fetch('/api/admin/series?status=published')` dans la console renvoie seulement les séries publiées.
**Commit :** `feat(mocks): brancher la fausse API MSW`

### Étape 4 · Le store et l'API RTK Query (1 h)
- [ ] `src/services/api.ts` : un `createApi` avec `fetchBaseQuery({ baseUrl: '/api' })` et `tagTypes: ['Home', 'Series', 'Watchlist']`
- [ ] Premiers endpoints :
  - `getHome`, avec `providesTags: ['Home']` ;
  - `getSeries`, avec `providesTags` sur `{ type: 'Series', id }`.
- [ ] `src/app/store.ts` : `configureStore` avec le reducer et le middleware de l'API
- [ ] `src/app/hooks.ts` : `useAppDispatch` et `useAppSelector` typés
- [ ] Routes chargées avec `lazy` + `Suspense` :
  - site public : `/`, `/serie/:id`, `/regarder/:episodeId` ;
  - Studio : `/studio`, `/studio/series/:id`, `/studio/programmation`.

**Tu apprends :** `createApi`, les hooks générés, les tags, la place de RTK Query dans le store.
**Fini quand :** l'accueil affiche en texte brut les titres reçus de `getHome`, et Redux DevTools montre le cache.
**Commit :** `feat(api): créer le store et les premiers endpoints RTK Query`

### Étape 5 · L'accueil et la fiche série (2 h)
- [ ] Composants partagés : `Poster` (affiche 9:16) et `Row` (rangée horizontale)
- [ ] Accueil : bannière, rangées « Top 10 », « Par envie », « Nouveautés »
- [ ] États `isLoading` (squelettes) et `isError` (message + bouton « Réessayer » qui appelle `refetch`)
- [ ] Fiche `/serie/:id` : épisodes, mention « Créé avec l'IA », synopsis affiché **après nettoyage par DOMPurify**
- [ ] Précharger la fiche au survol d'une affiche avec `usePrefetch('getSeries')`
- [ ] `<title>` dans chaque page (React 19)

**Tu apprends :** `isLoading`, `isFetching`, `isError`, `refetch` ; le préchargement ; afficher du HTML sans faille XSS.
**Fini quand :** l'accueil et la fiche ressemblent aux maquettes, et la fiche s'ouvre sans écran de chargement après un survol.
**Commit :** `feat(catalog): afficher l'accueil et la fiche série`

### Étape 6 · Ma liste avec mise à jour optimiste (1 h 30)
- [ ] Endpoints :
  - `getWatchlist`, avec `providesTags: ['Watchlist']` ;
  - `addToWatchlist` et `removeFromWatchlist`.
- [ ] Dans `onQueryStarted` : modifier le cache tout de suite avec `updateQueryData`, puis `await queryFulfilled`, et `patch.undo()` si ça échoue
- [ ] Message pour les lecteurs d'écran (`role="status"`) : « Ajouté à ma liste » ou « Impossible d'ajouter, réessayez »
- [ ] Bouton « Ma liste » sur la bannière et la fiche, avec `aria-pressed`

**Tu apprends :** les mises à jour optimistes, la différence entre invalider un tag et modifier le cache directement.
**Fini quand :** le bouton réagit instantanément, et revient en arrière quand MSW renvoie l'erreur volontaire.
**Commit :** `feat(watchlist): ajouter Ma liste avec mise à jour optimiste`

### Étape 7 · Le lecteur et sa progression (1 h 30)
- [ ] `playerSlice` (`createSlice`) :
  - état : `progress: Record<episodeId, { seconds, duration, updatedAt }>` ;
  - action : `progressUpdated`.
- [ ] `Player.tsx` : `<video>` avec une vidéo libre de droits ; `ref` passé en simple prop (React 19) ; sur `timeupdate`, dispatcher `progressUpdated`
- [ ] Listener middleware : attendre quelques secondes (`cancelActiveListeners` + `delay`), puis écrire dans `localStorage` ; relire au démarrage
- [ ] Raccourcis `Espace`, `←`, `→`, actifs seulement quand le lecteur a le focus
- [ ] Sélecteur `selectContinueWatching` avec `createSelector`, et la rangée « Reprendre la lecture » sur l'accueil

**Tu apprends :** un slice, le listener middleware, les sélecteurs mémoïsés, et la différence entre état client (Redux) et données serveur (RTK Query).
**Fini quand :** tu regardes la moitié d'un épisode, tu recharges, et l'épisode apparaît dans « Reprendre la lecture ».
**Commit :** `feat(player): ajouter le lecteur et sauvegarder la progression`

### Étape 8 · Déploiement et pipeline GitLab (45 min)
- [ ] Déployer sur Vercel ou Netlify, avec une règle de réécriture pour que `/serie/...` et `/studio/...` ne donnent pas d'erreur 404
- [ ] Vérifier que MSW répond sur la version en ligne
- [ ] Écrire `.gitlab-ci.yml` :
  - image `node:22` ;
  - étapes `install` → `lint` + `typecheck` (en parallèle) → `test` → `build` ;
  - cache sur `package-lock.json`, `dist/` en artefact.
- [ ] Faire échouer volontairement un job (une erreur de lint), lire le log, corriger : tu auras ton histoire de diagnostic pour l'entretien

**Tu apprends :** déployer tôt ; écrire et dépanner une pipeline GitLab.
**Fini quand :** la démo en ligne fonctionne et la pipeline GitLab est verte.
**Commit :** `ci: ajouter la pipeline GitLab et le déploiement`

**Bilan du jour 1 :** le site public est en ligne, avec RTK Query, Redux Toolkit et une CI.

---

## Jour 2 — Le Studio (back-office éditorial)

### Étape 9 · La coquille du Studio (45 min)
- [ ] Thème Material UI clair aux couleurs DramIA : `createTheme` (palette, typographie Manrope et Unbounded), et `components.MuiButton.styleOverrides` pour les boutons
- [ ] `ThemeProvider` **seulement** autour des routes `/studio`. Le site public garde son CSS
- [ ] Mise en page : barre latérale (Catalogue, Programmation, Voir le site) et zone principale

**Tu apprends :** le theming MUI, et faire cohabiter deux solutions de style dans une même application.
**Fini quand :** `/studio` affiche la barre latérale comme sur la maquette 7, et le site public n'a pas changé.
**Commit :** `feat(studio): ajouter la mise en page et le thème Material UI`

### Étape 10 · Le catalogue en Redux-Saga, version « historique » (1 h 30)
- [ ] `catalogueSlice` (`createSlice`) :
  - état : `params` (page, tri, statut, recherche), `items`, `total`, `loading`, `error` ;
  - actions : `fetchRequested`, `fetchSucceeded`, `fetchFailed`.
- [ ] Saga `watchCatalogue` avec `takeLatest(fetchRequested)` : `call` de l'API, puis `put` du succès ou de l'échec
- [ ] Brancher `createSagaMiddleware` dans `configureStore` : `middleware: (gDM) => gDM().concat(api.middleware, sagaMiddleware)`
- [ ] Tableau avec `react-table` v7 : colonnes Affiche, Titre, Genre, Statut, Épisodes, Mise à jour ; tri sur Titre et Mise à jour ; filtres de statut ; pagination
- [ ] Tri annoncé avec `aria-sort`, filtres en `aria-pressed`
- [ ] Un test de la saga avec `redux-saga-test-plan` (`expectSaga` + `.provide()`)

**Tu apprends :** lire et écrire du Redux-Saga, comme le code existant de l'équipe France.tv ; `takeLatest` pour annuler la requête précédente.
**Fini quand :** le tableau trie, filtre et pagine, et le test de la saga passe.
**Commit :** `feat(studio): catalogue en Redux-Saga (version historique)`

### Étape 11 · Migrer le catalogue vers RTK Query (1 h)
- [ ] Endpoint `getAdminSeries(params)`, avec `providesTags` : une entrée par ligne `{ type: 'Series', id }`, plus `{ type: 'Series', id: 'LIST' }`
- [ ] Le composant utilise `useGetAdminSeriesQuery(params)`. Les paramètres vivent dans l'URL (`useSearchParams`) ou dans un état local
- [ ] Recherche avec `useTransition` : la saisie reste fluide, l'ancienne liste reste affichée pendant `isFetching`
- [ ] Supprimer la saga, le slice et leur test **dans le même commit**. Le reste de l'application ne doit pas bouger
- [ ] Écrire `docs/adr/001-migration-saga-rtk-query.md` : pourquoi migrer, comment ancien et nouveau code auraient cohabité sur une vraie base, comment tu as vérifié qu'il n'y a pas de régression

**Tu apprends :** ce que RTK Query remplace (chargement, erreur, cache, annulation), et comment raconter une migration.
**Fini quand :** le tableau fonctionne comme avant avec beaucoup moins de code, et le diff le montre clairement.
**Commit :** `refactor(studio): migrer le catalogue de Redux-Saga vers RTK Query`

### Étape 12 · L'édition d'une série (2 h)
- [ ] Page `/studio/series/:id`. Elle réutilise `getSeries(id)` : c'est le **même cache** que la fiche publique
- [ ] Mutation `updateSeries` (`PATCH`), avec `invalidatesTags` sur `{ type: 'Series', id }` et `{ type: 'Series', id: 'LIST' }`
- [ ] Formulaire en trois sections :
  - Informations : titre, ville, genre, classification ;
  - Synopsis : éditeur riche `jodit-react` ;
  - Publication : statut, date, mention « Créé avec l'IA ».
- [ ] Envoi avec `useActionState` : l'action lit le `FormData`, valide, appelle `updateSeries(...).unwrap()` et renvoie `{ status, errors }`
- [ ] Barre du bas : « Modifications non enregistrées », puis « Enregistré » (`role="status"`) ; bouton désactivé pendant `isPending`
- [ ] Erreurs sous les champs (`aria-invalid`, `aria-describedby`) ; faire refuser par MSW un titre vide

**Tu apprends :** `invalidatesTags` entre deux écrans, `useActionState` avec une mutation, un formulaire riche et sécurisé.
**Fini quand :** tu modifies le synopsis dans le Studio, tu cliques sur « Voir le site », et la fiche publique est déjà à jour.
**Commit :** `feat(studio): ajouter l'édition d'une série`

### Étape 13 · La programmation de l'accueil (1 h 30)
- [ ] Page `/studio/programmation` : liste des rangées (`getHome`), ordre des séries de la rangée choisie
- [ ] L'ordre en cours d'édition est un **brouillon local** (`useState`), pas encore envoyé
- [ ] Glisser-déposer avec `react-dnd`, et des boutons ↑ ↓ pour le clavier (avec `aria-label` « Monter *titre* »)
- [ ] Aperçu de la rangée en direct
- [ ] Bouton « Publier » : mutation `publishHomeRow` (`PUT`), avec `invalidatesTags: ['Home']`

**Tu apprends :** le glisser-déposer accessible ; quand garder un état local plutôt que Redux ; invalider un tag pour rafraîchir un autre écran.
**Fini quand :** tu remontes une série en tête du Top 10, tu publies, et l'accueil public suit.
**Commit :** `feat(studio): programmer l'ordre des rangées de l'accueil`

### Étape 14 · Tests (1 h 15)
- [ ] Configurer Vitest avec `jsdom` et MSW côté Node (`setupServer`)
- [ ] Test RTL de « Ma liste » : l'ajout s'affiche, puis s'annule quand l'API échoue
- [ ] Test RTL du formulaire du Studio : erreur sur titre vide, puis « Enregistré »
- [ ] Test du `playerSlice` et de `selectContinueWatching`
- [ ] **Un test Cypress** : éditer une série dans le Studio, puis la retrouver modifiée sur la fiche publique
- [ ] Ajouter les étapes `test` et `e2e` à la pipeline GitLab

**Tu apprends :** quoi tester avec RTL et quoi laisser à Cypress (le glisser-déposer et l'éditeur riche passent mal dans jsdom).
**Fini quand :** toute la pipeline GitLab est verte, tests Cypress compris.
**Commit :** `test: ajouter les tests RTL et Cypress`

### Étape 15 · Accessibilité et vitrine (1 h 15)
- [ ] Lien « Passer au contenu principal », focus visible partout, `alt` sur les affiches
- [ ] Passer axe DevTools sur chaque page (site public et Studio) et corriger les erreurs
- [ ] GIF du parcours : modifier une série dans le Studio → la voir sur le site → réordonner le Top 10. Le mettre dans `docs/apercu.gif`
- [ ] Compléter les `[À COMPLÉTER]` du README, **retirer ce que tu n'as pas fait**, ajouter les scores axe et Lighthouse
- [ ] Deuxième ADR : `docs/adr/002-optimiste-ou-invalidation.md`. Quand faire une mise à jour optimiste (Ma liste), et quand préférer invalider un tag (Studio)
- [ ] Remplir le champ « About » et les topics GitHub, épingler le dépôt, publier le post LinkedIn

**Fini quand :** quelqu'un qui ouvre le dépôt comprend les deux applications en 30 secondes et peut tester la démo en un clic.
**Commit :** `docs: finaliser le README et les notes de décision`

---

## Si tu prends du retard

Coupe dans cet ordre, sans culpabiliser, et note-le dans « Limites et suite » :

1. Le préchargement au survol (étape 5)
2. Les raccourcis clavier du lecteur (étape 7)
3. L'aperçu en direct de la programmation (étape 13)
4. `react-table` : un simple `<table>` MUI suffit (étape 10)
5. Le test Cypress, en gardant les tests RTL (étape 14)

Ne coupe jamais :
- **Ma liste avec l'optimiste** ;
- **la migration Saga → RTK Query** ;
- **l'édition qui met à jour le site public** ;
- **la pipeline GitLab** ;
- **le README**.

Ce sont eux qui répondent à ce que l'équipe du back-office France.tv cherche.
