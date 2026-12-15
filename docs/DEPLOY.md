# Déploiement

> ⚠️ **Ne pas déployer publiquement sans l'accord du propriétaire du projet.**
>
> **État actuel (décembre 2026)** : publiée sur GitHub Pages avec l'accord du propriétaire, par
> `.github/workflows/deploy.yml` (à chaque push sur `main`, après tests et build) :
> https://urbelya.github.io/Parlivoa/ — page marquée `noindex`, sans compte ni collecte.
> Traductions népalaises/tibétaines encore automatiques (badge « AUTO »).

L'application est un site statique : le dossier `dist/` produit par `npm run build` suffit.
Le routeur utilise le hash (`#/…`) : aucune règle de réécriture n'est nécessaire.

## Option recommandée : Cloudflare Pages (offre gratuite)

1. Créer un projet Pages relié au dépôt Git.
2. Commande de build : `npm run build` ; dossier de sortie : `dist` ; variable `NODE_VERSION=22`.
3. Ajouter un en‑tête pour le service worker (fichier `public/_headers` à créer) :
   ```
   /sw.js
     Cache-Control: no-cache
   ```
4. Utiliser d'abord une **URL de prévisualisation non indexée** pour la bêta privée.

## Alternatives

- GitHub Pages : `base: './'` est déjà configuré ; publier `dist/` (action `actions/deploy-pages`).
- Netlify : build `npm run build`, publish `dist`.

## Après déploiement

- Vérifier HTTPS, l'installation sur iPhone (docs/IPHONE.md), le mode hors connexion.
- Les mises à jour sont proposées à l'utilisateur (« Une nouvelle version est disponible ») :
  jamais de rechargement forcé pendant un exercice.
- Synchronisation / coach : ajouter le domaine concerné à `connect-src` dans la CSP de `index.html`.
