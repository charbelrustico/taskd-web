# 2026-12-23 — Delegate wizard / Mes offres (web)

## Contexte
- Flux concerné: `/delegate/offer`, `/delegate/task?offerId=...`, `/my-offers`.

## Corrections

### 1) Pré-remplissage (offre/tâche)
- `src/app/(marketing)/delegate/task/page.tsx`
  - Charge l'offre + les tâches existantes quand `offerId` est fourni.
  - Préremplit le wizard depuis la dernière tâche (ou depuis le budget de l'offre en fallback).
  - Gère les deux noms de champs budget (`minBudget/maxBudget` et `budgetMin/budgetMax`).
  - Ne passe `taskId` que pour une tâche en brouillon (`draft`) afin d'éviter les doublons.
- `src/features/delegate/components/TaskWizard.tsx`
  - Accepte `initialDraft` et `taskId`.
  - Initialise le brouillon avec les données préremplies.
  - En mode brouillon, met à jour la tâche existante au lieu d'en créer une nouvelle.

### 2) Étape "Tests" (questions) bloquée
- Cause: payload quiz non conforme à l'API (`SaveQuizDto`).
- `src/features/delegate/actions.ts`, `src/features/delegate/api.ts`, `src/features/delegate/components/TaskWizard.tsx`
  - Envoi du quiz au format attendu: `title` + `questions[].statement` + `options[].title/isCorrect`.
- `src/features/delegate/schemas.ts`
  - Validation alignée backend: énoncé >= 10 caractères, 2–6 réponses, exactement 1 bonne réponse.
- `src/features/delegate/components/StepQuiz.tsx`
  - Sélection d'une seule bonne réponse (déselection automatique des autres).
  - Bouton d'ajout d'option désactivé au-delà de 6.

### 3) Édition d'offre
- `src/app/(marketing)/delegate/offer/page.tsx`, `src/features/delegate/components/OfferComposer.tsx`, `src/features/delegate/actions.ts`, `src/features/delegate/api.ts`
  - Support de `/delegate/offer?offerId=...` (pré-remplissage nom/budget + sauvegarde via PATCH).
- `src/app/(delegator)/my-offers/[offerId]/page.tsx`
  - Ajout du lien "Modifier l'offre".

### 4) Limite Server Actions (upload/fichiers)
- `next.config.ts`
  - Ajout de `experimental.serverActions.bodySizeLimit: "35mb"` (Next.js 15.5) pour éviter `Body exceeded 1 MB limit`.

### 5) Cartes "Mes offres" (données manquantes)
- `src/features/my-offers/api.ts`
  - Charge les tâches de chaque offre pour enrichir les cartes (compétences, deadline, nombre de tâches).
- `src/lib/api/mappers.ts`
  - Fallback du nombre de tâches sur `offer.taskCount` quand les tâches ne sont pas chargées.
- `src/features/my-offers/components/MyOfferCard.tsx`
  - Libellé ajusté ("Tâches :") pour refléter le nombre affiché.

## Vérification
- `cd taskd-web && npx tsc --noEmit` (OK).


### 6) Erreur « Task name already exists in this offer » à l'étape Tests
- Cause: le pré-remplissage recopiait le nom d'une tâche déjà publiée (non éditable), puis « Terminer » tentait de créer une nouvelle tâche avec ce même nom. L'API refusait avant la sauvegarde du quiz, et l'erreur s'affichait sur l'étape Tests.
- `src/app/(marketing)/delegate/task/page.tsx`
  - Pré-remplissage complet uniquement depuis une tâche en `draft` (édition) ; pour une offre avec tâches publiées, seul le budget de l'offre est prérempli (pas de collision de nom).
  - Transmission des noms des tâches existantes (hors brouillon en cours) au wizard.
- `src/features/delegate/components/TaskWizard.tsx`
  - Contrôle de doublon de nom dès l'étape « Tâches » et avant soumission.
  - Erreurs serveur affichées en haut du wizard (et non plus dans la zone des questions).

### 7) Pré-remplissage offre + progression du wizard
- `src/app/(marketing)/delegate/offer/page.tsx`
  - Mapping robuste des champs offre (`name/title`, `minBudget/budgetMin`, `maxBudget/budgetMax`) pour préremplir correctement la modification.
  - Message explicite si l'offre ne peut pas être chargée.
- `src/features/delegate/components/OfferComposer.tsx`
  - Autosauvegarde locale du brouillon d'offre + restauration au rechargement.
- `src/features/delegate/components/TaskWizard.tsx`
  - Indicateur de brouillon enregistré automatiquement / reprise de la dernière étape.
  - La dernière étape saisie est restaurée (localStorage) avec possibilité de revenir en arrière.
### 8) Workspace d'édition unifié (implémentation)
- **Routing/header**: déplacement des pages auth-only `delegate/offer` et `delegate/task` sous `src/app/(delegator)/...` (même URL) pour utiliser le header connecté (`AppHeader`). Les anciennes copies marketing (sauf landing `/delegate`) supprimées.
- **Nouvelle page**: `src/app/(delegator)/my-offers/[offerId]/edit/page.tsx` (workspace unique).
- **UI**: `src/features/delegate/components/OfferWorkspace.tsx` (+ CSS) pour éditer sur une page: infos offre, liste des tâches, détail tâche (nom/description/deadline/niveau/budget/compétences), pièces jointes (liste/ouvrir/supprimer/upload), quiz (édition + enregistrement).
- **API/actions**: ajout `listTaskFiles`, `deleteTaskFile`, `updateTask` + actions serveur `saveOfferSectionAction`, `saveTaskSectionAction`, `saveTaskQuizAction`, `deleteTaskFileAction`.
- **Navigation**: "Modifier l'offre" depuis le détail mène au workspace `/my-offers/[offerId]/edit`.
