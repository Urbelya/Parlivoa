# CLAUDE.md — règles permanentes du projet Parlivoa

Parlivoa : application web progressive (PWA) gratuite d'apprentissage du français pour les
locuteurs du népalais (`ne`) et du tibétain (`bo`), conçue d'abord pour l'iPhone.
Slogan : « Un mot aujourd’hui, un monde demain ».

## Commandes

```bash
npm install
npm run dev            # serveur de développement (http://localhost:5173)
npm run typecheck      # TypeScript strict
npm test               # tests unitaires (Vitest)
npm run validate:content   # validation du contenu pédagogique + docs/recording-script.csv
npm run build          # validate:content + tsc + build de production (dist/)
npm run test:e2e       # Playwright (build + preview, émulation iPhone dans Chromium)
NODE_PATH=$(npm root -g) npm run icons   # régénère logos, icônes et écrans de lancement (nécessite playwright)
```

Avant de déclarer une tâche terminée : `npm run typecheck && npm test && npm run build`, et
`npm run test:e2e` si l'interface a changé. Ne jamais annoncer un test comme réussi sans l'avoir exécuté.

## Règles non négociables

1. **Aucune fonctionnalité fictive présentée comme terminée.** Ce qui n'existe pas est marqué
   « En préparation » / « pas encore activé ». Les chapitres non développés ont `available: false`.
2. **Aucune statistique artificielle.** Tous les chiffres affichés viennent des réponses réelles
   enregistrées sur l'appareil. Sous le seuil de données : « Évaluation insuffisante ».
3. **Traductions** : toute traduction générée automatiquement a le statut `machine` et affiche le
   badge « AUTO ». Seul un relecteur humain peut poser `validated` (voir docs/TRANSLATION_GUIDE.md).
   Les helpers `m()` / `mf()` produisent toujours `machine`.
4. **Prononciation** : aucun score de prononciation simulé. Comparaison écoute/enregistrement +
   auto‑évaluation, explicitement marquée comme telle. Micro toujours facultatif.
5. **Deux systèmes de progression séparés** : XP / niveau d'explorateur / Éclats de voix (ludique,
   cosmétique) ≠ maîtrise réelle (FSRS + dimensions) et estimation CECRL prudente.
6. **Jamais de vies, de punition, de blocage** après une erreur. Pas de pression temporelle.
   Une erreur = explication + révision programmée.
7. **Confidentialité** : pas de compte obligatoire, pas de publicité ni de traqueur. Ne jamais
   collecter l'origine, la religion, le statut administratif, la localisation, les contacts, les photos.
   Les enregistrements vocaux restent en mémoire sur l'appareil et sont supprimés en quittant l'écran.
8. **Secrets** : aucune clé API dans le client ni dans le dépôt. `.env.example` sans valeur secrète.
   Les clés IA restent côté serveur (Worker). Plafond IA : 10 €/mois, coupure automatique.
9. **Budget** : 10–30 €/mois maximum. Ne souscrire à aucun service payant (ni au programme
   Apple Developer) sans l'accord explicite du propriétaire.
10. **Déploiement** : ne jamais déployer publiquement sans l'accord du propriétaire.
11. **Propriété intellectuelle** : ne copier aucune autre application. Ressources uniquement sous
    licence compatible, inventoriées dans LICENSES.md. Le nom et le logo n'ont pas été vérifiés juridiquement.
12. **Ton adulte et respectueux** : pas d'infantilisation, pas de stéréotypes culturels.
13. Ne pas remplacer une fonctionnalité complexe par une simulation visuelle sans le signaler.
14. Ne supprimer aucune donnée utilisateur sans action explicite de sa part.

## Organisation du code

- `src/content/` — contenu pédagogique typé (vocabulaire, notes, leçons, scènes, missions) + validateur.
- `src/engine/` — logique pure et testée : correction (`exercises/check`), FSRS (`srs/fsrs`),
  machine à états des scènes (`scene/machine`), progression (`progress/*`), révisions (`review`), fusion (`sync`).
- `src/storage/` — IndexedDB (`idb`) + store React (`useSyncExternalStore`).
- `src/art/` — illustrations SVG originales (Momo, personnages, décors, logo).
- `src/audio/` — synthèse vocale de l'appareil, effets sonores WebAudio, enregistrement local.
- `src/screens/` — écrans ; `src/app/` — coquille, routeur par hash, barre d'onglets.
- `src/i18n/locales/{fr,ne,bo}.ts` — interface ; mêmes clés vérifiées par test.

## Conventions

- TypeScript strict (`noUncheckedIndexedAccess`). Pas de `any`.
- Tout texte d'interface passe par i18next ; tout contenu porte `fr` + `tr: {ne, bo}` avec statut.
- Identifiants de contenu stables (`v.*`, `g.*`, `l.c1.NN`, `ex.lN.NN`, `sc.*`) : ne jamais les renommer
  (ils servent de clés à la progression enregistrée).
- Ajouter un test pour chaque logique pure. Ajouter un e2e pour chaque parcours utilisateur clé.
- Accessibilité : cibles ≥ 44 px, `lang` sur les textes français/népalais/tibétains, contrastes
  vérifiés (src/design/tokens.ts), respect de « réduire les animations ».
- Pas d'identifiant de modèle d'IA dans les commits ni dans les fichiers du dépôt.

## Identité professionnelle

- Adresse e-mail professionnelle du projet : `UerbelyaAgence@gmail.com`. C'est la **seule** adresse
  à utiliser pour le travail sur Parlivoa (auteur des commits Git, contacts dans la documentation,
  LICENSES.md, mentions légales, comptes de services, brouillons d'e-mails).
- Ne jamais utiliser ni écrire l'adresse personnelle du propriétaire dans le dépôt ou pour le projet.
- En début de session : `git config user.email "UerbelyaAgence@gmail.com"`.
