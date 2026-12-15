# Parlivoa

> « Un mot aujourd’hui, un monde demain »

Application web progressive (PWA) **gratuite** pour apprendre le français, pensée pour les
locuteurs du **népalais** et du **tibétain**, d'abord sur **iPhone** (installable depuis Safari,
utilisable hors connexion). Sans compte, sans publicité, sans traqueur.

État : **Palier 1 (prototype) — parcours vertical fonctionnel.** Rien n'est déployé publiquement.

## Démarrage rapide

```bash
npm install
npm run dev          # http://localhost:5173
```

Aucune variable d'environnement n'est nécessaire. Voir [docs/INSTALL_LOCAL.md](docs/INSTALL_LOCAL.md),
[docs/IPHONE.md](docs/IPHONE.md) (tester sur un vrai iPhone) et [docs/DEPLOY.md](docs/DEPLOY.md).

## Ce qui fonctionne réellement (vérifié par les tests, voir docs/TEST_REPORT.md)

| Domaine | État |
|---|---|
| Identité : logo original (SVG + PNG, toutes variantes), icônes iPhone 180/192/512/1024, écrans de lancement | ✅ |
| Mascotte Momo (10 états animés, accessoires) et 9 personnages adultes réutilisables (SVG animés) | ✅ |
| Interface complète en français, népalais, tibétain (népalais/tibétain : traduction **automatique**, badge « AUTO ») | ✅ |
| Accueil sans compte : langue, objectifs, niveau, alphabet, temps, situations, variété de tibétain, parcours | ✅ |
| Test de positionnement facultatif (9 questions, recommandation prudente) | ✅ |
| Carte d'aventure : chapitre 1 complet (3 quartiers : gare, café, boulangerie) ; chapitres 2–5 visibles mais **verrouillés, « en préparation »** | ✅ |
| 5 leçons complètes (78 éléments de vocabulaire, 10 notes, 59 exercices, 9 formats) | ✅ |
| 4 scènes animées interactives : boulangerie (+ variante), café du parc (Karim), guichet de la gare (Inès) — machine à états, embranchements, réactions, paiement en pièces et billets, objets du décor touchables, résumé | ✅ |
| Correction locale (accents = faute mineure, fautes de frappe tolérées, homonymes refusés) | ✅ |
| Révisions espacées FSRS‑4.5, séance de révision générée, carnet des erreurs | ✅ |
| Prononciation : modèle normal/lent, enregistrement local, comparaison, auto‑évaluation (aucun score simulé) | ✅ |
| Compréhension orale, dictionnaire trilingue hors ligne (favoris, ajout aux révisions) | ✅ |
| XP, niveau d'explorateur, Éclats de voix (cosmétiques), trophées — séparés de la maîtrise réelle | ✅ |
| Tableau de bord : compétences (« Évaluation insuffisante » sous 8 réponses), estimation CECRL prudente, historique | ✅ |
| Missions réelles « Mes premières victoires » (auto‑évaluation, alternative virtuelle) | ✅ |
| Sauvegarde locale IndexedDB, export/import/fusion, effacement complet | ✅ |
| Hors connexion (service worker, précache 1,8 Mo), invite de mise à jour | ✅ |
| Formulaire d'avis (stocké localement, partage manuel), confidentialité, à propos/licences, vue de relecture des traductions | ✅ |

## Ce qui n'est PAS encore fait (honnêtement)

- **Aucune traduction n'est validée par un humain** (286 traductions de contenu + interface ne/bo = automatiques).
- **Aucun enregistrement audio humain** : voix = synthèse vocale de l'appareil (script d'enregistrement prêt : `docs/recording-script.csv`).
- **Momo Coach (IA)** : non activé ; l'écran le dit. Architecture décrite dans docs/COACH.md.
- **Synchronisation Supabase** : schéma prêt (`supabase/migrations/`), non branché dans l'app.
- Chapitres 2 à 5, autres scènes, fonctions sociales : non développés.
- **Pas testé sur un vrai iPhone ni dans WebKit/Safari** (seulement émulation iPhone dans Chromium).
- Le logo fourni en pièce jointe n'a pas été reçu : le logo actuel est une **création originale de remplacement**.
- Nom et logo : **aucune vérification juridique** (marque, domaine).

Liste détaillée et priorisée : [TASKS.md](TASKS.md).

## Documentation

- [CLAUDE.md](CLAUDE.md) — règles permanentes du projet
- [ARCHITECTURE.md](ARCHITECTURE.md) — choix techniques et justification
- [COSTS.md](COSTS.md) — estimation des coûts (10 à 10 000 utilisateurs)
- [TASKS.md](TASKS.md) — travail restant
- [LICENSES.md](LICENSES.md) — inventaire des licences
- [docs/](docs/) — installation, déploiement, iPhone, administration, traduction, audio, rapport de tests
