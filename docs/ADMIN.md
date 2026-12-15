# Administration du contenu

## Aujourd'hui (Palier 1)

Le contenu est versionné dans le dépôt, sous forme de fichiers TypeScript typés :

| Fichier | Contenu |
|---|---|
| `src/content/vocab.ts` | vocabulaire (id stable `v.*`, français, traductions, image, niveau, tags) |
| `src/content/notes.ts` | notes de grammaire/usage (`g.*`), comparaisons avec la langue de l'apprenant |
| `src/content/lessons.ts` | leçons (`l.c1.NN`), exercices (`ex.lN.NN`), chapitres et quartiers de la carte |
| `src/content/scenes/*.ts` | scènes (graphe de nœuds) |
| `src/content/missions.ts` | missions réelles |

Flux de travail : modification → `npm run validate:content` (bloque les erreurs : références
inconnues, réponses manquantes, scène non complétable, montant impayable…) → revue de code → fusion.

**Règles** : ne jamais renommer un identifiant existant (il sert de clé à la progression des
utilisateurs) ; incrémenter `version` d'un élément modifié ; un chapitre reste `available: false`
tant que son contenu n'est pas complet et relu.

Vue de relecture dans l'app : **Profil › Contenus et traductions** (lecture seule, filtre par langue et statut).

## Rôles prévus (Palier 2, schéma `supabase/migrations/0001_init.sql`)

| Rôle | Droits |
|---|---|
| administrateur | tout, gestion des rôles |
| rédacteur (`editor`) | contenu pédagogique, triage des avis |
| traducteur (`translator`) | proposer / modifier des traductions (jamais « validée ») |
| relecteur (`reviewer`) | relire, passer une traduction en « validée » ou « à corriger » |

Chaque modification de traduction est historisée (table `translation_history`).
