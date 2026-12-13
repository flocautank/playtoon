# Nova Foundry — succès Steam (30)

Généré par `node tools/steam-achievements.mjs --write` depuis `apps/shared/achievements.mjs` : ne pas modifier à la main.
Steamworks → ton application → **Statistiques et succès → Succès → Nouveau succès** (une ligne par succès) :
**API Name** exactement comme ci-dessous, **Display Name** et **Description** en anglais *et* en français (onglet de langue),
**Hidden** : non, icônes : `art/achievement-unlocked-256.png` et `art/achievement-locked-256.png` (l'icône du jeu, en couleur puis en gris) — la même paire peut servir à tous les succès ; Steam exige les deux images.
Puis **Publier** les statistiques et succès. Le jeu les débloque tout seul (relecture de sa sauvegarde, Steam lancé) — rien d'autre à faire.

| API Name | Display Name (EN) | Description (EN) | Nom (FR) | Description (FR) |
|---|---|---|---|---|
| `FIRST_LIGHT` | First Light | Produce 1,000 stardust in total | Première lueur | Produis 1 000 de poussière au total |
| `MILLIONAIRE` | Stellar Millionaire | Produce 1 million in total | Millionnaire stellaire | Produis 1 million au total |
| `BILLIONAIRE` | Billionaire | Produce 1 billion in total | Milliardaire | Produis 1 milliard au total |
| `TERA_SMITH` | Tera-smith | Produce 1 trillion in total | Téra-forgeron | Produis 1 000 milliards au total |
| `CLICKS_1000` | A Thousand Taps | Click 1,000 times | Mille touches | Touche 1 000 fois |
| `CLICKS_100K` | Tireless Finger | Click 100,000 times | Doigt infatigable | Touche 100 000 fois |
| `COLLECTOR` | Collection: Spark | Own 50 Sparks | Collection : Étincelle | Possède 50 Étincelles |
| `STAR_ANVIL` | Collection: Star Anvil | Own 50 Star Anvils | Collection : Enclume stellaire | Possède 50 Enclumes stellaires |
| `SUPERNOVA_1` | First Supernova | Trigger a Supernova | Première Supernova | Déclenche une Supernova |
| `SUPERNOVA_20` | Veteran of Fire | Trigger 20 Supernovae | Vétéran du feu | Déclenche 20 Supernovae |
| `SUPERNOVA_100` | Century of Suns | Trigger 100 Supernovae | Siècle de soleils | Déclenche 100 Supernovae |
| `BIG_BANG` | Big Bang | Trigger a Big Bang | Big Bang | Déclenche un Big Bang |
| `BIG_BANG_10` | Cosmic Cycle | Trigger 10 Big Bangs | Cycle cosmique | Déclenche 10 Big Bangs |
| `ENGINE_6` | Stellar Engine 6 | Reach level 6 of the Stellar Engine | Moteur stellaire 6 | Atteins le niveau 6 du Moteur stellaire |
| `ENGINE_10` | Perpetual Engine | Reach level 10 of the Stellar Engine | Moteur perpétuel | Atteins le niveau 10 du Moteur stellaire |
| `CHALLENGE_1` | Daredevil | Complete a challenge | Tête brûlée | Réussis un défi |
| `CHALLENGER` | Challenger | Complete all 8 challenges | Challenger | Réussis les 8 défis |
| `COMETS_50` | Comet Hunter | Catch 50 golden comets | Chasseur de comètes | Attrape 50 comètes dorées |
| `COMETS_200` | Comet Whisperer | Catch 200 golden comets | Charmeur de comètes | Attrape 200 comètes dorées |
| `CONSTELLATION_33` | Half the Sky | Own 33 Constellation nodes | La moitié du ciel | Possède 33 nœuds de la Constellation |
| `CONSTELLATION_ALL` | Cartographer of the Heavens | Complete the whole Constellation | Cartographe des cieux | Complète toute la Constellation |
| `SKY_ALL` | Astronomer | Witness all 6 sky events | Astronome | Assiste aux 6 évènements du ciel |
| `STAGE_5` | Blue Supergiant | Grow your star to a blue supergiant | Supergéante bleue | Fais grandir ton étoile jusqu’à la supergéante bleue |
| `STAGE_7` | Pulsar | Grow your star to a pulsar | Pulsar | Fais grandir ton étoile jusqu’au pulsar |
| `STAGE_9` | Quasar | Grow your star to a quasar | Quasar | Fais grandir ton étoile jusqu’au quasar |
| `ASTERISM_1` | Cartographer | Chart an asterism in full | Cartographe | Trace un astérisme en entier |
| `ASTERISM_ALL` | Celestial Atlas | Chart all 8 asterisms in full | Atlas céleste | Trace les 8 astérismes en entier |
| `ORDERS_100` | Order Book | Fill 100 forge orders | Carnet de commandes | Remplis 100 commandes de forge |
| `RANK_8` | Grand Master | Reach guild rank 8 | Grand maître | Atteins le rang 8 de la guilde |
| `RANK_20` | Grand Master 13 | Reach guild rank 20 | Grand maître 13 | Atteins le rang 20 de la guilde |
