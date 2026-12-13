// Table des succès Steam à saisir dans Steamworks, tirée de apps/shared/achievements.mjs (source unique).
//   node tools/steam-achievements.mjs            → vérifie les définitions (noms uniques, 30 au plus, textes non vides)
//   node tools/steam-achievements.mjs --write    → écrit apps/desktop/steam/<jeu>/achievements.md (EN + FR)
// Les noms d'API se saisissent tels quels dans Steamworks → Statistiques et succès → Succès.
import fs from 'fs'; import path from 'path'; import url from 'url';
import { ACHIEVEMENTS } from '../apps/shared/achievements.mjs';
const root = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const DIR = { blocks: 'block-quarry', forge: 'nova-foundry', bonk: 'synth-horde' }, TITLE = { blocks: 'Block Quarry', forge: 'Nova Foundry', bonk: 'Synth Horde' };
const problems = [];
for (const [g, list] of Object.entries(ACHIEVEMENTS)) {
  if (list.length > 30) problems.push(`${g} : ${list.length} succès (30 au plus)`);
  const names = new Set();
  for (const [api, test, en, enD, fr, frD] of list) {
    if (!/^[A-Z0-9_]+$/.test(api)) problems.push(`${g}/${api} : nom d'API invalide`);
    if (names.has(api)) problems.push(`${g}/${api} : doublon`); names.add(api);
    if (![en, enD, fr, frD].every(x => typeof x === 'string' && x.length > 2 && x.length <= 100)) problems.push(`${g}/${api} : texte vide ou trop long`);
    if (!Array.isArray(test) || test.length !== 3) problems.push(`${g}/${api} : test mal formé`);
  }
}
if (process.argv.includes('--write')) {
  for (const [g, list] of Object.entries(ACHIEVEMENTS)) {
    const md = `# ${TITLE[g]} — succès Steam (${list.length})

Généré par \`node tools/steam-achievements.mjs --write\` depuis \`apps/shared/achievements.mjs\` : ne pas modifier à la main.
Steamworks → ton application → **Statistiques et succès → Succès → Nouveau succès** (une ligne par succès) :
**API Name** exactement comme ci-dessous, **Display Name** et **Description** en anglais *et* en français (onglet de langue),
**Hidden** : non, icônes : \`art/achievement-unlocked-256.png\` et \`art/achievement-locked-256.png\` (l'icône du jeu, en couleur puis en gris) — la même paire peut servir à tous les succès ; Steam exige les deux images.
Puis **Publier** les statistiques et succès. Le jeu les débloque tout seul (relecture de sa sauvegarde, Steam lancé) — rien d'autre à faire.

| API Name | Display Name (EN) | Description (EN) | Nom (FR) | Description (FR) |
|---|---|---|---|---|
${list.map(([api, , en, enD, fr, frD]) => `| \`${api}\` | ${en} | ${enD} | ${fr} | ${frD} |`).join('\n')}
`;
    fs.writeFileSync(path.join(root, 'apps/desktop/steam', DIR[g], 'achievements.md'), md);
  }
  console.log('tables écrites');
}
if (problems.length) { console.error('ÉCHECS :\n' + problems.join('\n')); process.exit(1); }
console.log('OK — succès Steam : ' + Object.entries(ACHIEVEMENTS).map(([g, l]) => `${TITLE[g]} ${l.length}`).join(' · '));
