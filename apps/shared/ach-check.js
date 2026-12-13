// Évalue un test de succès (voir apps/shared/achievements.mjs) sur la sauvegarde JSON d'un jeu déjà lue — pur, sans DOM.
// Fichier à part : la coquille PC l'embarque, alors que la table des succès (noms de tous les jeux) n'entre jamais dans une appli.
export function check(test, save) {
  const [, path, cond] = test;
  let v = save;
  for (const k of path.split('.')) { if (v == null || typeof v !== 'object') return false; v = v[k]; }
  const [op, n, pre] = cond;
  if (op === 'ge') return typeof v === 'number' && Number.isFinite(v) && v >= n;
  if (op === 'has') return !!v;
  if (op === 'keys') return !!v && typeof v === 'object' && Object.keys(v).filter(k => v[k]).length >= n;
  if (op === 'keysp') return !!v && typeof v === 'object' && Object.keys(v).filter(k => k.startsWith(pre) && v[k]).length >= n;
  if (op === 'vmax') return !!v && typeof v === 'object' && Math.max(-1, ...Object.values(v).filter(x => typeof x === 'number')) >= n;
  return false;
}
