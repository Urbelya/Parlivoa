# Coûts — estimation (budget cible : 10 à 30 € / mois)

> ⚠️ Les tarifs ci‑dessous sont des **ordres de grandeur à vérifier** sur les pages officielles des
> fournisseurs au moment de la décision : ils changent régulièrement et n'ont pas pu être vérifiés
> en direct lors de la rédaction. Aucun service payant n'a été souscrit.

## Coût actuel de la version livrée : 0 €

L'application est statique et local‑first : pas de base de données, pas de serveur, pas d'IA,
pas d'API payante. Seul un hébergement statique est nécessaire pour la publier.

## Postes de coût possibles

| Poste | Option recommandée | Coût indicatif | Obligatoire ? |
|---|---|---|---|
| Hébergement statique + HTTPS + CDN | Cloudflare Pages (ou GitHub Pages / Netlify) — offre gratuite | 0 € | Oui (pour publier) |
| Nom de domaine | `.fr` / `.app` / `.org` chez un registraire | ≈ 10–20 € / an (≈ 1–2 € / mois) | Non (sous‑domaine gratuit possible) |
| Synchronisation / comptes facultatifs | Supabase — offre gratuite (quota base ~500 Mo, projet mis en pause après inactivité) | 0 € puis ≈ 25 $ / mois (offre Pro) au‑delà | Non |
| Momo Coach (IA) | Proxy Cloudflare Worker (gratuit jusqu'à ~100 000 requêtes/jour) + API d'un modèle léger | **Plafonné à 10 € / mois** côté serveur | Non |
| Enregistrements audio humains | Bénévoles locuteurs natifs du français ; stockage dans le dépôt / CDN | 0 € (≈ 5–10 Mo de fichiers) | Non (synthèse vocale en attendant) |
| Relecture des traductions ne/bo | Communauté / associations, relecteurs crédités | 0 € (ou rémunération à décider) | Fortement recommandé |
| Programme Apple Developer | **Non nécessaire** (PWA installée depuis Safari) | 99 $ / an — **ne pas souscrire sans accord** | Non |

## Scénarios

Hypothèses : premier chargement ≈ 2 Mo (précache), mises à jour ≈ 0,5 Mo/mois, sauvegarde
synchronisée ≈ 50–200 Ko par utilisateur, coach IA ≈ 0,0005–0,002 € par réponse avec un modèle
léger et des réponses courtes. « Inscrits » = installations ; « actifs » = utilisateurs du mois
(on suppose 30–50 % d'actifs).

| Utilisateurs (inscrits → actifs) | Hébergement | Sync (si activée) | Coach IA (si activé) | Total mensuel estimé |
|---|---|---|---|---|
| 10 → 5 | 0 € | 0 € | < 1 € | **0–2 €** |
| 100 → 40 | 0 € | 0 € | 1–3 € | **0–5 €** |
| 1 000 → 400 | 0 € (trafic ≈ 1–2 Go) | 0 € (≈ 100 Mo) | plafond 10 € atteint possible | **≈ 1–12 €** |
| 10 000 → 4 000 | 0 € (trafic ≈ 10–20 Go, inclus dans l'offre gratuite de Cloudflare Pages) | ≈ 25 $ si > quota gratuit | **plafond 10 €** (le coach se coupe ensuite) | **≈ 12–35 €** |

À 10 000 utilisateurs, le budget de 30 € n'est tenu que si : la synchronisation reste facultative
(ou est limitée en taille), et le coach IA reste plafonné. Le cœur de l'apprentissage reste gratuit
et illimité dans tous les cas, puisqu'il ne dépend d'aucun service payant.

## Garde‑fous budgétaires

- Le coach IA n'est jamais indispensable ; le plafond est appliqué **par le Worker** (table `ai_usage`) :
  au‑delà de `AI_MONTHLY_BUDGET_EUR`, il répond « indisponible ce mois‑ci » sans appeler le fournisseur.
- Limite par utilisateur et par jour à prévoir côté Worker (ex. 20 questions).
- Alertes de facturation à activer chez chaque fournisseur avant toute mise en service.
- Aucune souscription sans accord écrit du propriétaire du projet.
