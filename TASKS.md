# Travail restant (priorisé)

Légende : 🔴 bloquant pour une bêta publique · 🟠 important · 🟢 amélioration

## Avant toute bêta publique (Palier 2)

- 🔴 **Relecture humaine des traductions** népalaises et tibétaines (273 éléments de contenu × 2 langues + interface).
  Procédure : docs/TRANSLATION_GUIDE.md ; vue de relecture : Profil › Contenus et traductions.
- 🔴 **Test sur de vrais iPhone** (Safari, installation sur l'écran d'accueil, hors ligne, micro,
  synthèse vocale française, persistance après plusieurs jours). Checklist : docs/IPHONE.md.
- 🔴 **Logo** : la pièce jointe annoncée n'a pas été reçue. Remplacer le logo de substitution par le
  logo officiel (src/art/logo/mark.ts puis `npm run icons`) ou valider le logo actuel.
- 🔴 Vérification juridique du nom « Parlivoa » et du logo (marques, domaine) ; relecture de la page Confidentialité.
- 🟠 **Enregistrements audio humains** (108 éléments, script : docs/recording-script.csv ; procédure : docs/AUDIO.md).
- 🟠 Relecture pédagogique des 5 leçons et des 4 scènes du chapitre 1 par un·e enseignant·e de FLE.
- 🟠 Tests d'utilisabilité avec 5 à 10 personnes de chaque communauté (népalophones, tibétophones).
- 🟠 Choix d'hébergement et déploiement **avec accord du propriétaire** (docs/DEPLOY.md).

## Contenu

- ✅ Chapitre 1 complet : leçons 4 « café » et 5 « gare » + scènes avec Karim et Inès (décembre 2026).
- 🟢 Variantes des scènes du café et de la gare (autre jour, autres formulations), comme pour la boulangerie.
- 🟢 Prix des billets de train : prix d'exercice (20 € / 40 €), pas des tarifs réels — à garder ainsi ou à expliquer.
- 🟠 Exercices d'alphabet latin pour les personnes qui ne le lisent pas (`latinAlphabet: 'no'`).
- 🟢 Chapitres 2 à 5 (actuellement verrouillés et affichés « en préparation »).
- 🟢 Variétés du tibétain : adapter les explications selon `tibetanVariety` après relecture.
- 🟢 Plus d'exemples, synonymes et définitions dans le dictionnaire.

## Fonctionnalités

- 🟠 Synchronisation facultative (Supabase) : schéma prêt (`supabase/migrations/0001_init.sql`), à brancher
  avec `mergeData` ; élargir `connect-src` de la CSP au domaine Supabase.
- 🟠 Interface d'administration éditable (aujourd'hui : vue de relecture en lecture seule ; édition via fichiers + revue de code).
- 🟢 Momo Coach (IA facultative) : Worker avec plafond (docs/COACH.md) — ne pas activer sans accord budgétaire.
- 🟢 Notifications de rappel (Web Push sur iOS ≥ 16.4 pour les PWA installées) — facultatives et désactivées par défaut.
- 🟢 Fonctions sociales (amis, défis bienveillants) — avec `hideProgressFromFriends` activé par défaut.
- 🟢 Mode sombre.

## Technique

- 🟠 Tests e2e dans WebKit (non disponible dans l'environnement de développement actuel).
- 🟠 Réduire le bundle principal (~500 Ko, dont le contenu et les 3 langues) : charger les locales et le contenu à la demande.
- 🟢 `npm audit` : 4 vulnérabilités modérées dans `minimatch` (dépendance de build de workbox) —
  aucun impact à l'exécution ; surveiller la mise à jour de vite‑plugin‑pwa.
- 🟢 Tests d'accessibilité automatisés (axe‑core) et revue VoiceOver.
- 🟢 Tests de composants React (Testing Library est installé mais pas encore utilisé).
