# Guide de traduction et de validation

## Statuts

| Statut | Signification | Affichage dans l'app |
|---|---|---|
| `draft` | brouillon en cours | badge « AUTO » |
| `machine` | générée automatiquement, **non vérifiée** | badge « AUTO » (+ libellé accessible) |
| `review` | en cours de relecture | badge « AUTO » |
| `needs_fix` | signalée comme incorrecte | badge « AUTO » |
| `validated` | relue et approuvée par un·e locuteur·rice natif·ve | pas de badge |

Une traduction ne passe **jamais** en `validated` sans relecture humaine. Les helpers `m()` / `mf()`
de `src/content/helpers.ts` produisent toujours `machine`.

## État actuel

- Contenu : 143 traductions népalaises et 143 tibétaines, **toutes `machine`**.
- Interface (`src/i18n/locales/ne.ts`, `bo.ts`) : **automatique**, statut déclaré dans `UI_TRANSLATION_STATUS`.

## Procédure de relecture

1. Ouvrir Profil › Contenus et traductions, choisir la langue, filtrer « Générée automatiquement ».
2. Pour chaque élément : vérifier le sens, le registre (vouvoiement/politesse adaptés), la naturalité,
   l'orthographe, la translittération (le cas échéant).
3. Corriger dans le fichier de contenu et passer le statut à `validated` en remplaçant `m(…)` par un
   objet explicite, par exemple :
   ```ts
   tr: { ne: { text: 'नमस्ते', status: 'validated', translit: 'namaste' }, bo: { text: '…', status: 'machine' } }
   ```
4. Les comparaisons grammaticales (`contrast`) ne doivent être validées que si elles sont linguistiquement exactes.

## Tibétain

- Explications actuelles en **tibétain standard écrit**. La variété choisie par l'utilisateur
  (standard, Ü‑Tsang/Lhassa, Amdo, Kham) est enregistrée pour adapter ultérieurement les explications.
- Indiquer la variété dans `note` quand une formulation est propre à une variété.

## Signalement

Les utilisateurs peuvent signaler une traduction (Profil › Donner mon avis › Traduction incorrecte).
