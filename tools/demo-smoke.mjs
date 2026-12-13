// Test des DEUX positions de l'interrupteur « démo web de Synth Horde » (js/web-config.js → synthHordeDemo), sans modifier le fichier :
// la valeur est imposée par interception de la requête de js/web-config.js.
//   false (défaut, comportement actuel) : aucun PT_DEMO, aucun bandeau, le portail du 1er monde mène au 2e monde.
//   true  : bandeau « démo » au menu (lien seulement si l'adresse est https), le portail du 1er monde termine la partie sur le
//           message « jeu complet », « prolongation » masquée ; zéro erreur console ; Block Quarry et Nova Foundry inchangés.
// Usage : node tools/demo-smoke.mjs   (Playwright installé globalement) — dure environ une minute.
import { createRequire } from 'module';
import { execSync } from 'child_process';
import http from 'http'; import fs from 'fs'; import path from 'path'; import url from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
const root = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0);
const base = `http://localhost:${srv.address().port}/`;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const fails = [], log = (...a) => console.log(...a), fail = m => { fails.push(m); console.error('ÉCHEC : ' + m); };

async function scenario(on, fullGameUrl) {
  const tag = `synthHordeDemo=${on}${fullGameUrl ? ' + lien' : ''}`;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.route('**/js/web-config.js', r => r.fulfill({ contentType: 'text/javascript', body: `export const WEB_CONFIG = { synthHordeDemo: ${on}, fullGameUrl: ${JSON.stringify(fullGameUrl || '')} };` }));
  await ctx.addInitScript(() => { try { localStorage.setItem('playtoon.welcomed', '1'); } catch (e) {} });   // pas d'accueil au premier passage
  const page = await ctx.newPage(), errs = [];
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(base + '#bonk'); await page.waitForTimeout(1500);
  const menu = await page.evaluate(() => ({ demo: !!window.PT_DEMO, banner: !!document.getElementById('nb-demo-banner'), get: !!document.getElementById('nb-demo-get') }));
  if (menu.demo !== on || menu.banner !== on) fail(`${tag} : menu ${JSON.stringify(menu)}`);
  if (menu.get !== (on && !!fullGameUrl)) fail(`${tag} : bouton « jeu complet » ${menu.get} (attendu ${on && !!fullGameUrl})`);
  await page.click('#nb-start'); await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const nb = window.__nb, S = nb.S;
    S.state = 'play'; S.pending = 0; S.time = 0.02; S.stats.hp = S.p.hp = 1e6; S.stats.dmg = 50;
    for (let i = 0; i < 5; i++) nb.update(1 / 30);
    if (!S.boss) return { err: 'pas de boss' };
    S.boss.age = 999;
    for (let i = 0; i < 900 && S.boss; i++) { S.enemies.length = 0; S.p.x = S.boss.x + 5; S.p.z = S.boss.z; S.state = 'play'; S.pending = 0; nb.update(1 / 30); }
    if (!S.portal) return { err: 'boss vivant' };
    for (let i = 0; i < 10; i++) { S.state = 'play'; S.pending = 0; S.xp = 0; S.p.x = S.portal.x + 1; S.p.z = S.portal.z; S.p.y = S.portal.y; nb.update(1 / 30); }
    S.state = 'play'; S.pending = 0;
    const prompt = document.getElementById('nb-prompt').textContent;
    nb.interact();
    return { stage: S.stage, state: S.state, won: S.won, prompt,
      cta: !!document.querySelector('.nb-demo-end'), endless: !document.getElementById('nb-endless').classList.contains('hidden') };
  });
  if (r.err) fail(`${tag} : ${r.err}`);
  else if (on) {
    if (r.stage !== 0 || r.state !== 'end' || !r.won) fail(`${tag} : le portail devait terminer la partie, reçu ${JSON.stringify(r)}`);
    if (!r.cta || r.endless) fail(`${tag} : message « jeu complet » absent ou prolongation visible ${JSON.stringify(r)}`);
    if (!/victory|victoire/i.test(r.prompt)) fail(`${tag} : invite du portail : « ${r.prompt} »`);
  } else if (r.stage !== 1 || r.state === 'end' || r.cta) fail(`${tag} : le portail devait mener au 2e monde, reçu ${JSON.stringify(r)}`);
  await page.screenshot({ path: path.join(root, 'tools', 'shots', `demo-${on ? 'on' : 'off'}.png`) }).catch(() => {});
  // les deux autres jeux ne changent pas
  for (const id of ['blocks', 'forge']) {
    await page.goto(base + '#' + id); await page.waitForTimeout(900);
    if (await page.evaluate(() => { const b = document.getElementById('nb-demo-banner'); return !!(b && b.offsetParent); })) fail(`${tag} : bandeau de démo visible dans ${id}`);
  }
  for (const e of [...new Set(errs)]) fail(`${tag} : console : ${e}`);
  log(`  ${tag} : portail → ${JSON.stringify({ stage: r.stage, state: r.state, cta: r.cta })}`);
  await ctx.close();
}
fs.mkdirSync(path.join(root, 'tools', 'shots'), { recursive: true });
await scenario(false);
await scenario(true);
await scenario(true, 'https://example.com/full-game');
// l'interrupteur livré doit être à sa valeur d'origine (comportement actuel)
const shipped = fs.readFileSync(path.join(root, 'js/web-config.js'), 'utf8');
if (!/synthHordeDemo:\s*false/.test(shipped)) log('  NOTE : js/web-config.js livre synthHordeDemo = true (démo web activée)');
await browser.close(); srv.close();
if (fails.length) { console.error('ÉCHECS (' + fails.length + ')'); process.exit(1); }
console.log('OK — démo web : les deux positions de l’interrupteur');
