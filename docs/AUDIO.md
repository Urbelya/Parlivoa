# Audio

## Fonctionnement actuel

1. **Fichier audio** s'il existe dans `src/audio/manifest.ts` (clé = texte français exact).
2. Sinon **synthèse vocale de l'appareil** (voix françaises d'iOS) — gratuite, hors ligne, mais moins naturelle.

Depuis décembre 2026, les 138 phrases du chapitre 1 ont un fichier : **voix de synthèse ElevenLabs**
(pas des enregistrements humains), une voix par personnage — Camille : Mélanie ; Karim : Hugo ;
Inès : Mélodie ; mots, exemples et exercices : Paul K. Voir LICENSES.md (attribution, usage non commercial).

## Ajouter ou refaire des voix (chapitres suivants)

1. `npx vite-node scripts/generate-voices.ts -- --export` : un texte par voix dans `docs/voices/`.
2. Sur elevenlabs.io › Text to Speech : coller chaque texte **sans le modifier**, voix correspondante, télécharger le MP3.
3. Aligner le MP3 sur le texte (transcription horodatée, par ex. Vosk hors ligne) → `<voix>.segments.json`
   (`[{ text, start, end }]`, même ordre), puis `npx vite-node scripts/generate-voices.ts -- --import <dossier>`.
4. Vérifier en retranscrivant chaque fichier découpé, puis écouter quelques phrases.
Avec un plan ElevenLabs payant, le script peut tout générer directement par l'API (clé jamais dans le dépôt).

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
