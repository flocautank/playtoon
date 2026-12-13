# Niveau supérieur — axes classés (2026-12-13)

Impact = effet attendu sur ventes / notes / rétention · Effort = jours de travail · Risque = chance de casser ou de déplaire.
**Fait** = livré cette nuit, vérifié sans appareil. **Doc** = non vérifiable sans appareil ou sans compte : décrit, pas codé.
Règle d'indépendance respectée partout : un axe ne crée jamais de code, texte, lien ni progression commun à deux applis.

| # | Axe | Jeux | Impact | Effort | Risque | Statut |
|---|---|---|---|---|---|---|
| 1 | **Succès Steam** : 29–30 par jeu, miroir de la sauvegarde, sans toucher au code des jeux | les 3 (Steam) | élevé (Steam affiche et classe sur les succès ; page « complète ») | 1 j | faible | **Fait** — `apps/shared/achievements.mjs`, test apps-smoke |
| 2 | **Démo web de Synth Horde** derrière un interrupteur : le site devient une vitrine qui mène à l'achat | SH | élevé (évite de brader le jeu payant) | 0,5 j | faible (éteint par défaut) | **Fait** — `js/web-config.js`, `tools/demo-smoke.mjs` |
| 3 | **Partage du défi du jour** à la Wordle, sans serveur : texte court (score, temps, héros), lien du site seulement depuis le site | BQ (existait), SH | moyen (viralité gratuite, rétention quotidienne) | 0,5 j | faible | **Fait** — SH nouveau ; BQ corrigé (l'appli renvoyait vers le site) ; `tools/share-smoke.mjs` |
| 4 | **Clips de boutique** automatiques (MP4 + GIF) par capture Playwright → ffmpeg | les 3 | moyen (Play/Steam valorisent une vidéo ; économise des heures) | 0,5 j | nul | **Fait** — `tools/store-clip.mjs` (à relire avant publication) |
| 5 | **Contrôle avant publication** (limites de texte, visuels, ids, prix, versions) | les 3 | moyen (évite un rejet de 2–7 jours) | 0,5 j | nul | **Fait** — `tools/preflight-release.mjs` |
| 6 | **Localisation des fiches** : les jeux parlent 6 langues, les fiches seulement EN + FR. Traduire les fiches ES/DE/IT/PT (Play, Steam, App Store) et les mots-clés | les 3 | élevé en Europe du Sud et DE (installations ×1,5 à ×3 typiques d'une fiche localisée) | 1 j (traduction + relecture humaine des 4 langues) | faible | Doc : à faire par un modèle puis relire ; ne pas publier sans relecture |
| 7 | **ASO / mots-clés** : titre (30 car.), sous-titre App Store (30), champ mots-clés Apple (100), tags Steam (20) ; test A/B d'icône et de captures via les *fiches personnalisées* Play | BQ, NF surtout | élevé sur les gratuits (la découverte vient de la recherche) | 0,5 j | faible | Doc : à faire quand les fiches sont en ligne (il faut les statistiques de la console) |
| 8 | **Notifications locales « idle »** de Nova Foundry : « ta fonderie est pleine » à 8 h hors-ligne (plafond du gain) — plugin local, sans serveur, désactivable | NF | moyen-élevé (rétention d'un idle) | 1 j | moyen (permission Android 13+/iOS, ton non insistant) | Doc : non vérifiable sans appareil |
| 9 | **Accessibilité** : mouvement réduit, repères de forme et effets calmes existent déjà ; reste : palettes daltoniennes de Block Quarry (filons de couleur), mode contraste élevé, taille de texte, lecteur d'écran (rôles ARIA sur les menus ; le jeu canvas reste visuel) | les 3 | moyen (note, conformité App Store/Play) | 2 j | moyen (régressions visuelles) | Doc : un audit à l'appareil et au lecteur d'écran est nécessaire |
| 10 | **Mesure de performance sur appareil d'entrée de gamme et Steam Deck** (images/s, chaleur, mémoire) : Synth Horde est le seul jeu 3D ; un budget de perf mesuré évite remboursements et avis négatifs | SH | élevé (risque n°1 de remboursement Steam) | 1 j + appareil | faible | Doc : le rendu logiciel de la machine de test ne mesure rien de réaliste |
| 11 | **Vérifier l'économie par simulation** : étendre `bp-levels` / `sf-long` / une boucle SH pour détecter les niveaux impossibles et les creux de progression avant chaque lot | les 3 | moyen | 1–2 j | nul | Doc : outils existants, à étendre |
| 12 | **Défi du jour de Nova Foundry** (graine = date UTC, sans classement) : comparer son « temps jusqu'à N Supernovae » avec le partage de l'axe 3 | NF | moyen | 1 j | moyen (équilibrage idle) | Doc : à concevoir avec mesure `sf-long` |

## Ce que les modèles d'aujourd'hui permettent et que les nuits précédentes n'avaient pas fait
- **Parcours de bout en bout par script** (Playwright) avec contrôle de l'économie, de l'état et du texte : déjà utilisé ; ici étendu aux succès Steam (faux pont natif) et à l'interrupteur web.
- **Production d'assets de boutique** : clips (axe 4) ; les captures 1080×1920 / 1920×1080 existent déjà. Une passe « fiches personnalisées » par langue est la suite naturelle.
- **Localisation** : la qualité des modèles suffit pour un premier jet des fiches en 4 langues ; la relecture humaine reste obligatoire avant publication (ton, termes de boutique).
- **Revue de conformité** : la liste de contrôle est codée (axe 5) ; à relancer à chaque lot, elle remplace une relecture manuelle des fiches.

## Pourquoi certains axes ne sont pas faits
8, 9, 10 : demandent un appareil (autorisations, lecteur d'écran, mesure de fluidité) — un faux résultat serait pire que pas de résultat.
6, 7 : demandent soit une relecture humaine (langues) soit des statistiques de console qui n'existent pas avant la mise en ligne.
11, 12 : valeur réelle mais plus faible que les livrables de publication ; à reprendre par la routine nocturne une fois les jeux en ligne.
