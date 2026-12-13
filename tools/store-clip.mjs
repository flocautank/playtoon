// Bande-annonce / GIF de boutique : une petite partie jouée par script (Playwright, vidéo native) puis convertie par ffmpeg.
//   node tools/store-clip.mjs [blocks|forge|bonk …] [--secs=10]
// Sortie (hors dépôt, tools/clips/ est ignoré) : <jeu>.mp4 (H.264, sans son, pour Play / App Store / Steam « trailer d'attente »)
// et <jeu>.gif (480 px de large, 12 images/s, léger). Chaque jeu est filmé SEUL, sur son propre site/section : aucun autre jeu à l'image.
// Portrait 540×960 (Block Quarry, Nova Foundry), paysage 960×540 (Synth Horde). Les stores demandent ensuite : Play 30 s à 2 min sur
// YouTube (lien dans la fiche), App Store aperçus 15–30 s en résolution exacte d'appareil (recapturer en 1290×2796 : --scale=2.39).
// ffmpeg et Playwright doivent être installés. Les mouvements sont scriptés (pas de hasard visible : graines fixes impossibles dans
// Synth Horde, donc la partie varie) — relire le clip avant de le publier.
import { createRequire } from 'module';
import { execSync, spawnSync } from 'child_process';
import http from 'http'; import fs from 'fs'; import path from 'path'; import url from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
const root = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'tools', 'clips'); fs.mkdirSync(out, { recursive: true });
const args = process.argv.slice(2), secs = +(args.find(a => a.startsWith('--secs=')) || '--secs=10').split('=')[1];
const games = args.filter(a => !a.startsWith('--')), PICK = games.length ? games : ['blocks', 'forge', 'bonk'];
if (spawnSync('ffmpeg', ['-version']).status !== 0) { console.error('ffmpeg introuvable'); process.exit(2); }
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const base = `http://localhost:${srv.address().port}/`;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const wait = ms => new Promise(r => setTimeout(r, ms));

const SCRIPTS = {
  // Block Quarry : pose les pièces au premier endroit possible, une toutes les 0,6 s (le jeu tire les pièces seul)
  blocks: { vp: { width: 540, height: 960 }, tab: 'blocks', run: async (p, ms, mark) => {
    await p.evaluate(() => document.getElementById('bp-daily').click()); await wait(800); mark();
    const t0 = Date.now();
    while (Date.now() - t0 < ms) {
      await p.evaluate(() => { const { S, place, fits, N } = window.__bp; if (S.over) return;
        for (let i = 0; i < S.tray.length; i++) { const pc = S.tray[i]; if (!pc) continue;
          for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (fits(pc, x, y)) { place(i, x, y); return; } } });
      await wait(600);
    } } },
  // Nova Foundry : touche l'étoile en rafale, ouvre les onglets de la forge
  forge: { vp: { width: 540, height: 960 }, tab: 'forge', run: async (p, ms, mark) => {
    await p.evaluate(() => { const o = document.getElementById('sf-intro-ok'); o && o.click(); }); mark();
    const t0 = Date.now(); let k = 0;
    while (Date.now() - t0 < ms) {
      for (let i = 0; i < 6; i++) { await p.mouse.click(270, 330 + (i % 3) * 8); await wait(70); }
      if (++k % 8 === 0) { const tabs = ['upg', 'gen', 'meta']; await p.click(`[data-sf=${tabs[(k / 8) % 3 | 0]}]`).catch(() => {}); }
    } } },
  // Synth Horde : une partie, le héros court en cercle et saute
  bonk: { vp: { width: 960, height: 540 }, tab: 'bonk', run: async (p, ms, mark) => {
    await p.click('#nb-start'); await wait(1500); mark();
    const t0 = Date.now(); const keys = ['KeyW', 'KeyD', 'KeyS', 'KeyA'];
    let i = 0;
    while (Date.now() - t0 < ms) {
      const k = keys[i++ % 4]; await p.keyboard.down(k); await p.keyboard.press('Space'); await wait(700); await p.keyboard.up(k);
      await p.evaluate(() => { const nb = window.__nb; if (nb.S && nb.S.state === 'levelup') nb.pick(0); });
    } } },
};
for (const id of PICK) {
  const sc = SCRIPTS[id]; if (!sc) { console.error('jeu inconnu : ' + id); process.exit(2); }
  const tmp = path.join(out, '.tmp-' + id); fs.rmSync(tmp, { recursive: true, force: true });
  const tCtx0 = Date.now();
  const ctx = await browser.newContext({ viewport: sc.vp, recordVideo: { dir: tmp, size: sc.vp }, hasTouch: false });
  await ctx.addInitScript(() => { try { localStorage.setItem('playtoon.welcomed', '1'); } catch (e) {} });
  const page = await ctx.newPage(), errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto(base + '#' + sc.tab, { waitUntil: 'load' }); await wait(1500);
  await page.addStyleTag({ content: '#nav{display:none!important}' });   // le bandeau du site n'a rien à faire dans un clip de boutique
  const tCtx = tCtx0; let skip = 0;
  await sc.run(page, secs * 1000, () => { skip = Math.max(0, (Date.now() - tCtx) / 1000 - 0.3); });   // le début (chargement, menu) est coupé du clip
  await ctx.close();   // la vidéo est écrite à la fermeture
  const webm = fs.readdirSync(tmp).find(f => f.endsWith('.webm')); if (!webm) { console.error(`${id} : aucune vidéo`); process.exit(1); }
  const src = path.join(tmp, webm), mp4 = path.join(out, id + '.mp4'), gif = path.join(out, id + '.gif');
  const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { encoding: 'utf8' }); if (r.status !== 0) { console.error(r.stderr); process.exit(1); } };
  ff(['-ss', String(skip.toFixed(2)), '-i', src, '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', mp4]);
  ff(['-ss', String(skip.toFixed(2)), '-i', src, '-vf', 'fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4', gif]);
  fs.rmSync(tmp, { recursive: true, force: true });
  const kb = f => Math.round(fs.statSync(f).size / 1024);
  console.log(`${id} : ${mp4} (${kb(mp4)} Ko), ${gif} (${kb(gif)} Ko)${errs.length ? ' — ERREURS : ' + errs[0] : ''}`);
  if (errs.length) process.exitCode = 1;
}
await browser.close(); srv.close();
