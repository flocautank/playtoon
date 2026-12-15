// Service worker Playtoon : le réseau d'abord (toujours la dernière version publiée),
// le cache seulement quand on est hors-ligne. Aucune version périmée n'est servie en ligne.
const CACHE = 'playtoon-v33';
const CORE = ['./', 'index.html', 'css/style.css', 'js/main.js', 'js/web-config.js', 'js/web-demo.js', 'js/blocks.js', 'js/clicker.js', 'js/bonk.js', 'js/synthwave.js',
  'js/i18n.js', 'js/version.js', 'js/lang/shell.js', 'js/lang/forge.js', 'js/lang/forge-more.js', 'js/lang/bonk.js', 'js/lang/blocks.js',
  'js/bonk-cast.js', 'js/bonk-cast-data.js', 'js/bonk-fonts.js', 'js/bonk-icons.js', 'js/forge-fonts.js', 'js/quarry-fonts.js', 'vendor/three.module.min.js', 'vendor/addons/postprocessing/EffectComposer.js', 'vendor/addons/postprocessing/MaskPass.js',
  'vendor/addons/postprocessing/Pass.js', 'vendor/addons/postprocessing/RenderPass.js', 'vendor/addons/postprocessing/ShaderPass.js', 'vendor/addons/postprocessing/UnrealBloomPass.js',
  'vendor/addons/shaders/CopyShader.js', 'vendor/addons/shaders/LuminosityHighPassShader.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
