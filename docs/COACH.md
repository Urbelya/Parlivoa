# Momo Coach (IA facultative) — architecture prévue, NON implémentée

L'écran Momo Coach indique clairement « non activé dans cette version » et affiche à la place les
explications de la base pédagogique. Aucune clé, aucun appel réseau.

## Architecture prévue

```
App (navigateur) ──HTTPS──▶ Cloudflare Worker (proxy) ──▶ API d'un modèle de langage
                              │  secret AI_PROVIDER_API_KEY (wrangler secret)
                              │  plafond AI_MONTHLY_BUDGET_EUR = 10 (table ai_usage)
                              │  limite par utilisateur/jour, taille max des messages
```

- Le Worker refuse tout appel quand le budget du mois est atteint (réponse « indisponible ce mois‑ci »).
- Prompt système : rôle de tuteur bienveillant, réponses courtes, s'appuyer sur la base pédagogique
  validée, signaler l'incertitude, ne jamais inventer de règle ; réponse dans la langue d'aide choisie,
  avec mention « réponse générée automatiquement ».
- Aucune donnée personnelle envoyée (seulement la question et le contexte de la leçon).
- Activer uniquement avec l'accord du propriétaire (coût) — voir COSTS.md.
