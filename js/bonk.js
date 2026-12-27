// SYNTH HORDE (ex-Neon Bonk) — survivor-like 3D à la troisième personne (même boucle que Megabonk :
// courir/sauter/glisser, armes automatiques, XP → choix d'upgrades à rareté, coffres payés en or,
// sanctuaires, timer de 10 min, boss, portail), dans une esthétique synthwave néon.
// Textes : js/lang/bonk.js (clés nb.*). `tr` et non `t` : trop de variables locales s'appellent t ici.
import * as THREE from '../vendor/three.module.min.js';
import { EffectComposer } from '../vendor/addons/postprocessing/EffectComposer.js';
import { RenderPass } from '../vendor/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../vendor/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from '../vendor/addons/postprocessing/ShaderPass.js';
import { CopyShader } from '../vendor/addons/shaders/CopyShader.js';
import { Synthwave } from './synthwave.js';
import { CU, castInit, creatureMesh, setInst, makeHero, propGeo } from './bonk-cast.js';
import { icon, EMOJI_TO_KEY } from './bonk-icons.js';
import { loadFonts } from './bonk-fonts.js';
import { t as tr, num, date, applyI18n, addStrings, lang } from './i18n.js';
import NB_TEXT from './lang/bonk.js';
addStrings(NB_TEXT);
const dec = x => x.toLocaleString(lang);   // décimales dans la langue choisie (0.4 → « 0,4 » en français)
const music = new Synthwave();
window.GAMES = window.GAMES || {};

const $ = id => document.getElementById(id);
const V3 = THREE.Vector3;
const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const HALF = 150;          // demi-taille de l'arène (300 m : on ne fait plus le tour en quelques secondes)
const RUN_TIME = 600;      // 10 minutes
const MAX_ENEMIES = 420;
// téléphones : foule et particules plafonnées plus bas (coût GPU/CPU), rien ne change sur ordinateur
const enemyCap = () => TOUCH ? 250 : MAX_ENEMIES;
const GUN_CAP = 8;          // balles de tireurs (hors élites) en vol en même temps, au plus

// ============================================================ données
const RAR = [
  { id: 'common', cls: 'r-common', col: '#aab0cc' },
  { id: 'rare', cls: 'r-rare', col: '#58a6ff' },
  { id: 'epic', cls: 'r-epic', col: '#c98bff' },
  { id: 'legend', cls: 'r-legend', col: '#ffc94d' },
];

const WEAPONS = {
  blaster: { ic: '🔫', cd: 0.6, dmg: 12, count: 1, area: 1, speed: 34, pierce: 0, ups: ['dmg', 'cd', 'count', 'pierce', 'speed'] },
  orbit:   { ic: '🪐', cd: 0, dmg: 9, count: 2, area: 1, speed: 3.2, ups: ['dmg', 'count', 'area', 'speed'] },
  pulse:   { ic: '💠', cd: 2.4, dmg: 16, count: 1, area: 5.5, ups: ['dmg', 'cd', 'area'] },
  arc:     { ic: '⚡', cd: 1.5, dmg: 24, count: 2, area: 1.8, chain: 1, ups: ['dmg', 'cd', 'count', 'chain', 'area'] },
  disc:    { ic: '🥏', cd: 1.9, dmg: 18, count: 1, area: 1.3, speed: 20, ups: ['dmg', 'cd', 'count', 'area', 'speed'] },
  blade:   { ic: '🗡️', cd: 1.0, dmg: 28, count: 1, area: 4, ups: ['dmg', 'cd', 'area', 'count'] },
  beam:    { ic: '🔦', cd: 0.18, dmg: 4.5, count: 1, area: 1, ups: ['dmg', 'cd', 'area', 'count'] },
  mine:    { ic: '🧨', cd: 1.3, dmg: 42, count: 1, area: 3, ups: ['dmg', 'cd', 'count', 'area'] },
  rocket:  { ic: '🚀', cd: 2.6, dmg: 34, count: 1, area: 3.6, speed: 18, ups: ['dmg', 'cd', 'count', 'area'] },
  flame:   { ic: '🔥', cd: 0.15, dmg: 3, count: 1, area: 6, ups: ['dmg', 'cd', 'area', 'count'] },        // cône de flammes vers l'ennemi le plus proche
  aura:    { ic: '❄️', cd: 0.5, dmg: 4, count: 1, area: 3.4, ups: ['dmg', 'cd', 'area'] },                // aura de givre : blesse et ralentit autour de toi
  rail:    { ic: '🎯', cd: 2.2, dmg: 50, count: 1, area: 1, ups: ['dmg', 'cd', 'count', 'area'] },         // rail : une ligne qui traverse tout
  tornado: { ic: '🌪️', cd: 3, dmg: 5, count: 1, area: 2, speed: 5, ups: ['dmg', 'cd', 'count', 'area', 'speed'] }, // tornade errante qui aspire
  toxic:   { ic: '☣️', cd: 2, dmg: 5, count: 1, area: 2.4, ups: ['dmg', 'cd', 'count', 'area'] },        // flaques toxiques sous les ennemis
  drones:  { ic: '🛸', cd: 0.8, dmg: 9, count: 2, area: 1, speed: 30, ups: ['dmg', 'cd', 'count', 'speed'] },  // drones qui tirent tout seuls
  // lot « contenu » 1.16.0 : trois mécaniques absentes jusque-là (frappe différée sur la foule, gerbe à courte portée, sillon laissé en courant)
  drop:    { ic: '', cd: 3, dmg: 44, count: 1, area: 3.4, ups: ['dmg', 'cd', 'count', 'area'] },               // drop de basse : visée sur le plus gros paquet, impact annoncé
  scatter: { ic: '', cd: 1, dmg: 11, count: 4, area: 1, speed: 30, pierce: 0, ups: ['dmg', 'cd', 'count', 'pierce'] }, // caisse claire : gerbe de plombs devant soi
  groove:  { ic: '', cd: 0.3, dmg: 6, count: 1, area: 1.6, ups: ['dmg', 'cd', 'area'] },                    // sillon : des notes laissées au sol quand on court
};
// Évolutions : arme au niveau 8+ et tome associé possédé → le prochain coffre fait évoluer l'arme.
const EVO_LVL = 8;
const EVOS = {
  blaster: { tome: 'multi', ic: '💥', fx: w => { w.dmgM *= 2; w.count += 2; w.pierce += 3; } },
  orbit:   { tome: 'area', ic: '💫', fx: w => { w.dmgM *= 2; w.count += 3; w.areaM += 0.4; } },
  pulse:   { tome: 'vital', ic: '💗', fx: w => { w.dmgM *= 2; w.areaM += 0.4; } },
  arc:     { tome: 'crit', ic: '🌩️', fx: w => { w.dmgM *= 1.8; w.count += 2; w.chain += 3; } },
  disc:    { tome: 'agile', ic: '⚙️', fx: w => { w.dmgM *= 2; w.count += 2; w.speedM += 0.5; } },
  blade:   { tome: 'power', ic: '⚔️', fx: w => { w.dmgM *= 2.5; w.count += 1; w.areaM += 0.4; } },
  beam:    { tome: 'wisdom', ic: '☄️', fx: w => { w.dmgM *= 2; w.count += 1; w.areaM += 0.5; } },
  mine:    { tome: 'armor', ic: '💣', fx: w => { w.dmgM *= 2; w.count += 2; w.areaM += 0.4; } },
  rocket:  { tome: 'haste', ic: '🎆', fx: w => { w.dmgM *= 1.6; w.count += 3; w.areaM += 0.3; } },
  flame:   { tome: 'regen', ic: '🌋', fx: w => { w.dmgM *= 2; w.areaM += 0.4; w.count += 1; } },
  aura:    { tome: 'magnet', ic: '🧊', fx: w => { w.dmgM *= 2.2; w.areaM += 0.5; } },
  rail:    { tome: 'luck', ic: '🔱', fx: w => { w.dmgM *= 2; w.count += 2; w.areaM += 0.5; } },
  tornado: { tome: 'agile', ic: '🌀', fx: w => { w.dmgM *= 2; w.count += 2; w.areaM += 0.4; } },
  toxic:   { tome: 'area', ic: '🦠', fx: w => { w.dmgM *= 2; w.count += 2; w.areaM += 0.3; } },
  drones:  { tome: 'multi', ic: '🛰️', fx: w => { w.dmgM *= 1.8; w.count += 3; } },
  drop:    { tome: 'power', ic: '', fx: w => { w.dmgM *= 2; w.areaM += 0.3; } },          // + réplique : une 2e onde plus large, qui ralentit
  scatter: { tome: 'crit', ic: '', fx: w => { w.dmgM *= 1.6; w.count += 3; w.pierce += 1; } },   // + deuxième salve juste après
  groove:  { tome: 'vital', ic: '', fx: w => { w.dmgM *= 2; w.areaM += 0.4; } },          // + notes qui durent plus longtemps et ralentissent
};
const wName = w => w.evo ? EVOS[w.id].name : WEAPONS[w.id].name;
const wIc = w => w.evo ? EVOS[w.id].ic : WEAPONS[w.id].ic;
const evoReady = () => S.weapons.find(w => !w.evo && w.lvl >= EVO_LVL && S.tomes.some(t => t.id === EVOS[w.id].tome));

const UPV = {
  dmg:    { v: [0.18, 0.28, 0.42, 0.65], txt: v => tr('nb.up.dmg', { n: Math.round(v * 100) }) },
  cd:     { v: [0.06, 0.09, 0.13, 0.18], txt: v => tr('nb.up.cd', { n: Math.round(v * 100) }) },
  count:  { v: [1, 1, 1, 2], txt: v => tr('nb.up.count', { n: v }) },
  area:   { v: [0.12, 0.18, 0.26, 0.38], txt: v => tr('nb.up.area', { n: Math.round(v * 100) }) },
  speed:  { v: [0.12, 0.18, 0.26, 0.38], txt: (v, id) => tr(id === 'orbit' ? 'nb.up.orbSpeed' : 'nb.up.projSpeed', { n: Math.round(v * 100) }) },   // jamais la vitesse de course
  pierce: { v: [1, 1, 2, 3], txt: v => tr('nb.up.pierce', { n: v }) },
  chain:  { v: [1, 1, 2, 2], txt: v => tr('nb.up.chain', { n: v }) },
};

const TOMES = {
  power:  { ic: '📕', stat: 'dmg', v: [0.1, 0.15, 0.22, 0.32], txt: v => tr('nb.tt.power', { n: Math.round(v * 100) }) },
  haste:  { ic: '📗', stat: 'cd', v: [0.05, 0.08, 0.11, 0.15], txt: v => tr('nb.tt.haste', { n: Math.round(v * 100) }) },
  agile:  { ic: '👟', stat: 'speed', v: [0.07, 0.1, 0.14, 0.2], txt: v => tr('nb.tt.agile', { n: Math.round(v * 100) }) },
  vital:  { ic: '❤️', stat: 'hp', v: [15, 25, 35, 50], txt: v => tr('nb.tt.vital', { n: v }) },
  regen:  { ic: '💚', stat: 'regen', v: [0.4, 0.7, 1, 1.6], txt: v => tr('nb.tt.regen', { n: dec(v) }) },
  magnet: { ic: '🧲', stat: 'magnet', v: [0.25, 0.35, 0.5, 0.7], txt: v => tr('nb.tt.magnet', { n: Math.round(v * 100) }) },
  area:   { ic: '🌀', stat: 'area', v: [0.08, 0.12, 0.18, 0.26], txt: v => tr('nb.tt.area', { n: Math.round(v * 100) }) },
  multi:  { ic: '✳️', stat: 'proj', v: [1, 1, 1, 2], txt: v => tr('nb.tt.multi', { n: v }) },
  luck:   { ic: '🍀', stat: 'luck', v: [6, 9, 13, 20], txt: v => tr('nb.tt.luck', { n: v }) },
  wisdom: { ic: '📘', stat: 'xp', v: [0.1, 0.15, 0.22, 0.32], txt: v => tr('nb.tt.wisdom', { n: Math.round(v * 100) }) },
  crit:   { ic: '🎯', stat: 'crit', v: [0.04, 0.06, 0.09, 0.13], txt: v => tr('nb.tt.crit', { n: Math.round(v * 100) }) },
  armor:  { ic: '🛡️', stat: 'armor', v: [0.04, 0.06, 0.09, 0.12], txt: v => tr('nb.tt.armor', { n: Math.round(v * 100) }) },
  // lot « contenu » 1.25.0 : trois tomes de plus (12 → 15) pour des builds qui ne se ressemblent pas — l'or, les coups critiques, l'esquive
  greed:  { ic: '💰', stat: 'gold', v: [0.08, 0.12, 0.18, 0.26], txt: v => tr('nb.tt.greed', { n: Math.round(v * 100) }) },
  ruin:   { ic: '🎯', stat: 'critmul', v: [0.15, 0.22, 0.32, 0.45], txt: v => tr('nb.tt.ruin', { n: Math.round(v * 100) }) },
  shade:  { ic: '👻', stat: 'dodge', v: [0.02, 0.03, 0.045, 0.06], txt: v => tr('nb.tt.shade', { n: dec(v * 100) }) },
};

const ITEMS = [
  { id: 'boots', r: 1, ic: '🥾', fx: s => s.jumps++ },
  { id: 'clover', r: 0, ic: '☘️', fx: s => s.luck += 10 },
  { id: 'battery', r: 0, ic: '🔋', fx: s => s.cd *= 0.93 },
  { id: 'lens', r: 0, ic: '🔍', fx: s => s.critMul += 0.35 },
  { id: 'heart', r: 0, ic: '💗', fx: (s, p) => { s.hp += 20; p.hp = s.hp; } },
  { id: 'coin', r: 0, ic: '🪙', fx: s => s.gold += 0.3 },
  { id: 'fang', r: 1, ic: '🦷', fx: s => s.vamp += 0.08 },
  { id: 'shield', r: 1, ic: '🔰', fx: s => s.shield = s.shield ? s.shield * 0.75 : 12 },
  { id: 'thorns', r: 1, ic: '🌵', fx: s => s.thorns += 40 },
  { id: 'cloak', r: 2, ic: '🧥', fx: s => s.dodge = Math.min(0.6, s.dodge + 0.08) },
  { id: 'bomb', r: 2, ic: '💣', fx: s => s.boom += 0.12 },
  { id: 'reactor', r: 3, ic: '☢️', fx: s => { s.proj++; s.dmg += 0.1; } },
  { id: 'crown', r: 3, ic: '👑', fx: s => { s.dmg += 0.2; s.xp += 0.2; s.luck += 10; } },
  { id: 'wings', r: 2, ic: '🪽', fx: s => { s.speed += 0.15; s.jumpV *= 1.2; } },
  // objets à déclencheur : ils réagissent à ce que tu fais (saut, glissade, crit, kill, coup reçu) — c'est eux qui font un build
  { id: 'soles', r: 1, ic: '🌩️', fx: s => s.landShock++ },
  { id: 'burner', r: 1, ic: '🔥', fx: s => s.jumpBurst++ },
  { id: 'turbine', r: 2, ic: '🌀', fx: s => s.speedDmg += 0.25 },
  { id: 'kite', r: 1, ic: '🪁', fx: s => s.airDmg += 0.25 },
  { id: 'adren', r: 1, ic: '💉', fx: s => s.lowHpDmg += 0.35 },
  { id: 'star', r: 2, ic: '🌟', fx: s => s.killNova++ },
  { id: 'ember', r: 2, ic: '🌋', fx: s => s.slideFire++ },
  { id: 'mirror', r: 3, ic: '🪞', fx: s => s.critChain = Math.min(1, s.critChain + 0.25) },
  { id: 'axe', r: 2, ic: '🪓', fx: s => s.execute = Math.min(0.3, s.execute + 0.1) },
  { id: 'frost', r: 1, ic: '❄️', fx: s => s.frost = Math.min(0.5, s.frost + 0.08) },
  { id: 'chrono', r: 2, ic: '⏳', fx: s => s.hurtFreeze++ },
  { id: 'keg', r: 0, ic: '🛢️', fx: s => s.boomPow += 0.25 },
  { id: 'siphon', r: 0, ic: '🩸', fx: s => s.gemHeal += 0.4 },
  { id: 'midas', r: 1, ic: '🏺', fx: s => s.midas += 0.05 },
  { id: 'key', r: 1, ic: '🗝️', fx: s => s.chestDisc *= 0.85 },
  { id: 'clock', r: 2, ic: '⚡', fx: s => s.rush++ },
  // lot « contenu » 1.22.0 : trois objets à déclencheur de plus (gemmes ramassées, coup reçu, élite abattue)
  { id: 'chime', r: 1, ic: '🔔', fx: s => s.gemNova++ },
  { id: 'spite', r: 2, ic: '💢', fx: s => s.hurtBlast++ },
  { id: 'bounty', r: 1, ic: '🧿', fx: s => s.eliteGems++ },
  // lot « contenu » 1.27.0 : trois déclencheurs de plus (coffre ouvert, niveau gagné, coup esquivé ou paré)
  { id: 'reliquary', r: 1, ic: '🧰', fx: s => s.chestBlast++ },
  { id: 'crescendo', r: 2, ic: '🎼', fx: s => s.lvlBlast++ },
  { id: 'riposte', r: 2, ic: '🎭', fx: s => s.counter++ },
  // lot « contenu » 1.29.0 : deux déclencheurs de plus (sanctuaire ou marchand utilisé, boss abattu)
  { id: 'offering', r: 1, ic: '🕯️', fx: s => s.shrineBoon++ },
  { id: 'trophy', r: 2, ic: '🎖️', fx: s => s.bossDmg++ },
  // lot « contenu » 1.30.0 : un déclencheur de plus (relancer un choix de niveau)
  { id: 'loaded', r: 1, ic: '🃏', fx: s => s.rerollDmg++ },
];

// Quêtes : objectifs permanents qui débloquent des objets (absents des coffres tant que la quête n'est pas faite),
// des crédits ou des bonus de run. Évaluées pendant la run (compteurs instantanés) et à la fin.
const QUESTS = [
  { id: 'k500', tk: 'kills', ic: '☠', goal: 3000, val: m => m.totalKills, item: 'star' },
  { id: 'boss1', ic: '👑', goal: 1, val: m => m.bossKills, item: 'turbine' },
  { id: 'stage2', ic: '🌋', goal: 2, val: m => m.bestStage || 0, item: 'ember' },
  { id: 'evo1', ic: '⭐', goal: 1, val: m => m.evos || 0, item: 'soles' },
  { id: 'chests10', ic: '📦', goal: 10, val: m => m.bestRunChests || 0, item: 'key' },
  { id: 'hops5', ic: '🐇', goal: 5, val: m => m.bestHops || 0, item: 'kite' },
  { id: 'lvl25', ic: '▲', goal: 25, val: m => m.maxLevel, item: 'clock' },
  { id: 'warden', ic: '🛡', goal: 1, val: m => m.wardens || 0, item: 'burner' },
  { id: 'gold3', ic: '✨', goal: 3, val: m => m.goldChests || 0, item: 'midas' },
  { id: 'bombers', tk: 'bombers', ic: '💥', goal: 300, val: m => m.bombers || 0, item: 'adren' },
  { id: 'itemdmg', ic: '🎒', goal: 25000, val: m => m.itemDmg || 0, item: 'keg' },
  { id: 'win', ic: '🏁', goal: 1, val: m => m.wins, item: 'chrono' },
  { id: 'k5000', tk: 'kills', ic: '☠', goal: 40000, val: m => m.totalKills, item: 'mirror' },
  { id: 'ot60', ic: '∞', goal: 60, val: m => m.bestOT || 0, item: 'axe' },
  { id: 'vendor5', ic: '🛒', goal: 5, val: m => m.vendorBuys || 0, reroll: 1 },
  { id: 'evo10', ic: '⭐', goal: 10, val: m => m.evos || 0, banish: 1 },
  { id: 'time10', ic: '⏱', goal: 600, val: m => m.bestTime, credits: 300 },
  { id: 'chests100', ic: '📦', goal: 100, val: m => m.chestsTotal || 0, credits: 500 },
  { id: 'boss5', ic: '👑', goal: 5, val: m => m.bossKills, credits: 600 },
  { id: 'k20000', tk: 'kills', ic: '☠', goal: 250000, val: m => m.totalKills, credits: 1000 },
  { id: 'heat3', ic: '🔥', goal: 3, val: m => Math.max(0, ...Object.values(m.heatWon || {})), credits: 1500 },
];
// paliers (texte générique « {n} ») : les 6 nouvelles armes et des crédits ; puis une victoire avec chaque personnage
const heatMax = m => Math.max(0, ...Object.values(m.heatWon || {}));
[['kills', '☠', m => m.totalKills, [[12000, { weapon: 'flame' }], [100000, { credits: 800 }], [600000, { credits: 2500 }]]],
 ['bosses', '👑', m => m.bossKills, [[3, { weapon: 'rail' }], [10, { credits: 900 }], [25, { credits: 2000 }]]],
 ['evos', '⭐', m => m.evos || 0, [[5, { weapon: 'toxic' }], [25, { credits: 1500 }]]],
 ['chests', '📦', m => m.chestsTotal || 0, [[250, { credits: 1200 }]]],
 ['gold', '✨', m => m.goldChests || 0, [[10, { weapon: 'drones' }], [30, { credits: 1500 }]]],
 ['wardens', '🛡', m => m.wardens || 0, [[5, { credits: 600 }], [15, { credits: 1500 }]]],
 ['bombers', '💥', m => m.bombers || 0, [[2000, { credits: 800 }]]],
 ['vendor', '🛒', m => m.vendorBuys || 0, [[20, { credits: 900 }]]],
 ['itemdmg', '🎒', m => m.itemDmg || 0, [[100000, { credits: 700 }], [500000, { banish: 1 }]]],
 ['ot', '∞', m => m.bestOT || 0, [[180, { credits: 1000 }], [300, { credits: 2000 }]]],
 ['hops', '🐇', m => m.bestHops || 0, [[8, { weapon: 'tornado' }], [12, { credits: 800 }]]],
 ['lvl', '▲', m => m.maxLevel, [[40, { credits: 700 }], [60, { reroll: 1 }]]],
 ['wins', '🏁', m => m.wins, [[3, { credits: 1000 }], [10, { credits: 3000 }]]],
 ['heat', '🔥', heatMax, [[1, { credits: 400 }], [5, { credits: 5000 }]]],
 ['keys', '🔑', m => m.keysAll || 0, [[1, { weapon: 'aura' }], [5, { credits: 700 }], [15, { credits: 1800 }]]],
 // 1.16.0 : trois armes de plus, à gagner tôt (une à trois runs)
 ['lvl', '▲', m => m.maxLevel, [[20, { weapon: 'scatter' }]]],
 ['wardens', '🛡', m => m.wardens || 0, [[2, { weapon: 'groove' }]]],
 ['gold', '✨', m => m.goldChests || 0, [[5, { weapon: 'drop' }]]],
 // 1.17.0 : défi du jour
 ['daily', '📅', m => m.dDays || 0, [[1, { credits: 300 }], [7, { credits: 1200 }], [30, { credits: 4000 }]]],
 ['dstreak', '🔗', m => m.dBestStreak || 0, [[3, { credits: 800 }], [7, { banish: 1 }]]],
 ['dscore', '🏅', m => m.dBestScore || 0, [[5000, { credits: 600 }], [25000, { credits: 2000 }]]],
 // 1.26.0 : rang de héros (1.23.0) — un but de long cours ; le rang 10 d'un héros demande ~50 runs
 ['hrank', '🎖', m => Math.max(0, ...Object.values(m.hr || {}).map(x => hrRank(x))), [[3, { credits: 600 }], [6, { credits: 1500 }], [10, { credits: 4000 }]]],
].forEach(([tk, ic, val, tiers]) => tiers.forEach(([goal, rw]) => QUESTS.push({ id: `${tk}${goal}`, tk, ic, goal, val, ...rw })));
['glitch', 'ronin', 'volt', 'bastion', 'nova', 'orbit', 'blitz', 'miser', 'hex'].forEach(c => QUESTS.push({ id: 'win_' + c, ch: c, ic: '🏆', goal: 1, val: m => (m.winsBy || {})[c] || 0, credits: 500 }));
const WQUEST_OF = Object.fromEntries(QUESTS.filter(q => q.weapon).map(q => [q.weapon, q.id]));
const weaponOK = id => !WQUEST_OF[id] || questDone(WQUEST_OF[id]);
const questText = q => q.tk === 'keys' && q.goal === 1 ? tr('nb.q.keysOnce') : q.ch ? tr('nb.qt.winWith', { c: CHARS.find(c => c.id === q.ch).name }) : q.tk ? tr('nb.qt.' + q.tk, { n: num(q.goal) }) : tr('nb.q.' + q.id);
// icônes dessinées (js/bonk-icons.js) à la place des emoji : par identifiant, sans ambiguïté
const emoKey = e => EMOJI_TO_KEY[e] || EMOJI_TO_KEY[String(e).replace('\uFE0F', '')];
for (const [id, w] of Object.entries(WEAPONS)) w.ic = icon('w_' + id) || w.ic;
for (const [id, e] of Object.entries(EVOS)) e.ic = icon('evo_' + id) || e.ic;
for (const [k, t] of Object.entries(TOMES)) t.ic = icon('t_' + k) || t.ic;
for (const it of ITEMS) it.ic = icon('i_' + it.id) || it.ic;
for (const q of QUESTS) q.ic = icon((q.tk && 'q_' + q.tk) || emoKey(q.ic) || '') || icon(emoKey(q.ic) || '') || q.ic;
const QUEST_OF = Object.fromEntries(QUESTS.filter(q => q.item).map(q => [q.item, q.id]));
const questDone = id => !!(META.quests && META.quests[id]);
const itemOK = it => !QUEST_OF[it.id] || questDone(QUEST_OF[it.id]);
function questReward(q) {
  if (q.item) { const it = ITEMS.find(i => i.id === q.item); return tr('nb.qItem', { it: `${it.ic} ${it.name}` }); }
  if (q.weapon) return tr('nb.qWeapon', { w: `${WEAPONS[q.weapon].ic} ${WEAPONS[q.weapon].name}` });
  if (q.credits) return tr('nb.qCredits', { n: num(qCredits(q)) });
  return tr(q.banish ? 'nb.qBanish' : 'nb.qReroll');
}
// note un compteur permanent tout de suite (or, gardien, évolution…) et vérifie les quêtes
function metaAdd(k, v = 1) { META[k] = (META[k] || 0) + v; checkQuests(); }
function metaMax(k, v) { if (v > (META[k] || 0)) { META[k] = v; checkQuests(); } }
function checkQuests() {
  META.quests = META.quests || {};
  const fresh = [];
  for (const q of QUESTS) if (!META.quests[q.id] && q.val(META) >= q.goal) {
    META.quests[q.id] = 1; fresh.push(q);
    if (q.credits) META.credits = (META.credits || 0) + qCredits(q);
  }
  if (fresh.length) {
    saveMeta();
    if (S && S.state !== 'menu') { S.questsNew = (S.questsNew || []).concat(fresh); fresh.forEach((q, i) => setTimeout(() => msg(`🏆 ${questText(q)} — ${questReward(q)}`, 3.5, '#ffc94d'), 400 + i * 3600)); sfx('level'); }
  }
  return fresh;
}

// bonus : appliqué une fois au départ (avec une mécanique propre) ; lv : passif qui grandit à chaque niveau
const CHARS = [
  { id: 'glitch', col: '#27e0ff', weapon: 'blaster', bonus: () => {}, lv: s => { s.dmg += 0.01; } },
  { id: 'ronin', col: '#ff3df0', weapon: 'blade', bonus: s => { s.speed += 0.1; s.slideCut = 1; }, lv: s => { s.speed += 0.006; }, unlock: { test: m => m.totalKills >= 1000 } },
  { id: 'volt', col: '#ffe04d', weapon: 'arc', bonus: s => { s.luck += 15; s.critChain += 0.1; }, lv: s => { s.luck += 1; }, unlock: { test: m => m.maxLevel >= 15 } },
  { id: 'bastion', col: '#7cff8a', weapon: 'pulse', bonus: s => { s.hp += 40; s.armor += 0.05; s.thorns += 20; }, lv: (s, p) => { s.hp += 3; p.hp += 3; }, unlock: { test: m => m.bestTime >= 300 } },
  { id: 'nova', col: '#ff8a4d', weapon: 'rocket', bonus: s => { s.area += 0.15; s.boomPow += 0.15; }, lv: s => { s.area += 0.01; }, unlock: { test: m => m.bossKills >= 1 } },
  { id: 'orbit', col: '#b98bff', weapon: 'beam', bonus: s => { s.jumps += 1; s.magnet += 0.2; s.airDmg += 0.15; }, lv: s => { s.magnet += 0.01; }, unlock: { test: m => (m.hydraKills || 0) >= 1 } },
  { id: 'blitz', col: '#ff3050', weapon: 'disc', bonus: s => { s.speed += 0.15; s.hp -= 20; s.speedDmg += 0.3; }, lv: s => { s.speed += 0.008; }, unlock: { test: m => (m.bestHops || 0) >= 5 } },
  { id: 'miser', col: '#ffd84d', weapon: 'mine', bonus: s => { s.gold += 0.5; s.chestDisc *= 0.8; }, lv: s => { s.gold += 0.02; }, unlock: { test: m => (m.chestsTotal || 0) >= 50 } },
  { id: 'hex', col: '#5cffb0', weapon: 'orbit', bonus: s => { s.regen += 0.5; s.gemHeal += 0.3; s.frost += 0.1; }, lv: s => { s.regen += 0.05; }, unlock: { test: m => (m.wardens || 0) >= 1 } },
];

// couleur secondaire de chaque personnage (écharpe, bouts des chaussures, détails de la tête)
const ACC2 = { glitch: '#ff3df0', ronin: '#27e0ff', volt: '#b98bff', bastion: '#ffe04d', nova: '#27e0ff', orbit: '#ffe04d', blitz: '#ffffff', miser: '#ff3df0', hex: '#b98bff' };

const ETYPES = {
  drone: { geo: 'box', size: 0.9, hp: 9, speed: 4.4, dmg: 8, xp: 1, col: 0xff3df0, fly: true },
  spike: { geo: 'tetra', size: 0.85, hp: 6, speed: 6.5, dmg: 6, xp: 1, col: 0xffa020 },
  brute: { geo: 'octa', size: 1.7, hp: 55, speed: 3.1, dmg: 18, xp: 5, col: 0xff3050 },
  gunner:{ geo: 'ico', size: 1.1, hp: 24, speed: 3.4, dmg: 10, xp: 3, col: 0x27e0ff, ranged: true },
  charger:{ geo: 'dart', size: 1.2, hp: 28, speed: 3.2, dmg: 11, xp: 3, col: 0x7cff8a, charge: true },   // s'arrête, clignote, puis fonce tout droit
  splitter:{ geo: 'dodeca', size: 1.4, hp: 42, speed: 3.6, dmg: 12, xp: 4, col: 0xb98bff, split: true }, // se scinde en 3 à la mort
  // familles propres aux étapes : kamikaze (Fournaise), clignoteur (Vide), soigneur (partout, rare), gardien (mini-boss)
  bomber: { geo: 'ball', size: 1.0, hp: 14, speed: 7.2, dmg: 22, xp: 2, col: 0xff5a1a, bomb: true },     // fonce, s'allume, explose
  blinker:{ geo: 'octa', size: 1.0, hp: 20, speed: 4.2, dmg: 12, xp: 3, col: 0x8a5cff, blink: true },    // se téléporte près de toi
  healer: { geo: 'heart', size: 1.3, hp: 40, speed: 3.0, dmg: 8, xp: 6, col: 0x5cffb0, heal: true, ranged: true, noShoot: true },   // soigne ses voisins : cible prioritaire
  warden: { geo: 'dodeca', size: 2.4, hp: 70, speed: 2.4, dmg: 24, xp: 20, col: 0xff2d7a, warden: true }, // mini-boss : anneaux de balles, coffre doré
};
// Sanctuaires : charge (bénédiction), défi (2 élites → coffre gratuit), avarice (+or, +ennemis)
const SHRINES = {
  charge: { col: 0x7cff8a, css: '#7cff8a', n: 4 },
  chal: { col: 0xff3050, css: '#ff3050', n: 2 },
  greed: { col: 0xffc94d, css: '#ffc94d', n: 2 },
  // à quoi dépenser l'or : marchand (1 objet au choix parmi 3), duplicateur (copie un objet), sanctuaire maudit
  // (un champion qui lâche un coffre doré), aimant (toute l'XP vient à toi)
  shop: { col: 0x27e0ff, css: '#27e0ff', n: 1 },
  dup: { col: 0xff8a4d, css: '#ff8a4d', n: 1 },
  curse: { col: 0xb98bff, css: '#b98bff', n: 1 },
  magnet: { col: 0x7ff6ff, css: '#7ff6ff', n: 1 },
  tithe: { col: 0xfff0a0, css: '#fff0a0', n: 1 },
  altar: { col: 0xff2d55, css: '#ff2d55', n: 1 },
  // pédales d'effet (l'équivalent des crânes de Megabonk) : on les écrase pour durcir la run, contre plus de récompense ; cumulables
  fuzz: { col: 0xff8a1a, css: '#ff8a1a', n: 1, pedal: true },    // +20 % d'ennemis, +15 % d'XP
  boost: { col: 0xff3050, css: '#ff3050', n: 1, pedal: true },   // +25 % de PV ennemis, +30 % d'or
  echo: { col: 0x7ff6ff, css: '#7ff6ff', n: 1, pedal: true },    // une élite de plus régulièrement, +1 chance
  drive: { col: 0xb98bff, css: '#b98bff', n: 1, pedal: true },   // ennemis +10 % vitesse, +15 % dégâts ; +20 % or et XP   // autel : invoque le boss tout de suite ; coffre doré en plus s'il reste ≥ 1:00   // dîme : de l'or contre une bénédiction, 3 fois, de plus en plus cher
};

// Étapes : la run enchaîne la Grille, la Fournaise puis le Vide ; la victoire vient après le 3e boss.
const STAGES = [
  { fog: 0x1a0630, lineA: [1, 0.18, 0.85], lineB: [0.15, 0.85, 1], wall: [1, 0.2, 0.85],
    sky: { top: [0.03, 0.01, 0.12], mid: [0.35, 0.05, 0.45], hor: [1, 0.25, 0.55], low: [0.1, 0.02, 0.19], sunA: [1, 0.15, 0.55], sunB: [1, 0.9, 0.3] },
    boxes: [0x8a2ad0, 0x5a3ae0, 0x3a6ae0], block: 0x7a2ab0, pillar: 0x27e0ff, edge: 0x9ff7ff, amp: 1, lv: 3, time: 600, m0: 0, mRate: 1, dmgK: 1.15, wantK: 1.25,
    boss: { core: 0xff2d55, ring: 0xffc94d, ring2: 0xff3df0, hp: 1, speed: 1 } },
  { fog: 0x2a0a04, lineA: [1, 0.3, 0.05], lineB: [1, 0.85, 0.25], wall: [1, 0.45, 0.1],
    sky: { top: [0.07, 0.01, 0.02], mid: [0.45, 0.07, 0.04], hor: [1, 0.45, 0.12], low: [0.18, 0.03, 0.02], sunA: [1, 0.2, 0.05], sunB: [1, 0.95, 0.55] },
    boxes: [0xc0381a, 0xd06a1a, 0xa02a4a], block: 0xb03a2a, pillar: 0xffb020, edge: 0xffe0a0, amp: 1.2, lv: 4, time: 480, m0: 8, mRate: 1.2, dmgK: 1.15, wantK: 1.2,
    boss: { core: 0xffa020, ring: 0xff3050, ring2: 0xfff0a0, hp: 2.6, speed: 1.35 } },
  // le Vide : gravité réduite, relief doux, plateformes flottantes (float) où grimper de saut en saut
  { fog: 0x05061a, lineA: [0.55, 0.4, 1], lineB: [0.85, 0.95, 1], wall: [0.6, 0.5, 1],
    sky: { top: [0, 0, 0.03], mid: [0.06, 0.04, 0.2], hor: [0.45, 0.35, 0.95], low: [0.02, 0.01, 0.08], sunA: [0.6, 0.4, 1], sunB: [0.9, 0.95, 1] },
    boxes: [0x4a3ad0, 0x2a5ad0, 0x6a3ab0], block: 0x3a2a90, pillar: 0xb98bff, edge: 0xe0e8ff, amp: 0.7, lv: 2, time: 420, m0: 16, mRate: 1.3, grav: 0.5, float: true, dmgK: 0.9, wantK: 1,
    boss: { core: 0xb98bff, ring: 0xc8b8ff, ring2: 0x27e0ff, hp: 4, speed: 1.2, glow: 0.45 } },
];
const ST = () => STAGES[S.stage || 0];
// Démo web (site seulement, interrupteur js/web-config.js) : window.PT_DEMO n'existe que sur le site et seulement si l'interrupteur
// est levé ; les applis ne le définissent jamais. La démo s'arrête au portail du premier monde (maxStage).
const demo = () => (window.PT_DEMO && window.PT_DEMO.on ? window.PT_DEMO : null);
const lastStage = () => demo() ? Math.min(demo().maxStage, STAGES.length - 1) : STAGES.length - 1;
const pd = k => (S && S.pd && S.pd[k]) || 0;   // pédales écrasées pendant la run
// minute de difficulté : l'étape 2 démarre comme la 8e minute et s'intensifie plus vite
const diffMin = () => ST().m0 + (S.t - (S.stageT || 0)) / 60 * ST().mRate;

// ============================================================ méta (sauvegarde)
const META_KEY = 'neonbonk.meta.v1';
let META = { totalKills: 0, bossKills: 0, maxLevel: 0, bestTime: 0, bestKills: 0, runs: 0, wins: 0, sel: 'glitch', sens: 1, credits: 0, shop: {}, music: true, heatWon: {}, heatSel: 0 };
try { Object.assign(META, JSON.parse(localStorage.getItem(META_KEY) || '{}')); } catch (e) {}
// sauvegarde éditée à la main : les tables doivent être des objets, les compteurs des nombres finis
{
  const plain = v => v && typeof v === 'object' && !Array.isArray(v);
  for (const k of ['shop', 'quests', 'dHist', 'heatWon', 'hr']) if (META[k] !== undefined && !plain(META[k])) META[k] = {};
  for (const k of ['credits', 'bestTime', 'bestKills', 'totalKills', 'bossKills', 'maxLevel', 'runs', 'wins']) if (META[k] !== undefined && !(Number.isFinite(META[k]) && META[k] >= 0)) META[k] = 0;
}
// Boutique permanente : crédits gagnés à chaque run, améliorations conservées d'une run à l'autre.
const SHOP = [
  { id: 'hp', ic: '❤️', max: 5, ext: 3, base: 30, desc: l => tr('nb.shd.hp', { n: 10 * l }), fx: (s, l) => s.hp += 10 * l },
  { id: 'dmg', ic: '💥', max: 5, ext: 3, base: 40, desc: l => tr('nb.shd.dmg', { n: 5 * l }), fx: (s, l) => s.dmg += 0.05 * l },
  { id: 'speed', ic: '👟', max: 5, ext: 3, base: 30, desc: l => tr('nb.shd.speed', { n: 3 * l }), fx: (s, l) => s.speed += 0.03 * l },
  { id: 'magnet', ic: '🧲', max: 5, ext: 3, base: 25, desc: l => tr('nb.shd.magnet', { n: 10 * l }), fx: (s, l) => s.magnet += 0.1 * l },
  { id: 'xp', ic: '📘', max: 5, ext: 3, base: 40, desc: l => tr('nb.shd.xp', { n: 5 * l }), fx: (s, l) => s.xp += 0.05 * l },
  { id: 'luck', ic: '🍀', max: 5, ext: 3, base: 40, desc: l => tr('nb.shd.luck', { n: 4 * l }), fx: (s, l) => s.luck += 4 * l },
  { id: 'gold', ic: '🪙', max: 5, ext: 3, base: 35, desc: l => tr('nb.shd.gold', { n: 20 * l }), fx: (s, l) => s.gold += 0.2 * l },
  { id: 'reroll', ic: '🎲', max: 3, base: 60, desc: l => tr('nb.shd.reroll', { n: l }), fx: () => {} },
  { id: 'revive', ic: '✚', max: 1, base: 200, desc: () => tr('nb.shd.revive'), fx: () => {} },
];
// borné au niveau maximum de l'amélioration : une sauvegarde éditée (−3, 99, « x ») faisait lever `repeat` à l'affichage de la boutique
const shopLvl = id => { const it = SHOP.find(i => i.id === id), l = Math.floor(Number(META.shop && META.shop[id])); return it && l > 0 ? Math.min(l, shopCap(it)) : 0; };
// 1.28.0 : « surcharge » — 3 niveaux de plus (6 à 8) sur les sept améliorations de stats, pour les crédits qui ne servaient plus
// à rien une fois la boutique achetée (~16 000 crédits, les quêtes en versent bien plus). Pas en défi du jour (équité du classement).
const shopCap = it => it.max + (it.ext || 0);
const shopRun = (id, D) => D ? Math.min(shopLvl(id), SHOP.find(i => i.id === id).max) : shopLvl(id);
// progression permanente étalée (retour de partie, 2026-10-05 : « j'ai presque tout acheté en une run ») : prix ×2, doublés à
// chaque niveau, crédits des runs −40 %, récompenses en crédits des quêtes ÷2 → tout acheter demande ~15–20 runs
const shopCost = it => Math.round(it.base * 2 * Math.pow(2, shopLvl(it.id)));
const qCredits = q => Math.round(q.credits * 0.5);
function runCredits(S) { return Math.floor(0.6 * ((S.gold || 0) / 40 + 4 * Math.sqrt(S.kills) + S.t / 10 + (S.earlyTotal || 0) / 6 + Math.min(S.level, 60) * 2 + (S.stage || 0) * 120 + (S.bossDead ? 100 : 0) + (S.won ? 80 : 0)) * (1 + 0.25 * (S.heat || 0))); }
// Chaleur (Heat) 1–5 : débloquée par une première victoire ; chaque cran ajoute PV, dégâts et cadence d'apparition, et rapporte plus de crédits.
const HEAT_MAX = 5;
const heatWon = id => { const h = META.heatWon && META.heatWon[id]; return typeof h === 'number' ? h : -1; };
const heatAvail = () => META.wins >= 1 ? Math.min(HEAT_MAX, 1 + Math.max(0, ...CHARS.map(c => heatWon(c.id)))) : 0;
const heatHp = () => 1 + 0.25 * (S.heat || 0), heatDmg = () => 1 + 0.15 * (S.heat || 0), heatRate = () => 1 + 0.12 * (S.heat || 0);
// Rang de héros (durée de vie) : chaque héros gagne de l'expérience à chaque run ; chaque rang (10 au plus) rejoue une fois le bonus
// de montée de niveau du héros (`lv`) au départ. Jamais en défi du jour : la carte et le héros y sont les mêmes pour tous.
const HR_MAX = 10, hrNeed = r => 60 * r * (r + 1);
const hrXp = id => { const v = META.hr && META.hr[id]; return Number.isFinite(v) && v > 0 ? v : 0; };
const hrRank = xp => { let r = 0; while (r < HR_MAX && xp >= hrNeed(r + 1)) r++; return r; };
const hrGain = (surv, kills, stage, win) => Math.round(surv / 6 + 2 * Math.sqrt(Math.max(0, kills)) + 30 * stage + (win ? 50 : 0));
const saveMeta = () => { if (window.PT_NOSAVE) return; try { localStorage.setItem(META_KEY, JSON.stringify(META)); } catch (e) {} };
const unlocked = c => !c.unlock || c.unlock.test(META);

// ============================================================ défi du jour (1.17.0)
// Chaque jour : la même carte (graine tirée de la date), un héros imposé (prêté même s'il est verrouillé) et deux
// modificateurs. Un score, un record du jour, une série de jours consécutifs, des crédits au premier essai validé.
const DMODS = {
  glass: { fx: s => { s.hp *= 0.6; s.dmg += 0.4; } },                 // canon de verre
  horde: { fx: s => { s.xp += 0.2; } },                               // marée : +35 % d'ennemis (spawning)
  rich: { fx: s => { s.gold += 1; } },                                // ruée vers l'or : coffres +50 % (chestPrice)
  swift: { fx: s => { s.speed += 0.15; } },                           // tempo rapide : ennemis +15 % (spawnEnemy)
  crit: { fx: s => { s.crit += 0.15; s.critMul += 0.5; s.regen = 0; } },
  echo: { fx: s => { s.luck += 1; } },                                // larsen : pédale Écho écrasée d'office
  giants: { fx: () => {} },                                           // colosses : ennemis +30 % PV et XP (spawnEnemy)
  float: { fx: s => { s.jumps += 1; } },                              // apesanteur : gravité −35 % (update)
};
const dmod = k => !!(S && S.daily && S.daily.mods.includes(k));
const DAILY_MIN = 90;   // tenir 1:30 pour valider la journée (sinon abandonner tout de suite rapporterait la prime)
// défi du jour : graine = date UTC (1.21.0 : c'est la journée des classements Play Jeux / Game Center / Steam ; avant, la date locale)
const dayKey = (d = new Date()) => d.toISOString().slice(0, 10);
const dayBefore = k => new Date(Date.parse(k + 'T00:00:00Z') - 864e5).toISOString().slice(0, 10);
// passage à la date UTC, sans perdre la série ni primer deux fois la même journée : à l'ouest de Greenwich, le soir, la
// journée UTC a un jour d'avance → la journée locale déjà jouée devient la journée UTC ; à l'est, après minuit, la journée
// locale est en avance → la série la compte déjà (comparaisons « ≥ » dans dailyState / dailyEnd).
if (!META.dUtc) {
  const n = new Date(), Lk = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`, Uk = dayKey(n);
  if (Uk > Lk) {
    if (META.daily && META.daily.key === Lk) META.daily.key = Uk;
    if (META.dLast === Lk) META.dLast = Uk;
    if (META.dHist && META.dHist[Lk] !== undefined) { META.dHist[Uk] = Math.max(META.dHist[Uk] || 0, META.dHist[Lk]); delete META.dHist[Lk]; }
  }
  META.dUtc = 1; saveMeta();
}
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function seeded(a) { return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function dailyOf(key = dayKey()) {
  const r = seeded(hashStr('synth-daily-' + key)), ids = Object.keys(DMODS);
  const ch = CHARS[(r() * CHARS.length) | 0].id, a = ids.splice((r() * ids.length) | 0, 1)[0], b = ids[(r() * ids.length) | 0];
  return { key, seed: hashStr('synth-map-' + key), ch, mods: [a, b] };
}
// score : ce que la run a vraiment accompli (boss surtout, puis survie, niveau, éliminations)
const dailyScore = () => Math.round(S.kills + S.level * 25 + Math.floor(S.t) * 2 + (S.stage + (S.bossDead || S.won ? 1 : 0)) * 1500);
const dailyPrize = streak => 120 + 30 * Math.min(Math.max(0, streak - 1), 6);   // 120 → 300 crédits avec la série
function dailyState() {   // état du jour (remis à zéro au changement de date)
  const k = dayKey();
  if (!META.daily || META.daily.key !== k) {   // un jour déjà validé (horloge revenue en arrière) n'est pas rejoué : l'historique fait foi
    const was = META.dHist && META.dHist[k];
    META.daily = { key: k, best: was || 0, tries: 0, done: was !== undefined && was !== null };
  }
  const streakAlive = !!META.dLast && META.dLast >= dayBefore(k);   // ≥ : journée déjà comptée (migration UTC)
  return { ...META.daily, streak: streakAlive ? META.dStreak || 0 : 0 };
}
// fin d'une run du jour : record, validation (série, prime), historique des 30 derniers jours
function dailyEnd() {
  const score = dailyScore();
  if (S.daily.key !== dayKey()) return { score, stale: true };   // run commencée avant minuit : elle n'entre pas dans le jour suivant
  dailyState();
  const d = META.daily, out = { score, rec: score > d.best && d.tries > 0, best: Math.max(d.best, score) };
  d.tries++; d.best = out.best;
  if (!d.done && S.t >= DAILY_MIN) {
    d.done = true;
    META.dStreak = META.dLast && META.dLast >= d.key ? META.dStreak || 1 : META.dLast === dayBefore(d.key) ? (META.dStreak || 0) + 1 : 1;
    if (!(META.dLast && META.dLast > d.key)) META.dLast = d.key; META.dDays = (META.dDays || 0) + 1; META.dBestStreak = Math.max(META.dBestStreak || 0, META.dStreak);
    out.prize = dailyPrize(META.dStreak); out.streak = META.dStreak; META.credits = (META.credits || 0) + out.prize;
  } else if (!d.done) out.short = true;
  META.dHist = META.dHist || {}; if (d.done) META.dHist[d.key] = d.best;
  for (const k of Object.keys(META.dHist).sort().slice(0, -30)) delete META.dHist[k];
  META.dBestScore = Math.max(META.dBestScore || 0, d.best);
  LB.submit('daily', score, d.key);   // classement du défi : seulement le défi du jour UTC en cours (run « stale » exclue plus haut)
  return out;
}

// ============================================================ textes (traduits à la lecture : la langue peut changer en cours de run)
const tget = (o, prop, key) => Object.defineProperty(o, prop, { get: () => tr(key), configurable: true });
RAR.forEach(r => tget(r, 'name', 'nb.rar.' + r.id));
for (const id in WEAPONS) { tget(WEAPONS[id], 'name', 'nb.w.' + id); tget(WEAPONS[id], 'desc', 'nb.wd.' + id); }
for (const id in EVOS) { tget(EVOS[id], 'name', 'nb.evo.' + id); tget(EVOS[id], 'desc', 'nb.evod.' + id); }
for (const id in TOMES) { tget(TOMES[id], 'name', 'nb.tome.' + id); tget(TOMES[id], 'bless', 'nb.bless.' + id); }
ITEMS.forEach(it => { tget(it, 'name', 'nb.it.' + it.id); tget(it, 'desc', 'nb.itd.' + it.id); });
CHARS.forEach(c => {
  tget(c, 'name', 'nb.ch.' + c.id); tget(c, 'desc', 'nb.chd.' + c.id);
  if (c.unlock) Object.defineProperty(c.unlock, 'txt', { get: () => tr('nb.chu.' + c.id, { n: num(1000) }) });
});
STAGES.forEach((st, i) => { tget(st, 'name', 'nb.st.' + i); tget(st.boss, 'name', 'nb.boss.' + i); });
SHOP.forEach(it => tget(it, 'name', 'nb.sh.' + it.id));

// ============================================================ rendu : shaders
const fogU = { fogColor: { value: new THREE.Color(0x1a0630) }, fogNear: { value: 26 }, fogFar: { value: 88 } };
const NEON_VS = `
uniform vec3 uColor; varying vec3 vW; varying vec3 vC; varying float vD;
void main(){
  vec4 p = vec4(position,1.0);
  #ifdef USE_INSTANCING
  p = instanceMatrix * p;
  #endif
  vec4 wp = modelMatrix * p; vW = wp.xyz; vC = uColor;
  #ifdef USE_INSTANCING_COLOR
  vC = instanceColor;
  #endif
  vec4 mv = viewMatrix * wp; vD = -mv.z; gl_Position = projectionMatrix * mv;
}`;
const NEON_FS = `
uniform vec3 fogColor; uniform float fogNear; uniform float fogFar; uniform float uCore; uniform float uAlpha;
varying vec3 vW; varying vec3 vC; varying float vD;
void main(){
  vec3 n = normalize(cross(dFdx(vW), dFdy(vW)) + vec3(0.0, 1e-6, 0.0));
  vec3 v = normalize(cameraPosition - vW);
  float ndv = abs(dot(n, v));
  float rim = pow(max(1.0 - ndv, 0.0), 1.6);
  vec3 c = vC * (uCore + 0.35 * ndv * ndv) + vC * rim * 1.5 + vec3(rim * rim * 0.35);
  c += vC * 0.25 * clamp(n.y, 0.0, 1.0);
  gl_FragColor = vec4(mix(c, fogColor, smoothstep(fogNear, fogFar, vD)), uAlpha);
}`;
// colonnes-enceintes : membranes dessinées par le shader sur chaque face du prisme (aucune géométrie en plus)
const PILLAR_VS = `varying vec3 vW; varying vec2 vU; varying float vD;
void main(){ vU = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; vec4 mv = viewMatrix * wp; vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
const PILLAR_FS = `uniform vec3 fogColor; uniform float fogNear; uniform float fogFar; uniform vec3 uColor; uniform float uBeat;
varying vec3 vW; varying vec2 vU; varying float vD;
void main(){
  vec3 n = normalize(cross(dFdx(vW), dFdy(vW)) + vec3(0.0, 1e-6, 0.0)), v = normalize(cameraPosition - vW);
  float ndv = abs(dot(n, v)), rim = pow(max(1.0 - ndv, 0.0), 1.6);
  vec3 c = uColor * (0.12 + 0.3 * ndv * ndv) + uColor * rim * 1.4;
  if (abs(n.y) < 0.5) {
    vec2 q = vec2(fract(vU.x * 6.0) - 0.5, fract(vW.y / 1.7) - 0.5) * vec2(1.25, 1.7);
    float d = length(q), ring = smoothstep(0.5, 0.47, d) * smoothstep(0.36, 0.39, d), cap = smoothstep(0.12, 0.09, d), cone = smoothstep(0.38, 0.0, d);
    c = mix(c, vec3(0.01, 0.0, 0.02), smoothstep(0.47, 0.44, d) * 0.85);
    c += uColor * (ring * (0.9 + uBeat * 1.6) + cap * (0.6 + uBeat)) + uColor * cone * 0.12 * uBeat;
  }
  gl_FragColor = vec4(mix(c, fogColor, smoothstep(fogNear, fogFar, vD)), 1.0);
}`;
// caisses de scène : grille fine sur les côtés, bande de diodes sous le bord, qui s'allume sur le temps
const BOX_FS = `uniform vec3 fogColor; uniform float fogNear; uniform float fogFar; uniform vec3 uColor; uniform float uCore; uniform float uTop; uniform float uBeat; uniform float uAlpha;
varying vec3 vW; varying vec3 vC; varying float vD;
void main(){
  vec3 n = normalize(cross(dFdx(vW), dFdy(vW)) + vec3(0.0, 1e-6, 0.0)), v = normalize(cameraPosition - vW);
  float ndv = abs(dot(n, v)), rim = pow(max(1.0 - ndv, 0.0), 1.6);
  vec3 c = vC * (uCore + 0.35 * ndv * ndv) + vC * rim * 1.5 + vec3(rim * rim * 0.35);
  c += vC * 0.25 * clamp(n.y, 0.0, 1.0);
  if (abs(n.y) < 0.5) {
    float h = uTop - vW.y, lat = abs(n.x) > 0.5 ? vW.z : vW.x;
    c *= 0.82 + 0.18 * step(0.5, fract(vW.y * 4.0));                                         // grille
    float led = step(0.18, h) * step(h, 0.3) * step(0.45, fract(lat * 1.5));                 // diodes
    c += vC * led * (0.6 + uBeat * 2.2);
  }
  gl_FragColor = vec4(mix(c, fogColor, smoothstep(fogNear, fogFar, vD)), uAlpha);
}`;
function boxMat(color, core, top) {
  return new THREE.ShaderMaterial({ uniforms: { ...fogU, uBeat: CU.uBeat, uColor: { value: new THREE.Color(color) }, uCore: { value: core }, uAlpha: { value: 1 }, uTop: { value: top } }, vertexShader: NEON_VS, fragmentShader: BOX_FS });
}
function neonMat(color, core = 0.22, alpha = 1) {
  return new THREE.ShaderMaterial({
    uniforms: { ...fogU, uColor: { value: new THREE.Color(color) }, uCore: { value: core }, uAlpha: { value: alpha } },
    vertexShader: NEON_VS, fragmentShader: NEON_FS, transparent: alpha < 1, depthWrite: alpha >= 1,
  });
}
const GROUND_VS = `varying vec3 vW; varying float vD;
void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vW = wp.xyz; vec4 mv = viewMatrix * wp; vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
const GROUND_FS = `
uniform vec3 fogColor; uniform float fogNear; uniform float fogFar; uniform float uTime; uniform vec3 uLA; uniform vec3 uLB; uniform float uBeat;
varying vec3 vW; varying float vD;
float grid(vec2 p, float s){ vec2 q = p / s; vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q); return 1.0 - min(min(g.x, g.y), 1.0); }
void main(){
  vec3 n = normalize(cross(dFdx(vW), dFdy(vW)) + vec3(0.0, 1e-6, 0.0));
  float h = clamp((vW.y + 6.0) / 34.0, 0.0, 1.0);
  vec3 lc = mix(uLA, uLB, h);
  float slope = clamp(abs(n.y), 0.0, 1.0);
  vec3 base = vec3(0.035, 0.01, 0.08) * (0.5 + 0.8 * slope) + lc * 0.03;
  float steep = 1.0 - smoothstep(0.45, 0.8, slope);
  float g1 = mix(grid(vW.xz, 2.0), grid(vec2(vW.x + vW.z, vW.y), 1.2) * 0.6, steep), g2 = mix(grid(vW.xz, 10.0), grid(vec2(vW.x + vW.z, vW.y), 3.6), steep);
  base *= 1.0 - steep * 0.35;
  float pulse = 0.5 + 0.5 * sin(uTime * 1.5 - length(vW.xz) * 0.08);
  vec3 c = base + lc * g1 * (0.45 + uBeat * 0.2) + lc * g2 * (0.7 + 0.4 * pulse + uBeat * 0.6);   // les lignes s'allument sur le temps
  gl_FragColor = vec4(mix(c, fogColor, smoothstep(fogNear, fogFar, vD)), 1.0);
}`;
const SKY_VS = `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }`;
const SKY_FS = `
varying vec3 vDir; uniform float uTime; uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHor; uniform vec3 uLow; uniform vec3 uSunA; uniform vec3 uSunB;
float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main(){
  vec3 d = normalize(vDir); float y = d.y;
  vec3 top = uTop, mid = uMid, hor = uHor, low = uLow;
  vec3 c = y > 0.0 ? mix(mix(hor, mid, smoothstep(0.0, 0.12, y)), top, smoothstep(0.1, 0.6, y)) : mix(hor * 0.4, low, smoothstep(0.0, 0.05, -y));
  vec3 sd = normalize(vec3(0.0, 0.1, -1.0));
  float a = acos(clamp(dot(d, sd), -1.0, 1.0));
  if (a < 0.24) {
    float t = (d.y - (sd.y - 0.24)) / 0.48;
    vec3 sc = mix(uSunA, uSunB, clamp(t, 0.0, 1.0));
    float stripes = step(0.5, fract(d.y * 60.0 + uTime * 0.2));
    float cut = (d.y < sd.y) ? stripes : 1.0;
    c = mix(c, sc, cut * smoothstep(0.24, 0.23, a));
  }
  c += uSunA * 0.3 * exp(-a * 4.0);
  vec3 q = d * 260.0; vec3 sp = floor(q); float s = hash(sp);
  float star = smoothstep(0.22, 0.0, length(fract(q) - 0.5));
  if (y > 0.1 && s > 0.992) c += vec3(0.85, 0.85, 1.0) * star * (0.55 + 0.45 * sin(uTime * 2.0 + s * 90.0)) * smoothstep(0.1, 0.35, y);
  gl_FragColor = vec4(c, 1.0);
}`;
const PART_VS = `attribute vec3 color; attribute float size; varying vec3 vC;
void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0);
  // taille bornée : sans ça, une particule collée à la caméra devient un sprite géant (coûteux, voire bloquant)
  gl_PointSize = -mv.z > 0.5 ? min(size * 300.0 / -mv.z, 48.0) : 0.0; gl_Position = projectionMatrix * mv; }`;
// cœur chaud + halo doux : une étincelle lumineuse plutôt qu'un disque plat
const PART_FS = `uniform float uGain; varying vec3 vC; void main(){ vec2 p = gl_PointCoord - 0.5; float d = length(p); if (d > 0.5) discard; float core = exp(-d * d * 60.0), halo = smoothstep(0.5, 0.0, d); gl_FragColor = vec4((vC * (halo * 0.9 + core * 1.6) + vec3(core * 0.35)) * uGain, halo); }`;

// ============================================================ état global
let renderer, scene, camera, clock, fx2, g2;
let terrainMesh, groundMat, skyMat, levelGroup;
let meshes = {};           // InstancedMesh par type
let partSys;
let player = null;
let W = 0, H = 0;
let S = null;              // état de la run
let inited = false, active = false, rafId = 0;
const keys = {};
const dummy = new THREE.Object3D();
const tmpC = new THREE.Color();
let TOUCH = matchMedia('(pointer:coarse)').matches;
const DR = { pr: 1, acc: 0, n: 0 };
const qual = () => META.quality || (TOUCH ? 'med' : 'high');
const qCap = () => Math.min(devicePixelRatio || 1, { low: 1, med: 1.5, high: 2 }[qual()] || 1.5);   // résolution dynamique (téléphones)

// terrain paramétré par run
// Relief en terrasses (retour de partie 2026-10-05 : « plus de verticalité, des étages, ne pas voir toute la carte ») :
// un bruit lisse basse fréquence est découpé en étages de TP.step mètres ; entre deux étages, une falaise (franchissable
// au double saut) ou, là où le masque des rampes est fort, une pente douce. Les collines d'origine restent par-dessus.
let TP = { a: 0, b: 0, c: 0, amp: 1, lv: 0, step: 5, fq: 1, rw: 1, feats: [], h0: 0 };
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function terrainH(x, z) {
  let h = 1.6 * Math.sin(x * 0.042 + TP.a) * Math.cos(z * 0.037 - TP.b)
    + 1.0 * Math.sin(x * 0.093 + z * 0.071 + TP.c)
    + 0.6 * Math.cos(z * 0.13 + x * 0.02) * Math.sin(x * 0.11 + TP.a);
  h *= TP.amp;
  if (TP.lv) {
    const q = TP.fq, n = 0.5 + 0.5 * (0.62 * Math.sin(x * 0.029 * q + TP.a * 1.7) * Math.cos(z * 0.027 * q - TP.c) + 0.38 * Math.sin(x * 0.051 * q - z * 0.046 * q + TP.b * 2.3));
    const lv = Math.max(0, n * (TP.lv + 0.999) - 0.25), i = Math.floor(lv), f = lv - i;
    const ramp = sstep(0.42 - 0.1 * TP.rw, 0.78, 0.5 + 0.5 * Math.sin(x * 0.083 + TP.b) * Math.sin(z * 0.079 + TP.a + 1.3));
    const w = 0.03 + 0.86 * ramp;   // largeur de la transition : falaise ou rampe
    h += (i + sstep(1 - w, 1, f)) * TP.step;
  }
  // reliefs remarquables : mesas (un seul accès, par une rampe) et fosses (une rampe pour en sortir)
  for (const F of TP.feats) {
    const dx = x - F.x, dz = z - F.z, d = Math.hypot(dx, dz); if (d > F.r + F.L) continue;
    let k = 1;
    if (d > F.r) { const da = Math.abs(Math.atan2(Math.sin(Math.atan2(dz, dx) - F.a), Math.cos(Math.atan2(dz, dx) - F.a))); const kr = Math.max(0, 1 - (d - F.r) / F.L), kc = 1 - sstep(F.r, F.r + 1.4, d); k = kc + (kr - kc) * (1 - sstep(F.w, F.w + 0.18, da)); }   // bords de rampe fondus : pas de couture verticale
    h += Math.max(0, k) * F.h;
  }
  // zone de départ : aplanie vers la hauteur locale (et non vers 0 — sinon une fosse aux parois raides au milieu d'un plateau)
  const d = Math.hypot(x, z), f = Math.min(1, d / 26), sm = f * f * (3 - 2 * f);
  h = TP.h0 + (h - TP.h0) * sm;
  const e = Math.max(Math.abs(x), Math.abs(z));
  if (e > HALF - 18) h += (e - HALF + 18) * 0.45;
  return h;
}

// ============================================================ init moteur
function init() {
  loadFonts();
  const canvas = $('nb-canvas');
  // téléphone : pas d'anticrénelage, et une résolution dynamique (0,75–1) pilotée par la durée des images (voir dynRes)
  // qualité graphique (pause) : basse = résolution dynamique 0,75–1 ; moyenne = jusqu'à 1,5× ; haute = jusqu'à 2× + anticrénelage (au lancement)
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !TOUCH || META.quality === 'high', powerPreference: 'high-performance' });
  DR.pr = qCap(); renderer.setPixelRatio(DR.pr);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(70, 1, 0.1, 600);
  clock = new THREE.Clock();

  skyMat = new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uTop: { value: new V3() }, uMid: { value: new V3() }, uHor: { value: new V3() }, uLow: { value: new V3() }, uSunA: { value: new V3() }, uSunB: { value: new V3() } }, vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), skyMat);
  sky.renderOrder = -1; sky.frustumCulled = false; scene.add(sky); scene.userData.sky = sky;

  groundMat = new THREE.ShaderMaterial({ uniforms: { ...fogU, uBeat: CU.uBeat, uTime: { value: 0 }, uLA: { value: new V3() }, uLB: { value: new V3() } }, vertexShader: GROUND_VS, fragmentShader: GROUND_FS });
  const tg = new THREE.PlaneGeometry(HALF * 2 + 40, HALF * 2 + 40, TOUCH ? 220 : 300, TOUCH ? 220 : 300); tg.rotateX(-Math.PI / 2);
  terrainMesh = new THREE.Mesh(tg, groundMat); terrainMesh.frustumCulled = false; scene.add(terrainMesh);

  // barrière d'énergie
  const wallMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uWall: { value: new V3() }, uBeat: CU.uBeat },
    vertexShader: 'varying vec2 vU; varying vec3 vW; void main(){ vU = uv; vW = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vW,1.); }',
    fragmentShader: 'varying vec2 vU; varying vec3 vW; uniform float uTime; uniform vec3 uWall; uniform float uBeat; void main(){ float l = step(0.9, fract(vW.y*0.5 - uTime*0.4)) + step(0.96, fract((vW.x+vW.z)*0.25)); float a = ((1.0-vU.y)*0.35 + l*0.25*(1.0-vU.y)) * (1.0 + uBeat * 0.45); gl_FragColor = vec4(uWall*a, a); }',
  });
  scene.userData.wallMat = wallMat;
  for (let i = 0; i < 4; i++) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, 30), wallMat);
    const a = i * Math.PI / 2; w.position.set(Math.sin(a) * HALF, 13, Math.cos(a) * HALF); w.rotation.y = a; scene.add(w);
  }

  // géométries partagées
  const G = {
    box: new THREE.BoxGeometry(1, 1, 1), dart: new THREE.ConeGeometry(0.45, 1.3, 4).rotateX(-Math.PI / 2), dodeca: new THREE.DodecahedronGeometry(0.6), jar: new THREE.CylinderGeometry(0.35, 0.45, 0.8, 7), tetra: new THREE.TetrahedronGeometry(0.75), octa: new THREE.OctahedronGeometry(0.6),
    ico: new THREE.IcosahedronGeometry(0.6), gem: new THREE.OctahedronGeometry(0.28), coin: new THREE.CylinderGeometry(0.3, 0.3, 0.08, 10).rotateX(Math.PI / 2),
    bolt: new THREE.BoxGeometry(0.12, 0.12, 1.1), ball: new THREE.IcosahedronGeometry(0.3, 1), disc: new THREE.CylinderGeometry(0.6, 0.6, 0.1, 16),
    rocket: new THREE.ConeGeometry(0.2, 0.8, 6).rotateX(Math.PI / 2), heart: new THREE.OctahedronGeometry(0.4), bullet: new THREE.IcosahedronGeometry(0.35, 0),
  };
  const mk = (name, geo, col, n, core, alpha) => {
    const m = new THREE.InstancedMesh(geo, neonMat(0xffffff, core, alpha), n);
    m.frustumCulled = false; m.count = 0;
    for (let i = 0; i < n; i++) m.setColorAt(i, tmpC.set(col));
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(m); meshes[name] = m;
  };
  // ennemis : distribution « Living Sound » (bonk-cast.js), une InstancedMesh par type, pièces animées dans le shader
  castInit(fogU);
  for (const k of Object.keys(ETYPES)) {
    const m = creatureMesh(k, MAX_ENEMIES); scene.add(m); meshes['e_' + k] = m;
    // « fantômes » : les ennemis plantés entre la caméra et le joueur sont dessinés translucides (ils masquaient l'écran)
    const g = creatureMesh(k, 48, 0.22); g.renderOrder = 2; scene.add(g); meshes['g_' + k] = g;
  }
  // objets « Living Sound » : XP en notes de musique, or en disques d'or, cœurs, flight-cases à casser, pédales-mines, vinyles
  G.gem = propGeo('note'); G.coin = propGeo('record'); G.heart = propGeo('heart'); G.jar = propGeo('case'); G.disc = propGeo('vinyl');
  mk('gem', G.gem, 0x27e0ff, 900, 0.6);
  mk('coin', G.coin, 0xffd84d, 250, 0.7);
  mk('heart', G.heart, 0xff4d8a, 30, 0.7);
  mk('magnetp', G.ico, 0x7cff8a, 10, 0.7);
  mk('jar', G.jar, 0xb98bff, 60, 0.5);
  mk('bolt', G.bolt, 0x7ff6ff, 400, 1.2);
  mk('orb', G.ball, 0xb98bff, 24, 1.0);
  mk('disc', G.disc, 0x7cff8a, 40, 0.9);
  mk('rocket', G.rocket, 0xff8a4d, 60, 1.0);
  mk('mine', propGeo('pedal'), 0xff3050, 40, 0.8);
  // rayons du laser : un cœur blanc-rouge et un halo, en mélange additif
  scene.userData.beams = [];
  const beamGeo = new THREE.BoxGeometry(1, 1, 1).translate(0.5, 0, 0);
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xffd0c8, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })));
    const halo = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xff3040, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.scale.set(1, 3.5, 3.5); g.add(halo);
    g.visible = false; g.frustumCulled = false; g.children.forEach(m => m.frustumCulled = false);
    scene.add(g); scene.userData.beams.push(g);
  }
  // balles ennemies : cœur blanc brûlant + halo orange vif + courte traînée (rien d'autre n'a cette couleur ni cette forme)
  mk('bullet', G.bullet, 0xfff4d8, 400, 1.6);
  const addMat = (col, op) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const [name, geo, mat] of [
    ['bulletGlow', new THREE.IcosahedronGeometry(1, 1), addMat(0xff6a14, 0.5)],
    ['bulletTrail', new THREE.ConeGeometry(0.42, 1, 8, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5), addMat(0xff4010, 0.4)],
  ]) { const m = new THREE.InstancedMesh(geo, mat, 400); m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); meshes[name] = m; }

  // particules
  const PN = 2500;
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PN * 3), 3).setUsage(THREE.DynamicDrawUsage));
  pg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(PN * 3), 3).setUsage(THREE.DynamicDrawUsage));
  pg.setAttribute('size', new THREE.BufferAttribute(new Float32Array(PN), 1).setUsage(THREE.DynamicDrawUsage));
  const pts = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: { uGain: { value: 1 } }, vertexShader: PART_VS, fragmentShader: PART_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  pts.frustumCulled = false; scene.add(pts);
  partSys = { pts, n: TOUCH ? 800 : PN, max: PN, list: [] };

  // lignes (éclairs, lame) : pool de segments
  const LN = 600;
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(LN * 6), 3).setUsage(THREE.DynamicDrawUsage));
  lg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(LN * 6), 3).setUsage(THREE.DynamicDrawUsage));
  const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  lines.frustumCulled = false; scene.add(lines);
  scene.userData.lines = { mesh: lines, n: LN, segs: [] };

  // anneaux (onde de choc, sanctuaires, boss)
  scene.userData.ringGeo = new THREE.RingGeometry(0.92, 1, 64).rotateX(-Math.PI / 2);
  // onde hostile du boss : un seul matériau partagé (plus de création/destruction à chaque onde)
  scene.userData.hostileMat = new THREE.MeshBasicMaterial({ color: 0xff2d55, transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });

  // joueur
  // joueur : héros skinné (un squelette, neuf têtes), animé par clips + ressorts procéduraux. Repère toujours visible :
  // silhouette dessinée par-dessus tout (dans makeHero) et anneau au sol, pour ne jamais perdre son personnage dans la foule
  player = new THREE.Group();
  const hero = makeHero(); player.add(hero.root);
  const cueMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
  const cue = new THREE.Mesh(new THREE.RingGeometry(0.78, 1, 40).rotateX(-Math.PI / 2), cueMat); cue.renderOrder = 31; cue.scale.setScalar(0.95); cue.position.y = 0.06;
  scene.add(cue);
  player.userData = { hero, cue };
  scene.add(player);

  levelGroup = new THREE.Group(); scene.add(levelGroup);
  if (!TOUCH) { // l'arène est un festival : des murs d'enceintes juste derrière la barrière, qui cognent sur la musique
    // (ordinateur seulement : sur téléphone, leur surface à l'écran coûtait ~20 ms par image en rendu logiciel)
    const N = 68, tw = creatureMesh('tower', N); tw.count = N;
    for (let i = 0; i < N; i++) setInst(tw, i, i * 1.3, 0, 0, 0);
    tw.userData.aI.needsUpdate = true; scene.add(tw); scene.userData.towers = tw; placeTowers();
  }
  initFX();

  // overlay 2D (chiffres de dégâts, radar, vignette)
  fx2 = document.createElement('canvas'); fx2.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  $('nb-canvas').after(fx2); g2 = fx2.getContext('2d');

  applyStage(0);
  bindInput();
  onResize();
  window.addEventListener('resize', onResize);
}

function placeTowers() {   // suit le relief de la run (posées un peu enfoncées : jamais de pied dans le vide)
  const tw = scene.userData.towers; if (!tw) return;
  for (let i = 0; i < tw.count; i++) {
    const side = i % 4, k = Math.floor(i / 4), f = (k + 0.5) / 17 * 2 - 1, D = HALF + 9;
    const x = side === 0 ? f * D : side === 1 ? D : side === 2 ? -f * D : -D, z = side === 0 ? -D : side === 1 ? f * D : side === 2 ? D : -f * D;
    const y = Math.min(terrainH(x, z), terrainH(x + 5, z), terrainH(x - 5, z), terrainH(x, z + 5), terrainH(x, z - 5)) - 3;
    dummy.position.set(x, y, z); dummy.rotation.set(0, Math.atan2(-x, -z), 0); dummy.scale.setScalar(22 + (i * 7 % 5));
    dummy.updateMatrix(); tw.setMatrixAt(i, dummy.matrix);
  }
  tw.instanceMatrix.needsUpdate = true;
}
function applyStage(i) {
  const P = STAGES[i], u = skyMat.uniforms;
  for (const k of ['top', 'mid', 'hor', 'low', 'sunA', 'sunB']) u['u' + k[0].toUpperCase() + k.slice(1)].value.set(...P.sky[k]);
  groundMat.uniforms.uLA.value.set(...P.lineA); groundMat.uniforms.uLB.value.set(...P.lineB);
  scene.userData.wallMat.uniforms.uWall.value.set(...P.wall);
  if (scene.userData.towers) scene.userData.towers.material.uniforms.uAcc.value.setRGB(...P.wall);
  fogU.fogColor.value.set(P.fog);
}
function onResize() {
  if (!renderer) return;
  const r = $('nb-root').getBoundingClientRect(); W = r.width; H = r.height;
  if (!W) return;
  renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.updateProjectionMatrix();
  if (FX.composer) { FX.composer.setPixelRatio(renderer.getPixelRatio()); FX.composer.setSize(W, H); FX.bloom.resolution.set(W / 2, H / 2); }
  const d = Math.min(2, devicePixelRatio || 1); fx2.width = W * d; fx2.height = H * d; g2.setTransform(d, 0, 0, d, 0, 0);
  DPR2 = d; radarT = 0;
}

// ============================================================ génération de niveau
// défi du jour : la carte (relief, obstacles, coffres, sanctuaires, clés) est tirée d'une graine fixe, la même pour tous
// (générateur propre au placement : three.js tire aussi Math.random pour les uuid, en nombre variable selon ses caches)
let lr = Math.random;
const lrand = (a, b) => a + lr() * (b - a);
function buildLevel() {
  lr = S.daily ? seeded(S.daily.seed + S.stage * 7919) : Math.random;
  try { buildLevel0(); } finally { lr = Math.random; }
}
function buildLevel0() {
  const P = ST();
  // chaque run tire son paysage : un style (terrasses, mesas, canyons, hauts plateaux), ses tailles et ses reliefs
  const style = ['terraces', 'mesas', 'canyons', 'highlands'][(lr() * 4) | 0];
  TP = { a: lrand(0, TAU), b: lrand(0, TAU), c: lrand(0, TAU), amp: P.amp * lrand(0.7, 1.3), style,
    lv: (P.lv || 0) + (style === 'highlands' ? 2 : style === 'terraces' ? 1 : 0) + (lr() * 2 | 0), step: lrand(4.8, 6),
    fq: style === 'highlands' ? lrand(0.55, 0.75) : lrand(0.8, 1.2), rw: lrand(0.6, 1.4), feats: [] };
  const nM = style === 'mesas' ? 9 : 3 + (lr() * 3 | 0), nP = style === 'canyons' ? 8 : 1 + (lr() * 3 | 0);
  for (let i = 0; i < nM + nP; i++) {
    const pit = i >= nM, r = pit ? lrand(11, 20) : lrand(9, 20), hh = (pit ? -1 : 1) * TP.step * (pit ? lrand(1, 2) : 1 + (lr() * 3 | 0));
    let x, z, t = 0; do { x = lrand(-HALF + 30, HALF - 30); z = lrand(-HALF + 30, HALF - 30); } while ((Math.hypot(x, z) < 40 || TP.feats.some(F => Math.hypot(F.x - x, F.z - z) < F.r + r + 20)) && ++t < 60);
    TP.feats.push({ x, z, r, h: hh, a: lrand(0, TAU), w: lrand(0.28, 0.45), L: Math.abs(hh) * lrand(3, 4) });
  }
  TP.h0 = 0; { let m = 0; for (let k = 0; k < 16; k++) m += terrainH(Math.cos(k / 16 * TAU) * 30, Math.sin(k / 16 * TAU) * 30); TP.h0 = m / 16; }   // hauteur moyenne autour du départ
  const pos = terrainMesh.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, terrainH(pos.getX(i), pos.getZ(i)));
  pos.needsUpdate = true; terrainMesh.geometry.computeBoundingSphere(); placeTowers();

  levelGroup.traverse(o => {
    if (o.geometry && o.geometry !== scene.userData.ringGeo && !o.geometry.userData.shared) o.geometry.dispose();   // modèles partagés : gardés
    if (o.material) o.material.dispose();
  });
  levelGroup.clear();
  S.obst = []; S.chests = []; S.shrines = [];
  const edgeMat = new THREE.LineBasicMaterial({ color: P.edge });
  const free = (x, z, r) => Math.hypot(x, z) > 14 && S.obst.every(o => Math.hypot(o.x - x, o.z - z) > (o.r || Math.max(o.hw, o.hd) * 1.42) + r);
  const addBox = (x, z, hw, hd, top, col, bot) => {
    const bottom = bot !== undefined ? bot : Math.min(terrainH(x - hw, z - hd), terrainH(x + hw, z + hd), terrainH(x - hw, z + hd), terrainH(x + hw, z - hd)) - 2;
    const h = top - bottom;
    const geo = new THREE.BoxGeometry(hw * 2, h, hd * 2);
    const m = new THREE.Mesh(geo, boxMat(col, 0.45, top)); m.position.set(x, bottom + h / 2, z); levelGroup.add(m);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat); e.position.copy(m.position); levelGroup.add(e);
    const o = { kind: 'box', x, z, hw, hd, top }; if (bot !== undefined) { o.bot = bot; o.mesh = m; }   // bot : dessous d'une plateforme flottante
    S.obst.push(o);
  };
  // le Vide : grappes de plateformes flottantes qui montent en escalier, un coffre au sommet
  if (P.float) for (let i = 0; i < 20; i++) {
    let x, z, t = 0; do { x = lrand(-HALF + 18, HALF - 18); z = lrand(-HALF + 18, HALF - 18); } while (!free(x, z, 12) && ++t < 40);
    const a = lrand(0, TAU), n = 3 + (lr() * 2 | 0);
    let top = terrainH(x, z) + 2.6;
    for (let k = 0; k < n; k++) {
      const px = x + Math.cos(a + k * 0.9) * k * 4.5, pz = z + Math.sin(a + k * 0.9) * k * 4.5, s = lrand(2, 3.2);
      top = Math.max(top, terrainH(px, pz) + 2.6 + k * 2.4);
      addBox(px, pz, s, s, top, P.boxes[k % 3], top - 0.8);
      if (k === n - 1 && lr() < 0.8) S.chests.push(mkChestData(px, pz, top));
    }
  }
  // pyramides à étages (plateformes où grimper)
  for (let i = 0; i < (P.float ? 7 : 10); i++) {
    let x, z, t = 0; do { x = lrand(-HALF + 15, HALF - 15); z = lrand(-HALF + 15, HALF - 15); } while (!free(x, z, 9) && ++t < 40);
    const base = terrainH(x, z), steps = 2 + (lr() * 2 | 0), s0 = lrand(5, 7);
    for (let k = 0; k < steps; k++) addBox(x, z, s0 - k * 1.7, s0 - k * 1.7, base + 1.6 + k * 1.6, P.boxes[k % 3]);
    if (lr() < 0.8) S.chests.push(mkChestData(x, z, base + 1.6 + (steps - 1) * 1.6));
  }
  // blocs isolés
  for (let i = 0; i < 22; i++) {
    let x, z, t = 0; do { x = lrand(-HALF + 8, HALF - 8); z = lrand(-HALF + 8, HALF - 8); } while (!free(x, z, 5) && ++t < 40);
    const hw = lrand(1.5, 4), hd = lrand(1.5, 4);
    addBox(x, z, hw, hd, terrainH(x, z) + lrand(1.4, 3.5), P.block);
  }
  // décor : vinyles géants à demi enterrés, plantés droit (repères dans le paysage ; on les contourne)
  if (!P.float) {
    const vinylMat = neonMat(0x1a1024, 0.05), labelMat = neonMat(P.pillar, 0.9);
    for (let i = 0, t = 0; i < 9 && t < 200; t++) {
      const x = lrand(-HALF + 20, HALF - 20), z = lrand(-HALF + 20, HALF - 20), r = lrand(4, 7.5), alongX = lr() < 0.5;
      if (!free(x, z, r + 2)) continue;
      const y = Math.min(terrainH(x - r, z), terrainH(x + r, z), terrainH(x, z - r), terrainH(x, z + r)) + r * 0.45;
      const g = new THREE.Group(), disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.5, 40), vinylMat); disc.rotation.x = Math.PI / 2; g.add(disc);
      for (const k of [0.5, 0.7, 0.88]) { const gr = new THREE.Mesh(new THREE.TorusGeometry(r * k, 0.04, 4, 48), labelMat); gr.position.z = 0.27; g.add(gr); const g2 = gr.clone(); g2.position.z = -0.27; g.add(g2); }
      const lab = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.3, r * 0.3, 0.56, 24), labelMat); lab.rotation.x = Math.PI / 2; g.add(lab);
      g.position.set(x, y, z); if (!alongX) g.rotation.y = Math.PI / 2; levelGroup.add(g);
      S.obst.push({ kind: 'box', x, z, hw: alongX ? r * 0.92 : 0.4, hd: alongX ? 0.4 : r * 0.92, top: y + r }); i++;
    }
  }
  // piliers
  const pillarMat = new THREE.ShaderMaterial({ uniforms: { ...fogU, uBeat: CU.uBeat, uColor: { value: new THREE.Color(P.pillar) } }, vertexShader: PILLAR_VS, fragmentShader: PILLAR_FS });
  for (let i = 0; i < (P.float ? 24 : 32); i++) {
    let x, z, t = 0; do { x = lrand(-HALF + 5, HALF - 5); z = lrand(-HALF + 5, HALF - 5); } while (!free(x, z, 3) && ++t < 40);
    const r = lrand(0.8, 1.8), top = terrainH(x, z) + lrand(5, 14);
    const geo = new THREE.CylinderGeometry(r, r * 1.15, top - terrainH(x, z) + 3, 6);
    const m = new THREE.Mesh(geo, pillarMat); m.position.set(x, (top + terrainH(x, z) - 3) / 2, z); levelGroup.add(m);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat); e.position.copy(m.position); levelGroup.add(e);
    S.obst.push({ kind: 'cyl', x, z, r, top });
  }
  // coffres au sol
  for (let tries = 0; S.chests.length < 34 && tries < 4000; tries++) {   // borné : jamais de boucle infinie à la génération
    const x = lrand(-HALF + 6, HALF - 6), z = lrand(-HALF + 6, HALF - 6);
    if (Math.hypot(x, z) < 12 || S.obst.some(o => insideObs(o, x, z, 1.2))) continue;
    const hq = TP.lv ? terrainH(x, z) / (TP.lv * TP.step) : 0.5; if (lr() > 0.25 + hq * 0.9) continue;   // les étages hauts en cachent davantage
    S.chests.push(mkChestData(x, z, terrainH(x, z)));
  }
  S.chests.forEach(addChestMesh);
  // sanctuaires
  const kinds = Object.entries(SHRINES).flatMap(([k, v]) => Array(Math.ceil(v.n * 1.6)).fill(k));
  for (const kind of kinds) {
    const col = SHRINES[kind].col;
    // sur sol plat : un sanctuaire à cheval sur une falaise avait la moitié de son cercle sur l'étage du dessus (invite absente de ce côté-là)
    const flat = (x, z) => { const h = terrainH(x, z); for (let a = 0; a < 8; a++) if (Math.abs(terrainH(x + Math.cos(a * 0.785) * 3.4, z + Math.sin(a * 0.785) * 3.4) - h) > 1.6) return false; return true; };
    let x, z, t = 0; do { x = lrand(-HALF + 12, HALF - 12); z = lrand(-HALF + 12, HALF - 12); } while ((!free(x, z, 4) || Math.hypot(x, z) < 22 || S.shrines.some(o => Math.hypot(o.x - x, o.z - z) < (t < 150 ? 20 : 9)) || (t < 300 && !flat(x, z))) && ++t < 400);
    const y = terrainH(x, z);
    const g = new THREE.Group();
    for (let k = 0; k < 4; k++) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 3.2, 5), neonMat(col, 0.5));
      const a = k * Math.PI / 2 + Math.PI / 4; p.position.set(Math.cos(a) * 3, 1.6, Math.sin(a) * 3); g.add(p);
    }
    const CG = { chal: () => new THREE.TetrahedronGeometry(1), greed: () => new THREE.CylinderGeometry(0.8, 0.8, 0.25, 12).rotateX(Math.PI / 2), shop: () => new THREE.TorusKnotGeometry(0.55, 0.17, 64, 8),
      dup: () => new THREE.BoxGeometry(1.3, 0.85, 0.85), altar: () => new THREE.OctahedronGeometry(1.1, 0), tithe: () => new THREE.CylinderGeometry(0.6, 0.9, 1.1, 6), curse: () => new THREE.IcosahedronGeometry(0.95), magnet: () => new THREE.TorusGeometry(0.7, 0.22, 8, 24, Math.PI * 1.4) };
    for (const k of ['fuzz', 'boost', 'echo', 'drive']) CG[k] = () => propGeo('pedal');
    const crystal = new THREE.Mesh((CG[kind] || (() => new THREE.OctahedronGeometry(0.8)))(), neonMat(col, 0.8)); crystal.position.y = 3; if (SHRINES[kind].pedal) { crystal.scale.setScalar(2.4); crystal.position.y = 1.2; } g.add(crystal);
    const ring = new THREE.Mesh(scene.userData.ringGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.6, side: THREE.DoubleSide })); ring.scale.setScalar(3.4); ring.position.y = 0.15; g.add(ring);
    const fill = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.25 })); fill.position.y = 0.12; fill.scale.setScalar(0.001); g.add(fill);
    g.position.set(x, y, z); levelGroup.add(g);
    S.shrines.push({ kind, x, y, z, charge: 0, used: false, mesh: g, crystal, fill, ring });
  }
  // clés de données : 3 par étape, souvent perchées ; chacune a un phare visible de loin. Les 3 → coffre légendaire
  S.keys = []; S.keysGot = 0;
  const tops = S.obst.filter(o => o.kind !== 'cyl' && o.top > terrainH(o.x, o.z) + 2.5 && (o.bot !== undefined || o.top < terrainH(o.x, o.z) + 6) && Math.hypot(o.x, o.z) > 25);   // perchées mais atteignables
  for (let t = 0; S.keys.length < 3 && t < 300; t++) {
    let x, z, y;
    if (tops.length && lr() < 0.7) { const o = tops[(lr() * tops.length) | 0]; x = o.x; z = o.z; y = o.top; }
    else { x = lrand(-HALF + 10, HALF - 10); z = lrand(-HALF + 10, HALF - 10); if (!free(x, z, 2)) continue; y = terrainH(x, z); }
    if (Math.hypot(x, z) < 35 || S.keys.some(k => Math.hypot(k.x - x, k.z - z) < 70)) continue;
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.12, 8, 20), neonMat(0x7ff6ff, 1.2)); ring.position.y = 1.5; g.add(ring);
    const bit = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.7, 0.16), neonMat(0x7ff6ff, 1.2)); bit.position.y = 0.85; g.add(bit);
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 60, 8, 1, true).translate(0, 30, 0), new THREE.MeshBasicMaterial({ color: 0x7ff6ff, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }));
    g.add(beacon); g.position.set(x, y, z); levelGroup.add(g);
    S.keys.push({ x, y, z, g, ring, got: false });
  }
  // dangers propres à l'étape : bouches de lave (Fournaise, éruption annoncée), failles du Vide (aspirent et broient)
  S.vents = []; S.rifts = [];
  if (S.stage === 1) for (let t = 0; S.vents.length < 18 && t < 600; t++) {
    const x = lrand(-HALF + 8, HALF - 8), z = lrand(-HALF + 8, HALF - 8);
    if (!free(x, z, 3.5) || Math.hypot(x, z) < 18 || S.vents.some(v => Math.hypot(v.x - x, v.z - z) < 22)) continue;
    const y = terrainH(x, z), m = new THREE.Mesh(new THREE.CircleGeometry(3, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff5a10, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.position.set(x, y + 0.08, z); levelGroup.add(m);
    S.vents.push({ x, y, z, m, t: lrand(2, 9) });
  }
  if (S.stage === 2) for (let i = 0; i < 3; i++) {
    const a = i / 3 * TAU + lrand(-0.4, 0.4), r = lrand(35, 70), x = Math.cos(a) * r, z = Math.sin(a) * r;
    const g = new THREE.Group(), y = terrainH(x, z);
    for (let k = 0; k < 3; k++) { const tor = new THREE.Mesh(new THREE.TorusGeometry(1.2 + k * 0.9, 0.06, 6, 40), neonMat(0xb98bff, 1.1)); tor.rotation.x = Math.PI / 2; tor.position.y = 0.6 + k * 0.3; g.add(tor); }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 12), neonMat(0x1a0830, 0.05)); core.position.y = 1.2; g.add(core);
    g.position.set(x, y, z); levelGroup.add(g);
    S.rifts.push({ x, y, z, g, a: lrand(0, TAU) });
  }
  // tremplins : propulsent haut et loin, en gardant (et gonflant) l'élan
  S.pads = [];
  for (let t = 0; S.pads.length < 24 && t < 1200; t++) {
    const x = lrand(-HALF + 10, HALF - 10), z = lrand(-HALF + 10, HALF - 10);
    if (!free(x, z, 3) || S.pads.some(o => Math.hypot(o.x - x, o.z - z) < 22) || S.shrines.some(o => Math.hypot(o.x - x, o.z - z) < 6)) continue;   // jamais dans un sanctuaire (on y était éjecté avant de pouvoir l'activer)
    if (TP.lv && t < 900) { const h0 = terrainH(x, z); let up = 0; for (let a = 0; a < 8; a++) up = Math.max(up, terrainH(x + Math.cos(a * 0.785) * 5, z + Math.sin(a * 0.785) * 5) - h0); if (up < 2.5) continue; }   // au pied d'une falaise
    const y = terrainH(x, z), g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 0.3, 24), neonMat(0x7cff8a, 0.6)); base.position.y = 0.15; g.add(base);
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.9, 4), neonMat(0xeaffea, 1.2)); arrow.position.y = 1.1; g.add(arrow);
    g.position.set(x, y, z); levelGroup.add(g);
    S.pads.push({ x, y, z, arrow, cd: 0 });
  }
  // jarres : se brisent au contact et lâchent or / XP / soin
  S.jars = [];
  for (let i = 0; i < 80; i++) {
    const x = lrand(-HALF + 5, HALF - 5), z = lrand(-HALF + 5, HALF - 5);
    if (Math.hypot(x, z) < 8 || S.obst.some(o => insideObs(o, x, z, 0.8))) continue;
    S.jars.push({ x, z, y: terrainH(x, z), rot: lrand(0, TAU), broken: false });
  }
  buildNav();
}
const CHEST_GEO = {};
function addChestMesh(c) {
  const g = new THREE.Group();
  // flight-case de tournée : caisse à cornières, couvercle à poignée (il s'ouvre et brille)
  CHEST_GEO.b = CHEST_GEO.b || propGeo('fcase'); CHEST_GEO.l = CHEST_GEO.l || propGeo('flid');
  const b = new THREE.Mesh(CHEST_GEO.b, neonMat(c.gold ? 0xfff0a0 : c.free ? 0x7ff6ff : 0xffc94d, c.gold ? 0.9 : 0.35)); b.position.y = 0.4; g.add(b);
  const l = new THREE.Mesh(CHEST_GEO.l, neonMat(c.gold ? 0xffd84d : c.free ? 0x27e0ff : 0xff8a1a, c.gold ? 1.2 : 0.5)); l.position.y = 0.92; g.add(l);
  if (c.gold) g.scale.setScalar(1.3);
  g.position.set(c.x, c.y, c.z); g.rotation.y = rand(0, TAU); levelGroup.add(g); c.mesh = g; c.lid = l;
}
function goldChest(x, z, y, legend) {   // coffre doré : gratuit, objet épique ou légendaire (légendaire garanti avec les 3 clés)
  const c = { x, y: y ?? terrainH(x, z), z, open: false, free: true, gold: true, legend };
  addChestMesh(c); S.chests.push(c);
  burst(x, c.y + 1, z, 80, [1, 0.85, 0.3], 9, 0.8); addRing(x, c.y + 0.3, z, 5, [1, 0.85, 0.3], 0.5);
  msg(tr('nb.goldChest'), 3, '#ffd84d'); sfx('chest');
}
// le marchand et le duplicateur restent ouverts : chaque achat fait monter leurs prix (l'or a toujours un usage)
const shopPrice = rar => Math.round([22, 40, 70, 120][rar] * (1 + 0.5 * S.stage) * S.stats.chestDisc * (S.vendorMul || 1));
const dupPrice = () => Math.round(30 * (1 + 0.5 * S.stage) * S.stats.chestDisc * (S.dupMul || 1));
const tithePrice = () => Math.round(60 * (1 + 0.5 * S.stage) * Math.pow(1.8, S.titheN || 0));
function giveItem(it) { it.fx(S.stats, S.p); S.items[it.id] = (S.items[it.id] || 0) + 1; }
function shrineUsed(t) { t.used = true; t.crystal.visible = false; t.ring.material.opacity = 0.12; }
function shrineReward(s) {
  const c = { x: s.x, y: s.y, z: s.z, open: false, free: true };
  addChestMesh(c); S.chests.push(c);
  burst(s.x, s.y + 2, s.z, 60, [1, 0.3, 0.4], 8, 0.7);
  msg(tr('nb.chalWin'), 3, '#7ff6ff'); sfx('chest');
}
function mkChestData(x, z, y) { return { x, y, z, open: false }; }
function insideObs(o, x, z, r) {
  if (o.kind === 'cyl') return Math.hypot(x - o.x, z - o.z) < o.r + r;
  return Math.abs(x - o.x) < o.hw + r && Math.abs(z - o.z) < o.hd + r;
}
// ============================================================ navigation des ennemis
// Grille de 2 m sur l'arène : hauteur solide (relief + blocs + piliers, hors plateformes flottantes). Un Dijkstra depuis la
// case du joueur (4 fois par seconde) donne à chaque case la suivante vers lui : les ennemis prennent les rampes, et
// escaladent une paroi quand c'est plus court que le détour (perchoir sur un pilier compris).
const NC = 2, NN = Math.round(HALF * 2 / NC), NAV = { h: new Float32Array(NN * NN), d: new Float32Array(NN * NN), nx: new Int32Array(NN * NN), obs: [], t: 0, src: -1 };
const STEP_UP = 0.9;
const navI = (x, z) => clamp(Math.floor((z + HALF) / NC), 0, NN - 1) * NN + clamp(Math.floor((x + HALF) / NC), 0, NN - 1);
function buildNav() {
  NAV.obs = Array.from({ length: NN * NN }, () => null);
  for (const o of S.obst) {
    if (o.bot !== undefined) continue;
    const r = o.kind === 'cyl' ? o.r : Math.max(o.hw, o.hd) * 1.42;
    for (let iz = Math.floor((o.z - r + HALF) / NC); iz <= Math.floor((o.z + r + HALF) / NC); iz++) for (let ix = Math.floor((o.x - r + HALF) / NC); ix <= Math.floor((o.x + r + HALF) / NC); ix++) {
      if (ix < 0 || iz < 0 || ix >= NN || iz >= NN) continue; const k = iz * NN + ix; (NAV.obs[k] = NAV.obs[k] || []).push(o);
    }
  }
  for (let iz = 0; iz < NN; iz++) for (let ix = 0; ix < NN; ix++) {
    const x = -HALF + (ix + 0.5) * NC, z = -HALF + (iz + 0.5) * NC, k = iz * NN + ix;
    let h = terrainH(x, z); for (const o of NAV.obs[k] || []) if (o.top > h && insideObs(o, x, z, o.kind === 'cyl' ? 0.6 : 0)) h = o.top;
    NAV.h[k] = h;
  }
  NAV.src = -1; NAV.t = 0;
}
// sol solide sous un point (relief + dessus des blocs et piliers) — rapide : seuls les obstacles de la case sont testés
function groundE(x, z) { let g = terrainH(x, z); const l = NAV.obs[navI(x, z)]; if (l) for (const o of l) if (o.top > g && insideObs(o, x, z, 0)) g = o.top; return g; }
const heapK = new Float32Array(NN * NN * 4), heapV = new Int32Array(NN * NN * 4);
const DX = [1, -1, 0, 0, 1, 1, -1, -1], DZ = [0, 0, 1, -1, 1, -1, 1, -1];
function flowField() {
  const p = S.p, src = navI(p.x, p.z);
  const { h, d, nx } = NAV; d.fill(Infinity); nx.fill(-1); d[src] = 0;
  let n = 0, pk = 0, pv = 0;   // tas binaire sans allocation (téléphones : pas de pression sur le ramasse-miettes)
  const push = (k, v) => { let i = n++; while (i > 0) { const q = (i - 1) >> 1; if (heapK[q] <= k) break; heapK[i] = heapK[q]; heapV[i] = heapV[q]; i = q; } heapK[i] = k; heapV[i] = v; };
  const pop = () => { pk = heapK[0]; pv = heapV[0]; n--; const k = heapK[n], v = heapV[n]; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = l; if (l >= n) break; if (r < n && heapK[r] < heapK[l]) m = r; if (heapK[m] >= k) break; heapK[i] = heapK[m]; heapV[i] = heapV[m]; i = m; } heapK[i] = k; heapV[i] = v; };
  push(0, src);
  while (n > 0 && n < heapK.length - 8) {
    pop(); const k = pk, c = pv; if (k > d[c]) continue;
    if (k > 95) break;   // au-delà de ~95 m de chemin : inutile (les ennemis à plus de 60 m sont ramenés à 35 m)
    const cx = c % NN, cz = (c / NN) | 0;
    for (let j = 0; j < 8; j++) {
      const ix = cx + DX[j], iz = cz + DZ[j]; if (ix < 0 || iz < 0 || ix >= NN || iz >= NN) continue;
      const m = iz * NN + ix, up = h[c] - h[m];   // l'ennemi va de m vers c
      let cost = (j < 4 ? 1 : 1.414) * NC;
      if (up > STEP_UP) cost += 6 + up * 1.6;   // escalade : possible mais chère
      else if (j >= 4 && (Math.abs(h[cz * NN + ix] - h[m]) > STEP_UP || Math.abs(h[iz * NN + cx] - h[m]) > STEP_UP)) continue;   // pas de diagonale qui coupe un coin de falaise
      const nd = k + cost; if (nd < d[m]) { d[m] = nd; nx[m] = c; push(nd, m); }
    }
  }
  NAV.src = src;
}
function solidH(x, z) { let g = terrainH(x, z); for (const o of S.obst) if (o.bot === undefined && o.top > g && insideObs(o, x, z, 0)) g = o.top; return g; }
function groundAt(x, z, y) {
  let g = terrainH(x, z);
  for (const o of S.obst) if (o.top > g && y >= o.top - 0.7 && insideObs(o, x, z, 0.25)) g = o.top;
  return g;
}
function pushOut(o, p, r) {
  if (o.kind === 'cyl') {
    const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), m = o.r + r;
    if (d < m && d > 1e-4) { p.x = o.x + dx / d * m; p.z = o.z + dz / d * m; return true; }
    return false;
  }
  const dx = p.x - o.x, dz = p.z - o.z;
  const px = o.hw + r - Math.abs(dx), pz = o.hd + r - Math.abs(dz);
  if (px <= 0 || pz <= 0) return false;
  if (px < pz) p.x += Math.sign(dx || 1) * px; else p.z += Math.sign(dz || 1) * pz;
  return true;
}

// ============================================================ nouvelle run
function baseStats(ch) {
  const s = { slideCut: 0, hp: 100, regen: 0.3, armor: 0, speed: 1, dmg: 1, cd: 1, area: 1, proj: 0, magnet: 1.25, luck: 0, xp: 1, crit: 0.05, critMul: 2, jumps: 2, jumpV: 11, gold: 1, vamp: 0, shield: 0, thorns: 0, dodge: 0, boom: 0,
    landShock: 0, jumpBurst: 0, speedDmg: 0, airDmg: 0, lowHpDmg: 0, killNova: 0, slideFire: 0, critChain: 0, execute: 0, frost: 0, hurtFreeze: 0, boomPow: 0, gemHeal: 0, midas: 0, chestDisc: 1, rush: 0, gemNova: 0, hurtBlast: 0, eliteGems: 0, chestBlast: 0, rerollDmg: 0, lvlBlast: 0, counter: 0, shrineBoon: 0, bossDmg: 0 };
  ch.bonus(s); s.hp = Math.max(40, s.hp); return s;
}
function newRun(daily) {
  const D = daily ? dailyOf() : null;
  const ch = D ? CHARS.find(c => c.id === D.ch) : CHARS.find(c => c.id === META.sel && unlocked(c)) || CHARS[0];
  S = {
    daily: D, state: 'play', stage: 0, stageT: 0, ch, heat: D ? 0 : Math.min(META.heatSel || 0, heatAvail()), t: 0, time: RUN_TIME, kills: 0, gold: 0, level: 1, xp: 0, need: xpNeed(1), pending: 0, rerolls: 2,
    stats: null, weapons: [], tomes: [], items: {}, enemies: [], pickups: [], bolts: [], bullets: [], discs: [], rockets: [], mines: [], rings: [], dmgNums: [], pops: [], dmgBy: {}, keys: [], vents: [], rifts: [], twisters: [], puddles: [], drops: [], grooves: [], banned: new Set(), banishes: 2, banishOn: false, landT: -9, landHs: 0, jumpBuf: -9, hops: 0, pads: [], trauma: 0, hitstop: 0, fovKick: 0, fires: [], novaK: 0, gemK: 0, rushT: 0, fireT: 0,
    spawnAcc: 0, nextSwarm: 90, eliteAt: [420, 240], wardenAt: [300], boss: null, portal: null, won: false, dmgDealt: 0, chestsOpened: 0,
    iframe: 0, shieldT: 0, hurtFlash: 0, msgT: 0, chestCost: 12, orbPos: [], orbCount: 0, magnetAll: 0, bossDead: false,
    p: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, onGround: true, jumps: 1, slide: 0, slideCd: 0, face: Math.PI, hp: 100 },
    cam: { yaw: 0, pitch: 0.42 },
  };
  S.stats = baseStats(ch);
  clearFX(); playerTrail();
  S.unl0 = CHARS.filter(unlocked).map(c => c.id);   // personnages débloqués au départ (les boss tués mettent META à jour en cours de run)
  applyStage(0);
  for (const it of SHOP) if (shopRun(it.id, D)) it.fx(S.stats, shopRun(it.id, D));
  S.rerolls += shopLvl('reroll') + (questDone('vendor5') ? 1 : 0); S.revives = shopLvl('revive');
  S.banishes += (questDone('evo10') ? 1 : 0) + (questDone('itemdmg500000') ? 1 : 0) + (questDone('dstreak7') ? 1 : 0); S.rerolls += questDone('lvl60') ? 1 : 0;
  if (D) { for (const k of D.mods) DMODS[k].fx(S.stats); if (D.mods.includes('echo')) S.pd = { echo: 1 }; S.stats.hp = Math.max(40, S.stats.hp); }
  if (!D) for (let i = hrRank(hrXp(ch.id)); i > 0; i--) ch.lv(S.stats, S.p);   // rang de héros
  S.p.hp = S.stats.hp;
  buildLevel();
  S.p.y = terrainH(0, 0);
  addWeapon(ch.weapon);
  player.userData.hero.setChar(CHARS.indexOf(ch), ch.col, ACC2[ch.id] || '#ff3df0'); player.userData.hero.play('Idle', 0);
  { const f = (portraits() || {})[ch.id], im = $('nb-pface'); if (f) im.src = f; im.classList.toggle('hidden', !f); $('nb-plate').style.setProperty('--c', ch.col); $('nb-plate').style.setProperty('--c2', ACC2[ch.id] || '#ff3df0'); }
  renderWeaponsHud();
  player.visible = true; player.userData.cue.visible = true;
  partSys.n = TOUCH ? 800 : partSys.max;
  S.bestBefore = META.bestTime || 0;
  META.runs++; saveMeta();
  ['nb-menu', 'nb-end', 'nb-levelup', 'nb-pause', 'nb-second'].forEach(id => $(id).classList.add('hidden'));
  $('nb-hud').classList.remove('hidden');
  $('nb-boss').classList.add('hidden');
  if (TOUCH) ['nb-joy', 'nb-jumpbtn', 'nb-actbtn', 'nb-slidebtn'].forEach(id => $(id).classList.remove('hidden'));
  $('nb-pausebtn').classList.remove('hidden');
  camY = S.p.y + 5;
  if (window.PT_MUSIC !== false) music.start(0);
  msg(D ? tr('nb.dGo', { mods: D.mods.map(k => tr('nb.dm.' + k)).join(' · ') }) : tr('nb.go'), D ? 4.5 : 3.5, D ? '#7ff6ff' : undefined);
  lockPointer();
  renderWeaponsHud();
}
const xpNeed = l => Math.floor((3 + (l - 1) * 2.4 + Math.pow(l - 1, 1.55) * 0.7 + Math.max(0, l - 25) ** 2 * 0.6) * (1 + Math.max(0, l - 25) * 0.045));   // la horde du directeur rapporte beaucoup d'XP : la courbe se raidit après 25   // plus raide après 25 : pas de rafales de niveaux en fin de run

function addWeapon(id) {
  const b = WEAPONS[id];
  S.weapons.push({ id, lvl: 1, dmgM: 1, cdM: 1, count: 0, areaM: 1, speedM: 1, pierce: 0, chain: 0, t: 0.3, ang: 0, hitT: new Map() });
  renderWeaponsHud();
}
// bonus de situation des objets à déclencheur : vitesse, en l'air, PV bas, surcadence après un niveau
function dynDmg() {
  const s = S.stats, p = S.p;
  let m = 1;
  if (s.speedDmg) m += s.speedDmg * clamp(Math.hypot(p.vx, p.vz) / (8.5 * s.speed) - 0.6, 0, 2);
  if (s.airDmg && !p.onGround) m += s.airDmg;
  if (s.lowHpDmg && p.hp < s.hp * 0.4) m += s.lowHpDmg;
  return m;
}
const itemDmg = base => base * S.stats.dmg * (1 + S.t / 120);   // dégâts des effets d'objets : suivent la partie comme les explosions
const chestPrice = () => Math.round(S.chestCost * S.stats.chestDisc * (dmod('rich') ? 1.5 : 1));
const wStat = (w) => {
  const b = WEAPONS[w.id], s = S.stats;
  return {
    dmg: b.dmg * w.dmgM * s.dmg * dynDmg(), cd: b.cd * w.cdM * s.cd * (S.rushT > 0 ? 0.65 : 1), count: b.count + w.count + s.proj,
    area: b.area * w.areaM * s.area, speed: (b.speed || 1) * w.speedM, pierce: (b.pierce || 0) + w.pierce, chain: (b.chain || 0) + w.chain,
  };
};

// ============================================================ entrées
let lockWanted = false;
function lockPointer() {
  if (TOUCH) return;
  lockWanted = true;
  const c = $('nb-canvas');
  try { const p = c.requestPointerLock(); if (p && p.catch) p.catch(() => showClickToLock()); } catch (e) { showClickToLock(); }
}
function showClickToLock() { if (S && S.state === 'play' && !TOUCH) $('nb-click').classList.remove('hidden'); }
const locked = () => document.pointerLockElement === $('nb-canvas');

function bindInput() {
  addEventListener('keydown', e => {
    if (!active) return;
    keys[e.code] = true;
    if (!S) return;
    if (S.state === 'play') {
      if (e.code === 'Space') { jump(); e.preventDefault(); }
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyC') slide();
      if (e.code === 'KeyE' || e.code === 'KeyF') interact();
      if (e.code === 'Escape' || e.code === 'KeyP') pause();
    } else if (S.state === 'levelup') {
      const i = ['Digit1', 'Digit2', 'Digit3', 'Numpad1', 'Numpad2', 'Numpad3'].indexOf(e.code) % 3;
      if (i >= 0 && curChoices[i]) pickUI(i);
      if (e.code === 'KeyR') reroll();
      if (e.code === 'Escape') leaveShop();
      if (e.code === 'KeyB') toggleBanish();
      if (e.code === 'KeyN') skipLevel();
    } else if (S.state === 'pause' && (e.code === 'Escape' || e.code === 'KeyP')) resume();
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  document.addEventListener('pointerlockchange', () => {
    if (!active || !S) return;
    if (!locked() && S.state === 'play' && !TOUCH) pause();
    if (locked()) $('nb-click').classList.add('hidden');
  });
  document.addEventListener('mousemove', e => {
    if (!active || !S || S.state !== 'play') return;
    if (locked() || dragCam) {
      const k = 0.0024 * META.sens;
      S.cam.yaw -= e.movementX * k; S.cam.pitch = clamp(S.cam.pitch + e.movementY * k * invY(), -0.35, 1.25);
    }
  });
  let dragCam = false;
  const cv = $('nb-canvas');
  cv.addEventListener('mousedown', () => { if (S && S.state === 'play' && !locked() && !TOUCH) { lockPointer(); dragCam = true; } });
  addEventListener('mouseup', () => dragCam = false);
  $('nb-click').addEventListener('click', () => { $('nb-click').classList.add('hidden'); lockPointer(); });

  // tactile : joystick gauche dynamique, glisser à droite = caméra
  const root = $('nb-root'); let joyId = null, camId = null, jx = 0, jy = 0, lastCam = null;
  const cams = new Map(); let pinch0 = 0, zoom0 = 1;   // pincement : deux doigts hors joystick
  root.addEventListener('wheel', e => { if (!S || S.state !== 'play') return; e.preventDefault(); setZoom(zoomK() * (1 + Math.sign(e.deltaY) * 0.1)); }, { passive: false });
  addEventListener('keydown', e => { if (!S || S.state !== 'play' || !active) return; if (e.key === '+' || e.key === '=') setZoom(zoomK() / 1.1); else if (e.key === '-' || e.key === '_') setZoom(zoomK() * 1.1); });
  S_touch.joy = { x: 0, y: 0 };
  root.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || !S || S.state !== 'play') return;
    if (e.target.closest('button')) return;
    TOUCH = true;
    if (e.clientX < innerWidth * 0.45 && joyId === null) {
      joyId = e.pointerId; jx = e.clientX; jy = e.clientY;
      const j = $('nb-joy'); const r = root.getBoundingClientRect();
      j.style.left = (jx - r.left - 60) + 'px'; j.style.top = (jy - r.top - 60) + 'px'; j.style.bottom = 'auto';
    } else {
      cams.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (camId === null) { camId = e.pointerId; lastCam = { x: e.clientX, y: e.clientY }; }
      if (cams.size === 2) { const [a, b] = [...cams.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y) || 1; zoom0 = zoomK(); }
    }
  });
  root.addEventListener('pointermove', e => {
    if (e.pointerType !== 'touch' || !S) return;
    if (e.pointerId === joyId) {
      let dx = e.clientX - jx, dy = e.clientY - jy; const d = Math.hypot(dx, dy), m = 50;
      if (d > m) { dx *= m / d; dy *= m / d; }
      S_touch.joy = { x: dx / m, y: dy / m };
      $('nb-joyknob').style.transform = `translate(${dx}px,${dy}px)`;
    } else if (cams.has(e.pointerId) && cams.size >= 2 && S.state === 'play') {
      cams.set(e.pointerId, { x: e.clientX, y: e.clientY }); const [a, b] = [...cams.values()];
      setZoom(zoom0 * pinch0 / (Math.hypot(a.x - b.x, a.y - b.y) || 1)); lastCam = cams.get(camId) || lastCam;
    } else if (e.pointerId === camId && S.state === 'play') {
      const k = 0.006 * META.sens;
      S.cam.yaw -= (e.clientX - lastCam.x) * k; S.cam.pitch = clamp(S.cam.pitch + (e.clientY - lastCam.y) * k * invY(), -0.35, 1.25);
      lastCam = { x: e.clientX, y: e.clientY };
    }
  });
  const up = e => {
    if (e.pointerId === joyId) { joyId = null; S_touch.joy = { x: 0, y: 0 }; $('nb-joyknob').style.transform = ''; }
    cams.delete(e.pointerId);
    if (e.pointerId === camId) { camId = cams.size ? [...cams.keys()][0] : null; lastCam = camId !== null ? cams.get(camId) : null; }
  };
  root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
  $('nb-jumpbtn').addEventListener('pointerdown', e => { e.preventDefault(); if (S && S.state === 'play') jump(); });
  $('nb-actbtn').addEventListener('pointerdown', e => { e.preventDefault(); if (S && S.state === 'play') interact(); });
  $('nb-slidebtn').addEventListener('pointerdown', e => { e.preventDefault(); if (S && S.state === 'play') slide(); });
  $('nb-pausebtn').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); pauseTapT = performance.now(); pause(); });
}
const S_touch = { joy: { x: 0, y: 0 } };
const zoomK = () => clamp(META.zoom || 1, 0.5, 2.2);
function setZoom(z) { META.zoom = clamp(z, 0.5, 2.2); try { saveMeta(); } catch (e) {} }

function jump() {
  const p = S.p;
  S.sqV = (S.sqV || 0) + 6;   // impulsion d'étirement (l'animation procédurale du personnage la lit)
  S.jumpAnim = true;
  if (p.onGround) {
    p.vy = S.stats.jumpV; p.onGround = false; p.jumps = S.stats.jumps - 1; sfx('jump');
    // saut parfait (dans les 150 ms après l'atterrissage) : l'élan est rendu intact, +5 % par saut enchaîné
    const maxSp = 8.5 * S.stats.speed, hs = Math.hypot(p.vx, p.vz);
    if (S.t - S.landT < 0.15 && S.landHs > maxSp * 1.05) {
      S.hops = Math.min(S.hops + 1, 12);
      const target = Math.min(S.landHs * 1.05, maxSp * 2.6), k = target / (hs || 1);
      if (hs > 0.5) { p.vx *= k; p.vz *= k; }
      metaMax('bestHops', S.hops);
      if (S.hops >= 2) addNum(p.x, p.y + 2.4, p.z, tr('nb.hop', { n: S.hops }), false, '#7cff8a');
      burst(p.x, p.y + 0.1, p.z, 10, [0.5, 1, 0.6], 4, 0.3);
    } else S.hops = 0;
    return;
  }
  else if (p.jumps <= 0) S.jumpBuf = S.t;   // tampon : un appui juste avant l'atterrissage saute dès le contact
  else if (p.jumps > 0) {
    p.vy = S.stats.jumpV * 0.92; p.jumps--; sfx('jump'); burst(p.x, p.y + 0.3, p.z, 12, [0.2, 0.9, 1], 4, 0.4);
    if (S.stats.jumpBurst) asItem(() => explode(p.x, p.y, p.z, 2.6 * S.stats.area, itemDmg(14 * S.stats.jumpBurst), [1, 0.5, 0.15]));
  }
}
function slide() {
  const p = S.p;
  if (p.slideCd > 0) return;
  const sp = Math.hypot(p.vx, p.vz);
  let dx = p.vx, dz = p.vz;
  if (sp < 1) { dx = -Math.sin(S.cam.yaw); dz = -Math.cos(S.cam.yaw); } else { dx /= sp; dz /= sp; }
  const ns = Math.max(sp, 17 * S.stats.speed);
  p.vx = dx * ns; p.vz = dz * ns; p.slide = 0.55; p.slideCd = 0.9; S.cutHit = new Set();
  if (!p.onGround) p.vy = Math.min(p.vy, -4);
  sfx('slide');
}

// ============================================================ audio
let actx = null, sfxOut = null, noiseBuf = null, xpChain = 0, xpLast = 0;
const sfxLast = {};
// couche de bruit filtré (impact, souffle) ajoutée sous l'oscillateur : [filtre, fréquence, durée, volume]
const GROOVE_SCALE = [1, 1.125, 1.26, 1.5, 1.68, 2, 1.68, 1.5, 1.26, 1.125];   // pentatonique majeure, aller-retour
const SFX_NOISE = {
  hit: ['bandpass', 2400, 0.04, 0.02], snare: ['highpass', 2600, 0.12, 0.05], kill: ['bandpass', 1500, 0.09, 0.035], hurt: ['lowpass', 900, 0.22, 0.09], boom: ['lowpass', 500, 0.45, 0.12],
  k_drone: ['highpass', 6000, 0.12, 0.04], k_charger: ['bandpass', 1200, 0.15, 0.045], k_warden: ['lowpass', 400, 0.6, 0.1],
  drop: ['lowpass', 260, 0.5, 0.11], dropfall: ['bandpass', 3200, 0.55, 0.012], groove: ['highpass', 7000, 0.05, 0.008],
  slide: ['highpass', 1800, 0.22, 0.03], chest: ['highpass', 4000, 0.5, 0.025], elite: ['lowpass', 700, 0.5, 0.12], level: ['highpass', 5000, 0.35, 0.02],
};
function sfx(kind, pm = 1) {   // pm : facteur de hauteur (notes du Sillon)
  if (window.PT_MUTE) return;
  const now = performance.now();
  const gap = { hit: 40, kill: 45, xp: 35, snare: 60, drop: 90, dropfall: 400, groove: 150 }[kind] || (kind[1] === '_' ? 70 : 0);
  if (sfxLast[kind] && now - sfxLast[kind] < gap) return;
  sfxLast[kind] = now;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (!sfxOut) {   // compresseur commun : les couches empilées ne saturent pas
      sfxOut = actx.createDynamicsCompressor(); sfxOut.threshold.value = -14; sfxOut.ratio.value = 6; sfxOut.connect(actx.destination);
      noiseBuf = actx.createBuffer(1, actx.sampleRate * 0.5, actx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t = actx.currentTime;
    const N = SFX_NOISE[kind];
    if (N) {
      const src = actx.createBufferSource(), f = actx.createBiquadFilter(), ng = actx.createGain();
      src.buffer = noiseBuf; f.type = N[0]; f.frequency.value = N[1] * (0.9 + Math.random() * 0.2); f.Q.value = 0.8;
      src.connect(f); f.connect(ng); ng.connect(sfxOut);
      ng.gain.setValueAtTime(N[3], t); ng.gain.exponentialRampToValueAtTime(0.0001, t + N[2]);
      src.start(t, Math.random() * 0.2); src.stop(t + N[2] + 0.02);
    }
    if (kind === 'elite') kind = 'boom';
    // gemmes ramassées à la suite : la note monte (arpège), puis repart du bas après une pause
    let jit = pm !== 1 ? pm : 0.93 + Math.random() * 0.14;
    if (kind === 'xp') { xpChain = now - xpLast < 450 ? Math.min(xpChain + 1, 14) : 0; xpLast = now; jit = Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33][xpChain] / 12); }
    const o = actx.createOscillator(), g = actx.createGain(); o.connect(g); g.connect(sfxOut);
    const P = {
      jump: ['square', 300, 600, 0.08, 0.03], slide: ['sawtooth', 200, 80, 0.2, 0.03], hit: ['square', 180, 90, 0.05, 0.015],
      kill: ['triangle', 520, 260, 0.06, 0.025], xp: ['sine', 700, 1100, 0.05, 0.02], hurt: ['sawtooth', 160, 60, 0.25, 0.08],
      level: ['triangle', 440, 1320, 0.4, 0.06], chest: ['triangle', 660, 1760, 0.5, 0.06], boom: ['sawtooth', 120, 30, 0.35, 0.05],
      // armes de 1.16.0 : le Drop de basse siffle en tombant puis cogne comme une 808 ; le Sillon pose une note de la gamme
      dropfall: ['triangle', 1800, 260, 0.6, 0.018], drop: ['sine', 150, 34, 0.5, 0.16], groove: ['triangle', 523, 520, 0.18, 0.022],
      zap: ['square', 1200, 200, 0.1, 0.02], shoot: ['square', 900, 500, 0.04, 0.01], snare: ['triangle', 260, 140, 0.07, 0.03], boss: ['sawtooth', 70, 40, 1.2, 0.1],
      // morts par famille : coup de basse du Subwoofer, grésillement du Static, zap montant du Clipper, coup de klaxon du Gramophone,
      // scratch du Needle, bande rembobinée de la Cassette, tic du Métronome, accord de l'Égaliseur, ampli qui s'éteint
      k_brute: ['sine', 110, 38, 0.22, 0.09], k_drone: ['square', 1600, 400, 0.05, 0.012], k_spike: ['sawtooth', 900, 1800, 0.05, 0.014],
      k_gunner: ['sawtooth', 330, 180, 0.14, 0.03], k_charger: ['sawtooth', 600, 120, 0.16, 0.02], k_splitter: ['triangle', 400, 2400, 0.12, 0.025],
      k_blinker: ['square', 2000, 1900, 0.03, 0.02], k_healer: ['sine', 880, 1320, 0.15, 0.03], k_warden: ['sawtooth', 220, 40, 0.6, 0.07],
    }[kind];
    if (!P) return;
    o.type = P[0]; o.frequency.setValueAtTime(P[1] * jit, t); o.frequency.exponentialRampToValueAtTime(P[2] * jit, t + P[3]);
    g.gain.setValueAtTime(P[4], t); g.gain.exponentialRampToValueAtTime(0.0001, t + P[3]);
    o.start(t); o.stop(t + P[3] + 0.02);
  } catch (e) {}
}

// ============================================================ spatial hash
const CELL = 4, grid = new Map(), usedCells = [];
const ck = (ix, iz) => (ix + 512) * 1024 + (iz + 512);
function rebuildGrid() {
  for (const k of usedCells) grid.get(k).length = 0;
  usedCells.length = 0;
  for (const e of S.enemies) {
    const k = ck(Math.floor(e.x / CELL), Math.floor(e.z / CELL));
    let a = grid.get(k); if (!a) { a = []; grid.set(k, a); }
    if (!a.length) usedCells.push(k);
    a.push(e);
  }
}
function near(x, z, r, cb) {
  const x0 = Math.floor((x - r) / CELL), x1 = Math.floor((x + r) / CELL), z0 = Math.floor((z - r) / CELL), z1 = Math.floor((z + r) / CELL);
  for (let ix = x0; ix <= x1; ix++) for (let iz = z0; iz <= z1; iz++) {
    const a = grid.get(ck(ix, iz)); if (!a) continue;
    for (let i = 0; i < a.length; i++) { const e = a[i]; if (e.hp > 0 && cb(e) === false) return; }
  }
}

// ============================================================ ennemis
function spawnEnemy(type, x, z, elite = false) {
  if (S.enemies.length >= enemyCap()) return null;
  const T = ETYPES[type], m = diffMin();
  const lv = Math.max(0, S.level - 25);   // un build très avancé fait face à des ennemis plus solides et plus dangereux
  const ot = S.endless ? (S.t - S.endless.t0) / 60 : 0;   // Prolongation : +25 % PV et +20 % dégâts par minute, sans plafond
  const hpMul = (1 + m * 0.3 + m * m * 0.035) * (elite ? 14 : 1) * heatHp() * (S.press || 1) * (1 + lv * 0.03) * Math.pow(1.25, ot) * (1 + 0.25 * pd('boost')) * (dmod('giants') ? 1.3 : 1);
  const e = {
    type, T, x, z, y: groundE(x, z) + (T.fly ? 1.6 : 0), hp: T.hp * hpMul, max: T.hp * hpMul,
    r: T.size * 0.6 * (elite ? 2 : 1), size: T.size * (elite ? 2 : 1), speed: T.speed * (elite ? 0.85 : 1) * (1 + m * 0.02) * (1 + 0.1 * pd('drive')) * (dmod('swift') ? 1.15 : 1),
    dmg: T.dmg * (1 + m * (S.stage < 2 ? 0.11 : 0.08)) * (elite ? 1.8 : 1) * (ST().dmgK || 1) * heatDmg() * (1 + lv * 0.012) * Math.pow(1.2, ot) * (1 + 0.15 * pd('drive')), xp: Math.max(1, Math.round((1 + 0.15 * (pd('fuzz') + pd('drive'))) * (dmod('giants') ? 1.3 : 1) * T.xp * (1 + Math.min(m, 9) * 0.12) * (elite ? 25 : 1) * (elite || Math.random() < (S.dirFrac ?? 1) ? 1 : 0.35))), elite, flash: 0, kx: 0, kz: 0, rot: rand(0, TAU), shootT: rand(1, 3), spin: rand(1, 3),
  };
  e.born = S.t; S.enemies.push(e); return e;
}
function spawnAround(type, dMin, dMax, elite) {
  const p = S.p;
  for (let t = 0; t < 8; t++) {
    const a = rand(0, TAU), d = rand(dMin, dMax);
    const x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d;
    if (Math.abs(x) > HALF - 3 || Math.abs(z) > HALF - 3) continue;
    if (S.obst.some(o => o.kind === 'cyl' && insideObs(o, x, z, 1))) continue;
    return spawnEnemy(type, x, z, elite);
  }
  return null;
}
function pickType() {
  const m = diffMin(), r = Math.random(), q = Math.random();
  if (S.stage >= 1 && m > 1.5 && q < 0.09) return 'bomber';
  if (S.stage >= 2 && m > 1 && q < 0.2) return 'blinker';
  if (m > 3 && q > 0.965) return 'healer';
  if (m > 5 && r < 0.07) return 'splitter';
  if (m > 3.5 && r < 0.12) return 'charger';
  // tireurs : arrivée progressive entre la 4e et la 6e minute (au lieu d'une marche d'un coup, cause d'un pic de morts)
  if (m > 4 && r < 0.12 + 0.1 * Math.min(1, (m - 4) / 2.5)) return 'gunner';
  if (m > 2.2 && r < 0.28) return 'brute';
  if (m > 0.8 && r < 0.6) return 'spike';
  return 'drone';
}
function spawning(dt) {
  const m = diffMin();
  let rate = 0.8 + m * 0.42 + m * m * 0.05 + (S.time <= 0 ? 4 + (-S.time / 60) * 4 : 0);
  const cap = Math.min(TOUCH ? 250 : 380, 70 + m * 40);   // au-delà, la foule devient illisible (et lourde sur mobile)
  rate = Math.min(rate, 22) * heatRate();
  // directeur de foule : vise un nombre d'ennemis en vie selon le temps (≈25 à 0:30, ≈90 à 3:00, ≈200 à 7:00) ;
  // si un bon build vide l'écran, le débit monte (jusqu'à 60/s) pour garder une vraie horde
  const want = Math.min(cap, (12 + m * 27) * (ST().wantK || 1) * (dmod('horde') ? 1.3 : 1)) * (S.boss || S.bossDead ? 0.5 : 1);
  const base = rate;
  if (S.enemies.length < want) rate = Math.min(60, rate + (want - S.enemies.length) * 0.25);
  S.dirFrac = base / rate;   // part des apparitions « normales » : les renforts du directeur rapportent moins d'XP
  // pression : si un build vide l'écran malgré le débit maximal, les ennemis deviennent plus solides (jusqu'à ×6)
  if (rate >= 60 && S.enemies.length < want * 0.7) { if ((S.pressT = (S.pressT || 0) + dt) > 5) { S.pressT = 0; S.press = Math.min(S.endless ? 1e9 : 6, (S.press || 1) * 1.12); } }
  else { S.pressT = 0; if (S.enemies.length > want) S.press = Math.max(1, (S.press || 1) - dt * 0.01); }
  if (S.boss) rate *= 0.5;
  if (S.bossDead && !S.endless) rate *= 0.12;   // portail ouvert : accalmie jusqu'au passage
  if (S.endless) rate = Math.min(70, rate * (1.6 + (S.t - S.endless.t0) / 45));   // la nuée finale ne fait que grossir
  rate *= (1 + 0.25 * (S.greed || 0)) * (1 + 0.2 * pd('fuzz')) * (dmod('horde') ? 1.35 : 1);
  if (pd('echo') && S.t >= (S.echoT ?? (S.echoT = S.t + 30)) && !S.boss) { S.echoT = S.t + Math.max(18, 45 - 8 * pd('echo')); spawnAround(Math.random() < 0.5 ? 'brute' : 'gunner', 22, 28, true); }
  S.spawnAcc += rate * dt;
  while (S.spawnAcc >= 1) {
    S.spawnAcc--; if (S.enemies.length >= cap) continue;
    // renforts du directeur : de la chair à canon (drones, pointes), pas des tireurs — la horde, pas une pluie de balles
    const far = !S.endless && Math.random() < 0.3, ty = Math.random() < (S.dirFrac ?? 1) ? pickType() : Math.random() < 0.5 ? 'drone' : 'spike';
    const e = S.endless && Math.random() < 0.5 ? spawnAround(ty, 14, 20) : spawnAround(ty, far ? 45 : 26, far ? 55 : 42);   // en Prolongation, la nuée se referme
    // meutes : les petits arrivent par grappes de 3 à 6 (une horde, pas une pluie d'individus), comptées dans la cadence
    if (e && (ty === 'drone' || ty === 'spike') && Math.random() < 0.25) for (let k = 0, n = 2 + (Math.random() * 4 | 0); k < n && S.enemies.length < cap; k++) { spawnEnemy(ty, e.x + rand(-2.5, 2.5), e.z + rand(-2.5, 2.5)); S.spawnAcc -= 0.6; }
  }
  if (S.t >= S.nextSwarm && !S.boss && !S.bossDead) {
    S.nextSwarm += 45;
    const n = Math.min(60, 18 + m * 5), type = m > 3 ? 'spike' : 'drone';
    for (let i = 0; i < n; i++) { const a = i / n * TAU; const x = S.p.x + Math.cos(a) * 24, z = S.p.z + Math.sin(a) * 24; if (Math.abs(x) < HALF - 2 && Math.abs(z) < HALF - 2) spawnEnemy(type, x, z); }
    msg(tr('nb.swarm'), 2);
  }
  if (S.endless && S.t >= (S.otElite ?? (S.otElite = S.t + 30))) {   // Prolongation : une élite toutes les 30 s, un Gardien toutes les 2 min
    S.otElite = S.t + 30; S.otN = (S.otN || 0) + 1;
    const w = spawnAround(S.otN % 4 === 0 ? 'warden' : Math.random() < 0.5 ? 'brute' : 'gunner', 16, 24, true);
    if (w && S.otN % 4 === 0) { w.hp *= 2.2; w.max *= 2.2; w.size *= 0.75; w.r *= 0.75; w.warden = true; msg(tr('nb.wardenGo'), 2.5, '#ff2d7a'); }
  }
  if (S.wardenAt && S.wardenAt.length && S.time <= S.wardenAt[0]) {
    S.wardenAt.shift();
    const w = spawnAround('warden', 22, 28, true);
    if (w) { w.hp *= 2.2; w.max *= 2.2; w.size *= 0.75; w.r *= 0.75; w.warden = true; msg(tr('nb.wardenGo'), 3, '#ff2d7a'); shake(0.3); sfx('boss'); }
  }
  if (S.eliteAt.length && S.time <= S.eliteAt[0]) {
    S.eliteAt.shift();
    spawnAround(Math.random() < 0.5 ? 'brute' : 'gunner', 22, 28, true);
    msg(tr('nb.elite'), 2.5);
  }
}

function updateEnemies(dt) {
  const p = S.p;
  // perché : le joueur debout en haut d'un pilier ou d'un bloc — les ennemis qui le touchent l'escaladent, les volants montent
  S.perch = p.onGround && p.y - terrainH(p.x, p.z) > 2 ? S.obst.find(o => o.bot === undefined && Math.abs(o.top - p.y) < 0.35 && insideObs(o, p.x, p.z, 0.3)) || null : null;
  if ((NAV.t -= dt) <= 0 || NAV.src < 0) { NAV.t = 0.33; flowField(); }
  const pg = groundE(p.x, p.z);
  for (const e of S.enemies) {
    if (e.hp <= 0) continue;
    let dx = p.x - e.x, dz = p.z - e.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    // loin ou pas au même étage : on suit le champ de flux (deux cases d'avance, pour lisser) ; tout près : droit sur le joueur
    if (!e.T.fly && (d > 7 || Math.abs(e.y - pg) > 1.6)) {
      const c = navI(e.x, e.z), n1 = NAV.nx[c];
      if (n1 >= 0) {
        const n2 = NAV.nx[n1] >= 0 && NAV.h[NAV.nx[n1]] - NAV.h[n1] <= STEP_UP ? NAV.nx[n1] : n1;
        const tx = -HALF + (n2 % NN + 0.5) * NC - e.x, tz = -HALF + ((n2 / NN | 0) + 0.5) * NC - e.z, tl = Math.hypot(tx, tz);
        if (tl > 0.05) { dx = tx / tl; dz = tz / tl; }
      }
    }
    let sp = e.speed;
    if (e.slowT > 0) { e.slowT -= dt; sp *= 0.35; }
    if (e.T.bomb) {   // kamikaze : à 2,5 m, il s'arrête, clignote 0,6 s puis explose (toi et ses voisins)
      if (e.fuse === undefined && d < 2.5) { e.fuse = 0.6; cap('fuse', e); }
      if (e.fuse !== undefined) {
        sp = 0; e.fuse -= dt; e.flash = 0.5 + 0.5 * Math.sin(S.t * 50);
        if (e.fuse <= 0) {
          const near2 = Math.hypot(p.x - e.x, p.z - e.z) < 3 && Math.abs(p.y - e.y) < 2.5;
          burst(e.x, e.y + 0.5, e.z, 40, [1, 0.45, 0.1], 8, 0.5); shock(e.x, terrainH(e.x, e.z), e.z, 4, [1, 0.45, 0.1], 0.35); decal(e.x, terrainH(e.x, e.z), e.z, 2.4, [1, 0.45, 0.1], 5, 0); sfx('boom');
          if (near2) { hurt(e.dmg, 'bomber', e); shake(0.25); }
          near(e.x, e.z, 3, o => { if (o !== e && !o.T.bomb && !o.elite) { o.hp -= e.max * 1.5; if (o.hp <= 0) kill(o); } });
          e.hp = 0; e.noDrop = true; continue;
        }
      }
    }
    if (e.T.blink) {   // clignoteur : tous les 3,5 s, réapparaît à 5–7 m (anneau d'avertissement 0,45 s avant)
      e.bt = (e.bt ?? rand(1, 3.5)) - dt;
      if (e.bt <= 0.45 && !e.bto && d > 8) { const a = rand(0, TAU), r = rand(5, 7); e.bto = { x: clamp(p.x + Math.cos(a) * r, -HALF + 2, HALF - 2), z: clamp(p.z + Math.sin(a) * r, -HALF + 2, HALF - 2) }; addRing(e.bto.x, terrainH(e.bto.x, e.bto.z) + 0.2, e.bto.z, 1.4, [0.55, 0.36, 1], 0.45); }
      if (e.bt <= 0) { if (e.bto) { burst(e.x, e.y + 0.5, e.z, 14, [0.55, 0.36, 1], 4, 0.3); e.x = e.bto.x; e.z = e.bto.z; e.y = terrainH(e.x, e.z); burst(e.x, e.y + 0.5, e.z, 14, [0.55, 0.36, 1], 4, 0.3); shock(e.x, e.y, e.z, 2.2, [0.55, 0.36, 1], 0.3); } e.bto = null; e.bt = 3.5; }
    }
    if (e.T.heal) {   // soigneur : rend 20 % des PV aux ennemis à 7 m toutes les 2,5 s
      e.ht = (e.ht ?? 2.5) - dt;
      if (e.ht <= 0) { e.ht = 2.5; let n = 0; near(e.x, e.z, 7, o => { if (o !== e && o.hp < o.max && !o.boss) { o.hp = Math.min(o.max, o.hp + o.max * 0.2); n++; } }); if (n) addRing(e.x, e.y + 0.3, e.z, 7, [0.36, 1, 0.69], 0.4); }
    }
    if (e.T.warden) {   // gardien : anneau de balles toutes les 4 s
      e.wt = (e.wt ?? 3) - dt;
      if (e.wt <= 0 && d < 30) { e.wt = 4.5; const n = 10, off = rand(0, TAU); for (let i = 0; i < n; i++) fireBullet(e.x, e.y + 1, e.z, off + i * TAU / n, 6.5, e.dmg * 0.4, 'wardenShot'); addRing(e.x, e.y + 0.3, e.z, 3, [1, 0.18, 0.48], 0.3); }   // anneau plus lâche : on passe entre les balles
    }
    if (e.T.ranged && d < 13) sp = d < 9 ? -e.speed * 0.6 : 0;
    if (e.T.charge) {
      e.cst = e.cst || 0; e.ct = (e.ct || 0) - dt;
      if (e.cst === 0 && d < 15 && e.ct <= 0) { e.cst = 1; e.ct = 0.7; e.cdx = dx; e.cdz = dz; cap('charge', e); }            // visée
      if (e.cst === 1) { sp = 0; e.flash = 0.6 + 0.4 * Math.sin(S.t * 40); if (e.ct <= 0) { e.cst = 2; e.ct = 0.8; trail(() => [e.x, e.y + 0.6, e.z], () => e.hp > 0 && e.cst === 2, [0.5, 1, 0.55], 0.55); } }
      else if (e.cst === 2) { dx = e.cdx; dz = e.cdz; sp = e.speed * 5; if (e.ct <= 0) { e.cst = 0; e.ct = 2.4; } }  // ruée
      e.face = Math.atan2(dx, dz);
    }
    e.fy = lerpAngle(e.fy ?? Math.atan2(dx, dz), e.T.charge && e.cst === 2 ? e.face : d < 7 ? Math.atan2(p.x - e.x, p.z - e.z) : Math.atan2(dx, dz), Math.min(1, dt * 7));   // regarde où il va, puis le joueur
    const ox = e.x, oz = e.z;
    e.x += (dx * sp + e.kx) * dt; e.z += (dz * sp + e.kz) * dt;
    e.kx *= Math.pow(0.02, dt); e.kz *= Math.pow(0.02, dt);
    // séparation
    near(e.x, e.z, e.r * 2, o => {
      if (o === e) return;
      const ox = e.x - o.x, oz = e.z - o.z, dd = ox * ox + oz * oz, m = e.r + o.r;
      if (dd < m * m && dd > 1e-6) { const k = (m - Math.sqrt(dd)) * 0.5 / Math.sqrt(dd); e.x += ox * k; e.z += oz * k; }
    });
    e.x = clamp(e.x, -HALF + 1, HALF - 1); e.z = clamp(e.z, -HALF + 1, HALF - 1);
    let gy = groundE(e.x, e.z);
    if (e.T.fly) {
      gy += 1.6 + Math.sin(S.t * 3 + e.rot) * 0.3;
      if (d < (ST().float ? 12 : 18) && p.y > gy - 1) gy = Math.max(gy, p.y + 1);   // les drones montent te chercher où que tu sois
      e.y += (gy - e.y) * Math.min(1, dt * 4);
    } else if (gy - e.y > STEP_UP || gy - e.y > 0.05 && (gy - e.y) / (Math.hypot(e.x - ox, e.z - oz) || 1e-3) > 1.5) {
      // paroi devant : il reste collé au pied et grimpe à vue (≈ 1 s pour un étage de 3,6 m) — on a le temps de réagir
      e.x = ox; e.z = oz; e.y = Math.min(gy, e.y + dt * (3.2 + e.speed * 0.35)); e.climb = 0.2;
    } else {
      e.climb = Math.max(0, (e.climb || 0) - dt);
      e.y += (gy - e.y) * Math.min(1, dt * (gy > e.y ? 9 : 6));   // descend d'un étage en tombant, sans téléportation
    }
    e.rot += dt * e.spin; e.flash = Math.max(0, e.flash - dt * 6);
    // tir
    if (e.T.ranged && !e.T.noShoot && d < 26) {
      e.shootT -= dt;
      if (e.shootT <= 0) {
        // les balles sont la 1re cause de dégâts (tools/nb-balance.mjs) : plus lentes, plus rares, moins fortes,
        // et au plus GUN_CAP balles de tireurs ordinaires en vol : au-delà, le tireur attend son tour
        if (!e.elite && gunInFlight >= GUN_CAP) e.shootT = rand(0.4, 1);
        else {
          e.shootT = e.elite ? 1.5 : 3.4;
          const n = e.elite ? 5 : 1;
          for (let k = 0; k < n; k++) fireBullet(e.x, e.y + 0.6, e.z, Math.atan2(dz, dx) + (k - (n - 1) / 2) * 0.22, 8.5, e.dmg * (e.elite ? 0.55 : 0.75), e.elite ? 'eliteShot' : 'bullet');   // la salve de 5 d'une élite : 1re cause de mort des débutants
          if (!e.elite) gunInFlight++;
        }
      }
    }
    // contact joueur
    const dy = (p.y + 0.9) - (e.y + (e.T.fly ? 0 : e.size * 0.4));
    if (d < e.r + 0.6 && Math.abs(dy) < e.size * 0.6 + 1) {
      if (hurt(e.dmg, e.elite ? 'elite' : e.type, e) && S.stats.thorns) asItem(() => damage(e, S.stats.thorns, false));
    }
  }
}

let gunInFlight = 0;   // recompté à chaque pas dans updateProjectiles
function fireBullet(x, y, z, ang, speed, dmg, src = 'bullet') {
  if (S.bullets.length > 380) return;
  S.bullets.push({ x, y, z, vx: Math.cos(ang) * speed, vz: Math.sin(ang) * speed, vy: 0, life: 4, dmg, src });
}

// ============================================================ dégâts
// source des dégâts (arme en cours, ou « item » pour les effets d'objets) : récap par arme en fin de run
let dmgSrc = 'item';
function asItem(f) { const ps = dmgSrc; dmgSrc = 'item'; f(); dmgSrc = ps; }
function damage(e, amount, canCrit = true, kx = 0, kz = 0) {
  if (e.hp <= 0 || e.boss && (e.age || 0) < 2) return;   // le boss arrive : 2 s d'invulnérabilité
  let crit = false;
  if (canCrit && Math.random() < S.stats.crit) { amount *= S.stats.critMul; crit = true; }
  const s = S.stats;
  if (s.execute && !e.boss && e.hp - amount < e.max * s.execute) amount = Math.max(amount, e.hp);   // guillotine
  // dégâts utiles seulement (pas l'excès sur un ennemi achevé) ; les ondes « nettoyage » de la mort du boss ne comptent pas
  if (dmgSrc !== 'none') { const u = Math.min(amount, e.hp); S.dmgBy[dmgSrc] = (S.dmgBy[dmgSrc] || 0) + u; S.dmgDealt += u; if (e.boss) e.dealt += u; }
  e.hp -= amount; if (e.flash < 0.2) e.flash = e.boss ? 0.5 : 1;   // ne se relance qu'une fois retombé : sous un feu nourri, ça palpite au lieu de rester blanc
  if (e.boss) e.hp = Math.max(e.hp, bossFloor(e));
  if (s.frost && e.hp > 0 && Math.random() < s.frost) e.slowT = 2;
  if (crit && s.critChain && Math.random() < s.critChain) asItem(() => chainFrom(e, amount * 0.5));
  if (!e.boss) { e.kx += kx; e.kz += kz; }
  const mode = META.nums || 'merge';
  if (mode === 'merge' && e.num && e.num.t < 0.35 && S.dmgNums.includes(e.num)) { e.num.v += Math.round(amount); e.num.crit = e.num.crit || crit; e.num.t = Math.min(e.num.t, 0.15); }
  else if (mode === 'merge' || (mode === 'crit' && crit)) { addNum(e.x, e.y + e.size + 0.3, e.z, amount, crit); e.num = S.dmgNums[S.dmgNums.length - 1]; }
  sfx('hit');
  if (e.hp <= 0) kill(e);
}
function kill(e) {
  if (e.boss) { bossDeath(); return; }
  S.kills++; window.ptEvent && window.ptEvent('nb_kills', 1);
  const col = new THREE.Color(e.T.col);
  burst(e.x, e.y + 0.5, e.z, e.elite ? 60 : 10, [col.r, col.g, col.b], e.elite ? 9 : 5, 0.5);
  burst(e.x, e.y + 0.5, e.z, e.elite ? 12 : 3, [1.4, 1.4, 1.4], e.elite ? 6 : 3.5, 0.18);   // éclat blanc bref
  if (S.pops.length < 80) S.pops.push({ type: e.type, x: e.x, y: e.y + (e.T.fly ? 0 : e.size * 0.45), z: e.z, size: e.size, rot: e.fy ?? e.rot, t: 0 });   // l'ennemi gonfle et s'évanouit (syncMeshes)
  if (e.elite) { shake(0.45); hitstop(0.07); sfx('elite'); shock(e.x, terrainH(e.x, e.z), e.z, 6, [1, 0.8, 0.3], 0.5, 0.16); decal(e.x, terrainH(e.x, e.z), e.z, 2.6, [1, 0.6, 0.2], 6, 0); }
  if (!e.noDrop) dropXp(e.x, e.y + 0.4, e.z, e.xp);
  if (e.warden) { goldChest(e.x, e.z); shake(0.6); hitstop(0.12); metaAdd('wardens'); }
  if (e.type === 'bomber') S.bomberK = (S.bomberK || 0) + 1;
  if (e.T.split && !e.child) for (let k = 0; k < 3; k++) { const c = spawnEnemy('spike', e.x + rand(-1, 1), e.z + rand(-1, 1)); if (c) { c.child = true; c.kx = rand(-8, 8); c.kz = rand(-8, 8); } }
  if (e.chal) { e.chal.left--; if (e.chal.left <= 0) shrineReward(e.chal); }
  if (e.curse) goldChest(e.x, e.z);
  const g = S.stats.gold * (1 + 0.5 * (S.greed || 0)) * (1 + 0.3 * pd('boost') + 0.2 * pd('drive'));
  if (e.elite) { for (let i = 0; i < 8; i++) addPickup('coin', e.x + rand(-1.5, 1.5), e.y + 0.5, e.z + rand(-1.5, 1.5), Math.ceil(3 * g)); addPickup('heart', e.x, e.y + 0.5, e.z, 30); }
  else if (Math.random() < 0.07 + S.stats.midas) addPickup('coin', e.x, e.y + 0.4, e.z, Math.max(1, Math.round(rand(1, 3) * g)));
  if (e.elite && S.stats.midas) for (let i = 0; i < 8; i++) addPickup('coin', e.x + rand(-1.5, 1.5), e.y + 0.5, e.z + rand(-1.5, 1.5), Math.ceil(3 * g));
  if (e.elite && S.stats.eliteGems) for (let i = 0; i < 6; i++) addPickup('gem', e.x + rand(-1.5, 1.5), e.y + 0.5, e.z + rand(-1.5, 1.5), Math.ceil((3 + S.t / 40) * S.stats.eliteGems));
  if (S.stats.killNova && ++S.novaK >= Math.max(12, 34 - 6 * S.stats.killNova)) { S.novaK = 0; asItem(() => explode(S.p.x, S.p.y, S.p.z, 5 * S.stats.area, itemDmg(30), [1, 0.9, 0.4])); }
  if (Math.random() < 0.006) addPickup('heart', e.x, e.y + 0.4, e.z, 20);
  if (Math.random() < 0.0015) addPickup('magnetp', e.x, e.y + 0.4, e.z, 0);
  if (S.stats.vamp && Math.random() < S.stats.vamp) S.p.hp = Math.min(S.stats.hp, S.p.hp + 2);
  if (S.stats.boom && Math.random() < S.stats.boom) asItem(() => explode(e.x, e.y, e.z, 3 * S.stats.area, 20 * S.stats.dmg * (1 + S.t / 120), [1, 0.6, 0.2]));
  sfx('kill'); if (!e.child) sfx('k_' + e.type);
}
function dropXp(x, y, z, v) {
  if (S.pickups.length > 850) {
    // fusion près de l'action : dans une gemme voisine (6 m), sinon la gemme la plus lointaine du joueur cède sa valeur
    // à la nouvelle — l'XP ne part plus dans une gemme perdue à 90 m (panne de niveaux puis avalanche de choix)
    let best = -1, bd = 36, far = -1, fd = -1;
    for (let i = 0; i < S.pickups.length; i++) {
      const k = S.pickups[i]; if (k.type !== 'gem') continue;
      const d = (k.x - x) ** 2 + (k.z - z) ** 2; if (d < bd) { bd = d; best = i; }
      const dp = (k.x - S.p.x) ** 2 + (k.z - S.p.z) ** 2; if (dp > fd) { fd = dp; far = i; }
    }
    if (best >= 0) { S.pickups[best].v += v; return; }
    if (far >= 0) { v += S.pickups[far].v; S.pickups.splice(far, 1); }
  }
  addPickup('gem', x, y, z, v);
}
function addPickup(type, x, y, z, v) { S.pickups.push({ type, x, y, z, v, vy: 4, vx: rand(-1.5, 1.5), vz: rand(-1.5, 1.5), pull: false, t: 0 }); }
function chainFrom(e, dmg) {   // miroir : un crit rebondit en éclair sur deux voisins
  let n = 0;
  near(e.x, e.z, 7, o => { if (o === e) return; bolt(e.x, e.y + 0.6, e.z, o.x, o.y + 0.6, o.z, [0.7, 0.9, 1]); damage(o, dmg, false); if (++n >= 2) return false; });
}
function updateFires(dt, p, st) {   // braises : la glissade sème des flaques de feu
  if (st.slideFire && p.slide > 0 && p.onGround && (S.fireT -= dt) <= 0 && S.fires.length < 40) { S.fireT = 0.09; S.fires.push({ x: p.x, y: p.y, z: p.z, t: 2.5, tick: 0 }); if (S.fires.length % 3 === 0) decal(p.x, p.y, p.z, 1.3, [1, 0.45, 0.1], 2.5, 1); }
  for (let i = S.fires.length - 1; i >= 0; i--) {
    const f = S.fires[i]; f.t -= dt; f.tick -= dt;
    if (f.t <= 0) { S.fires.splice(i, 1); continue; }
    if (Math.random() < 0.5) spawnPart(f.x + rand(-0.6, 0.6), f.y + 0.1, f.z + rand(-0.6, 0.6), 0, rand(1.5, 3.5), 0, [1, rand(0.3, 0.6), 0.1], rand(0.25, 0.45), 0.4);
    if (f.tick <= 0) { f.tick = 0.3; near(f.x, f.z, 1.8, e => { if (Math.hypot(e.x - f.x, e.z - f.z) < 1.4 * st.area + e.r) damage(e, itemDmg(5 * st.slideFire), false); }); }
  }
}
function explode(x, y, z, r, dmg, col) {
  if (S.stats.boomPow) { r *= 1 + S.stats.boomPow * 0.5; dmg *= 1 + S.stats.boomPow; }
  near(x, z, r + 1, e => { const dx = e.x - x, dz = e.z - z; const d = Math.hypot(dx, dz); if (d < r + e.r) damage(e, dmg, true, dx / (d || 1) * 6, dz / (d || 1) * 6); });
  if (S.boss && Math.hypot(S.boss.x - x, S.boss.z - z) < r + S.boss.r) damage(S.boss, dmg);
  burst(x, y + 0.5, z, 30, col, r * 2.2, 0.45);
  addRing(x, y + 0.2, z, r, col, 0.3);
  if (r >= 2 && r < 50) { const gy = groundAt(x, z, y + 0.5); decal(x, gy, z, r * 0.85, col, 5, 0); if (r >= 3) shock(x, gy, z, r * 1.35, col, 0.4); }
  if (r >= 3.5 && (x - S.p.x) ** 2 + (z - S.p.z) ** 2 < 144) shake(0.08);
  sfx('boom');
}
// Offrande : utiliser un sanctuaire, un marchand ou un duplicateur soigne et souffle tout autour
function offeringBoon() { const c = S.stats.shrineBoon; if (!c) return; S.p.hp = Math.min(S.stats.hp, S.p.hp + S.stats.hp * 0.12 * c); asItem(() => explode(S.p.x, S.p.y, S.p.z, 5 * S.stats.area + c, itemDmg(50 * c), [1, 0.85, 0.45])); }
// Riposte : esquiver ou parer un coup fait exploser tout autour du joueur
function counterBlast() { const c = S.stats.counter; if (c) asItem(() => explode(S.p.x, S.p.y, S.p.z, 4.5 * S.stats.area + c, itemDmg(40 * c), [0.4, 1, 0.8])); }
function hurt(d, src = '?', from = null) {   // from : {x, z} d'où vient le coup (indicateur de direction, rien d'autre)
  if (S.iframe > 0 || S.state !== 'play') return false;
  const s = S.stats;
  if (s.shield && S.shieldT <= 0) { S.shieldT = s.shield; S.iframe = 0.5; addNum(S.p.x, S.p.y + 2.2, S.p.z, tr('nb.blocked'), true); counterBlast(); return true; }
  if (s.dodge && Math.random() < s.dodge) { S.iframe = 0.3; addNum(S.p.x, S.p.y + 2.2, S.p.z, tr('nb.dodge'), false); counterBlast(); return false; }
  d *= 1 - Math.min(0.75, s.armor);
  if (s.hurtFreeze) { near(S.p.x, S.p.z, 7, e => { e.slowT = 1.5 + s.hurtFreeze; }); addRing(S.p.x, S.p.y + 0.3, S.p.z, 7, [0.5, 0.8, 1], 0.4); }
  if (s.hurtBlast) asItem(() => explode(S.p.x, S.p.y, S.p.z, 4 * s.area + s.hurtBlast, itemDmg(34 * s.hurtBlast), [1, 0.3, 0.4]));
  S.p.hp -= d; S.iframe = 0.7; S.hurtFlash = 1; sfx('hurt'); if (from) { (S.hitDirs = S.hitDirs || []).push({ x: from.x, z: from.z, t: 0 }); if (S.hitDirs.length > 4) S.hitDirs.shift(); } S.flinch = 1; S.hitT = 0.28; S.hurtAt = S.t; shake(0.3 + Math.min(0.3, d / S.stats.hp)); hitstop(0.04);
  (S.hurtBy = S.hurtBy || {})[src] = (S.hurtBy[src] || 0) + d;   // statistiques d'équilibrage
  S.lastHurt = src;   // « tué par … » sur l'écran de fin
  (S.recentHurt = S.recentHurt || []).push({ t: S.t, src, d });
  if (S.recentHurt.length > 80) S.recentHurt = S.recentHurt.filter(h => S.t - h.t <= 8);
  if (navigator.vibrate && META.vib !== false && !calm()) navigator.vibrate(40);
  if (S.p.hp <= 0) {
    if (S.revives > 0) { S.revives--; revive(); }
    else if (!S.adRevived && MON.canReward()) offerSecondChance();   // application : une seconde chance vidéo par run
    else { S.p.hp = 0; endRun(false); }
  }
  return true;
}

// Seconde vie : soin à moitié, invulnérabilité, onde qui repousse tout
function revive() {
  S.p.hp = S.stats.hp * 0.5; S.iframe = 2.5;
  explode(S.p.x, S.p.y, S.p.z, 9, 50 * S.stats.dmg, [0.5, 1, 0.9]);
  near(S.p.x, S.p.z, 14, e => { const dx = e.x - S.p.x, dz = e.z - S.p.z, d = Math.hypot(dx, dz) || 1; e.kx += dx / d * 30; e.kz += dz / d * 30; });
  msg(tr('nb.revive'), 2, '#7cff8a');
  S.lvlDelay = 1.5;   // le temps de se réorienter avant une fenêtre de niveau en attente
}

// ============================================================ monétisation (application Android seulement)
// Le site n'a pas de window.PT_MON : aucune de ces offres n'y apparaît.
const MON = {
  canReward: () => !!(window.PT_MON && window.PT_MON.canReward()),
  reward: kind => window.PT_MON ? window.PT_MON.reward(kind) : Promise.resolve(false),
  pause: () => window.PT_MON ? window.PT_MON.pause() : Promise.resolve(),
};
// Classements natifs (1.21.0) : fournis par l'appli — Google Play Jeux, Game Center (apps/shared/scores.js), Steam
// (apps/desktop). Sur le web, pas de window.PT_SCORES : boutons masqués, rien n'est envoyé. Tableaux : daily (score du
// défi), survival (meilleure survie, en secondes) — noms, bornes, identifiants : apps/shared/leaderboards.mjs.
const LB = {
  ok: () => { try { return !!(window.PT_SCORES && window.PT_SCORES.available()); } catch (e) { return false; } },
  submit: (board, score, day) => { if (!LB.ok() || !(score > 0)) return; try { Promise.resolve(window.PT_SCORES.submit(board, Math.floor(score), day)).catch(() => {}); } catch (e) {} },
  show: board => { if (!LB.ok()) return; try { Promise.resolve(window.PT_SCORES.show(board)).catch(() => {}); } catch (e) {} },
};
let lbSynced = false;
function paintLb() {
  const ok = LB.ok();
  for (const id of ['nb-lbdaily', 'nb-lbmenu', 'nb-lbend']) { const e = $(id); if (e) e.classList.toggle('hidden', !ok); }
  if (!ok || lbSynced) return;
  lbSynced = true;   // premier contact : les records déjà faits partent aussi (la plateforme garde le meilleur)
  if (META.bestTime) LB.submit('survival', META.bestTime);
  if (META.daily && META.daily.key === dayKey() && META.daily.best) LB.submit('daily', META.daily.best, META.daily.key);
}
window.addEventListener('pt-scores', paintLb);
function offerSecondChance() {
  S.p.hp = 0; S.adRevived = true; S.state = 'offer';
  music.stop(0.5);
  if (document.pointerLockElement) document.exitPointerLock();
  $('nb-second').classList.remove('hidden');
}
async function secondChance(watch) {
  if (!S || S.state !== 'offer') return;
  $('nb-second').classList.add('hidden');
  const run = S, ok = watch && await MON.reward('revive');
  if (S !== run || S.state !== 'offer') return;   // une autre run a démarré pendant la vidéo
  if (ok) {
    S.state = 'play'; revive(); clock.getDelta();
    if (window.PT_MUSIC !== false && active) music.start(S.stage);
  } else { S.state = 'play'; endRun(false); }
}

// ============================================================ armes
function nearestEnemies(n, maxD = 40) {
  const p = S.p, res = [];
  for (const e of S.enemies) { if (e.hp <= 0) continue; const d = (e.x - p.x) ** 2 + (e.z - p.z) ** 2; if (d < maxD * maxD) res.push([d, e]); }
  if (S.boss && S.boss.hp > 0) res.push([(S.boss.x - p.x) ** 2 + (S.boss.z - p.z) ** 2, S.boss]);
  res.sort((a, b) => a[0] - b[0]);
  return res.slice(0, n).map(r => r[1]);
}
function randomEnemyNear(r) {
  const p = S.p, c = [];
  for (const e of S.enemies) if (e.hp > 0 && Math.abs(e.x - p.x) < r && Math.abs(e.z - p.z) < r) c.push(e);
  if (S.boss && S.boss.hp > 0 && Math.hypot(S.boss.x - p.x, S.boss.z - p.z) < r) c.push(S.boss);
  return c.length ? c[(Math.random() * c.length) | 0] : null;
}
function hitTest(x, y, z, r, cb) {
  near(x, z, r + 2, e => { const dx = e.x - x, dz = e.z - z, dy = (e.y + e.size * 0.4) - y; if (dx * dx + dz * dz < (r + e.r) ** 2 && Math.abs(dy) < e.size + r + 0.6) return cb(e); });
  const b = S.boss; if (b && b.hp > 0 && Math.hypot(b.x - x, b.z - z) < r + b.r && Math.abs(b.y - y) < b.r + 2) cb(b);
}
function facing() {
  const p = S.p, sp = Math.hypot(p.vx, p.vz);
  return sp > 0.5 ? Math.atan2(p.vz, p.vx) : Math.atan2(-Math.cos(S.cam.yaw), -Math.sin(S.cam.yaw));
}

function updateWeapons(dt) {
  S.beamVis = [];
  const p = S.p, px = p.x, py = p.y + 1, pz = p.z;
  let orbIdx = 0;
  for (const w of S.weapons) {
    dmgSrc = w.id;
    const st = wStat(w);
    w.t -= dt;
    switch (w.id) {
      case 'blaster':
        if (w.t <= 0) {
          const tg = nearestEnemies(st.count, 34);
          if (!tg.length) { w.t = 0.1; break; }
          w.t = st.cd;
          for (let i = 0; i < st.count; i++) {
            const e = tg[i % tg.length];
            const ey = e.y + (e.boss ? 0 : e.size * 0.4);
            const dx = e.x - px, dy = ey - py, dz = e.z - pz, d = Math.hypot(dx, dy, dz) || 1;
            const spread = i >= tg.length ? (i - tg.length + 1) * 0.12 : 0;
            const a = Math.atan2(dz, dx) + spread;
            const hd = Math.hypot(dx, dz) / d;
            S.bolts.push({ x: px, y: py, z: pz, vx: Math.cos(a) * hd * st.speed, vy: dy / d * st.speed, vz: Math.sin(a) * hd * st.speed, life: 1.3, dmg: st.dmg, pierce: st.pierce, hit: new Set(), w: w.id });
          }
          sfx('shoot');
        }
        break;
      case 'orbit': {
        w.ang += dt * st.speed;
        const R = 2.6 * st.area, n = st.count;
        for (let i = 0; i < n; i++) {
          const a = w.ang + i * TAU / n, ox = px + Math.cos(a) * R, oz = pz + Math.sin(a) * R, oy = py + Math.sin(S.t * 2 + i) * 0.3;
          S.orbPos[orbIdx++] = [ox, oy, oz, 0.9 + 0.2 * st.area];
          hitTest(ox, oy, oz, 0.55 * st.area, e => {
            const last = w.hitT.get(e) || 0;
            if (S.t - last > 0.45) { w.hitT.set(e, S.t); const dx = e.x - px, dz = e.z - pz, d = Math.hypot(dx, dz) || 1; damage(e, st.dmg, true, dx / d * 8, dz / d * 8); }
          });
        }
        if (w.hitT.size > 600) w.hitT.clear();
        break;
      }
      case 'pulse':
        if (w.t <= 0) {
          w.t = st.cd;
          const R = st.area;
          let touched = 0;
          near(px, pz, R + 1, e => { const dx = e.x - px, dz = e.z - pz, d = Math.hypot(dx, dz) || 1; if (d < R + e.r) { touched++; damage(e, st.dmg, true, dx / d * 18, dz / d * 18); } });
          if (w.evo && touched) S.p.hp = Math.min(S.stats.hp, S.p.hp + Math.min(touched, 12));
          if (S.boss && Math.hypot(S.boss.x - px, S.boss.z - pz) < R + S.boss.r) damage(S.boss, st.dmg);
          // anneau seul et étincelles sur le bord : le centre (le joueur) reste lisible
          addRing(px, p.y + 0.3, pz, R, [0.25, 0.55, 0.28], 0.35);
          for (let k = 0; k < 14; k++) { const a = rand(0, TAU); spawnPart(px + Math.cos(a) * R, p.y + 0.5, pz + Math.sin(a) * R, Math.cos(a) * 3, rand(0.5, 2), Math.sin(a) * 3, [0.49, 1, 0.54], 0.3, 0.3); }
        }
        break;
      case 'arc':
        if (w.t <= 0) {
          let any = false;
          for (let i = 0; i < st.count; i++) {
            let e = randomEnemyNear(20); if (!e) break; any = true;
            let x0 = e.x, y0 = e.y + 22, z0 = e.z;
            const hitSet = new Set();
            for (let c = 0; c <= st.chain && e; c++) {
              hitSet.add(e);
              const ey = e.y + (e.boss ? 0 : e.size * 0.4);
              bolt(x0, y0, z0, e.x, ey, e.z, [1, 0.95, 0.4]);
              const R = st.area;
              const ex = e.x, ez = e.z;
              near(ex, ez, R + 1, o => { if (Math.hypot(o.x - ex, o.z - ez) < R + o.r) damage(o, st.dmg * (c ? 0.7 : 1)); });
              if (e.boss) damage(e, st.dmg);
              burst(ex, ey, ez, 12, [1, 0.95, 0.4], 5, 0.3);
              x0 = ex; y0 = ey; z0 = ez;
              let nx = null, best = 64;
              near(ex, ez, 8, o => { if (!hitSet.has(o)) { const d = (o.x - ex) ** 2 + (o.z - ez) ** 2; if (d < best) { best = d; nx = o; } } });
              e = nx;
            }
          }
          w.t = any ? st.cd : 0.2;
          if (any) sfx('zap');
        }
        break;
      case 'disc':
        if (w.t <= 0) {
          const tg = nearestEnemies(st.count, 25);
          w.t = st.cd;
          for (let i = 0; i < st.count; i++) {
            const a = tg[i] ? Math.atan2(tg[i].z - pz, tg[i].x - px) : facing() + i * TAU / st.count;
            S.discs.push({ x: px, y: py, z: pz, a, t: 0, range: 13 * (0.8 + 0.2 * st.area), sp: st.speed, dmg: st.dmg, r: 0.9 * st.area, hitT: new Map(), back: false, w: w.id });
            { const d = S.discs[S.discs.length - 1]; trail(() => [d.x, d.y, d.z], () => !d.gone, [0.45, 1, 0.55], Math.min(0.9, 0.35 * d.r), 0.15); }
          }
        }
        break;
      case 'blade':
        if (w.t <= 0) {
          w.t = st.cd;
          const R = st.area, arc = 1.1 + 0.1 * st.area;
          for (let k = 0; k < st.count; k++) {
            const f = facing() + k * Math.PI;
            near(px, pz, R + 1, e => {
              const dx = e.x - px, dz = e.z - pz, d = Math.hypot(dx, dz);
              if (d > R + e.r || Math.abs(e.y - p.y) > 3) return;
              let da = Math.atan2(dz, dx) - f; da = Math.atan2(Math.sin(da), Math.cos(da));
              if (Math.abs(da) < arc) damage(e, st.dmg, true, dx / (d || 1) * 10, dz / (d || 1) * 10);
            });
            if (S.boss && Math.hypot(S.boss.x - px, S.boss.z - pz) < R + S.boss.r) damage(S.boss, st.dmg);
            // traînée visuelle
            for (let s = 0; s < 14; s++) {
              const a0 = f - arc + (2 * arc) * s / 14, a1 = f - arc + (2 * arc) * (s + 1) / 14;
              for (const rr of [R * 0.55, R * 0.8, R]) addSeg(px + Math.cos(a0) * rr, py, pz + Math.sin(a0) * rr, px + Math.cos(a1) * rr, py, pz + Math.sin(a1) * rr, [1, 0.3, 0.95], 0.16);
            }
          }
        }
        break;
      case 'rocket':
        if (w.t <= 0) {
          w.t = st.cd;
          for (let i = 0; i < st.count; i++) {
            const tgt = randomEnemyNear(28);
            const a = rand(0, TAU);
            S.rockets.push({ x: px, y: py + 0.5, z: pz, vx: Math.cos(a) * 4, vy: 9, vz: Math.sin(a) * 4, tgt, life: 4, dmg: st.dmg, r: st.area, sp: st.speed, w: w.id });
            { const r = S.rockets[S.rockets.length - 1]; trail(() => [r.x, r.y, r.z], () => !r.gone, w.evo ? [1, 0.85, 0.3] : [1, 0.5, 0.15], 0.22, 0.12); }
          }
        }
        break;
      case 'beam': {
        // rayon continu : l'angle suit l'ennemi le plus proche, dégâts par impulsion à tout ce qui est sur la ligne
        const len = 13 * st.area, width = 0.55 * st.area, fa = facing();
        // cible : l'ennemi le plus proche DEVANT soi (±70°), sinon le plus proche ; le rayon vise aussi en hauteur
        let tg = null, bs = Infinity;
        for (const e of nearestEnemies(12, len + 2)) {
          const a = Math.atan2(e.z - pz, e.x - px), off = Math.abs(Math.atan2(Math.sin(a - fa), Math.cos(a - fa)));
          const sc = Math.hypot(e.x - px, e.z - pz) * (off < 1.2 ? 1 : 2.5); if (sc < bs) { bs = sc; tg = e; }
        }
        const want = tg ? Math.atan2(tg.z - pz, tg.x - px) : fa;
        const wantP = tg ? clamp(Math.atan2(tg.y + (tg.size || 1) * 0.45 - py, Math.max(1, Math.hypot(tg.x - px, tg.z - pz))), -0.7, 0.7) : 0;
        w.ang = w.ang === undefined ? want : lerpAngle(w.ang, want, Math.min(1, dt * 6));
        w.pitch = (w.pitch || 0) + (wantP - (w.pitch || 0)) * Math.min(1, dt * 6);
        const tick = w.t <= 0; if (tick) w.t = st.cd;
        const cp = Math.cos(w.pitch), sp = Math.sin(w.pitch);
        for (let k = 0; k < st.count; k++) {
          const a = w.ang + (k - (st.count - 1) / 2) * 0.5, cx = Math.cos(a), cz = Math.sin(a);
          // longueur réelle : le rayon s'arrête sur le relief (avant, il filait dans la colline, invisible, et touchait quand même)
          let vl = len;
          for (let s2 = 0.8; s2 < len; s2 += 0.8) { const qx = px + cx * cp * s2, qz = pz + cz * cp * s2; if (py + sp * s2 < solidH(qx, qz) + 0.15) { vl = s2; break; } }
          S.beamVis.push({ x: px, y: py, z: pz, a, p: w.pitch, len: vl, w: width });
          if (Math.random() < 0.5) { const f = vl * Math.random(); spawnPart(px + cx * cp * f, py + sp * f, pz + cz * cp * f, rand(-1, 1), rand(0, 2), rand(-1, 1), [1, 0.4, 0.3], 0.25, 0.3); }
          if (!tick) continue;
          const hitE = e => {
            const rx = e.x - px, rz = e.z - pz, along = (rx * cx + rz * cz);
            if (along < 0 || along > vl * cp + e.r) return false;
            const by = py + sp * along / Math.max(0.3, cp), ey = e.y + (e.size || 1) * 0.45;
            return Math.abs(rx * cz - rz * cx) < width + e.r && Math.abs(ey - by) < width + (e.size || 1) * 0.6 + 0.6;
          };
          near(px + cx * len / 2, pz + cz * len / 2, len / 2 + 2, e => { if (hitE(e)) damage(e, st.dmg, true, cx * 1.5, cz * 1.5); });
          const B = S.boss;
          if (B && B.hp > 0 && hitE(B)) damage(B, st.dmg);
        }
        break;
      }
      case 'flame': {   // cône de flammes : 50° (+15° par cran), portée = zone
        if (w.t > 0) break;
        w.t = st.cd;
        const tg = nearestEnemies(1, st.area + 2)[0] || S.boss && Math.hypot(S.boss.x - px, S.boss.z - pz) < st.area + 4 && S.boss;
        const fa = tg ? Math.atan2(tg.z - pz, tg.x - px) : Math.atan2(-Math.cos(S.cam.yaw), -Math.sin(S.cam.yaw));
        const half = (25 + 7.5 * (st.count - 1)) * Math.PI / 180, R = st.area;
        near(px, pz, R + 1, e => { const dx = e.x - px, dz = e.z - pz, d = Math.hypot(dx, dz); let da = Math.atan2(dz, dx) - fa; da = Math.atan2(Math.sin(da), Math.cos(da)); if (d < R + e.r && Math.abs(da) < half + 0.15) damage(e, st.dmg, true, dx / (d || 1) * 1.5, dz / (d || 1) * 1.5); });
        if (S.boss) { const B = S.boss, d = Math.hypot(B.x - px, B.z - pz); let da = Math.atan2(B.z - pz, B.x - px) - fa; da = Math.atan2(Math.sin(da), Math.cos(da)); if (d < R + B.r && Math.abs(da) < half + 0.3) damage(B, st.dmg); }
        for (let k = 0; k < 5; k++) { const a = fa + rand(-half, half), v = rand(0.7, 1) * R * 2.2; spawnPart(px + Math.cos(a) * 0.6, py, pz + Math.sin(a) * 0.6, Math.cos(a) * v, rand(0.5, 2.5), Math.sin(a) * v, w.evo ? [1, 0.3, 0.05] : [1, rand(0.45, 0.7), 0.1], rand(0.35, 0.6), 0.42); }
        break;
      }
      case 'aura': {   // aura de givre : ralentit et blesse tout ce qui entre
        const R = st.area;
        if (Math.random() < 0.6) { const a = rand(0, TAU), r = rand(0.5, R); spawnPart(px + Math.cos(a) * r, p.y + rand(0.2, 1.5), pz + Math.sin(a) * r, 0, -0.5, 0, [0.6, 0.85, 1], 0.25, 0.6); }
        if (w.t > 0) break;
        w.t = st.cd;
        near(px, pz, R + 1, e => { if (Math.hypot(e.x - px, e.z - pz) < R + e.r) { e.slowT = Math.max(e.slowT || 0, w.evo ? 1.2 : 0.7); damage(e, st.dmg, true); } });
        if (S.boss && Math.hypot(S.boss.x - px, S.boss.z - pz) < R + S.boss.r) damage(S.boss, st.dmg);
        addRing(px, p.y + 0.15, pz, R, [0.35, 0.6, 0.9], 0.5);
        break;
      }
      case 'rail':   // rail : une ligne droite qui perce tout, vers l'ennemi le plus proche (+ éventail)
        if (w.t <= 0) {
          const tg = nearestEnemies(1, 40)[0] || S.boss;
          if (!tg) { w.t = 0.2; break; }
          w.t = st.cd;
          const base = Math.atan2(tg.z - pz, tg.x - px), len = 42, wd = 0.6 * st.area;
          for (let k = 0; k < st.count; k++) {
            const a = base + (k - (st.count - 1) / 2) * 0.22, cx = Math.cos(a), cz = Math.sin(a);
            near(px + cx * len / 2, pz + cz * len / 2, len / 2 + 2, e => { const rx = e.x - px, rz = e.z - pz, al = rx * cx + rz * cz; if (al > 0 && al < len && Math.abs(rx * cz - rz * cx) < wd + e.r) damage(e, st.dmg, true, cx * 4, cz * 4); });
            const B = S.boss; if (B && B.hp > 0) { const rx = B.x - px, rz = B.z - pz, al = rx * cx + rz * cz; if (al > 0 && al < len && Math.abs(rx * cz - rz * cx) < wd + B.r) damage(B, st.dmg); }
            const col = w.evo ? [1, 0.85, 0.3] : [0.6, 0.95, 1];
            for (let j = -1; j <= 1; j++) addSeg(px, py + j * 0.06, pz, px + cx * len, py + j * 0.06, pz + cz * len, col, 0.22);
            for (let j = 0; j < 16; j++) { const f = rand(0, len); spawnPart(px + cx * f, py, pz + cz * f, rand(-1, 1), rand(0, 1.5), rand(-1, 1), col, 0.3, 0.35); }
          }
          sfx('zap');
        }
        break;
      case 'tornado':   // tornades errantes : elles dérivent vers la foule, aspirent et blessent
        if (w.t <= 0) {
          w.t = st.cd;
          for (let k = 0; k < st.count && S.twisters.length < 12; k++) { const a = rand(0, TAU); S.twisters.push({ x: px + Math.cos(a) * 2, z: pz + Math.sin(a) * 2, a, t: 4 + (w.evo ? 2 : 0), tick: 0, dmg: st.dmg, r: st.area, sp: st.speed, w: w.id, evo: w.evo }); }
        }
        break;
      case 'toxic':   // flaques toxiques : posées sous des ennemis au hasard, 4 s de dégâts
        if (w.t <= 0) {
          w.t = st.cd;
          for (let k = 0; k < st.count && S.puddles.length < 16; k++) { const e = randomEnemyNear(16); const x = e ? e.x : px + rand(-5, 5), z = e ? e.z : pz + rand(-5, 5); S.puddles.push({ x, z, y: terrainH(x, z), t: 4, tick: 0, dmg: st.dmg, r: st.area, w: w.id, evo: w.evo }); decal(x, terrainH(x, z), z, st.area, w.evo ? [0.75, 0.3, 1] : [0.35, 1, 0.3], 4, 1); }
        }
        break;
      case 'drones': {   // drones : tournent autour de toi et tirent chacun sur l'ennemi le plus proche d'eux
        const n = st.count; w.ang = (w.ang || 0) + dt * 1.6;
        if (w.t <= 0) w.t = st.cd;
        const fire = w.t === st.cd;
        for (let k = 0; k < n; k++) {
          const a = w.ang + k * TAU / n, dx = px + Math.cos(a) * 2.6, dz = pz + Math.sin(a) * 2.6, dy = p.y + 2.2 + Math.sin(S.t * 3 + k) * 0.3;
          spawnPart(dx, dy, dz, 0, 0, 0, w.evo ? [1, 0.85, 0.4] : [0.55, 0.9, 1], 0.55, 0.05);
          if (!fire) continue;
          let best = null, bd = 18 * 18; near(dx, dz, 18, e => { const d = (e.x - dx) ** 2 + (e.z - dz) ** 2; if (d < bd) { bd = d; best = e; } });
          if (!best && S.boss && Math.hypot(S.boss.x - dx, S.boss.z - dz) < 20) best = S.boss;
          if (!best) continue;
          const tx = best.x - dx, ty = best.y + 0.6 - dy, tz = best.z - dz, d = Math.hypot(tx, ty, tz) || 1, v = st.speed;
          S.bolts.push({ x: dx, y: dy, z: dz, vx: tx / d * v, vy: ty / d * v, vz: tz / d * v, life: 1, dmg: st.dmg, pierce: w.evo ? 1 : 0, hit: new Set(), w: w.id });
        }
        break;
      }
      case 'drop':   // drop de basse : vise le plus gros paquet d'ennemis, cercle d'annonce, puis impact (et réplique si évolué)
        if (w.t <= 0) {
          const cand = [];
          for (let k = 0; k < 10; k++) { const e = randomEnemyNear(22); if (e) cand.push(e); }
          if (!cand.length) { w.t = 0.25; break; }
          w.t = st.cd;
          const R = st.area, used = [];
          for (let k = 0; k < st.count && S.drops.length < 10; k++) {
            let best = null, bn = -1;
            for (const e of cand) { if (used.some(u => Math.hypot(u.x - e.x, u.z - e.z) < R)) continue; let c = 0; near(e.x, e.z, R, o => { if (Math.hypot(o.x - e.x, o.z - e.z) < R) c++; }); if (e.boss) c += 6; if (c > bn) { bn = c; best = e; } }
            if (!best) best = cand[(Math.random() * cand.length) | 0];
            used.push(best);
            const x = best.x, z = best.z, y = groundAt(x, z, best.y + 0.5);
            S.drops.push({ x, z, y, t: 0.65, r: R, dmg: st.dmg, w: w.id, evo: w.evo, after: 0 });
            addRing(x, y + 0.12, z, R, w.evo ? [1, 0.75, 0.25] : [0.75, 0.35, 1], 0.65);
          }
          sfx('dropfall');
        }
        break;
      case 'scatter':   // caisse claire : une gerbe de plombs vers l'ennemi le plus proche, portée courte, gros recul
        if (w.t2 > 0 && (w.t2 -= dt) <= 0) snareVolley(w, st, px, py, pz);   // 2e salve de l'évolution
        if (w.t <= 0) {
          if (!nearestEnemies(1, 14).length) { w.t = 0.15; break; }
          w.t = st.cd;
          snareVolley(w, st, px, py, pz);
          if (w.evo) w.t2 = 0.14;
        }
        break;
      case 'groove': {   // sillon : en courant, des notes restent au sol et blessent ce qui passe dessus ; à l'arrêt, une note de temps en temps
        const sp = Math.hypot(p.vx, p.vz);
        w.dist = (w.dist || 0) + sp * dt;
        if ((w.t <= 0 && w.dist >= 1.4 + st.area * 0.5) || w.t <= -0.9) {
          w.t = st.cd; w.dist = 0;
          if (S.grooves.length >= (TOUCH ? 14 : 22)) S.grooves.shift();
          const gy = groundAt(px, pz, p.y + 0.5), life = (w.evo ? 3.6 : 2.2) + 0.4 * (st.count - 1);
          const ph = S.grooveN = ((S.grooveN || 0) + 1) % 4;
          S.grooves.push({ x: px, z: pz, y: gy, t: life, max: life, tick: 0.1, dmg: st.dmg, r: st.area, w: w.id, evo: w.evo, ph });
          decal(px, gy, pz, st.area, w.evo ? [1, 0.8, 0.3] : ph & 1 ? [1, 0.25, 0.9] : [0.2, 0.9, 1], life, 1);   // une note sur deux en magenta : le sillon bat la mesure
          if (!(ph & 1)) sfx('groove', GROOVE_SCALE[(S.grooveK = ((S.grooveK || 0) + 1) % GROOVE_SCALE.length)]);   // une note sur deux sonne : la gamme pentatonique monte et redescend
        }
        break;
      }
      case 'mine':
        if (w.t <= 0) {
          w.t = st.cd;
          for (let i = 0; i < st.count; i++) {
            if (S.mines.length >= 30) S.mines.shift();
            const a = rand(0, TAU), d = i ? rand(1, 2.5) : 0;
            const mx = px + Math.cos(a) * d, mz = pz + Math.sin(a) * d;
            S.mines.push({ x: mx, z: mz, y: groundAt(mx, mz, p.y + 0.5), arm: 0.5, dmg: st.dmg, r: st.area, t: 0, w: w.id });
          }
        }
        break;
    }
  }
  S.orbCount = orbIdx;
  // mines : armement puis explosion au contact
  for (let i = S.mines.length - 1; i >= 0; i--) {
    const m = S.mines[i]; m.arm -= dt; m.t += dt;
    if (m.arm > 0) continue;
    let boom = false;
    near(m.x, m.z, 2.5, e => { if (Math.hypot(e.x - m.x, e.z - m.z) < 1.1 + e.r && Math.abs(e.y - m.y) < 2.5) { boom = true; return false; } });
    if (!boom && S.boss && Math.hypot(S.boss.x - m.x, S.boss.z - m.z) < S.boss.r + 1.2) boom = true;
    if (boom) { dmgSrc = m.w; explode(m.x, m.y, m.z, m.r, m.dmg, [1, 0.3, 0.3]); S.mines.splice(i, 1); }
  }
  for (let i = S.twisters.length - 1; i >= 0; i--) {
    const q = S.twisters[i]; q.t -= dt; q.tick -= dt;
    if (q.t <= 0) { S.twisters.splice(i, 1); continue; }
    const tg = nearestTo(q.x, q.z, 14);
    if (tg) q.a += Math.atan2(Math.sin(Math.atan2(tg.z - q.z, tg.x - q.x) - q.a), Math.cos(Math.atan2(tg.z - q.z, tg.x - q.x) - q.a)) * Math.min(1, dt * 2);
    else q.a += rand(-2, 2) * dt;
    q.x = clamp(q.x + Math.cos(q.a) * q.sp * dt, -HALF + 2, HALF - 2); q.z = clamp(q.z + Math.sin(q.a) * q.sp * dt, -HALF + 2, HALF - 2);
    const y = terrainH(q.x, q.z);
    for (let k = 0; k < 3; k++) { const h = rand(0, 3.2), a = S.t * 9 + h * 2.2 + k * 2.1, r = q.r * (0.25 + h / 4.5); spawnPart(q.x + Math.cos(a) * r, y + h, q.z + Math.sin(a) * r, -Math.sin(a) * 4, 1, Math.cos(a) * 4, q.evo ? [1, 0.6, 1] : [0.7, 0.95, 1], 0.3, 0.25); }
    near(q.x, q.z, q.r + 2, e => { const dx = q.x - e.x, dz = q.z - e.z, d = Math.hypot(dx, dz) || 1; if (d < q.r + 1.5 && !e.elite) { e.kx += dx / d * 6 * dt * 10; e.kz += dz / d * 6 * dt * 10; } });
    if (q.tick <= 0) { q.tick = 0.3; dmgSrc = q.w; near(q.x, q.z, q.r + 1, e => { if (Math.hypot(e.x - q.x, e.z - q.z) < q.r + e.r) damage(e, q.dmg, true); }); if (S.boss && Math.hypot(S.boss.x - q.x, S.boss.z - q.z) < q.r + S.boss.r) damage(S.boss, q.dmg); }
  }
  for (let i = S.puddles.length - 1; i >= 0; i--) {
    const q = S.puddles[i]; q.t -= dt; q.tick -= dt;
    if (q.t <= 0) { S.puddles.splice(i, 1); continue; }
    if (Math.random() < 0.7) { const a = rand(0, TAU), r = rand(0, q.r); spawnPart(q.x + Math.cos(a) * r, q.y + 0.1, q.z + Math.sin(a) * r, 0, rand(0.6, 1.6), 0, q.evo ? [0.75, 0.3, 1] : [0.35, 1, 0.3], rand(0.2, 0.4), 0.5); }
    if (q.tick <= 0) { q.tick = 0.4; dmgSrc = q.w; near(q.x, q.z, q.r + 1, e => { if (Math.hypot(e.x - q.x, e.z - q.z) < q.r + e.r) { damage(e, q.dmg, true); if (q.evo) e.slowT = Math.max(e.slowT || 0, 0.5); } }); if (S.boss && Math.hypot(S.boss.x - q.x, S.boss.z - q.z) < q.r + S.boss.r) damage(S.boss, q.dmg); }
  }
  // drops de basse : la note tombe du ciel pendant l'annonce, puis frappe (l'évolution ajoute une réplique plus large qui ralentit)
  for (let i = S.drops.length - 1; i >= 0; i--) {
    const q = S.drops[i]; q.t -= dt;
    const col = q.evo ? [1, 0.75, 0.25] : [0.75, 0.35, 1];
    if (!q.after) {
      const h = Math.max(0, q.t) * 26;
      spawnPart(q.x + rand(-0.25, 0.25), q.y + 0.6 + h, q.z + rand(-0.25, 0.25), 0, -30, 0, col, 0.7, 0.08);
      if (q.t > 0) continue;
      dmgSrc = q.w; explode(q.x, q.y, q.z, q.r, q.dmg, col); sfx('drop');
      near(q.x, q.z, q.r + 1, e => { if (Math.hypot(e.x - q.x, e.z - q.z) < q.r + e.r && !e.elite) e.slowT = Math.max(e.slowT || 0, 0.4); });
      if (q.evo) { q.after = 1; q.t = 0.28; } else S.drops.splice(i, 1);
    } else if (q.t <= 0) {
      const R = q.r * 1.7; dmgSrc = q.w;
      near(q.x, q.z, R + 1, e => { const dx = e.x - q.x, dz = e.z - q.z, d = Math.hypot(dx, dz); if (d < R + e.r) { damage(e, q.dmg * 0.5, true, dx / (d || 1) * 8, dz / (d || 1) * 8); e.slowT = Math.max(e.slowT || 0, 1); } });
      if (S.boss && Math.hypot(S.boss.x - q.x, S.boss.z - q.z) < R + S.boss.r) damage(S.boss, q.dmg * 0.5);
      shock(q.x, q.y + 0.1, q.z, R, col, 0.45, 0.18);
      S.drops.splice(i, 1);
    }
  }
  // sillon : chaque note pulse au temps et blesse ce qui la traverse
  for (let i = S.grooves.length - 1; i >= 0; i--) {
    const q = S.grooves[i]; q.t -= dt; q.tick -= dt;
    if (q.t <= 0) { S.grooves.splice(i, 1); continue; }
    if (Math.random() < 0.25) { const a = rand(0, TAU), r = rand(0, q.r * 0.8); spawnPart(q.x + Math.cos(a) * r, q.y + 0.15, q.z + Math.sin(a) * r, 0, rand(1.2, 2.4), 0, q.evo ? [1, 0.8, 0.3] : (q.ph & 1 ? [1, 0.3, 0.95] : [0.2, 0.9, 1]), rand(0.25, 0.45), 0.45); }
    if (q.tick > 0) continue;
    q.tick = 0.45; dmgSrc = q.w;
    near(q.x, q.z, q.r + 1, e => { if (Math.hypot(e.x - q.x, e.z - q.z) < q.r + e.r && Math.abs(e.y - q.y) < 2.5) { damage(e, q.dmg, true); if (q.evo) e.slowT = Math.max(e.slowT || 0, 0.6); } });
    if (S.boss && Math.hypot(S.boss.x - q.x, S.boss.z - q.z) < q.r + S.boss.r) damage(S.boss, q.dmg);
  }
}
// caisse claire : une salve de plombs en éventail (courte portée), avec un éclat au canon
function snareVolley(w, st, px, py, pz) {
  const tg = nearestEnemies(1, 14)[0];
  const ey = tg ? tg.y + (tg.boss ? 0 : tg.size * 0.4) : py;
  const base = tg ? Math.atan2(tg.z - pz, tg.x - px) : facing(), n = st.count, spread = Math.min(0.9, 0.3 + n * 0.05);
  const dh = tg ? Math.hypot(tg.x - px, tg.z - pz) || 1 : 1, vy = tg ? clamp((ey - py) / dh, -0.6, 0.6) : 0;
  for (let i = 0; i < n; i++) {
    const a = base + (n > 1 ? (i / (n - 1) - 0.5) * spread : 0) + rand(-0.04, 0.04), v = st.speed * rand(0.9, 1.1);
    S.bolts.push({ x: px, y: py, z: pz, vx: Math.cos(a) * v, vy: vy * v, vz: Math.sin(a) * v, life: 0.42, dmg: st.dmg, pierce: st.pierce, hit: new Set(), w: w.id });
  }
  for (let k = 0; k < 8; k++) { const a = base + rand(-spread / 2, spread / 2), v = rand(6, 12); spawnPart(px + Math.cos(base) * 0.7, py, pz + Math.sin(base) * 0.7, Math.cos(a) * v, rand(0, 1.5), Math.sin(a) * v, w.evo ? [1, 0.85, 0.4] : [1, 0.95, 0.7], 0.35, 0.18); }
  sfx('snare');
}
function updateStageBits(dt, p, st) {
  for (const k of S.keys) {
    if (k.got) continue;
    k.ring.rotation.y += dt * 2.5; k.ring.position.y = 1.5 + Math.sin(S.t * 3 + k.x) * 0.2;
    if (Math.hypot(p.x - k.x, p.z - k.z) < 1.6 && Math.abs(p.y - k.y) < 2.2) {
      k.got = true; levelGroup.remove(k.g); S.keysGot++;
      burst(k.x, k.y + 1.5, k.z, 40, [0.5, 0.97, 1], 6, 0.6); sfx('chest'); shake(0.15);
      if (S.keysGot >= 3) { metaAdd('keysAll'); msg(tr('nb.keysAll'), 3.5, '#7ff6ff'); goldChest(p.x + 2, p.z + 2, undefined, true); }
      else msg(tr('nb.keyGot', { n: S.keysGot }), 2, '#7ff6ff');
    }
  }
  for (const v of S.vents) {   // éruption : 1,2 s de lueur croissante, puis colonne de feu (toi et les ennemis)
    v.t -= dt;
    const warn = v.t < 1.2 && v.t > 0;
    if (warn && !v.capd && (p.x - v.x) ** 2 + (p.z - v.z) ** 2 < 900) { v.capd = true; cap('vent', v); } else if (!warn) v.capd = false;
    v.m.material.opacity = warn ? 0.35 + 0.5 * (1 - v.t / 1.2) * (0.6 + 0.4 * Math.sin(S.t * 30)) : 0.25 + 0.08 * Math.sin(S.t * 2 + v.x);
    if (warn && Math.random() < 0.5) spawnPart(v.x + rand(-2, 2), v.y + 0.2, v.z + rand(-2, 2), 0, rand(1, 3), 0, [1, 0.4, 0.05], 0.3, 0.5);
    if (v.t <= 0) {
      v.t = rand(6, 11);
      for (let k = 0; k < 60; k++) spawnPart(v.x + rand(-1.5, 1.5), v.y + 0.3, v.z + rand(-1.5, 1.5), rand(-2, 2), rand(8, 16), rand(-2, 2), [1, rand(0.3, 0.7), 0.05], rand(0.4, 0.7), 0.9);
      shock(v.x, v.y, v.z, 4.5, [1, 0.4, 0.05], 0.5); decal(v.x, v.y, v.z, 3.4, [1, 0.35, 0.05], 9, 0);
      if (Math.hypot(p.x - v.x, p.z - v.z) < 3.2 && p.y < v.y + 4) hurt(22 * heatDmg(), 'vent', v);
      const ps = dmgSrc; dmgSrc = 'none';   // la lave n'est pas à toi : hors récap et hors quêtes
      near(v.x, v.z, 4.5, e => { if (Math.hypot(e.x - v.x, e.z - v.z) < 3.2 + e.r) damage(e, 40 + S.t * 0.4, false); });
      dmgSrc = ps;
    }
  }
  for (const r of S.rifts) {   // faille : tourne, aspire (le joueur un peu, les ennemis fort) et broie ceux qui touchent le cœur
    r.a += dt; r.g.rotation.y = r.a; r.g.children.forEach((c, i) => { if (i < 3) c.rotation.z = r.a * (1 + i * 0.5); });
    const dx = r.x - p.x, dz = r.z - p.z, d = Math.hypot(dx, dz) || 1;
    if (d < 10) { const f = (1 - d / 10) * 7; p.vx += dx / d * f * dt; p.vz += dz / d * f * dt; }
    near(r.x, r.z, 10, e => { if (e.elite) return; const ex = r.x - e.x, ez = r.z - e.z, ed = Math.hypot(ex, ez) || 1; const f = (2 + 9 * (1 - ed / 10)) * dt; e.x += ex / ed * f; e.z += ez / ed * f; if (ed < 1.4) { e.hp = 0; kill(e); } });
    if (Math.random() < 0.6) { const a = rand(0, TAU), rr = rand(3, 8); spawnPart(r.x + Math.cos(a) * rr, r.y + rand(0.3, 2), r.z + Math.sin(a) * rr, -Math.cos(a) * rr, 0, -Math.sin(a) * rr, [0.7, 0.55, 1], 0.25, 0.8); }
  }
}
function nearestTo(x, z, r) { let best = null, bd = r * r; near(x, z, r, e => { const d = (e.x - x) ** 2 + (e.z - z) ** 2; if (d < bd) { bd = d; best = e; } }); return best; }

function updateProjectiles(dt) {
  // traits laser
  for (let i = S.bolts.length - 1; i >= 0; i--) {
    const b = S.bolts[i];
    b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.life -= dt;
    let dead = b.life <= 0 || b.y < terrainH(b.x, b.z) - 0.2;
    if (!dead) hitTest(b.x, b.y, b.z, 0.35, e => {
      if (b.hit.has(e)) return;
      b.hit.add(e); dmgSrc = b.w; damage(e, b.dmg, true, b.vx * 0.12, b.vz * 0.12);
      if (b.pierce-- <= 0) { dead = true; return false; }
    });
    if (dead) { S.bolts[i] = S.bolts[S.bolts.length - 1]; S.bolts.pop(); }
  }
  // disques
  const p = S.p;
  for (let i = S.discs.length - 1; i >= 0; i--) {
    const d = S.discs[i]; d.t += dt;
    if (!d.back) {
      d.x += Math.cos(d.a) * d.sp * dt; d.z += Math.sin(d.a) * d.sp * dt;
      if (Math.hypot(d.x - p.x, d.z - p.z) > d.range || d.t > 1.6) d.back = true;
    } else {
      const dx = p.x - d.x, dz = p.z - d.z, dist = Math.hypot(dx, dz) || 1;
      d.x += dx / dist * d.sp * 1.2 * dt; d.z += dz / dist * d.sp * 1.2 * dt;
      if (dist < 1 || d.t > 4) { d.gone = true; S.discs[i] = S.discs[S.discs.length - 1]; S.discs.pop(); continue; }
    }
    d.y += ((p.y + 1) - d.y) * Math.min(1, dt * 5);
    hitTest(d.x, d.y, d.z, d.r, e => {
      const last = d.hitT.get(e); if (last !== undefined && d.t - last < 0.5) return;
      d.hitT.set(e, d.t); dmgSrc = d.w; damage(e, d.dmg, true, Math.cos(d.a) * 5, Math.sin(d.a) * 5);
    });
  }
  // missiles
  for (let i = S.rockets.length - 1; i >= 0; i--) {
    const r = S.rockets[i]; r.life -= dt;
    if (!r.tgt || r.tgt.hp <= 0) r.tgt = randomEnemyNear(30);
    if (r.tgt) {
      const t = r.tgt, ty = t.y + (t.boss ? 0 : t.size * 0.4);
      const dx = t.x - r.x, dy = ty - r.y, dz = t.z - r.z, d = Math.hypot(dx, dy, dz) || 1;
      const k = Math.min(1, dt * 4);
      r.vx += (dx / d * r.sp - r.vx) * k; r.vy += (dy / d * r.sp - r.vy) * k; r.vz += (dz / d * r.sp - r.vz) * k;
    } else r.vy -= 10 * dt;
    r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt;
    if (Math.random() < 0.7) spawnPart(r.x, r.y, r.z, rand(-1, 1), rand(-1, 1), rand(-1, 1), [1, 0.5, 0.2], 0.35, 0.35);
    let boom = r.life <= 0 || r.y < terrainH(r.x, r.z);
    if (!boom) hitTest(r.x, r.y, r.z, 0.5, () => { boom = true; return false; });
    if (boom) { dmgSrc = r.w; explode(r.x, r.y, r.z, r.r, r.dmg, [1, 0.55, 0.2]); r.gone = true; S.rockets[i] = S.rockets[S.rockets.length - 1]; S.rockets.pop(); }
  }
  // balles ennemies
  for (let i = S.bullets.length - 1; i >= 0; i--) {
    const b = S.bullets[i]; b.life -= dt;
    b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt;
    const g = terrainH(b.x, b.z); if (b.y < g + 0.4) b.y = g + 0.4;
    let dead = b.life <= 0;
    if (Math.hypot(b.x - p.x, b.z - p.z) < 0.9 && Math.abs(b.y - (p.y + 0.9)) < 1.1) { hurt(b.dmg, b.src, { x: b.x - b.vx, z: b.z - b.vz }); dead = true; }
    if (dead) { S.bullets[i] = S.bullets[S.bullets.length - 1]; S.bullets.pop(); }
  }
  gunInFlight = 0; for (const b of S.bullets) if (b.src === 'bullet') gunInFlight++;
  dmgSrc = 'item';
}

// ============================================================ ramassage
function updatePickups(dt) {
  const p = S.p, R = 5.5 * S.stats.magnet;
  for (let i = S.pickups.length - 1; i >= 0; i--) {
    const k = S.pickups[i]; k.t += dt;
    const dx = p.x - k.x, dy = (p.y + 0.8) - k.y, dz = p.z - k.z, d = Math.hypot(dx, dy, dz) || 0.001;
    if (!k.pull && (d < R || S.magnetAll && k.type === 'gem')) k.pull = true;
    if (k.pull) {
      const sp = 14 + k.t * 6;
      k.x += dx / d * sp * dt; k.y += dy / d * sp * dt; k.z += dz / d * sp * dt;
    } else {
      k.vy -= 18 * dt; k.x += k.vx * dt; k.z += k.vz * dt; k.y += k.vy * dt;
      k.vx *= 0.94; k.vz *= 0.94;
      const g = groundAt(k.x, k.z, k.y) + 0.4; if (k.y < g) { k.y = g; k.vy = 0; }
    }
    if (d < 0.9) {
      if (k.type === 'gem') { S.xp += k.v * S.stats.xp; sfx('xp'); if (S.stats.gemHeal) S.p.hp = Math.min(S.stats.hp, S.p.hp + S.stats.gemHeal);
        if (S.stats.gemNova && ++S.gemK >= Math.max(14, 40 - 8 * S.stats.gemNova)) { S.gemK = 0; asItem(() => explode(S.p.x, S.p.y, S.p.z, 4.5 * S.stats.area, itemDmg(26), [0.4, 0.9, 1])); } }
      else if (k.type === 'coin') { S.gold += k.v; }
      else if (k.type === 'heart') { S.p.hp = Math.min(S.stats.hp, S.p.hp + k.v); addNum(p.x, p.y + 2, p.z, tr('nb.hpGain', { n: k.v }), false, '#7cff8a'); }
      else if (k.type === 'magnetp') { S.magnetAll = 1.5; msg(tr('nb.magnet'), 1.2); }
      S.pickups[i] = S.pickups[S.pickups.length - 1]; S.pickups.pop();
    }
  }
  if (S.magnetAll) { S.magnetAll -= dt; if (S.magnetAll <= 0) S.magnetAll = 0; }
  while (S.xp >= S.need) { S.xp -= S.need; S.level++; S.need = xpNeed(S.level); S.pending++; if (S.stats.lvlBlast) asItem(() => explode(S.p.x, S.p.y, S.p.z, 6 * S.stats.area + S.stats.lvlBlast, itemDmg(45 * S.stats.lvlBlast), [0.7, 0.5, 1])); if (S.ch.lv) S.ch.lv(S.stats, S.p); }
  if (S.pending > 0 && S.state === 'play' && !(S.lvlDelay > 0)) openLevelUp();
}

// ============================================================ level-up / choix
let curChoices = [], choiceMode = 'level';
let pickLockUntil = 0, pickLockTimer = 0;   // verrou de 0,4 s à l'ouverture : un toucher en cours de jeu ne choisit pas une carte par accident
const pickUI = i => { if (performance.now() < pickLockUntil) return; if (S.banishOn) banish(i); else pick(i); };
function rollRarity(bonus = 0) {
  const L = S.stats.luck + bonus;
  const w = [Math.max(10, 62 - L * 0.5), 25 + L * 0.3, 10 + L * 0.15, 3 + L * 0.08];
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < 4; i++) { r -= w[i]; if (r <= 0) return i; }
  return 0;
}
// bénédictions de fin de build : dégressives (−5 % par bénédiction déjà prise au choix de niveau), sauf aux sanctuaires
function statVal(c) { const v = TOMES[c.key].v[c.rar], k = choiceMode === 'level' ? Math.pow(0.95, S.blessN || 0) : 1; return c.key === 'multi' ? v : Math.round(v * k * 1000) / 1000; }
function makeWeaponUpgrade(w, rar) {
  const b = WEAPONS[w.id];
  const pool = b.ups.slice();
  const n = rar >= 2 ? 2 : 1, picks = [];
  while (picks.length < n && pool.length) {
    let i = (Math.random() * pool.length) | 0;
    if (pool[i] === 'count' && Math.random() < 0.55 && pool.length > 1) i = (i + 1) % pool.length; // +1 projectile un peu plus rare
    picks.push(pool.splice(i, 1)[0]);
  }
  return picks.map(k => ({ k, v: UPV[k].v[rar] }));
}
function buildChoices(mode) {
  const out = [], used = new Set();
  if (mode === 'shop') {
    for (let g = 0; out.length < 3 && g < 60; g++) {
      const rar = rollRarity(15), pool = ITEMS.filter(i => i.r === rar && !used.has(i.id) && itemOK(i)); if (!pool.length) continue;
      const it = pool[(Math.random() * pool.length) | 0]; used.add(it.id); out.push({ kind: 'buy', id: it.id, rar, price: shopPrice(rar) });
    }
    return out;
  }
  if (mode === 'dup') {
    const own = Object.keys(S.items).map(id => ITEMS.find(i => i.id === id)).sort((a, b) => b.r - a.r || Math.random() - 0.5).slice(0, 3);
    return own.map(it => ({ kind: 'dup', id: it.id, rar: it.r }));
  }
  if (mode === 'shrine') {
    const keys = Object.keys(TOMES).filter(k => k !== 'multi');
    while (out.length < 3) { const k = keys[(Math.random() * keys.length) | 0]; if (used.has(k)) continue; used.add(k); out.push({ kind: 'stat', key: k, rar: rollRarity(40) }); }
    return out;
  }
  const pool = [];
  S.weapons.forEach(w => { if (w.lvl < 10) pool.push({ kind: 'wup', id: w.id, wt: 3 }); });
  if (S.weapons.length < 4) Object.keys(WEAPONS).forEach(id => { if (!S.weapons.find(w => w.id === id) && !S.banned.has('w:' + id) && weaponOK(id)) pool.push({ kind: 'wnew', id, wt: 1.3 }); });
  S.tomes.forEach(t => { if (t.lvl < 10) pool.push({ kind: 'tup', id: t.id, wt: 2 }); });
  if (S.tomes.length < 4) Object.keys(TOMES).forEach(id => { if (!S.tomes.find(t => t.id === id) && !S.banned.has('t:' + id)) pool.push({ kind: 'tnew', id, wt: 1 }); });
  while (out.length < 3 && pool.length) {
    let r = Math.random() * pool.reduce((a, b) => a + b.wt, 0), i = 0;
    for (; i < pool.length - 1; i++) { r -= pool[i].wt; if (r <= 0) break; }
    const c = pool.splice(i, 1)[0];
    c.rar = c.kind === 'wnew' ? 0 : rollRarity();
    if (c.kind === 'wup') c.ups = makeWeaponUpgrade(S.weapons.find(w => w.id === c.id), c.rar);
    out.push(c);
  }
  // build complet (ou presque) : bonus de caractéristiques distincts, un soin seulement si les PV sont bas
  if (out.length < 3 && S.p.hp < S.stats.hp * 0.4) out.push({ kind: 'heal', rar: 0 });
  const statKeys = Object.keys(TOMES).filter(k => k !== 'multi');
  for (let g = 0; out.length < 3 && g < 50; g++) { const k = statKeys[(Math.random() * statKeys.length) | 0]; if (used.has(k) || S.banned.has('t:' + k)) continue; used.add(k); out.push({ kind: 'stat', key: k, rar: rollRarity() }); }
  while (out.length < 3) out.push({ kind: 'gold', rar: 0 });
  return out;
}
// emplacements (4 armes, 4 tomes) et synergies : ce que la carte apporte à TON build, écrit sur la carte
const W_SLOTS = 4, T_SLOTS = 4;
function tomeBoosts(tid) {   // armes possédées qu'un tome renforce directement
  const st = TOMES[tid].stat;
  if (st === 'dmg' || st === 'cd' || st === 'crit') return S.weapons.length;
  if (st === 'area') return S.weapons.filter(w => WEAPONS[w.id].ups.includes('area')).length;
  if (st === 'proj') return S.weapons.filter(w => WEAPONS[w.id].ups.includes('count')).length;
  return 0;
}
function synergyTag(c) {
  if (c.kind === 'tnew' || c.kind === 'tup' || c.kind === 'stat') {
    const tid = c.key || c.id, evoW = S.weapons.find(w => !w.evo && EVOS[w.id].tome === tid);
    if (evoW && c.kind !== 'stat') return { t: tr('nb.synEvo', { w: WEAPONS[evoW.id].name }), k: 'evo' };
    const n = tomeBoosts(tid);
    if (n) return { t: n >= S.weapons.length && n > 1 ? tr('nb.synAll') : tr('nb.synBoost', { n }), k: 'boost' };
  }
  if (c.kind === 'wnew') {
    const tome = EVOS[c.id].tome;
    if (S.tomes.some(t => t.id === tome)) return { t: tr('nb.synHasTome'), k: 'evo' };
    return { t: tr('nb.synNeed', { t: TOMES[tome].name }), k: 'need' };
  }
  if (c.kind === 'wup') {
    const w = S.weapons.find(x => x.id === c.id); if (w.evo) return null;
    const has = S.tomes.some(t => t.id === EVOS[w.id].tome), left = EVO_LVL - (w.lvl + 1);
    if (has && left <= 0) return { t: tr('nb.synReady'), k: 'evo' };
    if (has) return { t: tr('nb.synLeft', { n: left }), k: 'boost' };
    return { t: tr('nb.synNeed', { t: TOMES[EVOS[w.id].tome].name }), k: 'need' };
  }
  return null;
}
function slotNote(c) {
  if (c.kind === 'wnew') { const n = S.weapons.length + 1; return n >= W_SLOTS ? tr('nb.slotLast') : tr('nb.slotTake', { n, m: W_SLOTS }); }
  if (c.kind === 'tnew') { const n = S.tomes.length + 1; return n >= T_SLOTS ? tr('nb.slotLast') : tr('nb.slotTake', { n, m: T_SLOTS }); }
  return '';
}
function choiceHTML(c) {
  const R = RAR[c.rar];
  let ic, title, lines;
  if (c.kind === 'wnew') { const b = WEAPONS[c.id]; ic = b.ic; title = b.name; lines = [tr('nb.newWeapon'), b.desc]; }
  else if (c.kind === 'wup') { const w = S.weapons.find(x => x.id === c.id); ic = wIc(w); title = tr('nb.wLvl', { w: wName(w), n: w.lvl + 1 }); lines = c.ups.map(u => UPV[u.k].txt(u.v, c.id)); }
  else if (c.kind === 'tnew' || c.kind === 'tup' || c.kind === 'stat') {
    const t = TOMES[c.key || c.id]; ic = t.ic; const tt = S.tomes.find(x => x.id === c.id);
    title = c.kind === 'stat' ? t.bless : c.kind === 'tnew' ? t.name : tr('nb.wLvl', { w: t.name, n: tt.lvl + 1 });
    lines = [t.txt(c.kind === 'stat' ? statVal(c) : t.v[c.rar])];
    if (c.kind === 'tnew') lines.unshift(tr('nb.newTome'));
    const evoW = Object.keys(EVOS).find(k => EVOS[k].tome === (c.key || c.id));

  } else if (c.kind === 'gold') { ic = '◆'; title = tr('nb.purse'); lines = [tr('nb.purseTxt')]; }
  else if (c.kind === 'buy' || c.kind === 'dup') {
    const it = ITEMS.find(i => i.id === c.id); ic = it.ic; title = it.name; lines = [it.desc];
    const price = c.kind === 'buy' ? c.price : dupPrice();
    lines.push(`<b style="color:${S.gold >= price ? '#ffd84d' : '#ff6a80'}">◆ ${num(price)}</b>${c.kind === 'dup' ? ` <span class="muted small">· ${tr('nb.dupOwn', { n: S.items[c.id] })}</span>` : ''}`);
  }
  else { ic = '💗'; title = tr('nb.heal'); lines = [tr('nb.healTxt')]; }
  const syn = synergyTag(c), slot = slotNote(c);
  return `<div class="ic">${ic}</div><span class="tag">${R.name}</span><b>${title}</b>${lines.map(l => `<p>${l}</p>`).join('')}`
    + (syn ? `<span class="nb-syn ${syn.k}">${syn.t}</span>` : '') + (slot ? `<span class="nb-slotn${slot === tr('nb.slotLast') ? ' last' : ''}">${slot}</span>` : '');
}
function bestChoice() {
  let bi = 0, bs = -1;
  curChoices.forEach((c, i) => { const s = c.rar * 10 + ({ wup: 3, wnew: 2.5, tnew: 2.5, tup: 2 }[c.kind] || 0); if (s > bs) { bs = s; bi = i; } });
  return bi;
}
function openLevelUp(mode = 'level') {
  if (mode === 'level' && META.autoLvl) {   // choix automatique (réglage de la pause) : pas de fenêtre, un message
    choiceMode = 'level'; curChoices = buildChoices('level');
    const i = bestChoice(), c = curChoices[i], title = (choiceHTML(c).match(/<b>(.*?)<\/b>/) || [])[1] || '';
    msg(tr('nb.autoPick', { n: S.level - S.pending + 1, title }), 1.6, RAR[c.rar].col);
    sfx('level'); fovKick(5); shock(S.p.x, S.p.y, S.p.z, 5, [0.4, 0.9, 1], 0.45); pick(i); return;
  }
  choiceMode = mode;
  S.state = 'levelup';
  if (document.pointerLockElement) document.exitPointerLock();
  curChoices = buildChoices(mode);
  renderChoices();
  levelUpTitle();
  pickLockUntil = performance.now() + 400;
  if (mode === 'level' || mode === 'shrine') { fovKick(5); shock(S.p.x, S.p.y, S.p.z, 5, [0.4, 0.9, 1], 0.45); }
  PAD.sel = 0; setTimeout(padMark, 0);
  const box = $('nb-choices'); box.classList.add('locked'); clearTimeout(pickLockTimer);
  pickLockTimer = setTimeout(() => box.classList.remove('locked'), 400);
  $('nb-reroll').style.display = $('nb-banish').style.display = $('nb-skip').style.display = mode === 'level' ? '' : 'none';
  setBanish(false);
  $('nb-leave').classList.toggle('hidden', mode !== 'shop' && mode !== 'dup');
  $('nb-levelup').classList.remove('hidden');
  sfx('level');
}
function levelUpTitle() {
  const sub = $('nb-lvsub'); if (sub) sub.textContent = choiceMode === 'level' ? tr('nb.lvSub', { w: W_SLOTS - S.weapons.length, t: T_SLOTS - S.tomes.length }) : '';
  $('nb-levelup').querySelector('h2').textContent = choiceMode === 'shrine' ? tr('nb.shrineTitle') : choiceMode === 'shop' ? tr('nb.shopT') : choiceMode === 'dup' ? tr('nb.dupT') : tr('nb.lvlTitle', { n: S.level - S.pending + 1 });
}
function renderChoices() {
  const box = $('nb-choices'); box.innerHTML = '';
  curChoices.forEach((c, i) => {
    const b = document.createElement('button'); b.className = 'nb-choice ' + RAR[c.rar].cls + (banKey(c) ? '' : ' nobanish'); b.innerHTML = choiceHTML(c) + `<p class="muted small nb-key">[${i + 1}]</p>`;
    b.onclick = () => pickUI(i); box.appendChild(b);
  });
  $('nb-rerolls').textContent = S.rerolls;
  $('nb-reroll').disabled = S.rerolls <= 0;
  $('nb-banishes').textContent = S.banishes;
  $('nb-banish').disabled = S.banishes <= 0;
  $('nb-skipg').textContent = 10 + 5 * S.stage;
}
function reroll() { if (S.rerolls <= 0 || choiceMode !== 'level') return; S.rerolls--; if (S.stats.rerollDmg) { S.stats.dmg += 0.03 * S.stats.rerollDmg; msg(tr('nb.loaded', { n: 3 * S.stats.rerollDmg }), 1.5, '#ffd24d'); } setBanish(false); curChoices = buildChoices('level'); renderChoices(); }
// Bannir : retire pour la run une nouvelle arme, un nouveau tome ou une bénédiction ; Passer : un peu d'or au lieu d'un choix
const banKey = c => c.kind === 'wnew' ? 'w:' + c.id : c.kind === 'tnew' ? 't:' + c.id : c.kind === 'stat' ? 't:' + c.key : null;
function setBanish(on) { S.banishOn = on && S.banishes > 0 && choiceMode === 'level'; $('nb-choices').classList.toggle('banish', S.banishOn); $('nb-banish').classList.toggle('on', S.banishOn); }
function banish(i) {
  const c = curChoices[i], k = c && banKey(c);
  if (!k) { msg(tr('nb.cantBanish'), 1.8); return; }
  S.banned.add(k); S.banishes--;
  const name = (choiceHTML(c).match(/<b>(.*?)<\/b>/) || [])[1] || '';
  msg(tr('nb.banned', { name }), 2, '#ff6a80');
  const shown = new Set(curChoices.map(x => x.kind + (x.id || x.key)));
  const fresh = buildChoices('level').find(x => !shown.has(x.kind + (x.id || x.key))) || { kind: 'gold', rar: 0 };
  curChoices[i] = fresh; setBanish(false); renderChoices(); padMark();
}
const toggleBanish = () => { if (S && S.state === 'levelup' && choiceMode === 'level') setBanish(!S.banishOn); };
function skipLevel() {
  if (!S || S.state !== 'levelup' || choiceMode !== 'level' || performance.now() < pickLockUntil) return;
  const g = 10 + 5 * S.stage; S.gold += g; msg(tr('nb.skipped', { n: g }), 1.2, '#ffd84d');
  S.pending--; setBanish(false);
  if (S.pending > 0) openLevelUp('level'); else closeChoices();
}
function applyStat(key, v) {
  const s = S.stats;
  switch (TOMES[key].stat) {
    case 'dmg': s.dmg += v; break; case 'cd': s.cd *= 1 - v; break; case 'speed': s.speed += v; break;
    case 'hp': s.hp += v; S.p.hp += v; break; case 'regen': s.regen += v; break; case 'magnet': s.magnet += v; break;
    case 'area': s.area += v; break; case 'proj': s.proj += v; break; case 'luck': s.luck += v; break;
    case 'xp': s.xp += v; break; case 'crit': s.crit += v; break; case 'armor': s.armor += v; break;
    case 'gold': s.gold += v; break; case 'critmul': s.critMul += v; break; case 'dodge': s.dodge = Math.min(0.6, s.dodge + v); break;
  }
}
function pick(i) {
  const c = curChoices[i]; if (!c) return;
  if (c.kind === 'buy' || c.kind === 'dup') {
    const price = c.kind === 'buy' ? c.price : dupPrice();
    if (S.gold < price) { msg(tr('nb.noGold'), 1); sfx('hurt'); return; }
    S.gold -= price; const it = ITEMS.find(x => x.id === c.id); giveItem(it); if (c.kind === 'buy') metaAdd('vendorBuys');
    if (c.kind === 'buy') S.vendorMul = (S.vendorMul || 1) * 1.4; else S.dupMul = (S.dupMul || 1) * 1.6;
    S.vendor = null;
    msg(`${it.ic} ${it.name} — ${it.desc}`, 3, RAR[it.r].col); sfx('chest'); shake(0.15);
    renderWeaponsHud(); closeChoices(); return;
  }
  if (choiceMode === 'level' && S.stats.rush) S.rushT = 6 + 3 * S.stats.rush;   // surcadence après un niveau
  if (c.kind === 'wnew') addWeapon(c.id);
  else if (c.kind === 'wup') {
    const w = S.weapons.find(x => x.id === c.id); w.lvl++;
    for (const u of c.ups) {
      if (u.k === 'dmg') w.dmgM += u.v; else if (u.k === 'cd') w.cdM *= 1 - u.v; else if (u.k === 'count') w.count += u.v;
      else if (u.k === 'area') w.areaM += u.v; else if (u.k === 'speed') w.speedM += u.v; else if (u.k === 'pierce') w.pierce += u.v; else if (u.k === 'chain') w.chain += u.v;
    }
  } else if (c.kind === 'tnew') { S.tomes.push({ id: c.id, lvl: 1 }); applyStat(c.id, TOMES[c.id].v[c.rar]); }
  else if (c.kind === 'tup') { S.tomes.find(t => t.id === c.id).lvl++; applyStat(c.id, TOMES[c.id].v[c.rar]); }
  else if (c.kind === 'stat') { applyStat(c.key, statVal(c)); if (choiceMode === 'level') S.blessN = (S.blessN || 0) + 1; }
  else if (c.kind === 'gold') S.gold += 25;
  else S.p.hp = Math.min(S.stats.hp, S.p.hp + S.stats.hp * 0.5);
  if (choiceMode === 'level') S.pending--;
  const rdy = evoReady();
  if (rdy && !rdy.told) { rdy.told = true; setTimeout(() => msg(tr('nb.evoReady', { w: WEAPONS[rdy.id].name }), 4, '#ffc94d'), 300); }
  renderWeaponsHud();
  if (choiceMode === 'level' && S.pending > 0) { openLevelUp('level'); return; }
  closeChoices();
}
function closeChoices() {
  $('nb-levelup').classList.add('hidden');
  S.state = 'play'; S.iframe = Math.max(S.iframe, 0.6); S.vendor = null;
  lockPointer();
  if (S.musicOff) { S.musicOff = false; if (window.PT_MUSIC !== false && active) music.start(S.stage); }   // l'onglet a été quitté pendant le choix : la musique reprend
}
const leaveShop = () => { if (S && S.state === 'levelup' && (choiceMode === 'shop' || choiceMode === 'dup')) closeChoices(); };

// ============================================================ interactions (coffres, sanctuaires, portail)
let promptTarget = null;
function updateInteract(dt) {
  const p = S.p; promptTarget = null; let txt = '';
  for (const c of S.chests) {
    if (c.open) continue;
    if (Math.hypot(c.x - p.x, c.z - p.z) < 2.2 && Math.abs(c.y - p.y) < 2) {
      promptTarget = c;
      txt = c.gold ? tr('nb.pChestGold') : c.free ? tr('nb.pChestFree') : S.gold >= chestPrice() ? tr('nb.pChest', { n: chestPrice() }) : tr('nb.pChestNo', { n: chestPrice(), g: S.gold });
    }
  }
  if (S.portal && Math.hypot(S.portal.x - p.x, S.portal.z - p.z) < 3.5) { promptTarget = S.portal; txt = tr(S.stage < lastStage() ? 'nb.pPortal' : 'nb.pPortalWin'); }
  for (const s of S.shrines) {
    if (s.used || !(Math.hypot(s.x - p.x, s.z - p.z) < 3.3 && Math.abs(s.y - p.y) < 3)) continue;
    if (S.portal && promptTarget === S.portal) break;   // le portail passe avant un sanctuaire voisin (le boss meurt parfois à côté d'un marchand)
    if (s.kind === 'charge') { if (!promptTarget) txt = tr('nb.pCharge', { n: Math.min(99, Math.floor(s.charge * 100)) }); continue; }   // pas d'action : on reste dedans
    promptTarget = s;
    txt = SHRINES[s.kind].pedal ? tr('nb.pPedal', { name: s.kind.toUpperCase(), fx: tr('nb.pd.' + s.kind) }) : tr({ chal: 'nb.pChal', greed: 'nb.pGreed', shop: 'nb.pShop', dup: 'nb.pDup', curse: 'nb.pCurse', magnet: 'nb.pMagnet', tithe: 'nb.pTithe', altar: S.boss || S.bossDead ? 'nb.pAltarOff' : 'nb.pAltar' }[s.kind], { n: s.kind === 'tithe' ? tithePrice() : dupPrice() });
  }
  // jarres
  for (const j of S.jars) {
    if (j.broken || Math.abs(j.x - p.x) > 1.2 || Math.abs(j.z - p.z) > 1.2 || Math.abs(j.y - p.y) > 1.5) continue;
    j.broken = true; burst(j.x, j.y + 0.5, j.z, 16, [0.72, 0.55, 1], 5, 0.4); sfx('hit');
    const r = Math.random();
    if (r < 0.5) for (let k = 0; k < 3; k++) addPickup('coin', j.x, j.y + 0.5, j.z, Math.max(1, Math.round(2 * S.stats.gold)));
    else if (r < 0.85) dropXp(j.x, j.y + 0.5, j.z, 5 + Math.round(diffMin() * 2));
    else addPickup('heart', j.x, j.y + 0.5, j.z, 25);
  }
  const pr = $('nb-prompt'); pr.textContent = txt; pr.classList.toggle('show', !!txt);
  for (const s of S.shrines) {
    s.crystal.rotation.y += dt * 1.5; s.crystal.position.y = 3 + Math.sin(S.t * 2) * 0.3;
    if (s.used || s.kind !== 'charge') continue;
    const inside = Math.hypot(s.x - p.x, s.z - p.z) < 3.3 && Math.abs(s.y - p.y) < 3;
    s.charge = clamp(s.charge + (inside ? dt / 3 : -dt / 6), 0, 1);
    s.fill.scale.setScalar(Math.max(0.001, s.charge * 3.3));
    if (s.charge >= 1) {
      s.used = true; s.crystal.visible = false; s.ring.material.opacity = 0.12; s.fill.visible = false;
      burst(s.x, s.y + 2, s.z, 60, [0.49, 1, 0.54], 8, 0.7);
      openLevelUp('shrine');
    }
  }
}
function interact() {
  const t = promptTarget; if (!t || t.open) return;
  promptTarget = null;   // une action par cible : un double appui avant la frame suivante n'ouvre plus deux fois le même coffre
  if (t === S.portal) { if (S.stage < lastStage()) nextStage(); else endRun(true); return; }
  if (t.kind === 'shop' || t.kind === 'dup') {   // marchand / duplicateur : une fenêtre de choix, l'achat consomme le sanctuaire
    if (t.kind === 'dup' && !Object.keys(S.items).length) { msg(tr('nb.dupNone'), 1.5); return; }
    if (t.kind === 'dup' && S.gold < dupPrice()) { msg(tr('nb.noGold'), 1); return; }
    offeringBoon(); S.vendor = t; openLevelUp(t.kind); return;
  }
  if (t.kind === 'altar') {
    if (S.boss || S.bossDead || S.time <= 1) return;
    if (!(S.altarAsk > S.t)) { S.altarAsk = S.t + 3; msg(tr('nb.altarConfirm'), 3, '#ff2d55'); return; }   // 2e appui pour confirmer
    shrineUsed(t); S.early = S.time; S.earlyTotal = (S.earlyTotal || 0) + S.time; S.time = 0.01;
    burst(t.x, t.y + 2, t.z, 60, [1, 0.18, 0.33], 8, 0.7); shake(0.4); return;
  }
  if (t.kind === 'tithe') {
    if (S.gold < tithePrice()) { msg(tr('nb.noGold'), 1); return; }
    S.gold -= tithePrice(); S.titheN = (S.titheN || 0) + 1;   // sans limite : le prix monte (×1,8)
    burst(t.x, t.y + 2, t.z, 40, [1, 0.95, 0.6], 7, 0.6); openLevelUp('shrine'); return;
  }
  if (t.kind) {   // sanctuaire
    shrineUsed(t); offeringBoon();
    if (t.kind === 'curse') {
      const a = rand(0, TAU), e = spawnEnemy('brute', clamp(t.x + Math.cos(a) * 10, -HALF + 2, HALF - 2), clamp(t.z + Math.sin(a) * 10, -HALF + 2, HALF - 2), true);
      if (e) { e.curse = true; e.hp *= 3; e.max *= 3; e.size *= 1.3; e.r *= 1.3; msg(tr('nb.curseGo'), 3, '#b98bff'); shake(0.3); }
      else goldChest(t.x + 2, t.z + 2);
    } else if (t.kind === 'magnet') { S.magnetAll = 3; msg(tr('nb.magnet'), 1.5); }
    else if (t.kind === 'chal') {
      t.left = 0;
      for (let k = 0; k < 2; k++) {
        const a = rand(0, TAU), e = spawnEnemy(Math.random() < 0.5 ? 'brute' : 'charger', clamp(t.x + Math.cos(a) * 12, -HALF + 2, HALF - 2), clamp(t.z + Math.sin(a) * 12, -HALF + 2, HALF - 2), true);
        if (e) { e.chal = t; t.left++; }
      }
      if (!t.left) shrineReward(t); else msg(tr('nb.chalGo'), 2.5, '#ff3050');
    } else if (SHRINES[t.kind].pedal) {
      S.pd = S.pd || {}; S.pd[t.kind] = (S.pd[t.kind] || 0) + 1; if (t.kind === 'echo') S.stats.luck += 1;
      msg(tr('nb.pedalOn', { name: t.kind.toUpperCase(), fx: tr('nb.pd.' + t.kind) }), 3.5, SHRINES[t.kind].css); shake(0.25);
    } else {
      S.greed = (S.greed || 0) + 1;
      msg(tr('nb.greed', { n: S.greed }), 3, '#ffc94d');
    }
    const sc = new THREE.Color(SHRINES[t.kind].col); burst(t.x, t.y + 2, t.z, 40, [sc.r, sc.g, sc.b], 7, 0.6); sfx(t.kind === 'magnet' ? 'level' : 'boss');
    return;
  }
  if (!t.free && S.gold < chestPrice()) { msg(tr('nb.noGold'), 1); return; }
  S.chestsOpened++; window.ptEvent && window.ptEvent('nb_chests', 1);
  if (S.stats.chestBlast) asItem(() => explode(S.p.x, S.p.y, S.p.z, 5.5 * S.stats.area + S.stats.chestBlast, itemDmg(60 * S.stats.chestBlast), [1, 0.8, 0.3]));   // Reliquaire
  if (t.gold) metaAdd('goldChests');
  metaMax('bestRunChests', S.chestsOpened);
  if (!t.free) { S.gold -= chestPrice(); S.chestCost = Math.round(S.chestCost * 1.45 + 4); }
  t.open = true; t.lid.rotation.x = -1.2; t.lid.position.z = -0.4; t.lid.position.y = 1.1;
  const ev = evoReady();
  if (ev) {
    const E = EVOS[ev.id]; ev.evo = true; E.fx(ev); metaAdd('evos');
    burst(t.x, t.y + 1, t.z, 120, [1, 0.85, 0.3], 10, 0.9); shock(t.x, t.y, t.z, 10, [1, 0.8, 0.3], 0.7, 0.18); shock(t.x, t.y, t.z, 6, [1, 1, 1], 0.4, 0.08);
    msg(tr('nb.evolved', { w: WEAPONS[ev.id].name, e: `${E.ic} ${E.name}` }), 4.5, '#ffc94d');
    sfx('level'); sfx('chest'); shake(0.4); hitstop(0.12); fovKick(9); renderWeaponsHud(); return;
  }
  let rar = t.legend ? 3 : t.gold ? Math.max(2, rollRarity(30)) : rollRarity(10), pool = ITEMS.filter(i => i.r === rar && itemOK(i));
  while (!pool.length) { rar--; pool = ITEMS.filter(i => i.r === rar && itemOK(i)); }
  const it = pool[(Math.random() * pool.length) | 0];
  giveItem(it);
  // révélation : un rayon de la couleur de la rareté jaillit, puis l'objet s'annonce (plus long pour les raretés hautes)
  const rc = new THREE.Color(RAR[rar].col);
  addPillar(t.x, t.y, t.z, [rc.r, rc.g, rc.b], 0.5 + rar * 0.25, 0.6 + rar * 0.25);
  burst(t.x, t.y + 1, t.z, 30 + rar * 25, [rc.r, rc.g, rc.b], 6 + rar, 0.6);
  sfx('chest'); if (rar >= 2) sfx('level');
  S.reveal = { t: 0.35 + rar * 0.1, it, rar };
}

// ============================================================ changement d'étape
function nextStage() {
  // Le portail absorbe l'XP qui traîne, puis on reconstruit l'arène suivante en gardant tout le build.
  // … mais au plus deux niveaux : le reste devient de l'or (sinon une vingtaine de fenêtres de niveau d'affilée)
  let gems = 0; for (const k of S.pickups) if (k.type === 'gem') gems += k.v * S.stats.xp;
  const room = Math.max(0, S.need - S.xp) + xpNeed(S.level + 1) - 0.01, take = Math.min(gems, room);
  S.xp += take;
  const portalGold = Math.round((gems - take) / S.stats.xp / 10);
  S.gold += portalGold;
  S.rings.forEach(r => { if (r.mesh) { scene.remove(r.mesh); if (!r.hostile) r.mesh.material.dispose(); } });
  S.enemies = []; S.pickups = []; S.bolts = []; S.bullets = []; S.discs = []; S.rockets = []; S.mines = []; S.rings = []; S.dmgNums = []; S.twisters = []; S.puddles = []; S.drops = []; S.grooves = []; S.fires = [];
  clearFX(); playerTrail();
  partSys.list.length = 0; scene.userData.lines.segs.length = 0;
  S.stage++; S.stageT = S.t; S.time = ST().time; S.boss = null; S.bossDead = false; S.portal = null;
  S.eliteAt = [ST().time - 120, ST().time - 300]; S.nextSwarm = S.t + 50; S.spawnAcc = 0;
  applyStage(S.stage); buildLevel();
  S.p.x = 0; S.p.z = 0; S.p.y = terrainH(0, 0) + 1; S.p.vx = S.p.vy = S.p.vz = 0; S.p.hp = S.stats.hp; S.iframe = 2;
  camY = S.p.y + 5;
  if (window.PT_MUSIC !== false) music.start(S.stage);
  msg(tr('nb.stageMsg', { n: S.stage + 1, name: ST().name }) + (ST().float ? tr('nb.lowGrav') : ''), 4, '#' + new THREE.Color(...ST().lineB).getHexString());
  if (portalGold > 0) addNum(S.p.x, S.p.y + 2.4, S.p.z, tr('nb.portalGold', { n: num(portalGold) }), true, '#ffd84d');
  sfx('boss');
}

// ============================================================ boss
const bossDur = () => [60, 75, 90][S.stage] * (1 + 0.1 * (S.heat || 0));
// plancher de PV lié au temps : même un build énorme met au moins la moitié de la durée visée
function bossFloor(b) { const live = (b.age || 0) - 2, half = bossDur() / 2; return live > 0 && live < half ? b.max * (1 - live / half) * 0.6 : 0; }
function spawnBoss() {
  const p = S.p; const a = rand(0, TAU);
  const x = clamp(p.x + Math.cos(a) * 16, -HALF + 10, HALF - 10), z = clamp(p.z + Math.sin(a) * 16, -HALF + 10, HALF - 10);
  const g = new THREE.Group();
  const B = ST().boss;
  // Sentinelle = boombox géant, Hydre de magma = ampli en fusion à trois pavillons, Archonte du Vide = orgue-synthé (bonk-cast.js)
  const core = creatureMesh('boss' + S.stage, 1); core.count = 1; core.setMatrixAt(0, new THREE.Matrix4()); setInst(core, 0, 0, 0, 0, 0); g.add(core);
  levelGroup.add(g);
  // PV de départ fixes, puis calibrés sur les dégâts réellement portés AU BOSS pendant ses 6 premières secondes
  // (un build de zone tue la foule bien plus vite qu'il ne blesse une cible unique : le DPS global trompait)
  const hp = 9000 * B.hp * heatHp();
  S.boss = { boss: true, x, z, y: terrainH(x, z) + 4, hp, max: hp, r: 3.2, size: 3, g, core, atkT: 3, phase: 0, dash: 0, dvx: 0, dvz: 0, flash: 0, pull: 0, cal: 6, dealt: 0 };
  $('nb-boss').classList.remove('hidden'); $('nb-boss').querySelector('span').textContent = B.name;
  msg(tr('nb.bossComes', { name: B.name }), 3, '#ff4d6a'); sfx('boss');
}
function updateBoss(dt) {
  const b = S.boss; if (!b || b.hp <= 0) return;
  const p = S.p;
  // durée visée du combat : 60 / 75 / 90 s (+10 % par cran de Chaleur). Entrée de 2 s invulnérable ; pendant les 10 s
  // suivantes, les PV se recalent en continu sur les dégâts réellement portés ; ensuite un plancher lié au temps
  // empêche de le faire fondre (un build énorme raccourcit le combat, sans le réduire à 1 s)
  b.age = (b.age || 0) + dt;
  const dur = bossDur(), live = b.age - 2;
  // recalage chaque seconde sur une moyenne glissante des dégâts reçus (dans les deux sens, ±15 % par seconde au plus) :
  // une salve d'ouverture ne gonfle plus les PV pour tout le combat
  if (live > 0 && (b.sec = (b.sec || 0) + dt) >= 1) {
    b.sec -= 1; const d = b.dealt - (b.last || 0); b.last = b.dealt;
    b.ema = b.ema === undefined ? d : b.ema * 0.65 + d * 0.35;
    if (live < 20 && b.ema > 0) {
      // jamais sous les PV de base : un build faible garde le boss d'origine (sa barre ne fond pas sans raison)
      const k = clamp(b.ema * Math.max(5, dur - live) / Math.max(1, b.hp), 0.85, 1.15), lo = 9000 * ST().boss.hp * heatHp();
      const nm = Math.max(b.max * k, lo), k2 = nm / b.max; b.hp = Math.min(b.hp * k2, nm); b.max = nm;
    }
  }
  b.hp = Math.max(b.hp, bossFloor(b));
  let dx = p.x - b.x, dz = p.z - b.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
  if (b.pull > 0) {   // puits de gravité de l'Archonte : attire le joueur, qu'il faut fuir en courant ou en sautant
    b.pull -= dt; const k = 11 * Math.min(1, 40 / Math.max(8, d));
    p.vx -= dx * k * dt * 6; p.vz -= dz * k * dt * 6;
    if (Math.random() < 0.9) { const a = rand(0, TAU), r = rand(6, 14); spawnPart(b.x + Math.cos(a) * r, b.y - 2, b.z + Math.sin(a) * r, -Math.cos(a) * r * 1.5, 0, -Math.sin(a) * r * 1.5, [0.7, 0.5, 1], 0.5, 0.6); }
  }
  if (b.dash > 0) { b.dash -= dt; b.x += b.dvx * dt; b.z += b.dvz * dt; if (Math.random() < 0.8) burst(b.x, b.y, b.z, 3, [1, 0.2, 0.3], 3, 0.4); }
  else if (d > 6) { const sp = 3.8 * ST().boss.speed; b.x += dx * sp * dt; b.z += dz * sp * dt; }
  b.x = clamp(b.x, -HALF + 5, HALF - 5); b.z = clamp(b.z, -HALF + 5, HALF - 5);
  const gy = terrainH(b.x, b.z) + 4 + Math.sin(S.t * 1.5) * 0.5; b.y += (gy - b.y) * Math.min(1, dt * 3);
  b.g.position.set(b.x, b.y, b.z);
  const tele = b.atkT < 0.7 ? 1 - b.atkT / 0.7 : 0;   // l'attaque arrive : le boss gonfle, vibre et s'illumine
  if (tele > 0 && !b.capd) { b.capd = true; cap('boss', b); } else if (tele === 0) b.capd = false;
  const breathe = 1 + Math.sin(S.t * 2.2) * 0.03;
  b.core.scale.setScalar(breathe * (1 + tele * 0.06) + (tele > 0.6 ? Math.sin(S.t * 60) * 0.015 : 0));
  b.core.rotation.y = lerpAngle(b.core.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 4)); b.core.rotation.x = Math.sin(S.t) * 0.06;
  b.flash = Math.max(0, b.flash - dt * 5);
  setInst(b.core, 0, 0, Math.min(0.35, b.flash), 0, tele); b.core.userData.aI.needsUpdate = true;   // gonfle et s'illumine avant l'attaque
  const enraged = b.hp < b.max * 0.4;
  b.atkT -= dt * (enraged ? 1.5 : 1) * ST().boss.speed;
  if (b.atkT <= 0 && (S.beatHit || b.atkT < -0.6)) {   // l'attaque part sur un temps de la musique
    b.atkT = 2.6; b.phase = (b.phase + 1) % (3 + S.stage);
    if (b.phase === 0) { const n = enraged ? 28 : 20, off = rand(0, TAU); for (let i = 0; i < n; i++) fireBullet(b.x, b.y - 1, b.z, off + i * TAU / n, 10, 14 * heatDmg(), 'bossShot'); }
    else if (b.phase === 1) { S.rings.push({ x: b.x, z: b.z, y: terrainH(b.x, b.z), r: 1, max: 45, sp: 16, hostile: true, t: 0, col: [1, 0.2, 0.35], hitDone: false, dmg: 26 * heatDmg() }); msg(tr('nb.jumpNow'), 1, '#ff4d6a'); }
    else if (b.phase === 2) { b.dash = 0.75; b.dvx = dx * 30; b.dvz = dz * 30; }
    else if (b.phase === 3) {
      const type = S.stage === 2 ? 'drone' : 'spike';
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; spawnEnemy(type, clamp(b.x + Math.cos(a) * 5, -HALF + 2, HALF - 2), clamp(b.z + Math.sin(a) * 5, -HALF + 2, HALF - 2)); }
      msg(tr(S.stage === 2 ? 'nb.archonCall' : 'nb.hydraSpawn'), 1, S.stage === 2 ? '#b98bff' : '#ffb020');
    }
    else { b.pull = enraged ? 3 : 2.2; b.atkT = 3.4; msg(tr('nb.gravWell'), 1.5, '#b98bff'); }
    sfx('boom'); shake(0.18);
  }
  if (d < b.r + 0.8 && Math.abs(p.y + 1 - b.y) < 4) hurt(26 * heatDmg(), 'boss', b);
  const hp = $('nb-bossbar'); hp.style.width = (b.hp / b.max * 100) + '%';
}
function bossDeath() {
  const b = S.boss;
  if (S.stats.bossDmg) { S.stats.dmg += 0.08 * S.stats.bossDmg; msg(tr('nb.trophy', { n: 8 * S.stats.bossDmg }), 2.5, '#ffd24d'); }   // Trophée : chaque boss abattu rend plus fort pour la run
  burst(b.x, b.y, b.z, 250, [1, 0.3, 0.5], 18, 1.2);
  shake(1); hitstop(0.2); fovKick(10); sfx('elite');
  { const gy = terrainH(b.x, b.z); shock(b.x, gy, b.z, 16, [1, 0.3, 0.5], 0.9, 0.2); shock(b.x, gy, b.z, 9, [1, 1, 1], 0.5, 0.1); decal(b.x, gy, b.z, 7, [1, 0.3, 0.5], 20, 0); }
  for (let i = 0; i < 40; i++) addPickup('coin', b.x + rand(-3, 3), b.y, b.z + rand(-3, 3), 5);
  // l'XP du boss vaut ~3 niveaux, semée en anneau : on la ramasse en quelques pas au lieu d'enchaîner 8 fenêtres
  const bxp = Math.round(xpNeed(S.level) * 3 / S.stats.xp);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = rand(5, 10); addPickup('gem', b.x + Math.cos(a) * r, b.y, b.z + Math.sin(a) * r, Math.ceil(bxp / 12)); }
  const ps = dmgSrc; dmgSrc = 'none';
  explode(b.x, b.y - 3, b.z, 12, 99999, [1, 0.3, 0.5]);
  levelGroup.remove(b.g); S.boss = null; S.bossDead = true;
  goldChest(clamp(b.x, -HALF + 4, HALF - 4), clamp(b.z, -HALF + 4, HALF - 4));
  if (S.early >= 60) { goldChest(clamp(b.x + 3, -HALF + 4, HALF - 4), clamp(b.z + 3, -HALF + 4, HALF - 4)); }   // invoqué tôt : un coffre de plus
  S.early = 0;
  // accalmie : la victoire sur le boss dégage le terrain autour du joueur, pour marcher jusqu'au portail
  explode(S.p.x, S.p.y, S.p.z, 22, 99999, [0.5, 1, 0.9]);
  dmgSrc = ps;
  S.bullets.length = 0;
  META.bossKills++;
  if (S.stage === 1) META.hydraKills = (META.hydraKills || 0) + 1;
  if (S.stage === 2) META.archonKills = (META.archonKills || 0) + 1;
  saveMeta();
  $('nb-boss').classList.add('hidden');
  // portail
  const x = b.x, z = b.z, y = terrainH(x, z);
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.25, 8, 48), neonMat(0x27e0ff, 1.2)); ring.position.y = 3; g.add(ring);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), new THREE.MeshBasicMaterial({ color: 0xff3df0, transparent: true, opacity: 0.45, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); disc.position.y = 3; g.add(disc);
  g.position.set(x, y, z); levelGroup.add(g);
  S.portal = { x, y, z, g, ring };
  msg(tr(S.stage < lastStage() ? 'nb.portalOpen' : 'nb.portalFinal'), 4, '#27e0ff');
}

// ============================================================ effets 2.0 : traînées, marques au sol, ondes, halo lumineux
// Tout est en un appel de dessin par système (rubans, marques, ondes) pour rester fluide sur téléphone.
const FX = { trails: null, decals: null, shocks: [], composer: null };
function initFX() {
  // rubans : TN traînées de TP points, quadrilatères tournés vers la caméra, mélange additif
  const TN = TOUCH ? 24 : 48, TPN = 14, nv = TN * TPN * 2;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(nv * 3), 3).setUsage(THREE.DynamicDrawUsage));
  const idx = [];
  for (let t = 0; t < TN; t++) for (let i = 0; i < TPN - 1; i++) { const a = (t * TPN + i) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setIndex(idx);
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  mesh.frustumCulled = false; scene.add(mesh);
  FX.trails = { mesh, TN, TPN, slots: new Array(TN).fill(null) };
  // marques au sol : brûlures (bord lumineux, centre sombre) et flaques lumineuses, en instances
  const DN = TOUCH ? 32 : 72;
  const dg = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  dg.setAttribute('aFade', new THREE.InstancedBufferAttribute(new Float32Array(DN), 1).setUsage(THREE.DynamicDrawUsage));
  dg.setAttribute('aKind', new THREE.InstancedBufferAttribute(new Float32Array(DN), 1).setUsage(THREE.DynamicDrawUsage));
  const dm = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'attribute float aFade; attribute float aKind; varying vec2 vU; varying float vF; varying float vK; varying vec3 vCol; void main(){ vU = uv; vF = aFade; vK = aKind; vCol = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 vU; varying float vF; varying float vK; varying vec3 vCol; void main(){ float d = length(vU - 0.5) * 2.0; if (d > 1.0) discard; float n = fract(sin(dot(floor(vU * 24.0), vec2(12.9898, 78.233))) * 43758.5453); ' +
      'if (vK < 0.5) { float rim = smoothstep(0.55, 0.85, d) * smoothstep(1.0, 0.85, d); float a = (smoothstep(1.0, 0.3, d) * 0.55 + rim * 0.5) * vF * (0.8 + 0.2 * n); gl_FragColor = vec4(mix(vec3(0.02, 0.01, 0.03), vCol * 1.4, rim + 0.15 * vF), a); } ' +
      'else { float a = smoothstep(1.0, 0.2, d) * 0.55 * vF * (0.75 + 0.25 * n); gl_FragColor = vec4(vCol * (0.8 + 0.6 * smoothstep(0.9, 0.0, d)), a); } }',
  });
  const dmesh = new THREE.InstancedMesh(dg, dm, DN); dmesh.count = 0; dmesh.frustumCulled = false; dmesh.renderOrder = -0.5;
  dmesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < DN; i++) dmesh.setColorAt(i, tmpC.set(0xffffff));
  scene.add(dmesh); FX.decals = { mesh: dmesh, DN, list: [] };
  // ondes de choc : un petit pool de disques au shader (anneau qui s'élargit et s'éteint)
  const sg = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(sg, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uP: { value: 1 }, uCol: { value: new V3(1, 1, 1) }, uW: { value: 0.12 } },
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vU; uniform float uP; uniform vec3 uCol; uniform float uW; void main(){ float d = length(vU - 0.5) * 2.0; float band = smoothstep(uW, 0.0, abs(d - uP)); float inner = smoothstep(uP, 0.0, d) * 0.18 * (1.0 - uP); float a = (band + inner) * (1.0 - uP) * (1.0 - uP); gl_FragColor = vec4(uCol * a * 1.6, a); }',
    }));
    m.visible = false; m.frustumCulled = false; scene.add(m); FX.shocks.push({ m, t: 1, life: 1 });
  }
  // halo lumineux (bloom) : ordinateur seulement, réglable en pause ; le téléphone garde le rendu direct
  if (!TOUCH) {
    const c = new EffectComposer(renderer);
    c.addPass(new RenderPass(scene, camera));
    // garde-fou : un seul pixel NaN/infini (normale dégénérée, particule aberrante) devenait, par le flou séparable du halo,
    // un grand rectangle noir qui clignote — on le neutralise avant le halo
    c.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); if (any(isnan(c)) || any(isinf(c))) c = vec4(0.0, 0.0, 0.0, 1.0); gl_FragColor = clamp(c, 0.0, 64.0); }' }));
    c.addPass(FX.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.35, 0.82));
    c.addPass(new ShaderPass(CopyShader));
    FX.composer = c;
  }
}
// une traînée suit un objet tant que alive() est vrai, puis s'éteint d'elle-même ; w = largeur, col = [r, g, b]
function trail(get, alive, col, w, minStep = 0.18) {
  const T = FX.trails; if (!T) return null;
  let k = T.slots.findIndex(s => !s); if (k < 0) { k = T.slots.findIndex(s => s.dead); if (k < 0) return null; }
  const tr = { get, alive, col, w, minStep, pts: [], dead: false, wMul: 1 };
  T.slots[k] = tr; return tr;
}
function updateTrails(dt) {
  const T = FX.trails; if (!T) return;
  const pa = T.mesh.geometry.attributes.position.array, ca = T.mesh.geometry.attributes.color.array, cp = camera.position;
  for (let k = 0; k < T.TN; k++) {
    const tr = T.slots[k], base = k * T.TPN * 2;
    if (!tr) { for (let i = 0; i < T.TPN * 2 * 3; i++) pa[base * 3 + i] = 0, ca[base * 3 + i] = 0; continue; }
    const on = !tr.dead && tr.alive();
    if (on) {
      const q = tr.get(), last = tr.pts[tr.pts.length - 1];
      if (!last || (q[0] - last[0]) ** 2 + (q[1] - last[1]) ** 2 + (q[2] - last[2]) ** 2 > tr.minStep * tr.minStep) { tr.pts.push([q[0], q[1], q[2], 0]); if (tr.pts.length > T.TPN) tr.pts.shift(); }
      else if (last) { last[0] = q[0]; last[1] = q[1]; last[2] = q[2]; }
    } else tr.dead = true;
    for (const q of tr.pts) q[3] += dt;
    while (tr.pts.length && tr.pts[0][3] > 0.45) tr.pts.shift();
    if (tr.dead && !tr.pts.length) { T.slots[k] = null; continue; }
    const n = tr.pts.length;
    for (let i = 0; i < T.TPN; i++) {
      const q = tr.pts[Math.min(i, n - 1)], o = (base + i * 2) * 3;
      if (!q || i >= n) { for (let j = 0; j < 6; j++) pa[o + j] = q ? q[j % 3] : 0, ca[o + j] = 0; continue; }
      const a = tr.pts[Math.max(0, i - 1)], b = tr.pts[Math.min(n - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const vx = cp.x - q[0], vy = cp.y - q[1], vz = cp.z - q[2];
      let sx = dy * vz - dz * vy, sy = dz * vx - dx * vz, sz = dx * vy - dy * vx; const sl = Math.hypot(sx, sy, sz) || 1;
      const f = (i / Math.max(1, n - 1)) * (1 - q[3] / 0.45), w = tr.w * tr.wMul * f / sl;
      sx *= w; sy *= w; sz *= w;
      pa[o] = q[0] + sx; pa[o + 1] = q[1] + sy; pa[o + 2] = q[2] + sz; pa[o + 3] = q[0] - sx; pa[o + 4] = q[1] - sy; pa[o + 5] = q[2] - sz;
      const c = Math.max(0, f) * tr.wMul;
      ca[o] = ca[o + 3] = tr.col[0] * c; ca[o + 1] = ca[o + 4] = tr.col[1] * c; ca[o + 2] = ca[o + 5] = tr.col[2] * c;
    }
  }
  T.mesh.geometry.attributes.position.needsUpdate = T.mesh.geometry.attributes.color.needsUpdate = true;
}
// kind 0 = brûlure (explosion, éruption), 1 = flaque lumineuse ; la marque s'efface en life secondes
function decal(x, y, z, r, col, life, kind = 0) {
  const D = FX.decals; if (!D) return;
  if (D.list.length >= D.DN) D.list.shift();
  D.list.push({ x, y: y + 0.05, z, r, col, life, max: life, kind, rot: rand(0, TAU) });
}
function updateDecals(dt) {
  const D = FX.decals; if (!D) return;
  const m = D.mesh, fa = m.geometry.attributes.aFade.array, ka = m.geometry.attributes.aKind.array;
  let n = 0;
  for (let i = D.list.length - 1; i >= 0; i--) { const q = D.list[i]; q.life -= dt; if (q.life <= 0) D.list.splice(i, 1); }
  for (const q of D.list) {
    dummy.position.set(q.x, q.y, q.z); dummy.rotation.set(0, q.rot, 0); dummy.scale.set(q.r, 1, q.r); dummy.updateMatrix();
    m.setMatrixAt(n, dummy.matrix); m.setColorAt(n, tmpC.setRGB(q.col[0], q.col[1], q.col[2]));
    fa[n] = Math.min(1, q.life / Math.min(1.2, q.max)) * Math.min(1, (q.max - q.life) * 12); ka[n] = q.kind; n++;
  }
  m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  m.geometry.attributes.aFade.needsUpdate = m.geometry.attributes.aKind.needsUpdate = true;
}
// onde de choc : anneau qui s'élargit jusqu'à r en life secondes
function shock(x, y, z, r, col, life = 0.45, w = 0.12) {
  const q = FX.shocks.reduce((a, b) => (a.t / a.life >= b.t / b.life ? a : b));
  q.t = 0; q.life = life; q.m.position.set(x, y + 0.12, z); q.m.scale.setScalar(r); q.m.visible = true;
  q.m.material.uniforms.uCol.value.set(col[0], col[1], col[2]); q.m.material.uniforms.uW.value = w;
}
function updateShocks(dt) {
  for (const q of FX.shocks) { if (!q.m.visible) continue; q.t += dt; const p = q.t / q.life; if (p >= 1) { q.m.visible = false; continue; } q.m.material.uniforms.uP.value = 1 - (1 - p) * (1 - p); }
}
function playerTrail() { const c = tmpC.set(S.ch.col); S.ptrail = trail(() => [S.p.x, S.p.y + 0.85, S.p.z], () => true, [c.r, c.g, c.b], 0.5, 0.25); }
function clearFX() {
  if (FX.trails) FX.trails.slots.fill(null);
  if (FX.decals) { FX.decals.list.length = 0; FX.decals.mesh.count = 0; }
  for (const q of FX.shocks) q.m.visible = false;
}

// ============================================================ effets
function spawnPart(x, y, z, vx, vy, vz, col, size, life) {
  if (partSys.list.length >= partSys.n) partSys.list.shift();
  partSys.list.push({ x, y, z, vx, vy, vz, c: col, s: size, life, max: life });
}
function burst(x, y, z, n, col, sp, life) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), u = rand(-1, 1), s = rand(0.3, 1) * sp, q = Math.sqrt(1 - u * u);
    spawnPart(x, y, z, Math.cos(a) * q * s, u * s + sp * 0.3, Math.sin(a) * q * s, col, rand(0.2, 0.45), life * rand(0.6, 1.2));
  }
}
function addPillar(x, y, z, col, w, life) {   // colonne de lumière (ouverture de coffre)
  const m = new THREE.Mesh(scene.userData.pillarGeo || (scene.userData.pillarGeo = new THREE.CylinderGeometry(1, 1, 30, 16, 1, true).translate(0, 15, 0)),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(...col), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.scale.set(w, 1, w); scene.add(m);
  S.pillars = S.pillars || []; S.pillars.push({ mesh: m, life, max: life, w });
}
function addRing(x, y, z, r, col, life) {
  const m = new THREE.Mesh(scene.userData.ringGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(...col), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.position.set(x, y, z); scene.add(m);
  S.rings.push({ mesh: m, r, life, max: life });
}
function addSeg(x0, y0, z0, x1, y1, z1, col, life) {
  const L = scene.userData.lines;
  if (L.segs.length >= L.n) L.segs.shift();
  L.segs.push({ a: [x0, y0, z0], b: [x1, y1, z1], c: col, life, max: life });
}
function bolt(x0, y0, z0, x1, y1, z1, col) {
  let px = x0, py = y0, pz = z0; const n = 8;
  for (let i = 1; i <= n; i++) {
    const t = i / n, j = i === n ? 0 : 0.9;
    const nx = x0 + (x1 - x0) * t + rand(-j, j), ny = y0 + (y1 - y0) * t, nz = z0 + (z1 - z0) * t + rand(-j, j);
    addSeg(px, py, pz, nx, ny, nz, col, 0.18); px = nx; py = ny; pz = nz;
  }
}
function addNum(x, y, z, v, crit, col) {
  if (S.dmgNums.length > 40) S.dmgNums.shift();
  S.dmgNums.push({ x, y, z, v: typeof v === 'number' ? Math.round(v) : v, crit, t: 0, col, ox: rand(-0.4, 0.4) });
}
// « jus » : tremblement de caméra (trauma), gel d'image bref sur les gros coups, coup de focale
function shake(a) { if (META.shake === false || !S) return; S.trauma = Math.min(1, S.trauma + a); }
// effets calmes : réglage du joueur, sinon celui du système (« réduire les animations ») ; ni gel d'image, ni coup de focale, ni éclat de dégâts
const calm = () => META.calm !== undefined ? !!META.calm : !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const invY = () => META.invY ? -1 : 1;
function hitstop(d) { if (S && !calm()) S.hitstop = Math.min(0.2, Math.max(S.hitstop, d)); }
function fovKick(a) { if (S && !calm()) S.fovKick = Math.max(S.fovKick, a); }
let msgTimer = 0;
function msg(t, dur = 2, col) { const m = $('nb-msg'); t = String(t).replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/\p{Extended_Pictographic}\uFE0F?/gu, '').replace(/\s{2,}/g, ' ').trim(); m.textContent = t; m.style.color = col || ''; m.classList.add('show'); msgTimer = dur; }

// ============================================================ boucle principale
function update(dt) {
  S.t += dt; S.time -= dt;
  { // le monde pulse sur la musique : temps réels du séquenceur, ou horloge virtuelle à 108 bpm si elle ne joue pas
    const real = music.beat(), ph = S.t * 108 / 60, b = real ?? Math.exp(-(ph - Math.floor(ph)) * 60 / 108 * 7) * 0.6;
    S.beatHit = b > 0.45 && b > (S.beat || 0) + 0.2; S.beat = b; CU.uBeat.value = b;
  }
  const p = S.p, st = S.stats;
  // --- joueur
  let ix = 0, iy = 0;
  if (keys.KeyW || keys.ArrowUp) iy += 1;
  if (keys.KeyS || keys.ArrowDown) iy -= 1;
  if (keys.KeyA || keys.ArrowLeft) ix -= 1;
  if (keys.KeyD || keys.ArrowRight) ix += 1;
  if (S_touch.joy.x || S_touch.joy.y) { ix = S_touch.joy.x; iy = -S_touch.joy.y; }
  const yaw = S.cam.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  let wx = fx * iy + rx * ix, wz = fz * iy + rz * ix; const wl = Math.hypot(wx, wz);
  if (wl > 1) { wx /= wl; wz /= wl; }
  const maxSp = 8.5 * st.speed;
  p.slide = Math.max(0, p.slide - dt); p.slideCd = Math.max(0, p.slideCd - dt);
  const hs = Math.hypot(p.vx, p.vz);
  if (p.slide > 0) {
    // glisse : peu de friction, la pente accélère
    const e = 0.5, gx = (terrainH(p.x + e, p.z) - terrainH(p.x - e, p.z)) / (2 * e), gz = (terrainH(p.x, p.z + e) - terrainH(p.x, p.z - e)) / (2 * e);
    p.vx -= gx * 25 * dt; p.vz -= gz * 25 * dt;
    p.vx += wx * 8 * dt; p.vz += wz * 8 * dt;
    if (Math.random() < 0.8) spawnPart(p.x, p.y + 0.1, p.z, rand(-1, 1), rand(0, 2), rand(-1, 1), [0.3, 0.9, 1], 0.3, 0.4);
  } else if (p.onGround) {
    const k = Math.min(1, dt * (hs > maxSp * 1.1 ? 4 : 12));
    p.vx += (wx * maxSp - p.vx) * k; p.vz += (wz * maxSp - p.vz) * k;
  } else {
    // contrôle aérien, on conserve l'élan (bunny-hop)
    p.vx += wx * 30 * dt; p.vz += wz * 30 * dt;
    const n = Math.hypot(p.vx, p.vz), lim = Math.max(maxSp, hs);
    if (n > lim) { p.vx *= lim / n; p.vz *= lim / n; }
  }
  p.vy -= 30 * (ST().grav || 1) * (dmod('float') ? 0.65 : 1) * dt;
  const px0 = p.x, pz0 = p.z;
  p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt;
  p.x = clamp(p.x, -HALF + 1, HALF - 1); p.z = clamp(p.z, -HALF + 1, HALF - 1);
  // paroi du relief plus haute que le pas (ou que les pieds en l'air) : on longe la falaise au lieu de s'y téléporter
  const wall = (x, z) => { const rise = terrainH(x, z) - p.y; return p.onGround ? rise > 0.75 || rise > 0.05 && rise / (Math.hypot(x - px0, z - pz0) || 1e-3) > 1.35 : rise > 0.25; };   // > ~53° : falaise
  if (wall(p.x, p.z)) {
    if (!wall(p.x, pz0)) { p.z = pz0; p.vz = 0; }
    else if (!wall(px0, p.z)) { p.x = px0; p.vx = 0; }
    else { p.x = px0; p.z = pz0; p.vx = 0; p.vz = 0; }
  }
  for (const o of S.obst) if (p.y < o.top - 0.7 && (o.bot === undefined || p.y + 1.7 > o.bot) && insideObs(o, p.x, p.z, 0.5)) pushOut(o, p, 0.5);
  const g = groundAt(p.x, p.z, p.y);
  const tg = terrainH(p.x, p.z), gx = (terrainH(p.x + 0.4, p.z) - terrainH(p.x - 0.4, p.z)) / 0.8, gz = (terrainH(p.x, p.z + 0.4) - terrainH(p.x, p.z - 0.4)) / 0.8;
  const gl0 = Math.hypot(gx, gz) || 1, downOk = terrainH(p.x - gx / gl0 * 0.6, p.z - gz / gl0 * 0.6) < tg - 0.3;   // dans un creux en V, rien vers où glisser : on y tient debout
  const steep = p.y <= g + 0.05 && g - tg < 0.05 && gx * gx + gz * gz > 1.6 && downOk;
  p.stuckT = steep && Math.hypot(p.x - px0, p.z - pz0) < 0.02 ? (p.stuckT || 0) + dt : 0;   // filet de sécurité : une glissade qui ne mène nulle part redevient un sol
  if (steep && p.stuckT < 0.3) {   // paroi de plus de ~52° : on glisse en bas
    p.y = g; p.vy = Math.max(-8, Math.min(p.vy, 0)); const gl = Math.hypot(gx, gz); p.vx -= gx / gl * 22 * dt; p.vz -= gz / gl * 22 * dt; p.onGround = false;
  } else if (p.y <= g) {
    if (!p.onGround && p.vy < -18) burst(p.x, g + 0.1, p.z, 14, [1, 0.3, 0.9], 5, 0.35);
    if (!p.onGround && p.vy < -10 && st.landShock) asItem(() => explode(p.x, g, p.z, 3.2 * st.area, itemDmg(18 * st.landShock), [0.5, 0.9, 1]));
    const landing = !p.onGround, vy0 = p.vy;
    if (landing && vy0 < -4) S.sqV = (S.sqV || 0) - Math.min(9, -vy0 * 0.35);   // atterrissage : on s'écrase
    p.y = g; p.vy = 0; p.onGround = true; p.jumps = st.jumps - 1;
    if (landing) { S.landT = S.t; S.landHs = hs; if (S.t - S.jumpBuf < 0.15) { S.jumpBuf = -9; jump(); } }
  } else if (p.y > g + 0.05) {
    if (p.onGround && p.vy <= 0 && p.y - g < 0.6 && p.slide <= 0) { p.y = g; p.vy = 0; }   // colle aux descentes
    else p.onGround = false;
  }
  if (wl > 0.1 || hs > 1) p.face = Math.atan2(p.vx, p.vz);
  if (S.t - (S.hurtAt ?? -9) > 2.5) p.hp = Math.min(st.hp, p.hp + st.regen * dt);   // la régénération attend 2,5 s sans coup : les dégâts comptent
  S.iframe = Math.max(0, S.iframe - dt); S.shieldT = Math.max(0, S.shieldT - dt);
  S.hurtFlash = Math.max(0, S.hurtFlash - dt * 2.5);
  if (S.lvlDelay > 0) S.lvlDelay -= dt;
  S.rushT = Math.max(0, S.rushT - dt);
  if (S.reveal && (S.reveal.t -= dt) <= 0) {
    const { it, rar } = S.reveal; S.reveal = null;
    msg(`${it.ic} ${it.name} — ${it.desc}`, 3.5, RAR[it.r].col); shake(0.12 + rar * 0.08); if (rar >= 3) { hitstop(0.08); fovKick(6); }
    renderWeaponsHud();
  }
  if (S.pillars) for (let i = S.pillars.length - 1; i >= 0; i--) {
    const q = S.pillars[i]; q.life -= dt; const k = Math.max(0, q.life / q.max);
    q.mesh.material.opacity = 0.6 * k; q.mesh.scale.set(q.w * (0.4 + 0.6 * k), 0.3 + 0.7 * Math.min(1, (q.max - q.life) * 6), q.w * (0.4 + 0.6 * k));
    if (q.life <= 0) { scene.remove(q.mesh); q.mesh.material.dispose(); S.pillars.splice(i, 1); }
  }
  if (p.onGround && S.t - S.landT > 0.4) S.hops = 0;
  for (const d of S.pads) {
    d.cd -= dt; d.arrow.position.y = 1.1 + Math.sin(S.t * 4 + d.x) * 0.25; d.arrow.rotation.y += dt * 2;
    if (d.cd > 0 || Math.hypot(p.x - d.x, p.z - d.z) > 1.6 || p.y > d.y + 1 || p.vy > 0) continue;
    d.cd = 0.6; p.vy = st.jumpV * 2.1; p.onGround = false; p.jumps = st.jumps - 1;
    const h = Math.hypot(p.vx, p.vz), want = Math.max(h * 1.3, 8.5 * st.speed * 1.4), k = want / (h || 1);
    if (h > 0.5) { p.vx *= k; p.vz *= k; } else { p.vx = -Math.sin(S.cam.yaw) * want; p.vz = -Math.cos(S.cam.yaw) * want; }
    burst(d.x, d.y + 0.4, d.z, 30, [0.5, 1, 0.6], 7, 0.5); shock(d.x, d.y, d.z, 4, [0.5, 1, 0.6], 0.4); sfx('level'); fovKick(6);
  }
  updateStageBits(dt, p, st);
  updateFires(dt, p, st);
  if (st.slideCut && p.slide > 0 && S.cutHit) asItem(() => near(p.x, p.z, 2, e => {   // Ronin : la glissade tranche
    if (S.cutHit.has(e) || Math.hypot(e.x - p.x, e.z - p.z) > 1.6 + e.r) return;
    S.cutHit.add(e); damage(e, itemDmg(26), true, p.vx * 0.4, p.vz * 0.4); bolt(p.x, p.y + 0.8, p.z, e.x, e.y + 0.6, e.z, [1, 0.3, 0.95]);
  }));

  // --- monde
  rebuildGrid();
  if (S.time <= 0 && !S.boss && !S.bossDead) spawnBoss();
  spawning(dt);
  updateEnemies(dt);
  updateBoss(dt);
  updateWeapons(dt);
  updateProjectiles(dt);
  // nettoyage des morts
  for (let i = S.enemies.length - 1; i >= 0; i--) if (S.enemies[i].hp <= 0) { S.enemies[i] = S.enemies[S.enemies.length - 1]; S.enemies.pop(); }
  // les ennemis trop loin sont ramenés près du joueur (évite de traîner une horde invisible)
  if (Math.random() < 0.3) for (const e of S.enemies) if (Math.abs(e.x - p.x) > 60 || Math.abs(e.z - p.z) > 60) {
    const a = rand(0, TAU); e.x = clamp(p.x + Math.cos(a) * 35, -HALF + 2, HALF - 2); e.z = clamp(p.z + Math.sin(a) * 35, -HALF + 2, HALF - 2); e.y = groundE(e.x, e.z);
  }
  if ((S.seenT = (S.seenT || 0) - dt) <= 0) { S.seenT = 0.25; for (const o of [...S.chests, ...S.shrines]) if (!o.seen && Math.hypot(o.x - p.x, o.z - p.z) < 32 && Math.abs(o.y - p.y) < 9) o.seen = true; }   // il faut aller voir : le radar ne montre que le découvert
  updatePickups(dt);
  updateInteract(dt);
  // anneaux
  for (let i = S.rings.length - 1; i >= 0; i--) {
    const r = S.rings[i];
    if (r.hostile) {
      r.r += r.sp * dt; r.t += dt;
      if (!r.mesh) { r.mesh = new THREE.Mesh(scene.userData.ringGeo, scene.userData.hostileMat); scene.add(r.mesh); }
      r.mesh.scale.set(r.r, 1, r.r); r.mesh.position.set(r.x, terrainH(p.x, p.z) + 0.3, r.z);
      const dp = Math.hypot(p.x - r.x, p.z - r.z);
      if (!r.hitDone && Math.abs(dp - r.r) < 0.9 && p.y - terrainH(p.x, p.z) < 0.9) { r.hitDone = true; hurt(r.dmg, 'wave', r); }
      if (r.r > r.max) { scene.remove(r.mesh); S.rings.splice(i, 1); }
    } else {
      r.life -= dt; const k = 1 - r.life / r.max;
      r.mesh.scale.set(r.r * (0.2 + k * 0.8), 1, r.r * (0.2 + k * 0.8)); r.mesh.material.opacity = 1 - k;
      if (r.life <= 0) { scene.remove(r.mesh); r.mesh.material.dispose(); S.rings.splice(i, 1); }
    }
  }
  if (S.portal) { S.portal.ring.rotation.y += dt; S.portal.g.children[1].rotation.y = S.portal.ring.rotation.y; if (Math.random() < 0.5) burst(S.portal.x, S.portal.y + 3, S.portal.z, 2, [0.2, 0.9, 1], 3, 0.8); }
  if (msgTimer > 0) { msgTimer -= dt; if (msgTimer <= 0) $('nb-msg').classList.remove('show'); }
}

// ============================================================ rendu
function syncMeshes(dt) {
  const t = S.t; CU.uT.value = t;
  // ennemis
  const counts = {}, gcounts = {}; for (const k in ETYPES) counts[k] = gcounts[k] = 0;
  // segment caméra → joueur (caméra de l'image précédente) : un ennemi posé dessus, côté caméra, devient translucide
  const cp = camera.position, tx = S.p.x, ty = S.p.y + 1.2, tz = S.p.z, sx = tx - cp.x, sy = ty - cp.y, sz = tz - cp.z, sl = sx * sx + sy * sy + sz * sz || 1;
  for (const e of S.enemies) {
    const ey = e.y + (e.T.fly ? 0 : e.size * 0.45);
    let m = meshes['e_' + e.type], i;
    const f = clamp(((e.x - cp.x) * sx + (ey - cp.y) * sy + (e.z - cp.z) * sz) / sl, 0, 1);
    const qx = cp.x + sx * f - e.x, qy = cp.y + sy * f - ey, qz = cp.z + sz * f - e.z, rr = e.size * 0.75 + 0.2;
    const nc = (e.x - cp.x) ** 2 + (ey - cp.y) ** 2 + (e.z - cp.z) ** 2 < (e.size + 2.2) ** 2;   // tout ennemi collé à l'objectif
    if ((nc || f < 0.8 && qx * qx + qy * qy + qz * qz < rr * rr) && gcounts[e.type] < 48) { m = meshes['g_' + e.type]; i = gcounts[e.type]++; }
    else i = counts[e.type]++;
    const age = t - (e.born ?? -9), k = age < 0.3 ? Math.max(0.05, 1 + 2.7 * Math.pow(age / 0.3 - 1, 3) + 1.7 * Math.pow(age / 0.3 - 1, 2)) : 1;   // jaillit avec un léger rebond
    const sc = e.size * k;
    const hop = e.T.fly ? 0 : Math.abs(Math.sin(t * (e.T.speed * 1.6) + e.rot * 7)) * e.size * (e.type === 'brute' || e.elite ? 0.08 : 0.16);
    dummy.position.set(e.x, ey + hop - (1 - k) * e.size * 0.6, e.z);
    const fy = e.fy ?? e.rot;
    if (e.T.charge) dummy.rotation.set(e.cst === 2 ? 0.3 : e.cst === 1 ? -0.15 : 0, e.face ?? fy, 0);   // se ramasse puis fonce penché
    else if (e.T.fly) dummy.rotation.set(Math.sin(t * 2 + e.rot) * 0.2, fy, Math.cos(t * 1.7 + e.rot) * 0.15);
    else dummy.rotation.set(Math.sin(t * 9 + e.rot * 5) * 0.08, fy, Math.cos(t * 7 + e.rot * 3) * 0.08);   // balancement de démarche
    dummy.scale.set(sc * (1 + e.flash * 0.22), sc * (1 - e.flash * 0.18), sc * (1 + e.flash * 0.22));   // encaisse : s'écrase
    dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix);
    // état animé dans le shader : visée/ruée du chargeur, mèche du kamikaze, téléportation imminente, soin, salve, tir
    const T = e.T, st = T.charge ? (e.cst || 0) : T.bomb ? (e.fuse !== undefined ? 1 - Math.max(0, e.fuse) / 0.6 : 0)
      : T.blink ? (e.bt !== undefined && e.bt < 0.45 ? 1 - e.bt / 0.45 : 0) : T.heal ? (e.ht !== undefined && e.ht < 0.4 ? 1 - e.ht / 0.4 : 0)
      : T.warden ? (e.wt !== undefined && e.wt < 0.6 ? 1 - e.wt / 0.6 : 0) : T.ranged ? (e.shootT < 0.35 ? 1 - Math.max(0, e.shootT) / 0.35 : 0) : 0;
    e.ph = e.ph ?? Math.random() * 6.28;
    setInst(m, i, e.ph, e.flash > 0.05 ? e.flash * (calm() ? 0.3 : 1) : 0, e.elite ? 1 : 0, st);
  }
  // morts en « pop » : l'ennemi gonfle et blanchit 0,1 s
  for (let j = S.pops.length - 1; j >= 0; j--) {
    const q = S.pops[j]; q.t += dt;
    if (q.t > 0.1) { S.pops[j] = S.pops[S.pops.length - 1]; S.pops.pop(); continue; }
    if (counts[q.type] >= MAX_ENEMIES) continue;
    const m = meshes['e_' + q.type], i = counts[q.type]++, k = q.t / 0.1;
    dummy.position.set(q.x, q.y, q.z); dummy.rotation.set(0, q.rot, 0); dummy.scale.setScalar(q.size * (1.15 + k * 0.45) * (1 - k * k * 0.6));
    dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); setInst(m, i, 0, calm() ? 0.3 : 1, 0, 0);
  }
  for (const k in ETYPES) for (const pre of ['e_', 'g_']) { const m = meshes[pre + k]; m.count = (pre === 'e_' ? counts : gcounts)[k]; m.instanceMatrix.needsUpdate = true; m.userData.aI.needsUpdate = true; }
  // ramassables
  const pc = { gem: 0, coin: 0, heart: 0, magnetp: 0 };
  for (const k of S.pickups) {
    const m = meshes[k.type], i = pc[k.type]++;
    if (i >= m.instanceMatrix.count) continue;
    dummy.position.set(k.x, k.y + Math.sin(t * 3 + k.x) * 0.1, k.z);
    dummy.rotation.set(0, t * 2 + k.x, 0);
    dummy.scale.setScalar(k.type === 'gem' ? (k.v >= 25 ? 2.2 : k.v >= 5 ? 1.5 : 1) : 1);
    dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix);
    if (k.type === 'gem') m.setColorAt(i, tmpC.set(k.v >= 25 ? 0xff3df0 : k.v >= 5 ? 0x7cff8a : 0x27e0ff));
  }
  { const m = meshes.jar; let n = 0; for (const j of S.jars || []) { if (j.broken || n >= m.instanceMatrix.count) continue; dummy.position.set(j.x, j.y + 0.4, j.z); dummy.rotation.set(0, j.rot, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); m.setMatrixAt(n++, dummy.matrix); } m.count = n; m.instanceMatrix.needsUpdate = true; }
  for (const k in pc) { const m = meshes[k]; m.count = Math.min(pc[k], m.instanceMatrix.count); m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  // projectiles
  const put = (name, list, fn) => { const m = meshes[name]; let n = 0; for (const o of list) { if (n >= m.instanceMatrix.count) break; fn(o); dummy.updateMatrix(); m.setMatrixAt(n++, dummy.matrix); } m.count = n; m.instanceMatrix.needsUpdate = true; };
  put('bolt', S.bolts, b => { dummy.position.set(b.x, b.y, b.z); dummy.lookAt(b.x + b.vx, b.y + b.vy, b.z + b.vz); dummy.scale.setScalar(1); });
  put('bullet', S.bullets, b => { dummy.position.set(b.x, b.y, b.z); dummy.rotation.set(t * 5, t * 3, 0); dummy.scale.setScalar(0.85); });
  put('bulletGlow', S.bullets, b => { dummy.position.set(b.x, b.y, b.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(0.62 + 0.1 * Math.sin(t * 18 + b.x)); });
  put('bulletTrail', S.bullets, b => { dummy.position.set(b.x, b.y, b.z); dummy.lookAt(b.x - b.vx, b.y - b.vy, b.z - b.vz); dummy.scale.set(1, 1, 2.2); });
  put('disc', S.discs, d => { dummy.position.set(d.x, d.y, d.z); dummy.rotation.set(0, d.t * 20, 0); dummy.scale.setScalar(Math.min(2.6, d.r / 0.9 * 1.2)); });   // taille visuelle plafonnée (la zone de coupe ne l'est pas)
  while (S.beamVis && scene.userData.beams.length < Math.min(12, S.beamVis.length)) { const g = scene.userData.beams[0].clone(); scene.add(g); scene.userData.beams.push(g); }   // autant de rayons dessinés que tirés
  scene.userData.beams.forEach((g, i) => {
    const b = S.beamVis && S.beamVis[i];
    g.visible = !!b && S.state === 'play';
    if (!b) return;
    const th = 0.12 * (1 + 0.15 * Math.sin(t * 40 + i)) * b.w / 0.55;
    g.position.set(b.x, b.y, b.z); g.rotation.set(0, -b.a, b.p || 0); g.scale.set(b.len, th, th);
    const k = (S.glowK ?? 1) / Math.sqrt(Math.max(1, S.beamVis.length)); g.children[0].material.opacity = 0.95 * Math.max(0.35, k); g.children[1].material.opacity = 0.35 * Math.max(0.25, k);   // plusieurs rayons superposés : chacun plus discret
  });
  put('mine', S.mines, m => { dummy.position.set(m.x, m.y + 0.1, m.z); dummy.rotation.set(0, m.t, 0); dummy.scale.setScalar(m.arm > 0 ? 0.6 : 1 + 0.15 * Math.sin(m.t * 12)); });
  put('rocket', S.rockets, r => { dummy.position.set(r.x, r.y, r.z); dummy.lookAt(r.x + r.vx, r.y + r.vy, r.z + r.vz); dummy.scale.setScalar(1); });
  const om = meshes.orb; for (let i = 0; i < S.orbCount; i++) { const o = S.orbPos[i]; dummy.position.set(o[0], o[1], o[2]); dummy.rotation.set(t * 4, t * 3, 0); dummy.scale.setScalar(o[3]); dummy.updateMatrix(); om.setMatrixAt(i, dummy.matrix); }
  om.count = S.orbCount; om.instanceMatrix.needsUpdate = true;
  // particules
  const P = partSys, pa = P.pts.geometry.attributes;
  let n = 0;
  for (let i = P.list.length - 1; i >= 0; i--) {
    const q = P.list[i]; q.life -= dt;
    if (q.life <= 0) { P.list[i] = P.list[P.list.length - 1]; P.list.pop(); continue; }
    q.vy -= 9 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vx *= 0.97; q.vz *= 0.97;
    const k = q.life / q.max;
    pa.position.array[n * 3] = q.x; pa.position.array[n * 3 + 1] = q.y; pa.position.array[n * 3 + 2] = q.z;
    pa.color.array[n * 3] = q.c[0] * k; pa.color.array[n * 3 + 1] = q.c[1] * k; pa.color.array[n * 3 + 2] = q.c[2] * k;
    pa.size.array[n] = q.s * (0.5 + k * 0.5); n++;
  }
  P.pts.geometry.setDrawRange(0, n);
  pa.position.needsUpdate = pa.color.needsUpdate = pa.size.needsUpdate = true;
  // segments
  const L = scene.userData.lines, la = L.mesh.geometry.attributes; let s = 0;
  for (let i = L.segs.length - 1; i >= 0; i--) {
    const g = L.segs[i]; g.life -= dt;
    if (g.life <= 0) { L.segs[i] = L.segs[L.segs.length - 1]; L.segs.pop(); continue; }
    const k = g.life / g.max;
    la.position.array.set(g.a, s * 6); la.position.array.set(g.b, s * 6 + 3);
    for (let j = 0; j < 2; j++) { la.color.array[s * 6 + j * 3] = g.c[0] * k; la.color.array[s * 6 + j * 3 + 1] = g.c[1] * k; la.color.array[s * 6 + j * 3 + 2] = g.c[2] * k; }
    s++;
  }
  L.mesh.geometry.setDrawRange(0, s * 2); la.position.needsUpdate = la.color.needsUpdate = true;
  // joueur
  const p = S.p;
  player.position.set(p.x, p.y, p.z);
  // animation procédurale : ressort d'écrasement/étirement (pivot aux pieds), inclinaison vers l'avant avec la vitesse,
  // roulis dans les virages, sursaut en arrière quand on est touché, foulée qui rebondit
  const prevYaw = player.rotation.y;
  player.rotation.order = 'YXZ';
  player.rotation.y = lerpAngle(player.rotation.y, p.face + Math.PI, Math.min(1, dt * 12));
  const turn = dt > 0 ? Math.atan2(Math.sin(player.rotation.y - prevYaw), Math.cos(player.rotation.y - prevYaw)) / dt : 0;
  const hsp = Math.hypot(p.vx, p.vz), msp = 8.5 * S.stats.speed;
  S.sq = S.sq ?? 0; S.sqV = S.sqV ?? 0;
  if (dt > 0) { S.sqV += (-S.sq * 260 - S.sqV * 13) * dt; S.sq = clamp(S.sq + S.sqV * dt, -0.45, 0.45); }
  const st2 = 1 + S.sq, sq2 = 1 / Math.sqrt(Math.max(0.3, st2));
  player.scale.set(sq2, st2, sq2);
  S.flinch = Math.max(0, (S.flinch || 0) - dt * 4);
  S.lean = (S.lean || 0) + ((p.slide > 0 ? 0 : -Math.min(0.32, hsp / msp * 0.18)) + S.flinch * 0.45 - (S.lean || 0)) * Math.min(1, dt * 10);
  S.roll = (S.roll || 0) + (clamp(-turn * 0.06, -0.35, 0.35) * Math.min(1, hsp / msp) - (S.roll || 0)) * Math.min(1, dt * 8);
  player.rotation.x = S.lean; player.rotation.z = S.roll;
  { // clips du héros : mort, victoire, glissade, saut, coup encaissé, course (cadence liée à la vitesse), attente
    const H = player.userData.hero; S.hitT = Math.max(0, (S.hitT || 0) - dt);
    const dead = p.hp <= 0 || S.state === 'end' && !S.won, won = S.state === 'end' && S.won;
    const clip = dead ? 'Death' : won ? 'Victory' : p.slide > 0 ? 'Slide' : !p.onGround ? 'Jump' : S.hitT > 0 ? 'Hit' : hsp > 1.2 ? 'Run' : 'Idle';
    if (S.jumpAnim) { S.jumpAnim = false; if (!dead && !(p.slide > 0)) { H.cur = null; H.play('Jump', 0.06); } }
    if (clip !== 'Jump' || H.name !== 'Jump') H.play(clip, clip === 'Hit' ? 0.05 : 0.15);
    H.actions.Run.timeScale = clamp(hsp / 7.5, 0.7, 1.9);
    CU.uMood.value = dead ? 3 : S.hitT > 0 ? 2 : hsp > 1.2 ? 1 : 0;
    H.flash(Math.max(0, S.flinch - 0.4) * (calm() ? 0.4 : 1.2));
    H.update(dt, clamp(hsp / msp, 0, 1) * (p.slide > 0 || !p.onGround ? 1 : 0.9), S.t);
  }
  player.visible = !(S.iframe > 0 && Math.floor(S.t * 20) % 2);
  if (S.ptrail) {   // traînée du joueur : visible quand il va vite (glissade, rebonds, tremplins)
    const hs = Math.hypot(p.vx, p.vz), ms = 8.5 * S.stats.speed;
    S.ptrail.wMul += (clamp((hs - ms * 1.1) / (ms * 0.9), 0, 1) - S.ptrail.wMul) * Math.min(1, dt * 8);
  }
  updateTrails(dt); updateDecals(dt); updateShocks(dt);
  const cue = player.userData.cue; cue.visible = S.state !== 'menu';
  cue.position.set(p.x, groundAt(p.x, p.z, p.y + 0.1) + 0.08, p.z);
  cue.material.opacity = 0.55 + 0.2 * Math.sin(S.t * 5); cue.scale.setScalar(0.95 + (S.beat || 0) * 0.07);
  // coffres
  for (const c of S.chests) if (!c.open) c.mesh.children[1].material.uniforms.uCore.value = 0.5 + 0.3 * Math.sin(t * 4 + c.x);
}
const tmpC2 = new THREE.Color();
function lerpAngle(a, b, k) { let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return a + d * k; }

let camY = 0, camDist = 8.5;
function updateCamera(dt) {
  const p = S.p, c = S.cam;
  const tx = p.x, ty = p.y + 1.8, tz = p.z;
  const Z = 8.5 * zoomK(); let dist = Z;   // zoom : molette, +/−, pincement à deux doigts (mémorisé)
  // on longe le segment joueur → caméra : au premier obstacle traversé, la caméra se place juste devant
  const dx = Math.sin(c.yaw) * Math.cos(c.pitch), dy = Math.sin(c.pitch), dz = Math.cos(c.yaw) * Math.cos(c.pitch);
  for (let k = 1; k <= 16; k++) {
    const d = Z * k / 16, sx = tx + dx * d, sy = ty + dy * d, sz = tz + dz * d;
    if (sy < terrainH(sx, sz) + 0.5 || S.obst.some(o => o.bot === undefined && sy < o.top + 0.3 && insideObs(o, sx, sz, 0.35))) { dist = Math.max(2.2, d - 0.8); break; }
  }
  camDist += (dist - camDist) * Math.min(1, dt * (dist < camDist ? 14 : 3));   // rapprochement vif, recul doux
  dist = camDist;
  let cx = tx + Math.sin(c.yaw) * Math.cos(c.pitch) * dist, cy = ty + Math.sin(c.pitch) * dist, cz = tz + Math.cos(c.yaw) * Math.cos(c.pitch) * dist;
  let gy = terrainH(cx, cz) + 0.6;
  for (const o of S.obst) if (o.bot === undefined && o.top + 0.6 > gy && insideObs(o, cx, cz, 0.4)) gy = o.top + 0.6;
  // plateformes flottantes entre la caméra et le joueur : seules leurs arêtes restent (vue « rayons X »)
  for (const o of S.obst) if (o.mesh) {
    let hide = false;
    for (let k = 0; k <= 10 && !hide; k++) { const f = k / 10, sx = tx + (cx - tx) * f, sy = ty + (cy - ty) * f, sz = tz + (cz - tz) * f; const m = 0.3 + f * f * 2.4; hide = sy > o.bot - 0.1 - m && sy < o.top + 0.1 + m && insideObs(o, sx, sz, m); }   // marge croissante vers la caméra : pas de dalle collée à l'objectif
    o.mesh.visible = !hide;
  }   // la caméra ne rentre pas dans les blocs
  camY += ((cy < gy ? gy : cy) - camY) * Math.min(1, dt * 10); cy = Math.max(camY, terrainH(cx, cz) + 0.4);
  // tremblement : amplitude au carré du trauma (les petits chocs restent discrets), bruit lisse de sinusoïdes
  const live = S.state === 'play', tr2 = S.trauma * S.trauma, T = performance.now() / 1000;
  const ox = tr2 * 0.35 * (Math.sin(T * 47) + Math.sin(T * 71 + 1.3)) * 0.5, oy = tr2 * 0.3 * (Math.sin(T * 53 + 2.1) + Math.sin(T * 89)) * 0.5, oz = tr2 * 0.35 * Math.sin(T * 61 + 4.2);
  camera.position.set(cx + ox, cy + oy, cz + oz);
  camera.lookAt(tx + ox * 0.6, ty + oy * 0.6, tz + oz * 0.6);
  if (tr2 > 0) camera.rotateZ(tr2 * 0.04 * Math.sin(T * 43 + 0.7));
  if (S.boss) {   // le boss planté devant la caméra devient translucide
    const b = S.boss, sx = tx - cx, sy = ty - cy, sz = tz - cz, sl = sx * sx + sy * sy + sz * sz || 1;
    const f = clamp(((b.x - cx) * sx + (b.y - cy) * sy + (b.z - cz) * sz) / sl, 0, 1);
    const q = (cx + sx * f - b.x) ** 2 + (cy + sy * f - b.y) ** 2 + (cz + sz * f - b.z) ** 2;
    const ghost = f < 0.85 && q < 4.2 * 4.2 || (b.x - cx) ** 2 + (b.y - cy) ** 2 + (b.z - cz) ** 2 < 8 * 8;   // devant, ou collé à l'objectif
    { const o = b.core; o.material.transparent = ghost; o.material.depthWrite = !ghost; o.material.uniforms.uAlpha.value = ghost ? 0.25 : 1; }
  }
  if (live) { S.trauma = Math.max(0, S.trauma - dt * 1.6); S.fovKick = Math.max(0, S.fovKick - dt * 14); }
  const over = Math.hypot(S.p.vx, S.p.vz) / (8.5 * S.stats.speed) - 1.1;   // la focale s'ouvre avec la vitesse
  S.fovSp = (S.fovSp || 0) + (clamp(over * 9, 0, 12) - (S.fovSp || 0)) * Math.min(1, dt * 4);
  const fov = 70 + S.fovKick + S.fovSp;
  if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
  scene.userData.sky.position.copy(camera.position);
}

function draw2D(dt) {
  const ctx = g2; ctx.clearRect(0, 0, W, H);
  const v = new V3();
  ctx.textAlign = 'center';
  // chiffres de dégâts : jamais sur le bandeau du HUD (barres, minuteur, boss, radar) ; ceux qui se chevauchent
  // sont décalés vers une place libre, et s'il n'y en a pas, le moins important n'est pas dessiné
  const placed = [];
  const free = (x0, y0, x1, y1) => !placed.some(q => x0 < q[2] && x1 > q[0] && y0 < q[3] && y1 > q[1]) && !hudRects.some(q => x0 < q[2] && x1 > q[0] && y0 < q[3] && y1 > q[1]);
  for (let i = S.dmgNums.length - 1; i >= 0; i--) {
    const d = S.dmgNums[i]; d.t += dt;
    if (d.t > 0.8) { S.dmgNums.splice(i, 1); continue; }
    v.set(d.x + d.ox, d.y + d.t * 1.8, d.z).project(camera);
    if (v.z > 1) continue;
    const x = (v.x * 0.5 + 0.5) * W; let y = (-v.y * 0.5 + 0.5) * H;
    if (y < hudTop) continue;
    const fs = Math.round((d.crit ? 20 : typeof d.v === 'number' && d.v >= 100 ? 17 : 14) * (META.big ? 1.3 : 1) * (d.crit && d.t < 0.12 ? 1.7 - d.t / 0.12 * 0.7 : 1));   // un crit naît gros puis se tasse
    ctx.font = `900 ${fs}px system-ui,sans-serif`;
    const hw = ctx.measureText(d.v).width / 2 + 2;
    let ok = false;
    for (const off of [0, -fs, fs, -2 * fs]) { if (free(x - hw, y + off - fs, x + hw, y + off + 2) && y + off >= hudTop) { y += off; ok = true; break; } }
    if (!ok) continue;
    placed.push([x - hw, y - fs, x + hw, y + 2]);
    ctx.globalAlpha = 1 - Math.max(0, d.t - 0.5) / 0.3;
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.strokeText(d.v, x, y);
    ctx.fillStyle = d.col || (d.crit ? '#ffd84d' : '#ffffff'); ctx.fillText(d.v, x, y);
  }
  ctx.globalAlpha = 1;
  // barres de vie des élites
  for (const e of S.enemies) {
    if (!e.elite) continue;
    v.set(e.x, e.y + e.size * 1.3, e.z).project(camera); if (v.z > 1) continue;
    const x = (v.x * 0.5 + 0.5) * W, y = (-v.y * 0.5 + 0.5) * H;
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x - 30, y, 60, 6); ctx.fillStyle = '#ffc94d'; ctx.fillRect(x - 30, y, 60 * e.hp / e.max, 6);
  }
  // radar (plus petit sur téléphone en paysage ; sur écran tactile, redessiné à ~15 Hz dans un canevas à part)
  const R = radarR(), cx = W - R - 14, cy = R + 24;
  if (TOUCH) {
    radarT -= dt;
    if (radarT <= 0 || radarC.width !== Math.ceil((2 * R + 4) * DPR2)) { radarT = 1 / 15; drawRadar(radarG, R, R + 2, R + 2, true); }
    ctx.drawImage(radarC, cx - R - 2, cy - R - 2, 2 * R + 4, 2 * R + 4);
  } else drawRadar(ctx, R, cx, cy, false);
  drawHitDirs(ctx, dt); drawCaps(ctx, dt);
  drawVignette(ctx);
}
const radarR = () => H <= 500 && W > H ? 50 : Math.min(70, W * 0.12);
let radarT = 0, DPR2 = 1;
const radarC = document.createElement('canvas'), radarG = radarC.getContext('2d');
function drawRadar(ctx, R, cx, cy, own) {
  if (own) { const px = Math.ceil((2 * R + 4) * DPR2); if (radarC.width !== px) { radarC.width = radarC.height = px; } ctx.setTransform(DPR2, 0, 0, DPR2, 0, 0); ctx.clearRect(0, 0, 2 * R + 4, 2 * R + 4); }
  ctx.fillStyle = 'rgba(10,2,25,.6)'; ctx.strokeStyle = 'rgba(255,61,240,.6)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill(); ctx.stroke();
  const sc = R / 60, yaw = S.cam.yaw, cs = Math.cos(yaw), sn = Math.sin(yaw);
  const dot = (wx, wz, col, r) => {
    let dx = wx - S.p.x, dz = wz - S.p.z;
    const rx = dx * cs - dz * sn, rz = dx * sn + dz * cs;
    let px = rx * sc, pz = rz * sc; const l = Math.hypot(px, pz);
    if (l > R - 4) { px *= (R - 4) / l; pz *= (R - 4) / l; }
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx + px, cy + pz, r, 0, TAU); ctx.fill();
  };
  for (const e of S.enemies) if (Math.abs(e.x - S.p.x) < 60 && Math.abs(e.z - S.p.z) < 60) dot(e.x, e.z, e.elite ? '#ffc94d' : 'rgba(255,61,120,.7)', e.elite ? 3 : 1.3);
  for (const d of S.pads || []) dot(d.x, d.z, 'rgba(124,255,138,.55)', 2.2);
  for (const k of S.keys || []) if (!k.got) dot(k.x, k.z, '#7ff6ff', 3.2);
  for (const r of S.rifts || []) dot(r.x, r.z, '#b98bff', 4);
  for (const c of S.chests) if (!c.open && (c.seen || c.free)) dot(c.x, c.z, '#ffd84d', 3);
  for (const s of S.shrines) if (!s.used && s.seen) dot(s.x, s.z, SHRINES[s.kind].css, 3.5);
  if (S.boss) dot(S.boss.x, S.boss.z, '#ff2d55', 6);
  if (S.portal) dot(S.portal.x, S.portal.z, '#27e0ff', 6);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(cx, cy - 6); ctx.lineTo(cx - 4, cy + 4); ctx.lineTo(cx + 4, cy + 4); ctx.fill();
}
// angle à l'écran (0 = droite, −π/2 = devant) d'un point du monde vu depuis le joueur, comme sur le radar
function scrAng(wx, wz) { const dx = wx - S.p.x, dz = wz - S.p.z, cs = Math.cos(S.cam.yaw), sn = Math.sin(S.cam.yaw); return Math.atan2(dx * sn + dz * cs, dx * cs - dz * sn); }
// d'où vient le coup : un chevron rouge autour du héros, tourné vers la source (0,9 s)
function drawHitDirs(ctx, dt) {
  if (!S.hitDirs || !S.hitDirs.length) return;
  const v = new V3(S.p.x, S.p.y + 0.9, S.p.z).project(camera);
  const px = (v.x * 0.5 + 0.5) * W, py = (-v.y * 0.5 + 0.5) * H, R = Math.min(W, H) * 0.24;
  for (let i = S.hitDirs.length - 1; i >= 0; i--) {
    const h = S.hitDirs[i]; h.t += dt;
    if (h.t > 0.9) { S.hitDirs.splice(i, 1); continue; }
    const a = scrAng(h.x, h.z), al = 1 - h.t / 0.9, r = R + h.t * 10;
    ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.globalAlpha = al;
    ctx.beginPath(); ctx.arc(0, 0, r, -0.38, 0.38); ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(11,6,18,.75)'; ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = '#ff2d55'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r + 16, 0); ctx.lineTo(r + 3, -10); ctx.lineTo(r + 3, 10); ctx.closePath();
    ctx.fillStyle = '#ff2d55'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
// sous-titres des dangers (réglage) : la menace, en texte, avec une flèche vers elle ; 1,5 s chacun, 3 au plus
const capLast = {};
function cap(kind, o) {
  if (!META.subs || !S) return;
  const now = S.t; if (capLast[kind] !== undefined && now - capLast[kind] < 1.5 && now >= capLast[kind]) return; capLast[kind] = now;
  S.caps = (S.caps || []).filter(c => c.kind !== kind); S.caps.push({ kind, o, x: o.x, z: o.z, t: 0 }); if (S.caps.length > 3) S.caps.shift();
}
function drawCaps(ctx, dt) {
  if (!S.caps || !S.caps.length) return;
  const land = H <= 500 && W > H, big = META.big ? 1.25 : 1, fs = Math.round((land ? 13 : 15) * big), lh = fs + 14;
  // téléphone en portrait : au centre, au-dessus de la plaque de vie ; ailleurs : colonne de gauche, sous les armes (jamais sur l'invite du bas)
  const left = !TOUCH || land, y0 = left ? H * (land ? 0.42 : 0.5) : H - 300;
  ctx.font = `800 italic ${fs}px 'SH Label','Arial Narrow',system-ui,sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  for (let i = S.caps.length - 1; i >= 0; i--) if ((S.caps[i].t += dt) > 1.6) S.caps.splice(i, 1);
  S.caps.forEach((c, i) => {
    if (c.o && c.o.hp !== undefined && c.o.hp > 0) { c.x = c.o.x; c.z = c.o.z; }   // la flèche suit la menace
    const txt = tr('nb.cap.' + c.kind), tw = ctx.measureText(txt).width, w = tw + fs * 2.2 + 14, y = y0 - (S.caps.length - 1 - i) * (lh + 4);
    const x = left ? 14 : W / 2 - w / 2;
    ctx.globalAlpha = Math.min(1, (1.6 - c.t) / 0.3);
    ctx.fillStyle = 'rgba(11,6,18,.82)'; ctx.fillRect(x, y - lh / 2, w, lh);
    ctx.lineWidth = 2; ctx.strokeStyle = c.kind === 'boss' ? '#ff2d55' : '#ffe04d'; ctx.strokeRect(x, y - lh / 2, w, lh);
    ctx.save(); ctx.translate(x + fs * 0.9 + 4, y); ctx.rotate(scrAng(c.x, c.z));
    ctx.beginPath(); ctx.moveTo(fs * 0.6, 0); ctx.lineTo(-fs * 0.4, -fs * 0.42); ctx.lineTo(-fs * 0.18, 0); ctx.lineTo(-fs * 0.4, fs * 0.42); ctx.closePath();
    ctx.fillStyle = ctx.strokeStyle; ctx.fill(); ctx.restore();
    ctx.fillStyle = '#fff'; ctx.fillText(txt, x + fs * 1.9 + 6, y + 1);
  });
  ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
}
function drawVignette(ctx) {
  // vignette de dégâts
  if (S.hurtFlash > 0 || S.p.hp < S.stats.hp * 0.3) {
    const c = calm(), a = Math.max(S.hurtFlash * (c ? 0.25 : 0.55), S.p.hp < S.stats.hp * 0.3 ? 0.18 + (c ? 0 : 0.1 * Math.sin(S.t * 6)) : 0);   // calme : pas de pulsation, éclat de dégâts adouci
    const gr = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7);
    gr.addColorStop(0, 'rgba(255,0,60,0)'); gr.addColorStop(1, `rgba(255,0,60,${a})`);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  }
}

let hudT = 0, hudTop = 0, hudRects = [];
// zones du HUD où aucun chiffre de dégâts ne doit se poser (coordonnées du canevas 2D)
function measureHud() {
  const r0 = $('nb-root').getBoundingClientRect(), rel = e => { const r = e.getBoundingClientRect(); return [r.left - r0.left - 4, r.top - r0.top - 4, r.right - r0.left + 4, r.bottom - r0.top + 4]; };
  const tm = rel($('nb-timer'));
  hudTop = tm[3];
  hudRects = [rel(document.querySelector('#nb-hud .nb-tl')), tm];
  if (S.boss) { const b = rel($('nb-boss')); hudTop = Math.max(hudTop, b[3]); hudRects.push(b); }
  const R = radarR(); hudRects.push([W - 2 * R - 18, 0, W, 2 * R + 30]);
}
function updateHUD(dt) {
  $('nb-root').classList.toggle('bossing', !!S.boss);   // les annonces passent sous la barre du boss
  hudT -= dt; if (hudT > 0) return; hudT = 0.1;
  measureHud();
  $('nb-xpbar').style.width = (S.xp / S.need * 100) + '%';
  $('nb-level').innerHTML = `LV<b>${S.level}</b>`;
  $('nb-stage').textContent = tr('nb.stageTag', { s: S.stage + 1 }) + (S.heat ? ' · 🔥' + S.heat : '') + (S.daily ? ' · ' + tr('nb.dTag') : '');
  const hpf = Math.max(0, S.p.hp / S.stats.hp);
  $('nb-hpbar').style.width = (hpf * 100) + '%'; $('nb-plate').classList.toggle('low', hpf < 0.3);
  $('nb-hptext').textContent = Math.max(0, Math.min(Math.ceil(S.p.hp), Math.round(S.stats.hp))); $('nb-hpmax').textContent = Math.round(S.stats.hp);
  $('nb-gold').textContent = num(S.gold); $('nb-kills').textContent = num(S.kills); $('nb-keys').textContent = `${S.keysGot || 0}/3`;
  { const n = pd('fuzz') + pd('boost') + pd('echo') + pd('drive') + (S.greed || 0), el = $('nb-gain'); if (el) { el.classList.toggle('hidden', !n); el.querySelector('b').textContent = '+' + n; } }
  const tm = $('nb-timer');
  const tt = Math.abs(S.time), mm = Math.floor(tt / 60), ss = Math.floor(tt % 60);
  if (S.endless) { const o = Math.floor(S.t - S.endless.t0); tm.textContent = `∞ ${Math.floor(o / 60)}:${String(o % 60).padStart(2, '0')}`; }
  else tm.textContent = (S.time < 0 ? '+' : '') + mm + ':' + String(ss).padStart(2, '0');
  tm.classList.toggle('boss', S.time < 0);
  // intensité musicale : monte avec la minute de difficulté, la foule proche et le boss
  let close = 0; for (const e of S.enemies) if (Math.abs(e.x - S.p.x) < 12 && Math.abs(e.z - S.p.z) < 12) close++;
  music.setLevel(S.boss || S.time < 0 ? 3 : Math.min(3, Math.floor(diffMin() / 2.5) + (close > 18 ? 1 : 0) + (S.t > 15 ? 1 : 0)));
}
function renderWeaponsHud() {
  // deux rangées d'emplacements (pleins / vides numérotés) : on voit d'un coup d'œil ce qu'il reste à remplir ; les objets à part
  const fill = (box, list, n, f) => { box.innerHTML = ''; for (let i = 0; i < n; i++) { const d = document.createElement('div'); if (list[i]) f(d, list[i]); else { d.className = 'e'; d.innerHTML = `<span>${i + 1}</span>`; } box.appendChild(d); } };
  fill($('nb-weapons'), S.weapons, W_SLOTS, (d, w) => { d.innerHTML = `<span>${wIc(w)}</span><small>${w.lvl}</small>`; d.title = tr('nb.tipLvl', { name: wName(w), n: w.lvl }); if (w.evo) d.className = 'evo'; else if (S.tomes.some(t => t.id === EVOS[w.id].tome)) d.className = 'pair'; });
  fill($('nb-tomes'), S.tomes, T_SLOTS, (d, t) => { d.innerHTML = `<span>${TOMES[t.id].ic}</span><small>${t.lvl}</small>`; d.title = tr('nb.tipLvl', { name: TOMES[t.id].name, n: t.lvl }); if (S.weapons.some(w => !w.evo && EVOS[w.id].tome === t.id)) d.className = 'pair'; });
  $('nb-wn').textContent = `${S.weapons.length}/${W_SLOTS}`; $('nb-tn').textContent = `${S.tomes.length}/${T_SLOTS}`;
  const ib = $('nb-items'); ib.innerHTML = '';
  Object.entries(S.items).forEach(([id, n]) => { const it = ITEMS.find(i => i.id === id); const d = document.createElement('div'); d.innerHTML = `${it.ic}<small>${n > 1 ? n : ''}</small>`; d.title = `${it.name} — ${it.desc}`; d.style.setProperty('--r', RAR[it.r].col); ib.appendChild(d); });
}

// résolution dynamique (écrans tactiles seulement) : moyenne des images sur ~1 s, un cran de 0,125 à la fois entre 0,75 et 1
function dynRes(raw) {
  if (raw > 0.25) return;   // onglet en arrière-plan, pause de l'appli : ne compte pas
  DR.acc += raw; DR.n++;
  if (DR.acc < 1) return;
  const avg = DR.acc / DR.n, top = qCap(); DR.acc = 0; DR.n = 0;
  let pr = DR.pr;
  if (avg > 1 / 45) pr = Math.max(qual() === 'low' ? 0.75 : Math.min(1, top), pr - 0.125); else if (avg < 1 / 57) pr = Math.min(top, pr + 0.125);
  if (pr !== DR.pr) { DR.pr = pr; renderer.setPixelRatio(pr); renderer.setSize(W, H, false); }
}
// ============================================================ manette (Gamepad API : Xbox, PlayStation, Steam Deck…)
// stick gauche : courir · stick droit : caméra · A sauter · B glisser · X interagir · Start pause ;
// choix de niveau : croix / stick pour choisir la carte, A pour la prendre, Y pour relancer ; menus : A / B.
const PAD = { prev: [], sel: 0, moving: false, lx: 0, known: false };
function pollPad(dt) {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const gp = [...pads].find(p => p && p.connected && p.mapping === 'standard') || [...pads].find(p => p && p.connected);
  if (!gp) return;
  if (!PAD.known) { PAD.known = true; msg(tr('nb.padOn'), 2.5, '#7ff6ff'); if (!S || S.state === 'menu') renderMenu(); }
  const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed), hit = i => b(i) && !PAD.prev[i];
  const ax = i => { const v = gp.axes[i] || 0; return Math.abs(v) < 0.18 ? 0 : (v - Math.sign(v) * 0.18) / 0.82; };
  const st = S ? S.state : 'menu';
  if ((st === 'play' || st === 'levelup') && PAD.ov) { PAD.ov = null; padFocus(null); }   // on quitte les menus : focus effacé
  if (st === 'play') {
    const lx = ax(0), ly = ax(1);
    if (lx || ly) { S_touch.joy = { x: lx, y: ly }; PAD.moving = true; } else if (PAD.moving) { S_touch.joy = { x: 0, y: 0 }; PAD.moving = false; }
    const rx = ax(2), ry = ax(3), k = 2.8 * dt * (META.sens || 1);
    if (rx || ry) { S.cam.yaw -= rx * k; S.cam.pitch = clamp(S.cam.pitch + ry * k * 0.6 * invY(), -0.35, 1.25); }
    if (hit(0)) jump();
    if (hit(1)) slide();
    if (hit(2)) interact();
    if (hit(9)) pause();
  } else {
    if (PAD.moving) { S_touch.joy = { x: 0, y: 0 }; PAD.moving = false; }
    if (st === 'levelup') {
      const lx = ax(0), step = hit(14) || (lx < -0.6 && PAD.lx >= -0.6) ? -1 : hit(15) || (lx > 0.6 && PAD.lx <= 0.6) ? 1 : 0;
      PAD.lx = lx;
      if (step) { PAD.sel = (PAD.sel + step + curChoices.length) % curChoices.length; padMark(); }
      if (hit(0) && curChoices[PAD.sel]) pickUI(PAD.sel);
      if (hit(3)) { reroll(); padMark(); }
      if (hit(1)) leaveShop();
      if (hit(2)) toggleBanish();
      if (hit(8)) skipLevel();
    } else {
      // menus (accueil, quêtes, pause, fin, seconde chance) : croix ou stick gauche pour se déplacer, A pour valider, B pour revenir
      const ov = padOverlay();
      if (!ov) PAD.ov = null;
      if (ov) {
        if (st === 'pause' && hit(9)) resume();
        else if (st === 'menu' && ov.id === 'nb-menu' && hit(9)) $('nb-start').click();
        else if (st === 'end' && hit(3) && !$('nb-endless').classList.contains('hidden')) $('nb-endless').click();
        else padMenu(ov, gp, b, hit, ax, dt);
      }
    }
  }
  PAD.prev = gp.buttons.map(x => x.pressed);
}
// ---- navigation des menus à la manette (focus spatial dans l'écran ouvert)
const PAD_OV = ['pt-lb', 'bq-settings', 'nb-second', 'nb-quests', 'nb-pause', 'nb-end', 'nb-menu'];   // pt-lb : classement Steam (version PC) ; bq-settings : réglages de l'appli
const PAD_DEF = { 'pt-lb': 'pt-lbclose', 'bq-settings': 'bq-close', 'nb-second': 'nb-secondyes', 'nb-quests': 'nb-qclose', 'nb-pause': 'nb-resume', 'nb-end': 'nb-replay', 'nb-menu': 'nb-start' };
function padOverlay() { for (const id of PAD_OV) { const o = $(id); if (o && !o.classList.contains('hidden')) return o; } return null; }
function padItems(ov) { return [...ov.querySelectorAll(ov.id === 'bq-settings' ? 'button, input, select' : 'button, input')].filter(e => !e.disabled && e.offsetParent !== null && e.getClientRects().length); }
const rc = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
function padFocus(e) {
  document.querySelectorAll('#nb-root .nb-pf, #pt-lb .nb-pf, #bq-settings .nb-pf').forEach(x => x.classList.remove('nb-pf'));
  PAD.foc = e; if (!e) return;
  e.classList.add('nb-pf');
  try { e.focus({ preventScroll: true }); } catch (x) {}
  e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); PAD.fc = rc(e);
}
function padMenu(ov, gp, b, hit, ax, dt) {
  const items = padItems(ov);
  if (!items.length) return;
  // écran qui change, ou bouton reconstruit (menu redessiné après un clic) : on reprend au plus près
  if (PAD.ov !== ov) { PAD.ov = ov; padFocus($(PAD_DEF[ov.id]) && items.includes($(PAD_DEF[ov.id])) ? $(PAD_DEF[ov.id]) : items[0]); }
  else if (!PAD.foc || !PAD.foc.isConnected || !items.includes(PAD.foc)) {
    const c = PAD.fc || { x: 0, y: 0 }; let best = items[0], bd = 1e9;
    for (const e of items) { const q = rc(e), d = Math.hypot(q.x - c.x, q.y - c.y); if (d < bd) { bd = d; best = e; } }
    padFocus(PAD.fi >= 0 && items.length === PAD.fn ? items[PAD.fi] : best); PAD.fi = -1;   // même place après un menu redessiné
  } else if (!PAD.foc.classList.contains('nb-pf')) padFocus(PAD.foc);
  const lx = ax(0), ly = ax(1);
  const dir = b(12) || ly < -0.6 ? 'u' : b(13) || ly > 0.6 ? 'd' : b(14) || lx < -0.6 ? 'l' : b(15) || lx > 0.6 ? 'r' : '';
  let go = false;
  if (dir !== PAD.dir) { PAD.dir = dir; PAD.rep = 0.4; go = !!dir; }
  else if (dir) { PAD.rep -= dt; if (PAD.rep <= 0) { PAD.rep = 0.13; go = true; } }
  const f = PAD.foc;
  if (go) {
    if (f.type === 'range' && (dir === 'l' || dir === 'r')) {   // curseur : gauche / droite changent la valeur
      const st = +f.step || 0.1; f.value = clamp(+f.value + (dir === 'r' ? st : -st), +f.min, +f.max); f.dispatchEvent(new Event('input'));
    } else {
      const c = rc(f); let best = null, bs = 1e9;
      for (const e of items) {
        if (e === f) continue;
        const q = rc(e), dx = q.x - c.x, dy = q.y - c.y;
        const main = dir === 'u' ? -dy : dir === 'd' ? dy : dir === 'l' ? -dx : dx, side = dir === 'u' || dir === 'd' ? Math.abs(dx) : Math.abs(dy);
        if (main < 6) continue;
        const sc = dir === 'u' || dir === 'd' ? main * 2 + side : main + side * 3; if (sc < bs) { bs = sc; best = e; }   // haut/bas : la rangée la plus proche d'abord
      }
      if (best) { padFocus(best); sfx('xp', 0.7); }
    }
  }
  if (hit(0) && f.type !== 'range') { PAD.fc = rc(f); PAD.fi = items.indexOf(f); PAD.fn = items.length; if (f.tagName === 'SELECT') { f.selectedIndex = (f.selectedIndex + 1) % f.options.length; f.dispatchEvent(new Event('change')); } else f.click(); }
  if (hit(1)) { const back = [...ov.querySelectorAll('[data-back], #bq-close')].find(e => e.offsetParent !== null); if (back) back.click(); }
}
function padMark() { document.querySelectorAll('#nb-choices .nb-choice').forEach((c, i) => c.classList.toggle('pad', PAD.known && i === PAD.sel)); }
window.addEventListener('gamepadconnected', () => { PAD.known = false; });

function frame() {
  if (!active) return;
  rafId = requestAnimationFrame(frame);
  const raw = clock.getDelta(), dt = Math.min(0.05, raw);
  pollPad(dt);
  const T = performance.now() / 1000;
  if (TOUCH && S && S.state === 'play') dynRes(raw);
  skyMat.uniforms.uTime.value = T; groundMat.uniforms.uTime.value = T; scene.userData.wallMat.uniforms.uTime.value = T;
  let frozen = false;
  if (S && S.state === 'play' && S.hitstop > 0) { S.hitstop = Math.max(0, S.hitstop - raw); frozen = true; }   // gel d'image : le monde s'arrête un instant
  else if (S && S.state === 'play') {
    // sous-pas pour garder une physique stable
    const steps = dt > 0.034 ? 2 : 1;
    for (let i = 0; i < steps && S.state === 'play'; i++) update(dt / steps);
  }
  if (S && S.state !== 'menu') {
    syncMeshes(S.state === 'play' && !frozen ? dt : 0);
    updateCamera(dt);
    if (S.state === 'play') updateHUD(dt);
    draw2D(S.state === 'play' ? dt : 0);
  } else {
    // menu : caméra qui tourne au-dessus de la grille
    camera.position.set(Math.sin(T * 0.1) * 40, 14, Math.cos(T * 0.1) * 40); camera.lookAt(0, 0, 0);
    if (camera.fov !== 70) { camera.fov = 70; camera.updateProjectionMatrix(); }
    scene.userData.sky.position.copy(camera.position);
    if (g2) g2.clearRect(0, 0, W, H);
  }
  // budget lumineux : quand particules, rayons et traînées s'empilent (fin de run, boss), le halo et les étincelles
  // baissent d'eux-mêmes — sinon tout finit en blanc (retour de partie : un boss restait blanc en permanence)
  if (S && partSys) {
    const load = partSys.list.length / 900 + (S.beamVis ? S.beamVis.length * 0.08 : 0) + (S.enemies ? S.enemies.length / 700 : 0);
    const k = Math.max(0.4, Math.min(calm() ? 0.6 : 1, 1.15 - load * 0.45));   // « réduire les flashs » : halo et étincelles plafonnés
    S.glowK = (S.glowK ?? 1) + (k - (S.glowK ?? 1)) * 0.05;
    partSys.pts.material.uniforms.uGain.value = 0.55 + 0.45 * S.glowK;
    CU.uGlowK.value = 0.6 + 0.4 * S.glowK;
    if (FX.bloom) { FX.bloom.strength = 0.55 * S.glowK; FX.bloom.threshold = 0.82 + (1 - S.glowK) * 0.25; }
  }
  if (FX.composer && META.glow !== false && S && S.state !== 'menu') FX.composer.render(); else renderer.render(scene, camera);
}

// ============================================================ états / écrans
// listes déroulantes de la pause → boutons segmentés dans le style « flyer » (le <select> reste la source de vérité)
function segSelects() {
  document.querySelectorAll('#nb-pause select').forEach(sel => {
    let seg = sel.nextElementSibling; if (!seg || !seg.classList.contains('nb-seg')) { seg = document.createElement('div'); seg.className = 'nb-seg'; sel.after(seg); sel.classList.add('nb-hidesel'); }
    seg.innerHTML = '';
    [...sel.options].forEach(o => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o.textContent; b.classList.toggle('on', o.value === sel.value); b.onclick = () => { sel.value = o.value; sel.dispatchEvent(new Event('change')); segSelects(); }; seg.appendChild(b); });
  });
}
function pause() {
  if (!S || S.state !== 'play') return;
  S.state = 'pause';
  renderBuild();
  $('nb-pause').classList.remove('hidden');
  $('nb-music').checked = window.PT_MUSIC !== false;
  $('nb-nums').value = META.nums || 'merge';
  $('nb-autolvl').value = META.autoLvl ? '1' : '';
  $('nb-shake').checked = META.shake !== false;
  $('nb-glow').checked = META.glow !== false;
  $('nb-calm').checked = calm(); $('nb-vib').checked = META.vib !== false; $('nb-invy').checked = !!META.invY; $('nb-big').checked = !!META.big; $('nb-subs').checked = !!META.subs; $('nb-autopause').checked = META.autoPause !== false;
  $('nb-quality').value = qual();
  segSelects();
  music.stop(0.3);
  if (document.pointerLockElement) document.exitPointerLock();
}
function renderBuild() {
  // la pause en « fiche de tournée » : armes en dalles (niveau en gros chiffres, piste vers l'évolution), tomes en tuiles, objets en jetons
  const b = $('nb-build');
  const lv = n => `<em>${tr('nb.lvShort', { n })}</em>`;
  const evoBar = w => `<i class="nb-bprog"><u style="width:${Math.min(100, w.lvl / EVO_LVL * 100).toFixed(0)}%"></u></i>`;
  const ws = S.weapons.map(w => `<span class="nb-bt${w.evo ? ' evo' : ''}"><span class="ic">${wIc(w)}</span><b>${wName(w)}</b>${lv(w.lvl)}${w.evo ? '<small class="nb-evo">★</small>' : evoBar(w) + `<small class="nb-evo">${tr('nb.evoHint', { n: EVO_LVL, tome: `${TOMES[EVOS[w.id].tome].ic} ${TOMES[EVOS[w.id].tome].name}` }).replace(/^—\s*/, '')}</small>`}</span>`).join('');
  const ts = S.tomes.map(t => `<span class="nb-bt t"><span class="ic">${TOMES[t.id].ic}</span><b>${TOMES[t.id].name}</b>${lv(t.lvl)}</span>`).join('');
  const its = Object.entries(S.items).map(([id, n]) => { const it = ITEMS.find(i => i.id === id); return `<span class="nb-bi" title="${it.desc}">${it.ic} ${it.name}${n > 1 ? ' <em>×' + n + '</em>' : ''}</span>`; }).join('');
  const sec = (k, body, cls = '') => body ? `<div class="nb-bsec${cls}"><h4>${tr(k)}</h4><div class="nb-bgrid">${body}</div></div>` : '';
  b.innerHTML = sec('nb.slotW', ws) + sec('nb.slotT', ts, ' t') + sec('nb.srcItems', its, ' it') + statsHTML();
}
// le doigt qui vient d'ouvrir la pause relâche un « click » sur ce qui est dessous (Reprendre / Abandonner en paysage) : ignoré 0,4 s
let pauseTapT = -1e9;
$('nb-pause').addEventListener('click', e => { if (performance.now() - pauseTapT < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
function resume() { if (!S || S.state !== 'pause') return; $('nb-pause').classList.add('hidden'); S.state = 'play'; clock.getDelta(); lockPointer(); if (window.PT_MUSIC !== false) music.start(S.stage); }
function endRun(win) {
  if (S.state === 'end') return;
  const E = S.endless;   // prolongation après la victoire : on ne compte que ce qui s'y est passé
  if (E) win = true;
  S.state = 'end'; S.won = win;
  music.stop(1.5);
  if (document.pointerLockElement) document.exitPointerLock();
  const surv = Math.floor(S.t);
  const before = S.unl0 || CHARS.filter(unlocked).map(c => c.id);
  META.bestStage = Math.max(META.bestStage || 0, S.stage + 1);
  META.chestsTotal = (META.chestsTotal || 0) + S.chestsOpened - (E ? E.ch0 : 0); META.bombers = (META.bombers || 0) + (S.bomberK || 0); S.bomberK = 0;
  META.itemDmg = (META.itemDmg || 0) + Math.round((S.dmgBy.item || 0) - (E ? E.id0 : 0));
  META.totalKills += S.kills - (E ? E.k0 : 0); META.maxLevel = Math.max(META.maxLevel, S.level); META.bestTime = Math.max(META.bestTime, surv); META.bestKills = Math.max(META.bestKills, S.kills);
  if (win && !E) { META.wins++; META.winsBy = META.winsBy || {}; META.winsBy[S.ch.id] = (META.winsBy[S.ch.id] || 0) + 1; }
  let heatRec = false;
  if (win && !E && !S.daily) { META.heatWon = META.heatWon || {}; if ((S.heat || 0) > heatWon(S.ch.id)) { META.heatWon[S.ch.id] = S.heat || 0; heatRec = (S.heat || 0) > 0; } }
  let hr = null;
  if (unlocked(S.ch)) {   // expérience du héros ; la prolongation ne compte que ce qui s'y est passé
    const id = S.ch.id, g = hrGain(S.t - (E ? E.t0 : 0), S.kills - (E ? E.k0 : 0), E ? 0 : S.stage, win && !E), x0 = hrXp(id);
    META.hr = META.hr || {}; META.hr[id] = x0 + g; hr = { g, r0: hrRank(x0), r1: hrRank(x0 + g), x: x0 + g };
  }
  const cr = Math.max(0, runCredits(S) - (E ? E.cr0 : 0)); META.credits = (META.credits || 0) + cr;
  S.dailyRes = S.daily ? dailyEnd() : null;
  LB.submit('survival', surv);   // meilleure survie : toutes les runs, comme le record du menu (META.bestTime)
  window.ptEvent && window.ptEvent('nb_time', surv);
  saveMeta();
  let killedBy = !win && S.p.hp <= 0 && S.lastHurt ? S.lastHurt : null;
  if (killedBy && S.recentHurt) {   // la source qui a fait le plus de dégâts dans les 8 dernières secondes, pas seulement le dernier coup
    const sum = {}; for (const h of S.recentHurt) if (S.t - h.t <= 8) sum[h.src] = (sum[h.src] || 0) + h.d;
    killedBy = Object.keys(sum).sort((a, b) => sum[b] - sum[a])[0] || killedBy;
  }
  let ot = 0, otRec = false;
  if (E) { ot = Math.floor(S.t - E.t0); otRec = ot > (META.bestOT || 0); META.bestOT = Math.max(META.bestOT || 0, ot); saveMeta(); }
  checkQuests();
  S.endInfo = { hr, ot, otRec, surv, cr, newly: CHARS.filter(c => unlocked(c) && !before.includes(c.id)), killedBy, best: S.bestBefore > 0 && surv > S.bestBefore, heatRec, firstWin: win && !E && META.wins === 1 };
  renderEnd();
  $('nb-pause').classList.add('hidden');   // « Abandonner » depuis la pause : l'écran de fin la remplace
  $('nb-end').classList.remove('hidden');
  $('nb-hud').classList.add('hidden');
  ['nb-joy', 'nb-jumpbtn', 'nb-actbtn', 'nb-slidebtn', 'nb-pausebtn'].forEach(id => $(id).classList.add('hidden'));
  $('nb-prompt').classList.remove('show');
}
const KB = { wardenShot: 1, vent: 1, drone: 1, spike: 1, brute: 1, gunner: 1, charger: 1, splitter: 1, bomber: 1, blinker: 1, healer: 1, elite: 1, bullet: 1, eliteShot: 1, boss: 1, bossShot: 1, wave: 1 };
// récap des dégâts par arme (et par objets), en barres : ce qui a vraiment porté la run
function dmgByHTML() {
  const tot = Object.values(S.dmgBy).reduce((a, b) => a + b, 0); if (!tot) return '';
  const rows = Object.entries(S.dmgBy).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([k, v]) => {
    const w = S.weapons.find(x => x.id === k);
    const lab = w ? `${wIc(w)} ${wName(w)}` : WEAPONS[k] ? `${WEAPONS[k].ic} ${WEAPONS[k].name}` : `🎒 ${tr('nb.srcItems')}`;
    const pc = v / tot * 100;
    return `<div class="nb-db"><span>${lab}</span><i><u style="width:${pc.toFixed(1)}%"></u></i><b>${num(Math.round(v))} <small>${Math.round(pc)}%</small></b></div>`;
  }).join('');
  return `<div class="nb-dmgby"><h4>${tr('nb.dmgByT')}</h4>${rows}</div>`;
}
// feuille de stats (pause) : les valeurs actuelles, icônes des tomes, nom du tome en infobulle
function statsHTML() {
  const s = S.stats, pc = v => Math.round(v * 100);
  const L = [['power', `+${pc(s.dmg - 1)}%`], ['haste', pc(1 - s.cd) ? `−${pc(1 - s.cd)}%` : '0%'], ['crit', `${pc(s.crit)}% ×${dec(s.critMul)}`], ['area', `+${pc(s.area - 1)}%`], ['multi', `+${s.proj}`],
    ['agile', `+${pc(s.speed - 1)}%`], ['vital', Math.round(s.hp)], ['regen', `${dec(s.regen)}/s`], ['armor', `${pc(Math.min(0.75, s.armor))}%`], ['magnet', `+${pc(s.magnet - 1)}%`], ['luck', Math.round(s.luck)], ['wisdom', `+${pc(s.xp - 1)}%`], ['greed', `+${pc(s.gold)}%`], ['ruin', `+${pc(s.critMul - 2)}%`], ['shade', `${pc(s.dodge)}%`]];
  return `<div class="nb-stats"><h4>${tr('nb.statsT')}</h4>${L.map(([k, v]) => `<span title="${TOMES[k].name}">${TOMES[k].ic} <small>${tr('nb.sl.' + k)}</small> ${v}</span>`).join('')}</div>`;
}
function renderEnd() {
  paintLb();
  const { surv, cr, newly, killedBy, best, heatRec, firstWin, ot, otRec, hr } = S.endInfo;
  $('nb-share').classList.toggle('hidden', !(S.daily && S.dailyRes && !S.dailyRes.stale && (navigator.share || navigator.clipboard)));
  $('nb-endless').classList.toggle('hidden', !(S.won && !S.endless && !S.daily) || !!demo());
  // bandeau-affiche : portrait du héros et verdict sur une dalle inclinée (jaune pour une victoire, encre et rose sinon)
  const face = (portraits() || {})[S.ch.id];
  $('nb-endtitle').innerHTML = `<span class="nb-eslab${S.won ? ' win' : ''}" style="--c:${S.ch.col}">${face ? `<img class="nb-face" alt="" src="${face}">` : ''}<span>${S.endless ? tr('nb.otOver') : S.won ? tr('nb.victory') : tr('nb.dead')}</span></span>`;
  const row = (a, b) => `<div><span class="muted">${tr(a)}</span><b>${b}</b></div>`;
  const full = (txt, col) => `<div class="nb-efull" style="color:${col}">${txt}</div>`;
  const notes = (killedBy ? full(tr('nb.kb.' + (killedBy in KB ? killedBy : 'other')), '#ff7a95') : '')
    + (best ? full(tr('nb.newBest'), '#ffc94d') : '') + (heatRec ? full(tr('nb.heatRec', { n: S.heat }), '#ff8a4d') : '')
    + (firstWin ? full(tr('nb.heatUnlocked'), '#ff8a4d') : '')
    + ((S.gold || 0) >= 40 ? full(tr('nb.goldCr', { g: num(S.gold), c: num(Math.floor(S.gold / 40 * (1 + 0.25 * (S.heat || 0)))) }), '#ffc94d') : '');
  const bigNum = n => n >= 1e7 ? new Intl.NumberFormat(lang, { notation: 'compact', maximumFractionDigits: 1 }).format(n) : num(n);   // tuile de 130 px : au-delà de 7 chiffres, forme abrégée
  const big = (a, b) => `<div class="nb-ebig"><b>${b}</b><span>${tr(a)}</span></div>`;   // les quatre chiffres de la run, en gros, comme un flyer
  $('nb-endstats').innerHTML = `<div class="nb-ebigs">${big('nb.eTime', `${Math.floor(surv / 60)}:${String(surv % 60).padStart(2, '0')}`) + big('nb.eLevel', S.level) + big('nb.eKills', bigNum(S.kills)) + big('nb.eDmg', bigNum(S.dmgDealt))}</div>`
    + row('nb.eChests', S.chestsOpened) + row('nb.eChar', S.ch.name) + row('nb.eStage', (S.stage + 1) + ' / ' + (lastStage() + 1))
    + (S.heat ? row('nb.heat', '🔥 ' + S.heat) : '')
    + (S.dailyRes ? dailyEndHTML(S.dailyRes, row, full) : '')
    + (S.endless ? full(tr(otRec ? 'nb.otRec' : 'nb.otDone', { n: `${Math.floor(ot / 60)}:${String(ot % 60).padStart(2, '0')}` }), '#ff8a4d') : '')
    + (demo() ? demo().endHTML() : '') + notes + full(tr('nb.eCredits', { n: num(cr) }), '#7ff6ff')
    + (hr ? full(hr.r1 > hr.r0 ? tr('nb.hrUp', { name: S.ch.name, r: hr.r1 }) : tr('nb.hrGain', { n: num(hr.g), name: S.ch.name, r: hr.r1, next: hr.r1 >= HR_MAX ? '—' : num(hrNeed(hr.r1 + 1) - hr.x) }), S.ch.col) : '')
    + (S.questsNew || []).slice(0, 3).map(q => full(`🏆 ${questText(q)} — ${questReward(q)}`, '#ffc94d')).join('')
    + ((S.questsNew || []).length > 3 ? full(tr('nb.qMore', { n: S.questsNew.length - 3 }), '#ffc94d') : '')
    + (newly.length ? full(tr('nb.eUnlocked', { list: newly.map(c => c.name).join(', ') }), '#ffc94d') : '')
    + dmgByHTML();
  const dbl = $('nb-double');
  dbl.classList.toggle('hidden', !(cr > 0 && !S.doubled && MON.canReward()));
  dbl.textContent = tr('nb.double', { n: num(cr) });
}
$('nb-double').onclick = async () => {
  if (!S || S.doubled || !S.endInfo || S.doubling) return;
  const run = S; S.doubling = true;   // une vidéo à la fois (double toucher : deux vidéos, une récompense)
  const ok = await MON.reward('credits');
  run.doubling = false;
  if (!ok || run.doubled || S !== run) return;   // si une nouvelle run a démarré pendant la vidéo, rien n'est versé sur la mauvaise
  S.doubled = true; META.credits = (META.credits || 0) + S.endInfo.cr; S.endInfo.cr *= 2; saveMeta();
  renderEnd(); msg(tr('nb.doubled'), 2, '#7ff6ff'); sfx('chest');
};
$('nb-secondyes').onclick = () => secondChance(true);
$('nb-secondno').onclick = () => secondChance(false);
function toMenu() {
  music.stop(0.3);
  if (S) {
    S.rings.forEach(r => { if (r.mesh) { scene.remove(r.mesh); if (!r.hostile) r.mesh.material.dispose(); } });
    (S.pillars || []).forEach(q => { scene.remove(q.mesh); q.mesh.material.dispose(); }); S.pillars = [];
    clearFX();
    for (const k in meshes) meshes[k].count = 0;
    scene.userData.beams.forEach(g => g.visible = false);
    partSys.list.length = 0; scene.userData.lines.segs.length = 0;
    player.visible = false; player.userData.cue.visible = false;
    S.state = 'menu';
  }
  ['nb-end', 'nb-pause', 'nb-levelup', 'nb-second'].forEach(id => $(id).classList.add('hidden'));
  $('nb-hud').classList.add('hidden');
  renderMenu();
  if (g2) g2.clearRect(0, 0, W, H);
  $('nb-menu').classList.remove('hidden');
  $('nb-menu').querySelector('.card').scrollTop = 0;
}
function renderQuests() {
  const n = QUESTS.filter(q => questDone(q.id)).length;
  $('nb-qn').textContent = `${n}/${QUESTS.length}`;
  $('nb-qlist').innerHTML = QUESTS.slice().sort((a, b) => questDone(a.id) - questDone(b.id)).map(q => {
    const done = questDone(q.id), v = Math.min(q.goal, q.val(META) || 0);
    return `<div class="nb-q${done ? ' done' : ''}"><span class="ic">${done ? '✓' : q.ic}</span><span class="tx"><b>${questText(q)}</b><small>${questReward(q)}</small></span>`
      + `<span class="pr">${done ? '' : `<i><u style="width:${(v / q.goal * 100).toFixed(1)}%"></u></i>${num(Math.floor(v))} / ${num(q.goal)}`}</span></div>`;
  }).join('');
}
$('nb-questbtn').onclick = () => { renderQuests(); $('nb-quests').classList.remove('hidden'); };
$('nb-qclose').onclick = () => $('nb-quests').classList.add('hidden');
// portraits des personnages, rendus une fois depuis leur modèle 3D (cartes du menu ; verrouillé = silhouette)
let PORTRAITS = null;
function portraits() {
  if (PORTRAITS || !renderer || !player) return PORTRAITS;
  try {
    const H = player.userData.hero, N = 160, rt = new THREE.WebGLRenderTarget(N, N), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 30);
    cam.position.set(0.55, 1.85, -2.4); cam.lookAt(0, 1.55, 0);
    const par = H.root.parent; sc.add(H.root); H.root.position.set(0, 0, 0);
    H.play('Idle', 0); H.mixer.setTime(0.4); H.update(0, 0, 0.4);
    const prevC = renderer.getClearColor(new THREE.Color()), prevA = renderer.getClearAlpha(), px = new Uint8Array(N * N * 4);
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const cx = cv.getContext('2d'), img = cx.createImageData(N, N);
    renderer.setClearColor(0x000000, 0); PORTRAITS = {};
    CHARS.forEach((c, i) => {
      H.setChar(i, c.col, ACC2[c.id] || '#ff3df0');
      renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, N, N, px);
      for (let y = 0; y < N; y++) img.data.set(px.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4);   // la cible est à l'envers
      cx.putImageData(img, 0, 0); PORTRAITS[c.id] = cv.toDataURL();
    });
    renderer.setRenderTarget(null); renderer.setClearColor(prevC, prevA); rt.dispose();
    par.add(H.root);
  } catch (e) { PORTRAITS = {}; }
  return PORTRAITS;
}
// titre « lettres découpées » (affiche de Persona) : chaque lettre a sa police, son aplat et son inclinaison — tirage fixe
function ransomTitle() {
  const h = document.querySelector('#nb-menu h1.neon'); if (!h || h.dataset.rn) return;
  const txt = h.textContent.trim(); h.dataset.rn = 1; h.classList.add('nb-rn'); h.setAttribute('aria-label', txt); h.textContent = '';
  const ST = [['#fffdf6', '#0b0612', "'SH Display'"], ['#0b0612', '#fffdf6', "'SH Poster'"], ['#ff2fa8', '#fffdf6', "'SH Mono'"], ['#27e0ff', '#0b0612', "'SH Display'"], ['#fffdf6', '#ff2fa8', "'SH Poster'"], ['#ffe04d', '#0b0612', "'SH Mono'"]];
  // un mot ne se coupe jamais (sur téléphone, « SYNTH » puis « HORDE » en dessous, pas « HOR / DE »)
  let word = null;
  [...txt].forEach((ch, i) => {
    if (ch === ' ') { word = null; const sp = document.createElement('i'); sp.className = 'sp'; sp.setAttribute('aria-hidden', 'true'); h.appendChild(sp); return; }
    if (!word) { word = document.createElement('span'); word.className = 'w'; h.appendChild(word); }
    const e = document.createElement('i'); e.setAttribute('aria-hidden', 'true');
    const [bg, fg, ff] = ST[(i * 5 + 2) % ST.length], rot = ((i * 37) % 13) - 6, sz = 1 + (((i * 23) % 5) - 2) * 0.07;
    e.textContent = ch; e.style.cssText = `background:${bg};color:${fg};font-family:${ff},sans-serif;transform:rotate(${rot}deg);font-size:${sz}em`; word.appendChild(e);
  });
}
// carte « Défi du jour » du menu : héros imposé, modificateurs, record, série, sept derniers jours
const DM_IC = { glass: 'dm_glass', horde: 'h_kills', rich: 'h_gold', swift: 'st_speed', crit: 'st_crit', echo: 'm_elite', giants: 'dm_giants', float: 'dm_float' };
function renderDaily() {
  const D = dailyOf(), st = dailyState(), c = CHARS.find(x => x.id === D.ch), face = (portraits() || {})[c.id];
  const now = new Date(), left = Math.max(60, (864e5 - now.getTime() % 864e5) / 1000);   // jusqu'à minuit UTC : le prochain défi
  const days = []; for (let i = 6, k = D.key; i >= 0; i--) { days[i] = k; k = dayBefore(k); }
  const week = days.map(k => { const v = META.dHist && META.dHist[k]; return `<i class="${v ? 'on' : ''}${k === D.key ? ' today' : ''}" title="${k}${v ? ' · ' + num(v) : ''}"></i>`; }).join('');
  $('nb-dinfo').innerHTML = `<div class="nb-dhead">${icon('m_daily')}<b>${tr('nb.dTitle')}</b><span class="nb-ddate">${date(now, { day: 'numeric', month: 'short', timeZone: 'UTC' })}</span>`
    + `<span class="nb-dstreak${st.streak ? ' on' : ''}" title="${tr('nb.dStreakTip')}">${icon('m_streak')}${tr('nb.dStreak', { n: st.streak })}</span></div>`
    + `<div class="nb-dbody"><span class="nb-dhero" style="--c:${c.col}">${face ? `<img class="nb-face" alt="" src="${face}">` : ''}<b>${c.name}</b>${unlocked(c) ? '' : `<small>${tr('nb.dLent')}</small>`}</span>`
    + D.mods.map(k => `<span class="nb-dmod">${icon(DM_IC[k])}<span><b>${tr('nb.dm.' + k)}</b><small>${tr('nb.dmd.' + k)}</small></span></span>`).join('') + '</div>'
    + `<div class="nb-dfoot"><span>${st.tries ? tr('nb.dBest', { n: num(st.best) }) + ' · ' + tr('nb.dTries', { n: st.tries }) : tr('nb.dNone', { t: '1:30' })}</span>`
    + `<span class="nb-dweek" title="${tr('nb.dWeek')}">${week}</span><span class="muted">${tr('nb.dNext', { h: Math.floor(left / 3600), m: String(Math.floor(left % 3600 / 60)).padStart(2, '0') })}</span></div>`;
  $('nb-dplay').textContent = st.done ? tr('nb.dAgain') : tr('nb.dPlay', { n: num(dailyPrize((st.streak || 0) + 1)) });
}
function dailyEndHTML(r, row, full) {
  if (r.stale) return row('nb.dScore', num(r.score)) + full(tr('nb.dStale'), '#9a90b4');
  return row('nb.dScore', num(r.score))
    + (r.rec ? full(tr('nb.dRec', { n: num(r.score) }), '#ffc94d') : full(tr('nb.dBest', { n: num(r.best) }), '#7ff6ff'))
    + (r.prize ? full(tr('nb.dDone', { n: num(r.prize), s: r.streak }), '#7cff8a') : r.short ? full(tr('nb.dShort', { t: '1:30' }), '#ff8a4d') : '');
}
function renderMenu() {
  ransomTitle();
  checkQuests(); renderQuests();   // une sauvegarde ancienne peut déjà remplir des quêtes
  const sl = $('nb-slidebtn'); sl.classList.toggle('nb-long', sl.textContent.trim().length > 6);   // RUTSCHEN, BARRIDA… : police réduite
  document.querySelector('#nb-menu .nb-keys').innerHTML = tr(TOUCH ? 'nb.keysTouch' : 'nb.keys') + (PAD.known ? '<br>' + tr('nb.keysPad') + ' · ' + tr('nb.keysPadMenu') : '');
  const box = $('nb-chars'); box.innerHTML = '';
  if (!CHARS.find(c => c.id === META.sel && unlocked(c))) META.sel = 'glitch';
  CHARS.forEach(c => {
    const u = unlocked(c);
    const b = document.createElement('button'); b.className = 'nb-char' + (c.id === META.sel ? ' on' : '') + (u ? '' : ' lock');
    const hw = heatWon(c.id);
    const face = (portraits() || {})[c.id];
    b.innerHTML = `<b>${face ? `<img class="nb-face" alt="" src="${face}" style="--c:${c.col}">` : `<span class="sw" style="background:${c.col};box-shadow:0 0 10px ${c.col}"></span>`}${c.name}${u && hrRank(hrXp(c.id)) ? `<span class="nb-hrb" title="${tr('nb.hrTip', { r: hrRank(hrXp(c.id)) })}">★${hrRank(hrXp(c.id))}</span>` : ''}${hw >= 1 ? `<span class="nb-heatb" title="${tr('nb.heatBest', { n: hw })}">🔥${hw}</span>` : hw === 0 ? '<span class="nb-heatb">✓</span>' : ''}</b><p>${u ? c.desc : '🔒 ' + c.unlock.txt}</p>`;
    b.onclick = () => { if (!u) return; META.sel = c.id; saveMeta(); renderMenu(); };
    box.appendChild(b);
  });
  $('nb-meta').textContent = META.runs ? tr('nb.metaLine', { runs: num(META.runs), wins: num(META.wins), best: `${Math.floor(META.bestTime / 60)}:${String(META.bestTime % 60).padStart(2, '0')}`, lvl: META.maxLevel, kills: num(META.totalKills) }) : '';
  renderDaily(); paintLb();
  $('nb-sens').value = META.sens;
  $('nb-credits').textContent = num(META.credits || 0);
  $('nb-credits2').textContent = num(META.credits || 0);
  // Chaleur : visible après la première victoire
  const ha = heatAvail(), hb = $('nb-heat');
  hb.classList.toggle('hidden', !ha);
  if (ha) {
    META.heatSel = Math.min(META.heatSel || 0, ha);
    const box2 = $('nb-heatbtns'); box2.innerHTML = '';
    for (let h = 0; h <= ha; h++) {
      const k = document.createElement('button'); k.className = 'nb-hbtn' + (h === META.heatSel ? ' on' : ''); k.textContent = h ? '🔥' + h : '0';
      k.onclick = () => { META.heatSel = h; saveMeta(); renderMenu(); }; box2.appendChild(k);
    }
    $('nb-heatinfo').textContent = META.heatSel ? tr('nb.heatInfo', { hp: 25 * META.heatSel, dmg: 15 * META.heatSel, sp: 12 * META.heatSel, cr: 25 * META.heatSel }) : tr('nb.heatOff');
  }
  const sh = $('nb-shop'); sh.innerHTML = '';
  for (const it of SHOP) {
    const l = shopLvl(it.id), c = shopCost(it), max = l >= shopCap(it);
    const b = document.createElement('button');
    b.className = 'nb-sh ' + (max ? 'max' : (META.credits || 0) >= c ? 'can' : 'no');
    b.innerHTML = `<b>${it.ic} ${it.name} <span class="pips">${'■'.repeat(Math.min(l, it.max))}${'□'.repeat(Math.max(0, it.max - l))}${l >= it.max ? `<i class="x">${'■'.repeat(l - it.max)}${'□'.repeat(shopCap(it) - l)}</i>` : ''}</span></b><span class="cost">${max ? tr('nb.max') : '◈ ' + num(c)}</span>`
      + `<span class="muted">${max ? it.desc(l) : (l ? it.desc(l) + ' → ' : '') + it.desc(l + 1)}</span>`;
    b.onclick = () => { if (max || (META.credits || 0) < c) return; META.credits -= c; META.shop[it.id] = l + 1; saveMeta(); sfx('chest'); renderMenu(); };
    sh.appendChild(b);
  }
}

$('nb-start').onclick = () => { S = null; newRun(); clock.getDelta(); };
$('nb-dplay').onclick = () => { S = null; newRun(true); clock.getDelta(); };
document.querySelectorAll('#tab-bonk .nb-lbi').forEach(e => { e.outerHTML = icon('m_rank'); });
$('nb-lbdaily').onclick = () => LB.show('daily');
$('nb-lbmenu').onclick = () => LB.show(null);
$('nb-lbend').onclick = () => LB.show(S && S.daily ? 'daily' : 'survival');
// partage du défi du jour (texte seul, sans serveur) : score, temps, héros ; le lien du site ne part que du site
const siteLink = () => { const n = document.getElementById('nav'); return n && n.dataset.share ? '\n' + n.dataset.share : ''; };   // adresse portée par la page du site (absente d'une appli)
function shareText() {
  const r = S.dailyRes, surv = Math.floor(S.t), k = String(S.daily.key);
  const day = /^\d{8}$/.test(k) ? `${k.slice(0, 4)}-${k.slice(4, 6)}-${k.slice(6)}` : k;
  return tr('nb.shareTxt', { date: day, res: S.won ? '🏆' : '💀', score: num(r.best || r.score), time: `${Math.floor(surv / 60)}:${String(surv % 60).padStart(2, '0')}`, hero: S.ch.name })
    + siteLink();
}
$('nb-share').onclick = () => {
  if (!S || !S.dailyRes) return;
  const txt = shareText();
  if (navigator.share) navigator.share({ text: txt }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => window.ptToast && window.ptToast(tr('nb.shared')), () => {});
};
window.__nbShareText = () => S && S.dailyRes ? shareText() : '';
$('nb-shopjump').onclick = () => { const c = $('nb-menu').querySelector('.card'), h = document.querySelector('#nb-menu .nb-shop-h'); c.scrollTo({ top: c.scrollTop + h.getBoundingClientRect().top - c.getBoundingClientRect().top - 8, behavior: 'smooth' }); };
// entre deux runs : l'application peut placer une pause publicitaire (plafonnée, voir apps/synth-horde)
$('nb-again').onclick = () => MON.pause().then(toMenu);
// Prolongation infinie : après la victoire, on reste dans le Vide face à une nuée sans fin (record dans META.bestOT)
$('nb-endless').onclick = () => {
  if (!S || !S.won || S.endless) return;
  promptTarget = null;
  S.endless = { t0: S.t, k0: S.kills, cr0: runCredits(S), ch0: S.chestsOpened, id0: S.dmgBy.item || 0 };
  if (S.portal) { levelGroup.remove(S.portal.g); S.portal = null; }
  $('nb-end').classList.add('hidden'); $('nb-hud').classList.remove('hidden');
  if (TOUCH) ['nb-joy', 'nb-jumpbtn', 'nb-actbtn', 'nb-slidebtn', 'nb-pausebtn'].forEach(id => $(id).classList.remove('hidden'));
  S.state = 'play'; S.iframe = 2; clock.getDelta(); lockPointer();
  if (window.PT_MUSIC !== false) music.start(S.stage);
  msg(tr('nb.otGo'), 3, '#ff8a4d');
};
$('nb-replay').onclick = () => { const d = !!(S && S.daily); MON.pause().then(() => { toMenu(); $('nb-menu').classList.add('hidden'); S = null; newRun(d); clock.getDelta(); }); };
$('nb-nums').onchange = e => { META.nums = e.target.value; saveMeta(); };
$('nb-autolvl').onchange = e => { META.autoLvl = !!e.target.value; saveMeta(); };
$('nb-quality').onchange = e => { META.quality = e.target.value; saveMeta(); DR.pr = qCap(); renderer.setPixelRatio(DR.pr); onResize(); };   // l'anticrénelage « haute » s'applique au prochain lancement
$('nb-shake').onchange = e => { META.shake = e.target.checked; saveMeta(); };
$('nb-glow').onchange = e => { META.glow = e.target.checked; saveMeta(); };
$('nb-calm').onchange = e => { META.calm = e.target.checked; saveMeta(); a11y(); };
$('nb-vib').onchange = e => { META.vib = e.target.checked; saveMeta(); };
$('nb-invy').onchange = e => { META.invY = e.target.checked; saveMeta(); };
if (!TOUCH || !navigator.vibrate) $('nb-vib').parentElement.classList.add('hidden');   // vibration : téléphone seulement
// accessibilité : (effets calmes plus haut, qui réduisent aussi les flashs) texte plus grand, sous-titres des dangers (mémorisés dans META)
const a11y = () => { const r = $('nb-root'); r.classList.toggle('nb-big', !!META.big); r.classList.toggle('nb-calm', calm()); };
$('nb-big').onchange = e => { META.big = e.target.checked; saveMeta(); a11y(); };
$('nb-autopause').onchange = e => { META.autoPause = e.target.checked; saveMeta(); };
// pause automatique (1.24.0) : l'appli passe en arrière-plan (appel, notification, changement d'appli) ou la fenêtre perd le
// focus (Alt-Tab, overlay Steam) en pleine partie → la pause s'ouvre, la partie ne continue pas sans le joueur
const autoPause = () => { if (META.autoPause !== false && S && S.state === 'play' && !$('nb-root').classList.contains('hidden')) pause(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) autoPause(); });
addEventListener('pagehide', autoPause);
addEventListener('blur', () => { if (!TOUCH) autoPause(); });
$('nb-subs').onchange = e => { META.subs = e.target.checked; saveMeta(); if (!META.subs && S) S.caps = []; };
a11y();
$('nb-setjump').onclick = () => { const c = $('nb-pause').querySelector('.card'), h = c.querySelector('.nb-pset'); c.scrollTo({ top: c.scrollTop + h.getBoundingClientRect().top - c.getBoundingClientRect().top - 8, behavior: 'smooth' }); };
if (TOUCH) $('nb-glow').parentElement.classList.add('hidden');   // pas de halo sur téléphone : réglage inutile
$('nb-resume').onclick = resume;
$('nb-quit').onclick = () => endRun(false);
$('nb-reroll').onclick = reroll;
$('nb-leave').onclick = leaveShop;
$('nb-banish').onclick = toggleBanish;
$('nb-skip').onclick = skipLevel;
$('nb-sens').oninput = e => { META.sens = +e.target.value; saveMeta(); };
$('nb-music').onchange = e => window.ptSetMusic && window.ptSetMusic(e.target.checked);
window.addEventListener('pt-music', () => { if (window.PT_MUSIC && S && S.state === 'play' && active) music.start(S.stage); else if (!window.PT_MUSIC) music.stop(0.3); });

// Boutons tactiles : pause via le timer
$('nb-timer').style.pointerEvents = 'auto';
$('nb-timer').addEventListener('click', () => pause());

addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
// Langue changée en direct (sélecteur du site) : on redessine tout ce qui est construit en JS.
let glFail = false;
applyI18n($('tab-bonk'));
window.addEventListener('pt-lang', () => {
  if (!inited || glFail) return;
  renderMenu();
  if (!S) return;
  renderWeaponsHud(); hudT = 0; updateHUD(0);
  if (S.boss) $('nb-boss').querySelector('span').textContent = ST().boss.name;
  if (S.state === 'levelup') { renderChoices(); levelUpTitle(); }
  else if (S.state === 'pause') renderBuild();
  else if (S.state === 'end') renderEnd();
});
// Accès de débogage (console) à l'état de la run.
const NB_EMO = /(\p{Extended_Pictographic}|◆|◈|☠|❚❚|▲)\uFE0F?/gu;
function nbIcons(root) {
  if (!root || root.closest && root.closest('svg')) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hits = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) { NB_EMO.lastIndex = 0; if (n.parentNode && n.parentNode.id !== 'nb-msg' && NB_EMO.test(n.nodeValue)) hits.push(n); }
  for (const n of hits) {
    if (!n.parentNode) continue;
    const sp = document.createElement('span'); sp.className = 'nbt';
    sp.innerHTML = n.nodeValue.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).replace(NB_EMO, m => icon(emoKey(m) || '') || '');
    n.parentNode.replaceChild(sp, n);
  }
}
{ const root = document.getElementById('nb-root'); if (root) { nbIcons(root); new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') nbIcons(m.target.parentNode); else m.addedNodes.forEach(n => n.nodeType === 3 ? nbIcons(n.parentNode) : n.nodeType === 1 && nbIcons(n)); } }).observe(root, { subtree: true, childList: true, characterData: true }); } }
window.__nbT = { terrainH, flowField, ETYPES, NAV, groundE };
window.__nb = { TOMES, applyStat, get S() { return S; }, get camDist() { return camDist; }, update, pick, keys, interact, jump, damage, hurt, spawnEnemy, spawnBoss, nextStage, music, newRun, addWeapon, openLevelUp, buildChoices, bossDeath, slide, giveItem: id => giveItem(ITEMS.find(i => i.id === id)), goldChest, banish, reroll, get vendor() { return S.vendor; }, get META() { return META; }, checkQuests, QUESTS, questText, questDone, get hero() { return player && player.userData.hero; }, get scene() { return scene; } };

window.GAMES.bonk = {
  reward() { META.credits = (META.credits || 0) + 40; saveMeta(); if (!S || S.state === 'menu') try { renderMenu(); } catch (e) {} },   // objectif du jour
  show() {
    active = true;
    if (!inited) {
      inited = true;
      try { init(); } catch (e) { glFail = true; $('nb-menu').querySelector('.card').innerHTML = `<h2>${tr('nb.noGl')}</h2><p class="muted">${tr('nb.noGlTxt')}</p>`; console.error(e); return; }
      renderMenu();
    }
    requestAnimationFrame(() => { onResize(); clock.getDelta(); frame(); });
  },
  // appli : le 🌐 des réglages de la coquille détonne avec l'habillage, le libellé « Langue » suffit
  onSettings(open) { if (open) for (const sp of document.querySelectorAll('#bq-settings .bq-row > span')) { const n = sp.firstChild; if (n && n.nodeType === 3 && n.nodeValue.includes('🌐')) n.nodeValue = ''; } },
  // bouton retour Android : pause en pleine run ; le choix de niveau attend une réponse
  onBack() {
    if (!S) return false;
    if (S.state === 'play') { pause(); return true; }
    return S.state === 'levelup';
  },
  hide() {
    active = false; cancelAnimationFrame(rafId); music.stop(0.2);
    if (S && (S.state === 'play' || S.state === 'levelup')) { if (S.state === 'play') pause(); else S.musicOff = true; }
    for (const k in keys) keys[k] = false;
  },
};
