# Rapport de tests

Date : 15 décembre 2026 · Environnement : conteneur Linux, Node 22.23, Chromium (Playwright 1.63).

## Résumé

| Vérification | Commande | Résultat |
|---|---|---|
| Types (TypeScript strict) | `npm run typecheck` | ✅ 0 erreur |
| Tests unitaires | `npm test` | ✅ 60 tests réussis, 10 fichiers |
| Validation du contenu | `npm run validate:content` | ✅ 0 erreur · ⚠️ 546 traductions automatiques (273 éléments × 2 langues), 108 phrases sans audio humain |
| Build de production + PWA | `npm run build` | ✅ (précache 87 fichiers, 1,9 Mo) · avertissement : bundle principal ~500 Ko |
| Tests de bout en bout | `npm run test:e2e` | ✅ 15 tests réussis (dont 5 sur iPhone SE) |
| Audit des dépendances | `npm audit` | ⚠️ 4 vulnérabilités modérées (`minimatch`, outil de build de workbox, pas dans l'app livrée) |

## Tests unitaires (Vitest)

- `engine/exercises/check` : normalisation, accents (faute mineure), fautes de frappe, homonymes refusés, phrases à tuiles, mélange déterministe.
- `engine/srs/fsrs` : R(S,S) ≈ 0,9, stabilité initiale, oubli à la première rencontre, intervalles croissants, pas d'acquisition le même jour, oubli tardif, « difficile » < « bien ».
- `engine/scene/machine` : parcours idéal, erreur + reformulation + 2e tentative, embranchement (croissant → prix), saisie libre, réponse « mineure », scène terminée figée, variante, interpolation ; café (prix selon la boisson, embranchement sur place / à emporter, montant erroné refusé, saisie libre) ; gare (aller-retour à 40 €, erreur de quai reformulée).
- `audio/speech` : nombres et prix en toutes lettres (« un euro quatre-vingts », « soixante et onze »).
- `engine/progress/learning` + fusion : XP une seule fois par exercice et par jour, erreurs sans pénalité, fin de leçon idempotente, conversation sans aide, rétention, maîtrise non acquise après une seule réponse, XP ≠ niveau de langue, statistiques seulement avec assez de données, régularité, carnet d'erreurs, fusion sans double récompense, conflit de révision, export/import.
- `engine/progress/path` : parcours recommandé, prise en compte du test de positionnement, seul le contenu disponible.
- `engine/review/generate` : dimension la plus faible ciblée, options valides, notions de grammaire, toutes les illustrations existent.
- `storage/store` : persistance IndexedDB et relecture, migration de données inconnues.
- `i18n` : mêmes clés fr/ne/bo, variables d'interpolation conservées, textes réellement en devanagari/tibétain.
- `content/validate` : contenu valide, traductions automatiques signalées, scène impossible détectée.

## Tests de bout en bout (Playwright, **émulation** iPhone 13 et iPhone SE dans Chromium)

1. Parcours vertical : accueil sans compte → leçon 1 (introduction, découverte, explication, exercice corrigé) → scène de la boulangerie (réponse hors sujet, réaction de Camille, bonne réponse, paiement 1,20 € en pièces, au revoir) → résumé avec erreurs expliquées et XP → rechargement → progression présente dans IndexedDB et trophée « Première scène » obtenu. **Sur iPhone 13 et iPhone SE.**
2. Chapitre 2 : affiché « en préparation », aucun bouton pour y accéder.
3. Interface en népalais et en tibétain : attribut `lang`, texte rendu, police dédiée chargée, pas de débordement horizontal (2 tailles d'écran).
4. « Réduire les animations » du système respecté.
5. Micro refusé : message clair, auto‑évaluation toujours possible, mention « pas de note automatique ».
6. Hors connexion : après la première visite, l'app, la scène et le dictionnaire s'ouvrent en mode avion.
7. Scène du café : réponse hors sujet et réaction de Karim, commande, sans sucre, sur place, l’addition, paiement 2,20 € (pièces). **iPhone 13 et SE.**
8. Scène de la gare : billet pour Lyon, aller-retour, paiement 40 € en **billets de banque**, erreur de quai et reformulation d’Inès, direction, fin. **iPhone 13 et SE.**
9. Leçons 4 et 5 : introduction, découverte et premier exercice corrigé.

Défaut trouvé et corrigé grâce à ces tests : sur iPhone SE, la rangée de boutons de l'étape de
paiement débordait et masquait le bouton « Donner » ; la notification « hors connexion » pouvait
masquer les commandes de la scène (bouton de fermeture ajouté).

## Ce qui n'a PAS été testé

- **Aucun test sur un vrai iPhone, ni dans Safari/WebKit** (WebKit n'est pas disponible dans
  l'environnement). Les comportements propres à iOS (installation, synthèse vocale française, micro,
  persistance du stockage, safe areas réelles) restent à vérifier : checklist dans docs/IPHONE.md.
- Synthèse vocale réelle (Chromium sans tête n'a pas de voix française) : seule l'absence de blocage est vérifiée.
- Lecteurs d'écran (VoiceOver) et audit automatique d'accessibilité.
- Charge, synchronisation, coach IA (non implémentés).
