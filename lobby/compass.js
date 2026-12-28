/* Compass bracket for the online lobby (same structure as the game's own derby compass, v351+).
   Everyone starts in the winners bracket; losers drop into place brackets so every hitter keeps hitting for a place.
   Winners bracket round 1 losers -> W, round 2 -> N, round 3 -> NE; W round 1 -> S, W round 2 -> NW; N round 1 -> SE; S round 1 -> SW.
   Each bracket decides two places, in this order: E, NE, N, SE, W, NW, S, SW (only the brackets a draw needs).
   DW's rules: never say East/West/North; matchups are "Game N" (numbered in hitting order, lowest places first,
   championship last); drop slots show "L<N>" = loser of game N. */
export const BYE = '~BYE';
/* DW 2026-12-10: one bracket engine for every head-to-head event type (the Game will reuse it):
   compass, single (single elimination), mvy (Me vs You, one game), double (double elimination: winners + losers bracket, championship + "if needed" game),
   drop (Drop Down: everyone starts in the Championship bracket, first-game losers drop to the Consolation bracket), rr (round robin: everyone plays everyone).
   A bracket made before 2026-12-10 has no kind and is a compass. */
export const KINDS = { compass: 'Compass bracket', single: 'Single elimination', double: 'Double elimination', drop: 'Drop Down bracket', rr: 'Round robin', mvy: 'Me vs You' };
const kindOf = cp => cp.kind || 'compass';
const KIDS = { E: ['W', 'N', 'NE'], W: ['S', 'NW'], N: ['SE'], S: ['SW'] };
const PLACE = ['E', 'NE', 'N', 'SE', 'W', 'NW', 'S', 'SW'];

function seedOrder(n) { let a = [1]; while (a.length < n) { const m = a.length * 2 + 1; a = a.flatMap(x => [x, m - x]); } return a; }

/* uids in seed order (already shuffled by the host) -> plain object safe to store in Firebase */
export function cpBuild(uids, kind = 'compass') {
  if (kind === 'rr') return rrBuild(uids);
  let size = kind === 'mvy' ? 2 : 4; while (size < uids.length && size < 256) size *= 2;
  const cp = { size, seeds: uids.slice(0, size), m: [] }; if (kind !== 'compass') cp.kind = kind;
  const kids = kind === 'compass' ? KIDS : kind === 'drop' ? { E: ['C'] } : {};
  const mk = (br, rd, a, b) => { const m = { id: cp.m.length, br, rd, a, b }; cp.m.push(m); return m; };
  const se = (srcs, br) => { const losers = []; let cur = srcs, rd = 1;
    while (cur.length > 1) { const nx = [], L = []; for (let i = 0; i < cur.length; i += 2) { const m = mk(br, rd, cur[i], cur[i + 1]); nx.push({ m: m.id, t: 'W' }); L.push({ m: m.id, t: 'L' }); } losers.push(L); cur = nx; rd++; }
    return losers; };
  const build = (srcs, br) => { const L = se(srcs, br); (kids[br] || []).forEach((kid, i) => { if (L[i] && L[i].length >= 2) build(L[i], kid); }); return L; };
  const WL = build(seedOrder(size).map(s => ({ e: s - 1 })), 'E');
  const eFin = cp.m.filter(m => m.br === 'E').pop(); if (kind !== 'compass') eFin.ch = 1;
  if (kind === 'double') {   /* losers bracket: winners-bracket round 1 losers pair up, then each later round's losers drop in */
    /* DW 2026-12-18: drop pattern chosen so two hitters who already met in the winners bracket can't meet again in the losers bracket
       until its last rounds (where it can't be helped). Each losers slot keeps the bracket lines its hitters could come from
       ([line, round lost]); two hitters met before if their lines join at or below the round either of them lost in. */
    const met = (A, B) => A.some(([p, rp]) => B.some(([q, rq]) => { let r = 0, x = p, y = q; while (x !== y) { x >>= 1; y >>= 1; r++; } return r <= Math.min(rp, rq); }));
    const from = (i, j) => { const w = 1 << (i + 1), o = []; for (let p = j * w; p < (j + 1) * w; p++) o.push([p, i + 1]); return o; };
    let cur = [], org = [], rd = 1; const pair = a => { const nx = []; for (let i = 0; i < a.length; i += 2) nx.push({ m: mk('L', rd, a[i], a[i + 1]).id, t: 'W' }); rd++; return nx; };
    const pairO = o => { const nx = []; for (let i = 0; i < o.length; i += 2) nx.push(o[i].concat(o[i + 1])); return nx; };
    if (WL[0].length >= 2) { cur = pair(WL[0]); org = pairO(WL[0].map((x, j) => from(0, j))); } else { cur = WL[0].slice(); org = [from(0, 0)]; }
    for (let i = 1; i < WL.length; i++) { const n = WL[i].length, last = i === WL.length - 1;
      /* try the usual patterns (reversed first, then halves/quarters swapped) and keep the one with the fewest possible rematches */
      let best = null;
      for (let c = 0; c < n; c++) for (const rev of [1, 0]) { const perm = [...Array(n).keys()].map(j => (rev ? n - 1 - j : j) ^ c);
        const o = org.map((x, j) => x.concat(from(i, perm[j])));
        let bad = 0; org.forEach((x, j) => { if (met(x, from(i, perm[j]))) bad += 10; });
        if (!last && o.length > 1) for (let j = 0; j < o.length; j += 2) if (met(o[j], o[j + 1])) bad++;
        if (!best || bad < best.bad) best = { bad, perm, o }; if (!bad) break; }
      const dr = best.perm.map(j => WL[i][j]);
      const nx = []; for (let j = 0; j < cur.length; j++) nx.push({ m: mk('L', rd, cur[j], dr[j]).id, t: 'W' }); rd++; cur = nx; org = best.o;
      if (!last && cur.length > 1) { cur = pair(cur); org = pairO(org); } }
    delete eFin.ch;
    const g1 = mk('G', 1, { m: eFin.id, t: 'W' }, cur[0]); g1.ch = 1;
    const g2 = mk('G', 2, { m: g1.id, t: 'W' }, { m: g1.id, t: 'L' }); g2.ch = 1; g2.reset = 1; }
  /* number the games in the order they will be hit: play the whole draw through with dummy winners */
  cp.one = 2;   /* DW 2026-12-09 22:03: every round's games at once, place games at once too; only the championship waits and plays alone after all other games */
  const sim = JSON.parse(JSON.stringify(cp)); sim.seeds = sim.seeds.map((x, i) => 's' + i);
  let g = 0; cp.waves = [];
  for (let R = cpReady(sim); R.length; R = cpReady(sim)) { cp.waves.push(R.map(m => m.id)); for (const m of R) { cp.m[m.id].g = ++g; cp.m[m.id].wv = cp.waves.length - 1; m.w = 0; } }
  cp.places = {}; let p = 1; for (const br of (kind === 'compass' ? PLACE : ['E', 'C'])) if (cp.m.some(m => m.br === br)) { cp.places[br] = p; p += 2; }
  if (kind === 'double') cp.places = { G: 1, L: 3 };
  return JSON.parse(JSON.stringify(cp));
}
/* round robin: everyone hits against everyone once (circle method), one game each per round; an odd count gets a bye each round */
function rrBuild(uids) {
  const n = uids.length + (uids.length % 2), ix = [...Array(n).keys()], cp = { kind: 'rr', size: n, seeds: uids.slice(), m: [], places: {} };
  for (let r = 0; r < n - 1; r++) { for (let i = 0; i < n / 2; i++) { const a = ix[i], b = ix[n - 1 - i]; cp.m.push({ id: cp.m.length, br: 'R', rd: r + 1, a: { e: a }, b: { e: b } }); } ix.splice(1, 0, ix.pop()); }
  cp.one = 2; const sim = JSON.parse(JSON.stringify(cp)); sim.seeds = sim.seeds.map((x, i) => 's' + i);
  let g = 0; cp.waves = [];
  for (let R = cpReady(sim); R.length; R = cpReady(sim)) { cp.waves.push(R.map(m => m.id)); for (const m of R) { cp.m[m.id].g = ++g; cp.m[m.id].wv = cp.waves.length - 1; m.w = 0; } }
  return JSON.parse(JSON.stringify(cp));
}
/* round robin table: wins, losses, then (DW) total home runs, then average home run distance */
export function cpStandings(cp) {
  const T = {}; for (const u of cp.seeds || []) if (u && u !== BYE) T[u] = { u, w: 0, l: 0, hr: 0, hd: 0, pts: 0, g: 0 };
  for (const m of cp.m) { if (m.w == null || m.bye) continue;
    [m.A, m.B].forEach((u, k) => { const t = T[u]; if (!t) return; t.g++; if (m.w === k && m.ff !== 3) t.w++; else t.l++;   /* ff 3 = both left a round robin game: a loss for each */ t.hr += (m.hr || [])[k] | 0; t.hd += (m.hd || [])[k] || 0; t.pts += (m.sc || [])[k] | 0; }); }
  const avg = t => t.hr ? t.hd / t.hr : 0;
  return Object.values(T).sort((a, b) => b.w - a.w || a.l - b.l || b.hr - a.hr || avg(b) - avg(a) || (cp.seeds.indexOf(a.u) - cp.seeds.indexOf(b.u)));
}
/* Firebase hands arrays back as arrays, but drops null fields: treat a missing field as null */
export function cpVal(cp, s) {
  if (s.e != null) return s.e < (cp.seeds || []).length ? cp.seeds[s.e] : BYE;
  const m = cp.m[s.m]; if (m.w == null) return null;
  return (s.t === 'W' ? (m.w === 0 ? m.A : m.B) : (m.w === 0 ? m.B : m.A)) ?? null;
}
export function cpResolve(cp) {
  let ch = true, guard = 0;
  while (ch && guard++ < 500) { ch = false;   /* guard: never hang the page */
    for (const m of cp.m) { if (m.w != null) continue;
      const A = cpVal(cp, m.a), B = cpVal(cp, m.b);
      if (A !== (m.A ?? null) || B !== (m.B ?? null)) { m.A = A; m.B = B; ch = true; }
      if (A == null || B == null) continue;
      if (A === BYE || B === BYE) { m.w = A === BYE ? 1 : 0; m.bye = true; ch = true; continue; }
      if (m.reset && cp.m[m.a.m].w === 0) { m.w = 0; m.bye = true; ch = true; } } }   /* double elimination: the winners-bracket champion won the first final, so no second game */
}
/* matchups ready to hit now: lowest places first, championship bracket last */
export function cpReady(cp) {
  cpResolve(cp);
  const R = cp.m.filter(m => m.w == null && m.A && m.B && m.A !== BYE && m.B !== BYE)
    .sort((x, y) => PLACE.indexOf(y.br) - PLACE.indexOf(x.br) || x.rd - y.rd || (x.g || 0) - (y.g || 0) || x.id - y.id);
  if (!cp.one) return R;
  if (kindOf(cp) === 'rr') { const lo = Math.min(...R.map(m => m.rd)); return R.filter(m => m.rd === lo); }
  if (kindOf(cp) !== 'compass') { const nf = R.filter(m => !m.ch); if (nf.length) return nf; return cp.m.some(m => !m.ch && m.w == null && m.A !== BYE && m.B !== BYE) ? [] : R; }
  const fin = m => m.rd === cpLastRd(cp, m.br);
  if (cp.one === 2) { const isCh = m => m.br === 'E' && fin(m), nf = R.filter(m => !isCh(m));
    if (nf.length) return nf; return cp.m.some(m => !isCh(m) && m.w == null && m.A !== BYE && m.B !== BYE) ? [] : R; }
  const nf = R.filter(m => !fin(m));
  return nf.length ? nf : R.slice(0, 1);
}
export function cpLastRd(cp, br) { return Math.max(...cp.m.filter(x => x.br === br).map(x => x.rd)); }
export function cpChampion(cp) { if (kindOf(cp) !== 'compass') { const f = cpFinal(cp); return Object.keys(f).find(u => f[u] === 1) || null; }
  const f = cp.m.filter(m => m.br === 'E').pop(); return f && f.w != null ? (f.w === 0 ? f.A : f.B) : null; }
export const ordinal = n => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
/* the places a bracket plays for, e.g. "1st-2nd"; the winners bracket is the championship */
export function cpRange(cp, br) {
  /* every hitter in bracket br finishes at or below its final's place; the range runs down to the lowest place its drop brackets reach */
  if (kindOf(cp) !== 'compass') return [cp.places[br] || 0, (cp.places[br] || 0) + 1];
  const lo = p => { let x = cp.places[p] + 1; for (const k of KIDS[p] || []) if (cp.places[k] != null) x = Math.max(x, lo(k)); return x; };
  return [cp.places[br], lo(br)];
}
const BRN = { E: 'Championship', C: 'Consolation', L: 'Losers bracket', G: 'Championship', R: 'Round robin' };
export function cpBracketName(cp, br) {
  if (kindOf(cp) !== 'compass') return kindOf(cp) === 'double' && br === 'E' ? 'Winners bracket' : BRN[br] || br;
  const [a] = cpRange(cp, br);
  return br === 'E' ? 'Championship' : ordinal(a) + ' place bracket';
}
/* a matchup's name the way DW wants it said: "Game 9 · 7th place game", "Game 12 · Championship" */
export function cpGameName(cp, m) {
  const K = kindOf(cp);
  if (K === 'rr') return 'Round robin, round ' + m.rd;
  if (K === 'mvy') return 'Me vs You';
  if (K !== 'compass') { const last = cpLastRd(cp, m.br), left = last - m.rd, what = left === 1 ? 'Semifinal' : left === 2 ? 'Quarterfinal' : 'Round ' + m.rd;
    if (m.br === 'G') return m.rd === 1 ? 'Championship' : 'Championship, deciding game';
    if (m.br === 'L') return 'Losers bracket ' + (left === 0 ? 'final' : 'round ' + m.rd);
    if (m.br === 'C') return 'Consolation ' + (left === 0 ? 'final' : what);
    if (K === 'double') return 'Winners bracket ' + (left === 0 ? 'final' : what);
    return left === 0 ? 'Championship' : what; }
  const last = cpLastRd(cp, m.br), left = last - m.rd, p = cp.places[m.br];
  if (left === 0) return m.br === 'E' ? 'Championship' : ordinal(p) + ' place game';
  const what = left === 1 ? 'Semifinal' : left === 2 ? 'Quarterfinal' : 'Round ' + m.rd;
  return (m.br === 'E' ? '' : ordinal(p) + '-' + ordinal(cpRange(cp, m.br)[1]) + ' bracket ') + what;
}
/* what happens to the loser of game m */
export function cpLoserGoes(cp, m) {
  const K = kindOf(cp);
  if (K === 'rr') return 'takes a loss';
  if (K !== 'compass') { const nx = cp.m.find(x => (x.a.m === m.id && x.a.t === 'L') || (x.b.m === m.id && x.b.t === 'L'));
    if (m.br === 'G') return m.rd === 1 && nx && m.w === 1 ? 'gets a deciding game' : 'takes 2nd place';
    if (nx) return nx.br === 'C' ? 'drops to the Consolation bracket' : nx.br === 'L' ? 'drops to the losers bracket' : 'moves on';
    const last = cpLastRd(cp, m.br); if (m.rd === last && cp.places[m.br]) return 'takes ' + ordinal(cp.places[m.br] + 1) + ' place';
    return 'is out'; }
  const nx = cp.m.find(x => (x.a.m === m.id && x.a.t === 'L') || (x.b.m === m.id && x.b.t === 'L'));
  if (nx) { const [a, b] = cpRange(cp, nx.br); return 'drops to the ' + ordinal(a) + '-' + ordinal(b) + ' bracket'; }
  const last = cpLastRd(cp, m.br); if (m.rd === last) return 'takes ' + ordinal(cp.places[m.br] + 1) + ' place';
  return 'is out';
}
export function cpWinnerGoes(cp, m) {
  const K = kindOf(cp);
  if (K === 'rr') return 'gets the win';
  if (m.ch && (m.br !== 'G' || m.rd === 2 || m.w === 0)) return 'wins the championship';
  if (K !== 'compass') { const last = cpLastRd(cp, m.br); if (m.rd === last && m.br === 'C') return 'takes 3rd place'; if (m.br === 'L' && m.rd === last) return 'moves on to the championship'; return 'moves on'; }
  const last = cpLastRd(cp, m.br);
  if (m.rd === last) return m.br === 'E' ? 'wins the championship' : 'takes ' + ordinal(cp.places[m.br]) + ' place';
  return 'moves on';
}
/* slot label before it is filled: seed name, "W5" or "L5" */
export function cpSlot(cp, s, nameOf) {
  if (s.e != null) { const u = s.e < (cp.seeds || []).length ? cp.seeds[s.e] : BYE; return u === BYE ? 'Bye' : nameOf(u); }
  const m = cp.m[s.m]; if (!m.g) { const v = cpVal(cp, s); return v && v !== BYE ? nameOf(v) : v == null ? '—' : 'Bye'; }   /* a bye: the hitter who got it (— = not decided yet) */
  return (s.t === 'W' ? 'W' : 'L') + m.g;
}
/* final places so far: {uid: place} for every hitter whose last game decided a place */
export function cpFinal(cp) {
  const out = {}, K = kindOf(cp);
  if (K === 'rr') { if (cp.m.some(m => m.w == null)) return out; cpStandings(cp).forEach((t, i) => { out[t.u] = i + 1; }); return out; }
  if (K === 'double') { const g1 = cp.m.find(m => m.br === 'G' && m.rd === 1), g2 = cp.m.find(m => m.br === 'G' && m.rd === 2), Ls = cp.m.filter(m => m.br === 'L'), lr = Ls.length ? cpLastRd(cp, 'L') : 0;
    const f = g2 && g2.w != null ? g2 : null; if (f) { out[f.w === 0 ? f.A : f.B] = 1; out[f.w === 0 ? f.B : f.A] = 2; }
    for (const m of Ls) if (m.w != null && !m.bye) { const L = m.w === 0 ? m.B : m.A; if (L && L !== BYE) { if (m.rd === lr) out[L] = 3; else if (m.rd === lr - 1) out[L] = 4; } }
    void g1; return out; }
  for (const m of cp.m) { if (m.w == null) continue;
    const last = cpLastRd(cp, m.br); if (m.rd !== last) continue;
    const W = m.w === 0 ? m.A : m.B, L = m.w === 0 ? m.B : m.A, p = cp.places[m.br];
    if (m.bye || W === BYE || L === BYE) { if (W && W !== BYE) out[W] = p; continue; }   /* a bye in a place game: the one player takes that place */
    out[W] = p; if (!cp.m.some(x => (x.a.m === m.id && x.a.t === 'L') || (x.b.m === m.id && x.b.t === 'L'))) out[L] = p + 1; }
  return out;
}
export const CP_PLACE = PLACE;
/* stillplay 2026-12-26 (DW): "brodie needs to tell people that lose in a double elimination tournament that they still have to play the losers bracket or in a compass bracket or
   round robin or drop down tournament they still have another game or how many games if brodie knows".
   How many games hitter u still has: {m: his next game, min, max}, or null when he is done. min = max when it is the same however his games end. */
export function cpLeft(cp, u) {
  if (kindOf(cp) === 'rr') { const R = cp.m.filter(m => m.w == null && !m.bye && (m.A === u || m.B === u || cpVal(cp, m.a) === u || cpVal(cp, m.b) === u)); return R.length ? { m: R.find(m => m.op) || R[0], min: R.length, max: R.length } : null; }
  const m0 = cp.m.find(m => m.w == null && !m.bye && (m.A === u || m.B === u)); if (!m0) return null;
  const bye = q => { const v = cpVal(cp, q); if (v != null || q.e != null) return v === BYE; const g = cp.m[q.m], a = bye(g.a), b = bye(g.b); return q.t === 'W' ? a && b : a || b; };   /* a slot that is sure to end up a bye, also before the game it comes from has both its hitters */
  const go = (m, t, k) => { const x = cp.m.find(x => (x.a.m === m.id && x.a.t === t) || (x.b.m === m.id && x.b.t === t));
    if (!x || (x.reset && (t === 'W') === (k === 0))) return [0, 0];   /* the deciding game is only played when the losers-bracket winner takes the first final */
    const k2 = x.a.m === m.id && x.a.t === t ? 0 : 1; if (bye(k2 ? x.a : x.b)) return go(x, 'W', k2);
    return play(x, k2); };
  const play = (m, k) => { const w = go(m, 'W', k), l = go(m, 'L', k); return [1 + Math.min(w[0], l[0]), 1 + Math.max(w[1], l[1])]; };
  const [min, max] = play(m0, m0.A === u ? 0 : 1); return { m: m0, min, max };
}
/* hitter u lost his last game but still plays: {id: the lost game, k: Brodie's clip ('' = none), next, min, max}; null when he won it, is out, or is done */
export function cpStill(cp, u) {
  const ms = cp.m.filter(m => m.w != null && !m.bye && (m.A === u || m.B === u)).sort((x, y) => (x.en || 0) - (y.en || 0) || (x.g || 0) - (y.g || 0) || x.id - y.id), m = ms[ms.length - 1];   /* en, op: when it ended and being played now, in a flow bracket (flow.js) */
  if (!m || (m.ff !== 3 && (m.w === 0 ? m.A : m.B) === u)) return null;
  const L = cpLeft(cp, u); if (!L) return null; const K = kindOf(cp), o = String(u).split('~')[0];
  const many = (cp.seeds || []).filter(s => String(s).split('~')[0] === o).length > 1;   /* more than one hitter: no number, it would be for one of them only */
  const k = L.m.br === 'G' ? '' : K !== 'rr' ? K : !many && L.min <= 15 ? String(L.min) : 'more';   /* DW 2026-12-27: Brodie says nothing after a lost first championship game (the box still shows); a number only in a round robin */
  return { id: m.id, k: k && 'lg_still_' + k, next: L.m, min: L.min, max: L.max };
}
