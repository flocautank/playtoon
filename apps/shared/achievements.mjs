// Succès Steam des trois jeux PC — définition UNIQUE, lue par apps/desktop (build.mjs → game.json, shell.js, steam.cjs)
// et par tools/steam-achievements.mjs (qui en tire la table à saisir dans Steamworks : docs dans apps/desktop/STEAM.md).
// Les succès Steam sont une *copie* d'états que chaque jeu enregistre déjà dans son stockage local : le jeu n'envoie rien,
// la coquille PC relit la sauvegarde du jeu (sans jamais l'écrire) et débloque le succès Steam correspondant.
// Aucune modification du code des jeux ; tant que Steam n'est pas lancé (ou sans App ID), rien ne se passe.
//
// Ligne : [NOM_API, test, EN nom, EN description, FR nom, FR description]
//   NOM_API  identifiant Steamworks (« API Name ») : à recopier tel quel dans Steamworks, majuscules et soulignés.
//   test     [clé de stockage, chemin dans le JSON, condition] :
//              ['ge', n]    nombre ≥ n         ['has']      valeur « vraie » (succès/quête enregistré)
//              ['keys', n]  au moins n clés    ['vmax', n]  plus grande valeur numérique d'un objet ≥ n
// Règles : 30 succès au plus par jeu (la saisie dans Steamworks est manuelle) ; que des états durables (jamais « dans la
// run en cours ») ; équitables : aucun succès ne demande de payer ni de regarder une publicité.
export const BQ = 'blocparty.career', NF = 'starforge.save.v1', SH = 'neonbonk.meta.v1';

export const ACHIEVEMENTS = {
  // Block Quarry : jalons de carrière (ms.<famille> = nombre de paliers atteints sur 4), grade, médailles de chapitre
  blocks: [
    ['LINES_1', [BQ, 'ms.lines', ['ge', 1]], 'Stonecutter', 'Clear 250 lines in total', 'Tailleur de pierre', 'Efface 250 lignes au total'],
    ['LINES_3', [BQ, 'ms.lines', ['ge', 3]], 'Quarry Veteran', 'Clear 6,000 lines in total', 'Vétéran de la carrière', 'Efface 6 000 lignes au total'],
    ['LINES_4', [BQ, 'ms.lines', ['ge', 4]], 'Mountain Mover', 'Clear 25,000 lines in total', 'Déplaceur de montagnes', 'Efface 25 000 lignes au total'],
    ['PIECES_1', [BQ, 'ms.pieces', ['ge', 1]], 'Steady Hands', 'Place 800 pieces', 'Main sûre', 'Pose 800 pièces'],
    ['PIECES_3', [BQ, 'ms.pieces', ['ge', 3]], 'Master Mason', 'Place 20,000 pieces', 'Maître maçon', 'Pose 20 000 pièces'],
    ['GAMES_1', [BQ, 'ms.games', ['ge', 1]], 'Regular', 'Play 10 games', 'Habitué', 'Joue 10 parties'],
    ['GAMES_3', [BQ, 'ms.games', ['ge', 3]], 'Hooked', 'Play 250 games', 'Accro', 'Joue 250 parties'],
    ['GAMES_4', [BQ, 'ms.games', ['ge', 4]], 'Lifer', 'Play 1,000 games', 'À vie', 'Joue 1 000 parties'],
    ['COMBO_1', [BQ, 'ms.combo', ['ge', 1]], 'Warming Up', 'Reach a ×6 combo', 'Échauffement', 'Atteins un combo ×6'],
    ['COMBO_3', [BQ, 'ms.combo', ['ge', 3]], 'Chain Reaction', 'Reach a ×12 combo', 'Réaction en chaîne', 'Atteins un combo ×12'],
    ['COMBO_4', [BQ, 'ms.combo', ['ge', 4]], 'Unbroken', 'Reach a ×15 combo', 'Sans rupture', 'Atteins un combo ×15'],
    ['CLEAR_1', [BQ, 'ms.clears', ['ge', 1]], 'Clean Slate', 'Clear the whole board once', 'Table rase', 'Vide toute la grille une fois'],
    ['CLEAR_3', [BQ, 'ms.clears', ['ge', 3]], 'Spotless', 'Clear the whole board 50 times', 'Impeccable', 'Vide toute la grille 50 fois'],
    ['DAYS_1', [BQ, 'ms.days', ['ge', 1]], 'Back Tomorrow', 'Play on 3 different days', 'À demain', 'Joue 3 jours différents'],
    ['DAYS_3', [BQ, 'ms.days', ['ge', 3]], 'Loyal Digger', 'Play on 30 different days', 'Fidèle au poste', 'Joue 30 jours différents'],
    ['STREAK_2', [BQ, 'ms.streak', ['ge', 2]], 'Week of Gems', 'Reach a 7-day daily challenge streak', 'Semaine de gemmes', 'Atteins une série de 7 jours au défi du jour'],
    ['STREAK_4', [BQ, 'ms.streak', ['ge', 4]], 'Month of Gems', 'Reach a 30-day daily challenge streak', 'Mois de gemmes', 'Atteins une série de 30 jours au défi du jour'],
    ['BEST_1', [BQ, 'ms.best', ['ge', 1]], 'Good Start', 'Score 2,500 in Classic', 'Bon début', 'Marque 2 500 points en Classique'],
    ['BEST_2', [BQ, 'ms.best', ['ge', 2]], 'Rising Score', 'Score 8,000 in Classic', 'Score en hausse', 'Marque 8 000 points en Classique'],
    ['BEST_3', [BQ, 'ms.best', ['ge', 3]], 'High Roller', 'Score 20,000 in Classic', 'Grosse main', 'Marque 20 000 points en Classique'],
    ['BEST_4', [BQ, 'ms.best', ['ge', 4]], 'Legend of the Grid', 'Score 50,000 in Classic', 'Légende de la grille', 'Marque 50 000 points en Classique'],
    ['STARS_1', [BQ, 'ms.stars', ['ge', 1]], 'First Stars', 'Earn 30 stars in Adventure', 'Premières étoiles', 'Gagne 30 étoiles en Aventure'],
    ['STARS_2', [BQ, 'ms.stars', ['ge', 2]], 'Star Collector', 'Earn 100 stars in Adventure', 'Collectionneur d’étoiles', 'Gagne 100 étoiles en Aventure'],
    ['STARS_3', [BQ, 'ms.stars', ['ge', 3]], 'Constellation', 'Earn 200 stars in Adventure', 'Constellation', 'Gagne 200 étoiles en Aventure'],
    ['STARS_4', [BQ, 'ms.stars', ['ge', 4]], 'Starfield', 'Earn 330 stars in Adventure', 'Champ d’étoiles', 'Gagne 330 étoiles en Aventure'],
    ['MEDAL_1', [BQ, 'medals', ['keys', 1]], 'First Medal', 'Master a chapter with all 30 stars', 'Première médaille', 'Maîtrise un chapitre avec ses 30 étoiles'],
    ['MEDAL_5', [BQ, 'medals', ['keys', 5]], 'Medal Case', 'Master 5 chapters with all 30 stars', 'Vitrine de médailles', 'Maîtrise 5 chapitres avec leurs 30 étoiles'],
    ['RANK_8', [BQ, 'rank', ['ge', 8]], 'Foreman', 'Reach the fifth quarry rank', 'Contremaître', 'Atteins le cinquième grade de la carrière'],
    ['RANK_15', [BQ, 'rank', ['ge', 15]], 'Quarry Legend', 'Reach the highest quarry rank', 'Légende de la carrière', 'Atteins le plus haut grade de la carrière'],
  ],
  // Nova Foundry : les succès du jeu (126) dont un choix de 30 jalons ; save.ach.<id> enregistré par le jeu
  forge: [
    ['FIRST_LIGHT', [NF, 'ach.tot1000', ['has']], 'First Light', 'Produce 1,000 stardust in total', 'Première lueur', 'Produis 1 000 de poussière au total'],
    ['MILLIONAIRE', [NF, 'ach.tot1000000', ['has']], 'Stellar Millionaire', 'Produce 1 million in total', 'Millionnaire stellaire', 'Produis 1 million au total'],
    ['BILLIONAIRE', [NF, 'ach.tot1000000000', ['has']], 'Billionaire', 'Produce 1 billion in total', 'Milliardaire', 'Produis 1 milliard au total'],
    ['TERA_SMITH', [NF, 'ach.tot1000000000000', ['has']], 'Tera-smith', 'Produce 1 trillion in total', 'Téra-forgeron', 'Produis 1 000 milliards au total'],
    ['CLICKS_1000', [NF, 'ach.clk1000', ['has']], 'A Thousand Taps', 'Click 1,000 times', 'Mille touches', 'Touche 1 000 fois'],
    ['CLICKS_100K', [NF, 'ach.clk1e5', ['has']], 'Tireless Finger', 'Click 100,000 times', 'Doigt infatigable', 'Touche 100 000 fois'],
    ['COLLECTOR', [NF, 'ach.own0', ['has']], 'Collection: Spark', 'Own 50 Sparks', 'Collection : Étincelle', 'Possède 50 Étincelles'],
    ['STAR_ANVIL', [NF, 'ach.own11', ['has']], 'Collection: Star Anvil', 'Own 50 Star Anvils', 'Collection : Enclume stellaire', 'Possède 50 Enclumes stellaires'],
    ['SUPERNOVA_1', [NF, 'ach.pre1', ['has']], 'First Supernova', 'Trigger a Supernova', 'Première Supernova', 'Déclenche une Supernova'],
    ['SUPERNOVA_20', [NF, 'ach.pre20', ['has']], 'Veteran of Fire', 'Trigger 20 Supernovae', 'Vétéran du feu', 'Déclenche 20 Supernovae'],
    ['SUPERNOVA_100', [NF, 'ach.pre100', ['has']], 'Century of Suns', 'Trigger 100 Supernovae', 'Siècle de soleils', 'Déclenche 100 Supernovae'],
    ['BIG_BANG', [NF, 'ach.bigbang', ['has']], 'Big Bang', 'Trigger a Big Bang', 'Big Bang', 'Déclenche un Big Bang'],
    ['BIG_BANG_10', [NF, 'ach.bb10', ['has']], 'Cosmic Cycle', 'Trigger 10 Big Bangs', 'Cycle cosmique', 'Déclenche 10 Big Bangs'],
    ['ENGINE_6', [NF, 'ach.eng6', ['has']], 'Stellar Engine 6', 'Reach level 6 of the Stellar Engine', 'Moteur stellaire 6', 'Atteins le niveau 6 du Moteur stellaire'],
    ['ENGINE_10', [NF, 'ach.eng10', ['has']], 'Perpetual Engine', 'Reach level 10 of the Stellar Engine', 'Moteur perpétuel', 'Atteins le niveau 10 du Moteur stellaire'],
    ['CHALLENGE_1', [NF, 'ach.chal1', ['has']], 'Daredevil', 'Complete a challenge', 'Tête brûlée', 'Réussis un défi'],
    ['CHALLENGER', [NF, 'ach.allchal', ['has']], 'Challenger', 'Complete all 8 challenges', 'Challenger', 'Réussis les 8 défis'],
    ['COMETS_50', [NF, 'ach.com50', ['has']], 'Comet Hunter', 'Catch 50 golden comets', 'Chasseur de comètes', 'Attrape 50 comètes dorées'],
    ['COMETS_200', [NF, 'ach.com200', ['has']], 'Comet Whisperer', 'Catch 200 golden comets', 'Charmeur de comètes', 'Attrape 200 comètes dorées'],
    ['CONSTELLATION_33', [NF, 'ach.meta33', ['has']], 'Half the Sky', 'Own 33 Constellation nodes', 'La moitié du ciel', 'Possède 33 nœuds de la Constellation'],
    ['CONSTELLATION_ALL', [NF, 'ach.metaAll', ['has']], 'Cartographer of the Heavens', 'Complete the whole Constellation', 'Cartographe des cieux', 'Complète toute la Constellation'],
    ['SKY_ALL', [NF, 'ach.skyAll', ['has']], 'Astronomer', 'Witness all 6 sky events', 'Astronome', 'Assiste aux 6 évènements du ciel'],
    ['STAGE_5', [NF, 'ach.stage5', ['has']], 'Blue Supergiant', 'Grow your star to a blue supergiant', 'Supergéante bleue', 'Fais grandir ton étoile jusqu’à la supergéante bleue'],
    ['STAGE_7', [NF, 'ach.stage7', ['has']], 'Pulsar', 'Grow your star to a pulsar', 'Pulsar', 'Fais grandir ton étoile jusqu’au pulsar'],
    ['STAGE_9', [NF, 'ach.stage9', ['has']], 'Quasar', 'Grow your star to a quasar', 'Quasar', 'Fais grandir ton étoile jusqu’au quasar'],
    ['ASTERISM_1', [NF, 'ach.astFig', ['has']], 'Cartographer', 'Chart an asterism in full', 'Cartographe', 'Trace un astérisme en entier'],
    ['ASTERISM_ALL', [NF, 'ach.astAll', ['has']], 'Celestial Atlas', 'Chart all 8 asterisms in full', 'Atlas céleste', 'Trace les 8 astérismes en entier'],
    ['ORDERS_100', [NF, 'ach.ord100', ['has']], 'Order Book', 'Fill 100 forge orders', 'Carnet de commandes', 'Remplis 100 commandes de forge'],
    ['RANK_8', [NF, 'ach.rank8', ['has']], 'Grand Master', 'Reach guild rank 8', 'Grand maître', 'Atteins le rang 8 de la guilde'],
    ['RANK_20', [NF, 'ach.rank20', ['has']], 'Grand Master 13', 'Reach guild rank 20', 'Grand maître 13', 'Atteins le rang 20 de la guilde'],
  ],
  // Synth Horde : compteurs et quêtes de la méta-sauvegarde (quests.<id>, wins, bossKills, totalKills…)
  bonk: [
    ['FIRST_BOSS', [SH, 'quests.boss1', ['has']], 'Speaker Slayer', 'Defeat a boss', 'Tueur d’enceintes', 'Bats un boss'],
    ['BOSSES_10', [SH, 'bossKills', ['ge', 10]], 'Boss Rush', 'Defeat 10 bosses in total', 'Enchaînement de boss', 'Bats 10 boss au total'],
    ['BOSSES_25', [SH, 'bossKills', ['ge', 25]], 'Headliner', 'Defeat 25 bosses in total', 'Tête d’affiche', 'Bats 25 boss au total'],
    ['FIRST_WIN', [SH, 'wins', ['ge', 1]], 'Encore!', 'Win a run', 'Rappel !', 'Gagne une run'],
    ['WINS_3', [SH, 'wins', ['ge', 3]], 'Hat Trick', 'Win 3 runs', 'Triplé', 'Gagne 3 runs'],
    ['WINS_10', [SH, 'wins', ['ge', 10]], 'Sold Out Tour', 'Win 10 runs', 'Tournée à guichets fermés', 'Gagne 10 runs'],
    ['KILLS_3000', [SH, 'totalKills', ['ge', 3000]], 'Noise Complaint', 'Defeat 3,000 enemies in total', 'Tapage nocturne', 'Bats 3 000 ennemis au total'],
    ['KILLS_40K', [SH, 'totalKills', ['ge', 40000]], 'Wall of Sound', 'Defeat 40,000 enemies in total', 'Mur du son', 'Bats 40 000 ennemis au total'],
    ['KILLS_250K', [SH, 'totalKills', ['ge', 250000]], 'Deaf Ears', 'Defeat 250,000 enemies in total', 'Tympans percés', 'Bats 250 000 ennemis au total'],
    ['LEVEL_25', [SH, 'maxLevel', ['ge', 25]], 'Level 25', 'Reach level 25 in a run', 'Niveau 25', 'Atteins le niveau 25 dans une run'],
    ['LEVEL_40', [SH, 'maxLevel', ['ge', 40]], 'Level 40', 'Reach level 40 in a run', 'Niveau 40', 'Atteins le niveau 40 dans une run'],
    ['LEVEL_60', [SH, 'maxLevel', ['ge', 60]], 'Level 60', 'Reach level 60 in a run', 'Niveau 60', 'Atteins le niveau 60 dans une run'],
    ['SURVIVE_10', [SH, 'bestTime', ['ge', 600]], 'Ten Minute Mix', 'Survive 10 minutes', 'Mix de dix minutes', 'Survis 10 minutes'],
    ['FURNACE', [SH, 'quests.stage2', ['has']], 'Into the Furnace', 'Reach the Furnace', 'Dans la Fournaise', 'Atteins la Fournaise'],
    ['EVOLVE_1', [SH, 'quests.evo1', ['has']], 'Evolution', 'Evolve a weapon', 'Évolution', 'Fais évoluer une arme'],
    ['EVOLVE_10', [SH, 'quests.evo10', ['has']], 'Arsenal', 'Evolve 10 weapons in total', 'Arsenal', 'Fais évoluer 10 armes au total'],
    ['CHESTS_100', [SH, 'quests.chests100', ['has']], 'Chest Collector', 'Open 100 chests in total', 'Collectionneur de coffres', 'Ouvre 100 coffres au total'],
    ['WARDEN', [SH, 'quests.warden', ['has']], 'Warden Down', 'Defeat a Warden', 'Gardien abattu', 'Bats un Gardien'],
    ['HEAT_1', [SH, 'quests.heat1', ['has']], 'Feeling the Heat', 'Win at Heat 1', 'Sous la chaleur', 'Gagne en Chaleur 1'],
    ['HEAT_5', [SH, 'quests.heat5', ['has']], 'Meltdown', 'Win at Heat 5', 'Fusion totale', 'Gagne en Chaleur 5'],
    ['KEYS_1', [SH, 'quests.keys1', ['has']], 'Keymaster', 'Find all 3 keys of a stage', 'Maître des clés', 'Trouve les 3 clés d’un monde'],
    ['DAILY_1', [SH, 'quests.daily1', ['has']], 'Daily Gig', 'Validate a daily challenge', 'Concert du jour', 'Valide un défi du jour'],
    ['DAILY_7', [SH, 'quests.daily7', ['has']], 'Residency', 'Validate 7 daily challenges', 'Résidence', 'Valide 7 défis du jour'],
    ['DAILY_STREAK_7', [SH, 'quests.dstreak7', ['has']], 'Week on Tour', 'Reach a 7-day daily streak', 'Semaine en tournée', 'Atteins une série de 7 jours au défi du jour'],
    ['HERO_RANK_6', [SH, 'quests.hrank6', ['has']], 'Fan Favourite', 'Reach hero rank 6', 'Chouchou du public', 'Atteins le rang 6 de héros'],
    ['HERO_RANK_10', [SH, 'quests.hrank10', ['has']], 'Hall of Fame', 'Reach hero rank 10', 'Panthéon', 'Atteins le rang 10 de héros'],
    ['QUESTS_20', [SH, 'quests', ['keys', 20]], 'Setlist', 'Complete 20 quests', 'Setlist', 'Termine 20 quêtes'],
    ['QUESTS_50', [SH, 'quests', ['keys', 50]], 'Discography', 'Complete 50 quests', 'Discographie', 'Termine 50 quêtes'],
    ['ALL_HEROES', [SH, 'quests', ['keysp', 9, 'win_']], 'Full Band', 'Win a run with each of the 9 heroes', 'Groupe au complet', 'Gagne une run avec chacun des 9 héros'],
  ],
};

export { check } from './ach-check.js';
// liste compacte pour la construction : [{ api, key, path, cond }] — seul ce que la coquille et le processus principal lisent
export const achievementsOf = game => (ACHIEVEMENTS[game] || []).map(([api, test]) => ({ api, key: test[0], path: test[1], cond: test[2] }));
