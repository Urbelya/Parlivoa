# Inventaire des licences

## Code du projet

Licence du code Parlivoa : **à décider par le propriétaire** (aucun fichier LICENSE n'a été ajouté
pour ne pas choisir à sa place ; une licence libre type MIT ou AGPL‑3.0 est suggérée).

## Ressources graphiques

| Ressource | Origine | Licence |
|---|---|---|
| Logo Parlivoa (toutes variantes), icônes, écrans de lancement | Création originale pour ce projet (src/art/logo, scripts/generate-icons.ts) | Propriété du projet |
| Mascotte Momo, personnages, décors, illustrations, carte | Création originale en SVG (src/art) | Propriété du projet |
| Icônes d'interface | Tracés SVG originaux (src/components/icons.tsx) | Propriété du projet |

Aucune image, icône ou illustration tierce n'est utilisée. Le logo « en pièce jointe » mentionné dans
le cahier des charges n'a pas été reçu ; il n'a donc pas été intégré.

## Polices (auto‑hébergées, aucune requête vers Google)

| Police | Paquet | Licence |
|---|---|---|
| Noto Sans | @fontsource/noto-sans | SIL Open Font License 1.1 |
| Noto Sans Devanagari | @fontsource/noto-sans-devanagari | SIL Open Font License 1.1 |
| Noto Serif Tibetan | @fontsource/noto-serif-tibetan | SIL Open Font License 1.1 |
| Baloo 2 | @fontsource/baloo-2 | SIL Open Font License 1.1 |

## Audio

- **Voix des personnages et des exercices** (`public/audio/`, 138 phrases + versions lentes) : voix de synthèse
  générées par le propriétaire sur **ElevenLabs** (elevenlabs.io), avec des voix de la bibliothèque ElevenLabs
  (Mélanie – Storyteller, Hugo – Deep French Storyteller, Mélodie, Paul K – Deep Engaging Storyteller).
  Utilisation soumise aux conditions d'ElevenLabs ; avec le plan gratuit : **attribution obligatoire**
  (créditée dans « À propos ») et **pas d'usage commercial** — à revoir si Parlivoa devenait payante.
  Ce ne sont pas des enregistrements humains. Découpage par phrase : scripts/generate-voices.ts (`--import`).
- Repli : synthèse vocale **du système de l'appareil** (non redistribuée) pour toute phrase sans fichier.
- Effets sonores : synthétisés à la volée (WebAudio, src/audio/sfx.ts).

## Algorithmes

- FSRS‑4.5 (Free Spaced Repetition Scheduler) : réimplémentation à partir de la formule publiée par
  le projet open‑spaced‑repetition (implémentations de référence sous licence MIT).

## Dépendances logicielles (exécution)

| Paquet | Licence |
|---|---|
| react, react-dom | MIT |
| i18next, react-i18next | MIT |
| idb | ISC |
| workbox (via vite-plugin-pwa) | MIT |

## Dépendances de développement (non distribuées)

vite, vite-plugin-pwa, @vitejs/plugin-react, tailwindcss, @tailwindcss/vite, typescript, vitest,
vite-node, jsdom, fake-indexeddb, @testing-library/*, @playwright/test (Apache‑2.0), opentype.js : MIT
sauf mention contraire. Vérifier avec `npx license-checker --summary` avant publication.
