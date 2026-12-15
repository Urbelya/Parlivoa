# Parlivoa sur iPhone

Parlivoa est une **PWA** : elle s'installe depuis Safari, sans App Store ni programme Apple Developer.

## Installation (utilisateur)

1. Ouvrir l'adresse de Parlivoa dans **Safari**.
2. Toucher **Partager** (carré avec une flèche) › **Sur l'écran d'accueil** › **Ajouter**.
3. Ouvrir Parlivoa depuis l'icône : plein écran, fonctionne hors connexion.

Le même tutoriel est intégré à l'app (Profil › Installer sur iPhone, et carte sur l'accueil).

## Voix française

La voix utilise la synthèse vocale d'iOS. Si aucune voix française n'est détectée, l'app l'indique
(Profil › Paramètres › Voix française). Réglages iPhone : Accessibilité › Contenu énoncé › Voix › Français
(télécharger une voix « améliorée » donne un meilleur résultat).

## Points d'attention iOS connus

- Les données d'un site **non installé** peuvent être effacées par Safari après une longue inactivité :
  installer l'app et exporter régulièrement une sauvegarde (Paramètres › Exporter).
- Le micro et le service worker exigent **HTTPS**.
- La reconnaissance vocale (facultative) dépend de Safari et peut passer par les serveurs d'Apple.
- Respect de « Réduire les animations » (Réglages › Accessibilité › Animation).

## Checklist de test sur un vrai iPhone (à faire — non réalisée à ce jour)

| Vérification | iPhone SE | iPhone récent |
|---|---|---|
| Installation sur l'écran d'accueil, icône et écran de lancement corrects | ☐ | ☐ |
| Encoche / Dynamic Island / barre d'accueil : rien de masqué (safe areas) | ☐ | ☐ |
| Accueil complet en népalais puis en tibétain (rendu des écritures) | ☐ | ☐ |
| Leçon 1 entière, sons et voix française | ☐ | ☐ |
| Scène de la boulangerie complète, sous‑titres, lenteur, pause | ☐ | ☐ |
| Micro : autorisation accordée puis refusée | ☐ | ☐ |
| Mode avion après une première visite : l'app s'ouvre et les leçons fonctionnent | ☐ | ☐ |
| Fermer/rouvrir l'app : progression conservée ; après redémarrage du téléphone | ☐ | ☐ |
| Texte agrandi (Taille du texte iOS + réglage A++) | ☐ | ☐ |
| VoiceOver sur l'accueil et un exercice | ☐ | ☐ |
