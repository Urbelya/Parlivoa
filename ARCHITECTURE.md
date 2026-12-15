# Architecture

## Principe : local‑first, statique, sans serveur obligatoire

L'application est un site statique (HTML/JS/CSS/SVG) installable comme PWA. Toute la logique
(correction, répétition espacée, scènes, progression) s'exécute **dans le navigateur** ; les données
restent dans **IndexedDB** sur l'appareil. Conséquences :

- coût d'hébergement quasi nul (CDN statique gratuit), aucun serveur à maintenir ;
- fonctionnement hors connexion complet après la première visite ;
- confidentialité forte par défaut (rien ne quitte l'appareil) ;
- services en ligne **facultatifs** et ajoutables plus tard : synchronisation (Supabase), Momo Coach (Worker).

Écarté volontairement : Next.js/SSR (inutile pour une app hors ligne), microservices, bases
serveur obligatoires, application native (nécessiterait le programme Apple Developer payant).

## Pile technique

| Besoin | Choix | Raison |
|---|---|---|
| UI | React 19 + TypeScript strict | écosystème, typage du contenu pédagogique |
| Build | Vite 8 | rapide, statique, code‑splitting par écran |
| Styles | Tailwind CSS 4 (jetons `@theme`) | cohérence de la charte, pas de CSS mort |
| Animations | CSS + SVG (keyframes), `prefers-reduced-motion` + réglage | léger, aucun moteur JS ; la dépendance `motion` a été retirée car inutile |
| i18n | i18next + react‑i18next, fichiers TS typés | clés identiques vérifiées par test, `lang` HTML mis à jour |
| Stockage | IndexedDB via `idb` | robuste, asynchrone, quotas larges ; repli mémoire signalé à l'utilisateur |
| Hors ligne | vite‑plugin‑pwa (Workbox, mode `prompt`) | précache du shell, des polices utiles et des scènes ; mise à jour sans interrompre un exercice |
| Polices | @fontsource (auto‑hébergées, OFL) | pas d'appel à Google Fonts (vie privée, hors ligne) |
| Tests | Vitest + jsdom + fake‑indexeddb ; Playwright | logique pure testée unitairement ; parcours en e2e |

## Découpage

```
src/
  content/   contenu typé + validateur (références, accessibilité des scènes, montants payables…)
  engine/    logique pure, sans React : check, fsrs, scene/machine, progress, review, sync
  storage/   db.ts (IndexedDB, migrations) ; store.ts (état + écriture différée 250 ms + flush à la mise en arrière-plan)
  audio/     speech (synthèse appareil + manifeste d'enregistrements humains), sfx (WebAudio), recorder
  art/       Momo, Person (rig humain générique), décors (boulangerie 3 plans, carte), logo
  screens/   écrans (chargés à la demande)
  app/       coquille, routeur par hash (#/…), barre d'onglets, invite de mise à jour
```

Routeur par hash : fonctionne sur n'importe quel hébergement statique, sans réécriture serveur,
et le bouton retour d'iOS fonctionne nativement.

## Moteur de scènes (sans IA)

Une scène est un graphe de nœuds déclaratifs (`line`, `choice`, `pay`, `end`) avec variables,
effets (`set`/`add`) et transitions conditionnelles. `sceneReducer` est une fonction pure :
`ADVANCE`, `CHOOSE`, `INPUT` (saisie libre corrigée localement), `PAY`, `HINT`, `REPEAT`, `DISMISS`.
- Mauvaise réponse → réaction contextualisée du personnage, la conversation continue.
- Indice automatique après 2 essais ; `hintsUsed` compte pour « conversation sans aide ».
- Chaque réponse est journalisée → tentatives FSRS + carnet d'erreurs.
- `summarize()` produit le résumé (expressions, réussites, erreurs, à réviser).
Le validateur vérifie que chaque scène est complétable, que chaque nœud est atteignable et que les
montants sont payables avec les pièces proposées. Ajouter une scène = ajouter des données (+ un décor SVG).

## Répétition espacée : FSRS‑4.5, adaptations

- Poids par défaut publiés de FSRS‑4.5, rétention visée 0,9, intervalle max 365 jours.
- Note dérivée du résultat : faux → 1 (Again) ; mineur ou avec indice → 2 (Hard) ; juste → 3 (Good).
  Pas de note « Easy » automatique (on ne peut pas mesurer l'aisance).
- Révisions de court terme (< 12 h) : ne modifient ni la stabilité ni la difficulté (évite de gonfler
  artificiellement la mémoire pendant une même leçon). Réapprentissage : nouvelle présentation 10 min plus tard.
- Maîtrise ≠ « vu » : stabilité ≥ 7 jours **et** réussite dans ≥ 2 dimensions dont une productive
  (rappel, écriture, oral, contexte).
- Séance de révision : format choisi selon la dimension la plus faible de chaque élément.

## Progression : deux systèmes indépendants

1. **Ludique** : registre idempotent (`ledger`) d'XP et d'Éclats de voix ; chaque récompense a une
   clé unique (`lesson:{id}:first`, `ex:{id}:{jour}`…) → impossible de la compter deux fois,
   même après fusion/synchronisation. Niveau d'explorateur = 1 + ⌊√(XP/40)⌋. Les Éclats ne servent qu'à décorer Momo.
2. **Réel** : enregistrements FSRS par connaissance, taux de réussite par compétence sur les premières
   tentatives récentes (≥ 8 réponses, sinon « Évaluation insuffisante »), estimation CECRL seulement
   à partir de 30 réponses et toujours libellée « estimation ».

## Synchronisation (prévue)

Format d'export `parlivoa-export` v1 ; `mergeData` : union par identifiant (tentatives, registre,
missions, avis), révision la plus récente pour chaque connaissance, `updatedAt` le plus récent pour profil/paramètres.
Le même algorithme servira à la synchronisation Supabase (un document par appareil, RLS).

## Sécurité

- CSP stricte en `<meta>` (pas de script tiers, pas de `eval`), aucun appel réseau sortant par défaut.
- React échappe tout le contenu ; aucune utilisation de `dangerouslySetInnerHTML`.
- Clés IA uniquement côté Worker (secret), plafond budgétaire côté serveur.
