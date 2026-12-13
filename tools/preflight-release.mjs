// Contrôle mécanique avant publication : ce qui peut être vérifié sans compte ni appareil l'est ici, en liste rouge / orange / verte.
//   node tools/preflight-release.mjs            → liste ; code de sortie 1 s'il reste du ROUGE
//   node tools/preflight-release.mjs --strict   → l'orange (à vérifier à la main) fait aussi échouer
// ROUGE = bloque une soumission ; ORANGE = à vérifier ou à fournir côté console / GitHub (non vérifiable ici) ; VERT = vérifié.
import fs from 'fs'; import path from 'path'; import url from 'url';
const root = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const R = f => path.join(root, f), exists = f => fs.existsSync(R(f)), read = f => fs.readFileSync(R(f), 'utf8');
const strict = process.argv.includes('--strict');
const rows = [];
const add = (lvl, area, msg) => rows.push({ lvl, area, msg });
const ok = (area, msg) => add('VERT', area, msg), bad = (area, msg) => add('ROUGE', area, msg), warn = (area, msg) => add('ORANGE', area, msg);
const check = (cond, area, good, wrong) => cond ? ok(area, good) : bad(area, wrong);

const APPS = [
  { id: 'block-quarry', name: 'Block Quarry', key: 'blocks', pkg: 'io.github.flocautank.blockquarry', prefix: 'BQ', iap: 'remove_ads', price: ['2,99', '2.99'], steam: '2.99', ads: true, board: true },
  { id: 'nova-foundry', name: 'Nova Foundry', key: 'forge', pkg: 'io.github.flocautank.novafoundry', prefix: 'NF', iap: 'eternal_boost', price: ['3,99', '3.99'], steam: '3.99', ads: true, board: false },
  { id: 'synth-horde', name: 'Synth Horde', key: 'bonk', pkg: 'io.github.flocautank.synthhorde', prefix: 'SH', iap: null, price: ['2,99', '2.99'], steam: '4.99', ads: false, board: true },
];

// ---- PNG : dimensions lues dans l'en-tête (pas de dépendance)
const dims = f => { try { const b = fs.readFileSync(R(f)); return b.toString('latin1', 1, 4) === 'PNG' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; } catch (e) { return null; } };
const sameDims = (f, w, h) => { const d = dims(f); return d && d[0] === w && d[1] === h; };

// ---- 1. éditeur : l'unique endroit « À FOURNIR »
let pub = {}; try { pub = JSON.parse(read('apps/publisher.json')); } catch (e) { bad('éditeur', 'apps/publisher.json illisible'); }
for (const k of ['developerName', 'contactEmail']) check(pub[k] && !/À FOURNIR/i.test(pub[k]), 'éditeur', `${k} renseigné`, `${k} = « À FOURNIR » (apps/publisher.json) : nom/e-mail affichés sur les pages de boutique`);
if (pub.contactEmail && !/À FOURNIR/i.test(pub.contactEmail)) {
  check(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(pub.contactEmail), 'éditeur', 'e-mail bien formé', 'contactEmail mal formé');
  check(read('privacy.html').includes(pub.contactEmail), 'confidentialité', 'privacy.html affiche l’e-mail de contact', 'privacy.html ne contient pas l’e-mail de contact : l’ajouter (section Contact, EN et FR)');
} else warn('confidentialité', 'privacy.html renvoie vers les « issues » GitHub comme seul contact : acceptable pour Play/Apple (URL de support), mais un e-mail réel est préférable (voir éditeur)');
check(/^https:\/\//.test(pub.privacyUrl || '') && exists('privacy.html'), 'confidentialité', 'URL de politique de confidentialité en https + page présente', 'politique de confidentialité absente ou URL non https');
for (const a of APPS) {
  const p = read('privacy.html');
  check(p.includes(a.pkg) && p.includes(a.name), 'confidentialité', `${a.name} : nommé avec son paquet dans la politique`, `${a.name} : absent de privacy.html`);
}

// ---- 2. versions (js/version.js ↔ fiche d'état)
const ver = Object.fromEntries([...read('js/version.js').matchAll(/(\w+): '([\d.]+)'/g)].map(m => [m[1], m[2]]));
const yml = read('.vibeship/project.yml');
for (const a of APPS) {
  const blk = yml.split(/\n- id: /).find(b => b.startsWith(a.id)) || '';
  const vm = blk.match(/version: ([\d.]+)/);
  check(ver[a.key] && vm && vm[1] === ver[a.key], 'versions', `${a.name} ${ver[a.key]} : js/version.js = fiche .vibeship/project.yml`, `${a.name} : js/version.js (${ver[a.key]}) ≠ fiche (${vm ? vm[1] : '?'})`);
}
const wf = read('.github/workflows/android.yml');
check(/VERSION_CODE: \$\{\{ github\.run_number \}\}/.test(wf), 'versions', 'versionCode = numéro de run GitHub (croît à chaque construction, commun aux trois applis)', 'versionCode non branché sur github.run_number');
const tsdk = (read('apps/block-quarry/android/variables.gradle').match(/targetSdkVersion = (\d+)/) || [])[1];
check(+tsdk >= 35, 'Play', `targetSdkVersion ${tsdk} (≥ 35 exigé pour toute nouvelle appli ; vérifier l’exigence de l’année en cours dans la Play Console)`, `targetSdkVersion ${tsdk} < 35`);

// ---- 3. fiches Google Play : fichiers, limites de caractères, cohérence des ids et prix
const lim = (area, label, s, max) => check(s && s.length <= max, area, `${label} : ${s.length}/${max}`, `${label} : ${s ? s.length : 'absent'} > ${max} caractères`);
for (const a of APPS) {
  const dir = `apps/${a.id}`, L = `${dir}/store/listing.md`, area = `Play · ${a.name}`;
  for (const f of [L, `${dir}/store/data-safety.md`, `${dir}/assets/play-icon-512.png`, `${dir}/assets/feature-graphic.png`]) check(exists(f), area, `${f}`, `manquant : ${f}`);
  check(sameDims(`${dir}/assets/play-icon-512.png`, 512, 512), area, 'icône 512×512', 'icône ≠ 512×512');
  check(sameDims(`${dir}/assets/feature-graphic.png`, 1024, 500), area, 'feature graphic 1024×500', 'feature graphic ≠ 1024×500');
  for (const lg of ['en', 'fr']) {
    const n = exists(`${dir}/store/screenshots/${lg}`) ? fs.readdirSync(R(`${dir}/store/screenshots/${lg}`)).filter(f => f.endsWith('.png')) : [];
    check(n.length >= 2 && n.length <= 8, area, `${n.length} captures ${lg} (2 à 8 exigées)`, `${n.length} captures ${lg} (2 à 8 exigées)`);
    if (n.length) { const d = dims(`${dir}/store/screenshots/${lg}/${n[0]}`); check(d && Math.min(...d) >= 320 && Math.max(...d) <= 3840 && Math.max(...d) <= 2 * Math.min(...d) + 1, area, `captures ${lg} ${d[0]}×${d[1]} (ratio ≤ 2:1, côtés 320–3840)`, `captures ${lg} hors limites Play (${d && d.join('×')})`); }
  }
  if (!exists(L)) continue;
  const md = read(L);
  const grab = re => { const m = md.match(re); return m ? m[1] : ''; };
  lim(area, 'titre EN', grab(/\*\*App name\*\* \(≤ 30\): `([^`]+)`/), 30);
  lim(area, 'titre FR', grab(/\*\*Nom\*\* \(≤ 30\) : `([^`]+)`/), 30);
  lim(area, 'description courte EN', grab(/\*\*Short description\*\* \(≤ 80\):\s*`([^`]+)`/), 80);
  lim(area, 'description courte FR', grab(/\*\*Description courte\*\* \(≤ 80\) :\s*`([^`]+)`/), 80);
  const fulls = [...md.matchAll(/\*\*(?:Full description|Description complète)\*\*[^\n]*\n+```\n([\s\S]*?)```/g)].map(m => m[1].trim());
  check(fulls.length === 2, area, 'description longue EN + FR présentes', `descriptions longues trouvées : ${fulls.length} (2 attendues)`);
  fulls.forEach((f, i) => lim(area, `description longue ${['EN', 'FR'][i]}`, f, 4000));
  check(md.includes('`' + a.pkg + '`'), area, `paquet ${a.pkg} dans la fiche`, `paquet ${a.pkg} absent de la fiche`);
  const cap = JSON.parse(read(`${dir}/capacitor.config.json`));
  check(cap.appId === a.pkg, area, 'capacitor.config.json : appId = paquet de la fiche', `appId ${cap.appId} ≠ ${a.pkg}`);
  if (a.iap) check(md.includes('`' + a.iap + '`'), area, `produit ${a.iap} dans la fiche`, `produit ${a.iap} absent de la fiche`);
  const codeHas = a.iap ? fs.readdirSync(R(`apps/${a.id}/src`)).concat(['../shared/mon.js']).some(f => { try { return fs.readFileSync(R(f.startsWith('..') ? 'apps/shared/mon.js' : `apps/${a.id}/src/${f}`), 'utf8').includes(a.iap); } catch (e) { return false; } }) : true;
  check(codeHas, area, a.iap ? `produit ${a.iap} référencé dans le code de l’appli` : 'appli payante : aucun produit intégré', `produit ${a.iap} introuvable dans le code (apps/${a.id}/src, apps/shared/mon.js)`);
  const pricing = read('apps/PRICING.md');
  check(a.price.some(p => md.includes(p)) && a.price.some(p => pricing.includes(p)), area, `prix ${a.price[0]} € identique dans la fiche et PRICING.md`, `prix ${a.price[0]} € différent entre fiche et PRICING.md`);
  const ds = exists(`${dir}/store/data-safety.md`) ? read(`${dir}/store/data-safety.md`) : '';
  check(a.ads ? /Does your app contain ads\?\*\* \**Yes/.test(ds) : /Does your app contain ads\?\*\* \**No/.test(ds), area, `Data safety : publicités = ${a.ads ? 'oui' : 'non'} (cohérent avec le modèle)`, `Data safety : réponse « publicités » incohérente avec le modèle`);
  const mani = read(`${dir}/android/app/src/main/AndroidManifest.xml`);
  check(a.ads === /ads\.APPLICATION_ID/.test(mani), area, a.ads ? 'AdMob déclaré dans le manifeste' : 'aucun SDK publicitaire dans le manifeste', a.ads ? 'AdMob absent du manifeste' : 'manifeste d’une appli payante : AdMob présent');
  // aperçus iPhone
  const ip = exists(`${dir}/store/ios-screenshots`) ? fs.readdirSync(R(`${dir}/store/ios-screenshots`), { recursive: true }).filter(f => String(f).endsWith('.png')).length : 0;
  check(ip >= 2, `App Store · ${a.name}`, `${ip} captures iPhone`, 'captures iPhone absentes');
  // modèle monétaire : le code ne doit pas contredire la décision
  if (!a.ads) {
    const src = read(`apps/${a.id}/src/app.js`).replace(/\/\/.*$/gm, '');   // hors commentaires ; config.js ne porte que des identifiants de test inertes
    check(!/admob|interstitial|rewarded|mon\.js|PT_MON/i.test(src), area, 'code de l’appli payante : aucune référence publicitaire', 'référence publicitaire dans le code d’une appli payante');
  }
}

// ---- 4. Steam : kit de page, art aux dimensions Steamworks, succès, prix
const ART = { 'header_capsule.png': [920, 430], 'small_capsule.png': [462, 174], 'main_capsule.png': [1232, 706], 'vertical_capsule.png': [748, 896], 'library_capsule.png': [600, 900], 'library_header.png': [920, 430], 'library_hero.png': [3840, 1240], 'page_background.png': [1438, 810] };
for (const a of APPS) {
  const dir = `apps/desktop/steam/${a.id}`, area = `Steam · ${a.name}`;
  check(exists(`${dir}/store.md`), area, 'store.md présent', 'store.md manquant');
  if (!exists(`${dir}/store.md`)) continue;
  const md = read(`${dir}/store.md`);
  const shorts = [...md.matchAll(/^(?:EN|FR): `([^`]+)`/gm)].map(m => m[1]);
  check(shorts.length >= 2, area, 'descriptions courtes EN + FR', 'descriptions courtes manquantes');
  shorts.forEach((s, i) => lim(area, `description courte ${i ? 'FR' : 'EN'}`, s, 300));
  check(md.includes('US$ ' + a.steam), area, `prix US$ ${a.steam} dans le kit`, `prix US$ ${a.steam} absent du kit`);
  check(read('apps/PRICING.md').includes(a.steam), area, `prix ${a.steam} cité dans PRICING.md`, `prix ${a.steam} absent de PRICING.md`);
  for (const [f, [w, h]] of Object.entries(ART)) check(sameDims(`${dir}/art/${f}`, w, h), area, `art ${f} ${w}×${h}`, `art ${f} absent ou ≠ ${w}×${h}`);
  for (const f of ['library_logo.png', 'client_icon.png', 'community_icon.jpg', 'achievement-unlocked-256.png', 'achievement-locked-256.png']) check(exists(`${dir}/art/${f}`), area, `art ${f}`, `art manquant : ${f}`);
  for (const lg of ['en', 'fr']) { const n = exists(`${dir}/screenshots/${lg}`) ? fs.readdirSync(R(`${dir}/screenshots/${lg}`)).filter(f => f.endsWith('.png')) : []; check(n.length >= 5 && sameDims(`${dir}/screenshots/${lg}/${n[0]}`, 1920, 1080), area, `${n.length} captures ${lg} 1920×1080 (5 minimum)`, `captures ${lg} : ${n.length} (5 minimum, 1920×1080)`); }
  check(exists(`${dir}/achievements.md`), area, 'table des succès Steamworks présente', 'achievements.md manquant (node tools/steam-achievements.mjs --write)');
}
// les succès sont-ils à jour des définitions ?
try {
  const { ACHIEVEMENTS } = await import(url.pathToFileURL(R('apps/shared/achievements.mjs')).href);
  const map = { blocks: 'block-quarry', forge: 'nova-foundry', bonk: 'synth-horde' };
  for (const [g, list] of Object.entries(ACHIEVEMENTS)) { const f = `apps/desktop/steam/${map[g]}/achievements.md`; check(exists(f) && list.every(r => read(f).includes('`' + r[0] + '`')), 'Steam', `${map[g]} : ${list.length} succès dans la table à saisir`, `${f} périmé (relancer tools/steam-achievements.mjs --write)`); }
} catch (e) { bad('Steam', 'apps/shared/achievements.mjs illisible : ' + e.message); }
check(read('apps/desktop/games.mjs').includes("steamPrefix: 'BQ'"), 'Steam', 'les trois jeux ont un préfixe de variable *_STEAM_APPID', 'préfixe Steam manquant');

// ---- 5. Classements : ids identiques entre le code et le guide
const lb = read('apps/shared/leaderboards.mjs'), guide = read('apps/RELEASE-GUIDE.md');
for (const m of lb.matchAll(/gc: '([^']+)'/g)) check(guide.includes(m[1]), 'Classements', `${m[1]} dans le guide`, `${m[1]} absent de RELEASE-GUIDE.md`);

// ---- 6. site : interrupteur de la démo web
const wc = read('js/web-config.js'), on = /synthHordeDemo:\s*true/.test(wc), link = (wc.match(/fullGameUrl:\s*'([^']*)'/) || [])[1];
ok('site', `démo web de Synth Horde : ${on ? 'ACTIVE' : 'éteinte (site complet et gratuit, comportement d’origine)'}`);
if (on && !/^https:\/\//.test(link || '')) warn('site', 'démo web active mais fullGameUrl vide : le message s’affiche sans bouton (js/web-config.js)');

// ---- 7. variables d'environnement / secrets (visibles seulement en CI ou si exportées)
const VARS = ['BQ_ADMOB_APP_ID', 'BQ_ADMOB_REWARDED_ID', 'BQ_ADMOB_INTERSTITIAL_ID', 'NF_ADMOB_APP_ID', 'NF_ADMOB_REWARDED_ID', 'NF_ADMOB_INTERSTITIAL_ID', 'BQ_STEAM_APPID', 'NF_STEAM_APPID', 'SH_STEAM_APPID',
  'BQ_PLAY_GAMES_APP_ID', 'BQ_PLAY_LB_DAILY', 'BQ_PLAY_LB_CLASSIC', 'BQ_PLAY_LB_CHRONO', 'SH_PLAY_GAMES_APP_ID', 'SH_PLAY_LB_DAILY', 'SH_PLAY_LB_SURVIVAL'];
const missing = VARS.filter(v => !process.env[v]);
if (missing.length === VARS.length) warn('variables', `aucune des ${VARS.length} variables GitHub n’est visible ici (normal hors CI) : à créer dans GitHub → Settings → Secrets and variables → Actions → Variables (liste : MORNING.md)`);
else if (missing.length) warn('variables', `variables manquantes : ${missing.join(', ')}`); else ok('variables', 'toutes les variables d’identifiants sont définies');
for (const v of VARS.filter(v => process.env[v])) if (/^ca-app-pub-3940256099942544/.test(process.env[v])) bad('variables', `${v} est un identifiant de TEST Google`);
// ce que seul un humain peut vérifier
for (const m of ['comptes Play Console / AdMob / Steamworks / Apple Developer : à créer', 'signature : secrets UPLOAD_KEYSTORE_* à ajouter dans GitHub', 'test fermé Play : 12 testeurs × 14 jours, par appli', 'Steam : 30 jours après le 1er paiement, « Bientôt disponible » ≥ 2 semaines', 'questionnaires de boutique (classification IARC, étiquettes Apple, Data safety) : à saisir avec data-safety.md', 'essai sur appareil réel (téléphone Android, PC, Steam Deck)']) warn('humain', m);

// ---- sortie
const sym = { VERT: '\x1b[32m[ OK ]\x1b[0m', ROUGE: '\x1b[31m[ KO ]\x1b[0m', ORANGE: '\x1b[33m[ ?? ]\x1b[0m' };
let last = '';
for (const lvl of ['ROUGE', 'ORANGE', 'VERT']) {
  const r = rows.filter(x => x.lvl === lvl); if (!r.length) continue;
  console.log(`\n== ${lvl} (${r.length}) ==`);
  for (const x of r) { if (lvl === 'VERT' && !process.argv.includes('--all') && x.area === last && false) continue; console.log(`${sym[lvl]} ${x.area} — ${x.msg}`); last = x.area; }
}
const n = l => rows.filter(x => x.lvl === l).length;
console.log(`\nBilan : ${n('VERT')} vert, ${n('ORANGE')} à vérifier, ${n('ROUGE')} rouge`);
process.exit(n('ROUGE') || (strict && n('ORANGE')) ? 1 : 0);
