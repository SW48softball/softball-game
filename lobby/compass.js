/* Compass bracket for the online lobby (same structure as the game's own derby compass, v351+).
   Everyone starts in the winners bracket; losers drop into place brackets so every hitter keeps hitting for a place.
   Winners bracket round 1 losers -> W, round 2 -> N, round 3 -> NE; W round 1 -> S, W round 2 -> NW; N round 1 -> SE; S round 1 -> SW.
   Each bracket decides two places, in this order: E, NE, N, SE, W, NW, S, SW (only the brackets a draw needs).
   DW's rules: never say East/West/North; matchups are "Game N" (numbered in hitting order, lowest places first,
   championship last); drop slots show "L<N>" = loser of game N. */
export const BYE = '~BYE';
const KIDS = { E: ['W', 'N', 'NE'], W: ['S', 'NW'], N: ['SE'], S: ['SW'] };
const PLACE = ['E', 'NE', 'N', 'SE', 'W', 'NW', 'S', 'SW'];

function seedOrder(n) { let a = [1]; while (a.length < n) { const m = a.length * 2 + 1; a = a.flatMap(x => [x, m - x]); } return a; }

/* uids in seed order (already shuffled by the host) -> plain object safe to store in Firebase */
export function cpBuild(uids) {
  let size = 4; while (size < uids.length && size < 64) size *= 2;
  const cp = { size, seeds: uids.slice(0, size), m: [] };
  const mk = (br, rd, a, b) => { const m = { id: cp.m.length, br, rd, a, b }; cp.m.push(m); return m; };
  const se = (srcs, br) => { const losers = []; let cur = srcs, rd = 1;
    while (cur.length > 1) { const nx = [], L = []; for (let i = 0; i < cur.length; i += 2) { const m = mk(br, rd, cur[i], cur[i + 1]); nx.push({ m: m.id, t: 'W' }); L.push({ m: m.id, t: 'L' }); } losers.push(L); cur = nx; rd++; }
    return losers; };
  const build = (srcs, br) => { const L = se(srcs, br); (KIDS[br] || []).forEach((kid, i) => { if (L[i] && L[i].length >= 2) build(L[i], kid); }); };
  build(seedOrder(size).map(s => ({ e: s - 1 })), 'E');
  /* number the games in the order they will be hit: play the whole draw through with dummy winners */
  cp.one = 2;   /* DW 2026-12-09 22:03: every round's games at once, place games at once too; only the championship waits and plays alone after all other games */
  const sim = JSON.parse(JSON.stringify(cp)); sim.seeds = sim.seeds.map((x, i) => 's' + i);
  let g = 0; cp.waves = [];
  for (let R = cpReady(sim); R.length; R = cpReady(sim)) { cp.waves.push(R.map(m => m.id)); for (const m of R) { cp.m[m.id].g = ++g; cp.m[m.id].wv = cp.waves.length - 1; m.w = 0; } }
  cp.places = {}; let p = 1; for (const br of PLACE) if (cp.m.some(m => m.br === br)) { cp.places[br] = p; p += 2; }
  return JSON.parse(JSON.stringify(cp));
}
/* Firebase hands arrays back as arrays, but drops null fields: treat a missing field as null */
export function cpVal(cp, s) {
  if (s.e != null) return s.e < (cp.seeds || []).length ? cp.seeds[s.e] : BYE;
  const m = cp.m[s.m]; if (m.w == null) return null;
  return s.t === 'W' ? (m.w === 0 ? m.A : m.B) : (m.w === 0 ? m.B : m.A);
}
export function cpResolve(cp) {
  let ch = true;
  while (ch) { ch = false;
    for (const m of cp.m) { if (m.w != null) continue;
      const A = cpVal(cp, m.a), B = cpVal(cp, m.b);
      if (A !== (m.A ?? null) || B !== (m.B ?? null)) { m.A = A; m.B = B; ch = true; }
      if (A == null || B == null) continue;
      if (A === BYE || B === BYE) { m.w = A === BYE ? 1 : 0; m.bye = true; ch = true; } } }
}
/* matchups ready to hit now: lowest places first, championship bracket last */
export function cpReady(cp) {
  cpResolve(cp);
  const R = cp.m.filter(m => m.w == null && m.A && m.B && m.A !== BYE && m.B !== BYE)
    .sort((x, y) => PLACE.indexOf(y.br) - PLACE.indexOf(x.br) || x.rd - y.rd || (x.g || 0) - (y.g || 0) || x.id - y.id);
  if (!cp.one) return R;
  const fin = m => m.rd === cpLastRd(cp, m.br);
  if (cp.one === 2) { const isCh = m => m.br === 'E' && fin(m), nf = R.filter(m => !isCh(m));
    if (nf.length) return nf; return cp.m.some(m => !isCh(m) && m.w == null && m.A !== BYE && m.B !== BYE) ? [] : R; }
  const nf = R.filter(m => !fin(m));
  return nf.length ? nf : R.slice(0, 1);
}
export function cpLastRd(cp, br) { return Math.max(...cp.m.filter(x => x.br === br).map(x => x.rd)); }
export function cpChampion(cp) { const f = cp.m.filter(m => m.br === 'E').pop(); return f && f.w != null ? (f.w === 0 ? f.A : f.B) : null; }
export const ordinal = n => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
/* the places a bracket plays for, e.g. "1st-2nd"; the winners bracket is the championship */
export function cpRange(cp, br) {
  /* every hitter in bracket br finishes at or below its final's place; the range runs down to the lowest place its drop brackets reach */
  const lo = p => { let x = cp.places[p] + 1; for (const k of KIDS[p] || []) if (cp.places[k] != null) x = Math.max(x, lo(k)); return x; };
  return [cp.places[br], lo(br)];
}
export function cpBracketName(cp, br) {
  const [a] = cpRange(cp, br);
  return br === 'E' ? 'Championship' : ordinal(a) + ' place bracket';
}
/* a matchup's name the way DW wants it said: "Game 9 · 7th place game", "Game 12 · Championship" */
export function cpGameName(cp, m) {
  const last = cpLastRd(cp, m.br), left = last - m.rd, p = cp.places[m.br];
  if (left === 0) return m.br === 'E' ? 'Championship' : ordinal(p) + ' place game';
  const what = left === 1 ? 'Semifinal' : left === 2 ? 'Quarterfinal' : 'Round ' + m.rd;
  return (m.br === 'E' ? '' : ordinal(p) + '-' + ordinal(cpRange(cp, m.br)[1]) + ' bracket ') + what;
}
/* what happens to the loser of game m */
export function cpLoserGoes(cp, m) {
  const nx = cp.m.find(x => (x.a.m === m.id && x.a.t === 'L') || (x.b.m === m.id && x.b.t === 'L'));
  if (nx) { const [a, b] = cpRange(cp, nx.br); return 'drops to the ' + ordinal(a) + '-' + ordinal(b) + ' bracket'; }
  const last = cpLastRd(cp, m.br); if (m.rd === last) return 'takes ' + ordinal(cp.places[m.br] + 1) + ' place';
  return 'is out';
}
export function cpWinnerGoes(cp, m) {
  const last = cpLastRd(cp, m.br);
  if (m.rd === last) return m.br === 'E' ? 'wins the championship' : 'takes ' + ordinal(cp.places[m.br]) + ' place';
  return 'moves on';
}
/* slot label before it is filled: seed name, "W5" or "L5" */
export function cpSlot(cp, s, nameOf) {
  if (s.e != null) { const u = s.e < (cp.seeds || []).length ? cp.seeds[s.e] : BYE; return u === BYE ? 'Bye' : nameOf(u); }
  const m = cp.m[s.m]; if (!m.g) { const v = cpVal(cp, s); return v && v !== BYE ? nameOf(v) : 'Bye'; }   /* a bye: the hitter who got it */
  return (s.t === 'W' ? 'W' : 'L') + m.g;
}
/* final places so far: {uid: place} for every hitter whose last game decided a place */
export function cpFinal(cp) {
  const out = {};
  for (const m of cp.m) { if (m.w == null) continue;
    const last = cpLastRd(cp, m.br); if (m.rd !== last) continue;
    const W = m.w === 0 ? m.A : m.B, L = m.w === 0 ? m.B : m.A, p = cp.places[m.br];
    if (m.bye || W === BYE || L === BYE) { if (W && W !== BYE) out[W] = p; continue; }   /* a bye in a place game: the one player takes that place */
    out[W] = p; if (!cp.m.some(x => (x.a.m === m.id && x.a.t === 'L') || (x.b.m === m.id && x.b.t === 'L'))) out[L] = p + 1; }
  return out;
}
export const CP_PLACE = PLACE;
