# Audio

## Fonctionnement actuel

1. **Enregistrement humain** s'il existe dans `src/audio/manifest.ts` (clé = texte français exact).
2. Sinon **synthèse vocale de l'appareil** (voix françaises d'iOS) — gratuite, hors ligne, mais moins naturelle.

Aucun enregistrement humain n'est encore disponible : `npm run validate:content` génère
`docs/recording-script.csv` (63 phrases, avec le locuteur suggéré).

## Enregistrer les voix (bénévoles locuteurs natifs du français)

- Format : M4A/AAC ou MP3 mono 64–96 kbit/s, 44,1 kHz, ~0,3 s de silence avant/après, sans musique.
- Deux versions pour les phrases clés : normale et lente (`slow`).
- Nommage : `public/audio/<id>.m4a`, `public/audio/<id>.slow.m4a`.
- Déclarer dans le manifeste :
  ```ts
  'Bonjour': { file: 'audio/v.bonjour.m4a', slow: 'audio/v.bonjour.slow.m4a', speaker: 'camille' },
  ```
- Obtenir l'accord écrit des personnes enregistrées (cession des droits pour l'app gratuite) et les créditer.

Les fichiers `audio/` sont mis en cache à la première écoute (stratégie CacheFirst du service worker).

## Enregistrements des apprenants

Restent **en mémoire** sur l'appareil, ne sont jamais envoyés, et sont supprimés en quittant l'écran.
Aucune note de prononciation automatique n'est produite.
