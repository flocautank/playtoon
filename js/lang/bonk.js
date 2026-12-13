// Synth Horde (ex-Neon Bonk) — textes du jeu dans les six langues du site.
// Écrit en groupes ({ w: { blaster: … } } → 'nb.w.blaster') puis aplati par pack().
// Une valeur est un texte avec des {variables} ou une fonction v => … (pluriels).
const s = (n, one, many) => (n === 1 ? one : many);
function pack(o) {
  const out = {};
  for (const [k, v] of Object.entries(o)) {
    if (v && typeof v === 'object') for (const [k2, v2] of Object.entries(v)) out[`nb.${k}.${k2}`] = v2;
    else out['nb.' + k] = v;
  }
  return out;
}

const en = pack({
  name: 'Synth Horde',
  intro: 'Three stages: the Grid, the Furnace, then the low-gravity Void. Your weapons fire on their own — you run, jump and grab the loot.<br>Crack open chests, power up shrines, take down every boss and ride its portal out.',
  shopTitle: 'Permanent upgrades', creditsWord: 'credits',
  keys: '<b>WASD / arrows</b> move · <b>Mouse</b> camera · <b>Space</b> jump (x2) · <b>Shift</b> slide · <b>E</b> interact · <b>Esc</b> pause',
  keysTouch: '<b>Joystick</b> on the left to run · <b>swipe</b> on the right to look around · <b>JUMP</b> (x2) · <b>SLIDE</b> · <b>E</b> interact · <b>❚❚</b> pause',
  start: 'Start run',
  metaLine: 'Runs: {runs} · Wins: {wins} · Best time: {best} · Top level: {lvl} · Total kills: {kills}',
  levelUp: 'LEVEL UP', lvlTitle: 'LEVEL {n}', shrineTitle: 'SHRINE', reroll: 'Reroll',
  pause: 'Paused', sens: 'Camera sensitivity', dmgNums: 'Damage numbers', numsMerge: 'grouped', numsCrit: 'crits only', numsOff: 'off',
  autoLvl: 'Level-ups', autoManual: 'I choose', autoAuto: 'auto-pick', shake: 'Screen shake', music: 'Music', musicNote: '(shared setting, also under 🔊)',
  resume: 'Resume', quit: 'Give up',
  endTitle: 'Run over', victory: 'VICTORY', dead: 'You got disintegrated',
  dmgByT: 'Damage by source', srcItems: 'Items', statsT: 'Stats', eTime: 'Time', eLevel: 'Level', eKills: 'Kills', eDmg: 'Damage', eChests: 'Chests', eChar: 'Character', eStage: 'Stage reached',
  eCredits: '◈ +{n} credits for the shop', eUnlocked: '🔓 Unlocked: {list}', replay: 'Play again', menu: 'Menu',
  clickLock: 'Click to take back control of the camera',
  jumpBtn: 'JUMP', slideBtn: 'SLIDE',
  noGl: 'WebGL unavailable', noGlTxt: 'This game needs WebGL. Try a recent browser.',
  hudLvl: 'LV {n} · STAGE {s}', tipLvl: '{name} — level {n}', lvShort: 'Lv {n}', max: 'MAX',
  go: 'Survive. Grab the XP. Open the chests.',
  swarm: '⚠ SURROUNDED', elite: '★ AN ELITE IS COMING', revive: '✚ SECOND LIFE', trophy: 'TROPHY +{n}% DAMAGE', loaded: 'LOADED DIE +{n}% DAMAGE', blocked: 'BLOCKED', dodge: 'DODGED',
  hpGain: '+{n} HP', magnet: '🧲 Magnet!', autoPick: '▲ LV {n}: {title}',
  evoReady: '⭐ {w} can evolve: open a chest!',
  pChestFree: '[E] Open chest — free', pChest: '[E] Open chest — ◆ {n}', pChestNo: 'Chest — costs ◆ {n} (you have {g})',
  pPortal: '[E] Enter the portal — next stage', pPortalWin: '[E] Enter the portal — victory',
  pChal: '[E] Shrine of Challenge — 2 elites, one free chest', pGreed: '[E] Shrine of Greed — +50% gold, +25% enemies',
  quality: 'Graphics', qLow: 'low', qMed: 'medium', qHigh: 'high (sharpest)',
  pPedal: '[E] Stomp the {name} pedal — {fx}', pedalOn: '{name} ON — {fx}', pd: { fuzz: '+20% enemies, +15% XP', boost: '+25% enemy HP, +30% gold', echo: 'an extra elite every ~40 s, +1 luck', drive: 'enemies +10% speed and +15% damage; +20% gold and XP' },
  pShop: '[E] Neon Vendor — buy one item of three', pDup: '[E] Duplicator — copy one of your items (◆ {n})', pCurse: '[E] Cursed Shrine — summon a champion that drops a golden chest', pMagnet: '[E] Magnet Shrine — pull in every XP gem', shopT: 'NEON VENDOR', dupT: 'DUPLICATOR', leave: 'Leave', endless: 'Overtime ∞', otGo: '∞ OVERTIME — the swarm never stops. How long can you last?', otDone: '∞ Overtime: {n}', otRec: '∞ Overtime: {n} — new record!', hop: 'HOP ×{n}', banish: 'Banish', banishTip: 'Remove a new weapon, tome or blessing for this run (B)', skip: 'Skip', skipped: 'Skipped: +◆ {n}', banned: '⛔ {name} banished for this run', cantBanish: 'Only new weapons, tomes and blessings can be banished', dupOwn: 'you have {n}', dupNone: 'No item to copy yet', curseGo: '☠ A champion rises — beat it for a golden chest!', goldChest: '✨ Golden chest!', pChestGold: '[E] Open golden chest — free, epic or better',
  chalGo: '☠ Two elites incoming!', chalWin: '☠ Challenge complete: free chest at the shrine!',
  greed: '🪙 Greed ×{n}: +50% gold, +25% enemies', noGold: 'Not enough gold',
  evolved: '⭐ EVOLUTION: {w} → {e}',
  stageMsg: 'STAGE {n} — {name}', lowGrav: ' · low gravity, climb the platforms',
  bossComes: '☠ {name} INCOMING', jumpNow: 'JUMP!', hydraSpawn: 'THE HYDRA SPAWNS…', archonCall: 'THE ARCHON CALLS UPON THE VOID…',
  gravWell: 'GRAVITY WELL — RUN!', portalOpen: 'PORTAL OPEN — on to the next stage!', portalFinal: 'FINAL PORTAL — step in to win!',
  newWeapon: 'New weapon', evolvesWith: '⭐ evolves with {tome}', wLvl: '{w} → Lv {n}', slotW: 'WEAPONS', slotT: 'TOMES', stageTag: 'STAGE {s}', lvSub: 'Free slots — weapons {w} · tomes {t}', slotTake: 'TAKES SLOT {n}/{m}', slotLast: 'LAST SLOT!', synEvo: '★ EVOLVES {w}', synHasTome: '★ YOU HAVE ITS TOME', synBoost: 'BOOSTS {n} OF YOUR WEAPONS', synAll: 'BOOSTS ALL YOUR WEAPONS', synLeft: 'EVOLVES IN {n} LEVELS', synReady: '★ READY TO EVOLVE', synNeed: 'EVOLVES WITH {t}', newTome: 'New tome', evolvesW: '⭐ evolves {w}',
  purse: 'Purse', purseTxt: '+25 gold', heal: 'Heal', healTxt: 'Restores 50% HP',
  evoHint: '— evolves at Lv {n} with {tome}, then a chest',
  rar: { common: 'COMMON', rare: 'RARE', epic: 'EPIC', legend: 'LEGENDARY' },
  w: { blaster: 'Blaster', orbit: 'Satellites', pulse: 'Shockwave', arc: 'Lightning', disc: 'Disc', blade: 'Neon Blade', beam: 'Laser', mine: 'Mines', rocket: 'Missiles' },
  wd: {
    blaster: 'Fires laser bolts at the nearest enemies.',
    orbit: 'Orbs circle around you and grind down anything they touch.',
    pulse: 'A wave that knocks back and hurts everything around you.',
    arc: 'Lightning strikes random enemies and arcs to others.',
    disc: 'A boomerang disc that slices through everything, out and back.',
    blade: 'A wide blade sweep in front of you.',
    beam: 'A continuous beam that tracks the nearest enemy and pierces everything.',
    mine: 'Drops mines in your wake that blow up on contact.',
    rocket: 'Homing missiles that explode over an area.',
  },
  evo: { blaster: 'Burst Cannon', orbit: 'Saturn Ring', pulse: 'Pulsar Heart', arc: 'Tempest', disc: 'Star Saw', blade: 'Omega Blade', beam: 'Death Ray', mine: 'Minefield', rocket: 'Barrage' },
  evod: {
    blaster: '×2 damage, +2 bolts, +3 pierce',
    orbit: '×2 damage, +3 orbs, +40% radius',
    pulse: '×2 damage, +40% area, heals 1 HP per enemy hit',
    arc: '×1.8 damage, +2 bolts, +3 bounces',
    disc: '×2 damage, +2 discs, +50% speed',
    blade: '×2.5 damage, strikes front and back, +40% reach',
    beam: '×2 damage, +1 beam, +50% reach and width',
    mine: '×2 damage, +2 mines per drop, +40% blast radius',
    rocket: '×1.6 damage, +3 missiles, +30% blast radius',
  },
  up: {
    dmg: '+{n}% damage', cd: '−{n}% cooldown', count: v => `+${v.n} ${s(v.n, 'projectile', 'projectiles')}`, area: '+{n}% size',
    speed: '+{n}% speed', pierce: '+{n} pierce', chain: v => `+${v.n} ${s(v.n, 'bounce', 'bounces')}`,
  },
  tome: { power: 'Tome of Power', haste: 'Tome of Haste', agile: 'Tome of Agility', vital: 'Tome of Vitality', regen: 'Tome of Regeneration', magnet: 'Tome of Attraction', area: 'Tome of Expansion', multi: 'Tome of Multiplicity', luck: 'Tome of Luck', wisdom: 'Tome of Knowledge', crit: 'Tome of Precision', armor: 'Tome of Armor', greed: 'Tome of Greed', ruin: 'Tome of Ruin', shade: 'Tome of Shadows' },
  bless: { power: 'Blessing of Power', haste: 'Blessing of Haste', agile: 'Blessing of Agility', vital: 'Blessing of Vitality', regen: 'Blessing of Regeneration', magnet: 'Blessing of Attraction', area: 'Blessing of Expansion', multi: 'Blessing of Multiplicity', luck: 'Blessing of Luck', wisdom: 'Blessing of Knowledge', crit: 'Blessing of Precision', armor: 'Blessing of Armor', greed: 'Blessing of Greed', ruin: 'Blessing of Ruin', shade: 'Blessing of Shadows' },
  tt: {
    power: '+{n}% damage', haste: '−{n}% cooldown', agile: '+{n}% speed', vital: '+{n} max HP', regen: '+{n} HP/s', magnet: '+{n}% pickup range',
    area: '+{n}% area', multi: v => `+${v.n} ${s(v.n, 'projectile', 'projectiles')} on every weapon`, luck: '+{n} luck', wisdom: '+{n}% XP', crit: '+{n}% crit chance', armor: '+{n}% armor', greed: '+{n}% gold', ruin: '+{n}% crit damage', shade: '+{n}% dodge chance',
  },
  it: { offering: 'Offering', trophy: 'Trophy', loaded: 'Loaded Die', reliquary: 'Reliquary', crescendo: 'Crescendo', riposte: 'Riposte', chime: 'Gem Chime', spite: 'Grudge', bounty: 'Bounty Mark', boots: 'Spring Boots', clover: 'Clover', battery: 'Battery', lens: 'Lens', heart: 'Neon Heart', coin: 'Lucky Coin', fang: 'Vampire Fang', shield: 'Prism Shield', thorns: 'Thorns', cloak: 'Phase Cloak', bomb: 'Detonator', reactor: 'Reactor', crown: 'Neon Crown', wings: 'Wings', soles: 'Static Soles', burner: 'Afterburner', turbine: 'Turbine', kite: 'Sky Kite', adren: 'Adrenaline', star: 'Star Core', ember: 'Ember Trail', mirror: 'Echo Mirror', axe: 'Guillotine', frost: 'Frost Core', chrono: 'Chrono Shard', keg: 'Powder Keg', siphon: 'Siphon', midas: 'Midas Urn', key: 'Skeleton Key', clock: 'Overclock' },
  itd: {
    offering: 'Using a sanctuary or vendor heals you and blasts everything around you', trophy: 'Every boss you slay makes you stronger for the run', loaded: 'Every reroll you use makes you hit harder for the run', reliquary: 'Opening a chest sets off a shockwave', crescendo: 'Every level-up blasts everything around you', riposte: 'Dodging or blocking a hit unleashes a blast around you',
    chime: 'Every 30 gems collected sets off a shockwave', spite: 'Taking a hit blasts everything around you', bounty: 'Elites drop a shower of gems', 
    boots: '+1 air jump', clover: '+10 luck', battery: '−7% cooldown', lens: '+35% crit damage', heart: '+20 max HP, full heal',
    coin: '+30% gold picked up', fang: '8% chance to heal 2 HP on each kill', shield: 'Blocks one hit every 12 s (stacks: more often)',
    thorns: 'Deals 40 damage back to anything that hits you', cloak: '+8% dodge', bomb: '12% of enemies explode on death',
    reactor: '+1 projectile, +10% damage', crown: '+20% damage, +20% XP, +10 luck', wings: '+15% speed, +20% jump height',
    soles: 'Landing from a jump sends out a shockwave', burner: 'Air jumps blast fire around you', turbine: 'Up to +50% damage the faster you move', kite: '+25% damage while airborne', adren: '+35% damage below 40% HP', star: 'Every 34 kills (fewer when stacked) unleash a nova', ember: 'Sliding leaves burning ground', mirror: '25% of crits chain lightning to 2 enemies', axe: 'Hits finish off enemies under 10% HP', frost: '8% of hits slow the enemy', chrono: 'Getting hit slows nearby enemies', keg: 'Explosions: +25% damage, +12% size', siphon: 'Each XP gem heals 0.4 HP', midas: 'More gold drops, elites drop double', key: 'Chests cost 15% less', clock: 'After a level-up: −35% cooldown for 9 s',
  },
  ch: { glitch: 'Glitch', ronin: 'Ronin', volt: 'Volt', bastion: 'Bastion', nova: 'Nova', orbit: 'Orbit', blitz: 'Blitz', miser: 'Miser', hex: 'Hex' },
  chd: { glitch: 'Balanced. Blaster. Per level: +1% damage.', ronin: 'Neon Blade, +10% speed, slides cut through enemies. Per level: +0.6% speed.', volt: 'Lightning, +15 luck, 10% of crits chain. Per level: +1 luck.', bastion: 'Shockwave, +40 HP, +5% armor, thorns. Per level: +3 HP.', nova: 'Missiles, +15% area, stronger explosions. Per level: +1% area.', orbit: 'Laser, +1 jump, +20% magnet, +15% damage in the air. Per level: +1% magnet.', blitz: 'Disc, +15% speed, −20 HP, damage grows with speed. Per level: +0.8% speed.', miser: 'Mines, +50% gold, chests 20% cheaper. Per level: +2% gold.', hex: 'Satellites, +0.5 HP/s, gems heal, hits can slow. Per level: +0.05 HP/s.' },
  chu: { ronin: 'Kill {n} enemies in total', volt: 'Reach level 15', bastion: 'Survive 5 minutes', nova: 'Defeat the Sentinel', orbit: 'Defeat the Magma Hydra', blitz: 'Chain 5 perfect hops', miser: 'Open 50 chests in total', hex: 'Defeat a Warden' },
  st: { 0: 'THE GRID', 1: 'THE FURNACE', 2: 'THE VOID' },
  boss: { 0: 'SENTINEL', 1: 'MAGMA HYDRA', 2: 'VOID ARCHON' },
  sh: { hp: 'Plating', dmg: 'Overcharge', speed: 'Servos', magnet: 'Magnetic Field', xp: 'Memory', luck: 'Fortune', gold: 'Dividends', reroll: 'Rerolls', revive: 'Second Life' },
  shd: {
    hp: '+{n} max HP', dmg: '+{n}% damage', speed: '+{n}% speed', magnet: '+{n}% pickup range', xp: '+{n}% XP', luck: '+{n} luck', gold: '+{n}% gold',
    reroll: v => `+${v.n} ${s(v.n, 'reroll', 'rerolls')} per run`, revive: 'Revive once per run',
  },
});

const fr = pack({
  name: 'Synth Horde',
  intro: 'Trois étapes : la Grille, la Fournaise, puis le Vide en gravité réduite. Tes armes tirent seules : toi, tu cours, tu sautes, tu ramasses.<br>Ouvre les coffres, active les sanctuaires, abats chaque boss et prends son portail.',
  shopTitle: 'Boutique permanente', creditsWord: 'crédits',
  keys: '<b>ZQSD / WASD</b> bouger · <b>Souris</b> caméra · <b>Espace</b> sauter (x2) · <b>Maj</b> glisser · <b>E</b> interagir · <b>Échap</b> pause',
  keysTouch: '<b>Joystick</b> à gauche pour courir · <b>glisse</b> à droite pour la caméra · <b>SAUT</b> (x2) · <b>GLISSE</b> · <b>E</b> interagir · <b>❚❚</b> pause',
  start: 'Lancer la run',
  metaLine: 'Runs : {runs} · Victoires : {wins} · Record : {best} · Niveau max : {lvl} · Éliminations totales : {kills}',
  levelUp: 'NIVEAU SUPÉRIEUR', lvlTitle: 'NIVEAU {n}', shrineTitle: 'SANCTUAIRE', reroll: 'Relancer',
  pause: 'Pause', sens: 'Sensibilité', dmgNums: 'Chiffres de dégâts', numsMerge: 'regroupés', numsCrit: 'critiques seulement', numsOff: 'aucun',
  autoLvl: 'Montées de niveau', autoManual: 'je choisis', autoAuto: 'choix automatique', shake: 'Tremblement de l’écran', music: 'Musique', musicNote: '(réglage commun, aussi dans 🔊)',
  resume: 'Reprendre', quit: 'Abandonner',
  endTitle: 'Fin de run', victory: 'VICTOIRE', dead: 'Tu as été désintégré',
  dmgByT: 'Dégâts par source', srcItems: 'Objets', statsT: 'Stats', eTime: 'Temps', eLevel: 'Niveau', eKills: 'Éliminations', eDmg: 'Dégâts', eChests: 'Coffres', eChar: 'Personnage', eStage: 'Étape atteinte',
  eCredits: '◈ +{n} crédits pour la boutique', eUnlocked: '🔓 Débloqué : {list}', replay: 'Rejouer', menu: 'Menu',
  clickLock: 'Clique pour reprendre le contrôle de la caméra',
  jumpBtn: 'SAUT', slideBtn: 'GLISSE',
  noGl: 'WebGL indisponible', noGlTxt: 'Ce jeu a besoin de WebGL. Essaie un navigateur récent.',
  hudLvl: 'NIV {n} · ÉTAPE {s}', tipLvl: '{name} — niveau {n}', lvShort: 'Nv {n}', max: 'MAX',
  go: 'Survis. Ramasse l’XP. Ouvre les coffres.',
  swarm: '⚠ ENCERCLEMENT', elite: '★ UNE ÉLITE APPROCHE', revive: '✚ SECONDE VIE', trophy: 'TROPHÉE +{n} % DÉGÂTS', loaded: 'DÉ PIPÉ +{n} % DÉGÂTS', blocked: 'BLOQUÉ', dodge: 'ESQUIVE',
  hpGain: '+{n} PV', magnet: '🧲 Aimant !', autoPick: '▲ NIV {n} : {title}',
  evoReady: '⭐ {w} peut évoluer : ouvre un coffre !',
  pChestFree: '[E] Ouvrir le coffre — gratuit', pChest: '[E] Ouvrir le coffre — ◆ {n}', pChestNo: 'Coffre — il faut ◆ {n} (tu as {g})',
  pPortal: '[E] Entrer dans le portail — étape suivante', pPortalWin: '[E] Entrer dans le portail — victoire',
  pChal: '[E] Sanctuaire du défi — 2 élites, un coffre gratuit', pGreed: '[E] Sanctuaire d’avarice — +50 % d’or, +25 % d’ennemis',
  quality: 'Graphismes', qLow: 'bas', qMed: 'moyen', qHigh: 'élevé (le plus net)',
  pPedal: '[E] Écraser la pédale {name} — {fx}', pedalOn: '{name} ENCLENCHÉE — {fx}', pd: { fuzz: '+20 % d’ennemis, +15 % d’XP', boost: '+25 % de PV ennemis, +30 % d’or', echo: 'une élite de plus toutes les ~40 s, +1 chance', drive: 'ennemis +10 % de vitesse et +15 % de dégâts ; +20 % d’or et d’XP' },
  pShop: '[E] Marchand néon — achète un objet parmi trois', pDup: '[E] Duplicateur — copie un de tes objets (◆ {n})', pCurse: '[E] Sanctuaire maudit — invoque un champion qui lâche un coffre doré', pMagnet: '[E] Sanctuaire aimant — attire toutes les gemmes d’XP', shopT: 'MARCHAND NÉON', dupT: 'DUPLICATEUR', leave: 'Partir', endless: 'Prolongation ∞', otGo: '∞ PROLONGATION — la nuée ne s’arrête plus. Combien de temps tiendras-tu ?', otDone: '∞ Prolongation : {n}', otRec: '∞ Prolongation : {n} — nouveau record !', hop: 'REBOND ×{n}', banish: 'Bannir', banishTip: 'Retire une nouvelle arme, un tome ou une bénédiction pour la run (B)', skip: 'Passer', skipped: 'Passé : +◆ {n}', banned: '⛔ {name} banni pour cette run', cantBanish: 'Seuls les nouvelles armes, tomes et bénédictions peuvent être bannis', dupOwn: 'tu en as {n}', dupNone: 'Aucun objet à copier pour l’instant', curseGo: '☠ Un champion se lève — bats-le pour un coffre doré !', goldChest: '✨ Coffre doré !', pChestGold: '[E] Ouvrir le coffre doré — gratuit, épique ou mieux',
  chalGo: '☠ Deux élites arrivent !', chalWin: '☠ Défi réussi : coffre gratuit au sanctuaire !',
  greed: '🪙 Avarice ×{n} : +50 % d’or, +25 % d’ennemis', noGold: 'Pas assez d’or',
  evolved: '⭐ ÉVOLUTION : {w} → {e}',
  stageMsg: 'ÉTAPE {n} — {name}', lowGrav: ' · gravité réduite, grimpe sur les plateformes',
  bossComes: '☠ {name} ARRIVE', jumpNow: 'SAUTE !', hydraSpawn: 'L’HYDRE ENGENDRE…', archonCall: 'L’ARCHONTE APPELLE LE VIDE…',
  gravWell: 'PUITS DE GRAVITÉ — COURS !', portalOpen: 'PORTAIL OUVERT — vers l’étape suivante !', portalFinal: 'PORTAIL FINAL — entre pour gagner !',
  newWeapon: 'Nouvelle arme', evolvesWith: '⭐ évolue avec {tome}', wLvl: '{w} → Nv {n}', slotW: 'ARMES', slotT: 'TOMES', stageTag: 'ÉTAPE {s}', lvSub: 'Emplacements libres — armes {w} · tomes {t}', slotTake: 'EMPLACEMENT {n}/{m}', slotLast: 'DERNIER EMPLACEMENT !', synEvo: '★ FAIT ÉVOLUER {w}', synHasTome: '★ TU AS SON TOME', synBoost: 'RENFORCE {n} DE TES ARMES', synAll: 'RENFORCE TOUTES TES ARMES', synLeft: 'ÉVOLUE DANS {n} NIVEAUX', synReady: '★ PRÊTE À ÉVOLUER', synNeed: 'ÉVOLUE AVEC {t}', newTome: 'Nouveau tome', evolvesW: '⭐ fait évoluer {w}',
  purse: 'Bourse', purseTxt: '+25 or', heal: 'Soin', healTxt: 'Restaure 50 % des PV',
  evoHint: '— évolue au Nv {n} avec {tome}, puis un coffre',
  rar: { common: 'COMMUN', rare: 'RARE', epic: 'ÉPIQUE', legend: 'LÉGENDAIRE' },
  w: { blaster: 'Blaster', orbit: 'Satellites', pulse: 'Onde de choc', arc: 'Foudre', disc: 'Disque', blade: 'Lame néon', beam: 'Laser', mine: 'Mines', rocket: 'Missiles' },
  wd: {
    blaster: 'Tire des traits laser sur les ennemis les plus proches.',
    orbit: 'Des orbes tournent autour de toi et broient tout.',
    pulse: 'Une onde repousse et blesse tout ce qui t’entoure.',
    arc: 'La foudre frappe des ennemis au hasard et se propage.',
    disc: 'Un disque boomerang qui traverse tout, aller et retour.',
    blade: 'Un large coup de lame devant toi.',
    beam: 'Un rayon continu qui suit l’ennemi le plus proche et traverse tout.',
    mine: 'Sème des mines sous tes pas, qui explosent au contact.',
    rocket: 'Des missiles à tête chercheuse qui explosent en zone.',
  },
  evo: { blaster: 'Canon à rafales', orbit: 'Anneau de Saturne', pulse: 'Cœur pulsar', arc: 'Tempête', disc: 'Scie stellaire', blade: 'Lame d’Oméga', beam: 'Rayon de la mort', mine: 'Champ de mines', rocket: 'Barrage' },
  evod: {
    blaster: 'dégâts ×2, +2 traits, +3 perforations',
    orbit: 'dégâts ×2, +3 orbes, +40 % de rayon',
    pulse: 'dégâts ×2, +40 % de zone, soigne 1 PV par ennemi touché',
    arc: 'dégâts ×1,8, +2 éclairs, +3 rebonds',
    disc: 'dégâts ×2, +2 disques, +50 % de vitesse',
    blade: 'dégâts ×2,5, frappe devant et derrière, +40 % de portée',
    beam: 'dégâts ×2, +1 rayon, +50 % de portée et d’épaisseur',
    mine: 'dégâts ×2, +2 mines par salve, +40 % d’explosion',
    rocket: 'dégâts ×1,6, +3 missiles, +30 % d’explosion',
  },
  up: {
    dmg: '+{n} % dégâts', cd: '−{n} % recharge', count: v => `+${v.n} ${s(v.n, 'projectile', 'projectiles')}`, area: '+{n} % taille',
    speed: '+{n} % vitesse', pierce: v => `+${v.n} ${s(v.n, 'perforation', 'perforations')}`, chain: v => `+${v.n} ${s(v.n, 'rebond', 'rebonds')}`,
  },
  tome: { power: 'Tome de Puissance', haste: 'Tome de Célérité', agile: 'Tome d’Agilité', vital: 'Tome de Vitalité', regen: 'Tome de Régénération', magnet: 'Tome d’Attraction', area: 'Tome d’Expansion', multi: 'Tome de Multiplicité', luck: 'Tome de Chance', wisdom: 'Tome de Savoir', crit: 'Tome de Précision', armor: 'Tome d’Armure', greed: 'Tome de Cupidité', ruin: 'Tome de Ruine', shade: 'Tome des Ombres' },
  bless: { power: 'Bénédiction de Puissance', haste: 'Bénédiction de Célérité', agile: 'Bénédiction d’Agilité', vital: 'Bénédiction de Vitalité', regen: 'Bénédiction de Régénération', magnet: 'Bénédiction d’Attraction', area: 'Bénédiction d’Expansion', multi: 'Bénédiction de Multiplicité', luck: 'Bénédiction de Chance', wisdom: 'Bénédiction de Savoir', crit: 'Bénédiction de Précision', armor: 'Bénédiction d’Armure', greed: 'Bénédiction de Cupidité', ruin: 'Bénédiction de Ruine', shade: 'Bénédiction des Ombres' },
  tt: {
    power: '+{n} % dégâts', haste: '−{n} % recharge', agile: '+{n} % vitesse', vital: '+{n} PV max', regen: '+{n} PV/s', magnet: '+{n} % portée de ramassage',
    area: '+{n} % zone', multi: v => `+${v.n} ${s(v.n, 'projectile', 'projectiles')} à toutes les armes`, luck: '+{n} chance', wisdom: '+{n} % XP', crit: '+{n} % critique', armor: '+{n} % armure', greed: '+{n} % d’or', ruin: '+{n} % dégâts critiques', shade: '+{n} % d’esquive',
  },
  it: { offering: 'Offrande', trophy: 'Trophée', loaded: 'Dé pipé', reliquary: 'Reliquaire', crescendo: 'Crescendo', riposte: 'Riposte', chime: 'Carillon de gemmes', spite: 'Rancune', bounty: 'Prime de chasse', boots: 'Bottes à ressort', clover: 'Trèfle', battery: 'Batterie', lens: 'Lentille', heart: 'Cœur de néon', coin: 'Pièce porte-bonheur', fang: 'Croc de vampire', shield: 'Bouclier prismatique', thorns: 'Épines', cloak: 'Cape de phase', bomb: 'Détonateur', reactor: 'Réacteur', crown: 'Couronne néon', wings: 'Ailes', soles: 'Semelles statiques', burner: 'Postcombustion', turbine: 'Turbine', kite: 'Cerf-volant', adren: 'Adrénaline', star: 'Cœur d’étoile', ember: 'Traînée de braises', mirror: 'Miroir d’écho', axe: 'Guillotine', frost: 'Cœur de givre', chrono: 'Éclat chrono', keg: 'Baril de poudre', siphon: 'Siphon', midas: 'Urne de Midas', key: 'Passe-partout', clock: 'Surcadence' },
  itd: {
    offering: 'Utiliser un sanctuaire ou un marchand te soigne et souffle tout autour de toi', trophy: 'Chaque boss abattu te rend plus fort pour la run', loaded: 'Chaque relance utilisée te fait frapper plus fort pour la run', reliquary: 'Ouvrir un coffre déclenche une onde de choc', crescendo: 'Chaque niveau gagné souffle tout autour de toi', riposte: 'Esquiver ou bloquer un coup déchaîne une explosion autour de toi',
    chime: 'Toutes les 30 gemmes ramassées, une onde de choc', spite: 'Encaisser un coup souffle tout autour de toi', bounty: 'Les élites laissent une gerbe de gemmes', 
    boots: '+1 saut en l’air', clover: '+10 chance', battery: '−7 % recharge', lens: '+35 % dégâts critiques', heart: '+20 PV max, soin complet',
    coin: '+30 % or ramassé', fang: '8 % de chance de soigner 2 PV par élimination', shield: 'Bloque un coup toutes les 12 s (cumul : plus souvent)',
    thorns: 'Renvoie 40 dégâts à qui te touche', cloak: '+8 % d’esquive', bomb: '12 % des ennemis explosent en mourant',
    reactor: '+1 projectile, +10 % dégâts', crown: '+20 % dégâts, +20 % XP, +10 chance', wings: '+15 % vitesse, +20 % hauteur de saut',
    soles: 'Retomber d’un saut libère une onde de choc', burner: 'Les sauts en l’air soufflent du feu autour de toi', turbine: 'Jusqu’à +50 % de dégâts plus tu vas vite', kite: '+25 % de dégâts en l’air', adren: '+35 % de dégâts sous 40 % de PV', star: 'Tous les 34 kills (moins si cumulé), une nova', ember: 'La glissade laisse le sol en feu', mirror: '25 % des crits rebondissent en éclair sur 2 ennemis', axe: 'Les coups achèvent les ennemis sous 10 % de PV', frost: '8 % des coups ralentissent l’ennemi', chrono: 'Un coup reçu ralentit les ennemis proches', keg: 'Explosions : +25 % de dégâts, +12 % de taille', siphon: 'Chaque gemme d’XP soigne 0,4 PV', midas: 'Plus d’or, les élites en lâchent le double', key: 'Les coffres coûtent 15 % de moins', clock: 'Après un niveau : −35 % de recharge pendant 9 s',
  },
  ch: { glitch: 'Glitch', ronin: 'Ronin', volt: 'Volt', bastion: 'Bastion', nova: 'Nova', orbit: 'Orbite', blitz: 'Blitz', miser: 'Avare', hex: 'Hex' },
  chd: { glitch: 'Équilibré. Blaster. Par niveau : +1 % dégâts.', ronin: 'Lame néon, +10 % vitesse, la glissade tranche. Par niveau : +0,6 % vitesse.', volt: 'Foudre, +15 chance, 10 % des crits rebondissent. Par niveau : +1 chance.', bastion: 'Onde de choc, +40 PV, +5 % armure, épines. Par niveau : +3 PV.', nova: 'Missiles, +15 % zone, explosions renforcées. Par niveau : +1 % zone.', orbit: 'Laser, +1 saut, +20 % aimant, +15 % dégâts en l’air. Par niveau : +1 % aimant.', blitz: 'Disque, +15 % vitesse, −20 PV, dégâts selon la vitesse. Par niveau : +0,8 % vitesse.', miser: 'Mines, +50 % or, coffres 20 % moins chers. Par niveau : +2 % or.', hex: 'Satellites, +0,5 PV/s, les gemmes soignent, coups ralentissants. Par niveau : +0,05 PV/s.' },
  chu: { ronin: 'Tuer {n} ennemis au total', volt: 'Atteindre le niveau 15', bastion: 'Survivre 5 minutes', nova: 'Vaincre la Sentinelle', orbit: 'Vaincre l’Hydre de magma', blitz: 'Enchaîner 5 rebonds parfaits', miser: 'Ouvrir 50 coffres au total', hex: 'Vaincre un Gardien' },
  st: { 0: 'LA GRILLE', 1: 'LA FOURNAISE', 2: 'LE VIDE' },
  boss: { 0: 'SENTINELLE', 1: 'HYDRE DE MAGMA', 2: 'ARCHONTE DU VIDE' },
  sh: { hp: 'Blindage', dmg: 'Surcharge', speed: 'Servomoteurs', magnet: 'Champ magnétique', xp: 'Mémoire', luck: 'Fortune', gold: 'Dividendes', reroll: 'Relances', revive: 'Seconde vie' },
  shd: {
    hp: '+{n} PV max', dmg: '+{n} % dégâts', speed: '+{n} % vitesse', magnet: '+{n} % ramassage', xp: '+{n} % XP', luck: '+{n} chance', gold: '+{n} % or',
    reroll: v => `+${v.n} ${s(v.n, 'relance', 'relances')} par run`, revive: 'Ressuscite une fois par run',
  },
});

const es = pack({
  name: 'Synth Horde',
  intro: 'Tres fases: la Retícula, el Horno y, por último, el Vacío con gravedad reducida. Tus armas disparan solas: tú corres, saltas y recoges el botín.<br>Abre cofres, activa santuarios, derrota a cada jefe y cruza su portal.',
  shopTitle: 'Mejoras permanentes', creditsWord: 'créditos',
  keys: '<b>WASD / flechas</b> moverse · <b>Ratón</b> cámara · <b>Espacio</b> saltar (x2) · <b>Mayús</b> barrida · <b>E</b> interactuar · <b>Esc</b> pausa',
  keysTouch: '<b>Joystick</b> a la izquierda para correr · <b>desliza</b> a la derecha para la cámara · <b>SALTO</b> (x2) · <b>BARRIDA</b> · <b>E</b> interactuar · <b>❚❚</b> pausa',
  start: 'Empezar partida',
  metaLine: 'Partidas: {runs} · Victorias: {wins} · Récord: {best} · Nivel máx.: {lvl} · Bajas totales: {kills}',
  levelUp: 'SUBIDA DE NIVEL', lvlTitle: 'NIVEL {n}', shrineTitle: 'SANTUARIO', reroll: 'Volver a tirar',
  pause: 'Pausa', sens: 'Sensibilidad', dmgNums: 'Números de daño', numsMerge: 'agrupados', numsCrit: 'solo críticos', numsOff: 'ninguno',
  autoLvl: 'Subidas de nivel', autoManual: 'elijo yo', autoAuto: 'elección automática', shake: 'Temblor de pantalla', music: 'Música', musicNote: '(ajuste común, también en 🔊)',
  resume: 'Continuar', quit: 'Abandonar',
  endTitle: 'Fin de la partida', victory: '¡VICTORIA!', dead: 'Te han desintegrado',
  dmgByT: 'Daño por fuente', srcItems: 'Objetos', statsT: 'Estadísticas', eTime: 'Tiempo', eLevel: 'Nivel', eKills: 'Bajas', eDmg: 'Daño', eChests: 'Cofres', eChar: 'Personaje', eStage: 'Fase',
  eCredits: '◈ +{n} créditos para la tienda', eUnlocked: '🔓 Desbloqueado: {list}', replay: 'Jugar otra vez', menu: 'Menú',
  clickLock: 'Haz clic para recuperar el control de la cámara',
  jumpBtn: 'SALTO', slideBtn: 'BARRIDA',
  noGl: 'WebGL no disponible', noGlTxt: 'Este juego necesita WebGL. Prueba con un navegador reciente.',
  hudLvl: 'NV {n} · FASE {s}', tipLvl: '{name} — nivel {n}', lvShort: 'Nv {n}', max: 'MÁX',
  go: 'Sobrevive. Recoge la XP. Abre los cofres.',
  swarm: '⚠ ¡TE RODEAN!', elite: '★ SE ACERCA UNA ÉLITE', revive: '✚ SEGUNDA VIDA', trophy: 'TROFEO +{n} % DAÑO', loaded: 'DADO TRUCADO +{n} % DAÑO', blocked: 'BLOQUEADO', dodge: 'ESQUIVA',
  hpGain: '+{n} PV', magnet: '🧲 ¡Imán!', autoPick: '▲ NV {n}: {title}',
  evoReady: '⭐ {w} puede evolucionar: ¡abre un cofre!',
  pChestFree: '[E] Abrir el cofre — gratis', pChest: '[E] Abrir el cofre — ◆ {n}', pChestNo: 'Cofre — cuesta ◆ {n} (tienes {g})',
  pPortal: '[E] Entrar en el portal — siguiente fase', pPortalWin: '[E] Entrar en el portal — victoria',
  pChal: '[E] Santuario del desafío — 2 élites, un cofre gratis', pGreed: '[E] Santuario de la codicia — +50 % de oro, +25 % de enemigos',
  quality: 'Gráficos', qLow: 'bajo', qMed: 'medio', qHigh: 'alto (más nítido)',
  pPedal: '[E] Pisar el pedal {name} — {fx}', pedalOn: '{name} ACTIVADO — {fx}', pd: { fuzz: '+20 % de enemigos, +15 % de XP', boost: '+25 % de PV enemigos, +30 % de oro', echo: 'una élite más cada ~40 s, +1 suerte', drive: 'enemigos +10 % de velocidad y +15 % de daño; +20 % de oro y XP' },
  pShop: '[E] Mercader neón — compra un objeto de tres', pDup: '[E] Duplicador — copia uno de tus objetos (◆ {n})', pCurse: '[E] Santuario maldito — invoca a un campeón que suelta un cofre dorado', pMagnet: '[E] Santuario imán — atrae todas las gemas de XP', shopT: 'MERCADER NEÓN', dupT: 'DUPLICADOR', leave: 'Salir', endless: 'Prórroga ∞', otGo: '∞ PRÓRROGA — el enjambre no para. ¿Cuánto aguantarás?', otDone: '∞ Prórroga: {n}', otRec: '∞ Prórroga: {n} — ¡nuevo récord!', hop: 'SALTO ×{n}', banish: 'Desterrar', banishTip: 'Quita un arma nueva, un tomo o una bendición durante la partida (B)', skip: 'Saltar', skipped: 'Saltado: +◆ {n}', banned: '⛔ {name} desterrado en esta partida', cantBanish: 'Solo se pueden desterrar armas nuevas, tomos y bendiciones', dupOwn: 'tienes {n}', dupNone: 'Aún no tienes objetos que copiar', curseGo: '☠ Surge un campeón: ¡derrótalo y gana un cofre dorado!', goldChest: '✨ ¡Cofre dorado!', pChestGold: '[E] Abrir el cofre dorado — gratis, épico o mejor',
  chalGo: '☠ ¡Llegan dos élites!', chalWin: '☠ Desafío superado: ¡cofre gratis en el santuario!',
  greed: '🪙 Codicia ×{n}: +50 % de oro, +25 % de enemigos', noGold: 'No tienes suficiente oro',
  evolved: '⭐ EVOLUCIÓN: {w} → {e}',
  stageMsg: 'FASE {n} — {name}', lowGrav: ' · gravedad reducida, sube a las plataformas',
  bossComes: '☠ {name} SE ACERCA', jumpNow: '¡SALTA!', hydraSpawn: 'LA HIDRA ENGENDRA…', archonCall: 'EL ARCONTE INVOCA AL VACÍO…',
  gravWell: 'POZO DE GRAVEDAD — ¡CORRE!', portalOpen: 'PORTAL ABIERTO — ¡a la siguiente fase!', portalFinal: 'PORTAL FINAL — ¡entra para ganar!',
  newWeapon: 'Arma nueva', evolvesWith: '⭐ evoluciona con {tome}', wLvl: '{w} → Nv {n}', slotW: 'ARMAS', slotT: 'TOMOS', stageTag: 'FASE {s}', lvSub: 'Huecos libres — armas {w} · tomos {t}', slotTake: 'HUECO {n}/{m}', slotLast: '¡ÚLTIMO HUECO!', synEvo: '★ EVOLUCIONA {w}', synHasTome: '★ YA TIENES SU TOMO', synBoost: 'MEJORA {n} DE TUS ARMAS', synAll: 'MEJORA TODAS TUS ARMAS', synLeft: 'EVOLUCIONA EN {n} NIVELES', synReady: '★ LISTA PARA EVOLUCIONAR', synNeed: 'EVOLUCIONA CON {t}', newTome: 'Tomo nuevo', evolvesW: '⭐ hace evolucionar: {w}',
  purse: 'Bolsa', purseTxt: '+25 de oro', heal: 'Curación', healTxt: 'Restaura el 50 % de los PV',
  evoHint: '— evoluciona en el Nv {n} con {tome} y luego un cofre',
  rar: { common: 'COMÚN', rare: 'RARO', epic: 'ÉPICO', legend: 'LEGENDARIO' },
  w: { blaster: 'Bláster', orbit: 'Satélites', pulse: 'Onda expansiva', arc: 'Rayo', disc: 'Disco', blade: 'Hoja de neón', beam: 'Láser', mine: 'Minas', rocket: 'Misiles' },
  wd: {
    blaster: 'Dispara rayos láser a los enemigos más cercanos.',
    orbit: 'Orbes que giran a tu alrededor y lo trituran todo.',
    pulse: 'Una onda que repele y hiere a todo lo que te rodea.',
    arc: 'Los rayos caen sobre enemigos al azar y saltan a otros.',
    disc: 'Un disco bumerán que lo atraviesa todo, a la ida y a la vuelta.',
    blade: 'Un amplio tajo frente a ti.',
    beam: 'Un rayo continuo que sigue al enemigo más cercano y lo atraviesa todo.',
    mine: 'Siembra minas a tu paso que estallan al contacto.',
    rocket: 'Misiles teledirigidos que explotan en área.',
  },
  evo: { blaster: 'Cañón de ráfagas', orbit: 'Anillo de Saturno', pulse: 'Corazón púlsar', arc: 'Tempestad', disc: 'Sierra estelar', blade: 'Hoja Omega', beam: 'Rayo de la muerte', mine: 'Campo de minas', rocket: 'Bombardeo' },
  evod: {
    blaster: 'daño ×2, +2 rayos, +3 perforaciones',
    orbit: 'daño ×2, +3 orbes, +40 % de radio',
    pulse: 'daño ×2, +40 % de área, cura 1 PV por enemigo alcanzado',
    arc: 'daño ×1,8, +2 rayos, +3 rebotes',
    disc: 'daño ×2, +2 discos, +50 % de velocidad',
    blade: 'daño ×2,5, golpea delante y detrás, +40 % de alcance',
    beam: 'daño ×2, +1 rayo, +50 % de alcance y grosor',
    mine: 'daño ×2, +2 minas por tanda, +40 % de explosión',
    rocket: 'daño ×1,6, +3 misiles, +30 % de explosión',
  },
  up: {
    dmg: '+{n} % de daño', cd: '−{n} % de recarga', count: v => `+${v.n} ${s(v.n, 'proyectil', 'proyectiles')}`, area: '+{n} % de tamaño',
    speed: '+{n} % de velocidad', pierce: v => `+${v.n} ${s(v.n, 'perforación', 'perforaciones')}`, chain: v => `+${v.n} ${s(v.n, 'rebote', 'rebotes')}`,
  },
  tome: { power: 'Tomo de Poder', haste: 'Tomo de Celeridad', agile: 'Tomo de Agilidad', vital: 'Tomo de Vitalidad', regen: 'Tomo de Regeneración', magnet: 'Tomo de Atracción', area: 'Tomo de Expansión', multi: 'Tomo de Multiplicidad', luck: 'Tomo de Suerte', wisdom: 'Tomo de Sabiduría', crit: 'Tomo de Precisión', armor: 'Tomo de Armadura', greed: 'Tomo de Codicia', ruin: 'Tomo de Ruina', shade: 'Tomo de las Sombras' },
  bless: { power: 'Bendición de Poder', haste: 'Bendición de Celeridad', agile: 'Bendición de Agilidad', vital: 'Bendición de Vitalidad', regen: 'Bendición de Regeneración', magnet: 'Bendición de Atracción', area: 'Bendición de Expansión', multi: 'Bendición de Multiplicidad', luck: 'Bendición de Suerte', wisdom: 'Bendición de Sabiduría', crit: 'Bendición de Precisión', armor: 'Bendición de Armadura', greed: 'Bendición de Codicia', ruin: 'Bendición de Ruina', shade: 'Bendición de las Sombras' },
  tt: {
    power: '+{n} % de daño', haste: '−{n} % de recarga', agile: '+{n} % de velocidad', vital: '+{n} PV máx.', regen: '+{n} PV/s', magnet: '+{n} % de alcance de recogida',
    area: '+{n} % de área', multi: v => `+${v.n} ${s(v.n, 'proyectil', 'proyectiles')} en todas las armas`, luck: '+{n} de suerte', wisdom: '+{n} % de XP', crit: '+{n} % de crítico', armor: '+{n} % de armadura', greed: '+{n} % de oro', ruin: '+{n} % de daño crítico', shade: '+{n} % de esquiva',
  },
  it: { offering: 'Ofrenda', trophy: 'Trofeo', loaded: 'Dado trucado', reliquary: 'Relicario', crescendo: 'Crescendo', riposte: 'Réplica', chime: 'Carillón de gemas', spite: 'Rencor', bounty: 'Marca de recompensa', boots: 'Botas de muelle', clover: 'Trébol', battery: 'Batería', lens: 'Lente', heart: 'Corazón de neón', coin: 'Moneda de la suerte', fang: 'Colmillo de vampiro', shield: 'Escudo prismático', thorns: 'Espinas', cloak: 'Capa de fase', bomb: 'Detonador', reactor: 'Reactor', crown: 'Corona de neón', wings: 'Alas', soles: 'Suelas estáticas', burner: 'Postcombustión', turbine: 'Turbina', kite: 'Cometa', adren: 'Adrenalina', star: 'Núcleo estelar', ember: 'Estela de brasas', mirror: 'Espejo de eco', axe: 'Guillotina', frost: 'Núcleo de escarcha', chrono: 'Fragmento crono', keg: 'Barril de pólvora', siphon: 'Sifón', midas: 'Urna de Midas', key: 'Llave maestra', clock: 'Sobremarcha' },
  itd: {
    offering: 'Usar un santuario o un mercader te cura y lo vuela todo a tu alrededor', trophy: 'Cada jefe que abates te hace más fuerte durante la partida', loaded: 'Cada relanzamiento que usas te hace golpear más fuerte durante la partida', reliquary: 'Abrir un cofre lanza una onda expansiva', crescendo: 'Cada nivel que subes lo vuela todo a tu alrededor', riposte: 'Esquivar o bloquear un golpe desata una explosión a tu alrededor',
    chime: 'Cada 30 gemas recogidas lanzas una onda expansiva', spite: 'Recibir un golpe lo vuela todo a tu alrededor', bounty: 'Las élites sueltan una lluvia de gemas', 
    boots: '+1 salto en el aire', clover: '+10 de suerte', battery: '−7 % de recarga', lens: '+35 % de daño crítico', heart: '+20 PV máx., curación completa',
    coin: '+30 % de oro recogido', fang: '8 % de probabilidad de curar 2 PV por baja', shield: 'Bloquea un golpe cada 12 s (acumulable: más a menudo)',
    thorns: 'Devuelve 40 de daño a quien te golpee', cloak: '+8 % de esquiva', bomb: 'El 12 % de los enemigos explota al morir',
    reactor: '+1 proyectil, +10 % de daño', crown: '+20 % de daño, +20 % de XP, +10 de suerte', wings: '+15 % de velocidad, +20 % de altura de salto',
    soles: 'Al caer de un salto lanzas una onda expansiva', burner: 'Los saltos en el aire lanzan fuego a tu alrededor', turbine: 'Hasta +50 % de daño cuanto más rápido vas', kite: '+25 % de daño en el aire', adren: '+35 % de daño por debajo del 40 % de vida', star: 'Cada 34 bajas (menos si se acumula), una nova', ember: 'Al deslizarte dejas el suelo en llamas', mirror: 'El 25 % de los críticos rebota como rayo a 2 enemigos', axe: 'Los golpes rematan a enemigos con menos del 10 % de vida', frost: 'El 8 % de los golpes ralentiza al enemigo', chrono: 'Recibir un golpe ralentiza a los enemigos cercanos', keg: 'Explosiones: +25 % de daño, +12 % de tamaño', siphon: 'Cada gema de XP cura 0,4 de vida', midas: 'Más oro; las élites sueltan el doble', key: 'Los cofres cuestan un 15 % menos', clock: 'Tras subir de nivel: −35 % de recarga durante 9 s',
  },
  ch: { glitch: 'Glitch', ronin: 'Ronin', volt: 'Volt', bastion: 'Bastión', nova: 'Nova', orbit: 'Órbita', blitz: 'Blitz', miser: 'Avaro', hex: 'Hex' },
  chd: { glitch: 'Equilibrado. Bláster. Por nivel: +1 % de daño.', ronin: 'Hoja de neón, +10 % de velocidad, el deslizamiento corta. Por nivel: +0,6 % de velocidad.', volt: 'Rayo, +15 de suerte, el 10 % de los críticos rebota. Por nivel: +1 de suerte.', bastion: 'Onda expansiva, +40 PV, +5 % de armadura, espinas. Por nivel: +3 PV.', nova: 'Misiles, +15 % de área, explosiones más fuertes. Por nivel: +1 % de área.', orbit: 'Láser, +1 salto, +20 % de imán, +15 % de daño en el aire. Por nivel: +1 % de imán.', blitz: 'Disco, +15 % de velocidad, −20 PV, daño según la velocidad. Por nivel: +0,8 % de velocidad.', miser: 'Minas, +50 % de oro, cofres un 20 % más baratos. Por nivel: +2 % de oro.', hex: 'Satélites, +0,5 PV/s, las gemas curan, golpes que ralentizan. Por nivel: +0,05 PV/s.' },
  chu: { ronin: 'Elimina {n} enemigos en total', volt: 'Alcanza el nivel 15', bastion: 'Sobrevive 5 minutos', nova: 'Derrota al Centinela', orbit: 'Derrota a la Hidra de magma', blitz: 'Encadena 5 saltos perfectos', miser: 'Abre 50 cofres en total', hex: 'Derrota a un Guardián' },
  st: { 0: 'LA RETÍCULA', 1: 'EL HORNO', 2: 'EL VACÍO' },
  boss: { 0: 'CENTINELA', 1: 'HIDRA DE MAGMA', 2: 'ARCONTE DEL VACÍO' },
  sh: { hp: 'Blindaje', dmg: 'Sobrecarga', speed: 'Servomotores', magnet: 'Campo magnético', xp: 'Memoria', luck: 'Fortuna', gold: 'Dividendos', reroll: 'Tiradas', revive: 'Segunda vida' },
  shd: {
    hp: '+{n} PV máx.', dmg: '+{n} % de daño', speed: '+{n} % de velocidad', magnet: '+{n} % de recogida', xp: '+{n} % de XP', luck: '+{n} de suerte', gold: '+{n} % de oro',
    reroll: v => `+${v.n} ${s(v.n, 'tirada', 'tiradas')} por partida`, revive: 'Resucita una vez por partida',
  },
});

const de = pack({
  name: 'Synth Horde',
  intro: 'Drei Etappen: das Raster, der Hochofen und zuletzt die Leere mit geringer Schwerkraft. Deine Waffen feuern von selbst – du rennst, springst und sammelst ein.<br>Öffne Truhen, aktiviere Schreine, besiege jeden Boss und nimm sein Portal.',
  shopTitle: 'Dauerhafte Upgrades', creditsWord: 'Credits',
  keys: '<b>WASD / Pfeiltasten</b> bewegen · <b>Maus</b> Kamera · <b>Leertaste</b> springen (x2) · <b>Umschalt</b> rutschen · <b>E</b> interagieren · <b>Esc</b> Pause',
  keysTouch: '<b>Joystick</b> links zum Laufen · <b>wischen</b> rechts für die Kamera · <b>SPRUNG</b> (x2) · <b>RUTSCHEN</b> · <b>E</b> interagieren · <b>❚❚</b> Pause',
  start: 'Run starten',
  metaLine: 'Runs: {runs} · Siege: {wins} · Bestzeit: {best} · Höchstes Level: {lvl} · Kills gesamt: {kills}',
  levelUp: 'LEVEL-UP', lvlTitle: 'LEVEL {n}', shrineTitle: 'SCHREIN', reroll: 'Neu würfeln',
  pause: 'Pause', sens: 'Empfindlichkeit', dmgNums: 'Schadenszahlen', numsMerge: 'zusammengefasst', numsCrit: 'nur kritische', numsOff: 'keine',
  autoLvl: 'Level-ups', autoManual: 'selbst wählen', autoAuto: 'automatisch', shake: 'Bildschirmwackeln', music: 'Musik', musicNote: '(gemeinsame Einstellung, auch unter 🔊)',
  resume: 'Weiter', quit: 'Aufgeben',
  endTitle: 'Run beendet', victory: 'SIEG', dead: 'Du wurdest desintegriert',
  dmgByT: 'Schaden nach Quelle', srcItems: 'Gegenstände', statsT: 'Werte', eTime: 'Zeit', eLevel: 'Level', eKills: 'Kills', eDmg: 'Schaden', eChests: 'Truhen', eChar: 'Figur', eStage: 'Etappe',
  eCredits: '◈ +{n} Credits für den Shop', eUnlocked: '🔓 Freigeschaltet: {list}', replay: 'Nochmal', menu: 'Menü',
  clickLock: 'Klicke, um die Kamera wieder zu steuern',
  jumpBtn: 'SPRUNG', slideBtn: 'RUTSCHEN',
  noGl: 'WebGL nicht verfügbar', noGlTxt: 'Dieses Spiel braucht WebGL. Probier einen aktuellen Browser.',
  hudLvl: 'LV {n} · ETAPPE {s}', tipLvl: '{name} — Level {n}', lvShort: 'Lv {n}', max: 'MAX',
  go: 'Überlebe. Sammle XP. Öffne die Truhen.',
  swarm: '⚠ UMZINGELT', elite: '★ EIN ELITEGEGNER NAHT', revive: '✚ ZWEITES LEBEN', trophy: 'TROPHÄE +{n} % SCHADEN', loaded: 'GEZINKTER WÜRFEL +{n} % SCHADEN', blocked: 'GEBLOCKT', dodge: 'AUSGEWICHEN',
  hpGain: '+{n} LP', magnet: '🧲 Magnet!', autoPick: '▲ LV {n}: {title}',
  evoReady: '⭐ {w} kann sich entwickeln: Öffne eine Truhe!',
  pChestFree: '[E] Truhe öffnen — gratis', pChest: '[E] Truhe öffnen — ◆ {n}', pChestNo: 'Truhe — kostet ◆ {n} (du hast {g})',
  pPortal: '[E] Portal betreten — nächste Etappe', pPortalWin: '[E] Portal betreten — Sieg',
  pChal: '[E] Schrein der Prüfung — 2 Elitegegner, eine Gratistruhe', pGreed: '[E] Schrein der Gier — +50 % Gold, +25 % Gegner',
  quality: 'Grafik', qLow: 'niedrig', qMed: 'mittel', qHigh: 'hoch (am schärfsten)',
  pPedal: '[E] {name}-Pedal treten — {fx}', pedalOn: '{name} AN — {fx}', pd: { fuzz: '+20 % Gegner, +15 % EP', boost: '+25 % Gegner-LP, +30 % Gold', echo: 'alle ~40 s ein zusätzlicher Elitegegner, +1 Glück', drive: 'Gegner +10 % Tempo und +15 % Schaden; +20 % Gold und EP' },
  pShop: '[E] Neon-Händler — kaufe einen von drei Gegenständen', pDup: '[E] Duplikator — kopiere einen deiner Gegenstände (◆ {n})', pCurse: '[E] Verfluchter Schrein — ruft einen Champion, der eine goldene Truhe fallen lässt', pMagnet: '[E] Magnetschrein — zieht alle EP-Edelsteine an', shopT: 'NEON-HÄNDLER', dupT: 'DUPLIKATOR', leave: 'Gehen', endless: 'Verlängerung ∞', otGo: '∞ VERLÄNGERUNG — der Schwarm hört nie auf. Wie lange hältst du durch?', otDone: '∞ Verlängerung: {n}', otRec: '∞ Verlängerung: {n} — neuer Rekord!', hop: 'HOPS ×{n}', banish: 'Verbannen', banishTip: 'Entfernt eine neue Waffe, einen Band oder Segen für diesen Lauf (B)', skip: 'Überspringen', skipped: 'Übersprungen: +◆ {n}', banned: '⛔ {name} für diesen Lauf verbannt', cantBanish: 'Nur neue Waffen, Bände und Segen können verbannt werden', dupOwn: 'du hast {n}', dupNone: 'Noch kein Gegenstand zum Kopieren', curseGo: '☠ Ein Champion erhebt sich — besiege ihn für eine goldene Truhe!', goldChest: '✨ Goldene Truhe!', pChestGold: '[E] Goldene Truhe öffnen — gratis, episch oder besser',
  chalGo: '☠ Zwei Elitegegner kommen!', chalWin: '☠ Prüfung bestanden: Gratistruhe am Schrein!',
  greed: '🪙 Gier ×{n}: +50 % Gold, +25 % Gegner', noGold: 'Nicht genug Gold',
  evolved: '⭐ ENTWICKLUNG: {w} → {e}',
  stageMsg: 'ETAPPE {n} — {name}', lowGrav: ' · geringe Schwerkraft, klettere auf die Plattformen',
  bossComes: '☠ {name} NAHT', jumpNow: 'SPRING!', hydraSpawn: 'DIE HYDRA BRÜTET…', archonCall: 'DER ARCHON RUFT DIE LEERE…',
  gravWell: 'SCHWERKRAFTSOG — LAUF!', portalOpen: 'PORTAL OFFEN — auf zur nächsten Etappe!', portalFinal: 'LETZTES PORTAL — tritt ein und siege!',
  newWeapon: 'Neue Waffe', evolvesWith: '⭐ entwickelt sich mit: {tome}', wLvl: '{w} → Lv {n}', slotW: 'WAFFEN', slotT: 'BÜCHER', stageTag: 'ETAPPE {s}', lvSub: 'Freie Plätze — Waffen {w} · Bücher {t}', slotTake: 'PLATZ {n}/{m}', slotLast: 'LETZTER PLATZ!', synEvo: '★ ENTWICKELT {w}', synHasTome: '★ DU HAST SEIN BUCH', synBoost: 'STÄRKT {n} DEINER WAFFEN', synAll: 'STÄRKT ALLE DEINE WAFFEN', synLeft: 'ENTWICKLUNG IN {n} STUFEN', synReady: '★ BEREIT ZUR ENTWICKLUNG', synNeed: 'ENTWICKELT SICH MIT {t}', newTome: 'Neues Buch', evolvesW: '⭐ entwickelt: {w}',
  purse: 'Geldbeutel', purseTxt: '+25 Gold', heal: 'Heilung', healTxt: 'Stellt 50 % der LP wieder her',
  evoHint: '— entwickelt sich ab Lv {n} mit {tome}, dann eine Truhe',
  rar: { common: 'GEWÖHNLICH', rare: 'SELTEN', epic: 'EPISCH', legend: 'LEGENDÄR' },
  w: { blaster: 'Blaster', orbit: 'Satelliten', pulse: 'Schockwelle', arc: 'Blitz', disc: 'Diskus', blade: 'Neonklinge', beam: 'Laser', mine: 'Minen', rocket: 'Raketen' },
  wd: {
    blaster: 'Feuert Laserstrahlen auf die nächsten Gegner.',
    orbit: 'Kugeln kreisen um dich und zermalmen alles.',
    pulse: 'Eine Welle, die alles um dich herum zurückstößt und verletzt.',
    arc: 'Blitze schlagen in zufällige Gegner ein und springen über.',
    disc: 'Ein Bumerang-Diskus, der hin und zurück alles durchschneidet.',
    blade: 'Ein weiter Klingenhieb vor dir.',
    beam: 'Ein Dauerstrahl, der dem nächsten Gegner folgt und alles durchdringt.',
    mine: 'Legt Minen auf deinen Weg, die bei Kontakt explodieren.',
    rocket: 'Zielsuchende Raketen mit Flächenexplosion.',
  },
  evo: { blaster: 'Salvenkanone', orbit: 'Saturnring', pulse: 'Pulsarherz', arc: 'Sturm', disc: 'Sternensäge', blade: 'Omega-Klinge', beam: 'Todesstrahl', mine: 'Minenfeld', rocket: 'Sperrfeuer' },
  evod: {
    blaster: 'Schaden ×2, +2 Strahlen, +3 Durchschlag',
    orbit: 'Schaden ×2, +3 Kugeln, +40 % Radius',
    pulse: 'Schaden ×2, +40 % Fläche, heilt 1 LP pro getroffenem Gegner',
    arc: 'Schaden ×1,8, +2 Blitze, +3 Sprünge',
    disc: 'Schaden ×2, +2 Disken, +50 % Tempo',
    blade: 'Schaden ×2,5, trifft vorn und hinten, +40 % Reichweite',
    beam: 'Schaden ×2, +1 Strahl, +50 % Reichweite und Breite',
    mine: 'Schaden ×2, +2 Minen pro Salve, +40 % Explosion',
    rocket: 'Schaden ×1,6, +3 Raketen, +30 % Explosion',
  },
  up: {
    dmg: '+{n} % Schaden', cd: '−{n} % Abklingzeit', count: v => `+${v.n} ${s(v.n, 'Projektil', 'Projektile')}`, area: '+{n} % Größe',
    speed: '+{n} % Tempo', pierce: '+{n} Durchschlag', chain: v => `+${v.n} ${s(v.n, 'Sprung', 'Sprünge')}`,
  },
  tome: { power: 'Buch der Macht', haste: 'Buch der Eile', agile: 'Buch der Gewandtheit', vital: 'Buch der Vitalität', regen: 'Buch der Regeneration', magnet: 'Buch der Anziehung', area: 'Buch der Ausdehnung', multi: 'Buch der Vielfalt', luck: 'Buch des Glücks', wisdom: 'Buch des Wissens', crit: 'Buch der Präzision', armor: 'Buch der Rüstung', greed: 'Buch der Gier', ruin: 'Buch des Verderbens', shade: 'Buch der Schatten' },
  bless: { power: 'Segen der Macht', haste: 'Segen der Eile', agile: 'Segen der Gewandtheit', vital: 'Segen der Vitalität', regen: 'Segen der Regeneration', magnet: 'Segen der Anziehung', area: 'Segen der Ausdehnung', multi: 'Segen der Vielfalt', luck: 'Segen des Glücks', wisdom: 'Segen des Wissens', crit: 'Segen der Präzision', armor: 'Segen der Rüstung', greed: 'Segen der Gier', ruin: 'Segen des Verderbens', shade: 'Segen der Schatten' },
  tt: {
    power: '+{n} % Schaden', haste: '−{n} % Abklingzeit', agile: '+{n} % Tempo', vital: '+{n} max. LP', regen: '+{n} LP/s', magnet: '+{n} % Sammelradius',
    area: '+{n} % Fläche', multi: v => `+${v.n} ${s(v.n, 'Projektil', 'Projektile')} für alle Waffen`, luck: '+{n} Glück', wisdom: '+{n} % XP', crit: '+{n} % Krit-Chance', armor: '+{n} % Rüstung', greed: '+{n} % Gold', ruin: '+{n} % Krit-Schaden', shade: '+{n} % Ausweichchance',
  },
  it: { offering: 'Opfergabe', trophy: 'Trophäe', loaded: 'Gezinkter Würfel', reliquary: 'Reliquiar', crescendo: 'Crescendo', riposte: 'Konter', chime: 'Edelsteinglocke', spite: 'Groll', bounty: 'Kopfgeld', boots: 'Sprungfederstiefel', clover: 'Kleeblatt', battery: 'Batterie', lens: 'Linse', heart: 'Neonherz', coin: 'Glücksmünze', fang: 'Vampirzahn', shield: 'Prismaschild', thorns: 'Dornen', cloak: 'Phasenumhang', bomb: 'Zünder', reactor: 'Reaktor', crown: 'Neonkrone', wings: 'Flügel', soles: 'Statiksohlen', burner: 'Nachbrenner', turbine: 'Turbine', kite: 'Himmelsdrachen', adren: 'Adrenalin', star: 'Sternenkern', ember: 'Glutspur', mirror: 'Echospiegel', axe: 'Guillotine', frost: 'Frostkern', chrono: 'Chronosplitter', keg: 'Pulverfass', siphon: 'Siphon', midas: 'Midas-Urne', key: 'Dietrich', clock: 'Übertakter' },
  itd: {
    offering: 'Ein Heiligtum oder Händler zu nutzen heilt dich und sprengt alles um dich herum weg', trophy: 'Jeder besiegte Boss macht dich für den Run stärker', loaded: 'Jeder genutzte Reroll lässt dich für den Run härter zuschlagen', reliquary: 'Eine Truhe zu öffnen löst eine Schockwelle aus', crescendo: 'Jeder Levelaufstieg sprengt alles um dich herum weg', riposte: 'Ausweichen oder Blocken eines Treffers löst eine Explosion um dich aus',
    chime: 'Alle 30 gesammelten Edelsteine löst eine Schockwelle aus', spite: 'Ein Treffer sprengt alles um dich herum', bounty: 'Elitegegner lassen einen Regen aus Edelsteinen fallen', 
    boots: '+1 Luftsprung', clover: '+10 Glück', battery: '−7 % Abklingzeit', lens: '+35 % kritischer Schaden', heart: '+20 max. LP, volle Heilung',
    coin: '+30 % gesammeltes Gold', fang: '8 % Chance, pro Kill 2 LP zu heilen', shield: 'Blockt alle 12 s einen Treffer (stapelbar: öfter)',
    thorns: 'Wirft 40 Schaden auf jeden Angreifer zurück', cloak: '+8 % Ausweichen', bomb: '12 % der Gegner explodieren beim Tod',
    reactor: '+1 Projektil, +10 % Schaden', crown: '+20 % Schaden, +20 % XP, +10 Glück', wings: '+15 % Tempo, +20 % Sprunghöhe',
    soles: 'Landen nach einem Sprung löst eine Schockwelle aus', burner: 'Luftsprünge schleudern Feuer um dich', turbine: 'Bis zu +50 % Schaden, je schneller du bist', kite: '+25 % Schaden in der Luft', adren: '+35 % Schaden unter 40 % LP', star: 'Alle 34 Kills (gestapelt weniger) eine Nova', ember: 'Rutschen hinterlässt brennenden Boden', mirror: '25 % der Krits springen als Blitz auf 2 Gegner über', axe: 'Treffer erledigen Gegner unter 10 % LP', frost: '8 % der Treffer verlangsamen den Gegner', chrono: 'Getroffen werden verlangsamt Gegner in der Nähe', keg: 'Explosionen: +25 % Schaden, +12 % Größe', siphon: 'Jeder EP-Edelstein heilt 0,4 LP', midas: 'Mehr Gold, Elite-Gegner lassen doppelt fallen', key: 'Truhen kosten 15 % weniger', clock: 'Nach einem Level-up: −35 % Abklingzeit für 9 s',
  },
  ch: { glitch: 'Glitch', ronin: 'Ronin', volt: 'Volt', bastion: 'Bastion', nova: 'Nova', orbit: 'Orbit', blitz: 'Blitz', miser: 'Geizhals', hex: 'Hex' },
  chd: { glitch: 'Ausgewogen. Blaster. Pro Level: +1 % Schaden.', ronin: 'Neonklinge, +10 % Tempo, Rutschen schneidet. Pro Level: +0,6 % Tempo.', volt: 'Blitz, +15 Glück, 10 % der Krits springen über. Pro Level: +1 Glück.', bastion: 'Schockwelle, +40 LP, +5 % Rüstung, Dornen. Pro Level: +3 LP.', nova: 'Raketen, +15 % Fläche, stärkere Explosionen. Pro Level: +1 % Fläche.', orbit: 'Laser, +1 Sprung, +20 % Magnet, +15 % Schaden in der Luft. Pro Level: +1 % Magnet.', blitz: 'Diskus, +15 % Tempo, −20 LP, Schaden steigt mit dem Tempo. Pro Level: +0,8 % Tempo.', miser: 'Minen, +50 % Gold, Truhen 20 % billiger. Pro Level: +2 % Gold.', hex: 'Satelliten, +0,5 LP/s, Edelsteine heilen, Treffer verlangsamen. Pro Level: +0,05 LP/s.' },
  chu: { ronin: 'Insgesamt {n} Gegner töten', volt: 'Level 15 erreichen', bastion: '5 Minuten überleben', nova: 'Den Wächter besiegen', orbit: 'Die Magmahydra besiegen', blitz: '5 perfekte Hopser in Folge schaffen', miser: 'Insgesamt 50 Truhen öffnen', hex: 'Einen Wächter besiegen' },
  st: { 0: 'DAS RASTER', 1: 'DER HOCHOFEN', 2: 'DIE LEERE' },
  boss: { 0: 'WÄCHTER', 1: 'MAGMAHYDRA', 2: 'ARCHON DER LEERE' },
  sh: { hp: 'Panzerung', dmg: 'Überladung', speed: 'Servomotoren', magnet: 'Magnetfeld', xp: 'Speicher', luck: 'Fortuna', gold: 'Dividenden', reroll: 'Neuwürfe', revive: 'Zweites Leben' },
  shd: {
    hp: '+{n} max. LP', dmg: '+{n} % Schaden', speed: '+{n} % Tempo', magnet: '+{n} % Sammelradius', xp: '+{n} % XP', luck: '+{n} Glück', gold: '+{n} % Gold',
    reroll: v => `+${v.n} ${s(v.n, 'Neuwurf', 'Neuwürfe')} pro Run`, revive: 'Einmal pro Run wiederbeleben',
  },
});

const it = pack({
  name: 'Synth Horde',
  intro: 'Tre tappe: la Griglia, la Fornace e infine il Vuoto a gravità ridotta. Le tue armi sparano da sole: tu corri, salti e raccogli.<br>Apri i forzieri, attiva i santuari, abbatti ogni boss e attraversa il suo portale.',
  shopTitle: 'Potenziamenti permanenti', creditsWord: 'crediti',
  keys: '<b>WASD / frecce</b> muoviti · <b>Mouse</b> visuale · <b>Spazio</b> salta (x2) · <b>Maiusc</b> scivola · <b>E</b> interagisci · <b>Esc</b> pausa',
  keysTouch: '<b>Joystick</b> a sinistra per correre · <b>scorri</b> a destra per la visuale · <b>SALTO</b> (x2) · <b>SCIVOLA</b> · <b>E</b> interagisci · <b>❚❚</b> pausa',
  start: 'Inizia la partita',
  metaLine: 'Partite: {runs} · Vittorie: {wins} · Record: {best} · Livello max: {lvl} · Uccisioni totali: {kills}',
  levelUp: 'LIVELLO SUPERIORE', lvlTitle: 'LIVELLO {n}', shrineTitle: 'SANTUARIO', reroll: 'Rilancia',
  pause: 'Pausa', sens: 'Sensibilità', dmgNums: 'Numeri dei danni', numsMerge: 'raggruppati', numsCrit: 'solo critici', numsOff: 'nessuno',
  autoLvl: 'Salite di livello', autoManual: 'scelgo io', autoAuto: 'scelta automatica', shake: 'Tremolio dello schermo', music: 'Musica', musicNote: '(impostazione comune, anche in 🔊)',
  resume: 'Riprendi', quit: 'Abbandona',
  endTitle: 'Fine partita', victory: 'VITTORIA', dead: 'Sei stato disintegrato',
  dmgByT: 'Danni per fonte', srcItems: 'Oggetti', statsT: 'Statistiche', eTime: 'Tempo', eLevel: 'Livello', eKills: 'Uccisioni', eDmg: 'Danni', eChests: 'Forzieri', eChar: 'Personaggio', eStage: 'Tappa',
  eCredits: '◈ +{n} crediti per il negozio', eUnlocked: '🔓 Sbloccato: {list}', replay: 'Rigioca', menu: 'Menu',
  clickLock: 'Clicca per riprendere il controllo della visuale',
  jumpBtn: 'SALTO', slideBtn: 'SCIVOLA',
  noGl: 'WebGL non disponibile', noGlTxt: 'Questo gioco richiede WebGL. Prova un browser recente.',
  hudLvl: 'LV {n} · TAPPA {s}', tipLvl: '{name} — livello {n}', lvShort: 'Lv {n}', max: 'MAX',
  go: 'Sopravvivi. Raccogli l’XP. Apri i forzieri.',
  swarm: '⚠ ACCERCHIAMENTO', elite: '★ ARRIVA UN NEMICO D’ÉLITE', revive: '✚ SECONDA VITA', trophy: 'TROFEO +{n}% DANNI', loaded: 'DADO TRUCCATO +{n}% DANNI', blocked: 'BLOCCATO', dodge: 'SCHIVATO',
  hpGain: '+{n} PS', magnet: '🧲 Magnete!', autoPick: '▲ LV {n}: {title}',
  evoReady: '⭐ {w} può evolversi: apri un forziere!',
  pChestFree: '[E] Apri il forziere — gratis', pChest: '[E] Apri il forziere — ◆ {n}', pChestNo: 'Forziere — servono ◆ {n} (ne hai {g})',
  pPortal: '[E] Entra nel portale — tappa successiva', pPortalWin: '[E] Entra nel portale — vittoria',
  pChal: '[E] Santuario della sfida — 2 élite, un forziere gratis', pGreed: '[E] Santuario dell’avidità — +50% oro, +25% nemici',
  quality: 'Grafica', qLow: 'bassa', qMed: 'media', qHigh: 'alta (più nitida)',
  pPedal: '[E] Pesta il pedale {name} — {fx}', pedalOn: '{name} INSERITO — {fx}', pd: { fuzz: '+20% nemici, +15% XP', boost: '+25% PV nemici, +30% oro', echo: 'un’élite in più ogni ~40 s, +1 fortuna', drive: 'nemici +10% velocità e +15% danni; +20% oro e XP' },
  pShop: '[E] Mercante al neon — compra un oggetto su tre', pDup: '[E] Duplicatore — copia uno dei tuoi oggetti (◆ {n})', pCurse: '[E] Santuario maledetto — evoca un campione che lascia un forziere d’oro', pMagnet: '[E] Santuario calamita — attira tutte le gemme di XP', shopT: 'MERCANTE AL NEON', dupT: 'DUPLICATORE', leave: 'Esci', endless: 'Supplementari ∞', otGo: '∞ SUPPLEMENTARI — lo sciame non si ferma. Quanto resisterai?', otDone: '∞ Supplementari: {n}', otRec: '∞ Supplementari: {n} — nuovo record!', hop: 'BALZO ×{n}', banish: 'Bandisci', banishTip: 'Rimuove un’arma nuova, un tomo o una benedizione per la partita (B)', skip: 'Salta', skipped: 'Saltato: +◆ {n}', banned: '⛔ {name} bandito per questa partita', cantBanish: 'Si possono bandire solo armi nuove, tomi e benedizioni', dupOwn: 'ne hai {n}', dupNone: 'Ancora nessun oggetto da copiare', curseGo: '☠ Sorge un campione: battilo per un forziere d’oro!', goldChest: '✨ Forziere d’oro!', pChestGold: '[E] Apri il forziere d’oro — gratis, epico o meglio',
  chalGo: '☠ Arrivano due élite!', chalWin: '☠ Sfida superata: forziere gratis al santuario!',
  greed: '🪙 Avidità ×{n}: +50% oro, +25% nemici', noGold: 'Oro insufficiente',
  evolved: '⭐ EVOLUZIONE: {w} → {e}',
  stageMsg: 'TAPPA {n} — {name}', lowGrav: ' · gravità ridotta, arrampicati sulle piattaforme',
  bossComes: '☠ {name} IN ARRIVO', jumpNow: 'SALTA!', hydraSpawn: 'L’IDRA GENERA…', archonCall: 'L’ARCONTE EVOCA IL VUOTO…',
  gravWell: 'POZZO GRAVITAZIONALE — CORRI!', portalOpen: 'PORTALE APERTO — verso la tappa successiva!', portalFinal: 'PORTALE FINALE — entra per vincere!',
  newWeapon: 'Nuova arma', evolvesWith: '⭐ si evolve con: {tome}', wLvl: '{w} → Lv {n}', slotW: 'ARMI', slotT: 'TOMI', stageTag: 'TAPPA {s}', lvSub: 'Slot liberi — armi {w} · tomi {t}', slotTake: 'SLOT {n}/{m}', slotLast: 'ULTIMO SLOT!', synEvo: '★ FA EVOLVERE {w}', synHasTome: '★ HAI GIÀ IL SUO TOMO', synBoost: 'POTENZIA {n} DELLE TUE ARMI', synAll: 'POTENZIA TUTTE LE TUE ARMI', synLeft: 'EVOLVE TRA {n} LIVELLI', synReady: '★ PRONTA A EVOLVERE', synNeed: 'EVOLVE CON {t}', newTome: 'Nuovo tomo', evolvesW: '⭐ fa evolvere: {w}',
  purse: 'Borsa', purseTxt: '+25 oro', heal: 'Cura', healTxt: 'Ripristina il 50% dei PS',
  evoHint: '— si evolve al Lv {n} con {tome}, poi un forziere',
  rar: { common: 'COMUNE', rare: 'RARO', epic: 'EPICO', legend: 'LEGGENDARIO' },
  w: { blaster: 'Blaster', orbit: 'Satelliti', pulse: 'Onda d’urto', arc: 'Fulmine', disc: 'Disco', blade: 'Lama al neon', beam: 'Laser', mine: 'Mine', rocket: 'Missili' },
  wd: {
    blaster: 'Spara raggi laser contro i nemici più vicini.',
    orbit: 'Sfere che ti orbitano attorno e stritolano tutto.',
    pulse: 'Un’onda che respinge e ferisce tutto ciò che ti circonda.',
    arc: 'Il fulmine colpisce nemici a caso e si propaga.',
    disc: 'Un disco boomerang che trapassa tutto, all’andata e al ritorno.',
    blade: 'Un ampio fendente davanti a te.',
    beam: 'Un raggio continuo che segue il nemico più vicino e trapassa tutto.',
    mine: 'Semina mine al tuo passaggio, che esplodono al contatto.',
    rocket: 'Missili a ricerca che esplodono ad area.',
  },
  evo: { blaster: 'Cannone a raffica', orbit: 'Anello di Saturno', pulse: 'Cuore pulsar', arc: 'Tempesta', disc: 'Sega stellare', blade: 'Lama Omega', beam: 'Raggio della morte', mine: 'Campo minato', rocket: 'Sbarramento' },
  evod: {
    blaster: 'danni ×2, +2 raggi, +3 perforazioni',
    orbit: 'danni ×2, +3 sfere, +40% di raggio',
    pulse: 'danni ×2, +40% di area, cura 1 PS per nemico colpito',
    arc: 'danni ×1,8, +2 fulmini, +3 rimbalzi',
    disc: 'danni ×2, +2 dischi, +50% di velocità',
    blade: 'danni ×2,5, colpisce davanti e dietro, +40% di portata',
    beam: 'danni ×2, +1 raggio, +50% di portata e spessore',
    mine: 'danni ×2, +2 mine per salva, +40% di esplosione',
    rocket: 'danni ×1,6, +3 missili, +30% di esplosione',
  },
  up: {
    dmg: '+{n}% danni', cd: '−{n}% ricarica', count: v => `+${v.n} ${s(v.n, 'proiettile', 'proiettili')}`, area: '+{n}% dimensioni',
    speed: '+{n}% velocità', pierce: v => `+${v.n} ${s(v.n, 'perforazione', 'perforazioni')}`, chain: v => `+${v.n} ${s(v.n, 'rimbalzo', 'rimbalzi')}`,
  },
  tome: { power: 'Tomo della Potenza', haste: 'Tomo della Celerità', agile: 'Tomo dell’Agilità', vital: 'Tomo della Vitalità', regen: 'Tomo della Rigenerazione', magnet: 'Tomo dell’Attrazione', area: 'Tomo dell’Espansione', multi: 'Tomo della Molteplicità', luck: 'Tomo della Fortuna', wisdom: 'Tomo del Sapere', crit: 'Tomo della Precisione', armor: 'Tomo dell’Armatura', greed: 'Tomo dell’Avidità', ruin: 'Tomo della Rovina', shade: 'Tomo delle Ombre' },
  bless: { power: 'Benedizione della Potenza', haste: 'Benedizione della Celerità', agile: 'Benedizione dell’Agilità', vital: 'Benedizione della Vitalità', regen: 'Benedizione della Rigenerazione', magnet: 'Benedizione dell’Attrazione', area: 'Benedizione dell’Espansione', multi: 'Benedizione della Molteplicità', luck: 'Benedizione della Fortuna', wisdom: 'Benedizione del Sapere', crit: 'Benedizione della Precisione', armor: 'Benedizione dell’Armatura', greed: 'Benedizione dell’Avidità', ruin: 'Benedizione della Rovina', shade: 'Benedizione delle Ombre' },
  tt: {
    power: '+{n}% danni', haste: '−{n}% ricarica', agile: '+{n}% velocità', vital: '+{n} PS max', regen: '+{n} PS/s', magnet: '+{n}% raggio di raccolta',
    area: '+{n}% area', multi: v => `+${v.n} ${s(v.n, 'proiettile', 'proiettili')} a tutte le armi`, luck: '+{n} fortuna', wisdom: '+{n}% XP', crit: '+{n}% critico', armor: '+{n}% armatura', greed: '+{n}% oro', ruin: '+{n}% danni critici', shade: '+{n}% schivata',
  },
  it: { offering: 'Offerta', trophy: 'Trofeo', loaded: 'Dado truccato', reliquary: 'Reliquiario', crescendo: 'Crescendo', riposte: 'Replica', chime: 'Campanello di gemme', spite: 'Rancore', bounty: 'Taglia', boots: 'Stivali a molla', clover: 'Trifoglio', battery: 'Batteria', lens: 'Lente', heart: 'Cuore al neon', coin: 'Moneta portafortuna', fang: 'Zanna di vampiro', shield: 'Scudo prismatico', thorns: 'Spine', cloak: 'Mantello di fase', bomb: 'Detonatore', reactor: 'Reattore', crown: 'Corona al neon', wings: 'Ali', soles: 'Suole statiche', burner: 'Postbruciatore', turbine: 'Turbina', kite: 'Aquilone', adren: 'Adrenalina', star: 'Nucleo stellare', ember: 'Scia di braci', mirror: 'Specchio d’eco', axe: 'Ghigliottina', frost: 'Nucleo di gelo', chrono: 'Frammento crono', keg: 'Barile di polvere', siphon: 'Sifone', midas: 'Urna di Mida', key: 'Passe-partout', clock: 'Overclock' },
  itd: {
    offering: 'Usare un santuario o un mercante ti cura e fa esplodere tutto intorno a te', trophy: 'Ogni boss abbattuto ti rende più forte per la partita', loaded: 'Ogni rilancio usato ti fa colpire più forte per la partita', reliquary: 'Aprire uno scrigno scatena un’onda d’urto', crescendo: 'Ogni livello guadagnato fa esplodere tutto intorno a te', riposte: 'Schivare o parare un colpo scatena un’esplosione intorno a te',
    chime: 'Ogni 30 gemme raccolte parte un’onda d’urto', spite: 'Subire un colpo fa esplodere tutto intorno a te', bounty: 'Gli élite lasciano una pioggia di gemme', 
    boots: '+1 salto in aria', clover: '+10 fortuna', battery: '−7% ricarica', lens: '+35% danni critici', heart: '+20 PS max, cura completa',
    coin: '+30% oro raccolto', fang: '8% di probabilità di curare 2 PS per uccisione', shield: 'Blocca un colpo ogni 12 s (cumulabile: più spesso)',
    thorns: 'Rimanda 40 danni a chi ti colpisce', cloak: '+8% schivata', bomb: 'Il 12% dei nemici esplode morendo',
    reactor: '+1 proiettile, +10% danni', crown: '+20% danni, +20% XP, +10 fortuna', wings: '+15% velocità, +20% altezza del salto',
    soles: 'Atterrare da un salto libera un’onda d’urto', burner: 'I salti in aria sprigionano fuoco intorno a te', turbine: 'Fino a +50% danni più vai veloce', kite: '+25% danni in aria', adren: '+35% danni sotto il 40% di PS', star: 'Ogni 34 uccisioni (meno se cumulato), una nova', ember: 'La scivolata lascia il terreno in fiamme', mirror: 'Il 25% dei critici rimbalza come fulmine su 2 nemici', axe: 'I colpi finiscono i nemici sotto il 10% di PS', frost: 'L’8% dei colpi rallenta il nemico', chrono: 'Subire un colpo rallenta i nemici vicini', keg: 'Esplosioni: +25% danni, +12% dimensione', siphon: 'Ogni gemma di XP cura 0,4 PS', midas: 'Più oro, le élite ne lasciano il doppio', key: 'I forzieri costano il 15% in meno', clock: 'Dopo un livello: −35% ricarica per 9 s',
  },
  ch: { glitch: 'Glitch', ronin: 'Ronin', volt: 'Volt', bastion: 'Bastione', nova: 'Nova', orbit: 'Orbita', blitz: 'Blitz', miser: 'Avaro', hex: 'Hex' },
  chd: { glitch: 'Equilibrato. Blaster. Per livello: +1% danni.', ronin: 'Lama al neon, +10% velocità, la scivolata taglia. Per livello: +0,6% velocità.', volt: 'Fulmine, +15 fortuna, il 10% dei critici rimbalza. Per livello: +1 fortuna.', bastion: 'Onda d’urto, +40 PS, +5% armatura, spine. Per livello: +3 PS.', nova: 'Missili, +15% area, esplosioni più forti. Per livello: +1% area.', orbit: 'Laser, +1 salto, +20% magnete, +15% danni in aria. Per livello: +1% magnete.', blitz: 'Disco, +15% velocità, −20 PS, danni secondo la velocità. Per livello: +0,8% velocità.', miser: 'Mine, +50% oro, forzieri il 20% più economici. Per livello: +2% oro.', hex: 'Satelliti, +0,5 PS/s, le gemme curano, colpi che rallentano. Per livello: +0,05 PS/s.' },
  chu: { ronin: 'Uccidi {n} nemici in totale', volt: 'Raggiungi il livello 15', bastion: 'Sopravvivi 5 minuti', nova: 'Sconfiggi la Sentinella', orbit: 'Sconfiggi l’Idra di magma', blitz: 'Concatena 5 balzi perfetti', miser: 'Apri 50 forzieri in totale', hex: 'Sconfiggi un Guardiano' },
  st: { 0: 'LA GRIGLIA', 1: 'LA FORNACE', 2: 'IL VUOTO' },
  boss: { 0: 'SENTINELLA', 1: 'IDRA DI MAGMA', 2: 'ARCONTE DEL VUOTO' },
  sh: { hp: 'Corazza', dmg: 'Sovraccarico', speed: 'Servomotori', magnet: 'Campo magnetico', xp: 'Memoria', luck: 'Fortuna', gold: 'Dividendi', reroll: 'Rilanci', revive: 'Seconda vita' },
  shd: {
    hp: '+{n} PS max', dmg: '+{n}% danni', speed: '+{n}% velocità', magnet: '+{n}% raccolta', xp: '+{n}% XP', luck: '+{n} fortuna', gold: '+{n}% oro',
    reroll: v => `+${v.n} ${s(v.n, 'rilancio', 'rilanci')} per partita`, revive: 'Resusciti una volta per partita',
  },
});

const pt = pack({
  name: 'Synth Horde',
  intro: 'Três fases: a Grade, a Fornalha e, por fim, o Vazio de gravidade reduzida. Suas armas disparam sozinhas: você corre, pula e coleta.<br>Abra baús, ative santuários, derrote cada chefe e atravesse o portal dele.',
  shopTitle: 'Melhorias permanentes', creditsWord: 'créditos',
  keys: '<b>WASD / setas</b> mover · <b>Mouse</b> câmera · <b>Espaço</b> pular (x2) · <b>Shift</b> deslizar · <b>E</b> interagir · <b>Esc</b> pausa',
  keysTouch: '<b>Joystick</b> à esquerda para correr · <b>deslize</b> à direita para a câmera · <b>PULO</b> (x2) · <b>DESLIZE</b> · <b>E</b> interagir · <b>❚❚</b> pausa',
  start: 'Iniciar partida',
  metaLine: 'Partidas: {runs} · Vitórias: {wins} · Recorde: {best} · Nível máx.: {lvl} · Abates totais: {kills}',
  levelUp: 'SUBIU DE NÍVEL', lvlTitle: 'NÍVEL {n}', shrineTitle: 'SANTUÁRIO', reroll: 'Sortear de novo',
  pause: 'Pausa', sens: 'Sensibilidade', dmgNums: 'Números de dano', numsMerge: 'agrupados', numsCrit: 'só críticos', numsOff: 'nenhum',
  autoLvl: 'Subidas de nível', autoManual: 'eu escolho', autoAuto: 'escolha automática', shake: 'Tremor da tela', music: 'Música', musicNote: '(ajuste comum, também em 🔊)',
  resume: 'Continuar', quit: 'Desistir',
  endTitle: 'Fim da partida', victory: 'VITÓRIA', dead: 'Você foi desintegrado',
  dmgByT: 'Dano por fonte', srcItems: 'Itens', statsT: 'Atributos', eTime: 'Tempo', eLevel: 'Nível', eKills: 'Abates', eDmg: 'Dano', eChests: 'Baús', eChar: 'Personagem', eStage: 'Fase',
  eCredits: '◈ +{n} créditos para a loja', eUnlocked: '🔓 Desbloqueado: {list}', replay: 'Jogar de novo', menu: 'Menu',
  clickLock: 'Clique para retomar o controle da câmera',
  jumpBtn: 'PULO', slideBtn: 'DESLIZE',
  noGl: 'WebGL indisponível', noGlTxt: 'Este jogo precisa de WebGL. Tente um navegador recente.',
  hudLvl: 'NV {n} · FASE {s}', tipLvl: '{name} — nível {n}', lvShort: 'Nv {n}', max: 'MÁX',
  go: 'Sobreviva. Colete XP. Abra os baús.',
  swarm: '⚠ CERCADO!', elite: '★ UM INIMIGO DE ELITE SE APROXIMA', revive: '✚ SEGUNDA VIDA', trophy: 'TROFÉU +{n}% DANO', loaded: 'DADO VICIADO +{n}% DANO', blocked: 'BLOQUEADO', dodge: 'ESQUIVA',
  hpGain: '+{n} PV', magnet: '🧲 Ímã!', autoPick: '▲ NV {n}: {title}',
  evoReady: '⭐ {w} pode evoluir: abra um baú!',
  pChestFree: '[E] Abrir o baú — grátis', pChest: '[E] Abrir o baú — ◆ {n}', pChestNo: 'Baú — custa ◆ {n} (você tem {g})',
  pPortal: '[E] Entrar no portal — próxima fase', pPortalWin: '[E] Entrar no portal — vitória',
  pChal: '[E] Santuário do desafio — 2 elites, um baú grátis', pGreed: '[E] Santuário da ganância — +50% de ouro, +25% de inimigos',
  quality: 'Gráficos', qLow: 'baixo', qMed: 'médio', qHigh: 'alto (mais nítido)',
  pPedal: '[E] Pisar o pedal {name} — {fx}', pedalOn: '{name} LIGADO — {fx}', pd: { fuzz: '+20% de inimigos, +15% de XP', boost: '+25% de PV inimigos, +30% de ouro', echo: 'uma elite a mais a cada ~40 s, +1 sorte', drive: 'inimigos +10% de velocidade e +15% de dano; +20% de ouro e XP' },
  pShop: '[E] Mercador neon — compre um item entre três', pDup: '[E] Duplicador — copie um dos seus itens (◆ {n})', pCurse: '[E] Santuário amaldiçoado — invoca um campeão que solta um baú dourado', pMagnet: '[E] Santuário ímã — puxa todas as gemas de XP', shopT: 'MERCADOR NEON', dupT: 'DUPLICADOR', leave: 'Sair', endless: 'Prorrogação ∞', otGo: '∞ PRORROGAÇÃO — o enxame não para. Quanto tempo você aguenta?', otDone: '∞ Prorrogação: {n}', otRec: '∞ Prorrogação: {n} — novo recorde!', hop: 'PULO ×{n}', banish: 'Banir', banishTip: 'Remove uma arma nova, um tomo ou uma bênção nesta partida (B)', skip: 'Pular', skipped: 'Pulado: +◆ {n}', banned: '⛔ {name} banido nesta partida', cantBanish: 'Só armas novas, tomos e bênçãos podem ser banidos', dupOwn: 'você tem {n}', dupNone: 'Nenhum item para copiar ainda', curseGo: '☠ Um campeão surge — derrote-o e ganhe um baú dourado!', goldChest: '✨ Baú dourado!', pChestGold: '[E] Abrir o baú dourado — grátis, épico ou melhor',
  chalGo: '☠ Dois elites chegando!', chalWin: '☠ Desafio vencido: baú grátis no santuário!',
  greed: '🪙 Ganância ×{n}: +50% de ouro, +25% de inimigos', noGold: 'Ouro insuficiente',
  evolved: '⭐ EVOLUÇÃO: {w} → {e}',
  stageMsg: 'FASE {n} — {name}', lowGrav: ' · gravidade reduzida, suba nas plataformas',
  bossComes: '☠ {name} SE APROXIMA', jumpNow: 'PULE!', hydraSpawn: 'A HIDRA GERA CRIAS…', archonCall: 'O ARCONTE INVOCA O VAZIO…',
  gravWell: 'POÇO GRAVITACIONAL — CORRA!', portalOpen: 'PORTAL ABERTO — rumo à próxima fase!', portalFinal: 'PORTAL FINAL — entre para vencer!',
  newWeapon: 'Nova arma', evolvesWith: '⭐ evolui com: {tome}', wLvl: '{w} → Nv {n}', slotW: 'ARMAS', slotT: 'TOMOS', stageTag: 'FASE {s}', lvSub: 'Espaços livres — armas {w} · tomos {t}', slotTake: 'ESPAÇO {n}/{m}', slotLast: 'ÚLTIMO ESPAÇO!', synEvo: '★ EVOLUI {w}', synHasTome: '★ VOCÊ TEM O TOMO', synBoost: 'REFORÇA {n} DAS TUAS ARMAS', synAll: 'REFORÇA TODAS AS TUAS ARMAS', synLeft: 'EVOLUI EM {n} NÍVEIS', synReady: '★ PRONTA PARA EVOLUIR', synNeed: 'EVOLUI COM {t}', newTome: 'Novo tomo', evolvesW: '⭐ faz evoluir: {w}',
  purse: 'Bolsa', purseTxt: '+25 de ouro', heal: 'Cura', healTxt: 'Restaura 50% dos PV',
  evoHint: '— evolui no Nv {n} com {tome} e depois um baú',
  rar: { common: 'COMUM', rare: 'RARO', epic: 'ÉPICO', legend: 'LENDÁRIO' },
  w: { blaster: 'Blaster', orbit: 'Satélites', pulse: 'Onda de choque', arc: 'Raio', disc: 'Disco', blade: 'Lâmina neon', beam: 'Laser', mine: 'Minas', rocket: 'Mísseis' },
  wd: {
    blaster: 'Dispara raios laser nos inimigos mais próximos.',
    orbit: 'Orbes giram ao seu redor e trituram tudo.',
    pulse: 'Uma onda que empurra e fere tudo ao seu redor.',
    arc: 'Raios atingem inimigos aleatórios e se propagam.',
    disc: 'Um disco bumerangue que atravessa tudo, na ida e na volta.',
    blade: 'Um amplo golpe de lâmina à sua frente.',
    beam: 'Um feixe contínuo que segue o inimigo mais próximo e atravessa tudo.',
    mine: 'Espalha minas pelo caminho, que explodem ao contato.',
    rocket: 'Mísseis teleguiados que explodem em área.',
  },
  evo: { blaster: 'Canhão de rajada', orbit: 'Anel de Saturno', pulse: 'Coração pulsar', arc: 'Tempestade', disc: 'Serra estelar', blade: 'Lâmina Ômega', beam: 'Raio da morte', mine: 'Campo minado', rocket: 'Barragem' },
  evod: {
    blaster: 'dano ×2, +2 raios, +3 perfurações',
    orbit: 'dano ×2, +3 orbes, +40% de raio',
    pulse: 'dano ×2, +40% de área, cura 1 PV por inimigo atingido',
    arc: 'dano ×1,8, +2 raios, +3 ricochetes',
    disc: 'dano ×2, +2 discos, +50% de velocidade',
    blade: 'dano ×2,5, golpeia na frente e atrás, +40% de alcance',
    beam: 'dano ×2, +1 feixe, +50% de alcance e espessura',
    mine: 'dano ×2, +2 minas por leva, +40% de explosão',
    rocket: 'dano ×1,6, +3 mísseis, +30% de explosão',
  },
  up: {
    dmg: '+{n}% de dano', cd: '−{n}% de recarga', count: v => `+${v.n} ${s(v.n, 'projétil', 'projéteis')}`, area: '+{n}% de tamanho',
    speed: '+{n}% de velocidade', pierce: v => `+${v.n} ${s(v.n, 'perfuração', 'perfurações')}`, chain: v => `+${v.n} ${s(v.n, 'ricochete', 'ricochetes')}`,
  },
  tome: { power: 'Tomo do Poder', haste: 'Tomo da Celeridade', agile: 'Tomo da Agilidade', vital: 'Tomo da Vitalidade', regen: 'Tomo da Regeneração', magnet: 'Tomo da Atração', area: 'Tomo da Expansão', multi: 'Tomo da Multiplicidade', luck: 'Tomo da Sorte', wisdom: 'Tomo do Saber', crit: 'Tomo da Precisão', armor: 'Tomo da Armadura', greed: 'Tomo da Ganância', ruin: 'Tomo da Ruína', shade: 'Tomo das Sombras' },
  bless: { power: 'Bênção do Poder', haste: 'Bênção da Celeridade', agile: 'Bênção da Agilidade', vital: 'Bênção da Vitalidade', regen: 'Bênção da Regeneração', magnet: 'Bênção da Atração', area: 'Bênção da Expansão', multi: 'Bênção da Multiplicidade', luck: 'Bênção da Sorte', wisdom: 'Bênção do Saber', crit: 'Bênção da Precisão', armor: 'Bênção da Armadura', greed: 'Bênção da Ganância', ruin: 'Bênção da Ruína', shade: 'Bênção das Sombras' },
  tt: {
    power: '+{n}% de dano', haste: '−{n}% de recarga', agile: '+{n}% de velocidade', vital: '+{n} PV máx.', regen: '+{n} PV/s', magnet: '+{n}% de alcance de coleta',
    area: '+{n}% de área', multi: v => `+${v.n} ${s(v.n, 'projétil', 'projéteis')} em todas as armas`, luck: '+{n} de sorte', wisdom: '+{n}% de XP', crit: '+{n}% de crítico', armor: '+{n}% de armadura', greed: '+{n}% de ouro', ruin: '+{n}% de dano crítico', shade: '+{n}% de esquiva',
  },
  it: { offering: 'Oferenda', trophy: 'Troféu', loaded: 'Dado viciado', reliquary: 'Relicário', crescendo: 'Crescendo', riposte: 'Contra-ataque', chime: 'Sino de gemas', spite: 'Rancor', bounty: 'Recompensa', boots: 'Botas de mola', clover: 'Trevo', battery: 'Bateria', lens: 'Lente', heart: 'Coração neon', coin: 'Moeda da sorte', fang: 'Presa de vampiro', shield: 'Escudo prismático', thorns: 'Espinhos', cloak: 'Capa de fase', bomb: 'Detonador', reactor: 'Reator', crown: 'Coroa neon', wings: 'Asas', soles: 'Solas estáticas', burner: 'Pós-combustão', turbine: 'Turbina', kite: 'Pipa', adren: 'Adrenalina', star: 'Núcleo estelar', ember: 'Rastro de brasas', mirror: 'Espelho de eco', axe: 'Guilhotina', frost: 'Núcleo de gelo', chrono: 'Fragmento crono', keg: 'Barril de pólvora', siphon: 'Sifão', midas: 'Urna de Midas', key: 'Chave mestra', clock: 'Overclock' },
  itd: {
    offering: 'Usar um santuário ou mercador cura você e explode tudo ao seu redor', trophy: 'Cada chefe derrotado deixa você mais forte na partida', loaded: 'Cada nova rolagem usada faz você bater mais forte na partida', reliquary: 'Abrir um baú dispara uma onda de choque', crescendo: 'Cada nível ganho explode tudo ao seu redor', riposte: 'Esquivar ou bloquear um golpe desencadeia uma explosão ao seu redor',
    chime: 'A cada 30 gemas coletadas, uma onda de choque', spite: 'Levar um golpe explode tudo ao seu redor', bounty: 'Elites deixam uma chuva de gemas', 
    boots: '+1 pulo no ar', clover: '+10 de sorte', battery: '−7% de recarga', lens: '+35% de dano crítico', heart: '+20 PV máx., cura total',
    coin: '+30% de ouro coletado', fang: '8% de chance de curar 2 PV por abate', shield: 'Bloqueia um golpe a cada 12 s (acumula: com mais frequência)',
    thorns: 'Devolve 40 de dano a quem te atingir', cloak: '+8% de esquiva', bomb: '12% dos inimigos explodem ao morrer',
    reactor: '+1 projétil, +10% de dano', crown: '+20% de dano, +20% de XP, +10 de sorte', wings: '+15% de velocidade, +20% de altura do pulo',
    soles: 'Cair de um pulo solta uma onda de choque', burner: 'Pulos no ar lançam fogo ao seu redor', turbine: 'Até +50% de dano quanto mais rápido você vai', kite: '+25% de dano no ar', adren: '+35% de dano abaixo de 40% de vida', star: 'A cada 34 abates (menos se acumulado), uma nova', ember: 'Deslizar deixa o chão em chamas', mirror: '25% dos críticos ricocheteiam em raio para 2 inimigos', axe: 'Golpes finalizam inimigos abaixo de 10% de vida', frost: '8% dos golpes deixam o inimigo lento', chrono: 'Levar um golpe deixa lentos os inimigos próximos', keg: 'Explosões: +25% de dano, +12% de tamanho', siphon: 'Cada gema de XP cura 0,4 de vida', midas: 'Mais ouro, elites soltam o dobro', key: 'Baús custam 15% menos', clock: 'Após subir de nível: −35% de recarga por 9 s',
  },
  ch: { glitch: 'Glitch', ronin: 'Ronin', volt: 'Volt', bastion: 'Bastião', nova: 'Nova', orbit: 'Órbita', blitz: 'Blitz', miser: 'Avarento', hex: 'Hex' },
  chd: { glitch: 'Equilibrado. Blaster. Por nível: +1% de dano.', ronin: 'Lâmina neon, +10% de velocidade, o deslize corta. Por nível: +0,6% de velocidade.', volt: 'Raio, +15 de sorte, 10% dos críticos ricocheteiam. Por nível: +1 de sorte.', bastion: 'Onda de choque, +40 PV, +5% de armadura, espinhos. Por nível: +3 PV.', nova: 'Mísseis, +15% de área, explosões mais fortes. Por nível: +1% de área.', orbit: 'Laser, +1 pulo, +20% de ímã, +15% de dano no ar. Por nível: +1% de ímã.', blitz: 'Disco, +15% de velocidade, −20 PV, dano conforme a velocidade. Por nível: +0,8% de velocidade.', miser: 'Minas, +50% de ouro, baús 20% mais baratos. Por nível: +2% de ouro.', hex: 'Satélites, +0,5 PV/s, gemas curam, golpes que deixam lento. Por nível: +0,05 PV/s.' },
  chu: { ronin: 'Derrote {n} inimigos no total', volt: 'Alcance o nível 15', bastion: 'Sobreviva 5 minutos', nova: 'Derrote a Sentinela', orbit: 'Derrote a Hidra de magma', blitz: 'Encadeie 5 pulos perfeitos', miser: 'Abra 50 baús no total', hex: 'Derrote um Guardião' },
  st: { 0: 'A GRADE', 1: 'A FORNALHA', 2: 'O VAZIO' },
  boss: { 0: 'SENTINELA', 1: 'HIDRA DE MAGMA', 2: 'ARCONTE DO VAZIO' },
  sh: { hp: 'Blindagem', dmg: 'Sobrecarga', speed: 'Servomotores', magnet: 'Campo magnético', xp: 'Memória', luck: 'Fortuna', gold: 'Dividendos', reroll: 'Sorteios', revive: 'Segunda vida' },
  shd: {
    hp: '+{n} PV máx.', dmg: '+{n}% de dano', speed: '+{n}% de velocidade', magnet: '+{n}% de coleta', xp: '+{n}% de XP', luck: '+{n} de sorte', gold: '+{n}% de ouro',
    reroll: v => `+${v.n} ${s(v.n, 'sorteio', 'sorteios')} por partida`, revive: 'Ressuscita uma vez por partida',
  },
});

// application Android : vidéos bonus facultatives (seconde chance, crédits doublés)
Object.assign(en, {"nb.glow": "Glow (bloom)", "nb.kb.wardenShot": "Shot down by a Warden", "nb.otOver": "VICTORY · OVERTIME OVER", "nb.q.keysOnce": "Find all 3 keys of a stage", "nb.altarConfirm": "Press again to summon the boss now", "nb.qMore": "🏆 … and {n} more quests", "nb.qt.kills": "Defeat {n} enemies", "nb.qt.bosses": "Defeat {n} bosses", "nb.qt.evos": "Evolve {n} weapons", "nb.qt.chests": "Open {n} chests", "nb.qt.gold": "Open {n} golden chests", "nb.qt.wardens": "Defeat {n} Wardens", "nb.qt.bombers": "Destroy {n} kamikazes", "nb.qt.vendor": "Buy {n} items from the vendor", "nb.qt.itemdmg": "Deal {n} damage with items", "nb.qt.ot": "Last {n} s in Overtime", "nb.qt.hops": "Chain {n} perfect hops", "nb.qt.lvl": "Reach level {n}", "nb.qt.wins": "Win {n} runs", "nb.qt.heat": "Win at Heat {n}", "nb.qt.keys": "Find all 3 keys of a stage {n} times", "nb.qt.winWith": "Win a run with {c}", "nb.qWeapon": "unlocks the {w} weapon", "nb.pAltar": "[E] Boss Altar — summon the boss now (extra golden chest with ≥ 1:00 left)", "nb.pAltarOff": "Boss Altar — the boss is already here", "nb.pTithe": "[E] Shrine of Tithe — a blessing for ◆ {n}", "nb.sl.power": "Damage", "nb.sl.haste": "Cooldown", "nb.sl.crit": "Crit", "nb.sl.area": "Area", "nb.sl.multi": "Projectiles", "nb.sl.agile": "Speed", "nb.sl.vital": "Max HP", "nb.sl.regen": "Regen", "nb.sl.armor": "Armor", "nb.sl.magnet": "Pickup", "nb.sl.luck": "Luck", "nb.sl.greed": "Gold", "nb.sl.ruin": "Crit dmg", "nb.sl.shade": "Dodge", "nb.sl.wisdom": "XP", "nb.keyGot": "🔑 Data key {n}/3", "nb.keysAll": "🔑 All 3 keys — a legendary chest appears!", "nb.kb.vent": "Burnt by a lava vent", "nb.w.flame": "Flamethrower", "nb.wd.flame": "A cone of fire toward the nearest enemy.", "nb.evo.flame": "Inferno", "nb.evod.flame": "×2 damage, +40% reach, wider cone", "nb.w.aura": "Frost Aura", "nb.wd.aura": "An icy aura that hurts and slows everything around you.", "nb.evo.aura": "Absolute Zero", "nb.evod.aura": "×2.2 damage, +50% radius, longer slow", "nb.w.rail": "Railgun", "nb.wd.rail": "A piercing line that goes through every enemy in its path.", "nb.evo.rail": "Gauss Lance", "nb.evod.rail": "×2 damage, +2 rails, wider", "nb.w.tornado": "Tornado", "nb.wd.tornado": "Wandering twisters that pull enemies in and shred them.", "nb.evo.tornado": "Hurricane", "nb.evod.tornado": "×2 damage, +2 twisters, last longer", "nb.w.toxic": "Toxic Pools", "nb.wd.toxic": "Toxic pools appear under enemies and eat away at them.", "nb.evo.toxic": "Plague", "nb.evod.toxic": "×2 damage, +2 pools, pools also slow", "nb.w.drones": "Drone Swarm", "nb.wd.drones": "Drones circle you and shoot on their own.", "nb.evo.drones": "Hive", "nb.evod.drones": "×1.8 damage, +3 drones, bolts pierce", "nb.quests": "Quests", "nb.questsTxt": "Permanent goals: each one unlocks an item for the chests, credits or a run bonus.", "nb.close": "Close", "nb.qItem": "unlocks {it}", "nb.qCredits": "+◈ {n} credits", "nb.qBanish": "+1 Banish every run", "nb.qReroll": "+1 Reroll every run", "nb.q.k500": "Defeat 500 enemies", "nb.q.boss1": "Defeat a boss", "nb.q.stage2": "Reach the Furnace", "nb.q.evo1": "Evolve a weapon", "nb.q.chests10": "Open 10 chests in one run", "nb.q.hops5": "Chain 5 perfect hops", "nb.q.lvl25": "Reach level 25", "nb.q.warden": "Defeat a Warden", "nb.q.gold3": "Open 3 golden chests", "nb.q.bombers": "Destroy 100 kamikazes", "nb.q.itemdmg": "Deal 25,000 damage with items", "nb.q.win": "Win a run", "nb.q.k5000": "Defeat 5,000 enemies", "nb.q.ot60": "Last 60 s in Overtime", "nb.q.vendor5": "Buy 5 items from the vendor", "nb.q.evo10": "Evolve 10 weapons", "nb.q.time10": "Survive 10 minutes", "nb.q.chests100": "Open 100 chests", "nb.q.boss5": "Defeat 5 bosses", "nb.q.k20000": "Defeat 20,000 enemies", "nb.q.heat3": "Win at Heat 3", "nb.kb.bomber": "Blown up by a kamikaze", "nb.kb.blinker": "Ambushed by a blinker", "nb.kb.healer": "Killed by a healer", "nb.wardenGo": "⚠ A WARDEN appears — it drops a golden chest","nb.second": "Second chance?", "nb.secondTxt": "Watch a short video to come back with half your health and a shockwave. Once per run.", "nb.secondWatch": "📺 Watch & revive", "nb.secondNo": "No thanks", "nb.double": "📺 Double credits (+{n} ◈)", "nb.doubled": "Credits doubled!"});
Object.assign(fr, {"nb.glow": "Halo lumineux", "nb.kb.wardenShot": "Abattu par un Gardien", "nb.otOver": "VICTOIRE · FIN DE LA PROLONGATION", "nb.q.keysOnce": "Trouve les 3 clés d’une étape", "nb.altarConfirm": "Appuie encore pour invoquer le boss maintenant", "nb.qMore": "🏆 … et {n} autres quêtes", "nb.qt.kills": "Élimine {n} ennemis", "nb.qt.bosses": "Bats {n} boss", "nb.qt.evos": "Fais évoluer {n} armes", "nb.qt.chests": "Ouvre {n} coffres", "nb.qt.gold": "Ouvre {n} coffres dorés", "nb.qt.wardens": "Bats {n} Gardiens", "nb.qt.bombers": "Détruis {n} kamikazes", "nb.qt.vendor": "Achète {n} objets au marchand", "nb.qt.itemdmg": "Inflige {n} dégâts avec des objets", "nb.qt.ot": "Tiens {n} s en Prolongation", "nb.qt.hops": "Enchaîne {n} rebonds parfaits", "nb.qt.lvl": "Atteins le niveau {n}", "nb.qt.wins": "Gagne {n} runs", "nb.qt.heat": "Gagne en Chaleur {n}", "nb.qt.keys": "Trouve les 3 clés d’une étape {n} fois", "nb.qt.winWith": "Gagne une run avec {c}", "nb.qWeapon": "débloque l’arme {w}", "nb.pAltar": "[E] Autel du boss — invoque le boss maintenant (coffre doré en plus s’il reste ≥ 1:00)", "nb.pAltarOff": "Autel du boss — le boss est déjà là", "nb.pTithe": "[E] Sanctuaire de la dîme — une bénédiction pour ◆ {n}", "nb.sl.power": "Dégâts", "nb.sl.haste": "Recharge", "nb.sl.crit": "Crit", "nb.sl.area": "Zone", "nb.sl.multi": "Projectiles", "nb.sl.agile": "Vitesse", "nb.sl.vital": "PV max", "nb.sl.regen": "Régén.", "nb.sl.armor": "Armure", "nb.sl.magnet": "Ramassage", "nb.sl.luck": "Chance", "nb.sl.greed": "Or", "nb.sl.ruin": "Dég. crit.", "nb.sl.shade": "Esquive", "nb.sl.wisdom": "XP", "nb.keyGot": "🔑 Clé de données {n}/3", "nb.keysAll": "🔑 Les 3 clés — un coffre légendaire apparaît !", "nb.kb.vent": "Brûlé par une bouche de lave", "nb.w.flame": "Lance-flammes", "nb.wd.flame": "Un cône de feu vers l’ennemi le plus proche.", "nb.evo.flame": "Brasier", "nb.evod.flame": "×2 dégâts, +40 % de portée, cône plus large", "nb.w.aura": "Aura de givre", "nb.wd.aura": "Une aura glacée qui blesse et ralentit tout autour de toi.", "nb.evo.aura": "Zéro absolu", "nb.evod.aura": "×2,2 dégâts, +50 % de rayon, ralentit plus longtemps", "nb.w.rail": "Canon rail", "nb.wd.rail": "Une ligne perforante qui traverse tous les ennemis sur sa route.", "nb.evo.rail": "Lance de Gauss", "nb.evod.rail": "×2 dégâts, +2 rails, plus larges", "nb.w.tornado": "Tornade", "nb.wd.tornado": "Des tornades errantes qui aspirent et déchiquettent les ennemis.", "nb.evo.tornado": "Ouragan", "nb.evod.tornado": "×2 dégâts, +2 tornades, durent plus longtemps", "nb.w.toxic": "Flaques toxiques", "nb.wd.toxic": "Des flaques toxiques apparaissent sous les ennemis et les rongent.", "nb.evo.toxic": "Peste", "nb.evod.toxic": "×2 dégâts, +2 flaques, qui ralentissent aussi", "nb.w.drones": "Essaim de drones", "nb.wd.drones": "Des drones tournent autour de toi et tirent tout seuls.", "nb.evo.drones": "Ruche", "nb.evod.drones": "×1,8 dégâts, +3 drones, tirs perforants", "nb.quests": "Quêtes", "nb.questsTxt": "Objectifs permanents : chacun débloque un objet pour les coffres, des crédits ou un bonus de run.", "nb.close": "Fermer", "nb.qItem": "débloque {it}", "nb.qCredits": "+◈ {n} crédits", "nb.qBanish": "+1 Bannir à chaque run", "nb.qReroll": "+1 Relance à chaque run", "nb.q.k500": "Élimine 500 ennemis", "nb.q.boss1": "Bats un boss", "nb.q.stage2": "Atteins la Fournaise", "nb.q.evo1": "Fais évoluer une arme", "nb.q.chests10": "Ouvre 10 coffres en une run", "nb.q.hops5": "Enchaîne 5 rebonds parfaits", "nb.q.lvl25": "Atteins le niveau 25", "nb.q.warden": "Bats un Gardien", "nb.q.gold3": "Ouvre 3 coffres dorés", "nb.q.bombers": "Détruis 100 kamikazes", "nb.q.itemdmg": "Inflige 25 000 dégâts avec des objets", "nb.q.win": "Gagne une run", "nb.q.k5000": "Élimine 5 000 ennemis", "nb.q.ot60": "Tiens 60 s en Prolongation", "nb.q.vendor5": "Achète 5 objets au marchand", "nb.q.evo10": "Fais évoluer 10 armes", "nb.q.time10": "Survis 10 minutes", "nb.q.chests100": "Ouvre 100 coffres", "nb.q.boss5": "Bats 5 boss", "nb.q.k20000": "Élimine 20 000 ennemis", "nb.q.heat3": "Gagne en Chaleur 3", "nb.kb.bomber": "Soufflé par un kamikaze", "nb.kb.blinker": "Pris en embuscade par un clignoteur", "nb.kb.healer": "Tué par un soigneur", "nb.wardenGo": "⚠ Un GARDIEN apparaît — il lâche un coffre doré","nb.second": "Seconde chance ?", "nb.secondTxt": "Regarde une courte vidéo pour revenir avec la moitié de tes PV et une onde de choc. Une fois par run.", "nb.secondWatch": "📺 Regarder et revivre", "nb.secondNo": "Non merci", "nb.double": "📺 Doubler les crédits (+{n} ◈)", "nb.doubled": "Crédits doublés !"});
Object.assign(es, {"nb.glow": "Resplandor", "nb.kb.wardenShot": "Abatido por un Guardián", "nb.otOver": "VICTORIA · FIN DE LA PRÓRROGA", "nb.q.keysOnce": "Encuentra las 3 llaves de una fase", "nb.altarConfirm": "Pulsa otra vez para invocar al jefe ya", "nb.qMore": "🏆 … y {n} misiones más", "nb.qt.kills": "Derrota a {n} enemigos", "nb.qt.bosses": "Derrota a {n} jefes", "nb.qt.evos": "Haz evolucionar {n} armas", "nb.qt.chests": "Abre {n} cofres", "nb.qt.gold": "Abre {n} cofres dorados", "nb.qt.wardens": "Derrota a {n} Guardianes", "nb.qt.bombers": "Destruye {n} kamikazes", "nb.qt.vendor": "Compra {n} objetos al mercader", "nb.qt.itemdmg": "Inflige {n} de daño con objetos", "nb.qt.ot": "Aguanta {n} s en la Prórroga", "nb.qt.hops": "Encadena {n} saltos perfectos", "nb.qt.lvl": "Llega al nivel {n}", "nb.qt.wins": "Gana {n} partidas", "nb.qt.heat": "Gana con Calor {n}", "nb.qt.keys": "Encuentra las 3 llaves de una fase {n} veces", "nb.qt.winWith": "Gana una partida con {c}", "nb.qWeapon": "desbloquea el arma {w}", "nb.pAltar": "[E] Altar del jefe — invoca al jefe ya (cofre dorado extra si quedan ≥ 1:00)", "nb.pAltarOff": "Altar del jefe — el jefe ya está aquí", "nb.pTithe": "[E] Santuario del diezmo — una bendición por ◆ {n}", "nb.sl.power": "Daño", "nb.sl.haste": "Recarga", "nb.sl.crit": "Crít.", "nb.sl.area": "Área", "nb.sl.multi": "Proyectiles", "nb.sl.agile": "Velocidad", "nb.sl.vital": "PV máx.", "nb.sl.regen": "Regen.", "nb.sl.armor": "Armadura", "nb.sl.magnet": "Recogida", "nb.sl.luck": "Suerte", "nb.sl.greed": "Oro", "nb.sl.ruin": "Daño crít.", "nb.sl.shade": "Esquiva", "nb.sl.wisdom": "XP", "nb.keyGot": "🔑 Llave de datos {n}/3", "nb.keysAll": "🔑 Las 3 llaves: ¡aparece un cofre legendario!", "nb.kb.vent": "Quemado por una boca de lava", "nb.w.flame": "Lanzallamas", "nb.wd.flame": "Un cono de fuego hacia el enemigo más cercano.", "nb.evo.flame": "Infierno", "nb.evod.flame": "×2 de daño, +40 % de alcance, cono más ancho", "nb.w.aura": "Aura de escarcha", "nb.wd.aura": "Un aura helada que daña y ralentiza todo a tu alrededor.", "nb.evo.aura": "Cero absoluto", "nb.evod.aura": "×2,2 de daño, +50 % de radio, ralentiza más tiempo", "nb.w.rail": "Cañón de riel", "nb.wd.rail": "Una línea perforante que atraviesa a todos los enemigos a su paso.", "nb.evo.rail": "Lanza de Gauss", "nb.evod.rail": "×2 de daño, +2 rieles, más anchos", "nb.w.tornado": "Tornado", "nb.wd.tornado": "Tornados errantes que atraen a los enemigos y los destrozan.", "nb.evo.tornado": "Huracán", "nb.evod.tornado": "×2 de daño, +2 tornados, duran más", "nb.w.toxic": "Charcos tóxicos", "nb.wd.toxic": "Aparecen charcos tóxicos bajo los enemigos que los corroen.", "nb.evo.toxic": "Plaga", "nb.evod.toxic": "×2 de daño, +2 charcos que también ralentizan", "nb.w.drones": "Enjambre de drones", "nb.wd.drones": "Drones que giran a tu alrededor y disparan solos.", "nb.evo.drones": "Colmena", "nb.evod.drones": "×1,8 de daño, +3 drones, disparos perforantes", "nb.quests": "Misiones", "nb.questsTxt": "Objetivos permanentes: cada uno desbloquea un objeto para los cofres, créditos o una ventaja de partida.", "nb.close": "Cerrar", "nb.qItem": "desbloquea {it}", "nb.qCredits": "+◈ {n} créditos", "nb.qBanish": "+1 Desterrar en cada partida", "nb.qReroll": "+1 Cambio en cada partida", "nb.q.k500": "Derrota a 500 enemigos", "nb.q.boss1": "Derrota a un jefe", "nb.q.stage2": "Llega al Horno", "nb.q.evo1": "Haz evolucionar un arma", "nb.q.chests10": "Abre 10 cofres en una partida", "nb.q.hops5": "Encadena 5 saltos perfectos", "nb.q.lvl25": "Llega al nivel 25", "nb.q.warden": "Derrota a un Guardián", "nb.q.gold3": "Abre 3 cofres dorados", "nb.q.bombers": "Destruye 100 kamikazes", "nb.q.itemdmg": "Inflige 25 000 de daño con objetos", "nb.q.win": "Gana una partida", "nb.q.k5000": "Derrota a 5000 enemigos", "nb.q.ot60": "Aguanta 60 s en la Prórroga", "nb.q.vendor5": "Compra 5 objetos al mercader", "nb.q.evo10": "Haz evolucionar 10 armas", "nb.q.time10": "Sobrevive 10 minutos", "nb.q.chests100": "Abre 100 cofres", "nb.q.boss5": "Derrota a 5 jefes", "nb.q.k20000": "Derrota a 20 000 enemigos", "nb.q.heat3": "Gana con Calor 3", "nb.kb.bomber": "Volado por un kamikaze", "nb.kb.blinker": "Emboscado por un parpadeador", "nb.kb.healer": "Muerto por un sanador", "nb.wardenGo": "⚠ Aparece un GUARDIÁN — suelta un cofre dorado","nb.second": "¿Segunda oportunidad?", "nb.secondTxt": "Mira un vídeo corto para volver con la mitad de tu vida y una onda expansiva. Una vez por partida.", "nb.secondWatch": "📺 Ver y revivir", "nb.secondNo": "No, gracias", "nb.double": "📺 Duplicar créditos (+{n} ◈)", "nb.doubled": "¡Créditos duplicados!"});
Object.assign(de, {"nb.glow": "Leuchten (Bloom)", "nb.kb.wardenShot": "Von einem Wächter abgeschossen", "nb.otOver": "SIEG · VERLÄNGERUNG VORBEI", "nb.q.keysOnce": "Finde alle 3 Schlüssel einer Etappe", "nb.altarConfirm": "Erneut drücken, um den Boss jetzt zu rufen", "nb.qMore": "🏆 … und {n} weitere Aufträge", "nb.qt.kills": "Besiege {n} Gegner", "nb.qt.bosses": "Besiege {n} Bosse", "nb.qt.evos": "Entwickle {n} Waffen", "nb.qt.chests": "Öffne {n} Truhen", "nb.qt.gold": "Öffne {n} goldene Truhen", "nb.qt.wardens": "Besiege {n} Wächter", "nb.qt.bombers": "Zerstöre {n} Kamikazes", "nb.qt.vendor": "Kaufe {n} Gegenstände beim Händler", "nb.qt.itemdmg": "Verursache {n} Schaden mit Gegenständen", "nb.qt.ot": "Halte {n} s in der Verlängerung durch", "nb.qt.hops": "Schaffe {n} perfekte Hopser in Folge", "nb.qt.lvl": "Erreiche Level {n}", "nb.qt.wins": "Gewinne {n} Läufe", "nb.qt.heat": "Gewinne mit Hitze {n}", "nb.qt.keys": "Finde {n}-mal alle 3 Schlüssel einer Etappe", "nb.qt.winWith": "Gewinne einen Lauf mit {c}", "nb.qWeapon": "schaltet die Waffe {w} frei", "nb.pAltar": "[E] Boss-Altar — ruf den Boss jetzt (zusätzliche goldene Truhe bei ≥ 1:00 Restzeit)", "nb.pAltarOff": "Boss-Altar — der Boss ist schon da", "nb.pTithe": "[E] Schrein des Zehnten — ein Segen für ◆ {n}", "nb.sl.power": "Schaden", "nb.sl.haste": "Abklingzeit", "nb.sl.crit": "Krit", "nb.sl.area": "Fläche", "nb.sl.multi": "Projektile", "nb.sl.agile": "Tempo", "nb.sl.vital": "Max. LP", "nb.sl.regen": "Regen.", "nb.sl.armor": "Rüstung", "nb.sl.magnet": "Sammeln", "nb.sl.luck": "Glück", "nb.sl.greed": "Gold", "nb.sl.ruin": "Krit-Schaden", "nb.sl.shade": "Ausweichen", "nb.sl.wisdom": "EP", "nb.keyGot": "🔑 Datenschlüssel {n}/3", "nb.keysAll": "🔑 Alle 3 Schlüssel — eine legendäre Truhe erscheint!", "nb.kb.vent": "Von einem Lavaschlot verbrannt", "nb.w.flame": "Flammenwerfer", "nb.wd.flame": "Ein Feuerkegel in Richtung des nächsten Gegners.", "nb.evo.flame": "Inferno", "nb.evod.flame": "×2 Schaden, +40 % Reichweite, breiterer Kegel", "nb.w.aura": "Frostaura", "nb.wd.aura": "Eine eisige Aura, die alles um dich herum verletzt und verlangsamt.", "nb.evo.aura": "Absoluter Nullpunkt", "nb.evod.aura": "×2,2 Schaden, +50 % Radius, längere Verlangsamung", "nb.w.rail": "Railgun", "nb.wd.rail": "Eine durchschlagende Linie durch jeden Gegner auf ihrem Weg.", "nb.evo.rail": "Gauß-Lanze", "nb.evod.rail": "×2 Schaden, +2 Schienen, breiter", "nb.w.tornado": "Tornado", "nb.wd.tornado": "Wandernde Wirbelstürme, die Gegner ansaugen und zerfetzen.", "nb.evo.tornado": "Hurrikan", "nb.evod.tornado": "×2 Schaden, +2 Tornados, halten länger", "nb.w.toxic": "Giftpfützen", "nb.wd.toxic": "Giftpfützen entstehen unter Gegnern und zersetzen sie.", "nb.evo.toxic": "Seuche", "nb.evod.toxic": "×2 Schaden, +2 Pfützen, die auch verlangsamen", "nb.w.drones": "Drohnenschwarm", "nb.wd.drones": "Drohnen kreisen um dich und schießen von selbst.", "nb.evo.drones": "Schwarm", "nb.evod.drones": "×1,8 Schaden, +3 Drohnen, durchschlagende Schüsse", "nb.quests": "Aufträge", "nb.questsTxt": "Dauerhafte Ziele: jedes schaltet einen Gegenstand für die Truhen, Credits oder einen Laufbonus frei.", "nb.close": "Schließen", "nb.qItem": "schaltet {it} frei", "nb.qCredits": "+◈ {n} Credits", "nb.qBanish": "+1 Verbannen pro Lauf", "nb.qReroll": "+1 Neu würfeln pro Lauf", "nb.q.k500": "Besiege 500 Gegner", "nb.q.boss1": "Besiege einen Boss", "nb.q.stage2": "Erreiche den Hochofen", "nb.q.evo1": "Entwickle eine Waffe", "nb.q.chests10": "Öffne 10 Truhen in einem Lauf", "nb.q.hops5": "Schaffe 5 perfekte Hopser in Folge", "nb.q.lvl25": "Erreiche Level 25", "nb.q.warden": "Besiege einen Wächter", "nb.q.gold3": "Öffne 3 goldene Truhen", "nb.q.bombers": "Zerstöre 100 Kamikazes", "nb.q.itemdmg": "Verursache 25.000 Schaden mit Gegenständen", "nb.q.win": "Gewinne einen Lauf", "nb.q.k5000": "Besiege 5.000 Gegner", "nb.q.ot60": "Halte 60 s in der Verlängerung durch", "nb.q.vendor5": "Kaufe 5 Gegenstände beim Händler", "nb.q.evo10": "Entwickle 10 Waffen", "nb.q.time10": "Überlebe 10 Minuten", "nb.q.chests100": "Öffne 100 Truhen", "nb.q.boss5": "Besiege 5 Bosse", "nb.q.k20000": "Besiege 20.000 Gegner", "nb.q.heat3": "Gewinne mit Hitze 3", "nb.kb.bomber": "Von einem Kamikaze gesprengt", "nb.kb.blinker": "Von einem Blinker überfallen", "nb.kb.healer": "Von einem Heiler getötet", "nb.wardenGo": "⚠ Ein WÄCHTER erscheint — er lässt eine goldene Truhe fallen","nb.second": "Zweite Chance?", "nb.secondTxt": "Sieh dir ein kurzes Video an und kehre mit halber Gesundheit und einer Schockwelle zurück. Einmal pro Lauf.", "nb.secondWatch": "📺 Ansehen & wiederbeleben", "nb.secondNo": "Nein, danke", "nb.double": "📺 Credits verdoppeln (+{n} ◈)", "nb.doubled": "Credits verdoppelt!"});
Object.assign(it, {"nb.glow": "Bagliore", "nb.kb.wardenShot": "Abbattuto da un Guardiano", "nb.otOver": "VITTORIA · FINE DEI SUPPLEMENTARI", "nb.q.keysOnce": "Trova le 3 chiavi di una tappa", "nb.altarConfirm": "Premi di nuovo per evocare subito il boss", "nb.qMore": "🏆 … e altre {n} missioni", "nb.qt.kills": "Sconfiggi {n} nemici", "nb.qt.bosses": "Sconfiggi {n} boss", "nb.qt.evos": "Fai evolvere {n} armi", "nb.qt.chests": "Apri {n} forzieri", "nb.qt.gold": "Apri {n} forzieri d’oro", "nb.qt.wardens": "Sconfiggi {n} Guardiani", "nb.qt.bombers": "Distruggi {n} kamikaze", "nb.qt.vendor": "Compra {n} oggetti dal mercante", "nb.qt.itemdmg": "Infliggi {n} danni con gli oggetti", "nb.qt.ot": "Resisti {n} s nei Supplementari", "nb.qt.hops": "Concatena {n} balzi perfetti", "nb.qt.lvl": "Raggiungi il livello {n}", "nb.qt.wins": "Vinci {n} partite", "nb.qt.heat": "Vinci con Calore {n}", "nb.qt.keys": "Trova le 3 chiavi di una tappa {n} volte", "nb.qt.winWith": "Vinci una partita con {c}", "nb.qWeapon": "sblocca l’arma {w}", "nb.pAltar": "[E] Altare del boss — evoca subito il boss (forziere d’oro in più se resta ≥ 1:00)", "nb.pAltarOff": "Altare del boss — il boss è già qui", "nb.pTithe": "[E] Santuario della decima — una benedizione per ◆ {n}", "nb.sl.power": "Danni", "nb.sl.haste": "Ricarica", "nb.sl.crit": "Critico", "nb.sl.area": "Area", "nb.sl.multi": "Proiettili", "nb.sl.agile": "Velocità", "nb.sl.vital": "PS max", "nb.sl.regen": "Rigen.", "nb.sl.armor": "Armatura", "nb.sl.magnet": "Raccolta", "nb.sl.luck": "Fortuna", "nb.sl.greed": "Oro", "nb.sl.ruin": "Danni crit.", "nb.sl.shade": "Schivata", "nb.sl.wisdom": "XP", "nb.keyGot": "🔑 Chiave dati {n}/3", "nb.keysAll": "🔑 Tutte e 3 le chiavi: appare un forziere leggendario!", "nb.kb.vent": "Bruciato da una bocca di lava", "nb.w.flame": "Lanciafiamme", "nb.wd.flame": "Un cono di fuoco verso il nemico più vicino.", "nb.evo.flame": "Inferno", "nb.evod.flame": "×2 danni, +40% portata, cono più ampio", "nb.w.aura": "Aura di gelo", "nb.wd.aura": "Un’aura gelida che ferisce e rallenta tutto intorno a te.", "nb.evo.aura": "Zero assoluto", "nb.evod.aura": "×2,2 danni, +50% raggio, rallenta più a lungo", "nb.w.rail": "Cannone a rotaia", "nb.wd.rail": "Una linea perforante che attraversa ogni nemico sul suo percorso.", "nb.evo.rail": "Lancia di Gauss", "nb.evod.rail": "×2 danni, +2 rotaie, più larghe", "nb.w.tornado": "Tornado", "nb.wd.tornado": "Tornado erranti che risucchiano i nemici e li fanno a pezzi.", "nb.evo.tornado": "Uragano", "nb.evod.tornado": "×2 danni, +2 tornado, durano di più", "nb.w.toxic": "Pozze tossiche", "nb.wd.toxic": "Pozze tossiche compaiono sotto i nemici e li corrodono.", "nb.evo.toxic": "Piaga", "nb.evod.toxic": "×2 danni, +2 pozze che rallentano anche", "nb.w.drones": "Sciame di droni", "nb.wd.drones": "Droni che ti girano intorno e sparano da soli.", "nb.evo.drones": "Alveare", "nb.evod.drones": "×1,8 danni, +3 droni, colpi perforanti", "nb.quests": "Missioni", "nb.questsTxt": "Obiettivi permanenti: ognuno sblocca un oggetto per i forzieri, crediti o un bonus di partita.", "nb.close": "Chiudi", "nb.qItem": "sblocca {it}", "nb.qCredits": "+◈ {n} crediti", "nb.qBanish": "+1 Bandisci a ogni partita", "nb.qReroll": "+1 Rilancio a ogni partita", "nb.q.k500": "Sconfiggi 500 nemici", "nb.q.boss1": "Sconfiggi un boss", "nb.q.stage2": "Raggiungi la Fornace", "nb.q.evo1": "Fai evolvere un’arma", "nb.q.chests10": "Apri 10 forzieri in una partita", "nb.q.hops5": "Concatena 5 balzi perfetti", "nb.q.lvl25": "Raggiungi il livello 25", "nb.q.warden": "Sconfiggi un Guardiano", "nb.q.gold3": "Apri 3 forzieri d’oro", "nb.q.bombers": "Distruggi 100 kamikaze", "nb.q.itemdmg": "Infliggi 25.000 danni con gli oggetti", "nb.q.win": "Vinci una partita", "nb.q.k5000": "Sconfiggi 5.000 nemici", "nb.q.ot60": "Resisti 60 s nei Supplementari", "nb.q.vendor5": "Compra 5 oggetti dal mercante", "nb.q.evo10": "Fai evolvere 10 armi", "nb.q.time10": "Sopravvivi 10 minuti", "nb.q.chests100": "Apri 100 forzieri", "nb.q.boss5": "Sconfiggi 5 boss", "nb.q.k20000": "Sconfiggi 20.000 nemici", "nb.q.heat3": "Vinci con Calore 3", "nb.kb.bomber": "Fatto saltare da un kamikaze", "nb.kb.blinker": "Sorpreso da un lampeggiatore", "nb.kb.healer": "Ucciso da un guaritore", "nb.wardenGo": "⚠ Appare un GUARDIANO — lascia un forziere d’oro","nb.second": "Seconda possibilità?", "nb.secondTxt": "Guarda un breve video per tornare con metà della salute e un'onda d'urto. Una volta per partita.", "nb.secondWatch": "📺 Guarda e rinasci", "nb.secondNo": "No, grazie", "nb.double": "📺 Raddoppia i crediti (+{n} ◈)", "nb.doubled": "Crediti raddoppiati!"});
Object.assign(pt, {"nb.glow": "Brilho", "nb.kb.wardenShot": "Abatido por um Guardião", "nb.otOver": "VITÓRIA · FIM DA PRORROGAÇÃO", "nb.q.keysOnce": "Encontre as 3 chaves de uma fase", "nb.altarConfirm": "Pressione de novo para invocar o chefe agora", "nb.qMore": "🏆 … e mais {n} missões", "nb.qt.kills": "Derrote {n} inimigos", "nb.qt.bosses": "Derrote {n} chefes", "nb.qt.evos": "Evolua {n} armas", "nb.qt.chests": "Abra {n} baús", "nb.qt.gold": "Abra {n} baús dourados", "nb.qt.wardens": "Derrote {n} Guardiões", "nb.qt.bombers": "Destrua {n} kamikazes", "nb.qt.vendor": "Compre {n} itens do mercador", "nb.qt.itemdmg": "Cause {n} de dano com itens", "nb.qt.ot": "Aguente {n} s na Prorrogação", "nb.qt.hops": "Encadeie {n} pulos perfeitos", "nb.qt.lvl": "Chegue ao nível {n}", "nb.qt.wins": "Vença {n} partidas", "nb.qt.heat": "Vença com Calor {n}", "nb.qt.keys": "Encontre as 3 chaves de uma fase {n} vezes", "nb.qt.winWith": "Vença uma partida com {c}", "nb.qWeapon": "desbloqueia a arma {w}", "nb.pAltar": "[E] Altar do chefe — invoque o chefe agora (baú dourado extra se restar ≥ 1:00)", "nb.pAltarOff": "Altar do chefe — o chefe já está aqui", "nb.pTithe": "[E] Santuário do dízimo — uma bênção por ◆ {n}", "nb.sl.power": "Dano", "nb.sl.haste": "Recarga", "nb.sl.crit": "Crítico", "nb.sl.area": "Área", "nb.sl.multi": "Projéteis", "nb.sl.agile": "Velocidade", "nb.sl.vital": "PV máx.", "nb.sl.regen": "Regen.", "nb.sl.armor": "Armadura", "nb.sl.magnet": "Coleta", "nb.sl.luck": "Sorte", "nb.sl.greed": "Ouro", "nb.sl.ruin": "Dano crít.", "nb.sl.shade": "Esquiva", "nb.sl.wisdom": "XP", "nb.keyGot": "🔑 Chave de dados {n}/3", "nb.keysAll": "🔑 As 3 chaves — surge um baú lendário!", "nb.kb.vent": "Queimado por uma boca de lava", "nb.w.flame": "Lança-chamas", "nb.wd.flame": "Um cone de fogo na direção do inimigo mais próximo.", "nb.evo.flame": "Inferno", "nb.evod.flame": "×2 de dano, +40% de alcance, cone mais largo", "nb.w.aura": "Aura de gelo", "nb.wd.aura": "Uma aura gelada que fere e deixa lento tudo ao seu redor.", "nb.evo.aura": "Zero absoluto", "nb.evod.aura": "×2,2 de dano, +50% de raio, lentidão mais longa", "nb.w.rail": "Canhão de trilho", "nb.wd.rail": "Uma linha perfurante que atravessa todos os inimigos no caminho.", "nb.evo.rail": "Lança de Gauss", "nb.evod.rail": "×2 de dano, +2 trilhos, mais largos", "nb.w.tornado": "Tornado", "nb.wd.tornado": "Tornados errantes que puxam os inimigos e os despedaçam.", "nb.evo.tornado": "Furacão", "nb.evod.tornado": "×2 de dano, +2 tornados, duram mais", "nb.w.toxic": "Poças tóxicas", "nb.wd.toxic": "Poças tóxicas surgem sob os inimigos e os corroem.", "nb.evo.toxic": "Praga", "nb.evod.toxic": "×2 de dano, +2 poças que também deixam lento", "nb.w.drones": "Enxame de drones", "nb.wd.drones": "Drones giram ao seu redor e atiram sozinhos.", "nb.evo.drones": "Colmeia", "nb.evod.drones": "×1,8 de dano, +3 drones, tiros perfurantes", "nb.quests": "Missões", "nb.questsTxt": "Objetivos permanentes: cada um desbloqueia um item para os baús, créditos ou um bônus de partida.", "nb.close": "Fechar", "nb.qItem": "desbloqueia {it}", "nb.qCredits": "+◈ {n} créditos", "nb.qBanish": "+1 Banir em cada partida", "nb.qReroll": "+1 Trocar em cada partida", "nb.q.k500": "Derrote 500 inimigos", "nb.q.boss1": "Derrote um chefe", "nb.q.stage2": "Chegue à Fornalha", "nb.q.evo1": "Evolua uma arma", "nb.q.chests10": "Abra 10 baús em uma partida", "nb.q.hops5": "Encadeie 5 pulos perfeitos", "nb.q.lvl25": "Chegue ao nível 25", "nb.q.warden": "Derrote um Guardião", "nb.q.gold3": "Abra 3 baús dourados", "nb.q.bombers": "Destrua 100 kamikazes", "nb.q.itemdmg": "Cause 25.000 de dano com itens", "nb.q.win": "Vença uma partida", "nb.q.k5000": "Derrote 5.000 inimigos", "nb.q.ot60": "Aguente 60 s na Prorrogação", "nb.q.vendor5": "Compre 5 itens do mercador", "nb.q.evo10": "Evolua 10 armas", "nb.q.time10": "Sobreviva 10 minutos", "nb.q.chests100": "Abra 100 baús", "nb.q.boss5": "Derrote 5 chefes", "nb.q.k20000": "Derrote 20.000 inimigos", "nb.q.heat3": "Vença com Calor 3", "nb.kb.bomber": "Explodido por um kamikaze", "nb.kb.blinker": "Emboscado por um piscador", "nb.kb.healer": "Morto por um curandeiro", "nb.wardenGo": "⚠ Um GUARDIÃO aparece — ele solta um baú dourado","nb.second": "Segunda chance?", "nb.secondTxt": "Assista a um vídeo curto para voltar com metade da vida e uma onda de choque. Uma vez por partida.", "nb.secondWatch": "📺 Assistir e reviver", "nb.secondNo": "Não, obrigado", "nb.double": "📺 Dobrar créditos (+{n} ◈)", "nb.doubled": "Créditos dobrados!"});

// E11 : libellés de vitesse, sanctuaire de charge, portail, cause de la mort, record, Chaleur (Heat), raccourci boutique
Object.assign(en, {"nb.up.orbSpeed": "+{n}% orbit speed", "nb.up.projSpeed": "+{n}% projectile speed", "nb.pCharge": "Charging the shrine… {n}% — stay inside", "nb.portalGold": "◆ +{n} gold (leftover XP)", "nb.newBest": "★ New best time!", "nb.heatRec": "🔥 New Heat record for this character: {n}", "nb.heatUnlocked": "🔥 Heat unlocked: pick a harder tier in the menu for more credits", "nb.heat": "Heat", "nb.heatBest": "Best Heat won: {n}", "nb.heatInfo": "Enemies +{hp}% HP, +{dmg}% damage, +{sp}% spawns · credits +{cr}%", "nb.heatOff": "Normal difficulty", "nb.shopJump": "Shop", "nb.kb.drone": "Killed by a drone", "nb.kb.spike": "Killed by a spike", "nb.kb.brute": "Crushed by a brute", "nb.kb.gunner": "Killed by a gunner", "nb.kb.charger": "Run over by a charger", "nb.kb.splitter": "Killed by a splitter", "nb.kb.elite": "Killed by an elite", "nb.kb.bullet": "Killed by gunner fire", "nb.kb.eliteShot": "Killed by elite gunner fire", "nb.kb.boss": "Crushed by the boss", "nb.kb.bossShot": "Killed by the boss's bullets", "nb.kb.wave": "Caught by the boss's shockwave", "nb.kb.other": "Killed in action"});
Object.assign(fr, {"nb.up.orbSpeed": "+{n} % vitesse d'orbite", "nb.up.projSpeed": "+{n} % vitesse des projectiles", "nb.pCharge": "Sanctuaire en charge… {n} % — reste dedans", "nb.portalGold": "◆ +{n} or (XP restante)", "nb.newBest": "★ Nouveau record de temps !", "nb.heatRec": "🔥 Nouveau record de Chaleur pour ce personnage : {n}", "nb.heatUnlocked": "🔥 Chaleur débloquée : choisis un cran plus dur dans le menu pour plus de crédits", "nb.heat": "Chaleur", "nb.heatBest": "Meilleure Chaleur gagnée : {n}", "nb.heatInfo": "Ennemis +{hp} % PV, +{dmg} % dégâts, +{sp} % apparitions · crédits +{cr} %", "nb.heatOff": "Difficulté normale", "nb.shopJump": "Boutique", "nb.kb.drone": "Tué par un drone", "nb.kb.spike": "Tué par une pointe", "nb.kb.brute": "Écrasé par une brute", "nb.kb.gunner": "Tué par un tireur", "nb.kb.charger": "Renversé par un chargeur", "nb.kb.splitter": "Tué par un diviseur", "nb.kb.elite": "Tué par une élite", "nb.kb.bullet": "Tué par les tirs d'un tireur", "nb.kb.eliteShot": "Tué par les tirs d'un tireur d'élite", "nb.kb.boss": "Écrasé par le boss", "nb.kb.bossShot": "Tué par les balles du boss", "nb.kb.wave": "Pris dans l'onde de choc du boss", "nb.kb.other": "Tombé au combat"});
Object.assign(es, {"nb.up.orbSpeed": "+{n} % de velocidad de órbita", "nb.up.projSpeed": "+{n} % de velocidad de proyectil", "nb.pCharge": "Cargando el santuario… {n} % — quédate dentro", "nb.portalGold": "◆ +{n} de oro (XP sobrante)", "nb.newBest": "★ ¡Nuevo récord de tiempo!", "nb.heatRec": "🔥 Nuevo récord de Calor para este personaje: {n}", "nb.heatUnlocked": "🔥 Calor desbloqueado: elige un nivel más duro en el menú para ganar más créditos", "nb.heat": "Calor", "nb.heatBest": "Mejor Calor ganado: {n}", "nb.heatInfo": "Enemigos +{hp} % PV, +{dmg} % daño, +{sp} % apariciones · créditos +{cr} %", "nb.heatOff": "Dificultad normal", "nb.shopJump": "Tienda", "nb.kb.drone": "Te mató un dron", "nb.kb.spike": "Te mató una púa", "nb.kb.brute": "Te aplastó un bruto", "nb.kb.gunner": "Te mató un tirador", "nb.kb.charger": "Te arrolló un embestidor", "nb.kb.splitter": "Te mató un divisor", "nb.kb.elite": "Te mató un élite", "nb.kb.bullet": "Te mataron los disparos de un tirador", "nb.kb.eliteShot": "Te mataron los disparos de un tirador élite", "nb.kb.boss": "Te aplastó el jefe", "nb.kb.bossShot": "Te mataron las balas del jefe", "nb.kb.wave": "Te alcanzó la onda del jefe", "nb.kb.other": "Caído en combate"});
Object.assign(de, {"nb.up.orbSpeed": "+{n} % Umlauftempo", "nb.up.projSpeed": "+{n} % Geschosstempo", "nb.pCharge": "Schrein lädt… {n} % — bleib drin", "nb.portalGold": "◆ +{n} Gold (übrige XP)", "nb.newBest": "★ Neue Bestzeit!", "nb.heatRec": "🔥 Neuer Hitze-Rekord für diese Figur: {n}", "nb.heatUnlocked": "🔥 Hitze freigeschaltet: wähle im Menü eine härtere Stufe für mehr Credits", "nb.heat": "Hitze", "nb.heatBest": "Höchste gewonnene Hitze: {n}", "nb.heatInfo": "Gegner +{hp} % LP, +{dmg} % Schaden, +{sp} % Spawns · Credits +{cr} %", "nb.heatOff": "Normale Schwierigkeit", "nb.shopJump": "Shop", "nb.kb.drone": "Von einer Drohne erledigt", "nb.kb.spike": "Von einem Stachel erledigt", "nb.kb.brute": "Von einem Brocken zermalmt", "nb.kb.gunner": "Von einem Schützen erledigt", "nb.kb.charger": "Von einem Stürmer überrannt", "nb.kb.splitter": "Von einem Spalter erledigt", "nb.kb.elite": "Von einer Elite erledigt", "nb.kb.bullet": "Vom Feuer eines Schützen erledigt", "nb.kb.eliteShot": "Vom Feuer eines Elite-Schützen erledigt", "nb.kb.boss": "Vom Boss zermalmt", "nb.kb.bossShot": "Von den Kugeln des Bosses erledigt", "nb.kb.wave": "Von der Schockwelle des Bosses erwischt", "nb.kb.other": "Im Kampf gefallen"});
Object.assign(it, {"nb.up.orbSpeed": "+{n}% velocità orbitale", "nb.up.projSpeed": "+{n}% velocità dei proiettili", "nb.pCharge": "Santuario in carica… {n}% — resta dentro", "nb.portalGold": "◆ +{n} oro (XP avanzata)", "nb.newBest": "★ Nuovo record di tempo!", "nb.heatRec": "🔥 Nuovo record di Calore per questo personaggio: {n}", "nb.heatUnlocked": "🔥 Calore sbloccato: scegli un livello più duro nel menu per più crediti", "nb.heat": "Calore", "nb.heatBest": "Miglior Calore vinto: {n}", "nb.heatInfo": "Nemici +{hp}% PS, +{dmg}% danni, +{sp}% comparse · crediti +{cr}%", "nb.heatOff": "Difficoltà normale", "nb.shopJump": "Negozio", "nb.kb.drone": "Ucciso da un drone", "nb.kb.spike": "Ucciso da una punta", "nb.kb.brute": "Schiacciato da un bruto", "nb.kb.gunner": "Ucciso da un cecchino", "nb.kb.charger": "Travolto da un caricatore", "nb.kb.splitter": "Ucciso da un divisore", "nb.kb.elite": "Ucciso da un'élite", "nb.kb.bullet": "Ucciso dai colpi di un cecchino", "nb.kb.eliteShot": "Ucciso dai colpi di un cecchino d'élite", "nb.kb.boss": "Schiacciato dal boss", "nb.kb.bossShot": "Ucciso dai proiettili del boss", "nb.kb.wave": "Colpito dall'onda d'urto del boss", "nb.kb.other": "Caduto in battaglia"});
Object.assign(pt, {"nb.up.orbSpeed": "+{n}% de velocidade de órbita", "nb.up.projSpeed": "+{n}% de velocidade dos projéteis", "nb.pCharge": "Carregando o santuário… {n}% — fique dentro", "nb.portalGold": "◆ +{n} de ouro (XP restante)", "nb.newBest": "★ Novo recorde de tempo!", "nb.heatRec": "🔥 Novo recorde de Calor para este personagem: {n}", "nb.heatUnlocked": "🔥 Calor desbloqueado: escolha um nível mais difícil no menu para mais créditos", "nb.heat": "Calor", "nb.heatBest": "Melhor Calor vencido: {n}", "nb.heatInfo": "Inimigos +{hp}% PV, +{dmg}% dano, +{sp}% surgimentos · créditos +{cr}%", "nb.heatOff": "Dificuldade normal", "nb.shopJump": "Loja", "nb.kb.drone": "Morto por um drone", "nb.kb.spike": "Morto por um espinho", "nb.kb.brute": "Esmagado por um bruto", "nb.kb.gunner": "Morto por um atirador", "nb.kb.charger": "Atropelado por um investidor", "nb.kb.splitter": "Morto por um divisor", "nb.kb.elite": "Morto por um elite", "nb.kb.bullet": "Morto pelos tiros de um atirador", "nb.kb.eliteShot": "Morto pelos tiros de um atirador elite", "nb.kb.boss": "Esmagado pelo chefe", "nb.kb.bossShot": "Morto pelas balas do chefe", "nb.kb.wave": "Atingido pela onda de choque do chefe", "nb.kb.other": "Caído em combate"});

Object.assign(en, { 'nb.goldCr': '◆ {g} gold left → +{c} ◈ (included)' });
Object.assign(fr, { 'nb.goldCr': '◆ {g} or restant → +{c} ◈ (inclus)' });
Object.assign(es, { 'nb.goldCr': '◆ {g} de oro restante → +{c} ◈ (incluido)' });
Object.assign(de, { 'nb.goldCr': '◆ {g} Gold übrig → +{c} ◈ (enthalten)' });
Object.assign(it, { 'nb.goldCr': '◆ {g} oro rimasto → +{c} ◈ (incluso)' });
Object.assign(pt, { 'nb.goldCr': '◆ {g} de ouro restante → +{c} ◈ (incluído)' });

Object.assign(en, { 'nb.padOn': '🎮 Controller connected', 'nb.keysPad': '🎮 <b>Left stick</b> move · <b>Right stick</b> camera · <b>A</b> jump (x2) · <b>B</b> slide · <b>X</b> interact · <b>Start</b> pause · level-ups: <b>←/→</b> then <b>A</b>, <b>Y</b> reroll' });
Object.assign(fr, { 'nb.padOn': '🎮 Manette connectée', 'nb.keysPad': '🎮 <b>Stick gauche</b> bouger · <b>Stick droit</b> caméra · <b>A</b> sauter (x2) · <b>B</b> glisser · <b>X</b> interagir · <b>Start</b> pause · niveaux : <b>←/→</b> puis <b>A</b>, <b>Y</b> relancer' });
Object.assign(es, { 'nb.padOn': '🎮 Mando conectado', 'nb.keysPad': '🎮 <b>Stick izquierdo</b> moverse · <b>Stick derecho</b> cámara · <b>A</b> saltar (x2) · <b>B</b> barrida · <b>X</b> interactuar · <b>Start</b> pausa · niveles: <b>←/→</b> y <b>A</b>, <b>Y</b> tirar de nuevo' });
Object.assign(de, { 'nb.padOn': '🎮 Controller verbunden', 'nb.keysPad': '🎮 <b>Linker Stick</b> bewegen · <b>Rechter Stick</b> Kamera · <b>A</b> springen (x2) · <b>B</b> rutschen · <b>X</b> interagieren · <b>Start</b> Pause · Stufen: <b>←/→</b> dann <b>A</b>, <b>Y</b> neu ziehen' });
Object.assign(it, { 'nb.padOn': '🎮 Controller collegato', 'nb.keysPad': '🎮 <b>Stick sinistro</b> muoviti · <b>Stick destro</b> telecamera · <b>A</b> salta (x2) · <b>B</b> scivola · <b>X</b> interagisci · <b>Start</b> pausa · livelli: <b>←/→</b> poi <b>A</b>, <b>Y</b> rilancia' });
Object.assign(pt, { 'nb.padOn': '🎮 Controle conectado', 'nb.keysPad': '🎮 <b>Analógico esquerdo</b> mover · <b>Analógico direito</b> câmera · <b>A</b> pular (x2) · <b>B</b> deslizar · <b>X</b> interagir · <b>Start</b> pausa · níveis: <b>←/→</b> e <b>A</b>, <b>Y</b> sortear de novo' });

// 1.16.0 : trois armes (drop de basse, caisse claire, sillon) et leurs évolutions
Object.assign(en, {"nb.w.drop": "Bass Drop", "nb.wd.drop": "A bass note falls on the biggest crowd: warning ring, then impact.", "nb.evo.drop": "Sub Quake", "nb.evod.drop": "×2 damage, wider, plus an aftershock that slows", "nb.w.scatter": "Snare Shot", "nb.wd.scatter": "A short-range spread of pellets with heavy knockback.", "nb.evo.scatter": "Drumroll", "nb.evod.scatter": "×1.6 damage, +3 pellets, pierce, a second volley", "nb.w.groove": "Groove Trail", "nb.wd.groove": "Running leaves glowing notes behind you that hurt whatever steps on them.", "nb.evo.groove": "Endless Groove", "nb.evod.groove": "×2 damage, wider notes that last longer and slow"});
Object.assign(fr, {"nb.w.drop": "Drop de basse", "nb.wd.drop": "Une note de basse tombe sur le plus gros groupe : cercle d’alerte, puis impact.", "nb.evo.drop": "Séisme sub", "nb.evod.drop": "×2 dégâts, plus large, et une réplique qui ralentit", "nb.w.scatter": "Caisse claire", "nb.wd.scatter": "Une gerbe de plombs à courte portée, qui repousse fort.", "nb.evo.scatter": "Roulement", "nb.evod.scatter": "×1,6 dégâts, +3 plombs, perforants, deuxième salve", "nb.w.groove": "Sillon", "nb.wd.groove": "En courant, tu laisses des notes lumineuses qui blessent ce qui marche dessus.", "nb.evo.groove": "Sillon infini", "nb.evod.groove": "×2 dégâts, notes plus larges, plus durables, qui ralentissent"});
Object.assign(es, {"nb.w.drop": "Drop de bajo", "nb.wd.drop": "Una nota de bajo cae sobre el grupo más grande: aviso y luego impacto.", "nb.evo.drop": "Terremoto sub", "nb.evod.drop": "×2 de daño, más amplio y una réplica que ralentiza", "nb.w.scatter": "Caja clara", "nb.wd.scatter": "Una ráfaga de perdigones de corto alcance que empuja fuerte.", "nb.evo.scatter": "Redoble", "nb.evod.scatter": "×1,6 de daño, +3 perdigones, perforantes, segunda ráfaga", "nb.w.groove": "Surco", "nb.wd.groove": "Al correr dejas notas luminosas que hieren a quien las pisa.", "nb.evo.groove": "Surco infinito", "nb.evod.groove": "×2 de daño, notas más anchas y duraderas que ralentizan"});
Object.assign(de, {"nb.w.drop": "Bass-Drop", "nb.wd.drop": "Eine Bassnote fällt auf die größte Gruppe: Warnring, dann Einschlag.", "nb.evo.drop": "Sub-Beben", "nb.evod.drop": "×2 Schaden, breiter, dazu ein Nachbeben, das verlangsamt", "nb.w.scatter": "Snare-Schuss", "nb.wd.scatter": "Eine Schrotgarbe mit kurzer Reichweite und starkem Rückstoß.", "nb.evo.scatter": "Trommelwirbel", "nb.evod.scatter": "×1,6 Schaden, +3 Schrote, durchschlagend, zweite Salve", "nb.w.groove": "Rille", "nb.wd.groove": "Beim Laufen hinterlässt du leuchtende Noten, die alles verletzen, was darauf tritt.", "nb.evo.groove": "Endlose Rille", "nb.evod.groove": "×2 Schaden, breitere Noten, die länger halten und verlangsamen"});
Object.assign(it, {"nb.w.drop": "Drop di basso", "nb.wd.drop": "Una nota di basso cade sul gruppo più grande: cerchio d’allarme, poi impatto.", "nb.evo.drop": "Sisma sub", "nb.evod.drop": "×2 danni, più ampio, più una replica che rallenta", "nb.w.scatter": "Rullante", "nb.wd.scatter": "Una rosa di pallini a corto raggio che respinge forte.", "nb.evo.scatter": "Rullo di tamburi", "nb.evod.scatter": "×1,6 danni, +3 pallini, perforanti, seconda raffica", "nb.w.groove": "Solco", "nb.wd.groove": "Correndo lasci note luminose che feriscono chi ci passa sopra.", "nb.evo.groove": "Solco infinito", "nb.evod.groove": "×2 danni, note più larghe e durature che rallentano"});
Object.assign(pt, {"nb.w.drop": "Drop de grave", "nb.wd.drop": "Uma nota grave cai sobre o maior grupo: anel de alerta, depois impacto.", "nb.evo.drop": "Terremoto sub", "nb.evod.drop": "×2 de dano, mais largo e um tremor que deixa lento", "nb.w.scatter": "Caixa clara", "nb.wd.scatter": "Uma rajada de chumbinhos de curto alcance que empurra forte.", "nb.evo.scatter": "Rufar", "nb.evod.scatter": "×1,6 de dano, +3 chumbinhos, perfurantes, segunda rajada", "nb.w.groove": "Sulco", "nb.wd.groove": "Correndo, você deixa notas luminosas que ferem quem pisa nelas.", "nb.evo.groove": "Sulco infinito", "nb.evod.groove": "×2 de dano, notas mais largas e duradouras que deixam lento"});

// 1.17.0 : défi du jour (même carte, héros imposé, deux modificateurs, record, série)
Object.assign(en, {
  'nb.dTitle': 'Daily challenge', 'nb.dStreak': v => `${v.n} ${s(v.n, 'day', 'days')}`, 'nb.dStreakTip': 'Streak: days in a row with a validated daily challenge',
  'nb.dLent': 'lent for today', 'nb.dBest': 'Today’s best: {n}', 'nb.dTries': v => `${v.n} ${s(v.n, 'try', 'tries')}`, 'nb.dNone': 'Same map for everyone today. Last {t} to validate the day.',
  'nb.dWeek': 'Last 7 days', 'nb.dNext': 'new one in {h} h {m} min', 'nb.dPlay': 'Play the daily · ◈ +{n}', 'nb.dAgain': 'Beat today’s best',
  'nb.dScore': 'Daily score', 'nb.dRec': '🏅 New best today: {n}!', 'nb.dDone': v => `📅 Day validated: ◈ +${v.n} · streak ${v.s} ${s(v.s, 'day', 'days')}`,
  'nb.dShort': 'Last {t} to validate the day (streak and bonus)', 'nb.dStale': 'Started yesterday: not counted for today', 'nb.dGo': 'DAILY CHALLENGE — {mods}', 'nb.dTag': 'DAILY',
  'nb.dm.glass': 'Glass Cannon', 'nb.dm.horde': 'Tidal Wave', 'nb.dm.rich': 'Gold Rush', 'nb.dm.swift': 'Double Time', 'nb.dm.crit': 'Razor Edge', 'nb.dm.echo': 'Feedback', 'nb.dm.giants': 'Colossi', 'nb.dm.float': 'Zero-G',
  'nb.dmd.glass': '−40% max HP, +40% damage', 'nb.dmd.horde': '+35% enemies, +20% XP', 'nb.dmd.rich': 'double gold, chests 50% pricier', 'nb.dmd.swift': 'you and the enemies +15% speed',
  'nb.dmd.crit': '+15% crit, +50% crit damage, no regen', 'nb.dmd.echo': 'an extra elite every ~40 s, +1 luck', 'nb.dmd.giants': 'enemies +30% HP and +30% XP', 'nb.dmd.float': 'gravity −35%, +1 jump',
  'nb.qt.daily': v => v.n === '1' || v.n === 1 ? 'Validate a daily challenge' : `Validate ${v.n} daily challenges`, 'nb.qt.hrank': 'Reach hero rank {n}', 'nb.qt.dstreak': 'Reach a {n}-day daily streak', 'nb.qt.dscore': 'Score {n} in a daily challenge',
});
Object.assign(fr, {
  'nb.dTitle': 'Défi du jour', 'nb.dStreak': v => `${v.n} ${s(v.n, 'jour', 'jours')}`, 'nb.dStreakTip': 'Série : jours d’affilée avec un défi du jour validé',
  'nb.dLent': 'prêté pour la journée', 'nb.dBest': 'Record du jour : {n}', 'nb.dTries': v => `${v.n} ${s(v.n, 'essai', 'essais')}`, 'nb.dNone': 'La même carte pour tous aujourd’hui. Tiens {t} pour valider la journée.',
  'nb.dWeek': '7 derniers jours', 'nb.dNext': 'le prochain dans {h} h {m} min', 'nb.dPlay': 'Jouer le défi · ◈ +{n}', 'nb.dAgain': 'Battre le record du jour',
  'nb.dScore': 'Score du défi', 'nb.dRec': '🏅 Nouveau record du jour : {n} !', 'nb.dDone': v => `📅 Journée validée : ◈ +${v.n} · série de ${v.s} ${s(v.s, 'jour', 'jours')}`,
  'nb.dShort': 'Tiens {t} pour valider la journée (série et prime)', 'nb.dStale': 'Commencé hier : ne compte pas pour aujourd’hui', 'nb.dGo': 'DÉFI DU JOUR — {mods}', 'nb.dTag': 'DÉFI',
  'nb.dm.glass': 'Canon de verre', 'nb.dm.horde': 'Marée', 'nb.dm.rich': 'Ruée vers l’or', 'nb.dm.swift': 'Tempo double', 'nb.dm.crit': 'Fil du rasoir', 'nb.dm.echo': 'Larsen', 'nb.dm.giants': 'Colosses', 'nb.dm.float': 'Apesanteur',
  'nb.dmd.glass': 'PV max −40 %, dégâts +40 %', 'nb.dmd.horde': '+35 % d’ennemis, +20 % d’XP', 'nb.dmd.rich': 'or doublé, coffres 50 % plus chers', 'nb.dmd.swift': 'toi et les ennemis +15 % de vitesse',
  'nb.dmd.crit': '+15 % de crit, +50 % de dégâts critiques, pas de régénération', 'nb.dmd.echo': 'une élite de plus toutes les ~40 s, +1 chance', 'nb.dmd.giants': 'ennemis +30 % de PV et +30 % d’XP', 'nb.dmd.float': 'gravité −35 %, +1 saut',
  'nb.qt.daily': v => v.n === '1' || v.n === 1 ? 'Valide un défi du jour' : `Valide ${v.n} défis du jour`, 'nb.qt.hrank': 'Atteins le rang {n} avec un héros', 'nb.qt.dstreak': 'Atteins une série de {n} jours', 'nb.qt.dscore': 'Marque {n} points dans un défi du jour',
});
Object.assign(es, {
  'nb.dTitle': 'Desafío diario', 'nb.dStreak': v => `${v.n} ${s(v.n, 'día', 'días')}`, 'nb.dStreakTip': 'Racha: días seguidos con un desafío diario validado',
  'nb.dLent': 'prestado por hoy', 'nb.dBest': 'Récord de hoy: {n}', 'nb.dTries': v => `${v.n} ${s(v.n, 'intento', 'intentos')}`, 'nb.dNone': 'El mismo mapa para todos hoy. Aguanta {t} para validar el día.',
  'nb.dWeek': 'Últimos 7 días', 'nb.dNext': 'el próximo en {h} h {m} min', 'nb.dPlay': 'Jugar el desafío · ◈ +{n}', 'nb.dAgain': 'Superar el récord de hoy',
  'nb.dScore': 'Puntuación del desafío', 'nb.dRec': '🏅 ¡Nuevo récord de hoy: {n}!', 'nb.dDone': v => `📅 Día validado: ◈ +${v.n} · racha de ${v.s} ${s(v.s, 'día', 'días')}`,
  'nb.dShort': 'Aguanta {t} para validar el día (racha y premio)', 'nb.dStale': 'Empezado ayer: no cuenta para hoy', 'nb.dGo': 'DESAFÍO DIARIO — {mods}', 'nb.dTag': 'DESAFÍO',
  'nb.dm.glass': 'Cañón de cristal', 'nb.dm.horde': 'Marea', 'nb.dm.rich': 'Fiebre del oro', 'nb.dm.swift': 'Doble tempo', 'nb.dm.crit': 'Filo de navaja', 'nb.dm.echo': 'Acople', 'nb.dm.giants': 'Colosos', 'nb.dm.float': 'Ingravidez',
  'nb.dmd.glass': '−40 % de PV máx., +40 % de daño', 'nb.dmd.horde': '+35 % de enemigos, +20 % de XP', 'nb.dmd.rich': 'oro doble, cofres un 50 % más caros', 'nb.dmd.swift': 'tú y los enemigos +15 % de velocidad',
  'nb.dmd.crit': '+15 % de crítico, +50 % de daño crítico, sin regeneración', 'nb.dmd.echo': 'una élite más cada ~40 s, +1 suerte', 'nb.dmd.giants': 'enemigos +30 % de PV y +30 % de XP', 'nb.dmd.float': 'gravedad −35 %, +1 salto',
  'nb.qt.daily': v => v.n === '1' || v.n === 1 ? 'Valida un desafío diario' : `Valida ${v.n} desafíos diarios`, 'nb.qt.hrank': 'Alcanza el rango {n} con un héroe', 'nb.qt.dstreak': 'Consigue una racha de {n} días', 'nb.qt.dscore': 'Logra {n} puntos en un desafío diario',
});
Object.assign(de, {
  'nb.dTitle': 'Tagesherausforderung', 'nb.dStreak': v => `${v.n} ${s(v.n, 'Tag', 'Tage')}`, 'nb.dStreakTip': 'Serie: Tage in Folge mit bestandener Tagesherausforderung',
  'nb.dLent': 'heute geliehen', 'nb.dBest': 'Tagesrekord: {n}', 'nb.dTries': v => `${v.n} ${s(v.n, 'Versuch', 'Versuche')}`, 'nb.dNone': 'Heute für alle dieselbe Karte. Halte {t} durch, um den Tag zu werten.',
  'nb.dWeek': 'Letzte 7 Tage', 'nb.dNext': 'neue in {h} Std. {m} Min.', 'nb.dPlay': 'Herausforderung spielen · ◈ +{n}', 'nb.dAgain': 'Tagesrekord schlagen',
  'nb.dScore': 'Tagespunkte', 'nb.dRec': '🏅 Neuer Tagesrekord: {n}!', 'nb.dDone': v => `📅 Tag gewertet: ◈ +${v.n} · Serie ${v.s} ${s(v.s, 'Tag', 'Tage')}`,
  'nb.dShort': 'Halte {t} durch, um den Tag zu werten (Serie und Bonus)', 'nb.dStale': 'Gestern begonnen: zählt nicht für heute', 'nb.dGo': 'TAGESHERAUSFORDERUNG — {mods}', 'nb.dTag': 'TAG',
  'nb.dm.glass': 'Glaskanone', 'nb.dm.horde': 'Flutwelle', 'nb.dm.rich': 'Goldrausch', 'nb.dm.swift': 'Doppeltempo', 'nb.dm.crit': 'Rasierklinge', 'nb.dm.echo': 'Rückkopplung', 'nb.dm.giants': 'Kolosse', 'nb.dm.float': 'Schwerelos',
  'nb.dmd.glass': '−40 % max. LP, +40 % Schaden', 'nb.dmd.horde': '+35 % Gegner, +20 % EP', 'nb.dmd.rich': 'doppeltes Gold, Kisten 50 % teurer', 'nb.dmd.swift': 'du und die Gegner +15 % Tempo',
  'nb.dmd.crit': '+15 % Krit, +50 % Kritschaden, keine Regeneration', 'nb.dmd.echo': 'alle ~40 s eine Elite mehr, +1 Glück', 'nb.dmd.giants': 'Gegner +30 % LP und +30 % EP', 'nb.dmd.float': 'Schwerkraft −35 %, +1 Sprung',
  'nb.qt.daily': v => v.n === '1' || v.n === 1 ? 'Bestehe eine Tagesherausforderung' : `Bestehe ${v.n} Tagesherausforderungen`, 'nb.qt.hrank': 'Erreiche mit einem Helden Rang {n}', 'nb.qt.dstreak': 'Erreiche eine Serie von {n} Tagen', 'nb.qt.dscore': 'Erziele {n} Punkte in einer Tagesherausforderung',
});
Object.assign(it, {
  'nb.dTitle': 'Sfida del giorno', 'nb.dStreak': v => `${v.n} ${s(v.n, 'giorno', 'giorni')}`, 'nb.dStreakTip': 'Serie: giorni di fila con una sfida del giorno convalidata',
  'nb.dLent': 'in prestito per oggi', 'nb.dBest': 'Record di oggi: {n}', 'nb.dTries': v => `${v.n} ${s(v.n, 'tentativo', 'tentativi')}`, 'nb.dNone': 'Oggi la stessa mappa per tutti. Resisti {t} per convalidare la giornata.',
  'nb.dWeek': 'Ultimi 7 giorni', 'nb.dNext': 'la prossima tra {h} h {m} min', 'nb.dPlay': 'Gioca la sfida · ◈ +{n}', 'nb.dAgain': 'Batti il record di oggi',
  'nb.dScore': 'Punteggio della sfida', 'nb.dRec': '🏅 Nuovo record di oggi: {n}!', 'nb.dDone': v => `📅 Giornata convalidata: ◈ +${v.n} · serie di ${v.s} ${s(v.s, 'giorno', 'giorni')}`,
  'nb.dShort': 'Resisti {t} per convalidare la giornata (serie e premio)', 'nb.dStale': 'Iniziata ieri: non conta per oggi', 'nb.dGo': 'SFIDA DEL GIORNO — {mods}', 'nb.dTag': 'SFIDA',
  'nb.dm.glass': 'Cannone di vetro', 'nb.dm.horde': 'Marea', 'nb.dm.rich': 'Febbre dell’oro', 'nb.dm.swift': 'Tempo doppio', 'nb.dm.crit': 'Filo del rasoio', 'nb.dm.echo': 'Larsen', 'nb.dm.giants': 'Colossi', 'nb.dm.float': 'Gravità zero',
  'nb.dmd.glass': '−40% PV max, +40% danni', 'nb.dmd.horde': '+35% nemici, +20% XP', 'nb.dmd.rich': 'oro doppio, forzieri più cari del 50%', 'nb.dmd.swift': 'tu e i nemici +15% di velocità',
  'nb.dmd.crit': '+15% critico, +50% danni critici, niente rigenerazione', 'nb.dmd.echo': 'un’élite in più ogni ~40 s, +1 fortuna', 'nb.dmd.giants': 'nemici +30% PV e +30% XP', 'nb.dmd.float': 'gravità −35%, +1 salto',
  'nb.qt.daily': v => v.n === '1' || v.n === 1 ? 'Convalida una sfida del giorno' : `Convalida ${v.n} sfide del giorno`, 'nb.qt.hrank': 'Raggiungi il rango {n} con un eroe', 'nb.qt.dstreak': 'Raggiungi una serie di {n} giorni', 'nb.qt.dscore': 'Fai {n} punti in una sfida del giorno',
});
Object.assign(pt, {
  'nb.dTitle': 'Desafio do dia', 'nb.dStreak': v => `${v.n} ${s(v.n, 'dia', 'dias')}`, 'nb.dStreakTip': 'Sequência: dias seguidos com um desafio do dia validado',
  'nb.dLent': 'emprestado por hoje', 'nb.dBest': 'Recorde de hoje: {n}', 'nb.dTries': v => `${v.n} ${s(v.n, 'tentativa', 'tentativas')}`, 'nb.dNone': 'O mesmo mapa para todos hoje. Aguente {t} para validar o dia.',
  'nb.dWeek': 'Últimos 7 dias', 'nb.dNext': 'o próximo em {h} h {m} min', 'nb.dPlay': 'Jogar o desafio · ◈ +{n}', 'nb.dAgain': 'Bater o recorde de hoje',
  'nb.dScore': 'Pontuação do desafio', 'nb.dRec': '🏅 Novo recorde de hoje: {n}!', 'nb.dDone': v => `📅 Dia validado: ◈ +${v.n} · sequência de ${v.s} ${s(v.s, 'dia', 'dias')}`,
  'nb.dShort': 'Aguente {t} para validar o dia (sequência e bônus)', 'nb.dStale': 'Começou ontem: não conta para hoje', 'nb.dGo': 'DESAFIO DO DIA — {mods}', 'nb.dTag': 'DESAFIO',
  'nb.dm.glass': 'Canhão de vidro', 'nb.dm.horde': 'Maré', 'nb.dm.rich': 'Corrida do ouro', 'nb.dm.swift': 'Tempo dobrado', 'nb.dm.crit': 'Fio da navalha', 'nb.dm.echo': 'Microfonia', 'nb.dm.giants': 'Colossos', 'nb.dm.float': 'Gravidade zero',
  'nb.dmd.glass': '−40% de PV máx., +40% de dano', 'nb.dmd.horde': '+35% de inimigos, +20% de XP', 'nb.dmd.rich': 'ouro em dobro, baús 50% mais caros', 'nb.dmd.swift': 'você e os inimigos +15% de velocidade',
  'nb.dmd.crit': '+15% de crítico, +50% de dano crítico, sem regeneração', 'nb.dmd.echo': 'uma elite a mais a cada ~40 s, +1 sorte', 'nb.dmd.giants': 'inimigos +30% de PV e +30% de XP', 'nb.dmd.float': 'gravidade −35%, +1 pulo',
  'nb.qt.daily': v => v.n === '1' || v.n === 1 ? 'Valide um desafio do dia' : `Valide ${v.n} desafios do dia`, 'nb.qt.hrank': 'Alcance o posto {n} com um herói', 'nb.qt.dstreak': 'Alcance uma sequência de {n} dias', 'nb.qt.dscore': 'Faça {n} pontos em um desafio do dia',
});

Object.assign(en, {"nb.calm": "Calm effects", "nb.calmNote": "(no freeze-frames, zoom kicks, white flashes or pulsing red edge)", "nb.vib": "Vibration", "nb.invY": "Invert vertical look"});
Object.assign(fr, {"nb.calm": "Effets calmes", "nb.calmNote": "(ni arrêt sur image, ni coup de zoom, ni éclair blanc, ni bord rouge qui pulse)", "nb.vib": "Vibration", "nb.invY": "Inverser le regard vertical"});
Object.assign(es, {"nb.calm": "Efectos suaves", "nb.calmNote": "(sin congelados de imagen, sacudidas de zoom, destellos blancos ni borde rojo que palpita)", "nb.vib": "Vibración", "nb.invY": "Invertir la mirada vertical"});
Object.assign(de, {"nb.calm": "Ruhige Effekte", "nb.calmNote": "(keine Standbilder, Zoomstöße, weißen Blitze oder pulsierender roter Rand)", "nb.vib": "Vibration", "nb.invY": "Vertikale Blickrichtung umkehren"});
Object.assign(it, {"nb.calm": "Effetti calmi", "nb.calmNote": "(niente fermo immagine, scatti di zoom, lampi bianchi o bordo rosso pulsante)", "nb.vib": "Vibrazione", "nb.invY": "Inverti lo sguardo verticale"});
Object.assign(pt, {"nb.calm": "Efeitos calmos", "nb.calmNote": "(sem congelamentos de imagem, trancos de zoom, clarões brancos nem borda vermelha pulsante)", "nb.vib": "Vibração", "nb.invY": "Inverter o olhar vertical"});
// 1.20.0 : confort — accessibilité (texte plus grand, sous-titres des dangers), manette dans les menus
Object.assign(en, {"nb.big": "Larger text", "nb.subs": "Danger captions", "nb.setJump": "Settings", "nb.cap.boss": "Boss attack incoming", "nb.cap.vent": "Lava vent erupting", "nb.cap.fuse": "Kamikaze about to blow", "nb.cap.charge": "Charger lining up", "nb.keysPadMenu": "menus: <b>D-pad</b> or <b>stick</b>, <b>A</b> select, <b>B</b> back"});
Object.assign(fr, {"nb.big": "Texte plus grand", "nb.subs": "Sous-titres des dangers", "nb.setJump": "Réglages", "nb.cap.boss": "Attaque du boss imminente", "nb.cap.vent": "Éruption de lave", "nb.cap.fuse": "Kamikaze sur le point d’exploser", "nb.cap.charge": "Un chargeur prend son élan", "nb.keysPadMenu": "menus : <b>croix</b> ou <b>stick</b>, <b>A</b> valider, <b>B</b> retour"});
Object.assign(es, {"nb.big": "Texto más grande", "nb.subs": "Subtítulos de peligros", "nb.setJump": "Ajustes", "nb.cap.boss": "Ataque del jefe inminente", "nb.cap.vent": "Erupción de lava", "nb.cap.fuse": "Kamikaze a punto de estallar", "nb.cap.charge": "Un embestidor toma impulso", "nb.keysPadMenu": "menús: <b>cruceta</b> o <b>stick</b>, <b>A</b> elegir, <b>B</b> volver"});
Object.assign(de, {"nb.big": "Größerer Text", "nb.subs": "Gefahren-Untertitel", "nb.setJump": "Einstellungen", "nb.cap.boss": "Boss-Angriff steht bevor", "nb.cap.vent": "Lava-Ausbruch", "nb.cap.fuse": "Kamikaze kurz vor der Explosion", "nb.cap.charge": "Ein Stürmer holt Anlauf", "nb.keysPadMenu": "Menüs: <b>Steuerkreuz</b> oder <b>Stick</b>, <b>A</b> wählen, <b>B</b> zurück"});
Object.assign(it, {"nb.big": "Testo più grande", "nb.subs": "Sottotitoli dei pericoli", "nb.setJump": "Impostazioni", "nb.cap.boss": "Attacco del boss in arrivo", "nb.cap.vent": "Eruzione di lava", "nb.cap.fuse": "Kamikaze sta per esplodere", "nb.cap.charge": "Un caricatore prende la rincorsa", "nb.keysPadMenu": "menu: <b>croce</b> o <b>stick</b>, <b>A</b> scegli, <b>B</b> indietro"});
Object.assign(pt, {"nb.big": "Texto maior", "nb.subs": "Legendas de perigo", "nb.setJump": "Ajustes", "nb.cap.boss": "Ataque do chefe iminente", "nb.cap.vent": "Erupção de lava", "nb.cap.fuse": "Kamikaze prestes a explodir", "nb.cap.charge": "Um investidor toma impulso", "nb.keysPadMenu": "menus: <b>direcional</b> ou <b>analógico</b>, <b>A</b> escolher, <b>B</b> voltar"});

// pause automatique en arrière-plan (1.24.0)
Object.assign(en, {"nb.autoPause": "Auto-pause when the app loses focus"});
Object.assign(fr, {"nb.autoPause": "Pause automatique quand l’appli passe en arrière-plan"});
Object.assign(es, {"nb.autoPause": "Pausa automática al salir de la app"});
Object.assign(de, {"nb.autoPause": "Automatische Pause beim Verlassen der App"});
Object.assign(it, {"nb.autoPause": "Pausa automatica quando l’app va in secondo piano"});
Object.assign(pt, {"nb.autoPause": "Pausa automática ao sair do app"});

// classements natifs (1.21.0, applis seulement)
const LB = {
  en: { share: '📤 Share my result', shared: 'Result copied — paste it anywhere', shareTxt: 'Synth Horde · Daily {date} · {res} {score} · {time} · {hero}', lbBtn: 'Leaderboard', lbAll: 'Leaderboards', lbDailyTip: 'Daily challenge leaderboard', 'lb.daily': 'Daily challenge', 'lb.survival': 'Best survival',
    'lb.title': 'Leaderboards', 'lb.top': 'Top 10', 'lb.around': 'Around you', 'lb.empty': 'No score yet: be the first!', 'lb.offline': 'Leaderboard unavailable right now.', 'lb.loading': 'Loading…', 'lb.today': 'Today (UTC)' },
  fr: { share: '📤 Partager mon résultat', shared: 'Résultat copié — colle-le où tu veux', shareTxt: 'Synth Horde · Défi du {date} · {res} {score} · {time} · {hero}', lbBtn: 'Classement', lbAll: 'Classements', lbDailyTip: 'Classement du défi du jour', 'lb.daily': 'Défi du jour', 'lb.survival': 'Meilleure survie',
    'lb.title': 'Classements', 'lb.top': 'Top 10', 'lb.around': 'Autour de toi', 'lb.empty': 'Aucun score pour l’instant : sois le premier !', 'lb.offline': 'Classement indisponible pour le moment.', 'lb.loading': 'Chargement…', 'lb.today': 'Aujourd’hui (UTC)' },
  es: { share: '📤 Compartir mi resultado', shared: 'Resultado copiado: pégalo donde quieras', shareTxt: 'Synth Horde · Reto del {date} · {res} {score} · {time} · {hero}', lbBtn: 'Clasificación', lbAll: 'Clasificaciones', lbDailyTip: 'Clasificación del desafío diario', 'lb.daily': 'Desafío diario', 'lb.survival': 'Mejor supervivencia',
    'lb.title': 'Clasificaciones', 'lb.top': 'Top 10', 'lb.around': 'A tu alrededor', 'lb.empty': 'Aún no hay puntuaciones: ¡sé el primero!', 'lb.offline': 'Clasificación no disponible ahora mismo.', 'lb.loading': 'Cargando…', 'lb.today': 'Hoy (UTC)' },
  de: { share: '📤 Ergebnis teilen', shared: 'Ergebnis kopiert – füge es überall ein', shareTxt: 'Synth Horde · Tagesziel {date} · {res} {score} · {time} · {hero}', lbBtn: 'Bestenliste', lbAll: 'Bestenlisten', lbDailyTip: 'Bestenliste der Tagesherausforderung', 'lb.daily': 'Tagesherausforderung', 'lb.survival': 'Längstes Überleben',
    'lb.title': 'Bestenlisten', 'lb.top': 'Top 10', 'lb.around': 'Um dich herum', 'lb.empty': 'Noch kein Ergebnis: sei der Erste!', 'lb.offline': 'Bestenliste gerade nicht verfügbar.', 'lb.loading': 'Lädt…', 'lb.today': 'Heute (UTC)' },
  it: { share: '📤 Condividi il risultato', shared: 'Risultato copiato: incollalo dove vuoi', shareTxt: 'Synth Horde · Sfida del {date} · {res} {score} · {time} · {hero}', lbBtn: 'Classifica', lbAll: 'Classifiche', lbDailyTip: 'Classifica della sfida del giorno', 'lb.daily': 'Sfida del giorno', 'lb.survival': 'Miglior sopravvivenza',
    'lb.title': 'Classifiche', 'lb.top': 'Top 10', 'lb.around': 'Intorno a te', 'lb.empty': 'Ancora nessun punteggio: sii il primo!', 'lb.offline': 'Classifica non disponibile al momento.', 'lb.loading': 'Caricamento…', 'lb.today': 'Oggi (UTC)' },
  pt: { share: '📤 Partilhar o resultado', shared: 'Resultado copiado — cola-o onde quiseres', shareTxt: 'Synth Horde · Desafio de {date} · {res} {score} · {time} · {hero}', lbBtn: 'Classificação', lbAll: 'Classificações', lbDailyTip: 'Classificação do desafio do dia', 'lb.daily': 'Desafio do dia', 'lb.survival': 'Melhor sobrevivência',
    'lb.title': 'Classificações', 'lb.top': 'Top 10', 'lb.around': 'Perto de você', 'lb.empty': 'Ainda sem pontuação: seja o primeiro!', 'lb.offline': 'Classificação indisponível no momento.', 'lb.loading': 'Carregando…', 'lb.today': 'Hoje (UTC)' },
};
for (const [l, o] of Object.entries({ en, fr, es, de, it, pt })) for (const [k, v] of Object.entries(LB[l])) o['nb.' + k] = v;
Object.assign(en, {"nb.hrGain": "+{n} hero XP — {name} rank {r}, next at {next} more", "nb.hrUp": "★ {name} reaches rank {r}! Their bonus grows", "nb.hrTip": "Hero rank {r}: one extra level-up bonus per rank (not in the daily challenge)"});
Object.assign(fr, {"nb.hrGain": "+{n} XP de héros — {name} rang {r}, prochain rang dans {next}", "nb.hrUp": "★ {name} passe au rang {r} ! Son bonus grandit", "nb.hrTip": "Rang de héros {r} : un bonus de niveau de plus par rang (pas en défi du jour)"});
Object.assign(es, {"nb.hrGain": "+{n} XP de héroe — {name} rango {r}, siguiente en {next}", "nb.hrUp": "★ ¡{name} sube al rango {r}! Su bonificación crece", "nb.hrTip": "Rango de héroe {r}: una bonificación de nivel más por rango (no en el desafío diario)"});
Object.assign(de, {"nb.hrGain": "+{n} Helden-EP — {name} Rang {r}, nächster in {next}", "nb.hrUp": "★ {name} erreicht Rang {r}! Der Bonus wächst", "nb.hrTip": "Heldenrang {r}: ein zusätzlicher Stufenbonus pro Rang (nicht in der Tagesherausforderung)"});
Object.assign(it, {"nb.hrGain": "+{n} PE eroe — {name} rango {r}, prossimo tra {next}", "nb.hrUp": "★ {name} sale al rango {r}! Il suo bonus cresce", "nb.hrTip": "Rango eroe {r}: un bonus di livello in più per rango (non nella sfida del giorno)"});
Object.assign(pt, {"nb.hrGain": "+{n} XP de herói — {name} nível {r}, próximo em {next}", "nb.hrUp": "★ {name} chega ao nível {r}! O bônus cresce", "nb.hrTip": "Nível de herói {r}: um bônus de nível extra por nível (não no desafio diário)"});

export default { en, fr, es, de, it, pt };
