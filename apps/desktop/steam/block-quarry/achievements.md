# Block Quarry — succès Steam (29)

Généré par `node tools/steam-achievements.mjs --write` depuis `apps/shared/achievements.mjs` : ne pas modifier à la main.
Steamworks → ton application → **Statistiques et succès → Succès → Nouveau succès** (une ligne par succès) :
**API Name** exactement comme ci-dessous, **Display Name** et **Description** en anglais *et* en français (onglet de langue),
**Hidden** : non, icônes : `art/achievement-unlocked-256.png` et `art/achievement-locked-256.png` (l'icône du jeu, en couleur puis en gris) — la même paire peut servir à tous les succès ; Steam exige les deux images.
Puis **Publier** les statistiques et succès. Le jeu les débloque tout seul (relecture de sa sauvegarde, Steam lancé) — rien d'autre à faire.

| API Name | Display Name (EN) | Description (EN) | Nom (FR) | Description (FR) |
|---|---|---|---|---|
| `LINES_1` | Stonecutter | Clear 250 lines in total | Tailleur de pierre | Efface 250 lignes au total |
| `LINES_3` | Quarry Veteran | Clear 6,000 lines in total | Vétéran de la carrière | Efface 6 000 lignes au total |
| `LINES_4` | Mountain Mover | Clear 25,000 lines in total | Déplaceur de montagnes | Efface 25 000 lignes au total |
| `PIECES_1` | Steady Hands | Place 800 pieces | Main sûre | Pose 800 pièces |
| `PIECES_3` | Master Mason | Place 20,000 pieces | Maître maçon | Pose 20 000 pièces |
| `GAMES_1` | Regular | Play 10 games | Habitué | Joue 10 parties |
| `GAMES_3` | Hooked | Play 250 games | Accro | Joue 250 parties |
| `GAMES_4` | Lifer | Play 1,000 games | À vie | Joue 1 000 parties |
| `COMBO_1` | Warming Up | Reach a ×6 combo | Échauffement | Atteins un combo ×6 |
| `COMBO_3` | Chain Reaction | Reach a ×12 combo | Réaction en chaîne | Atteins un combo ×12 |
| `COMBO_4` | Unbroken | Reach a ×15 combo | Sans rupture | Atteins un combo ×15 |
| `CLEAR_1` | Clean Slate | Clear the whole board once | Table rase | Vide toute la grille une fois |
| `CLEAR_3` | Spotless | Clear the whole board 50 times | Impeccable | Vide toute la grille 50 fois |
| `DAYS_1` | Back Tomorrow | Play on 3 different days | À demain | Joue 3 jours différents |
| `DAYS_3` | Loyal Digger | Play on 30 different days | Fidèle au poste | Joue 30 jours différents |
| `STREAK_2` | Week of Gems | Reach a 7-day daily challenge streak | Semaine de gemmes | Atteins une série de 7 jours au défi du jour |
| `STREAK_4` | Month of Gems | Reach a 30-day daily challenge streak | Mois de gemmes | Atteins une série de 30 jours au défi du jour |
| `BEST_1` | Good Start | Score 2,500 in Classic | Bon début | Marque 2 500 points en Classique |
| `BEST_2` | Rising Score | Score 8,000 in Classic | Score en hausse | Marque 8 000 points en Classique |
| `BEST_3` | High Roller | Score 20,000 in Classic | Grosse main | Marque 20 000 points en Classique |
| `BEST_4` | Legend of the Grid | Score 50,000 in Classic | Légende de la grille | Marque 50 000 points en Classique |
| `STARS_1` | First Stars | Earn 30 stars in Adventure | Premières étoiles | Gagne 30 étoiles en Aventure |
| `STARS_2` | Star Collector | Earn 100 stars in Adventure | Collectionneur d’étoiles | Gagne 100 étoiles en Aventure |
| `STARS_3` | Constellation | Earn 200 stars in Adventure | Constellation | Gagne 200 étoiles en Aventure |
| `STARS_4` | Starfield | Earn 330 stars in Adventure | Champ d’étoiles | Gagne 330 étoiles en Aventure |
| `MEDAL_1` | First Medal | Master a chapter with all 30 stars | Première médaille | Maîtrise un chapitre avec ses 30 étoiles |
| `MEDAL_5` | Medal Case | Master 5 chapters with all 30 stars | Vitrine de médailles | Maîtrise 5 chapitres avec leurs 30 étoiles |
| `RANK_8` | Foreman | Reach the fifth quarry rank | Contremaître | Atteins le cinquième grade de la carrière |
| `RANK_15` | Quarry Legend | Reach the highest quarry rank | Légende de la carrière | Atteins le plus haut grade de la carrière |
