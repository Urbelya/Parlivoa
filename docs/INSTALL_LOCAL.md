# Installation locale

Prérequis : Node.js ≥ 20 (testé avec Node 22), npm.

```bash
npm install
npm run dev            # http://localhost:5173 (le service worker est désactivé en développement)
```

Vérifications :

```bash
npm run typecheck
npm test               # tests unitaires
npm run build          # valide le contenu, vérifie les types, construit dist/
npx vite preview       # sert dist/ sur http://localhost:4173 (avec service worker = mode hors ligne réel)
npm run test:e2e       # e2e Playwright (construit et sert automatiquement)
```

Tester depuis un iPhone sur le même réseau Wi‑Fi : `npx vite preview --host`, puis ouvrir
`http://<IP-de-l-ordinateur>:4173` dans Safari. ⚠️ Sans HTTPS, le service worker et le micro ne
fonctionnent pas sur iPhone : pour un test complet, voir docs/IPHONE.md (tunnel HTTPS ou déploiement de prévisualisation).

Régénérer les logos/icônes après modification de `src/art/logo/mark.ts` :

```bash
NODE_PATH=$(npm root -g) npm run icons   # nécessite Playwright + Chromium installés
```

Aucune variable d'environnement n'est requise (voir `.env.example` pour les options futures).
