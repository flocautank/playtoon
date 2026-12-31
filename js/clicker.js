// NOVA FOUNDRY (ex-Star Forge) — clicker à progression (forges, améliorations, paliers) et méta-progression
// (Supernova → Novae → Constellation permanente, succès permanents).
import { t, num, applyI18n, addStrings, lang } from './i18n.js';
import SF_EN_FR from './lang/forge.js';
import SF_MORE from './lang/forge-more.js';
import { loadFonts } from './forge-fonts.js';
addStrings(SF_EN_FR); addStrings(SF_MORE);
window.GAMES = window.GAMES || {};

const $ = id => document.getElementById(id);
const SAVE_KEY = 'starforge.save.v1';
// Notation scientifique (option) : déclarée avant tout appel à fmt(), utilisé dès le chargement.
let SCI = false;
let HOLD = true;   // toucher long (1.12.0) : maintenir sur l'étoile répète les clics
try { HOLD = localStorage.getItem('starforge.hold') !== '0'; } catch (e) {}
// effets calmes : réglage du joueur, sinon réglage système « réduire les animations » ; supprime les éclairs plein écran
let VIB = true; try { VIB = localStorage.getItem('starforge.vib') !== '0'; } catch (e) {}
const buzz = pat => { if (VIB && navigator.vibrate) try { navigator.vibrate(pat); } catch (e) {} };   // retour tactile (téléphone seulement)
let CALM = null; try { const c = localStorage.getItem('starforge.calm'); if (c !== null) CALM = c === '1'; } catch (e) {}
const calm = () => CALM !== null ? CALM : !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
try { SCI = localStorage.getItem('starforge.sci') === '1'; } catch (e) {}

// ---------- données ----------
const GENS = [
  { id: 'spark',            ic: '✨', cost: 15,     prod: 0.1,   col: '#ffe38a' },
  { id: 'lantern',    ic: '🏮', cost: 100,    prod: 1,     col: '#ff9d5c' },
  { id: 'comet',     ic: '☄️', cost: 1100,   prod: 8,     col: '#7fd6ff' },
  { id: 'moon',        ic: '🌙', cost: 12000,  prod: 47,    col: '#c9d2ff' },
  { id: 'sun',     ic: '☀️', cost: 130000, prod: 260,   col: '#ffcf3d' },
  { id: 'pulsar',    ic: '💫', cost: 1.4e6,  prod: 1400,  col: '#a0ffe0' },
  { id: 'nebula',      ic: '🌌', cost: 2e7,    prod: 7800,  col: '#d58bff' },
  { id: 'white',           ic: '⚪', cost: 3.3e8,  prod: 44000, col: '#ffffff' },
  { id: 'metro', ic: '🌀', cost: 5.1e9,  prod: 2.6e5, col: '#6fa8ff' },
  { id: 'bang',    ic: '💥', cost: 7.5e10, prod: 1.6e6, col: '#ff5d8f' },
  { id: 'quasar',  ic: '🔆', cost: 1.2e12, prod: 1e7,   col: '#7ffcff', meta: 'm_quasar' },
  { id: 'anvil',   ic: '⚒️', cost: 2e13,   prod: 6.5e7, col: '#ffd0a0', meta: 'm_loom' },
];
const GEN_TIERS = [1, 5, 25, 50, 100, 150, 200, 250];
const TIER_COST = [10, 50, 500, 5e4, 5e6, 5e8, 5e10, 5e12];
const MILESTONES = [10, 25, 50, 100, 150, 200, 250, 300, 350, 400, 500];

// ---------- gravures : icônes au trait (fini les emoji) — forges, familles d'améliorations, onglets ; tout le reste
// (nœuds, succès, défis, galaxie) reçoit une petite constellation tirée de son identifiant : chaque objet a la sienne
const ENG = {
  spark: '<path d="M12 6l1.6 4.4L18 12l-4.4 1.6L12 18l-1.6-4.4L6 12l4.4-1.6z"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2" class="h"/>',
  lantern: '<path d="M9 5h6M10 5V3.5h4V5M8 7h8l-1 11H9zM7.5 18h9M12 18v2.5"/><path d="M10 9.5l4 5M10 12.5l3 3.5M11 8.5l3.5 4" class="h"/>',
  comet: '<circle cx="16" cy="8" r="3.2"/><path d="M13.6 10.2L3 21M14.8 11L6 21.5M12.6 9L3.5 17"/><path d="M15 6.5l2 3M14.5 8l2.6 1.2" class="h"/>',
  moon: '<path d="M15 3.5a8.5 8.5 0 1 0 5.5 14A7 7 0 0 1 15 3.5z"/><path d="M7.5 9l3 3M7 12.5l4 4M9 16.5l3 2.5" class="h"/>',
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/><path d="M10 11l3 3M10.5 13.5l2 1.5" class="h"/>',
  pulsar: '<circle cx="12" cy="12" r="2.4"/><path d="M12 2.5v6M12 15.5v6"/><ellipse cx="12" cy="12" rx="8.5" ry="3.2"/><ellipse cx="12" cy="12" rx="5.2" ry="1.8" class="h"/>',
  nebula: '<path d="M12 12c0-1.5 2-1.8 2.6-.4.8 1.9-1.4 3.6-3.3 3.1-2.8-.8-3.3-4.4-1.3-6.3 2.6-2.4 7-1.4 8.2 1.8 1.5 3.9-1.4 7.9-5.4 8.2-4.6.3-8.1-3.6-7.4-8"/><circle cx="18.5" cy="5.5" r=".7" class="f"/><circle cx="5" cy="17.5" r=".7" class="f"/>',
  white: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.2" stroke-dasharray="2 1.7" class="h"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  metro: '<path d="M8.5 21h7L13.6 4h-3.2z"/><path d="M12 17l4.5-11"/><circle cx="15.3" cy="9" r="1"/><path d="M7 21h10M10 13h4M9.6 15.5h4.8" class="h"/>',
  bang: '<circle cx="12" cy="12" r="1.6"/><path d="M12 7V2.5M12 17v4.5M7 12H2.5M17 12h4.5M8.4 8.4L5 5M15.6 15.6L19 19M8.4 15.6L5 19M15.6 8.4L19 5"/><path d="M10 6.5l-.8-2.5M14 17.5l.8 2.5M6.5 14l-2.5.8M17.5 10l2.5-.8" class="h"/>',
  quasar: '<ellipse cx="12" cy="12" rx="9" ry="2.6"/><circle cx="12" cy="12" r="1.8"/><path d="M12 9.5V2M12 14.5V22M10.8 4l1.2-2 1.2 2M10.8 20l1.2 2 1.2-2"/>',
  anvil: '<path d="M4 8h12c0 2 1.5 3 4 3v1.5h-5.5c-.8 0-1.5.7-1.5 1.5v2h3v2.5H7.5V16h3v-2c0-.8-.7-1.5-1.5-1.5H6C4.9 12.5 4 11 4 8z"/><path d="M6.5 9.8h7" class="h"/>',
  hand: '<path d="M9 11V5.2a1.4 1.4 0 0 1 2.8 0V10M11.8 9.5V4a1.4 1.4 0 0 1 2.8 0v6M14.6 10V5.5a1.4 1.4 0 0 1 2.8 0V13c0 4.5-2.4 7.5-6 7.5-2.8 0-4.4-1.6-5.7-4l-2-3.6a1.3 1.3 0 0 1 2.2-1.4L9 14"/>',
  sphere: '<circle cx="12" cy="11" r="7"/><ellipse cx="12" cy="11" rx="7" ry="2.5"/><ellipse cx="12" cy="11" rx="2.5" ry="7" transform="rotate(30 12 11)" class="h"/><path d="M12 18v3M8.5 21.5h7"/>',
  scope: '<path d="M3.5 13.5l13-6 2 4.2-13 6z"/><path d="M16.5 7.5l2.6-1.2 1.8 4-2.6 1.2"/><path d="M10 15l-3 6.5M11 14.5l3 7"/><path d="M6.5 13.2l1 2.2M9 12l1 2.2" class="h"/>',
  compass: '<circle cx="12" cy="12" r="8.5"/><path d="M12 4.5l2 7.5-2 7.5-2-7.5z"/><path d="M4.5 12h2M17.5 12h2" class="h"/>',
  glass: '<path d="M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9"/><path d="M10 18.5h4" class="h"/>',
  medal: '<circle cx="12" cy="9" r="5"/><path d="M9 13.5L7.5 21l4.5-2.5 4.5 2.5L15 13.5"/><path d="M12 6.5l.8 1.7 1.9.2-1.4 1.3.4 1.9-1.7-1-1.7 1 .4-1.9-1.4-1.3 1.9-.2z" class="h"/>',
  gear: '<path d="M10.6 3h2.8l.5 2.4 1.7.7 2-1.4 2 2-1.4 2 .7 1.7 2.4.5v2.8l-2.4.5-.7 1.7 1.4 2-2 2-2-1.4-1.7.7-.5 2.4h-2.8l-.5-2.4-1.7-.7-2 1.4-2-2 1.4-2-.7-1.7L3 13.4v-2.8l2.4-.5.7-1.7-1.4-2 2-2 2 1.4 1.7-.7z"/><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="5.6" class="h"/>',
  // 1.11 : onglet Options (sauvegarde, affichage, comment jouer) — un livre ouvert ; vidéo récompensée — une bobine
  book: '<path d="M12 6.5c-2-1.6-5-2-8.5-1.5v13c3.5-.5 6.5-.1 8.5 1.5 2-1.6 5-2 8.5-1.5V5c-3.5-.5-6.5-.1-8.5 1.5zM12 6.5v13"/><path d="M5.5 8.5c1.8-.2 3.5 0 4.6.6M5.5 11.5c1.8-.2 3.5 0 4.6.6M13.9 9.1c1.1-.6 2.8-.8 4.6-.6M13.9 12.1c1.1-.6 2.8-.8 4.6-.6" class="h"/>',
  reel: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="7" r="2"/><circle cx="12" cy="17" r="2"/><circle cx="7" cy="12" r="2"/><circle cx="17" cy="12" r="2"/>',
  seal: '<circle cx="12" cy="12" r="8"/><path d="M12 6l1.5 4.5H18l-3.7 2.7 1.4 4.4L12 15l-3.7 2.6 1.4-4.4L6 10.5h4.5z" class="h"/>',
  // 1.7 : synergies et évènements du ciel
  link: '<circle cx="8.5" cy="12" r="5"/><circle cx="15.5" cy="12" r="5"/><path d="M12 8.4v7.2" class="h"/>',
  eclipse: '<circle cx="12" cy="12" r="7"/><path d="M12 5a7 7 0 0 1 0 14a4.6 7 0 0 0 0-14z" class="f"/><path d="M12 1.8v2M12 20.2v2M1.8 12h2M20.2 12h2" class="h"/>',
  shower: '<path d="M3.5 4.5l7 7M8.5 2.5l8 8M14 3.5l6 6"/><circle cx="11.5" cy="12.5" r="1.3" class="f"/><circle cx="17.5" cy="11.5" r="1" class="f"/><circle cx="20.8" cy="10.3" r=".8" class="f"/><path d="M4 15l3 3M9 17.5l2 2" class="h"/>',
  conj: '<circle cx="12" cy="12" r="3"/><circle cx="4.5" cy="15.8" r="1.6"/><circle cx="19.4" cy="8.2" r="2"/><path d="M2 17l20-10" class="h"/>',
  flare: '<circle cx="10.5" cy="13.5" r="5.5"/><path d="M14 9.2c1.5-4 6-4.5 6.5-1.2.4 2.8-2.6 3.8-4.6 3.4"/><path d="M14.8 10.3c1-2 3.2-2.3 3.6-.8" class="h"/>',
  peri: '<ellipse cx="11" cy="12" rx="9.5" ry="5" transform="rotate(-20 11 12)"/><circle cx="18.2" cy="9.4" r="2.2" class="f"/><circle cx="8" cy="13.2" r="1.4" class="h"/>',
  aurora: '<path d="M3 14c3-6 5 2 9-4s6 1 9-5"/><path d="M3 19c3-5 5 1 9-3s6 0 9-4" class="h"/><path d="M6 12.5v6M10 11v6M14 9v6M18 6.5v6" class="h"/>',
  scroll: '<path d="M6 4.5h11.5c1.4 0 2 1 2 2.2S18.9 9 17.5 9H17v9.5c0 1.4-1 2.2-2.3 2.2H5.5c1.3 0 2-.9 2-2.2V6.7C7.5 5.4 6.9 4.5 6 4.5zM6 4.5c-1.2 0-2 .9-2 2.1S4.8 9 6 9h1.5"/><path d="M10 11.5h4.5M10 14h4.5M10 16.5h3" class="h"/><circle cx="15.5" cy="18" r="1.6" class="f"/>',
  star: '<path d="M12 2.5l2.2 7.3 7.3 2.2-7.3 2.2L12 21.5l-2.2-7.3L2.5 12l7.3-2.2z"/><circle cx="12" cy="12" r="2.2" class="h"/>',
};
const engSvg = (k, cls = '') => `<svg class="eng ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ENG[k]}</svg>`;
// 1.11 : les emoji qui restaient dans les textes (récompense des défis 🏅, conseil du Big Bang 💡, titre de l'introduction ✨,
// vidéos 📺…) deviennent des gravures ; les signes sans gravure deviennent des signes typographiques
const EMO_ENG = { '☄': 'comet', '🌙': 'moon', '💥': 'bang', '🌌': 'nebula', '🌠': 'shower', '🌑': 'eclipse', '🕳': 'eclipse', '⚒': 'anvil', '🏅': 'medal', '🏆': 'medal', '✨': 'spark', '⏱': 'glass', '👆': 'hand', '🧱': 'anvil', '📺': 'reel' };
const EMO_TXT = { '💡': '', '▶': '▸', '♾': '∞', '✅': '✓', '🚫': '✕', '⚠': '!' };
const EMO_RE = /(\p{Extended_Pictographic}|\p{Regional_Indicator})\uFE0F?\s?/gu;
const emoHtml = s => String(s).replace(EMO_RE, m => { const k = m.replace(/\uFE0F|\s/g, ''), sp = /\s$/.test(m) ? ' ' : ''; return EMO_ENG[k] ? engSvg(EMO_ENG[k], 'emo') + sp : k in EMO_TXT ? EMO_TXT[k] + (EMO_TXT[k] ? sp : '') : '✦' + sp; });
function deEmoji(root) {
  if (!root || root.nodeType !== 1) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hits = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) { EMO_RE.lastIndex = 0; if (EMO_RE.test(n.nodeValue)) hits.push(n); }
  for (const n of hits) {
    if (!n.parentNode || n.parentNode.closest('textarea,select,option')) continue;
    const sp = document.createElement('span'); sp.className = 'sf-emo';
    sp.innerHTML = emoHtml(n.nodeValue.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]));
    n.parentNode.replaceChild(sp, n);
  }
}
function hashStr(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; }
const CGLY = new Map();
function constGlyph(id) {
  if (CGLY.has(id)) return CGLY.get(id);
  let h = hashStr(id) || 1; const rn = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h, 3266489909)) >>> 0) / 4294967296;
  const n = 4 + (rn() * 3 | 0), pts = [];
  for (let t = 0; pts.length < n && t < 60; t++) { const x = 3.5 + rn() * 17, y = 3.5 + rn() * 17; if (pts.every(q => Math.hypot(q[0] - x, q[1] - y) > 4.2)) pts.push([x, y]); }
  pts.sort((a, b) => a[0] - b[0]);
  const f = v => v.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`; for (let i = 1; i < pts.length; i++) d += `L${f(pts[i][0])} ${f(pts[i][1])}`;
  if (pts.length > 4 && rn() < 0.5) d += `M${f(pts[1][0])} ${f(pts[1][1])}L${f(pts[pts.length - 2][0])} ${f(pts[pts.length - 2][1])}`;
  const m = (rn() * pts.length) | 0, [mx, my] = pts[m];
  const dots = pts.map((q, i) => i === m ? '' : `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(0.8 + rn() * 0.6)}" class="f"/>`).join('');
  const star = `<path d="M${f(mx)} ${f(my - 3.2)}L${f(mx + 0.8)} ${f(my - 0.8)}L${f(mx + 3.2)} ${f(my)}L${f(mx + 0.8)} ${f(my + 0.8)}L${f(mx)} ${f(my + 3.2)}L${f(mx - 0.8)} ${f(my + 0.8)}L${f(mx - 3.2)} ${f(my)}L${f(mx - 0.8)} ${f(my - 0.8)}Z" class="f"/>`;
  const svg = `<svg class="eng cg" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" class="h"/>${dots}${star}</svg>`;
  CGLY.set(id, svg); return svg;
}
const GEN_ENG = { spark: 'spark', lantern: 'lantern', comet: 'comet', moon: 'moon', sun: 'sun', pulsar: 'pulsar', nebula: 'nebula', white: 'white', metro: 'metro', bang: 'bang', quasar: 'quasar', anvil: 'anvil' };
// icône d'une amélioration : la gravure de sa forge, ou de sa famille
function upgIcon(u) {
  const g = /^g(\d+)t/.exec(u.id); if (g) return engSvg(GEN_ENG[GENS[+g[1]].id] || 'spark');
  if (u.fx.syn) return `<b class="sf-pair">${engSvg(GEN_ENG[GENS[u.fx.syn[0]].id])}${engSvg(GEN_ENG[GENS[u.fx.syn[1]].id])}</b>`;   // synergie : les deux forges liées
  if (u.fx.cf !== undefined) return `<b class="sf-pair">${engSvg('hand')}${engSvg(GEN_ENG[GENS[u.fx.cf].id])}</b>`;
  return engSvg(/^click/.test(u.id) ? 'hand' : /^glob/.test(u.id) ? 'sphere' : /^luck/.test(u.id) ? 'scope' : /^cmt/.test(u.id) ? 'comet' : /^off/.test(u.id) ? 'moon' : /^cab/.test(u.id) ? 'medal' : /^sky/.test(u.id) ? SKY[+u.id.slice(3)] : 'seal');
}

const UPGRADES = [];
// repère court sur les tuiles d'amélioration (deux tuiles de la même forge ne se ressemblent plus)
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const upgTag = u => { const f = /^click(\d+)$/.exec(u.id); if (f && +f[1] >= 3) return String(+f[1] - 2); const m = /^g\d+t(\d+)$/.exec(u.id) || /^(?:click|luck|glob)(\d+)$/.exec(u.id); return m ? ROMAN[+m[1]] || '' : ''; };
// noms et descriptions calculés à la lecture : ils suivent la langue choisie
GENS.forEach((g, gi) => GEN_TIERS.forEach((th, ti) => UPGRADES.push({
  id: `g${gi}t${ti}`, ic: g.ic, cost: g.cost * TIER_COST[ti],
  get name() { return t('sf.upgName', { gen: g.name, tier: t('sf.tiers')[ti] }); }, get desc() { return t('sf.upgDesc', { gen: g.name }); },
  req: s => s.gens[gi] >= th, get reqTxt() { return `${th} ${g.name}`; }, fx: { gen: gi, mult: 2 },
})));
[[100, 1], [500, 5], [1e4, 10], [1e5, 0], [1e7, 0], [1e9, 0], [1e11, 0], [1e13, 0]].forEach(([c, n], i) => UPGRADES.push({
  id: 'click' + i, ic: i < 3 ? '🧤' : '👆', cost: c,
  get name() { return i < 3 ? t('sf.gloves', { r: 'I'.repeat(i + 1) }) : t('sf.fingers', { n: i - 2 }); },
  get desc() { return i < 3 ? t('sf.glovesDesc') : t('sf.fingersDesc'); },
  req: s => i < 3 ? s.gens[0] >= n || s.clicks >= 10 * (i + 1) : s.gens.reduce((a, b) => a + b, 0) >= 25 * (i - 2),
  get reqTxt() { return i < 3 ? t('sf.reqClicks', { n: 10 * (i + 1) }) : t('sf.reqForges', { n: 25 * (i - 2) }); }, fx: i < 3 ? { click: 2, gen: 0, mult: 2 } : { clickPct: 0.01 },
}));
[1e6, 1e8, 1e10, 1e12, 1e14, 1e16].forEach((c, i) => UPGRADES.push({
  id: 'glob' + i, ic: '🎼', cost: c, get name() { return t('sf.glob')[i]; }, get desc() { return t('sf.globDesc'); }, req: s => s.runTotal >= c / 4, get reqTxt() { return t('sf.reqProduced', { n: fmt(c / 4) }); }, fx: { global: 1.25 },
}));
[7.7e4, 7.7e7, 7.7e10].forEach((c, i) => UPGRADES.push({
  id: 'luck' + i, ic: '🔭', cost: c, get name() { return t('sf.luck')[i]; }, get desc() { return t('sf.luckDesc'); }, req: s => s.cometsTotal >= i, get reqTxt() { return t('sf.reqComets', { n: i }); }, fx: { luck: 0.15 },
}));

// 1.7 : améliorations « de côté », puissance alignée sur la courbe (vérifié avec tools/sf-pace.mjs) — synergies entre forges
// éloignées de trois rangs (la petite profite beaucoup de la grande, la grande un peu de la petite), clics indexés sur une forge,
// comètes, évènements du ciel, hors-ligne, succès
const SYN = [[0, 3], [1, 4], [2, 5], [3, 6], [4, 7], [5, 8], [6, 9], [7, 10], [8, 11]];
SYN.forEach(([a, b], k) => UPGRADES.push({
  id: 'syn' + k, cost: GENS[b].cost * 2000, get name() { return t('sf.syn')[k]; }, get desc() { return t('sf.synDesc', { a: GENS[a].name, b: GENS[b].name }); },
  req: s => s.gens[a] >= 15 && s.gens[b] >= 15, get reqTxt() { return `15 ${GENS[a].name} · 15 ${GENS[b].name}`; }, fx: { syn: [a, b] },
}));
[1, 3, 5, 7].forEach((g, k) => UPGRADES.push({
  id: 'cf' + k, cost: GENS[g].cost * 150, get name() { return t('sf.cf')[k]; }, get desc() { return t('sf.cfDesc', { gen: GENS[g].name }); },
  req: s => s.gens[g] >= 10, get reqTxt() { return `10 ${GENS[g].name}`; }, fx: { cf: g },
}));
const XUPG = [   // [id, coût, condition, effet] — textes : sf.xupg, dans cet ordre
  ['cmt0', 5e5, s => s.cometsTotal >= 2, { rain: 2 }], ['cmt1', 5e8, s => s.cometsTotal >= 5, { frenzyT: 1.5 }], ['cmt2', 5e11, s => s.cometsTotal >= 9, { surge: 0.05 }],
  ['sky0', 2e7, s => (s.st.sky_eclipse || 0) >= 1, { sky: 1 }], ['sky1', 2e8, s => (s.st.sky_shower || 0) >= 1, { sky: 1 }], ['sky2', 2e10, s => (s.st.sky_conj || 0) >= 1, { sky: 1 }],
  ['sky3', 2e12, s => (s.st.sky_flare || 0) >= 1, { sky: 1 }], ['sky4', 2e14, s => (s.st.sky_aurora || 0) >= 1, { sky: 1 }],
  ['off0', 1e6, s => s.runTotal >= 2.5e5, { off: 1.5 }], ['off1', 1e12, s => s.runTotal >= 2.5e11, { off: 2 }],
  ['cab0', 1e9, s => Object.keys(s.ach).length >= 15, { cab: 0.005 }], ['cab1', 1e15, s => Object.keys(s.ach).length >= 40, { cab: 0.005 }],
  ['sky5', 2e16, s => (s.st.sky_peri || 0) >= 1, { sky: 1 }],   // Périhélie : −40 % au lieu de −30 % (textes en dernier : sf.xupg)
];
XUPG.forEach(([id, cost, req, fx], k) => UPGRADES.push({ id, cost, req, fx, get name() { return t('sf.xupg')[k][0]; }, get desc() { return t('sf.xupg')[k][1]; }, get reqTxt() { return ''; } }));
const upgOn = id => !!S.upg[id];

// Constellation (méta-progression, payée en Novae, survit aux Supernovae). v2 (2026-10-05) : 34 nœuds, coûts de 1 à
// 500 000 Novae — l'ancienne carte (14 nœuds) était complète en ~2 h 20 de jeu appliqué (tools/sf-long.mjs).
// v3 (1.7) : 66 nœuds sur 13 rangs, de 1 à 180 000 Novae (~1 M au total) — les 34 premiers gardent leur rang dans sf.meta, les 32 nouveaux
// suivent dans sf.metaX (ordre de META_X). Les coordonnées x/y sont en % de .sf-meta-tree.
const META = [
  { id: 'm_click', cost: 1, x: 50, y: 3, req: [] },
  { id: 'm_start', cost: 3, x: 22, y: 11, req: ['m_click'] },
  { id: 'm_auto', cost: 5, x: 50, y: 11, req: ['m_click'] },
  { id: 'm_cheap', cost: 5, x: 78, y: 11, req: ['m_click'] },
  { id: 'm_off', cost: 10, x: 8, y: 19, req: ['m_start'] },
  { id: 'm_keep', cost: 15, x: 22, y: 19, req: ['m_start'] },
  { id: 'm_comet', cost: 10, x: 50, y: 19, req: ['m_auto'] },
  { id: 'm_econ', cost: 20, x: 92, y: 19, req: ['m_cheap'] },
  { id: 'm_long', cost: 25, x: 50, y: 26.5, req: ['m_comet'] },
  { id: 'm_ach', cost: 60, x: 8, y: 34.5, req: ['m_sky', 'm_mile'] },
  { id: 'm_upg', cost: 40, x: 92, y: 26.5, req: ['m_econ'] },
  { id: 'm_nova', cost: 150, x: 50, y: 42.5, req: ['m_syn'] },
  { id: 'm_sing', cost: 1500, x: 36, y: 50, req: ['m_nova'] },
  { id: 'm_crunch', cost: 2000, x: 64, y: 50, req: ['m_nova'] },
  { id: 'm_crit', cost: 15, x: 36, y: 19, req: ['m_auto'] },
  { id: 'm_click2', cost: 25, x: 64, y: 19, req: ['m_cheap'] },
  { id: 'm_mile', cost: 30, x: 22, y: 26.5, req: ['m_keep'] },
  { id: 'm_auto2', cost: 60, x: 36, y: 26.5, req: ['m_crit'] },
  { id: 'm_shower', cost: 50, x: 64, y: 26.5, req: ['m_comet'] },
  { id: 'm_start2', cost: 80, x: 22, y: 34.5, req: ['m_mile'] },
  { id: 'm_syn', cost: 100, x: 50, y: 34.5, req: ['m_long', 'm_auto2'] },
  { id: 'm_lucky', cost: 90, x: 64, y: 34.5, req: ['m_shower'] },
  { id: 'm_eclipse', cost: 120, x: 92, y: 34.5, req: ['m_upg'] },
  { id: 'm_off2', cost: 400, x: 8, y: 42.5, req: ['m_ach'] },
  { id: 'm_keep2', cost: 800, x: 22, y: 42.5, req: ['m_start2'] },
  { id: 'm_quasar', cost: 1500, x: 64, y: 42.5, req: ['m_lucky'] },
  { id: 'm_ach2', cost: 6000, x: 8, y: 58, req: ['m_off2'] },
  { id: 'm_meteor', cost: 4000, x: 78, y: 58, req: ['m_shower3', 'm_conj'] },
  { id: 'm_nova2', cost: 20000, x: 50, y: 66, req: ['m_stage', 'm_sing'] },
  { id: 'm_auto3', cost: 35000, x: 36, y: 73.5, req: ['m_sn'] },
  { id: 'm_crunch2', cost: 60000, x: 64, y: 73.5, req: ['m_comet3'] },
  { id: 'm_loom', cost: 90000, x: 15, y: 81.5, req: ['m_mile2'] },
  { id: 'm_genesis', cost: 120000, x: 64, y: 81.5, req: ['m_crunch2'] },
  { id: 'm_omega', cost: 200000, x: 50, y: 89.5, req: ['m_loom', 'm_genesis', 'm_auto3'] },
];
const META_X = [
  { id: 'm_streak', cost: 12, x: 78, y: 19, req: ['m_cheap'] },
  { id: 'm_sky', cost: 600, x: 8, y: 26.5, req: ['m_off'] },
  { id: 'm_crit2', cost: 150, x: 78, y: 26.5, req: ['m_streak'] },
  { id: 'm_idle', cost: 350, x: 36, y: 34.5, req: ['m_auto2'] },
  { id: 'm_dark', cost: 70, x: 78, y: 34.5, req: ['m_shower', 'm_crit2'] },
  { id: 'm_cheap2', cost: 500, x: 36, y: 42.5, req: ['m_idle'] },
  { id: 'm_surge', cost: 300, x: 78, y: 42.5, req: ['m_dark'] },
  { id: 'm_flare', cost: 900, x: 92, y: 42.5, req: ['m_eclipse'] },
  { id: 'm_off3', cost: 1500, x: 8, y: 50, req: ['m_off2'] },
  { id: 'm_upg2', cost: 600, x: 22, y: 50, req: ['m_keep2'] },
  { id: 'm_syn2', cost: 700, x: 50, y: 50, req: ['m_nova', 'm_cheap2'] },
  { id: 'm_shower3', cost: 1500, x: 78, y: 50, req: ['m_surge', 'm_quasar'] },
  { id: 'm_conj', cost: 1200, x: 92, y: 50, req: ['m_flare'] },
  { id: 'm_keep3', cost: 2500, x: 22, y: 58, req: ['m_upg2'] },
  { id: 'm_buffs', cost: 2000, x: 36, y: 58, req: ['m_sing', 'm_syn2'] },
  { id: 'm_stage', cost: 4000, x: 50, y: 58, req: ['m_syn2'] },
  { id: 'm_echo', cost: 3000, x: 64, y: 58, req: ['m_crunch'] },
  { id: 'm_aurora', cost: 2500, x: 92, y: 58, req: ['m_conj'] },
  { id: 'm_start3', cost: 5000, x: 8, y: 66, req: ['m_ach2'] },
  { id: 'm_click3', cost: 6000, x: 22, y: 66, req: ['m_keep3'] },
  { id: 'm_sn', cost: 8000, x: 36, y: 66, req: ['m_buffs'] },
  { id: 'm_comet3', cost: 10000, x: 64, y: 66, req: ['m_echo'] },
  { id: 'm_sky2', cost: 12000, x: 78, y: 66, req: ['m_meteor', 'm_aurora'] },
  { id: 'm_gold', cost: 15000, x: 92, y: 66, req: ['m_aurora'] },
  { id: 'm_mile2', cost: 40000, x: 15, y: 73.5, req: ['m_start3', 'm_click3'] },
  { id: 'm_quasar2', cost: 60000, x: 85, y: 73.5, req: ['m_sky2', 'm_gold'] },
  { id: 'm_auto4', cost: 100000, x: 36, y: 81.5, req: ['m_auto3'] },
  { id: 'm_nova3', cost: 130000, x: 50, y: 81.5, req: ['m_nova2', 'm_auto3'] },
  { id: 'm_ach3', cost: 140000, x: 85, y: 81.5, req: ['m_quasar2'] },
  { id: 'm_crunch3', cost: 150000, x: 29, y: 89.5, req: ['m_loom', 'm_auto4'] },
  { id: 'm_mast', cost: 160000, x: 71, y: 89.5, req: ['m_genesis', 'm_ach3'] },
  { id: 'm_omega2', cost: 250000, x: 50, y: 97, req: ['m_omega', 'm_crunch3', 'm_mast'] },
];
// Maîtrise stellaire : puits de Novae sans fin (×1,15 de production par niveau, coût doublé à chaque niveau)
const mastCost = () => Math.round(500 * Math.pow(1.5, S.mast || 0));
const mastK = () => has('m_mast') ? 1.17 : 1.15;
function buyMastery() { if (S.novaBank < mastCost()) return false; S.novaBank -= mastCost(); S.mast = (S.mast || 0) + 1; return true; }

// 1.8 : Astérismes — le puits de Novae d'après la Constellation (joueurs de plus de 10 h). Huit figures de dix étoiles :
// chaque étoile tracée coûte des Novae (×AST_G à chaque étoile), renforce un mécanisme précis (et pas seulement la
// production) et survit aux Supernovae comme au Big Bang ; inactives en défi. Ouverts quand la Constellation a été
// complétée une fois (S.st.atlas). pts : coordonnées dans un carré de 40, dans l'ordre où les étoiles s'allument ;
// e : traits entre deux étoiles (tracés quand les deux sont allumées). Textes : sf.ast, dans cet ordre.
// 1.9 : ×4 par étoile au lieu de ×1,8 (de 200 k à ~200 G Novae) — tools/sf-long.mjs : à ×1,8 les huit figures étaient
// tracées d'un coup vers 15 h 30 de jeu appliqué (les Novae passent de ~1 M à plusieurs G après les Big Bangs), puis plus rien
const AST_MAX = 10, AST_G = 4;
const AST = [
  { id: 'a_crucible', base: 4e5, pts: [[7, 11], [11, 27], [20, 33], [29, 27], [33, 11], [20, 21], [16, 13], [20, 5], [24, 13], [20, 37]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [5, 6], [6, 7], [7, 8], [8, 5], [2, 9]] },
  { id: 'a_lyre', base: 2e5, pts: [[20, 4], [14, 12], [26, 12], [11, 22], [29, 22], [13, 33], [27, 33], [20, 36], [17, 19], [23, 19]], e: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 7], [6, 7], [8, 7], [9, 7]] },
  { id: 'a_sextant', base: 2e5, pts: [[20, 5], [8, 31], [32, 31], [12, 25], [16, 30], [24, 30], [28, 25], [20, 19], [20, 12], [34, 9]], e: [[0, 1], [0, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 2], [0, 8], [8, 7], [7, 5], [0, 9]] },
  { id: 'a_scales', base: 8e5, pts: [[20, 5], [20, 34], [6, 12], [34, 12], [3, 23], [11, 23], [29, 23], [37, 23], [13, 36], [27, 36]], e: [[0, 1], [2, 3], [2, 4], [2, 5], [4, 5], [3, 6], [3, 7], [6, 7], [8, 1], [1, 9]] },
  { id: 'a_hammer', base: 2e5, pts: [[8, 8], [26, 8], [32, 12], [26, 16], [8, 16], [17, 16], [17, 24], [17, 30], [17, 36], [4, 12]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 9], [9, 0], [5, 6], [6, 7], [7, 8]] },
  { id: 'a_clepsydra', base: 3e5, pts: [[8, 4], [32, 4], [20, 20], [8, 36], [32, 36], [14, 12], [26, 12], [20, 29], [14, 33], [26, 33]], e: [[0, 1], [0, 5], [5, 2], [1, 6], [6, 2], [2, 7], [2, 8], [8, 3], [2, 9], [9, 4], [3, 4]] },
  { id: 'a_lighthouse', base: 2e5, pts: [[16, 36], [24, 36], [17, 24], [23, 24], [18, 14], [22, 14], [20, 7], [8, 9], [32, 9], [20, 2]], e: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 5], [4, 6], [5, 6], [6, 7], [6, 8], [6, 9]] },
  { id: 'a_crown', base: 6e5, pts: [[6, 30], [34, 30], [6, 14], [13, 22], [20, 8], [27, 22], [34, 14], [20, 3], [6, 36], [34, 36]], e: [[0, 1], [0, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1], [4, 7], [0, 8], [8, 9], [9, 1]] },
];
const astLv = id => (S.ast && S.ast[id]) || 0;
const astK = id => S.chal ? 0 : astLv(id);   // niveau effectif (0 en défi)
const astCost = a => Math.round(a.base * Math.pow(AST_G, astLv(a.id)));
const astOpen = () => !!(S.st && S.st.atlas) || META.every(m => S.meta[m.id]);
const astStars = () => AST.reduce((n, a) => n + astLv(a.id), 0);
function buyAst(a) {
  if (!astOpen() || astLv(a.id) >= AST_MAX || S.novaBank < astCost(a)) return false;
  S.novaBank -= astCost(a); S.ast = Object.assign({}, S.ast, { [a.id]: astLv(a.id) + 1 }); S.st.atlas = 1;
  if (astLv(a.id) >= AST_MAX) logEv('ast', a.id);
  return true;
}

// Évolution de l'étoile : stades atteints par la production totale de toute la partie (lifeTotal, jamais remise à zéro).
// D'un stade à l'autre l'étoile grossit (k), change de couleur (teinte h, saturation s), gagne rayons, couronne et ornements ;
// chaque stade donne +5 % de production (+15 % avec Nucléosynthèse). Noms : sf.stages.
const STAGES = [
  { at: 0, h: 8, s: 85, k: 0.72 },        // naine rouge
  { at: 1e5, h: 26, s: 95, k: 0.77 },     // naine orange
  { at: 1e8, h: 44, s: 100, k: 0.82 },    // étoile jaune
  { at: 1e11, h: 50, s: 22, k: 0.87 },    // étoile blanche
  { at: 1e14, h: 208, s: 55, k: 0.92 },   // géante bleue
  { at: 1e18, h: 218, s: 75, k: 0.97 },   // supergéante bleue
  { at: 1e22, h: 196, s: 60, k: 1.02 },   // hypergéante
  { at: 1e26, h: 182, s: 70, k: 1.06 },   // pulsar
  { at: 1e30, h: 268, s: 65, k: 1.1 },    // magnétar
  { at: 1e34, h: 290, s: 55, k: 1.14 },   // quasar
];
const stageOf = (life = S.lifeTotal) => { let k = 0; while (k + 1 < STAGES.length && life >= STAGES[k + 1].at) k++; return k; };
const SKY = ['eclipse', 'shower', 'conj', 'flare', 'aurora', 'peri'];   // évènements du ciel (ordre des améliorations sky0…sky4)

const ACH = [];
[1e3, 1e6, 1e9, 1e12, 1e15, 1e18, 1e21].forEach((n, i) =>
  ACH.push({ id: 'tot' + n, ic: '💰', get name() { return t('sf.ach')[i]; }, get desc() { return t('sf.aTotDesc', { n: fmt(n) }); }, test: s => s.lifeTotal >= n }));
[100, 1000, 10000].forEach(n => ACH.push({ id: 'clk' + n, ic: '🖱️', get name() { return t('sf.reqClicks', { n: num(n) }); }, get desc() { return t('sf.aClkDesc', { n: num(n) }); }, test: s => s.lifeClicks >= n }));
GENS.forEach((g, i) => ACH.push({ id: 'own' + i, ic: g.ic, get name() { return t('sf.aOwn', { gen: g.name }); }, get desc() { return t('sf.aOwnDesc', { gen: g.name }); }, test: s => s.gens[i] >= 50 }));
ACH.push({ id: 'bigbang', ic: '🌌', name: 'Big Bang', get desc() { return t('sf.aBBDesc'); }, test: s => (s.bigbangs || 0) >= 1 });
[5, 20].forEach(n => ACH.push({ id: 'bb' + n, ic: '🌌', get name() { return t('sf.aBBn', { n }); }, get desc() { return t('sf.aBBnDesc', { n }); }, test: s => (s.bigbangs || 0) >= n }));
[3, 6].forEach(n => ACH.push({ id: 'eng' + n, ic: '⚙️', get name() { return t('sf.engName') + ' ' + n; }, get desc() { return t('sf.aEngDesc', { n }); }, test: s => (s.eng || 0) >= n }));
ACH.push({ id: 'allchal', ic: '🏅', get name() { return t('sf.aAllChal'); }, get desc() { return t('sf.aAllChalDesc'); }, test: s => Object.keys(s.chalDone || {}).length >= CHALS.length });
[[1, '💥'], [5, '🌠'], [20, '🌌']].forEach(([n, ic]) => ACH.push({ id: 'pre' + n, ic, get name() { return t('sf.aPre', { n }); }, get desc() { return t('sf.aPreDesc', { n }); }, test: s => s.prestiges >= n }));
[[1, '⭐'], [10, '🌟'], [50, '🎇']].forEach(([n, ic]) => ACH.push({ id: 'com' + n, ic, get name() { return t('sf.aCom', { n }); }, get desc() { return t('sf.aComDesc', { n }); }, test: s => s.lifeComets >= n }));
[1e3, 1e6, 1e9].forEach(n => ACH.push({ id: 'dps' + n, ic: '⚡', name: `${fmt(n)} /s`, get desc() { return t('sf.aDpsDesc', { n: fmt(n) }); }, test: s => dps() >= n }));
// 1.7 : succès plus originaux (séries de clics, comètes sombres, évènements du ciel, comptes exacts, patience…) ; textes :
// sf.achX, dans cet ordre ({n} = le seuil). Les compteurs vivent dans S.st et survivent à tout, Big Bang compris.
const st = k => S.st[k] || 0, nG = s => s.gens.reduce((a, b) => a + b, 0);
const ACH_X = [
  ['tot1e24', 1e24, s => s.lifeTotal >= 1e24], ['clk1e5', 1e5, s => s.lifeClicks >= 1e5], ['dps1e12', 1e12, () => dps() >= 1e12], ['dps1e15', 1e15, () => dps() >= 1e15],
  ['str25', 25, () => st('streak') >= 25], ['str100', 100, () => st('streak') >= 100], ['str300', 300, () => st('streak') >= 300], ['crit100', 100, () => st('crit') >= 100],
  ['dark1', 1, () => st('dark') >= 1], ['dark10', 10, () => st('dark') >= 10], ['drain1', 1, () => st('drain') >= 1], ['met1', 1, () => st('meteor') >= 1],
  ['com200', 200, s => s.lifeComets >= 200], ['eclClk', 30, () => st('eclClk') >= 30], ['buf3', 3, () => st('maxBuffs') >= 3], ['buf5', 5, () => st('maxBuffs') >= 5],
  ['stack', 1000, () => st('maxStack') >= 1000], ['surge10', 10, () => st('maxSurge') >= 10], ['idle600', 10, () => st('idleMax') >= 600], ['idle3600', 60, () => st('idleMax') >= 3600],
  ['snFast', 5, () => st('snFast') >= 1], ['snBig100', 100, () => st('snBest') >= 100], ['snBig1e4', 1e4, () => st('snBest') >= 1e4], ['nova1e3', 1e3, s => s.novaTotal >= 1e3],
  ['nova1e6', 1e6, s => s.novaTotal >= 1e6], ['meta10', 10, s => Object.keys(s.meta).length >= 10], ['meta33', 33, s => Object.keys(s.meta).length >= 33], ['metaAll', 0, s => META.every(m => s.meta[m.id])],
  ['mast5', 5, s => (s.mast || 0) >= 5], ['upg50', 50, s => Object.keys(s.upg).length >= 50], ['noUpg', 100, s => nG(s) >= 100 && !Object.keys(s.upg).length], ['bonfire', 250, s => s.gens[0] >= 250 && s.gens[0] > nG(s) - s.gens[0]],
  ['answer', 42, s => s.gens[2] === 42], ['sevens', 77, s => [0, 1, 2, 3].every(i => s.gens[i] === 77)], ['sym', 25, s => s.gens[0] >= 25 && s.gens.slice(0, 10).every(n => n === s.gens[0])], ['skyEcl', 1, () => st('sky_eclipse') >= 1],
  ['shoot10', 10, () => st('shoot') >= 10], ['shoot100', 100, () => st('shoot') >= 100], ['skyConj', 1, () => st('sky_conj') >= 1], ['flareClk', 50, () => st('flareClk') >= 50],
  ['skyAur', 1, () => st('sky_aurora') >= 1], ['skyAll', 6, () => SKY.every(k => st('sky_' + k) >= 1)], ['eng10', 10, s => (s.eng || 0) >= 10], ['chal1', 1, s => Object.keys(s.chalDone || {}).length >= 1],
  ['back8h', 8, () => st('away') >= 8 * 3600], ['hoard', 1, s => s.dust >= 1e6 && s.dust >= dps() * 3600 && dps() > 0], ['night', 0, () => st('night') >= 1], ['clickBig', 1e12, () => st('clickMax') >= 1e12],
];
ACH_X.forEach(([id, n, test], k) => ACH.push({ id, test, get name() { return t('sf.achX')[k][0]; }, get desc() { return t('sf.achX')[k][1].replace('{n}', n >= 1e6 ? fmt(n) : num(n)); } }));
// un succès par stade d'évolution de l'étoile (le stade 0 est le départ)
STAGES.forEach((g, k) => k && ACH.push({ id: 'stage' + k, get name() { return t('sf.stages')[k]; }, get desc() { return t('sf.aStageDesc', { s: t('sf.stages')[k] }); }, test: s => stageOf(s.lifeTotal) >= k }));
// 1.8 : succès des Astérismes (textes : sf.achA, dans cet ordre)
const astL = (s, id) => (s.ast && s.ast[id]) || 0;
[['ast1', 1, s => AST.some(a => astL(s, a.id) >= 1)], ['astFig', 1, s => AST.some(a => astL(s, a.id) >= AST_MAX)], ['ast40', 40, s => AST.reduce((n, a) => n + astL(s, a.id), 0) >= 40], ['astAll', 8, s => AST.every(a => astL(s, a.id) >= AST_MAX)]]
  .forEach(([id, n, test], k) => ACH.push({ id, test, get name() { return t('sf.achA')[k][0]; }, get desc() { return t('sf.achA')[k][1].replace('{n}', num(n)); } }));

// 1.9 : succès des Commandes (textes : sf.achO, dans cet ordre)
const ordDone = s => (s.ord && s.ord.done) || 0;
[['ord1', 1, s => ordDone(s) >= 1], ['ord100', 100, s => ordDone(s) >= 100], ['rank4', 4, s => rankAt(ordDone(s)) >= 4], ['rank8', 8, s => rankAt(ordDone(s)) >= 8]]
  .forEach(([id, n, test], k) => ACH.push({ id, test, get name() { return t('sf.achO')[k][0]; }, get desc() { return t('sf.achO')[k][1].replace('{n}', num(n)); } }));

// 1.14 : succès de long cours (l'outil sf-long montrait 3 à 4 h sans rien après la 20e heure) : Supernovae 50/100,
// Big Bang ×10, 500 commandes, rangs 12 et 16 ; textes réutilisés (sf.aPre, sf.aBBn, sf.achO), seuil en {n}
[[50, '🎇'], [100, '🎇']].forEach(([n, ic]) => ACH.push({ id: 'pre' + n, ic, get name() { return t('sf.aPre', { n }); }, get desc() { return t('sf.aPreDesc', { n }); }, test: s => s.prestiges >= n }));
ACH.push({ id: 'bb10', ic: '🌌', get name() { return t('sf.aBBn', { n: 10 }); }, get desc() { return t('sf.aBBnDesc', { n: 10 }); }, test: s => (s.bigbangs || 0) >= 10 });
ACH.push({ id: 'ord500', get name() { return t('sf.achO')[1][0] + ' ' + num(500); }, get desc() { return t('sf.achO')[1][1].replace('{n}', num(500)); }, test: s => ordDone(s) >= 500 });
// 1.17 : encore 7 succès dans les creux mesurés par sf-long (20–40 h : 7 nouveautés seulement, 3 h d'écart médian) :
// Supernovae 75 et 150, 250 commandes, rangs 13, 14 et 20 ; mêmes textes, seuil en {n}
[75, 150].forEach(n => ACH.push({ id: 'pre' + n, ic: '🎇', get name() { return t('sf.aPre', { n }); }, get desc() { return t('sf.aPreDesc', { n }); }, test: s => s.prestiges >= n }));
ACH.push({ id: 'ord250', get name() { return t('sf.achO')[1][0] + ' ' + num(250); }, get desc() { return t('sf.achO')[1][1].replace('{n}', num(250)); }, test: s => ordDone(s) >= 250 });
[12, 13, 14, 16, 20].forEach(n => ACH.push({ id: 'rank' + n, get name() { return rankName(n); }, get desc() { return t('sf.achO')[3][1].replace('{n}', num(n)); }, test: s => rankAt(ordDone(s)) >= n }));
// 1.20 : sf-long (2026-11-14) montre encore 5 nouveautés entre 20 et 30 h et 7 entre 30 et 40 h (écart médian 80–160 min) :
// Supernovae 60 et 90, commandes 300, 350 et 400 (mêmes textes, seuil en {n})
[60, 90].forEach(n => ACH.push({ id: 'pre' + n, ic: '🎇', get name() { return t('sf.aPre', { n }); }, get desc() { return t('sf.aPreDesc', { n }); }, test: s => s.prestiges >= n }));
[300, 350, 400].forEach(n => ACH.push({ id: 'ord' + n, get name() { return t('sf.achO')[1][0] + ' ' + num(n); }, get desc() { return t('sf.achO')[1][1].replace('{n}', num(n)); }, test: s => ordDone(s) >= n }));
// 1.22 : sf-long (2026-11-21) : 9 nouveautés seulement entre 20 et 30 h puis entre 30 et 40 h (écart médian ~65 min, creux jusqu'à
// 264 min) : Supernovae 55, 65, 70, 80 et 85, commandes 275 et 325 (mêmes textes, seuil en {n})
[55, 65, 70, 80, 85].forEach(n => ACH.push({ id: 'pre' + n, ic: '🎇', get name() { return t('sf.aPre', { n }); }, get desc() { return t('sf.aPreDesc', { n }); }, test: s => s.prestiges >= n }));
[275, 325].forEach(n => ACH.push({ id: 'ord' + n, get name() { return t('sf.achO')[1][0] + ' ' + num(n); }, get desc() { return t('sf.achO')[1][1].replace('{n}', num(n)); }, test: s => ordDone(s) >= n }));

// Défis : une run sous contrainte (entrer = repartir de zéro, sans Novae), objectif en poussière
// produite ; la réussite débloque une récompense permanente et lève la contrainte.
const CHALS = [
  { id: 'c_hands', ic: '🙌', goal: 1e6, need: 1 },
  { id: 'c_short', ic: '🧱', goal: 1e6, need: 1 },
  { id: 'c_noupg', ic: '🚫', goal: 3e6, need: 2 },
  { id: 'c_infl', ic: '📈', goal: 1e7, need: 2 },
  { id: 'c_dim', ic: '🌑', goal: 2e6, need: 3 },
  { id: 'c_rush', ic: '⏱️', goal: 5e6, need: 4, time: 900 },
  { id: 'c_few', ic: '🔒', goal: 4e6, need: 5 },
  { id: 'c_late', ic: '🏚️', goal: 5e6, need: 6 },   // 1.21 : les trois premières forges sont scellées (départ offert : 30 Étincelles, 20 Lanternes, 10 Moulins)   // 1.16 : au plus FEW_CAP exemplaires de chaque forge
];
// Big Bang : 2e couche de prestige. Réinitialise Novae et Constellation contre des Singularités
// (gain de Novae +50 % et production +10 % chacune), à dépenser dans la Galaxie (automatisations).
const BIGBANG_MIN = 100000;   // v2 : vers 3 h de jeu appliqué (tools/sf-pace.mjs), quand la Constellation n'a plus que ses nœuds de fin
const GALAXY = [
  { id: 'g_auto', ic: '🤖', cost: 1 },
  { id: 'g_comet', ic: '🧲', cost: 1 },
  { id: 'g_nova', ic: '🌟', cost: 2 },
  { id: 'g_upg', ic: '🛠️', cost: 3 },
  { id: 'g_big', ic: '🌌', cost: 5 },
];
// textes des données : dictionnaires js/lang/forge*.js (ils suivent la langue choisie)
const i18nProps = (arr, key, fields) => arr.forEach((o, i) => fields.forEach((f, k) => Object.defineProperty(o, f, { get: () => t(key)[i][k], configurable: true })));
i18nProps(GENS, 'sf.gens', ['name', 'desc']);
i18nProps(META, 'sf.meta', ['name', 'desc']);
i18nProps(META_X, 'sf.metaX', ['name', 'desc']); META.push(...META_X);
i18nProps(CHALS, 'sf.chal', ['name', 'desc', 'reward']);
i18nProps(GALAXY, 'sf.gal', ['name', 'desc']);
i18nProps(AST, 'sf.ast', ['name', 'desc']);
const gal = id => !!(S.gal && S.gal[id]);
// Plafonds doux de fin de partie : linéaire jusqu'au seuil, puis en racine carrée. Sans eux, Novae et Singularités
// s'entretenaient l'une l'autre et la partie s'emballait en quelques minutes (tools/sf-long.mjs).
const soft = (x, cap) => x <= cap ? x : cap * Math.sqrt(x / cap);
// en défi, ni Novae ni Singularités ne comptent (« repart de zéro, sans Novae ») : le défi reste un vrai défi
const NOVA = { d: 2e5, x: 1e11, r: 5, cap: 100, x2: 1e20, r2: 9 };
const effNova = () => S.chal ? 0 : soft(S.novaTotal, NOVA.cap);   // au-delà du plafond doux, le bonus croît en racine : la Constellation et la Maîtrise prennent le relais
const effSing = (n = S.sing || 0) => S.chal && n === (S.sing || 0) ? 0 : soft(n, 10);
// Moteur stellaire : puits de Singularités sans fin (×1,25 de production par niveau, coût doublé à chaque niveau)
const ENG_BASE = 5;
const engCost = () => ENG_BASE * Math.pow(2, S.eng || 0);
function buyEngine() {
  if ((S.singBank || 0) < engCost()) return false;
  S.singBank -= engCost(); S.eng = (S.eng || 0) + 1; return true;
}
const singGain = () => Math.floor(soft(Math.sqrt(S.novaTotal / 50), 4));   // plafond doux au-delà de 4 par Big Bang
const FEW_CAP = 40;
const inChal = id => S.chal === id;
const capped = i => inChal('c_few') && S.gens[i] >= FEW_CAP;
const sealed = i => inChal('c_late') && i < 3;   // « Fondations perdues » : plus d'achat des forges 1 à 3
const chalDone = id => !!(S.chalDone && S.chalDone[id]);

// ---------- 1.9 : Commandes de la forge (objectifs de moyen terme) et Carnet de bord ----------
// Trois commandes à la fois, taillées sur la partie en cours (une forge jusqu'à son prochain palier, de la poussière à
// produire, des comètes, un évènement du ciel, une Supernova plus grosse que la dernière…), ouvertes après la 1re Supernova.
// Chacune rapporte des Novae (2 % de la dernière Supernova, au moins 1) et un sceau ; les sceaux font monter le rang de
// compagnonnage (+3 % de production par rang, pour toujours, Big Bang compris). Une commande se change gratuitement toutes
// les 10 min (jamais contre une vidéo). Le Carnet de bord garde les grands moments de la partie. Textes : sf.ord*, sf.log*.
const ORD_N = 3, ORD_SWAP = 600e3, ORD_RANK = 0.03, ORD_PAY = 0.02;
const RANKS = [3, 10, 25, 45, 70, 100, 140, 190];   // sceaux cumulés pour chaque rang ; au-delà, +30 par rang (un rang toutes les ~3 h en fin de partie, tools/sf-long.mjs)
const rankNeed = r => r <= RANKS.length ? RANKS[r - 1] : RANKS[RANKS.length - 1] + 30 * (r - RANKS.length);
const rankAt = n => { let r = 0; while (n >= rankNeed(r + 1)) r++; return r; };
let ordOff = false;   // tools/sf-long.mjs : mesure « avant » (sans commandes)
let clock = () => Date.now();   // horloge du délai de changement (simulée par tools/sf-long.mjs)
const ord = () => S.ord || (S.ord = { list: [], done: 0, swapAt: 0 });
const rank = () => ordOff ? 0 : rankAt(ord().done);
const ordOpen = () => !ordOff && ((S.prestiges || 0) >= 1 || ord().done > 0);
const nice = v => { if (v < 100) return Math.ceil(v); const p = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.ceil(v / p) * p; };
const ORD_ENG = { own: 'anvil', prod: 'sphere', comet: 'comet', click: 'hand', upg: 'compass', sky: 'eclipse', shoot: 'shower', dps: 'gear', sn: 'star' };
// progression d'une commande : état absolu (own, dps) ou compteur depuis l'émission (b = valeur de départ)
const ORD_CUR = {
  own: o => S.gens[o.a], prod: o => S.lifeTotal - o.b, comet: o => S.lifeComets - o.b, click: o => S.lifeClicks - o.b,
  upg: o => st('nUpg') - o.b, sky: o => st('sky') - o.b, shoot: o => st('shoot') - o.b, dps: () => totalDps(), sn: o => o.p || 0,
};
// fabrique d'une commande d'un type donné, ou null si elle n'a pas de sens maintenant
function ordMake(k) {
  const pr = totalDps(), c = S.chal;
  const o = { k, r: Math.max(1, Math.round(st('snLast') * ORD_PAY)) };
  if (k === 'own') {
    const own = S.gens.map((n, i) => i).filter(i => S.gens[i] > 0 && !(GENS[i].meta && !has(GENS[i].meta)) && !(inChal('c_short') && i > 2) && !sealed(i)).slice(-3).reverse();
    for (const i of own) {
      const n = MILESTONES.find(m => m > S.gens[i]); if (!n) continue;
      if (costN(i, n - S.gens[i]) <= S.dust + pr * 1200 && costN(i, n - S.gens[i]) > S.dust + pr * 120) { o.a = i; o.n = n; break; }   // à portée en 20 min de production, pas en 2
    }
    if (o.n === undefined) return null;
  } else if (k === 'prod') { if (pr <= 0) return null; o.n = nice(Math.max(1e5, Math.max(pr, 0.5 * st('dpsLast')) * 2700)); o.b = S.lifeTotal; }   // 45 min de production (au moins la moitié du meilleur rythme de la partie d'avant)
  else if (k === 'comet') { if (inChal('c_dim')) return null; o.n = Math.round((8 + Math.random() * 5) * Math.max(1, luck())); o.b = S.lifeComets; }
  else if (k === 'click') { if (inChal('c_hands')) return null; o.n = nice(3000 + (has('m_auto') ? autoRate() * 1800 : 0)); o.b = S.lifeClicks; }
  else if (k === 'upg') { if (inChal('c_noupg') || UPGRADES.filter(u => !S.upg[u.id]).length < 8) return null; o.n = 15; o.b = st('nUpg'); }
  else if (k === 'sky') { if (c || !st('sky')) return null; o.n = has('m_sky') ? 4 : 2; o.b = st('sky'); }
  else if (k === 'shoot') { if (c || !st('sky_shower')) return null; o.n = has('m_shower3') ? 60 : 30; o.b = st('shoot'); }
  else if (k === 'dps') { if (pr <= 0) return null; o.n = nice(Math.max(pr * 10, st('dpsLast') * 1.5)); }   // battre de moitié le rythme de la partie d'avant
  else if (k === 'sn') { if (c || !st('snLast')) return null; o.n = Math.max(2, Math.round(st('snLast') * 2)); o.p = 0; }
  return o;
}
function ordNew(skip) {
  const used = new Set(ord().list.map(o => o.k)); if (skip) used.add(skip);
  const pool = Object.keys(ORD_CUR).filter(k => !used.has(k));
  for (let n = 0; n < 12 && pool.length; n++) { const k = pool.splice((Math.random() * pool.length) | 0, 1)[0], o = ordMake(k); if (o) return o; }
  return null;
}
const ordCur = o => Math.max(0, ORD_CUR[o.k](o));
const ordTxt = o => t('sf.ordT')[o.k].replace('{n}', o.k === 'prod' || o.k === 'dps' ? fmt(o.n) : num(o.n)).replace('{gen}', o.a !== undefined ? GENS[o.a].name : '');
// évènement ponctuel (Supernova) : retenu par les commandes qui l'attendent
function ordEvent(k, v) { if (!ordOpen()) return; for (const o of ord().list) if (o.k === k) o.p = Math.max(o.p || 0, v); }
function checkOrders() {
  if (!ordOpen()) return;
  const O = ord();
  O.list = O.list.filter(o => ORD_CUR[o.k]);   // type disparu (ancienne sauvegarde) : retiré
  for (let i = 0; i < O.list.length; i++) {
    const o = O.list[i]; if (ordCur(o) < o.n) continue;
    const r0 = rank(); O.done++; S.st['ord_' + o.k] = st('ord_' + o.k) + 1; S.novaTotal += o.r; S.novaBank += o.r;
    toast(t('sf.ordDoneT', { txt: ordTxt(o), r: fmt(o.r) })); sfx(784, 0.2, 'triangle', 0.06); sfx(1175, 0.3, 'triangle', 0.05);
    if (rank() > r0) { logEv('rank', rank()); toast(t('sf.rankT', { r: rankName(rank()), p: Math.round(rank() * ORD_RANK * 100) })); flash = Math.max(flash, 0.4); }
    O.list[i] = ordNew(o.k); if (O.list[i]) O.list[i].fresh = 1;
  }
  O.list = O.list.filter(Boolean);
  while (O.list.length < ORD_N) { const o = ordNew(); if (!o) break; O.list.push(o); }
}
function swapOrder(i) {
  const O = ord(); if (clock() < (O.swapAt || 0) || !O.list[i]) return false;
  const o = ordNew(O.list[i].k); if (!o) return false;
  O.list[i] = o; O.swapAt = clock() + ORD_SWAP; return true;
}
const rankName = r => { const n = t('sf.ranks'); return r < n.length ? n[r] : `${n[n.length - 1]} ${r - n.length + 2}`; };
// Carnet de bord : [temps de jeu (s), type, détail], les 80 derniers
function logEv(k, a) {
  if (ordOff) return;
  S.log = S.log || []; S.log.push([Math.round(st('play')), k, a]); if (S.log.length > 80) S.log.splice(0, S.log.length - 80);
}
function logTxt([, k, a]) {
  const L = t('sf.logT');
  if (k === 'stage') return L.stage.replace('{s}', t('sf.stages')[a]);
  if (k === 'chal') { const c = CHALS.find(x => x.id === a); return L.chal.replace('{name}', c ? c.name : ''); }
  if (k === 'ast') { const x = AST.find(y => y.id === a); return L.ast.replace('{name}', x ? x.name : ''); }
  if (k === 'gen') return L.gen.replace('{gen}', GENS[a] ? GENS[a].name : '');
  if (k === 'rank') return L.rank.replace('{r}', rankName(a));
  return (L[k] || '').replace('{n}', num(a));
}

// ---------- état ----------
function fresh() {
  return {
    dust: 0, runTotal: 0, lifeTotal: 0, clicks: 0, lifeClicks: 0, gens: GENS.map(() => 0), upg: {}, cometsTotal: 0, lifeComets: 0,
    novaTotal: 0, novaBank: 0, meta: {}, ach: {}, prestiges: 0, chal: null, chalT: 0, chalDone: {}, sing: 0, singBank: 0, gal: {}, ast: {}, bigbangs: 0, buffs: [], last: Date.now(), started: Date.now(), st: {}, stage: 0, runT: 0, ord: { list: [], done: 0, swapAt: 0 }, log: [],
  };
}
// Sauvegarde éditée à la main, tronquée ou importée d'ailleurs : tout champ du mauvais type (ou non fini) retombe sur sa valeur neuve.
function sane(d) {
  const f = fresh(), o = Object.assign(f, d && typeof d === 'object' && !Array.isArray(d) ? d : {}), n = fresh();
  const kind = v => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v;
  for (const k of Object.keys(n)) {
    if (k === 'chal') continue;
    if (kind(o[k]) !== kind(n[k]) || (typeof n[k] === 'number' && !Number.isFinite(o[k]))) o[k] = n[k];
  }
  if (o.chal !== null && !CHALS.some(c => c.id === o.chal)) { o.chal = null; o.chalT = 0; }
  if (!Array.isArray(o.ord.list)) o.ord = n.ord;
  o.ord.done = Number.isFinite(o.ord.done) ? Math.min(1e6, Math.max(0, o.ord.done)) : 0;   // rankAt() boucle sur le rang : 1e308 gelait l'onglet
  if (!Number.isFinite(o.ord.swapAt)) o.ord.swapAt = 0;
  o.gens = o.gens.map(v => Number.isFinite(v) && v > 0 ? Math.min(1e5, v) : 0); while (o.gens.length < GENS.length) o.gens.push(0);
  // 1.18.1 : les valeurs imbriquées aussi (une sauvegarde importée à la main pouvait rendre la poussière infinie ou NaN pour toujours)
  for (const k of ['dust', 'runTotal', 'lifeTotal', 'clicks', 'lifeClicks', 'cometsTotal', 'lifeComets', 'novaTotal', 'novaBank', 'prestiges', 'sing', 'singBank', 'bigbangs', 'chalT', 'stage', 'runT'])
    if (typeof o[k] === 'number') o[k] = Math.min(1e300, Math.max(0, o[k]));
  const plain = v => v && typeof v === 'object' && !Array.isArray(v);
  const keep = (m, ok) => { const r = {}; if (plain(m)) for (const k of Object.keys(m)) if (ok(m[k])) r[k] = m[k]; return r; };
  const fin = v => typeof v === 'number' && Number.isFinite(v), flag = v => v === true || fin(v), lvl = v => fin(v) && v >= 0 && v < 1e6;
  o.upg = keep(o.upg, flag); o.meta = keep(o.meta, flag); o.ach = keep(o.ach, flag); o.chalDone = keep(o.chalDone, flag);
  o.gal = keep(o.gal, lvl); o.ast = keep(o.ast, lvl); o.st = keep(o.st, fin);
  if ('mast' in o) o.mast = fin(o.mast) ? Math.min(500, Math.max(0, o.mast)) : 0;   // la Maîtrise coûte ×1,5 par rang : 500 est hors d'atteinte
  o.ord.list = o.ord.list.filter(e => plain(e) && typeof e.k === 'string' && ORD_CUR[e.k] && fin(e.n) && e.n > 0);
  o.log = o.log.filter(e => Array.isArray(e) && e.length >= 2 && fin(e[0]) && typeof e[1] === 'string').slice(-80);
  if ('dq' in o) {   // veille du jour : forme exacte ou on la retire (elle se recrée)
    const d = o.dq;
    if (!(plain(d) && fin(d.day) && Array.isArray(d.ids) && d.ids.length === 3 && d.ids.every(i => typeof i === 'string' && i in DQ) && plain(d.p) && plain(d.got))) delete o.dq;
    else { d.p = keep(d.p, fin); d.got = keep(d.got, flag); d.all = fin(d.all) ? d.all : 0; d.streak = fin(d.streak) ? d.streak : 0; }
  }
  return o;
}
let S = fresh();
let idleT = 0, streak = 0, lastClk = 0;   // secondes sans clic manuel (Contemplation), série de clics en cours

const has = id => !!S.meta[id];
function fmt(n) {
  if (!isFinite(n)) return '∞';
  const sci = () => { const [mn, ex] = n.toExponential(2).split('e'); return (+mn).toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + 'e' + ex.replace('+', ''); };
  if (SCI && n >= 1e6) return sci();
  if (n < 1000) return n < 10 && n % 1 ? n.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : Math.floor(n).toString();
  if (n < 1e6) return num(Math.floor(n));
  const units = ['M', 'G', 'T', 'P', 'E', 'Z', 'Y', 'R', 'Q'];
  const e = Math.floor(Math.log10(n) / 3) - 2;
  if (e >= units.length) return sci();
  return (n / Math.pow(1000, e + 2)).toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '\u00a0' + units[e];
}

// ---------- calculs ----------
function genMult(i) {
  let m = 1;
  for (const u of UPGRADES) if (S.upg[u.id] && u.fx.gen === i) m *= u.fx.mult;
  const mk = has('m_mile2') ? 2.6 : has('m_mile') ? 2.5 : 2; for (const t of MILESTONES) if (S.gens[i] >= t) m *= mk;
  if (has('m_syn') && i > 0) m *= 1 + S.gens[i - 1] * 0.005;   // chaque forge du rang d'en dessous : +0,5 %
  if (i < 3 && chalDone('c_short')) m *= 3;
  if (i >= 3 && i <= 5 && chalDone('c_late')) m *= 2;
  const sk = has('m_syn2') ? 2 : 1;   // synergies : la petite forge +5 % par grande, la grande +0,1 % par petite
  SYN.forEach(([a, b], k) => { if (!S.upg['syn' + k]) return; if (i === a) m *= 1 + 0.05 * sk * S.gens[b]; else if (i === b) m *= 1 + 0.001 * sk * S.gens[a]; });
  if (i >= 10 && has('m_quasar2')) m *= 3;
  for (const b of S.buffs) if (b.type === 'conj' && b.g.includes(i)) m *= b.m;   // conjonction : deux forges alignées
  return m;
}
const novaPct = () => 0.05 + (has('m_nova') ? 0.01 : 0) + (has('m_nova2') ? 0.01 : 0) + (has('m_nova3') ? 0.01 : 0);   // +5 % par Nova, plafond doux à 100 Novae (effNova)
function globalMult() {
  let m = 1;
  for (const u of UPGRADES) if (S.upg[u.id] && u.fx.global) m *= u.fx.global;
  m *= 1 + effNova() * novaPct();
  const na = Object.keys(S.ach).length;
  m *= 1 + na * (has('m_ach3') ? 0.07 : has('m_ach2') ? 0.05 : has('m_ach') ? 0.03 : 0.01);
  for (const u of UPGRADES) if (S.upg[u.id] && u.fx.cab) m *= 1 + na * u.fx.cab;   // cabinets : +0,5 % par succès
  m *= 1 + stageOf() * (has('m_stage') ? 0.15 : 0.05);   // stades de l'étoile
  if (has('m_idle')) m *= 1 + Math.min(60, idleT / 60) * 0.01;   // Contemplation : +1 % par minute sans cliquer (60 % max)
  if (has('m_sn')) m *= 1 + Math.min(50, S.prestiges) * 0.02;   // Mémoire des cendres : +2 % par Supernova (100 % max)
  if (has('m_buffs')) m *= 1 + 0.25 * S.buffs.length;
  if (has('m_omega')) m *= 10;
  if (has('m_omega2')) m *= 3;
  m *= 1 + ORD_RANK * rank();   // rang de compagnonnage (Commandes)
  if (S.mast && !S.chal) m *= Math.pow(mastK(), S.mast);
  m *= Math.pow(1.1, astK('a_crucible')) * (1 + na * 0.002 * astK('a_crown'));   // Astérismes : le Creuset, la Couronne
  if (has('m_sing')) m *= 3;
  if (chalDone('c_hands')) m *= 1.5;
  if (chalDone('c_few')) m *= 1.2;
  m *= 1 + effSing() * (gal('g_big') ? 0.2 : 0.1);
  if (S.eng && !S.chal) m *= Math.pow(1.25, S.eng);
  if (inChal('c_dim')) m *= 0.1;
  if (boostOn()) m *= 2;   // vidéo « ×2 pendant 4 h » ou achat « Moteur éternel » (application)
  for (const b of S.buffs) m *= buffMult(b);
  return m;
}
function baseDps() { let d = 0; GENS.forEach((g, i) => d += S.gens[i] * g.prod * genMult(i)); return d; }
function dps() { return baseDps() * globalMult(); }
// revenu de l'Automate, compté dans le « /s » affiché et dans les gains hors ligne
const autoDps = () => has('m_auto') && !inChal('c_hands') ? autoRate() * clickValue() * (1 + critP(true) * (critX() - 1)) : 0;
const totalDps = () => dps() + autoDps();
function clickValue() {
  if (inChal('c_hands') || (!has('m_eclipse') && S.buffs.some(b => b.type === 'eclipse'))) return 0;
  let c = 1;
  for (const u of UPGRADES) if (S.upg[u.id] && u.fx.click) c *= u.fx.click;
  if (has('m_click')) c *= 3;
  let pct = 0; for (const u of UPGRADES) if (S.upg[u.id] && u.fx.clickPct) pct += u.fx.clickPct;
  if (has('m_click2')) pct += 0.02;
  if (has('m_click3')) pct += 0.03;
  let cf = 0; for (const u of UPGRADES) if (S.upg[u.id] && u.fx.cf !== undefined) cf += 0.01 * S.gens[u.fx.cf];   // gants indexés : +1 % par forge, sur le clic de base
  c = c * (1 + effNova() * 0.03) * (1 + cf) + dps() * pct;   // (multiplier aussi la part « % de la production » faisait exploser le rythme : ×40 dès la 2e partie)
  if (has('m_streak')) c *= 1 + 0.02 * Math.min(50, streak);   // Cadence : +2 % par clic de la série (×2 max)
  c *= Math.pow(1.25, astK('a_hammer'));   // Astérisme du Marteau
  for (const b of S.buffs) if (b.type === 'click') c *= 777; else if (b.type === 'void') c *= 100; else if (b.type === 'flare') c *= flareK();
  return c;
}
const flareK = () => (has('m_flare') ? 30 : 10) * (upgOn('sky3') ? 2 : 1);
const growth = () => inChal('c_infl') ? 1.25 : (has('m_econ') ? 1.14 : 1.15) - (chalDone('c_infl') ? 0.005 : 0);
const periPct = () => upgOn('sky5') ? 40 : 30;
const periK = () => S.buffs.some(b => b.type === 'peri') ? 1 - periPct() / 100 : 1;   // périhélie : forges 30 % moins chères
const genBase = i => GENS[i].cost * periK() * (has('m_cheap') ? 0.9 : 1) * (has('m_cheap2') ? 0.9 : 1);
function costN(i, n) { const r = growth(), b = genBase(i) * Math.pow(r, S.gens[i]); return b * (Math.pow(r, n) - 1) / (r - 1); }
function maxAffordable(i) {
  const r = growth(), b = genBase(i) * Math.pow(r, S.gens[i]);
  return Math.max(0, Math.floor(Math.log(S.dust * (r - 1) / b + 1) / Math.log(r)));
}
const upgCost = u => u.cost * (has('m_upg') ? 0.75 : 1) * (has('m_upg2') ? 0.8 : 1) * (chalDone('c_noupg') ? 0.85 : 1);
// v2 : les Novae suivent la racine CUBIQUE de toute la poussière produite depuis le dernier Big Bang (comme les puces
// célestes de Cookie Clicker) : pour gagner autant qu'à la run précédente, il faut produire bien plus — la carte se remplit
// en dizaines d'heures, pas en deux.
const novaMult = () => (1 + 0.03 * astK('a_scales')) * (has('m_crunch') ? 2 : 1) * (has('m_crunch2') ? 1.5 : 1) * (has('m_crunch3') ? 1.5 : 1) * (chalDone('c_dim') ? 1.25 : 1) * (1 + 0.5 * effSing());
// Courbe des Novae, sur le total cumulé depuis le dernier Big Bang : racine cubique jusqu'à 1e11 (premières parties
// généreuses), racine 5e au-delà. La production réagit à peu près à la puissance 6 du multiplicateur de départ d'une
// partie : en racine cubique pure, chaque partie rapportait ~500× la précédente et la Constellation était finie en 2 h.
// au-delà de 1e20, racine 9e : les multiplicateurs de fin de partie s'empilent et faisaient exploser les gains (arbre fini en 4 h)
const novaRaw = tot => tot <= NOVA.x ? Math.cbrt(Math.max(0, tot) / NOVA.d) : tot <= NOVA.x2 ? Math.cbrt(NOVA.x / NOVA.d) * Math.pow(tot / NOVA.x, 1 / NOVA.r) : Math.cbrt(NOVA.x / NOVA.d) * Math.pow(NOVA.x2 / NOVA.x, 1 / NOVA.r) * Math.pow(tot / NOVA.x2, 1 / NOVA.r2);
const novaCurve = tot => novaRaw(tot) * novaMult();
function novaGainAt(total) { const b = S.snBase || 0; return Math.max(0, Math.floor(novaCurve(b + total)) - Math.floor(novaCurve(b))); }
function novaGain() { if (S.chal) return 0; return novaGainAt(S.runTotal); }
// multiplicateur de production d'un effet en cours (les clics ×777 / ×100 sont comptés dans clickValue)
function buffMult(b) { return b.type === 'frenzy' ? (has('m_comet3') ? 10 : 7) : b.type === 'meteor' ? 77 : b.type === 'eclipse' ? (has('m_eclipse') ? 6 : 2) * (upgOn('sky0') ? 1.5 : 1) : b.type === 'echo' ? (has('m_echo') ? 30 : 15) : b.type === 'surge' ? b.m : b.type === 'aurora' ? auroraK() : 1; }
const auroraK = () => (has('m_aurora') ? 3 : 1.5) * (upgOn('sky4') ? 1.5 : 1);
const conjK = () => (has('m_conj') ? 5 : 3) * (upgOn('sky2') ? 1.5 : 1);
function luck() { let l = 1; for (const u of UPGRADES) if (S.upg[u.id] && u.fx.luck) l += u.fx.luck; if (has('m_comet')) l *= 2; if (has('m_shower')) l *= 1.5; if (S.buffs.some(b => b.type === 'aurora')) l *= 2; if (has('m_lucky')) l *= 1.5; if (chalDone('c_rush')) l *= 1.25; return l * (1 + 0.06 * astK('a_lyre')); }

// ---------- monétisation (application Android uniquement ; sur le web, PT_MON n'existe pas) ----------
const BOOST_H = 4, BOOST_MAX_H = 8, ETERNAL = 'eternal_boost';
const MON = () => window.PT_MON;
const eternal = () => !!(MON() && MON().owns(ETERNAL));
const boostLeft = () => Math.max(0, (S.adBoostUntil || 0) - Date.now());
const boostOn = () => eternal() || boostLeft() > 0;
let offPending = 0, offUntil = 0;   // gains hors-ligne qu'une vidéo peut doubler (proposé une minute)
function hm(ms) { const m = Math.ceil(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`; }
async function watchBoost() {
  if (!MON() || !(await MON().reward('boost'))) return;
  S.adBoostUntil = Math.min(Date.now() + BOOST_MAX_H * 3600e3, Math.max(Date.now(), S.adBoostUntil || 0) + BOOST_H * 3600e3);
  toast(t('sf.boostOn')); flash = 0.4; save(); refresh(true);
}
// Carte « Bon retour » : durée d'absence, gains, et (application) le bouton pour les doubler
function welcomeBack(away, v) {
  if (away < 300) { toast(t('sf.away', { v: fmt(v) })); return; }
  let o = $('sf-back');
  if (!o) {
    o = document.createElement('div'); o.className = 'overlay hidden'; o.id = 'sf-back';
    o.innerHTML = '<div class="card"><h2></h2><p class="sf-backtxt"></p><button class="btn bp-vid hidden" id="sf-backdbl"></button><button class="btn" id="sf-backok" data-back></button></div>';
    $('tab-forge').appendChild(o);
    $('sf-backok').onclick = () => o.classList.add('hidden');
    $('sf-backdbl').onclick = async () => { await watchOffline(); o.classList.add('hidden'); };
  }
  o.querySelector('h2').textContent = t('sf.backTitle');
  o.querySelector('.sf-backtxt').innerHTML = t('sf.backTxt', { time: hm(away * 1000), v: fmt(v) }) + (has('m_off') ? '' : '<br><span class="muted small">' + t('sf.backHint') + '</span>');
  const canAd = !!(MON() && MON().canReward());
  $('sf-backdbl').classList.toggle('hidden', !canAd); $('sf-backdbl').textContent = t('sf.offDouble', { v: fmt(v) });
  $('sf-backok').textContent = t('sf.backOk');
  o.classList.remove('hidden');
}
async function watchOffline() {
  const v = offPending;
  if (!v || !MON() || !(await MON().reward('offline'))) return;
  earn(v); offPending = 0; toast(t('sf.offDoubled', { v: fmt(v) })); save(); refresh(true);
}

// ---------- actions ----------
function earn(v) { S.dust += v; S.runTotal += v; S.lifeTotal += v; }
let buyMult = 1;
function buyGen(i) {
  if (inChal('c_short') && i > 2 || sealed(i)) return;
  if (GENS[i].meta && !has(GENS[i].meta)) return;
  let n = buyMult === 'max' ? maxAffordable(i) : buyMult;
  if (inChal('c_few')) n = Math.min(n, FEW_CAP - S.gens[i]);
  if (n <= 0) return;
  const c = costN(i, n);
  if (c > S.dust) return;
  buzz(10); S.dust -= c; S.gens[i] += n; window.ptEvent && window.ptEvent('sf_forges', n); dqAdd('forges', n);
  anvil(660 + i * 40, 0.045);
  refresh(true);
}
// les moins chères d'abord : ce que « Tout acheter » prendrait avec la poussière actuelle
function affordableUpg() {
  let d = S.dust; const out = [];
  for (const u of UPGRADES.filter(u => !S.upg[u.id] && u.req(S)).sort((a, b) => upgCost(a) - upgCost(b))) { const c = upgCost(u); if (c > d) break; d -= c; out.push(u); }
  return out;
}
function buyAllUpg() {
  if (inChal('c_noupg')) { toast(t('sf.ascetic')); return; }
  const l = affordableUpg(); if (!l.length) return;
  for (const u of l) { S.dust -= upgCost(u); S.upg[u.id] = 1; } S.st.nUpg = st('nUpg') + l.length;
  bell(880, 0.6, 0.04); bell(1320, 0.6, 0.03, 0.06); bell(1760, 0.7, 0.025, 0.12);
  toast(t('sf.boughtN', { n: l.length }));
  refresh(true);
}
function buyUpg(u) {
  const c = upgCost(u);
  if (inChal('c_noupg')) { toast(t('sf.ascetic')); return; }
  if (S.upg[u.id] || c > S.dust || !u.req(S)) return;
  buzz(10); S.dust -= c; S.upg[u.id] = 1; S.st.nUpg = st('nUpg') + 1;
  bell(880, 0.6, 0.04); bell(1320, 0.6, 0.03, 0.06);
  refresh(true);
}
function buyMeta(m) {
  if (S.meta[m.id] || S.novaBank < m.cost || !m.req.every(r => S.meta[r])) return;
  S.novaBank -= m.cost; S.meta[m.id] = 1;
  toast(t('sf.unlocked', { ic: '✦', name: m.name }));
  sfx(660, 0.2, 'sine'); sfx(990, 0.3, 'sine', 0.1);
  refresh(true);
}
// Repart de zéro en gardant tout ce qui est permanent (utilisé par Supernova et par les défis).
function resetRun(extra) {
  const snBase = (extra && extra.prestiges > S.prestiges) ? (S.snBase || 0) + S.runTotal : (S.snBase || 0);
  const keep = { snBase, mast: S.mast || 0, novaTotal: S.novaTotal, novaBank: S.novaBank, meta: S.meta, ach: S.ach, prestiges: S.prestiges, lifeTotal: S.lifeTotal, lifeClicks: S.lifeClicks, lifeComets: S.lifeComets, st: S.st || {}, stage: S.stage || 0, chalDone: S.chalDone || {}, sing: S.sing || 0, singBank: S.singBank || 0, gal: S.gal || {}, ast: S.ast || {}, eng: S.eng || 0, bigbangs: S.bigbangs || 0, adBoostUntil: S.adBoostUntil || 0, dq: S.dq, ord: S.ord || { list: [], done: 0, swapAt: 0 }, log: S.log || [], ...extra };   // le boost vidéo survit aux Supernovae
  const kept = {};
  if (has('m_keep')) for (const k of ['click0', 'click1', 'click2']) if (S.upg[k]) kept[k] = 1;
  if (has('m_keep2')) for (const k in S.upg) if (/^g\d+t0$/.test(k)) kept[k] = 1;   // les améliorations « I » de chaque forge
  if (has('m_keep3')) for (const k in S.upg) if (/^click[3-7]$/.test(k)) kept[k] = 1;   // les Doigts d'étoile
  S = Object.assign(fresh(), keep); S.upg = kept;
  if (has('m_start3')) [75, 50, 35, 25, 10].forEach((n, i) => { S.gens[i] = n; });   // 75 Étincelles : le succès des « 77 » reste possible
  else if (has('m_start2')) { S.gens[0] = 50; S.gens[1] = 25; S.gens[2] = 15; S.gens[3] = 5; }
  else if (has('m_start')) { S.gens[0] = 10; S.gens[1] = 5; }
}
async function startChal(c) {
  if (S.chal || chalDone(c.id) || S.prestiges < c.need) return;
  if (!await ptConfirm(noEmoji(t('sf.chalConfirm', { ic: c.ic, name: c.name, desc: c.desc, goal: fmt(c.goal), time: c.time ? t('sf.inMin', { n: c.time / 60 }) : '', reward: c.reward })), t('sf.chalStart'))) return;
  chalNow(c); flash = 0.6; toast(t('sf.chalStarted', { ic: '✦', name: c.name })); sfx(330, 0.4, 'square', 0.05);
  save(); refresh(true);
}
// cœur du lancement d'un défi, sans confirmation (aussi utilisé par tools/sf-long.mjs)
function chalNow(c) {
  resetRun({ chal: c.id, chalT: 0 });
  S.gens[0] = Math.max(S.gens[0], 10); S.gens[1] = Math.max(S.gens[1], 5);   // départ du Pack de démarrage : jamais de départ mort (Mains libres)
  if (c.id === 'c_late') [30, 20, 10].forEach((n, i) => { S.gens[i] = Math.max(S.gens[i], n); });   // forges 1–3 scellées : le départ leur est offert
  comet = null;
}
async function quitChal(silent) {
  if (!S.chal) return;
  if (!silent && !await ptConfirm(noEmoji(t('sf.chalQuitQ')), t('sf.giveUp'))) return;
  resetRun({ chal: null }); save(); refresh(true);
}
function checkChal(dt) {
  if (!S.chal) return;
  const c = CHALS.find(x => x.id === S.chal);
  S.chalT += dt;
  if (c.time && S.chalT > c.time) { toast(t('sf.chalTimeUp', { name: c.name })); quitChal(true); return; }
  if (S.runTotal >= c.goal) {
    S.chalDone[c.id] = 1; S.chal = null; logEv('chal', c.id);
    toast(t('sf.chalWin', { name: c.name, reward: c.reward })); flash = 0.8;
    sfx(660, 0.3, 'triangle', 0.08); sfx(990, 0.4, 'triangle', 0.06);
    save(); refresh(true);
  }
}

async function bigBang() {
  if (S.chal) { toast(t('sf.bbChal')); return; }
  const g = singGain();
  if (S.novaTotal < BIGBANG_MIN || g < 1) return;
  if (!await ptConfirm(noEmoji(t('sf.bbConfirm', { nova: num(S.novaTotal), g, np: Math.round((effSing((S.sing || 0) + g) - effSing()) * 50), pp: Math.round((effSing((S.sing || 0) + g) - effSing()) * (gal('g_big') ? 20 : 10)) })), t('sf.bbOk'))) return;
  bbNow();
  flash = 1.5; sfx(60, 2, 'sawtooth', 0.1); sfx(90, 2, 'triangle', 0.08);
  toast(t('sf.bbToast', { n: g }));
  checkAch(); save(); refresh(true);
}
// cœur du Big Bang, sans confirmation (aussi utilisé par tools/sf-long.mjs)
function bbNow() {
  const g = singGain(); if (S.chal || S.novaTotal < BIGBANG_MIN || g < 1) return 0;
  const start = gal('g_nova') ? 10 : 0;
  resetRun({ snBase: 0, mast: 0, novaTotal: start, novaBank: start, meta: {}, sing: (S.sing || 0) + g * (has('m_genesis') ? 2 : 1), singBank: (S.singBank || 0) + g, bigbangs: (S.bigbangs || 0) + 1 });
  if (gal('g_nova')) S.meta = { m_click: 1 };
  S.st.snLast = 0; S.st.dpsLast = 0;   // les commandes repartent de la première Supernova d'après
  logEv('bb', S.bigbangs);
  return g;
}
function buyGal(x) {
  if (gal(x.id) || (S.singBank || 0) < x.cost) return;
  S.singBank -= x.cost; S.gal[x.id] = 1; toast(t('sf.unlocked', { ic: '✦', name: x.name })); sfx(660, 0.3, 'triangle', 0.08); refresh(true);
}

async function prestige() {
  if (S.chal) { toast(t('sf.snChal')); return; }
  const g = novaGain();
  if (g < 1) return;
  const warn = g <= 3 ? t('sf.snWarn', { n: novaGainAt(S.runTotal * 4) }) : '';
  if (!await ptConfirm(noEmoji(t('sf.snConfirm', { g: fmt(g), n: g, pct: Math.round((soft(S.novaTotal + g, NOVA.cap) - effNova()) * novaPct() * 100), warn })), t('sf.snOk'))) return;
  buzz([40, 40, 90]); snNow();
  snAnim = 1.8; snBoom = false;
  sfx(110, 1.2, 'sawtooth', 0.08);
  toast(t('sf.snToast', { n: g })); dqAdd('snova');
  checkAch(); save(); refresh(true);
}

// cœur de la Supernova, sans confirmation (aussi utilisé par tools/sf-long.mjs) ; rend le gain
function snNow() {
  const g = novaGain(); if (S.chal || g < 1) return 0;
  if (S.runT < 300) S.st.snFast = 1;
  S.st.snBest = Math.max(st('snBest'), g); S.st.snLast = g; S.st.dpsLast = totalDps();
  ordEvent('sn', g);
  resetRun({ novaTotal: S.novaTotal + g, novaBank: S.novaBank + g, prestiges: S.prestiges + 1 });
  if ([1, 10, 50, 100, 250].includes(S.prestiges)) logEv('sn', S.prestiges);
  return g;
}

// ---------- comètes dorées ----------
let comet = null, nextComet = 40 + Math.random() * 60;
const buffDur = () => (has('m_long') ? 2 : 1) * (chalDone('c_rush') ? 1.25 : 1) * (1 + 0.06 * astK('a_clepsydra'));
function spawnComet() {
  const fromLeft = Math.random() < 0.5;
  const meteor = Math.random() < 0.08 * luck() * (has('m_meteor') ? 2 : 1);   // rare, plus fréquent avec la Chance
  const dark = !meteor && (S.prestiges || 0) >= 1 && Math.random() < 0.12;   // comète sombre : bonus fort ou perte, au choix du joueur
  comet = { meteor, dark, x: fromLeft ? -0.1 : 1.1, y: 0.15 + Math.random() * 0.5, vx: (fromLeft ? 1 : -1) * (0.05 + Math.random() * 0.03) / (0.8 + luck() * 0.2) / (has('m_comet3') ? 2 : 1), vy: 0.01 * (Math.random() - 0.5), t: 0 };
}
function catchComet() {
  buzz([12, 30, 12]);
  window.ptEvent && window.ptEvent('sf_comets', 1); dqAdd('comets');
  S.cometsTotal++; S.lifeComets++;
  const r = Math.random();
  if (comet.meteor) {
    const md = 7 * buffDur() * (has('m_meteor') ? 2 : 1); S.buffs.push({ type: 'meteor', t: md, max: md }); toast(t('sf.meteorT', { s: md })); flash = 0.5; S.st.meteor = st('meteor') + 1;
  } else if (comet.dark) {
    S.st.dark = st('dark') + 1;
    if (r < 0.5 || (r < 0.8 && has('m_dark'))) { const d = 20 * buffDur(); S.buffs.push({ type: 'echo', t: d, max: d }); toast(t('sf.echoT', { s: d, m: has('m_echo') ? 30 : 15 })); flash = 0.6; }   // Ombre apprivoisée : la perte devient un écho
    else if (r < 0.8) { const v = Math.min(S.dust * 0.05, dps() * 1800); S.dust -= v; S.st.drain = st('drain') + 1; toast(t('sf.drainT', { v: fmt(v) })); }
    else { const d = 10 * buffDur() * (has('m_echo') ? 2 : 1); S.buffs.push({ type: 'void', t: d, max: d }); toast(t('sf.voidT', { s: d })); }
  } else if (r < 0.42) {
    const v = (Math.min(S.dust * 0.15, dps() * 900) + 13) * (has('m_shower') ? 3 : 1) * (has('m_gold') ? 5 : 1) * (upgOn('cmt0') ? 2 : 1);
    earn(v); toast(t('sf.goldRain', { v: fmt(v) }));
  } else if (r < 0.9 && r >= 0.78 && S.gens.some((n, i) => n > 0 && !GENS[i].meta)) {
    // élan de forge (le « bâtiment spécial » de Cookie Clicker) : +10 % par forge possédée d'un type tiré au sort
    const own = S.gens.map((n, i) => [n, i]).filter(([n, i]) => n > 0), [n, i] = own[(Math.random() * own.length) | 0], d = 30 * buffDur(), m = 1 + n * (0.1 + (has('m_surge') ? 0.1 : 0) + (upgOn('cmt2') ? 0.05 : 0));
    S.buffs.push({ type: 'surge', t: d, max: d, m, g: i }); S.st.maxSurge = Math.max(st('maxSurge'), m); toast(t('sf.surgeT', { gen: GENS[i].name, m: fmt(m), s: d }));
  } else if (r < 0.85) {
    const d = 60 * buffDur() * (upgOn('cmt1') ? 1.5 : 1); S.buffs.push({ type: 'frenzy', t: d, max: d }); toast(t('sf.frenzyT', { s: d, m: has('m_comet3') ? 10 : 7 }));
  } else {
    S.buffs.push({ type: 'click', t: 13 * buffDur(), max: 13 * buffDur() }); toast(t('sf.strikeT', { s: 13 * buffDur() }));
  }
  sfx(1200, 0.3, 'sine', 0.1); sfx(1600, 0.3, 'sine', 0.08);
  for (let k = 0; k < 40; k++) parts.push({ x: comet.x * cw, y: comet.y * ch, vx: (Math.random() - .5) * 8, vy: (Math.random() - .5) * 8, life: 1, col: comet.dark ? '#7a3cff' : comet.meteor ? '#d9a8ff' : '#ffd84d', s: 3 });
  comet = null; nextComet = (60 + Math.random() * 120) / luck();
  refresh(true);
}

// ---------- son ----------
let actx = null;
function sfx(f, d = 0.05, type = 'sine', v = 0.05) {
  if (window.PT_MUTE) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(v, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + d);
    o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + d);
  } catch (e) {}
}

// 1.11 : la forge sonne comme du métal frappé — partiels inharmoniques d'une cloche (1 ; 2,76 ; 5,4) qui s'éteignent
// vite, et pour un achat de forge un coup de marteau (bruit bref filtré) sur l'enclume
function bell(f, d = 0.5, v = 0.05, delay = 0) {
  if (window.PT_MUTE) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = actx.currentTime + delay;
    [[1, 1, 1], [2.76, 0.45, 0.55], [5.4, 0.22, 0.3]].forEach(([m, a, k]) => {
      const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f * m;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v * a, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d * k);
      o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + d * k + 0.02);
    });
  } catch (e) {}
}
function anvil(f, v = 0.05) {
  if (window.PT_MUTE) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = actx.currentTime, len = Math.floor(actx.sampleRate * 0.03), buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const src = actx.createBufferSource(), bp = actx.createBiquadFilter(), g = actx.createGain();
    src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = f * 3; bp.Q.value = 4; g.gain.value = v * 1.6;
    src.connect(bp); bp.connect(g); g.connect(actx.destination); src.start(t0);
  } catch (e) {}
  bell(f, 0.35, v * 0.7);
}

// ---------- rendu de l'étoile ----------
const cv = $('sf-canvas'), cx2 = cv.getContext('2d');
let snAnim = 0, snBoom = false;
let cw = 0, ch = 0, dpr = 1, pulse = 0, flash = 0, parts = [], floats = [], bgStars = [];
function resizeStar() {
  const r = cv.getBoundingClientRect(); if (!r.width) return;
  dpr = Math.min(2, devicePixelRatio || 1); cw = r.width; ch = r.height;
  cv.width = cw * dpr; cv.height = ch * dpr;
  bgStars = Array.from({ length: 70 }, () => ({ x: Math.random() * cw, y: Math.random() * ch, s: Math.random() * 1.5 + 0.3, p: Math.random() * 6 }));
}
// l'étoile grossit quand le cadre est bas (mobile) : les orbites se resserrent pour tenir
const starR = () => Math.min(cw, ch) * (ch < 260 ? 0.3 : 0.2) * starK();
// taille du stade (cadre bas : écart resserré pour tenir) ; pendant l'évolution, l'étoile passe de l'ancienne taille à la nouvelle avec un rebond
let evoAnim = 0, evoFrom = 0;
const evoQ = () => 1 - evoAnim / 2.6;   // 0 → 0,3 : l'étoile se contracte ; 0,3 : éclat ; puis elle gonfle jusqu'à sa nouvelle taille
const shownStage = () => evoAnim > 0 && evoQ() < 0.3 ? evoFrom : (S.stage || 0);
function starK() {
  const sm = ch < 260, f = k => sm ? 0.86 + (k - 0.72) * 0.5 : k, k1 = f(STAGES[S.stage || 0].k);
  if (evoAnim <= 0) return k1;
  const q = evoQ(), k0 = f(STAGES[evoFrom].k);
  return q < 0.3 ? k0 * (1 - 0.25 * q / 0.3) : k0 * 0.75 + (k1 * (1 + 0.12 * Math.sin((q - 0.3) / 0.7 * Math.PI)) - k0 * 0.75) * Math.min(1, (q - 0.3) / 0.35);
}
// gravure du disque : hachures croisées et pointillé sur la face à l'ombre (calculée une fois par taille, puis recopiée)
let engC = null, engR = 0;
function engraving(r) {
  const rq = Math.round(r); if (engC && engR === rq) return engC;
  engR = rq; engC = document.createElement('canvas'); const s = Math.ceil(rq * 2 + 4); engC.width = engC.height = Math.ceil(s * dpr);
  const g = engC.getContext('2d'); g.scale(dpr, dpr); g.translate(s / 2, s / 2);
  g.beginPath(); g.arc(0, 0, rq, 0, Math.PI * 2); g.clip();
  g.beginPath(); g.rect(-s, -s, 2 * s, 2 * s); g.arc(-rq * 0.32, -rq * 0.36, rq * 0.98, 0, Math.PI * 2); g.clip('evenodd');   // croissant d'ombre
  g.strokeStyle = 'rgba(70,45,15,.22)'; g.lineWidth = 0.8;
  for (let k = -14; k <= 14; k++) { const y = k * rq / 12; g.beginPath(); g.moveTo(-rq, y); g.quadraticCurveTo(0, y + rq * 0.22, rq, y); g.stroke(); }
  g.strokeStyle = 'rgba(70,45,15,.14)'; g.rotate(0.9);
  for (let k = -14; k <= 14; k++) { const y = k * rq / 10; g.beginPath(); g.moveTo(-rq, y); g.quadraticCurveTo(0, y + rq * 0.18, rq, y); g.stroke(); }
  g.rotate(-0.9);
  let h = 7; const rn = () => ((h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0) / 4294967296);
  g.fillStyle = 'rgba(60,38,12,.35)'; for (let k = 0; k < 260; k++) { const a = rn() * Math.PI * 2, d = rq * Math.sqrt(0.35 + rn() * 0.65); g.fillRect(Math.cos(a) * d, Math.sin(a) * d, 0.9, 0.9); }
  return engC;
}
function drawStar(dt, time) {
  const c = cx2; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, cw, ch);
  bgStars.forEach(s => { c.globalAlpha = 0.3 + 0.3 * Math.sin(time * 1.5 + s.p); c.fillStyle = '#fff'; c.fillRect(s.x, s.y, s.s, s.s); });
  c.globalAlpha = 1;
  // Supernova : effondrement (0,6 s), éclair, puis l'étoile renaît pendant que l'onde de choc s'étend
  let snK = -1, snScale = 1;
  if (snAnim > 0) {
    snAnim = Math.max(0, snAnim - dt); snK = 1 - snAnim / 1.8;
    snScale = snK < 0.33 ? 1 - Math.pow(snK / 0.33, 2) * 0.82 : 0.18 + (1 - Math.pow(1 - (snK - 0.33) / 0.67, 3)) * 0.82;
    if (!snBoom && snK >= 0.33) { snBoom = true; flash = 1; sfx(55, 1.4, 'sawtooth', 0.09); for (let k = 0; k < 90; k++) { const a = Math.random() * 6.3, v = 3 + Math.random() * 9; parts.push({ x: cw / 2, y: ch / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1.4, col: ['#fff4d0', '#f3d48a', '#9fc7ff', '#ffffff'][k % 4], s: 2 + Math.random() * 3 }); } }
  }
  const X = cw / 2, Y = ch / 2, R = starR() * (1 + pulse * (calm() ? 0.02 : 0.08)) * snScale;
  pulse = Math.max(0, pulse - dt * 5);
  // couleur spectrale : jaune au début, blanc puis bleu-blanc à mesure que les Novae s'accumulent
  // couleur et ornements du stade d'évolution (naine rouge → … → quasar)
  const sg = shownStage(), stg = STAGES[sg], hue = stg.h, sat = stg.s, sp = sg / (STAGES.length - 1);
  if (evoAnim > 0) { const q0 = 1 - evoAnim / 2.6; evoAnim = Math.max(0, evoAnim - dt); const q = 1 - evoAnim / 2.6; if (q0 < 0.3 && q >= 0.3) evoBurst(hue, sat); }
  const frenzy = S.buffs.some(b => b.type === 'frenzy');
  const lim = Math.min(cw, ch) * 0.49;
  // astrolabe : anneaux gravés, graduations, glyphes de constellations (tournent lentement, en sens contraires)
  const ringA = 0.5 + pulse * 0.5;
  [[1.55, 72, 0.05], [1.95, 36, -0.03], [2.4, 12, 0.012]].forEach(([k, n, w], ri) => {
    const rr = Math.min(R * k, lim - 4 - ri * 2); if (rr < R * 1.2) return;
    c.save(); c.translate(X, Y); c.rotate(time * w * (frenzy ? 4 : 1));
    c.strokeStyle = `rgba(184,151,85,${0.55 * ringA + 0.2})`; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, rr, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = `rgba(243,212,138,${0.45 * ringA + 0.25})`;
    for (let k2 = 0; k2 < n; k2++) { const a = k2 / n * Math.PI * 2, l = k2 % (n / 12) ? 4 : 9; c.beginPath(); c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); c.lineTo(Math.cos(a) * (rr - l), Math.sin(a) * (rr - l)); c.stroke(); }
    if (ri === 2) for (let z = 0; z < 12; z++) {   // douze petites constellations, quelques étoiles reliées
      const a = (z + 0.5) / 12 * Math.PI * 2, gx = Math.cos(a) * (rr - 20), gy = Math.sin(a) * (rr - 20);
      const pts = [0, 1, 2, 3].map(q => [gx + Math.sin(z * 7.3 + q * 2.1) * 6, gy + Math.cos(z * 3.1 + q * 1.7) * 6]);
      c.strokeStyle = 'rgba(243,212,138,.45)'; c.beginPath(); pts.forEach(([x2, y2], q) => q ? c.lineTo(x2, y2) : c.moveTo(x2, y2)); c.stroke();
      c.fillStyle = '#f3d48a'; pts.forEach(([x2, y2]) => c.fillRect(x2 - 1, y2 - 1, 2, 2));
    }
    c.restore();
  });
  // orbites des forges : ellipses pointillées dorées, les forges y passent en points lumineux
  GENS.forEach((g, i) => {
    if (!S.gens[i]) return;
    const small = ch < 260, orb = R * (small ? 1.3 + i * 0.14 : 1.5 + i * 0.22);
    if (small ? orb * 0.42 > ch * 0.5 || orb > cw * 0.48 : orb > Math.min(cw, ch) * 0.5) return;
    c.setLineDash([2, 6]); c.strokeStyle = 'rgba(243,212,138,.18)'; c.beginPath(); c.ellipse(X, Y, orb, orb * 0.42, -0.3, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    const n = Math.min(S.gens[i], small ? 7 : 14), co = Math.cos(-0.3), si = Math.sin(-0.3);
    // 1.11 : plus de pastilles de couleur (confettis) — des repères d'atlas à l'encre dorée, une forme par forge
    // (point, anneau, étoile à quatre branches, croix pointée), pleins devant l'étoile, au trait derrière
    const shape = small ? 0 : i % 4; c.lineWidth = 1;   // petit cadre (téléphone) : des points seulement, moins chargé
    for (let k = 0; k < n; k++) {
      const a = time * (0.5 - i * 0.035) + k * Math.PI * 2 / n + i, ca = Math.cos(a) * orb, sa = Math.sin(a) * orb * 0.42;
      const front = Math.sin(a) > 0, px = X + ca * co - sa * si, py = Y + ca * si + sa * co, z = (front ? 2.6 : 1.9) * (small ? 0.75 : 1);
      const ink = front ? (i % 2 ? '#efe2bf' : '#f3d48a') : 'rgba(184,151,85,.6)';
      c.fillStyle = ink; c.strokeStyle = ink; c.beginPath();
      if (shape === 0) { c.arc(px, py, z * 0.8, 0, Math.PI * 2); front ? c.fill() : c.stroke(); }
      else if (shape === 1) { c.arc(px, py, z, 0, Math.PI * 2); c.stroke(); if (front) { c.beginPath(); c.arc(px, py, 0.8, 0, Math.PI * 2); c.fill(); } }
      else if (shape === 2) { const q = z * 1.5; c.moveTo(px, py - q); c.lineTo(px + q * 0.3, py - q * 0.3); c.lineTo(px + q, py); c.lineTo(px + q * 0.3, py + q * 0.3); c.lineTo(px, py + q); c.lineTo(px - q * 0.3, py + q * 0.3); c.lineTo(px - q, py); c.lineTo(px - q * 0.3, py - q * 0.3); c.closePath(); front ? c.fill() : c.stroke(); }
      else { const q = z * 1.4; c.moveTo(px - q, py); c.lineTo(px + q, py); c.moveTo(px, py - q); c.lineTo(px, py + q); c.stroke(); if (front) { c.beginPath(); c.arc(px, py, 1, 0, Math.PI * 2); c.fill(); } }
    }
  });
  // couronne : halo, plus large et plus dense à chaque stade
  const crn = R * (2 + sg * 0.14), gr = c.createRadialGradient(X, Y, R * 0.5, X, Y, crn);
  gr.addColorStop(0, `hsla(${hue},${sat}%,72%,${0.45 + sp * 0.3})`); gr.addColorStop(0.4, `hsla(${hue},${sat}%,60%,${0.1 + sp * 0.12})`); gr.addColorStop(1, 'hsla(0,0%,0%,0)');
  c.fillStyle = gr; c.beginPath(); c.arc(X, Y, crn, 0, Math.PI * 2); c.fill();
  drawStageBack(c, X, Y, R, sg, hue, sat, time);
  // rayons gravés, comme les soleils des atlas anciens : traits droits et traits ondulés en alternance
  c.save(); c.translate(X, Y); c.rotate(time * 0.03 * (frenzy ? 6 : 1)); c.lineCap = 'round';
  const nRay = 24 + sg * 6, rl = 1 + sg * 0.05;   // plus de rayons, plus longs, à chaque stade
  for (let k = 0; k < nRay; k++) {
    const a = k / nRay * Math.PI * 2, wavy = k % 2, l = R * rl * (wavy ? 1.32 : 1.5 + 0.22 * Math.sin(k * 2.3) + 0.08 * Math.sin(time * 1.3 + k)), r0 = R * 0.98;
    c.strokeStyle = `hsla(${hue},${Math.min(60, sat)}%,82%,${wavy ? 0.32 : 0.45})`; c.lineWidth = wavy ? 0.9 : 1.2; c.beginPath();
    if (!wavy) { c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a) * l, Math.sin(a) * l); }
    else for (let q = 0; q <= 12; q++) { const rr = r0 + (l - r0) * q / 12, off = Math.sin(q * 1.6 + time * 2) * R * 0.025, x = Math.cos(a) * rr - Math.sin(a) * off, y = Math.sin(a) * rr + Math.cos(a) * off; q ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
  }
  c.restore();
  // cœur : plasma (granulation qui bouge), bord assombri, double liseré doré gravé
  c.save(); c.translate(X, Y);
  const core = c.createRadialGradient(-R * 0.15, -R * 0.2, R * 0.05, 0, 0, R);
  core.addColorStop(0, '#fffdf2'); core.addColorStop(0.45, `hsl(${hue},${sat}%,${72 + sp * 12}%)`); core.addColorStop(0.85, `hsl(${hue - 12},${sat}%,${52 + sp * 14}%)`); core.addColorStop(1, `hsl(${hue - 20},${sat}%,${38 + sp * 12}%)`);
  c.shadowColor = `hsl(${hue},${sat}%,65%)`; c.shadowBlur = 18; c.fillStyle = core; c.beginPath(); c.arc(0, 0, R * 0.82, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
  const eg = engraving(R * 0.82); c.drawImage(eg, -eg.width / dpr / 2, -eg.height / dpr / 2, eg.width / dpr, eg.height / dpr);
  c.strokeStyle = `rgba(243,212,138,${0.55 + pulse * 0.45})`; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, R * 0.9, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(243,212,138,.3)'; c.beginPath(); c.arc(0, 0, R * 0.96, 0, Math.PI * 2); c.stroke();
  c.restore();
  drawStageFront(c, X, Y, R, sg, hue, sat, time);
  drawSky(c, X, Y, R, time, dt);
  if (S.buffs.some(b => b.type === 'eclipse')) {
    c.fillStyle = 'rgba(6,6,18,.72)'; c.beginPath(); c.arc(X + R * 0.35, Y - R * 0.1, R * 1.05, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(200,200,255,.35)'; c.lineWidth = 3; c.beginPath(); c.arc(X + R * 0.35, Y - R * 0.1, R * 1.05, 0, Math.PI * 2); c.stroke();
  }
  // comète
  if (comet) {
    const px = comet.x * cw, py = comet.y * ch;
    const tg = c.createLinearGradient(px, py, px - comet.vx * cw * 3, py);
    const cc = comet.dark ? '110,50,200' : comet.meteor ? '198,139,255' : '255,216,77';
    tg.addColorStop(0, `rgba(${cc},.85)`); tg.addColorStop(1, `rgba(${cc},0)`);
    c.strokeStyle = tg; c.lineWidth = comet.meteor ? 14 : 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, py); c.lineTo(px - comet.vx * cw * 3, py - comet.vy * ch * 3); c.stroke();
    c.fillStyle = comet.dark ? '#1a0b2e' : comet.meteor ? '#f0dcff' : '#fff4b0'; c.shadowColor = comet.dark ? '#9a5cff' : comet.meteor ? '#c68bff' : '#ffd84d'; c.shadowBlur = 20; c.beginPath(); c.arc(px, py, 11 + Math.sin(time * 10) * 2, 0, 7); c.fill(); c.shadowBlur = 0;
  }
  // particules + nombres
  parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.1; p.life -= dt * 1.5; c.globalAlpha = Math.max(0, p.life); c.fillStyle = p.col; c.fillRect(p.x, p.y, p.s, p.s); });
  parts = parts.filter(p => p.life > 0);
  c.textAlign = 'center';
  floats.forEach(f => { f.y -= dt * 60; f.life -= dt; c.globalAlpha = Math.max(0, f.life); c.font = f.small ? "13px 'NF Num',Georgia,serif" : f.big ? "30px 'NF Num',Georgia,serif" : "19px 'NF Num',Georgia,serif"; c.lineJoin = 'round'; c.lineWidth = f.small ? 2.5 : 3.5; c.strokeStyle = 'rgba(11,16,40,.75)'; c.strokeText(f.t, f.x, f.y); c.fillStyle = f.col; c.fillText(f.t, f.x, f.y); });   // cerné d'encre : lisible sur tous les stades
  floats = floats.filter(f => f.life > 0);
  c.globalAlpha = 1;
  if (snK >= 0.33) {   // onde de choc dorée, puis bleue
    const k = (snK - 0.33) / 0.67, rr = starR() * (0.4 + k * 4.2);
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineWidth = starR() * 0.25 * (1 - k) + 1; c.strokeStyle = `rgba(243,212,138,${(1 - k) * 0.9})`; c.beginPath(); c.arc(cw / 2, ch / 2, rr, 0, 7); c.stroke();
    c.lineWidth = 2; c.strokeStyle = `rgba(159,199,255,${(1 - k) * 0.7})`; c.beginPath(); c.arc(cw / 2, ch / 2, rr * 0.8, 0, 7); c.stroke(); c.restore();
  } else if (snK >= 0) {   // effondrement : la lumière est aspirée
    c.fillStyle = `rgba(0,0,10,${snK / 0.33 * 0.5})`; c.fillRect(0, 0, cw, ch);
  }
  // nom du stade, gravé sous l'étoile
  c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const fs = ch < 260 ? 12 : 15; c.font = `${fs}px 'NF Title',Georgia,serif`;
  if ('letterSpacing' in c) c.letterSpacing = '2px';
  const lbl = String(t('sf.stages')[sg] || '').toUpperCase(), lw = c.measureText(lbl).width, ly = ch - (ch < 260 ? 5 : 9);
  c.globalAlpha = 0.85 * (evoAnim > 0 ? Math.min(1, Math.abs(evoAnim - 1.3) / 1.3) : 1);
  c.fillStyle = 'rgba(11,16,40,.55)'; c.fillRect(cw / 2 - lw / 2 - 6, ly - fs, lw + 12, fs + 4);   // fond discret : le nom reste lisible sur les orbites
  c.fillStyle = '#f3d48a'; c.fillText(lbl, cw / 2, ly);
  c.strokeStyle = 'rgba(184,151,85,.7)'; c.lineWidth = 1;
  for (const sgn of [-1, 1]) { const x0 = cw / 2 + sgn * (lw / 2 + 8), x1 = x0 + sgn * 34; c.beginPath(); c.moveTo(x0, ly - fs * 0.33); c.lineTo(x1, ly - fs * 0.33); c.stroke(); c.beginPath(); c.moveTo(x1 + sgn * 4, ly - fs * 0.33 - 3); c.lineTo(x1 + sgn * 7, ly - fs * 0.33); c.lineTo(x1 + sgn * 4, ly - fs * 0.33 + 3); c.lineTo(x1 + sgn, ly - fs * 0.33); c.closePath(); c.fillStyle = '#b89755'; c.fill(); }
  c.restore();
  if (flash > 0 && calm()) flash = 0;
  if (flash > 0) { c.fillStyle = `rgba(255,240,255,${flash})`; c.fillRect(0, 0, cw, ch); flash = Math.max(0, flash - dt * 0.8); }
}

// ornements de stade, derrière l'étoile : rayons fins (étoile blanche), aigrettes (géante bleue), faisceaux (pulsar),
// lignes de champ (magnétar), disque d'accrétion et jets (quasar)
function drawStageBack(c, X, Y, R, sg, hue, sat, time) {
  c.save(); c.translate(X, Y); c.lineCap = 'round';
  if (sg >= 9) {   // jets du quasar
    c.save(); c.rotate(-0.35); c.globalCompositeOperation = 'lighter';
    for (const d of [-1, 1]) { const J = Math.min(R * 4.5, ch * 0.5); const g = c.createLinearGradient(0, 0, 0, d * J); g.addColorStop(0, `hsla(${hue},80%,85%,.55)`); g.addColorStop(1, 'hsla(0,0%,0%,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-R * 0.12, 0); c.lineTo(-R * 0.35, d * J); c.lineTo(R * 0.35, d * J); c.lineTo(R * 0.12, 0); c.fill(); c.strokeStyle = `hsla(${hue},70%,85%,.35)`; c.lineWidth = 0.8; for (let q = -2; q <= 2; q++) { c.beginPath(); c.moveTo(q * R * 0.04, 0); c.lineTo(q * R * 0.11, d * J * 0.93); c.stroke(); } }
    c.restore();
  }
  if (sg >= 8) {   // magnétar : lignes de champ d'un dipôle, en pointillé qui coule
    c.save(); c.rotate(-0.35); c.setLineDash([3, 5]); c.lineDashOffset = -time * 14; c.lineWidth = 1;
    for (let k = 1; k <= 4; k++) for (const d of [-1, 1]) { c.strokeStyle = `hsla(${hue},60%,78%,${0.42 - k * 0.07})`; c.beginPath(); c.ellipse(d * R * (0.55 + k * 0.42), 0, R * (0.55 + k * 0.42), R * (0.35 + k * 0.28), 0, 0, Math.PI * 2); c.stroke(); }
    c.restore();
  }
  if (sg >= 7) {   // pulsar : deux faisceaux de phare qui balaient le ciel
    c.save(); c.rotate(time * 0.9); c.globalCompositeOperation = 'lighter';
    for (const d of [0, Math.PI]) {
      c.save(); c.rotate(d); const L = Math.min(R * 4.6, Math.max(cw, ch) * 0.5), g = c.createRadialGradient(0, 0, R * 0.6, 0, 0, L);
      g.addColorStop(0, `hsla(${hue},70%,85%,.4)`); g.addColorStop(1, 'hsla(0,0%,0%,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(L, -L * 0.13); c.lineTo(L, L * 0.13); c.closePath(); c.fill();
      c.strokeStyle = `hsla(${hue},60%,88%,.28)`; c.lineWidth = 0.7; for (let q = -2; q <= 2; q++) { c.beginPath(); c.moveTo(R, q * R * 0.03); c.lineTo(L * 0.9, q * L * 0.045); c.stroke(); }
      c.restore();
    }
    c.restore();
  }
  if (sg >= 9) disk(c, R, hue, time, true);
  if (sg >= 4) {   // aigrettes de diffraction, de plus en plus longues
    const L = R * (2.1 + sg * 0.22);
    c.save(); c.rotate(Math.PI / 4); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) { c.rotate(Math.PI / 2); const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, `hsla(${hue},${sat}%,90%,.6)`); g.addColorStop(1, 'hsla(0,0%,0%,0)'); c.strokeStyle = g; c.lineWidth = 1.6; c.beginPath(); c.moveTo(R * 0.8, 0); c.lineTo(L, 0); c.stroke(); }
    c.restore();
  }
  if (sg >= 3) {   // couronne fine : soixante traits courts, à contre-sens
    c.save(); c.rotate(-time * 0.05); c.strokeStyle = `hsla(${hue},${Math.min(60, sat)}%,85%,.3)`; c.lineWidth = 0.6;
    for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2, l = R * (1.12 + 0.1 * ((k * 7) % 3)); c.beginPath(); c.moveTo(Math.cos(a) * R * 1.02, Math.sin(a) * R * 1.02); c.lineTo(Math.cos(a) * l, Math.sin(a) * l); c.stroke(); }
    c.restore();
  }
  c.restore();
}
// disque d'accrétion (quasar) : moitié arrière avant le cœur, moitié avant après
function disk(c, R, hue, time, back) {
  c.save(); c.rotate(-0.35 + Math.PI / 2); c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 7; k++) {
    const rx = R * (1.35 + k * 0.17), ry = rx * 0.26;
    c.strokeStyle = `hsla(${hue + k * 8},70%,${80 - k * 4}%,${0.5 - k * 0.05})`; c.lineWidth = k % 2 ? 0.8 : 2.2;
    c.beginPath(); c.ellipse(0, 0, ry, rx, 0, back ? Math.PI / 2 : -Math.PI / 2, back ? Math.PI * 1.5 : Math.PI / 2); c.stroke();
  }
  c.fillStyle = '#fff'; for (let k = 0; k < 10; k++) { const a = time * (0.8 - k * 0.03) + k * 0.63, ry = R * (1.4 + (k % 7) * 0.17); if ((Math.cos(a) < 0) !== back) continue; c.fillRect(Math.cos(a) * ry * 0.26 - 1, Math.sin(a) * ry - 1, 2, 2); }
  c.restore();
}
// ornements de stade, devant l'étoile : protubérances sur le bord (supergéante et au-delà), moitié avant du disque
function drawStageFront(c, X, Y, R, sg, hue, sat, time) {
  c.save(); c.translate(X, Y);
  if (sg >= 5) {
    const n = sg - 2; c.lineCap = 'round';
    for (let j = 0; j < n; j++) {
      const a = j / n * Math.PI * 2 + time * 0.03 + j, h = R * (1.22 + 0.1 * Math.sin(time * 0.8 + j * 2)), w = 0.16;
      c.strokeStyle = `hsla(${hue - 25},${Math.max(50, sat)}%,72%,.55)`; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(Math.cos(a - w) * R * 0.84, Math.sin(a - w) * R * 0.84); c.quadraticCurveTo(Math.cos(a) * h * 1.15, Math.sin(a) * h * 1.15, Math.cos(a + w) * R * 0.84, Math.sin(a + w) * R * 0.84); c.stroke();
      c.lineWidth = 0.7; c.beginPath(); c.moveTo(Math.cos(a - w * 0.6) * R * 0.86, Math.sin(a - w * 0.6) * R * 0.86); c.quadraticCurveTo(Math.cos(a) * h, Math.sin(a) * h, Math.cos(a + w * 0.6) * R * 0.86, Math.sin(a + w * 0.6) * R * 0.86); c.stroke();
    }
  }
  if (sg >= 9) disk(c, R, hue, time, false);
  c.restore();
}
// éclat de l'évolution : onde aux couleurs du nouveau stade, gerbe d'étincelles, accord montant
function evoBurst(hue, sat) {
  flash = Math.max(flash, 0.55); pulse = 1;
  for (let k = 0; k < 120; k++) { const a = Math.random() * 6.3, v = 2 + Math.random() * 8; parts.push({ x: cw / 2, y: ch / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1.6, col: `hsl(${hue},${sat}%,${70 + Math.random() * 25}%)`, s: 2 + Math.random() * 3 }); }
  sfx(330, 0.6, 'triangle', 0.06); sfx(495, 0.7, 'triangle', 0.05); sfx(660, 0.9, 'sine', 0.05); sfx(990, 1.2, 'sine', 0.04);
}
// nouveau stade atteint : l'étoile se contracte, éclate et renaît plus grosse ; toast et succès suivent
function checkStage() {
  const k = stageOf(); if (k <= (S.stage || 0)) return;
  evoFrom = S.stage || 0; S.stage = k; logEv('stage', k);
  if (visible) evoAnim = 2.6;
  toast(t('sf.stageToast', { s: t('sf.stages')[k] }));
}

// ---------- évènements du ciel ----------
const SKY_T = { eclipse: 45, shower: 30, conj: 60, flare: 20, aurora: 60, peri: 40 };
const skyGap = () => (360 + Math.random() * 360) * (has('m_sky') ? 0.5 : 1) / (1 + 0.04 * astK('a_sextant'));   // un évènement toutes les 6 à 12 min : chacun ne revient que toutes les ~45 min
function startSky(type) {
  const own = S.gens.map((n, i) => [n, i]).filter(([n]) => n > 0);
  type = type || SKY[(Math.random() * SKY.length) | 0];
  if (type === 'conj' && own.length < 2) type = 'flare';
  const d = SKY_T[type] * (has('m_sky2') ? 1.5 : 1) * (1 + 0.08 * astK('a_sextant')), b = { type, t: d, max: d };
  if (type === 'conj') { const a = own.splice((Math.random() * own.length) | 0, 1)[0][1], z = own[(Math.random() * own.length) | 0][1]; b.g = [a, z].sort((p, q) => p - q); b.m = conjK(); }
  S.buffs = S.buffs.filter(x => x.type !== type); S.buffs.push(b);
  S.st['sky_' + type] = st('sky_' + type) + 1; S.st.sky = st('sky') + 1; dqAdd('sky');
  const v = { s: Math.round(d), m: type === 'peri' ? periPct() : fmt(type === 'flare' ? flareK() : type === 'aurora' ? auroraK() : b.m || 0), a: b.g ? GENS[b.g[0]].name : '', b: b.g ? GENS[b.g[1]].name : '' };
  toast(t({ eclipse: 'sf.eclipseT', shower: 'sf.showerT', conj: 'sf.conjT', flare: 'sf.flareT', aurora: 'sf.auroraT', peri: 'sf.periT' }[type], v));
  sfx(type === 'eclipse' ? 90 : 440, 1, 'sine', 0.06); if (type !== 'eclipse') sfx(660, 1.2, 'sine', 0.04, 0.2);
}
// pluie d'étoiles filantes : elles traversent le ciel pendant l'évènement, chacune attrapée rapporte quelques secondes de production
let shoots = [], shootAcc = 0;
function tickShoots(dt) {
  shoots.forEach(o => { o.x += o.vx * dt; o.y += o.vy * dt; o.life -= dt; }); shoots = shoots.filter(o => o.life > 0);
  if (!S.buffs.some(b => b.type === 'shower')) { shootAcc = 0; return; }
  shootAcc += dt; const every = has('m_shower3') ? 0.45 : 0.75;
  while (shootAcc >= every) { shootAcc -= every; const l = Math.random() < 0.5; shoots.push({ x: l ? 0.05 + Math.random() * 0.4 : 0.55 + Math.random() * 0.4, y: 0.02 + Math.random() * 0.3, vx: (l ? 1 : -1) * (0.22 + Math.random() * 0.12), vy: 0.2 + Math.random() * 0.1, life: 1.8 }); }
}
const shootVal = () => Math.max(dps() * 8, clickValue() * 10, 50) * (has('m_shower3') ? 2 : 1) * (upgOn('sky1') ? 2 : 1);
function catchShoot(o) {
  shoots = shoots.filter(q => q !== o); const v = shootVal(); earn(v); S.st.shoot = st('shoot') + 1;
  if (cw) { floats.push({ x: o.x * cw, y: o.y * ch, t: '+' + fmt(v), life: 1, col: '#cfe6ff', small: 1 }); for (let k = 0; k < 14; k++) parts.push({ x: o.x * cw, y: o.y * ch, vx: (Math.random() - .5) * 5, vy: (Math.random() - .5) * 5, life: 0.8, col: '#e8f2ff', s: 2 }); }
  sfx(1400 + Math.random() * 300, 0.12, 'sine', 0.04);
}
// visuels des évènements sur le ciel de l'étoile
function drawSky(c, X, Y, R, time) {
  const fade = b => Math.min(1, (b.max - b.t) / 1.5, b.t / 1.5);
  for (const b of S.buffs) {
    const f = fade(b);
    if (b.type === 'aurora') {   // rideaux de lumière, en haut du ciel
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 60; k++) {
        const x = k / 59 * cw, top = ch * (0.04 + 0.05 * Math.sin(k * 0.35 + time * 0.6)), h = ch * (0.22 + 0.1 * Math.sin(k * 0.21 + time * 0.9)), hu = k % 3 ? 150 : 280;
        const g = c.createLinearGradient(0, top, 0, top + h); g.addColorStop(0, 'hsla(0,0%,0%,0)'); g.addColorStop(0.35, `hsla(${hu},80%,65%,${0.22 * f})`); g.addColorStop(1, 'hsla(0,0%,0%,0)');
        c.strokeStyle = g; c.lineWidth = cw / 60 * 1.5; c.beginPath(); c.moveTo(x + Math.sin(time + k) * 3, top); c.lineTo(x, top + h); c.stroke();
      }
      c.restore();
    } else if (b.type === 'conj') {   // deux planètes alignées avec l'étoile, aux couleurs des deux forges
      const a = -0.5 + time * 0.015, lim = Math.min(cw, ch) * 0.48, d1 = Math.min(R * 1.85, lim * 0.6), d2 = Math.min(R * 2.6, lim * 0.92);
      c.save(); c.globalAlpha = f; c.translate(X, Y); c.rotate(a);
      c.setLineDash([2, 5]); c.strokeStyle = 'rgba(243,212,138,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-d2 * 0.5, 0); c.lineTo(d2 + 20, 0); c.stroke(); c.setLineDash([]);
      [[d1, R * 0.17, GENS[b.g[0]].col], [d2, R * 0.23, GENS[b.g[1]].col]].forEach(([d, r, col], k) => {
        c.save(); c.translate(d, 0); c.rotate(-a); c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 12; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.shadowBlur = 0;
        c.strokeStyle = 'rgba(11,16,40,.55)'; c.lineWidth = 0.7; for (let q = -3; q <= 3; q++) { c.beginPath(); c.moveTo(-r, q * r / 4); c.quadraticCurveTo(0, q * r / 4 + r * 0.2, r, q * r / 4); c.stroke(); }
        c.strokeStyle = '#f3d48a'; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke();
        if (k) { c.beginPath(); c.ellipse(0, 0, r * 1.8, r * 0.45, -0.4, 0, 7); c.stroke(); }
        c.restore();
      });
      c.restore();
    } else if (b.type === 'peri') {   // périhélie : l'étoile se rapproche, un anneau d'orbite serré et une comète qui la frôle
      c.save(); c.translate(X, Y); c.rotate(-0.35); c.globalCompositeOperation = 'lighter';
      const rx = R * 1.9, ry = R * 1.05, an = time * 0.9;
      c.strokeStyle = `rgba(255,214,140,${0.45 * f})`; c.lineWidth = 2; c.shadowColor = '#ffb85a'; c.shadowBlur = 12;
      c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); c.stroke();
      c.fillStyle = `rgba(255,236,190,${0.95 * f})`; c.beginPath(); c.arc(Math.cos(an) * rx, Math.sin(an) * ry, 4.5, 0, 7); c.fill();
      c.shadowBlur = 0; c.restore();
    } else if (b.type === 'flare') {   // éruption : boucles de plasma qui jaillissent du bord
      const q = 1 - b.t / b.max, a0 = -0.8;
      c.save(); c.translate(X, Y); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (let j = 0; j < 5; j++) {
        const a = a0 + (j - 2) * 0.22, h = R * (1.3 + 0.9 * Math.sin(Math.min(1, q * 3) * Math.PI / 2) * (1 - j * 0.12)) * (1 + 0.05 * Math.sin(time * 6 + j));
        c.strokeStyle = `rgba(255,${150 + j * 18},${80 + j * 20},${0.75 * f})`; c.lineWidth = 3 - j * 0.4; c.shadowColor = '#ff9a40'; c.shadowBlur = 14;
        c.beginPath(); c.moveTo(Math.cos(a - 0.12) * R * 0.85, Math.sin(a - 0.12) * R * 0.85); c.bezierCurveTo(Math.cos(a - 0.25) * h, Math.sin(a - 0.25) * h, Math.cos(a + 0.25) * h, Math.sin(a + 0.25) * h, Math.cos(a + 0.12) * R * 0.85, Math.sin(a + 0.12) * R * 0.85); c.stroke();
      }
      c.shadowBlur = 0; c.restore();
      if (Math.random() < 0.3) { const a = a0 + (Math.random() - 0.5) * 0.8; parts.push({ x: X + Math.cos(a) * R, y: Y + Math.sin(a) * R, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, life: 0.7, col: '#ffc070', s: 2 }); }
    }
  }
  // étoiles filantes de la pluie (on peut les attraper)
  for (const o of shoots) {
    const px = o.x * cw, py = o.y * ch, tx = px - o.vx * cw * 0.35, ty = py - o.vy * ch * 0.35, g = c.createLinearGradient(px, py, tx, ty);
    g.addColorStop(0, `rgba(232,242,255,${Math.min(1, o.life)})`); g.addColorStop(1, 'rgba(232,242,255,0)');
    c.strokeStyle = g; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, py); c.lineTo(tx, ty); c.stroke();
    c.fillStyle = '#fff'; c.shadowColor = '#bcd8ff'; c.shadowBlur = 10; c.beginPath(); c.arc(px, py, 3.5, 0, 7); c.fill(); c.shadowBlur = 0;
  }
}

const autoRate = () => has('m_auto4') ? 100 : has('m_auto3') ? 50 : has('m_auto2') ? 20 : 5;
const critX = () => has('m_crit2') ? 25 : 10;
const critP = auto => has('m_crit') && (!auto || has('m_auto3')) ? 0.05 : 0;   // clic critique : ×10
let autoF = 0;   // instant du dernier nombre de l’Automate affiché
function autoClick() {
  const v = clickValue() * (Math.random() < critP(true) ? critX() : 1); earn(v); S.clicks++; S.lifeClicks++; dqAdd('clicks'); window.ptEvent && window.ptEvent('sf_clicks', 1);
  if (!visible || !cw || v <= 0) return;
  pulse = Math.max(pulse, 0.35);
  const now = performance.now();
  if (now - autoF > 650) {   // une main fantôme : un nombre plus discret que le clic du joueur ; 1.11 : un toutes les 0,65 s au plus (en fin de partie, des dizaines par seconde recouvraient l'étoile)
    autoF = now;
    const X = cw / 2, Y = ch / 2, R = starR(), a = Math.random() * Math.PI * 2;
    floats.push({ x: X + Math.cos(a) * R * 1.15, y: Y + Math.sin(a) * R * 0.95, t: '+' + fmt(v), life: 0.8, col: '#d8c79a', small: 1 });   // 1.11 : hors du disque, à l'encre (le bleu se fondait dans les étoiles bleues)
  }
}
function clickStar(x, y) {
  if (comet && Math.hypot(x - comet.x * cw, y - comet.y * ch) < 34) { catchComet(); return; }
  const sh = shoots.find(o => Math.hypot(x - o.x * cw, y - o.y * ch) < 30); if (sh) { catchShoot(sh); return; }
  const X = cw / 2, Y = ch / 2, R = starR();
  if (Math.hypot(x - X, y - Y) > R * 1.3) return;
  manualClick(); buzz(6);
  const crit = Math.random() < critP(false), v = clickValue() * (crit ? critX() : 1);
  earn(v); S.clicks++; S.lifeClicks++; dqAdd('clicks'); pulse = 1; window.ptEvent && window.ptEvent('sf_clicks', 1);
  if (crit) S.st.crit = st('crit') + 1;
  if (v > st('clickMax')) S.st.clickMax = v;
  floats.push({ x: x + (Math.random() - .5) * 20, y, t: (crit ? '✦ ' : '+') + fmt(v), life: crit ? 1.4 : 1, col: crit ? '#ffffff' : S.buffs.some(b => b.type === 'click') ? '#ff9dfc' : '#ffe38a', big: crit });
  for (let k = 0; k < 6; k++) parts.push({ x, y, vx: (Math.random() - .5) * 5, vy: -Math.random() * 5, life: 1, col: '#ffe38a', s: 2 + Math.random() * 2 });
  bell([784, 880, 988, 1175, 1319][(Math.random() * 5) | 0], 0.28, 0.022);   // pentatonique : une série de clics sonne comme un carillon
}
// clic du joueur (pas de l'Automate) : série de clics (moins d'une seconde d'écart), fin de la contemplation, compteurs d'évènements
function manualClick() {
  const now = performance.now(); streak = now - lastClk < 1000 ? streak + 1 : 1; lastClk = now;
  if (streak > st('streak')) S.st.streak = streak;
  S.st.idleMax = Math.max(st('idleMax'), idleT); idleT = 0;
  if (S.buffs.some(b => b.type === 'eclipse')) S.st.eclClk = st('eclClk') + 1;
  if (S.buffs.some(b => b.type === 'flare')) S.st.flareClk = st('flareClk') + 1;
}
// toucher long : maintenir le doigt (ou le bouton) répète le clic ~6 fois par seconde, comme un joueur qui tapote — pas de gain automatique
let holdT = null;
const holdStop = () => { if (holdT) { clearInterval(holdT); holdT = null; } };
cv.addEventListener('pointerdown', e => {
  const r = cv.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; clickStar(x, y);
  holdStop(); if (!HOLD) return;
  const first = setTimeout(() => { holdT = setInterval(() => clickStar(x, y), 160); }, 350);
  const end = () => { clearTimeout(first); holdStop(); cv.removeEventListener('pointerup', end); cv.removeEventListener('pointercancel', end); cv.removeEventListener('pointerleave', end); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('pointerleave', end);
});
document.addEventListener('visibilitychange', holdStop);
// clavier (PC, Steam) : Espace / Entrée touchent l'étoile (maintenir répète comme le toucher long), 1–7 les onglets visibles, B tout acheter
let keyClk = 0;
window.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || (document.body.dataset.tab && document.body.dataset.tab !== 'forge')) return;
  const tg = e.target, tag = tg && tg.tagName; if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  const intro = $('sf-intro'); if (intro && !intro.classList.contains('hidden')) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('sf-intro-ok').click(); } return; }
  // fenêtre ouverte (dont Réglages de l'appli, hors de #tab-forge) : ni étoile, ni onglets, ni « tout acheter » derrière
  if (document.querySelector('#tab-forge .overlay:not(.hidden), #pt-modal:not(.hidden), #bq-settings:not(.hidden)')) return;
  if (e.key === ' ' || e.key === 'Enter') {
    if (tag === 'BUTTON' || tag === 'A') return;   // le bouton focalisé garde la touche
    e.preventDefault();
    const now = performance.now(); if (e.repeat && (!HOLD || now - keyClk < 160)) return; keyClk = now;
    clickStar(cw / 2, ch / 2);
  } else if (e.key >= '1' && e.key <= '7') {
    const b = [...document.querySelectorAll('.sf-tabs button')].filter(x => !x.classList.contains('hidden') && x.id !== 'bq-gear')[+e.key - 1]; if (b) b.click();
  } else if (e.key === 'b' || e.key === 'B') buyAllUpg();
});

// ---------- UI ----------
let tab = 'gen', built = null;
const panel = $('sf-panel');
let tip = null, lastPT = 'mouse';
document.addEventListener('pointerdown', e => { lastPT = e.pointerType; if (tip && !tip.el.contains(e.target)) hideTip(); }, true);
function showTip(el, html) {
  const fn = typeof html === 'function' ? html : () => html;
  hideTip(); tip = document.createElement('div'); tip.className = 'sf-tip'; tip.innerHTML = emoHtml(fn()); tip.el = el; tip.fn = fn; document.body.appendChild(tip);
  const r = el.getBoundingClientRect(); const tr = tip.getBoundingClientRect();
  let x = r.left + r.width / 2 - tr.width / 2, y = r.top - tr.height - 8;
  if (y < 40) y = r.bottom + 8; x = Math.max(6, Math.min(innerWidth - tr.width - 6, x));
  tip.style.left = x + 'px'; tip.style.top = y + 'px';
}
function hideTip() { if (tip) tip.remove(); tip = null; }
// Branche une fiche sur un élément : au doigt, 1er toucher = fiche, 2e toucher = action.
function tipify(el, fn, action) {
  el.onmouseenter = () => { if (lastPT === 'mouse') showTip(el, fn); };
  el.onmouseleave = () => { if (lastPT === 'mouse') hideTip(); };
  el.onclick = () => {
    if (lastPT !== 'mouse' && !(tip && tip.el === el)) { showTip(el, () => fn() + (action ? `<br><i class="muted">${t('sf.tapAgain')}</i>` : '')); return; }
    if (action) { action(); if (lastPT !== 'mouse') hideTip(); }
  };
}

function build() {
  hideTip(); panel.innerHTML = ''; built = tab;
  $('sf-buymult').classList.toggle('hidden', tab !== 'gen');
  if (tab === 'gen') {
    GENS.forEach((g, i) => {
      const b = document.createElement('button'); b.className = 'sf-item'; b.dataset.i = i;
      b.innerHTML = `<div class="ic">${engSvg(GEN_ENG[g.id] || 'spark')}</div><div class="mid"><b>${g.name}</b><span class="d"></span></div><div class="rt"><b class="n">0</b><span class="c"></span></div>`;
      b.onclick = () => buyGen(i);   // au doigt, achat direct : la ligne affiche déjà l'essentiel
      b.onmouseenter = () => { if (lastPT === 'mouse') showTip(b, () => t('sf.genTip', { name: g.name, desc: g.desc, each: fmt(g.prod * genMult(i) * globalMult()), total: fmt(S.gens[i] * g.prod * genMult(i) * globalMult()), next: MILESTONES.find(m => m > S.gens[i]) || '—' })); };
      b.onmouseleave = () => { if (lastPT === 'mouse') hideTip(); };
      panel.appendChild(b);
    });
  } else if (tab === 'upg') {
    const h = document.createElement('div'); h.className = 'sf-h sf-h-row'; h.innerHTML = `<span>${t('sf.available')}</span><button class="btn small" id="sf-buyall">${t('sf.buyAll')}</button>`; panel.appendChild(h);
    h.querySelector('button').onclick = buyAllUpg;
    const grid = document.createElement('div'); grid.className = 'sf-grid'; grid.id = 'sf-upg-grid'; panel.appendChild(grid);
    const h2 = document.createElement('div'); h2.className = 'sf-h'; h2.id = 'sf-upg-owned-h'; panel.appendChild(h2);
    const grid2 = document.createElement('div'); grid2.className = 'sf-grid'; grid2.id = 'sf-upg-owned'; panel.appendChild(grid2);
    fillUpgrades();
  } else if (tab === 'meta') {
    const info = document.createElement('div'); info.className = 'muted small'; info.id = 'sf-meta-info'; panel.appendChild(info);
    const tree = document.createElement('div'); tree.className = 'sf-meta-tree';
    let svg = '<svg viewBox="0 0 100 100" preserveAspectRatio="none">';
    META.forEach(m => m.req.forEach(r => { const p = META.find(q => q.id === r); svg += `<line x1="${p.x}" y1="${p.y}" x2="${m.x}" y2="${m.y}" stroke="#4a3a78" stroke-width="0.6" vector-effect="non-scaling-stroke" data-l="${m.id}" />`; }));
    tree.innerHTML = svg + '</svg>';
    const ms = document.createElement('button'); ms.className = 'sf-item'; ms.id = 'sf-mast'; ms.innerHTML = `<div class="ic">${engSvg('seal')}</div><div class="mid"><b>${t('sf.mastName')}</b><span></span></div><div class="rt"><b class="nova"></b></div>`;
    ms.onclick = () => { if (buyMastery()) { sfx(660, 0.25, 'sine', 0.08); sfx(990, 0.3, 'sine', 0.06); save(); refresh(true); } };
    const bb = document.createElement('div'); bb.id = 'sf-bigbang'; bb.className = 'sf-bb';
    bb.innerHTML = `<div class="sf-h">${t('sf.bbTitle')}</div><p class="muted small" id="sf-bb-info"></p><button class="btn nova-btn" id="sf-bb-btn">${t('sf.bbBtn')}</button><div class="sf-h">${t('sf.galaxy')}</div><div id="sf-gal"></div>`;
    setTimeout(() => {
      const gl = $('sf-gal'); if (!gl) return;
      GALAXY.forEach(x => { const d = document.createElement('button'); d.className = 'sf-item'; d.dataset.id = x.id; d.innerHTML = `<div class="ic">${constGlyph(x.id)}</div><div class="mid"><b>${x.name}</b><span>${x.desc}</span></div><div class="rt"><b class="nova">${x.cost}✧</b></div>`; d.onclick = () => buyGal(x); gl.appendChild(d); });
      const en = document.createElement('button'); en.className = 'sf-item'; en.id = 'sf-eng'; en.innerHTML = `<div class="ic">${engSvg('gear')}</div><div class="mid"><b>${t('sf.engName')}</b><span></span></div><div class="rt"><b class="nova"></b></div>`;
      en.onclick = () => { if (buyEngine()) { sfx(660, 0.3, 'triangle', 0.08); save(); refresh(true); } }; gl.appendChild(en);
      $('sf-bb-btn').onclick = bigBang; refresh();
    });
    META.forEach(m => {
      const n = document.createElement('button'); n.className = 'sf-node'; n.dataset.id = m.id;
      n.style.left = m.x + '%'; n.style.top = m.y + '%';
      n.innerHTML = `${constGlyph(m.id)}<small>${m.cost >= 1e4 ? m.cost / 1e3 + 'k' : m.cost}✦</small>`;   // 20k : tient dans un nœud de 46 px
      tipify(n, () => `<b>${m.name}</b> — <span class="nova">${t('sf.novaeN', { n: m.cost })}</span>${S.meta[m.id] ? ' ✓' : ''}<br>${m.desc}${m.req.length ? '<br><span class="muted">' + t('sf.requires', { list: m.req.map(r => META.find(q => q.id === r).name).join(', ') }) + '</span>' : ''}`, () => buyMeta(m));
      tree.appendChild(n);
    });
    panel.appendChild(tree);
    panel.appendChild(ms);
    panel.appendChild(astSection());
    panel.appendChild(bb);
  } else if (tab === 'ord') {
    const w = document.createElement('div'); w.className = 'sf-ordw';
    w.innerHTML = `<div class="sf-rank"><div class="sf-rk-ic">${engSvg('seal')}</div><div class="mid"><b id="sf-rank-name"></b><span id="sf-rank-info"></span><i class="sf-bar"><i id="sf-rank-bar"></i></i></div></div>
      <p class="muted small">${t('sf.ordInfo', { p: ORD_PAY * 100 })}</p><div id="sf-ords"></div><p class="muted small" id="sf-swap-info"></p>
      <div class="sf-h">${t('sf.logTitle')}</div><ol class="sf-log" id="sf-log"></ol>`;
    panel.appendChild(w); ordSig = '';
  } else if (tab === 'chal') {
    const info = document.createElement('div'); info.className = 'muted small'; info.textContent = t('sf.chalInfo'); panel.appendChild(info);
    CHALS.forEach(c => {
      const d = document.createElement('div'); d.className = 'sf-ch'; d.dataset.id = c.id;
      d.innerHTML = `<div class="ic">${constGlyph(c.id)}</div><div class="mid"><b>${c.name}</b><span>${c.desc} ${t('sf.goalTxt', { n: fmt(c.goal), time: c.time ? t('sf.inMin', { n: c.time / 60 }) : '' })}</span><span class="rw">🏅 ${c.reward}</span></div><button class="btn small">${t('sf.launch')}</button>`;
      d.querySelector('button').onclick = () => startChal(c);
      panel.appendChild(d);
    });
  } else if (tab === 'ach') {
    const dq = document.createElement('div'); dq.id = 'sf-dq'; dq.className = 'sf-dq'; panel.appendChild(dq); dqSig = '';
    const info = document.createElement('div'); info.className = 'muted small'; info.id = 'sf-ach-info'; panel.appendChild(info);
    const g = document.createElement('div'); g.className = 'sf-ach';
    ACH.forEach(a => { const d = document.createElement('div'); d.dataset.id = a.id; d.innerHTML = constGlyph(a.id); tipify(d, () => `<b>${a.name}</b>${S.ach[a.id] ? ' ✓' : ''}<br>${a.desc}`); g.appendChild(d); });
    panel.appendChild(g);
    const st = document.createElement('div'); st.className = 'muted small'; st.id = 'sf-stats'; st.style.marginTop = '12px'; panel.appendChild(st);
  } else if (tab === 'opt') {
    panel.innerHTML = `<div class="sf-h">${t('sf.optSave')}</div>
      <p class="muted small">${t(document.body.classList.contains('bq-app') ? 'sf.optSaveTxtApp' : 'sf.optSaveTxt')}</p>
      <div class="row" style="justify-content:flex-start"><button class="btn ghost small" id="sf-exp">${t('sf.export')}</button><button class="btn ghost small" id="sf-imp">${t('sf.import')}</button><button class="btn small" id="sf-wipe">${t('sf.wipe')}</button></div>
      <textarea id="sf-io" style="width:100%;height:90px;margin-top:8px;background:#0a0c16;color:#ccd;border:1px solid #2a3050;border-radius:8px;padding:6px;font-size:11px"></textarea>
      <div class="sf-h">${t('sf.optDisplay')}</div>
      <label class="small"><input type="checkbox" id="sf-sci"> ${t('sf.optSci')}</label>
      <label class="small" style="display:block;margin-top:6px"><input type="checkbox" id="sf-calm"> ${t('sf.optCalm')}</label>
      <label class="small" style="display:block;margin-top:6px"><input type="checkbox" id="sf-hold"> ${t('sf.optHold')}</label>
      ${navigator.vibrate ? `<label class="small" style="display:block;margin-top:6px"><input type="checkbox" id="sf-vib"> ${t('sf.optVib')}</label>` : ''}
      <div class="sf-h">${t('sf.optHow')}</div>
      <p class="small muted">${t('sf.optHowTxt')}</p>
      <p class="small muted">${t('sf.optKeys')}</p>`;
    $('sf-sci').checked = SCI;
    $('sf-sci').onchange = e => { SCI = e.target.checked; try { localStorage.setItem('starforge.sci', SCI ? '1' : '0'); } catch (x) {} refresh(true); };
    $('sf-calm').checked = calm(); $('sf-hold').checked = HOLD;
    $('sf-hold').onchange = e => { HOLD = e.target.checked; try { localStorage.setItem('starforge.hold', HOLD ? '1' : '0'); } catch (x) {} };
    if ($('sf-vib')) { $('sf-vib').checked = VIB; $('sf-vib').onchange = e => { VIB = e.target.checked; try { localStorage.setItem('starforge.vib', VIB ? '1' : '0'); } catch (x) {} if (VIB) buzz(20); }; }
    $('sf-calm').onchange = e => { CALM = e.target.checked; try { localStorage.setItem('starforge.calm', CALM ? '1' : '0'); } catch (x) {} };
    $('sf-exp').onclick = () => { save(); $('sf-io').value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); };
    $('sf-imp').onclick = () => { try { const d = JSON.parse(decodeURIComponent(escape(atob($('sf-io').value.trim())))); S = sane(d); save(); toast(t('sf.imported')); refresh(true); } catch (e) { toast(t('sf.invalid')); } };
    $('sf-wipe').onclick = async () => { if (await ptConfirm(noEmoji(t('sf.wipeQ')), t('sf.wipe'))) { S = fresh(); save(); refresh(true); } };
  }
  refresh();
}
// Astérismes : une carte par figure, ses dix étoiles s'allument une à une
function astSvg(a, lv) {
  const P = a.pts;
  let h = `<svg class="sf-astfig" viewBox="0 0 40 40" aria-hidden="true">`;
  for (const [i, j] of a.e) h += `<line x1="${P[i][0]}" y1="${P[i][1]}" x2="${P[j][0]}" y2="${P[j][1]}" class="${i < lv && j < lv ? 'on' : ''}"/>`;
  P.forEach(([x, y], i) => { h += i < lv ? `<path d="M${x} ${y - 2.6}L${x + .7} ${y - .7}L${x + 2.6} ${y}L${x + .7} ${y + .7}L${x} ${y + 2.6}L${x - .7} ${y + .7}L${x - 2.6} ${y}L${x - .7} ${y - .7}Z" class="on"/>` : `<circle cx="${x}" cy="${y}" r="${i === lv ? 1.6 : 1}" class="${i === lv ? 'nx' : ''}"/>`; });
  return h + '</svg>';
}
// valeur de l'effet d'un astérisme à k étoiles (texte court)
function astVal(a, k) {
  const pc = n => t('sf.pct', { n: num(Math.round(n * 10) / 10) });
  switch (a.id) {
    case 'a_crucible': return '×' + fmt(Math.pow(1.1, k));
    case 'a_lyre': return pc(6 * k);
    case 'a_sextant': return pc(4 * k) + ' · ' + pc(8 * k);
    case 'a_scales': return pc(3 * k);
    case 'a_hammer': return '×' + fmt(Math.pow(1.25, k));
    case 'a_clepsydra': return pc(6 * k);
    case 'a_lighthouse': return pc(15 * k) + ' · +' + 2 * k + ' h';
    default: return '×' + fmt(1 + Object.keys(S.ach).length * 0.002 * k);
  }
}
function astTip(a) {
  const k = astLv(a.id), full = k >= AST_MAX;
  return `<b>${a.name}</b> — ${t('sf.astLv', { n: k, t: AST_MAX })}<br>${a.desc}<br>${full ? t('sf.astFull', { v: astVal(a, k) }) : t('sf.astNow', { v: astVal(a, k), n: astVal(a, k + 1) }) + `<br><span class="nova">${t('sf.novaeN', { n: fmt(astCost(a)) })}</span>${S.novaBank < astCost(a) ? ` <span class="muted">${t('sf.notEnough')}</span>` : ''}`}${S.chal ? `<br><span class="muted">${t('sf.astChal')}</span>` : ''}`;
}
function astSection() {
  const w = document.createElement('div'); w.id = 'sf-ast'; w.className = 'sf-astw';
  w.innerHTML = `<div class="sf-h">${t('sf.astTitle')}</div><p class="muted small" id="sf-ast-info"></p><div class="sf-astg"></div>`;
  const g = w.querySelector('.sf-astg');
  AST.forEach(a => {
    const b = document.createElement('button'); b.className = 'sf-ast'; b.dataset.id = a.id;
    b.innerHTML = `<span class="sf-astart"></span><b>${a.name}</b><small class="lv"></small><small class="c"></small>`;
    tipify(b, () => astTip(a), () => {
      if (!buyAst(a)) return;
      const k = astLv(a.id);
      toast(k >= AST_MAX ? t('sf.astDoneT', { name: a.name }) : t('sf.astT', { name: a.name, n: k, t: AST_MAX }));
      sfx(523 + k * 40, 0.25, 'sine', 0.07); sfx(784 + k * 60, 0.35, 'sine', 0.05);
      if (k >= AST_MAX) { flash = 0.5; sfx(1046, 0.6, 'triangle', 0.05); }
      checkAch(); save(); refresh(true);
    });
    g.appendChild(b);
  });
  return w;
}
function refreshAst() {
  const w = $('sf-ast'); if (!w) return;
  const open = astOpen(), nm = Object.keys(S.meta).length;
  w.classList.toggle('hidden', !open && nm < 33);
  w.classList.toggle('lock', !open);
  $('sf-ast-info').innerHTML = open ? t('sf.astInfo', { n: astStars(), t: AST.length * AST_MAX }) : t('sf.astLocked', { n: nm, t: META.length });
  w.querySelectorAll('.sf-ast').forEach(b => {
    const a = AST.find(x => x.id === b.dataset.id), k = astLv(a.id), full = k >= AST_MAX, c = astCost(a);
    if (b.dataset.k !== String(k)) { b.querySelector('.sf-astart').innerHTML = astSvg(a, k); b.dataset.k = k; }
    b.querySelector('.lv').textContent = t('sf.astLv', { n: k, t: AST_MAX });
    b.querySelector('.c').textContent = full ? '✓' : fmt(c) + '✦';
    b.classList.toggle('full', full);
    b.classList.toggle('can', open && !full && S.novaBank >= c);
    b.classList.toggle('no', !open || (!full && S.novaBank < c));
  });
}
// Commandes : cartes reconstruites quand la liste change, barres mises à jour à chaque rafraîchissement
let ordSig = '';
function refreshOrders() {
  const O = ord(), box = $('sf-ords'); if (!box) return;
  const sig = O.list.map(o => o.k + o.n + (o.a || '')).join() + '|' + lang + '|' + (S.log || []).length;
  if (sig !== ordSig) {
    ordSig = sig; box.innerHTML = '';
    O.list.forEach((o, i) => {
      const d = document.createElement('div'); d.className = 'sf-ord' + (o.fresh ? ' new' : ''); d.dataset.i = i; delete o.fresh;
      d.innerHTML = `<div class="ic">${engSvg(ORD_ENG[o.k])}</div><div class="mid"><b>${ordTxt(o)}</b><i class="sf-bar"><i></i></i><span class="pr"></span></div><div class="rt"><b class="nova">+${fmt(o.r)}✦</b><button class="btn ghost small">${t('sf.ordSwap')}</button></div>`;
      d.querySelector('button').onclick = () => { if (swapOrder(i)) { sfx(520, 0.12, 'triangle', 0.05); save(); refresh(true); } };
      box.appendChild(d);
    });
    if (!O.list.length) box.innerHTML = `<p class="muted small">${t('sf.ordNone')}</p>`;
    const lg = $('sf-log'), L = S.log || [];
    lg.innerHTML = L.length ? L.slice().reverse().map(e => `<li><span>${hm(Math.max(60, e[0]) * 1000)}</span>${logTxt(e)}</li>`).join('') : `<li class="muted">${t('sf.logNone')}</li>`;
  }
  const wait = Math.max(0, (O.swapAt || 0) - clock());
  box.querySelectorAll('.sf-ord').forEach(d => {
    const o = O.list[+d.dataset.i]; if (!o) return; const c = Math.min(o.n, ordCur(o)), q = Math.min(1, c / o.n);
    d.querySelector('.sf-bar i').style.width = (q * 100).toFixed(1) + '%';
    d.querySelector('.pr').textContent = o.k === 'sn' ? (c ? t('sf.ordBest', { n: fmt(c) }) : t('sf.ordSnHint', { g: fmt(novaGain()) })) : `${o.k === 'prod' || o.k === 'dps' ? fmt(c) : num(Math.floor(c))} / ${o.k === 'prod' || o.k === 'dps' ? fmt(o.n) : num(o.n)}`;
    d.querySelector('button').disabled = wait > 0;
  });
  $('sf-swap-info').textContent = wait > 0 ? t('sf.ordSwapIn', { t: hm(wait) }) : t('sf.ordSwapOk');
  const r = rank(), lo = r ? rankNeed(r) : 0, hi = rankNeed(r + 1);
  $('sf-rank-name').textContent = rankName(r);
  $('sf-rank-info').textContent = t('sf.rankInfo', { p: Math.round(r * ORD_RANK * 100), n: O.done - lo, t: hi - lo, next: rankName(r + 1) });
  $('sf-rank-bar').style.width = ((O.done - lo) / (hi - lo) * 100).toFixed(1) + '%';
}
// bandeau sous les ressources : la commande la plus avancée (toucher = onglet Commandes)
function refreshOrdBar() {
  const b = $('sf-ordbar'), O = ord(), on = ordOpen() && O.list.length > 0;
  b.classList.toggle('hidden', !on); if (!on) return;
  let best = O.list[0], bq = -1; for (const o of O.list) { const q = o.k === 'sn' ? 0 : ordCur(o) / o.n; if (q > bq) { bq = q; best = o; } }
  const html = `${engSvg('scroll')}<span>${ordTxt(best)}</span><b>${best.k === 'sn' ? '' : Math.min(99, Math.floor(bq * 100)) + ' %'}</b><b class="nova">+${fmt(best.r)}✦</b>`;
  if (b.dataset.h !== html) { b.innerHTML = html; b.dataset.h = html; }
}
function fillUpgrades() {
  const grid = $('sf-upg-grid'), grid2 = $('sf-upg-owned'); if (!grid) return;
  grid.innerHTML = ''; grid2.innerHTML = '';
  const av = UPGRADES.filter(u => !S.upg[u.id] && u.req(S)).sort((a, b) => upgCost(a) - upgCost(b));
  if (!av.length) grid.innerHTML = `<p class="muted small" style="grid-column:1/-1">${t('sf.nothing')}</p>`;
  av.forEach(u => {
    const b = document.createElement('button'); b.className = 'sf-upg'; b.dataset.id = u.id; b.innerHTML = `<span>${upgIcon(u)}</span><small>${fmt(upgCost(u))}</small>${upgTag(u) ? `<i class="sf-utag">${upgTag(u)}</i>` : ''}`;
    tipify(b, () => `<b>${u.name}</b><br>${u.desc}<br><span style="color:var(--gold)">${fmt(upgCost(u))}</span>${S.dust < upgCost(u) ? ` <span class="muted">${t('sf.notEnough')}</span>` : ''}`, () => buyUpg(u));
    grid.appendChild(b);
  });
  const owned = UPGRADES.filter(u => S.upg[u.id]);
  $('sf-upg-owned-h').textContent = t('sf.boughtHdr', { n: owned.length, t: UPGRADES.length });
  owned.forEach(u => { const d = document.createElement('div'); d.className = 'sf-upg'; d.style.opacity = .6; d.innerHTML = `${upgIcon(u)}${upgTag(u) ? `<i class="sf-utag">${upgTag(u)}</i>` : ''}`; tipify(d, () => `<b>${u.name}</b> ✓<br>${u.desc}`); grid2.appendChild(d); });
  upgSig = sigUpg();
}
let upgSig = '';
const sigUpg = () => UPGRADES.filter(u => !S.upg[u.id] && u.req(S)).map(u => u.id).join();

function refresh(structural) {
  if (!built) return;
  if (tip) { if (!tip.el.isConnected) hideTip(); else tip.innerHTML = tip.fn(); }
  $('sf-dust').textContent = fmt(S.dust);
  $('sf-rate').textContent = fmt(totalDps());
  const BN = { frenzy: [t('sf.bFrenzy', { m: has('m_comet3') ? 10 : 7 }), ''], click: [t('sf.bClick'), ''], meteor: [t('sf.bMeteor'), 'met'], eclipse: [t('sf.bEclipse'), 'ecl'], echo: [t('sf.bEcho', { m: has('m_echo') ? 30 : 15 }), 'ecl'], void: [t('sf.bVoid'), 'ecl'], surge: [null, ''],
    shower: [engSvg('shower') + ' ' + t('sf.bShower'), 'sky'], conj: [null, 'sky'], flare: [engSvg('flare') + ' ' + t('sf.bFlare', { m: fmt(flareK()) }), 'sky'], aurora: [engSvg('aurora') + ' ' + t('sf.bAurora', { m: fmt(auroraK()) }), 'sky'], peri: [engSvg('peri') + ' ' + t('sf.bPeri', { m: periPct() }), 'sky'] };
  const bname = b => b.type === 'surge' ? t('sf.bSurge', { gen: GENS[b.g].name, m: fmt(b.m) }) : b.type === 'conj' ? engSvg('conj') + ' ' + t('sf.bConj', { a: GENS[b.g[0]].name, b: GENS[b.g[1]].name, m: fmt(b.m) }) : BN[b.type][0], stack = S.buffs.reduce((m, b) => m * buffMult(b), 1);
  $('sf-buffs').innerHTML = (eternal() ? `<span class="met">${t('sf.eternalBuff')}</span>` : boostLeft() > 0 ? `<span class="met">${t('sf.boostBuff', { t: hm(boostLeft()) })}</span>` : '') + S.buffs.map(b => `<span class="${BN[b.type][1]}">${bname(b)} · ${Math.ceil(b.t)} s</span>`).join('') + (S.buffs.filter(b => buffMult(b) > 1).length >= 2 ? `<span class="met">${t('sf.stack', { m: fmt(stack) })}</span>` : '');
  { const bb = $('sf-buffs'); if (/\p{Extended_Pictographic}/u.test(bb.innerHTML)) bb.innerHTML = noEmoji(bb.innerHTML); }
  const canAd = !!(MON() && MON().canReward());
  $('sf-adboost').classList.toggle('hidden', !canAd || eternal() || boostLeft() > (BOOST_MAX_H - BOOST_H) * 3600e3);
  $('sf-adboost').textContent = boostLeft() > 0 ? t('sf.adBoostMore') : t('sf.adBoost');
  if (offPending && Date.now() > offUntil) offPending = 0;
  $('sf-offdouble').classList.toggle('hidden', !canAd || !offPending);
  if (offPending) $('sf-offdouble').textContent = t('sf.offDouble', { v: fmt(offPending) });
  $('sf-click').textContent = fmt(clickValue());
  const g = novaGain();
  $('sf-nova-gain').textContent = fmt(g); $('sf-nova-have').textContent = fmt(S.novaBank) + (S.novaTotal !== S.novaBank ? t('sf.earned', { n: fmt(S.novaTotal) }) : '');
  $('sf-prestige').disabled = g < 1;
  $('sf-prestige-box').classList.toggle('idle', g < 1);
  const nx = $('sf-nova-next');
  if (nx) { let need = 2e5; if (g < 1 && !S.chal) { while (novaGainAt(need) < 1 && need < 1e300) need *= 1.04; } nx.textContent = g < 1 && !S.chal ? t('sf.nextNova', { n: fmt(need), p: Math.min(99, Math.floor(S.runTotal / need * 100)) }) : ''; }
  $('sf-prestige-box').style.display = S.runTotal >= 1e5 || S.novaTotal > 0 ? '' : 'none';
  $('sf-tab-chal').classList.toggle('hidden', S.prestiges < 1);
  $('sf-tab-ord').classList.toggle('hidden', !ordOpen());
  refreshOrdBar();
  const ch = S.chal && CHALS.find(x => x.id === S.chal);
  $('sf-chal').classList.toggle('hidden', !ch);
  if (ch) $('sf-chal-txt').textContent = `✦ ${ch.name} : ${fmt(Math.min(S.runTotal, ch.goal))} / ${fmt(ch.goal)}${ch.time ? ` · ⏱ ${Math.max(0, Math.ceil((ch.time - S.chalT) / 60))} min` : ''}`;
  // pastille "améliorations dispo"
  const anyUpg = UPGRADES.some(u => !S.upg[u.id] && u.req(S) && S.dust >= upgCost(u));
  document.querySelector('[data-sf=upg]').classList.toggle('badge', anyUpg);
  document.querySelector('[data-sf=ach]').classList.toggle('badge', dqClaimable(dqEnsure()));
  document.querySelector('[data-sf=meta]').classList.toggle('badge', META.some(m => !S.meta[m.id] && S.novaBank >= m.cost && m.req.every(r => S.meta[r])) || (astOpen() && AST.some(a => astLv(a.id) < AST_MAX && S.novaBank >= astCost(a))));

  if (tab === 'gen') {
    let shownLocked = 0;
    panel.querySelectorAll('.sf-item').forEach(b => {
      const i = +b.dataset.i, gen = GENS[i];
      const n = buyMult === 'max' ? Math.max(1, maxAffordable(i)) : buyMult;
      const c = costN(i, n);
      if (gen.meta && !has(gen.meta)) { b.style.display = 'none'; return; }
      const known = S.gens[i] > 0 || i === 0 || S.gens[i - 1] > 0 || S.runTotal >= gen.cost * 0.5;
      if (!known) { shownLocked++; b.style.display = shownLocked > 1 ? 'none' : ''; }
      else b.style.display = '';
      b.classList.toggle('locked', !known);
      b.querySelector('.n').textContent = S.gens[i];
      b.querySelector('.c').textContent = (n > 1 ? `×${n} · ` : '') + fmt(c);
      const next = MILESTONES.find(m => m > S.gens[i]);
      b.querySelector('.d').textContent = known ? t('sf.each', { v: fmt(gen.prod * genMult(i) * globalMult()) }) + (next ? t('sf.nextTier', { n: next }) : '') : '???';
      const banned = (inChal('c_short') && i > 2) || sealed(i) || capped(i);
      if (banned) b.querySelector('.d').textContent = t(capped(i) ? 'sf.capped' : 'sf.banned');
      b.classList.toggle('can', known && !banned && S.dust >= c);
      b.classList.toggle('no', !known || banned || S.dust < c);
    });
  } else if (tab === 'upg') {
    if (structural || sigUpg() !== upgSig) fillUpgrades();
    panel.querySelectorAll('#sf-upg-grid .sf-upg').forEach(b => {
      const u = UPGRADES.find(x => x.id === b.dataset.id);
      b.classList.toggle('can', S.dust >= upgCost(u)); b.classList.toggle('no', S.dust < upgCost(u));
    });
    const n = affordableUpg().length, ba = $('sf-buyall');
    if (ba) { ba.textContent = n ? t('sf.buyAllN', { n }) : t('sf.buyAll'); ba.disabled = !n || inChal('c_noupg'); }
  } else if (tab === 'meta') {
    const g = singGain(), bbi = $('sf-bb-info');
    if (bbi) {
      bbi.innerHTML = S.novaTotal >= BIGBANG_MIN || S.sing ? t('sf.bbInfo', { nova: num(S.novaTotal), g, bank: S.singBank || 0, sing: S.sing || 0, np: Math.round(effSing() * 50), pp: Math.round(effSing() * (gal('g_big') ? 20 : 10)) }) + (g >= 1 ? '<br>' + t('sf.bbAfter', { np: Math.round(effSing((S.sing || 0) + g) * 50), pp: Math.round(effSing((S.sing || 0) + g) * (gal('g_big') ? 20 : 10)) }) : '') + (META.some(m => !S.meta[m.id]) && S.novaTotal >= BIGBANG_MIN ? '<br>' + t('sf.bbHint') : '') : t('sf.bbLocked', { min: BIGBANG_MIN, n: num(S.novaTotal) });
      $('sf-bb-btn').disabled = S.novaTotal < BIGBANG_MIN || g < 1 || !!S.chal;
      const en = $('sf-eng'); if (en) { en.querySelector('.mid span').textContent = t('sf.engDesc', { n: S.eng || 0, m: fmt(Math.pow(1.25, S.eng || 0)) }); en.querySelector('.rt b').textContent = fmt(engCost()) + '✧'; en.classList.toggle('can', (S.singBank || 0) >= engCost()); en.classList.toggle('no', (S.singBank || 0) < engCost()); en.classList.toggle('hidden', !S.bigbangs); }
      document.querySelectorAll('#sf-gal .sf-item[data-id]').forEach(d => { const x = GALAXY.find(y => y.id === d.dataset.id); d.classList.toggle('done', gal(x.id)); d.querySelector('.rt b').textContent = gal(x.id) ? t('sf.owned') : x.cost + '✧'; d.classList.toggle('can', !gal(x.id) && (S.singBank || 0) >= x.cost); d.classList.toggle('no', !gal(x.id) && (S.singBank || 0) < x.cost); });
    }
    $('sf-meta-info').innerHTML = t('sf.metaInfo', { bank: num(S.novaBank), pct: num(Math.round(effNova() * novaPct() * 100)) });
    const mst = $('sf-mast'); if (mst) { mst.classList.toggle('hidden', !META.every(m => S.meta[m.id]) && !(S.mast > 0) && Object.keys(S.meta).length < 12); mst.querySelector('.mid span').textContent = t('sf.mastDesc', { n: S.mast || 0, m: fmt(Math.pow(mastK(), S.mast || 0)), p: has('m_mast') ? 17 : 15 }); mst.querySelector('.rt b').textContent = fmt(mastCost()) + '✦'; mst.classList.toggle('can', S.novaBank >= mastCost()); mst.classList.toggle('no', S.novaBank < mastCost()); }
    refreshAst();
    panel.querySelectorAll('.sf-node').forEach(n => {
      const m = META.find(q => q.id === n.dataset.id);
      const open = m.req.every(r => S.meta[r]);
      n.classList.toggle('owned', !!S.meta[m.id]);
      n.classList.toggle('can', !S.meta[m.id] && open && S.novaBank >= m.cost);
      n.classList.toggle('lock', !S.meta[m.id] && !open);
    });
    panel.querySelectorAll('line').forEach(l => l.setAttribute('stroke', S.meta[l.dataset.l] ? '#c68bff' : '#3a3060'));
  } else if (tab === 'ord') {
    refreshOrders();
  } else if (tab === 'chal') {
    panel.querySelectorAll('.sf-ch').forEach(d => {
      const c = CHALS.find(x => x.id === d.dataset.id), b = d.querySelector('button');
      const done = chalDone(c.id), lock = S.prestiges < c.need, cur = inChal(c.id);
      d.classList.toggle('done', done); d.classList.toggle('lock', lock && !done); d.classList.toggle('cur', cur);
      b.textContent = done ? t('sf.done') : cur ? t('sf.running') : lock ? t('sf.needSN', { n: c.need }) : t('sf.launch');
      b.disabled = done || cur || lock || !!S.chal;
    });
  } else if (tab === 'ach') {
    dqPaint();
    const got = Object.keys(S.ach).length;
    $('sf-ach-info').textContent = t('sf.achInfo', { got, tot: ACH.length, p: has('m_ach2') ? 5 : has('m_ach') ? 3 : 1 });
    panel.querySelectorAll('.sf-ach div').forEach(d => d.classList.toggle('got', !!S.ach[d.dataset.id]));
    $('sf-stats').innerHTML = t('sf.stats', { run: fmt(S.runTotal), life: fmt(S.lifeTotal), clicks: fmt(S.lifeClicks), comets: num(S.lifeComets), sn: num(S.prestiges) }) + '<br>' + t('sf.statStage', { s: t('sf.stages')[S.stage || 0], n: (S.stage || 0) + 1, t: STAGES.length, p: Math.round(stageOf() * (has('m_stage') ? 15 : 5)) });
  }
}

const noEmoji = s => String(s).replace(/(\p{Extended_Pictographic}|\p{Regional_Indicator})\uFE0F?/gu, '✦');   // gravure : pas d'emoji dans les textes du jeu
function toast(t) {
  const z = $('sf-toasts'); const d = document.createElement('div'); d.className = 'toast'; d.textContent = noEmoji(t); z.appendChild(d);
  setTimeout(() => d.remove(), 3200);
  while (z.children.length > 3) z.firstChild.remove();
}
function checkAch() {
  const live = S.buffs.filter(b => buffMult(b) > 1 || ['click', 'void', 'flare', 'shower', 'conj'].includes(b.type));
  S.st.maxBuffs = Math.max(st('maxBuffs'), live.length); S.st.maxStack = Math.max(st('maxStack'), S.buffs.reduce((m, b) => m * buffMult(b), 1));
  if (dps() > 0) S.st.idleMax = Math.max(st('idleMax'), idleT);
  const hr = new Date().getHours(); if (hr >= 2 && hr < 5) S.st.night = 1;
  checkStage();
  if (!S.st.atlas && META.every(m => S.meta[m.id])) { S.st.atlas = 1; logEv('atlas', 0); toast(t('sf.astOpenT')); }   // Constellation complète : les Astérismes s'ouvrent, pour toujours
  const gm = S.gens.reduce((m, n, i) => n > 0 ? i : m, -1); if (gm > st('genMax')) { if (gm >= 4) logEv('gen', gm); S.st.genMax = gm; }
  const nm = Object.keys(S.meta).length; if (nm > st('metaMax')) { if ([10, 33].includes(nm) || nm === META.length) logEv('meta', nm); S.st.metaMax = nm; }
  checkOrders();
  for (const a of ACH) if (!S.ach[a.id] && a.test(S)) { S.ach[a.id] = 1; dqAdd('ach'); toast(t('sf.achToast', { name: a.name })); }
}

// ---------- Veille du jour : trois objectifs tirés de la date, récompense en poussière, série de jours.
// Une raison de revenir chaque jour sans rien débloquer de plus : la poussière offerte vaut des minutes de production.
const DQ = { clicks: 400, forges: 40, comets: 3, sky: 2, ach: 2, snova: 1, time: 1200 };   // cibles (le temps est compté en secondes de jeu affiché)
const dayN = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
function dqEnsure() {
  const k = dayN(), d = S.dq;
  // veille et lendemain au calendrier, pas à ± 24 h : le jour du passage à l'heure d'été n'en a que 23
  const near = n => { const x = new Date(); x.setDate(x.getDate() + n); return dayN(x); };
  // horloge locale revenue d'un jour (voyage vers l'ouest) : on garde la Veille en cours, sans rouvrir les primes payées
  if (d && (d.day === k || d.day === near(1)) && Array.isArray(d.ids)) return d;
  const y = near(-1), streak = d && d.day === y && d.all ? (d.streak || 0) + 1 : 0;
  const pool = ['clicks', 'forges', 'comets', 'sky', 'time'];
  if ((S.prestiges || 0) >= 1) pool.push('snova');
  if (Object.keys(S.ach).length < ACH.length - 3) pool.push('ach');
  let seed = k; const r = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const ids = []; while (ids.length < 3) ids.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  S.dq = { day: k, ids, p: {}, got: {}, all: 0, streak };
  return S.dq;
}
const dqDone = (d, id) => (d.p[id] || 0) >= DQ[id];
function dqAdd(id, n = 1) {
  const d = dqEnsure(); if (!d.ids.includes(id) || dqDone(d, id)) return;
  d.p[id] = (d.p[id] || 0) + n;
  if (dqDone(d, id)) toast(t('sf.dqToast', { g: t('sf.dq.' + id, { n: id === 'time' ? DQ[id] / 60 : DQ[id] }) }));
}
const dqK = d => 1 + 0.1 * Math.min(10, d.streak || 0);   // série : +10 % de récompense par jour d'affilée, jusqu'à +100 %
const dqPrize = d => Math.max(150, totalDps() * 600) * dqK(d);
const dqChest = d => Math.max(500, totalDps() * 1800) * dqK(d);
const dqClaimable = d => !S.chal && (d.ids.some(id => dqDone(d, id) && !d.got[id]) || (!d.all && d.ids.every(id => d.got[id])));
function dqClaim(id) {
  const d = dqEnsure(); if (S.chal) return;
  if (id === 'chest') { if (d.all || !d.ids.every(x => d.got[x])) return; d.all = 1; const v = dqChest(d); earn(v); toast(t('sf.dqChestToast', { v: fmt(v) })); }
  else { if (!d.ids.includes(id) || !dqDone(d, id) || d.got[id]) return; d.got[id] = 1; const v = dqPrize(d); earn(v); toast(t('sf.dqPrizeToast', { v: fmt(v) })); }
  sfx(660, 0.25, 'triangle', 0.06); save(); dqSig = ''; refresh();
}
let dqSig = '';
function dqPaint() {
  const box = $('sf-dq'); if (!box) return;
  const d = dqEnsure(), left = Math.max(1, Math.ceil((new Date(new Date().setHours(24, 0, 0, 0)) - Date.now()) / 6e4));
  const sig = [d.day, d.ids.map(id => (d.p[id] || 0) | 0).join(), Object.keys(d.got).join(), d.all, !!S.chal, Math.round(dqPrize(d)), left, lang].join('|');
  if (sig === dqSig) return; dqSig = sig;
  const rows = d.ids.map(id => {
    const n = DQ[id], p = Math.min(n, d.p[id] || 0), done = p >= n, got = d.got[id], q = id === 'time' ? 60 : 1;
    const btn = got ? `<span class="ok">✓</span>` : done ? `<button class="btn small" data-dq="${id}"${S.chal ? ' disabled' : ''}>+${fmt(dqPrize(d))}</button>` : `<small>+${fmt(dqPrize(d))}</small>`;
    return `<div class="sf-dqr${done ? ' done' : ''}"><div><b>${t('sf.dq.' + id, { n: id === 'time' ? n / 60 : n })}</b><span class="sf-bar"><i style="width:${Math.round(p / n * 100)}%"></i></span><small>${Math.floor(p / q)} / ${n / q}</small></div>${btn}</div>`;
  }).join('');
  const all = d.ids.every(x => d.got[x]);
  const chest = d.all ? `<span class="ok">✓ ${t('sf.dqChestDone')}</span>` : all ? `<button class="btn small" data-dq="chest"${S.chal ? ' disabled' : ''}>${t('sf.dqChest', { v: fmt(dqChest(d)) })}</button>` : `<small>${t('sf.dqChestHint', { v: fmt(dqChest(d)) })}</small>`;
  box.innerHTML = `<div class="sf-dqh"><b>${t('sf.dqTitle')}</b><small>${t('sf.dqLeft', { h: Math.floor(left / 60), m: left % 60 })}</small></div>${rows}<div class="sf-dqf">${chest}<small>${d.streak || d.all ? t('sf.dqStreak', { n: (d.streak || 0) + (d.all ? 1 : 0), p: Math.round((dqK(d) - 1) * 100) }) : t('sf.dqStreak0')}</small></div>${S.chal ? `<small class="warn">${t('sf.dqChal')}</small>` : ''}`;
  box.querySelectorAll('[data-dq]').forEach(b => b.onclick = () => dqClaim(b.dataset.dq));
}

document.querySelectorAll('.sf-tabs button').forEach(b => b.onclick = () => {
  document.querySelectorAll('.sf-tabs button').forEach(x => x.classList.toggle('on', x === b));
  tab = b.dataset.sf; build();
});
document.querySelectorAll('#sf-buymult button').forEach(b => b.onclick = () => {
  document.querySelectorAll('#sf-buymult button').forEach(x => x.classList.toggle('on', x === b));
  buyMult = b.dataset.m === 'max' ? 'max' : +b.dataset.m; refresh();
});
$('sf-prestige').onclick = prestige;
$('sf-ordbar').onclick = () => { const b = document.querySelector('.sf-tabs button[data-sf=ord]'); if (b) b.click(); };
$('sf-intro-ok').onclick = () => { $('sf-intro').classList.add('hidden'); try { localStorage.setItem('starforge.intro', '1'); } catch (e) {} };
$('sf-chal-quit').onclick = () => quitChal(false);
$('sf-adboost').onclick = watchBoost;
$('sf-offdouble').onclick = watchOffline;
window.addEventListener('pt-owned', () => refresh(true));
// langue : le HTML se traduit tout seul, le panneau ouvert est reconstruit
applyI18n();
window.addEventListener('pt-lang', () => { if (built) build(); });

// ---------- boucle ----------
function tick(dt) {
  earn(dps() * dt);
  checkChal(dt);
  // clic automatique : compte comme un vrai clic (compteurs de run et de vie, objectifs du jour) et se voit sur l'étoile
  if (has('m_auto') && !inChal('c_hands')) { autoAcc += dt * autoRate(); while (autoAcc >= 1) { autoAcc--; autoClick(); } }
  S.buffs.forEach(b => b.t -= dt); S.buffs = S.buffs.filter(b => b.t > 0);
  // évènements du ciel : de temps en temps, un phénomène tiré au sort (éclipse, pluie d'étoiles filantes, conjonction, éruption, aurore)
  if (visible && !S.chal) { nextSky -= dt; if (nextSky <= 0) { nextSky = skyGap(); startSky(); } }
  tickShoots(dt);
  S.runT = (S.runT || 0) + dt; S.st.play = st('play') + dt;   // temps de jeu (Carnet de bord)
  if (S.gens.some(n => n > 0)) idleT += dt;
  if (streak && performance.now() - lastClk > 1000) streak = 0;
  galAcc += dt;
  if (galAcc >= 1) {
    galAcc = 0;
    if (visible) dqAdd('time', 1);
    if (gal('g_auto')) for (let k = 0; k < 10; k++) {   // la forge la moins chère, tant qu'on peut
      let bi = -1, bc = Infinity;
      GENS.forEach((g, i) => { if (inChal('c_short') && i > 2) return; if (sealed(i) || capped(i)) return; if (g.meta && !has(g.meta)) return; const c = costN(i, 1); if (c < bc) { bc = c; bi = i; } });
      if (bi < 0 || bc > S.dust) break;
      S.dust -= bc; S.gens[bi]++;
    }
    if (gal('g_upg') && !inChal('c_noupg')) for (const u of UPGRADES) if (!S.upg[u.id] && u.req(S) && upgCost(u) <= S.dust) { S.dust -= upgCost(u); S.upg[u.id] = 1; S.st.nUpg = st('nUpg') + 1; }
  }
  if (comet && gal('g_comet') && comet.t === undefined) comet.t = 0;
  if (comet && gal('g_comet') && !comet.dark && (comet.t += dt) > 1.2) catchComet();
  if (!comet) { nextComet -= dt; if (nextComet <= 0 && visible && !inChal('c_dim')) spawnComet(); }
  else { comet.x += comet.vx * dt; comet.y += comet.vy * dt; if (comet.x < -0.2 || comet.x > 1.2) { comet = null; nextComet = (60 + Math.random() * 120) / luck(); } }
}
let autoAcc = 0, galAcc = 0, nextSky = 240 + Math.random() * 240;

const offCap = () => ((has('m_off3') ? 72 : has('m_off2') ? 24 : 8) + 2 * astK('a_lighthouse')) * 3600;
const offK = () => (has('m_off') ? 1 : 0.25) * (1 + 0.15 * astK('a_lighthouse')) * UPGRADES.reduce((m, u) => S.upg[u.id] && u.fx.off ? m * u.fx.off : m, 1);   // veilleuses : ×1,5 et ×2
function save() { if (window.PT_NOSAVE) return; S.last = Date.now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (!d) return;
    S = sane(d);
    if (S.chal) S.chalT += Math.min(8 * 3600, (Date.now() - (d.last || Date.now())) / 1000);   // le chrono tourne aussi hors-ligne
    while (S.gens.length < GENS.length) S.gens.push(0);
    S.buffs = [];
    if (!d.st) S.stage = stageOf();   // sauvegarde d'avant 1.7 : pas de cinématique pour les stades déjà atteints
    const away = Math.min(offCap(), (Date.now() - (d.last || Date.now())) / 1000);
    if (away > 30) {
      const v = totalDps() * away * offK(); S.st.away = Math.max(st('away'), away);
      if (v > 0) { earn(v); if (away > 300) { offPending = v; offUntil = Date.now() + 60000; } setTimeout(() => welcomeBack(away, v), 400); }
    }
  } catch (e) {}
}

let visible = false, inited = false, lastT = 0, acc = 0, uiAcc = 0, saveAcc = 0, achAcc = 0;
function loop(t) {
  const dt = Math.min(0.25, (t - lastT) / 1000 || 0); lastT = t;
  acc += dt; uiAcc += dt; saveAcc += dt; achAcc += dt;
  while (acc >= 0.05) { tick(0.05); acc -= 0.05; }
  if (visible) {
    drawStar(dt, t / 1000);
    if (uiAcc > 0.2) { uiAcc = 0; refresh(); }
  }
  if (achAcc > 1) { achAcc = 0; checkAch(); }
  if (saveAcc > 10) { saveAcc = 0; save(); }
  requestAnimationFrame(loop);
}
// La production continue même quand l'onglet est masqué (rattrapage à la reprise, cf. dt plafonné + hors-ligne).
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else if (inited) { const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (d) { const away = Math.min(offCap(), (Date.now() - d.last) / 1000); if (away > 5) { if (S.chal) S.chalT += away; const v = totalDps() * away * offK(); S.st.away = Math.max(st('away'), away); earn(v); if (away > 60 && v > 0) { if (away > 300) { offPending = v; offUntil = Date.now() + 60000; } welcomeBack(away, v); refresh(true); } } } } });
window.addEventListener('beforeunload', save);
window.addEventListener('resize', () => visible && resizeStar());
// la zone cliquable suit la taille réelle du cadre (la mise en page mobile change après le premier calcul)
if (window.ResizeObserver) new ResizeObserver(() => visible && resizeStar()).observe(cv);

window.GAMES.forge = {
  reward() {   // objectif du jour : +2 % des Novae gagnées (au moins 1) (on charge la sauvegarde si le jeu n'a pas encore été ouvert)
    if (!inited) { inited = true; load(); lastT = performance.now(); requestAnimationFrame(loop); }
    const n = Math.max(1, Math.round(S.novaTotal * 0.02)); S.novaTotal += n; S.novaBank += n; save(); if (built) refresh(true);
  },
  show() {
    document.querySelectorAll('.sf-tabs button').forEach(b => { const k = { gen: 'anvil', upg: 'compass', ord: 'scroll', meta: 'spark', chal: 'glass', ach: 'medal', opt: 'book' }[b.dataset.sf], i = b.querySelector('i'); if (!k || b.dataset.eng) return; b.dataset.eng = 1; if (i) i.innerHTML = engSvg(k); else b.innerHTML = engSvg(k); });
    const gear = document.querySelector('.sf-tabs #bq-gear'); if (gear && !gear.dataset.eng) { gear.dataset.eng = 1; gear.innerHTML = engSvg('gear'); }
    const set = $('bq-settings');   // appli : le 🌐 des réglages devient un globe gravé
    if (set && !set.dataset.eng) { set.dataset.eng = 1; set.querySelectorAll('.bq-row > span').forEach(sp => { const n = sp.firstChild; if (n && n.nodeType === 3 && /🌐/u.test(n.nodeValue)) { const g = document.createElement('span'); g.innerHTML = '<svg class="nfg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="3.6" ry="8.5"/><path d="M3.8 9h16.4M3.8 15h16.4"/></svg> '; n.replaceWith(g); } }); }
    visible = true; loadFonts();
    if (!inited) { inited = true; load(); lastT = performance.now(); requestAnimationFrame(loop); }
    try { if (!localStorage.getItem('starforge.intro') && !S.lifeTotal) $('sf-intro').classList.remove('hidden'); } catch (e) {}
    requestAnimationFrame(() => { resizeStar(); build(); });
  },
  hide() { visible = false; hideTip(); save(); },
};
// gravures à la place des emoji, dans tout l'onglet (textes reconstruits à chaque rafraîchissement compris)
deEmoji($('tab-forge'));
new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') { EMO_RE.lastIndex = 0; if (EMO_RE.test(m.target.nodeValue)) deEmoji(m.target.parentNode); } else m.addedNodes.forEach(n => n.nodeType === 3 ? deEmoji(n.parentNode) : deEmoji(n)); } }).observe($('tab-forge'), { subtree: true, childList: true, characterData: true });
// Accès de test (tools/sf-balance.mjs, console).
window.__sf = { sane, snNow, bbNow, chalNow, CHALS, BIGBANG_MIN, buyGal, totalDps, checkOrders, swapOrder, ord, rank, rankAt, set ordOff(v) { ordOff = v; }, set clock(f) { clock = f; }, get log() { return S.log; }, AST, buyAst, astCost, astOpen, STAGES, stageOf, startSky, SKY, get shoots() { return shoots; }, catchShoot, checkAch, ACH, set idleT(v) { idleT = v; }, NOVA, buyMastery, mastCost, novaCurve, GALAXY, singGain, buyEngine, fmt, boostOn, get offPending() { return offPending; }, set offPending(v) { offPending = v; offUntil = Date.now() + 60000; }, watchBoost, watchOffline, get S() { return S; }, get comet() { return comet; }, spawnComet, catchComet, set S(v) { S = v; }, tick, buyGen, buyUpg, UPGRADES, GENS, costN, upgCost, dps, clickValue, novaGain, earn, fresh, resetRun, META, buyMeta, setMult: m => { buyMult = m; } };
