# DramIA

**Des séries courtes créées avec l'IA, et le back-office pour les programmer.**

DramIA est une plateforme de streaming de démonstration, consacrée aux dramas courts générés par l'IA et pensée pour le public français. C'est un projet d'apprentissage en deux applications, conçu et codé en deux jours pour maîtriser **React 19**, **Redux Toolkit**, **RTK Query** et **Redux-Saga** :

- **le site public**, où l'on regarde les séries ;
- **le Studio**, le back-office éditorial où l'on gère le catalogue et programme la page d'accueil.

> **Démo en ligne :** [À COMPLÉTER : lien Vercel ou Netlify] · site public sur `/`, Studio sur `/studio`
> **Maquettes :** [À COMPLÉTER : lien public vers les maquettes]

<!-- À COMPLÉTER : remplacer par un GIF de démo (Studio → modifier une série → la voir sur le site → réordonner le Top 10) -->
![Aperçu de DramIA](docs/apercu.gif)

---

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Stack technique](#stack-technique)
- [Démarrer le projet](#démarrer-le-projet)
- [Architecture](#architecture)
- [Gestion des données avec RTK Query](#gestion-des-données-avec-rtk-query)
- [État global avec Redux Toolkit](#état-global-avec-redux-toolkit)
- [De Redux-Saga à RTK Query](#de-redux-saga-à-rtk-query)
- [Ce que j'utilise de React 19](#ce-que-jutilise-de-react-19)
- [Accessibilité](#accessibilité)
- [Tests et qualité](#tests-et-qualité)
- [Choix techniques](#choix-techniques)
- [Rôle de l'IA dans ce projet](#rôle-de-lia-dans-ce-projet)
- [Contenus et transparence](#contenus-et-transparence)
- [Limites et suite](#limites-et-suite)

---

## Fonctionnalités

### Site public

- **Accueil** : grande bannière, rangées « Reprendre la lecture », « Top 10 », « Par envie » et « Nouveautés »
- **Fiche série** : résumé, épisodes avec leur état (vu, en cours), préchargée au survol d'une affiche
- **Ma liste** : ajout et retrait instantanés, annulés si le serveur échoue
- **Lecteur vidéo** : format vertical, raccourcis clavier, progression sauvegardée et retrouvée au rechargement

### Studio (back-office éditorial)

- **Catalogue** : tableau des séries avec recherche, filtres par statut, tri et pagination côté serveur
- **Édition d'une série** : formulaire en sections, synopsis en texte riche, statut et date de mise en ligne. À l'enregistrement, la fiche publique se met à jour toute seule
- **Programmation de l'accueil** : réordonner les séries d'une rangée par glisser-déposer (ou au clavier), aperçu en direct, puis publication

Les deux applications partagent le même store et la même API : ce que l'on fait dans le Studio se voit immédiatement sur le site public.

## Stack technique

| Domaine | Outil |
|---|---|
| Interface | React 19, TypeScript (strict), React Router |
| Build | Vite |
| Données serveur | RTK Query |
| État global | Redux Toolkit (slices, listener middleware, `createSelector`) |
| Effets historiques | Redux-Saga (catalogue du Studio, avant migration) |
| Studio | Material UI v5 (thème sur mesure), react-table v7, react-dnd, jodit-react, DOMPurify |
| Fausse API | MSW (Mock Service Worker) |
| Tests | Vitest, React Testing Library, redux-saga-test-plan, Cypress |
| Qualité | ESLint, GitLab CI (lint, types, tests, build, e2e) |
| Hébergement | [À COMPLÉTER : Vercel ou Netlify] |

## Démarrer le projet

Prérequis : Node.js 22 ou plus récent.

```bash
git clone [À COMPLÉTER : URL du dépôt]
cd aidramatv
npm install
npm run dev
```

L'application s'ouvre sur `http://localhost:5173` (site public) et `http://localhost:5173/studio` (Studio). Il n'y a pas de backend à lancer : MSW intercepte les appels réseau et répond avec les données de `src/mocks/`.

| Script | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run preview` | Prévisualiser le build |
| `npm test` | Tests unitaires et de composants |
| `npm run e2e` | Tests de bout en bout Cypress |
| `npm run lint` | Vérifier le code |

## Architecture

![Schéma d'architecture de DramIA : le Studio et le site public passent par les hooks RTK Query, qui appellent la fausse API MSW ; une mutation du Studio invalide un tag et le site public se met à jour ; le lecteur envoie sa progression au playerSlice, sauvegardée dans localStorage par un listener middleware.](docs/architecture.svg)

```
src/
  app/          store.ts, hooks.ts (hooks typés), router.tsx
  services/     api.ts : un seul createApi pour les deux applications
  features/
    catalog/    accueil, rangées, fiche série
    watchlist/  Ma liste
    player/     playerSlice.ts, listeners.ts, Player.tsx
    studio/
      theme.ts        thème Material UI
      catalogue/      tableau des séries
      edition/        formulaire d'édition
      programmation/  ordre des rangées de l'accueil
  mocks/        handlers MSW et données (séries, épisodes, rangées)
  components/   composants partagés du site public (affiche, rangée, bouton)
```

Chaque fonctionnalité regroupe ses composants, sa logique et ses tests.

## Gestion des données avec RTK Query

Toutes les données serveur passent par un seul `createApi` (`src/services/api.ts`), avec trois types de tags : `Home`, `Series` et `Watchlist`.

| Endpoint | Type | Utilisé par | Points notables |
|---|---|---|---|
| `getHome` | query | Accueil, Programmation | fournit `Home` |
| `getSeries(id)` | query | Fiche série, Édition | fournit `Series:id` ; préchargé au survol avec `usePrefetch` |
| `getWatchlist` | query | Ma liste, boutons | fournit `Watchlist` |
| `addToWatchlist` / `removeFromWatchlist` | mutation | Boutons « Ma liste » | mise à jour optimiste (`onQueryStarted` + `updateQueryData`), annulée en cas d'erreur |
| `getAdminSeries({ page, sort, status, q })` | query | Studio · Catalogue | pagination et tri côté serveur ; fournit `Series:id` et `Series:LIST` |
| `updateSeries` | mutation | Studio · Édition | invalide `Series:id` et `Series:LIST`, donc la fiche publique se recharge |
| `publishHomeRow` | mutation | Studio · Programmation | invalide `Home`, donc l'accueil public se recharge |

Deux façons de garder l'écran à jour, choisies selon le cas :

- **Mise à jour optimiste** pour « Ma liste » : un geste rapide et fréquent, qui doit répondre tout de suite.
- **Invalidation de tags** pour le Studio : l'éditrice attend la confirmation du serveur avant de considérer une modification comme publiée.

Pour tester l'annulation : la fausse API renvoie volontairement une erreur sur certains ajouts à « Ma liste ».

## État global avec Redux Toolkit

Redux ne garde que l'état propre au client, jamais une copie des données serveur.

- **`playerSlice`** : progression de chaque épisode
- **Listener middleware** : sauvegarde la progression dans `localStorage`, au plus une fois toutes les quelques secondes, puis la recharge au démarrage
- **Sélecteurs mémoïsés** (`createSelector`) : `selectContinueWatching` pour la rangée « Reprendre la lecture »

L'ordre des séries en cours d'édition dans la Programmation reste un état local du composant : il ne concerne que cet écran, jusqu'à la publication.

## De Redux-Saga à RTK Query

Le catalogue du Studio a d'abord été écrit comme on le trouve dans beaucoup de bases existantes : un slice (`loading`, `error`, `items`), une saga `takeLatest` qui appelle l'API, et un test avec `redux-saga-test-plan`.

Il a ensuite été migré vers RTK Query **dans un commit séparé**, pour que le diff montre ce que l'on gagne : le chargement, l'erreur, le cache et l'annulation sont gérés par l'endpoint, et la saga, le slice et leur test disparaissent.

La démarche (découpage, cohabitation, non-régression) est décrite dans [`docs/adr/001-migration-saga-rtk-query.md`](docs/adr/001-migration-saga-rtk-query.md).

## Ce que j'utilise de React 19

| Fonctionnalité | Où |
|---|---|
| `useActionState` + action de formulaire | Studio · Édition : états d'envoi, d'erreur et de succès sans `useState` manuel |
| `useTransition` | Studio · Catalogue : la recherche reste fluide pendant le chargement |
| `<title>` dans les composants | Chaque page déclare son titre, sans bibliothèque |
| `ref` passé comme une prop | Lecteur vidéo, sans `forwardRef` |
| `lazy` + `Suspense` | Chargement des pages à la demande ; le Studio et Material UI ne sont pas téléchargés par les visiteurs du site |

## Accessibilité

Une plateforme de service public doit être utilisable par tout le monde, y compris ses outils internes. Ce qui est en place :

- Lien « Passer au contenu principal » en haut de chaque page
- Navigation complète au clavier, focus toujours visible
- Vrais éléments `button`, `a`, `label`, `fieldset` (pas de `div` cliquable)
- Texte alternatif sur chaque affiche, `aria-label` sur les boutons à icône
- Lecteur : `Espace` lecture / pause, `←` `→` 10 secondes
- Tableau du Studio : tri annoncé avec `aria-sort`, filtres en `aria-pressed`
- Glisser-déposer doublé de boutons « Monter » et « Descendre » utilisables au clavier
- Changements d'état annoncés aux lecteurs d'écran (« Ajouté à ma liste », « Enregistré »)
- Contrastes de texte d'au moins 4,5:1

[À COMPLÉTER : résultats de l'audit axe et du score Lighthouse]

## Tests et qualité

- **Unitaires** : `playerSlice`, `selectContinueWatching`, la saga du catalogue (avant migration)
- **Composants** avec React Testing Library, branchés sur MSW (mêmes données qu'en développement) :
  - la mise à jour optimiste de « Ma liste », y compris l'annulation ;
  - le formulaire d'édition du Studio : erreurs, puis succès.
- **Bout en bout** avec Cypress : modifier une série dans le Studio, puis la retrouver sur la fiche publique. Le glisser-déposer et l'éditeur riche se testent mieux dans un vrai navigateur que dans jsdom.
- **Intégration continue GitLab CI** : install → lint et types en parallèle → tests → build → e2e

## Choix techniques

Les décisions importantes sont expliquées dans [`docs/adr/`](docs/adr/) :

- **Pourquoi écrire une saga pour la remplacer ensuite ?** Pour reproduire une situation réelle, celle d'une base Redux-Saga que l'on modernise par étapes sans tout réécrire.
- **Mise à jour optimiste ou invalidation de tags ?** L'optimiste pour les gestes rapides du public. L'invalidation pour les modifications éditoriales, qui doivent être confirmées par le serveur.
- **Pourquoi Material UI pour le Studio et du CSS pour le site ?** Un back-office gagne à s'appuyer sur des composants éprouvés (tableaux, formulaires) ; le site public a une identité visuelle propre. Les deux partagent les mêmes couleurs et polices.
- **Pourquoi RTK Query plutôt que TanStack Query ?** Il partage le store Redux, les DevTools et le middleware du reste de l'application, et cohabite avec Redux-Saga.
- **Pourquoi MSW ?** Une API réaliste (latence, erreurs, filtres et pagination côté serveur) sans backend, identique dans les tests et sur la démo en ligne.

## Rôle de l'IA dans ce projet

J'ai utilisé l'IA (Claude) comme **mentor**, pas comme développeur. **Tout le code de l'application est écrit par moi.**

Ce que l'IA a fait :

- **Concevoir les maquettes** des écrans du site public et du Studio, que j'ai commentées puis validées
- **Aider à rédiger la documentation** : ce README, la roadmap, le schéma d'architecture
- **Me guider pas à pas** : découper le projet en étapes, m'expliquer les notions (RTK Query, Redux-Saga, listener middleware, `useActionState`…), répondre à mes questions de conception
- **Relire mon code** après chaque étape et me signaler ce qui pouvait être amélioré, sans corriger à ma place

Ce que l'IA n'a pas fait :

- Écrire le code de l'application ou de ses tests
- Faire les commits : chacun correspond à une étape que j'ai codée moi-même, l'historique git en témoigne

Le but du projet était d'apprendre ; déléguer le code l'aurait vidé de son sens.

## Contenus et transparence

Toutes les séries sont fictives. Les affiches, voix et musiques sont générées par l'IA, et chaque série porte la mention **« Créé avec l'IA »**. Aucun visage ni voix de personne réelle n'est utilisé.

## Limites et suite

Fait en deux jours, le projet assume ses limites. Avec plus de temps :

- Recherche publique et formulaire « Proposer un drama »
- Branchement sur une vraie recherche Elasticsearch (facettes, suggestions)
- Gestion des épisodes et de la taxonomie dans le Studio
- Rôles et droits dans le Studio (éditeur, relecteur, administrateur)
- Sauvegarde automatique des brouillons et gestion des modifications concurrentes
- Audit RGAA complet
- Sous-titres et streaming adaptatif (HLS) dans le lecteur

Le plan de construction étape par étape est dans [`docs/ROADMAP.md`](docs/ROADMAP.md).

## Auteur

Serge MELESS -  [\[À COMPLÉTER : lien LinkedIn\]](https://www.linkedin.com/in/aurellemeless/)

## Licence

MIT
