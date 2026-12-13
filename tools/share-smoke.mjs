// Partage du défi du jour (Block Quarry, Synth Horde) : le texte part par navigator.share (ou le presse-papiers), contient le jeu,
// la date, le score ; il contient le lien du site SUR LE SITE SEULEMENT, jamais dans une appli (indépendance).
//   node tools/share-smoke.mjs      (Playwright global ; les pages d'applis sont testées si apps/<jeu>/www existe — voir tools/apps-smoke.mjs)
import { createRequire } from 'module';
import { execSync } from 'child_process';
import http from 'http'; import fs from 'fs'; import path from 'path'; import url from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
const root = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ttf': 'font/ttf', '.woff2': 'font/woff2' };
const serve = dir => new Promise(res => { const s = http.createServer((q, r) => { let f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, () => res(s)); });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const fails = [], log = (...a) => console.log(...a), fail = m => { fails.push(m); console.error('ÉCHEC : ' + m); };
const wait = ms => new Promise(r => setTimeout(r, ms));

async function run(tag, base, game, onSite) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('playtoon.welcomed', '1'); } catch (e) {} navigator.share = async d => { window.__shared = d.text; }; });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(base + (onSite ? '#' + (game === 'blocks' ? 'blocks' : 'bonk') : ''), { waitUntil: 'load' }); await wait(1500);
  let btn;
  if (game === 'blocks') {
    await p.evaluate(() => { document.getElementById('bp-daily').click(); });
    await wait(500);
    await p.evaluate(() => { const { S } = window.__bp; if (!(S.score > 0)) S.score = 1234; window.__bp.gameOver(); }); await wait(900); btn = '#bp-share';
  } else {
    await p.click('#nb-start').catch(() => {});   // (menu : le défi du jour démarre par #nb-dplay)
    await p.evaluate(() => window.__nb.S && window.__nb.S.state === 'play' && document.getElementById('nb-pausebtn').click());
    await p.evaluate(() => { const nb = window.__nb; if (nb.S && nb.S.state) { document.getElementById('nb-pausebtn').click(); document.getElementById('nb-quit').click(); } });
    await wait(300);
    await p.evaluate(() => { window.__nb.S.daily = null; });
    await p.goto(base + (onSite ? '#bonk' : ''), { waitUntil: 'load' }); await wait(1500);
    await p.evaluate(() => document.getElementById('nb-dplay').click());
    for (let i = 0; i < 40 && !(await p.evaluate(() => window.__nb.S && window.__nb.S.state === 'play')); i++) await wait(500);
    await p.evaluate(() => { const nb = window.__nb, S = nb.S; S.t = 125; S.kills = 40; S.level = 6; document.getElementById('nb-pausebtn').click(); });
    await wait(200);
    await p.evaluate(() => document.getElementById('nb-quit').click()); await wait(600); btn = '#nb-share';
  }
  const visible = await p.isVisible(btn);
  if (!visible) fail(`${tag} : bouton de partage invisible`);
  else {
    await p.click(btn); await wait(300);
    const txt = await p.evaluate(() => window.__shared || '');
    const name = game === 'blocks' ? 'Block Quarry' : 'Synth Horde', day = new Date().toISOString().slice(0, 10);
    const hasUrl = /https?:\/\//.test(txt);
    if (!txt.startsWith(name)) fail(`${tag} : texte inattendu « ${txt} »`);
    if (game === 'bonk' && !txt.includes(day)) fail(`${tag} : date absente « ${txt} »`);
    if (hasUrl !== onSite) fail(`${tag} : lien du site ${hasUrl ? 'présent' : 'absent'} (attendu ${onSite ? 'présent' : 'absent'}) « ${txt} »`);
    if (/undefined|NaN|\{/.test(txt)) fail(`${tag} : variable non remplacée « ${txt} »`);
    log(`  ${tag} : « ${txt.replace(/\n/g, ' ⏎ ')} »`);
  }
  for (const e of [...new Set(errs)]) fail(`${tag} : console : ${e}`);
  await ctx.close();
}
const site = await serve(root), sb = `http://localhost:${site.address().port}/`;
await run('site/blocks', sb, 'blocks', true);
await run('site/bonk', sb, 'bonk', true);
for (const [dir, game] of [['block-quarry', 'blocks'], ['synth-horde', 'bonk']]) {
  const www = path.join(root, 'apps', dir, 'www');
  if (!fs.existsSync(path.join(www, 'index.html'))) { log(`  appli ${dir} : www absent (lancer apps-smoke d'abord) — ignorée`); continue; }
  const s = await serve(www); await run('appli/' + dir, `http://localhost:${s.address().port}/`, game, false); s.close();
}
await browser.close(); site.close();
if (fails.length) { console.error('ÉCHECS (' + fails.length + ')'); process.exit(1); }
console.log('OK — partage du défi du jour');
