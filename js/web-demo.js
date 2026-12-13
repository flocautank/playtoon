// Démo web de Synth Horde (site seulement) : active seulement si WEB_CONFIG.synthHordeDemo est vrai (js/web-config.js).
// Le jeu (js/bonk.js) ne connaît que window.PT_DEMO : { on, maxStage, endHTML() }. Les applis ne chargent jamais ce fichier.
import { WEB_CONFIG } from './web-config.js';
import { lang } from './i18n.js';

const TXT = {
  en: { b: 'Web demo: the first world only.', cta: 'Get the full game', end: 'End of the web demo. The full game adds the Furnace and the Void, their bosses and the Heat levels.' },
  fr: { b: 'Démo web : le premier monde seulement.', cta: 'Obtenir le jeu complet', end: 'Fin de la démo web. Le jeu complet ajoute la Fournaise et le Vide, leurs boss et les niveaux de Chaleur.' },
  es: { b: 'Demo web: solo el primer mundo.', cta: 'Consigue el juego completo', end: 'Fin de la demo web. El juego completo añade la Fundición y el Vacío, sus jefes y los niveles de Calor.' },
  de: { b: 'Web-Demo: nur die erste Welt.', cta: 'Vollversion holen', end: 'Ende der Web-Demo. Die Vollversion bringt die Esse und die Leere, ihre Bosse und die Hitzestufen.' },
  it: { b: 'Demo web: solo il primo mondo.', cta: 'Prendi il gioco completo', end: 'Fine della demo web. Il gioco completo aggiunge la Fornace e il Vuoto, i loro boss e i livelli di Calore.' },
  pt: { b: 'Demo web: só o primeiro mundo.', cta: 'Obter o jogo completo', end: 'Fim da demo web. O jogo completo traz a Fornalha e o Vazio, os seus chefes e os níveis de Calor.' },
};
const tx = () => TXT[lang] || TXT.en;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// seul un lien http(s) complet est accepté (jamais javascript: ni autre schéma)
const link = () => /^https:\/\/[^\s"'<>]+$/.test(WEB_CONFIG.fullGameUrl || '') ? WEB_CONFIG.fullGameUrl : '';
const button = (cls) => link() ? `<a class="btn ${cls}" id="nb-demo-get" href="${esc(link())}" target="_blank" rel="noopener">${esc(tx().cta)}</a>` : '';

if (WEB_CONFIG.synthHordeDemo) {
  window.PT_DEMO = {
    on: true, maxStage: 0,
    endHTML: () => `<div class="nb-efull nb-demo-end" style="color:#7ff6ff">${esc(tx().end)}<br>${button('')}</div>`,
  };
  const card = document.querySelector('#nb-menu .card');
  if (card && !document.getElementById('nb-demo-banner')) {
    const b = document.createElement('div'); b.id = 'nb-demo-banner'; b.className = 'muted';
    b.style.cssText = 'text-align:center;margin:0 0 8px;padding:6px 8px;border:1px dashed #27e0ff;border-radius:8px;font-size:13px';
    const paint = () => { b.innerHTML = `${esc(tx().b)} ${button('small')}`; };
    paint(); window.addEventListener('pt-lang', paint);
    card.insertBefore(b, card.firstChild);
  }
}
