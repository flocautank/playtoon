# Synth Horde — succès Steam (29)

Généré par `node tools/steam-achievements.mjs --write` depuis `apps/shared/achievements.mjs` : ne pas modifier à la main.
Steamworks → ton application → **Statistiques et succès → Succès → Nouveau succès** (une ligne par succès) :
**API Name** exactement comme ci-dessous, **Display Name** et **Description** en anglais *et* en français (onglet de langue),
**Hidden** : non, icônes : `art/achievement-unlocked-256.png` et `art/achievement-locked-256.png` (l'icône du jeu, en couleur puis en gris) — la même paire peut servir à tous les succès ; Steam exige les deux images.
Puis **Publier** les statistiques et succès. Le jeu les débloque tout seul (relecture de sa sauvegarde, Steam lancé) — rien d'autre à faire.

| API Name | Display Name (EN) | Description (EN) | Nom (FR) | Description (FR) |
|---|---|---|---|---|
| `FIRST_BOSS` | Speaker Slayer | Defeat a boss | Tueur d’enceintes | Bats un boss |
| `BOSSES_10` | Boss Rush | Defeat 10 bosses in total | Enchaînement de boss | Bats 10 boss au total |
| `BOSSES_25` | Headliner | Defeat 25 bosses in total | Tête d’affiche | Bats 25 boss au total |
| `FIRST_WIN` | Encore! | Win a run | Rappel ! | Gagne une run |
| `WINS_3` | Hat Trick | Win 3 runs | Triplé | Gagne 3 runs |
| `WINS_10` | Sold Out Tour | Win 10 runs | Tournée à guichets fermés | Gagne 10 runs |
| `KILLS_3000` | Noise Complaint | Defeat 3,000 enemies in total | Tapage nocturne | Bats 3 000 ennemis au total |
| `KILLS_40K` | Wall of Sound | Defeat 40,000 enemies in total | Mur du son | Bats 40 000 ennemis au total |
| `KILLS_250K` | Deaf Ears | Defeat 250,000 enemies in total | Tympans percés | Bats 250 000 ennemis au total |
| `LEVEL_25` | Level 25 | Reach level 25 in a run | Niveau 25 | Atteins le niveau 25 dans une run |
| `LEVEL_40` | Level 40 | Reach level 40 in a run | Niveau 40 | Atteins le niveau 40 dans une run |
| `LEVEL_60` | Level 60 | Reach level 60 in a run | Niveau 60 | Atteins le niveau 60 dans une run |
| `SURVIVE_10` | Ten Minute Mix | Survive 10 minutes | Mix de dix minutes | Survis 10 minutes |
| `FURNACE` | Into the Furnace | Reach the Furnace | Dans la Fournaise | Atteins la Fournaise |
| `EVOLVE_1` | Evolution | Evolve a weapon | Évolution | Fais évoluer une arme |
| `EVOLVE_10` | Arsenal | Evolve 10 weapons in total | Arsenal | Fais évoluer 10 armes au total |
| `CHESTS_100` | Chest Collector | Open 100 chests in total | Collectionneur de coffres | Ouvre 100 coffres au total |
| `WARDEN` | Warden Down | Defeat a Warden | Gardien abattu | Bats un Gardien |
| `HEAT_1` | Feeling the Heat | Win at Heat 1 | Sous la chaleur | Gagne en Chaleur 1 |
| `HEAT_5` | Meltdown | Win at Heat 5 | Fusion totale | Gagne en Chaleur 5 |
| `KEYS_1` | Keymaster | Find all 3 keys of a stage | Maître des clés | Trouve les 3 clés d’un monde |
| `DAILY_1` | Daily Gig | Validate a daily challenge | Concert du jour | Valide un défi du jour |
| `DAILY_7` | Residency | Validate 7 daily challenges | Résidence | Valide 7 défis du jour |
| `DAILY_STREAK_7` | Week on Tour | Reach a 7-day daily streak | Semaine en tournée | Atteins une série de 7 jours au défi du jour |
| `HERO_RANK_6` | Fan Favourite | Reach hero rank 6 | Chouchou du public | Atteins le rang 6 de héros |
| `HERO_RANK_10` | Hall of Fame | Reach hero rank 10 | Panthéon | Atteins le rang 10 de héros |
| `QUESTS_20` | Setlist | Complete 20 quests | Setlist | Termine 20 quêtes |
| `QUESTS_50` | Discography | Complete 50 quests | Discographie | Termine 50 quêtes |
| `ALL_HEROES` | Full Band | Win a run with each of the 9 heroes | Groupe au complet | Gagne une run avec chacun des 9 héros |
