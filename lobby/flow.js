/* flow 2026-12-28 (DW: "make it so every game in the bracket that can be played just goes ahead and plays instead of waiting for other matchups hitoffs etc").
   Before, a bracket was played in sets: nobody started the next set until every game of this one, hit-offs included, was over.
   Now every game stands alone: it starts as soon as both its hitters are known and done with their last game (AUTO after it, so the result can be read).

   What is saved, eventData/<eid>/state, while such a bracket is played:
     fl: 1, status: 'flow', cp (the bracket, compass.js), t (last move), tick (counts the moves, so two host pages never do the same one twice)
     gs/<game> = {t: started, e: decided, ov: its time ran out (or a moderator ended it)}     eh/<game> = its hit-off, same as before     gf/<hitter> = forfeited
     now/<player> = {k, t}: who is up, one small read for the "you are up to bat" bar in the lobby
   Scores keep the keys they always had: scores/<set the game was planned in>/<hitter>, hit-offs <set>e<game>_<level>. Each hitter has at most one game in a set,
   so nothing collides, and when the last game is over the state is written out exactly like a bracket played in sets (flowDone): places, ratings, stats and history read it as before.

   flowStep  = the referee: looks at the saved event and says what to write next. Run once a second by the host's page (lobby.js), or by his phone while he hits (phoneturn.js).
   flowView  = one player's picture of it: everything else in the lobby still reads "the round" (state.round, alive, cp.waves, scores), so each page gets its own round = the player's own game now,
               with every other game being played listed in it. d.rawState / d.rawScores keep what is really saved.
   turnView  = the same for a phone during a turn. No page parts in here. */
import { cpResolve, cpChampion, cpFinal, cpLastRd, BYE } from './compass.js?v=13';

/* CHAMP_LAST: true = the championship waits until every other game is over and is played alone (DW 2026-12-09). DW 2026-12-28: "No, play it as soon as it's ready". Only compass and Drop Down can still have other games going then. */
export const CHAMP_LAST = false;
export const TB_SWINGS = 3, TB_MAX = 2, BIG_SW = 5;
export const tbSw = lv => lv > 1 ? 1 : TB_SWINGS;
export const bigDE = cp => !!(cp && cp.kind === 'double' && (cp.seeds || []).filter(u => u && u !== BYE).length > 16);
export const tbLast = (cp, lv, big) => lv >= TB_MAX || !!big || (cp || {}).kind === 'rr';
export const farPair = (a, b) => a && b && a.far != null && b.far != null ? [a.far | 0, b.far | 0] : [((a || {}).long) | 0, ((b || {}).long) | 0];
export const farWin = (a, b) => { const [x, y] = farPair(a, b); return x === y ? null : x > y ? 0 : 1; };
const PTS = q => q ? (q.pts ?? q.hr ?? 0) : 0;
const own = e => String(e || '').split('~')[0], real = u => !!u && !String(u).startsWith('~');
const copy = o => JSON.parse(JSON.stringify(o));
const rows = (d, k) => (d.scores || {})[k] || {};

export const isFlow = st => !!(st && st.fl && st.status === 'flow');
export const isTitle = (cp, m) => cp.kind ? !!m.ch : m.br === 'E' && m.rd === cpLastRd(cp, 'E');
export const ehKey = (m, e) => m.wv + 'e' + m.id + '_' + e.lv;
/* one game as the old code knows a round: only its own two hitters */
export const gameView = (st, m) => { const g = (st.gs || {})[m.id] || {}; return { ...st, status: g.ov ? 'done' : 'hitting', round: m.wv, tb: null, alive: [m.A, m.B], t: g.t }; };
export const openGames = (st, cp) => cp.m.filter(m => m.w == null && m.g && (st.gs || {})[m.id]);

/* the first save of a bracket. TS = the database's own clock */
export function flowStart(cp, more, TS) {
  const c = copy(cp); cpResolve(c); const st = { gs: {}, now: {} }, us = new Set(), first = pick(c, st, 0, 0);
  for (const m of first) { st.gs[m.id] = { t: TS }; for (const u of [m.A, m.B]) st.now[own(u)] = { k: String(m.wv), t: TS }; }
  const alive = first.flatMap(m => [m.A, m.B]); alive.forEach(u => us.add(u));
  return { fmt: 'compass', fl: 1, status: 'flow', cp: c, round: 0, plan: c.waves.map(w => w.length * 2), alive, hist: { 0: (c.waves[0] || []).flatMap(i => [c.m[i].A, c.m[i].B]).filter(real) }, tick: 1, ...st, ...more, t: TS };
}

/* the games that can start now. auto = the wait after a hitter's last game */
function pick(cp, st, now, auto) {
  const gs = st.gs || {}, busy = new Set(), end = {}, rr = cp.kind === 'rr';
  for (const m of cp.m) { const g = gs[m.id]; if (!g) continue; for (const u of [m.A, m.B]) if (m.w == null) busy.add(own(u)); else end[own(u)] = Math.max(end[own(u)] || 0, typeof g.e === 'number' ? g.e : now); }
  const hold = CHAMP_LAST && cp.m.some(m => !isTitle(cp, m) && m.w == null && m.A !== BYE && m.B !== BYE), out = [];
  for (const m of cp.m.filter(m => m.w == null && !gs[m.id] && real(m.A) && real(m.B)).sort((x, y) => (rr ? x.rd - y.rd : 0) || (x.g || 1e6) - (y.g || 1e6) || x.id - y.id)) {
    if (hold && isTitle(cp, m)) continue;
    const a = own(m.A), b = own(m.B); if (busy.has(a) || busy.has(b) || now < Math.max(end[a] || 0, end[b] || 0) + auto) continue;
    busy.add(a); busy.add(b); out.push(m); }
  return out;
}

/* d = {state, scores} as saved. o = {now, TS, auto, max(view, e), win(view, cp, m, ms, key, e), out(view, u, ms, key, e), bonus(key, u, n), hitting(view, m)}.
   Returns null (nothing to do) or {up: {path under state: value}, forfeits: [hitter], over: [game], open: [game], decided: [game], done: the finished state or null} */
export function flowStep(d, o) {
  const st = d.state; if (!isFlow(st) || !st.cp) return null;
  const cp = copy(st.cp), up = {}, res = { up, forfeits: [], over: [], open: [], decided: [], done: null }, S = { ...st, cp, gf: { ...(st.gf || {}) }, gs: { ...(st.gs || {}) } }, now = o.now; cpResolve(cp);
  const seed = m => cp.seeds.indexOf(m.A) < cp.seeds.indexOf(m.B) ? 0 : 1, nowUp = (m, v) => { for (const u of [m.A, m.B]) up['now/' + own(u)] = v; };
  for (const m of openGames(S, cp)) {
    const g = S.gs[m.id], e = (st.eh || {})[m.id]; if (typeof g.t !== 'number') continue;
    const k = String(m.wv), sc = rows(d, k), a = sc[m.A] || {}, b = sc[m.B] || {}, v = gameView(S, m), tag = k + '~2';
    const decide = (w, x) => { const c = { w, sc: [PTS(a), PTS(b)], hr: [a.hr | 0, b.hr | 0], lg: [a.long | 0, b.long | 0], hd: [a.hd || 0, b.hd || 0] };
      if (x.ff) c.ff = x.ff; if (x.far) c.far = x.far; if (x.tbs && x.tbs.length) { c.tbs = x.tbs; c.tb = 'hitoff'; }
      for (const f in c) { up['cp/m/' + m.id + '/' + f] = c[f]; m[f] = c[f]; } up['gs/' + m.id + '/e'] = o.TS; S.gs[m.id] = { ...g, e: now }; nowUp(m, null); res.decided.push(m.id); };
    if (!e) {
      if (!g.ov && now > g.t + o.max(v) && !o.hitting(v, m)) { up['gs/' + m.id + '/ov'] = o.TS; res.over.push(m.id); continue; }   /* decided on the next look, once the time is saved */
      for (const u of [m.A, m.B]) if (!(sc[u] || {}).done && S.gf[u] !== tag && o.out(v, u)) { up['gf/' + u] = tag; S.gf[u] = tag; v.gf = S.gf; res.forfeits.push(u); }
      const fin = u => !!((sc[u] || {}).done || S.gf[u] === tag || g.ov); if (!fin(m.A) || !fin(m.B)) continue;
      const G = o.win(v, cp, m);
      if (G) decide(G.w, G); else if (PTS(a) !== PTS(b)) decide(PTS(a) > PTS(b) ? 0 : 1, {});
      else { const n = { lv: 1, t: o.TS, big: bigDE(cp) ? 1 : null }; up['eh/' + m.id] = n; nowUp(m, { k: ehKey(m, n), t: o.TS }); }
      continue; }
    if (typeof e.t !== 'number') continue;
    const hk = ehKey(m, e), hs = rows(d, hk), x = hs[m.A] || {}, y = hs[m.B] || {}, n = e.big ? BIG_SW : tbSw(e.lv);
    const late = now - e.t > o.max(v, e) + 20e3 && !o.bonus(hk, m.A, n) && !o.bonus(hk, m.B, n), G = x.done && y.done ? null : o.win({ ...v, status: 'hitting' }, cp, m, 15e3, hk, e);
    if (!(x.done && y.done) && !late && !G) continue;
    const tbs = (e.tbs || []).concat([[PTS(x), PTS(y)]]);
    if (G) decide(G.w, { ff: G.ff, tbs });
    else if (PTS(x) !== PTS(y)) decide(PTS(x) > PTS(y) ? 0 : 1, { tbs });
    else if (!(x.sw | 0) || !(y.sw | 0)) decide((x.sw | 0) !== (y.sw | 0) ? ((x.sw | 0) > (y.sw | 0) ? 0 : 1) : seed(m), { tbs, ff: (x.sw | 0) !== (y.sw | 0) ? 1 : 2 });   /* no swing = forfeit; neither swung = the higher seed */
    else if (tbLast(cp, e.lv, e.big) && farWin(x, y) != null) decide(farWin(x, y), { tbs, far: farPair(x, y) });
    else { const nx = { lv: e.lv + 1, t: o.TS, big: null, tbs }; up['eh/' + m.id] = nx; nowUp(m, { k: ehKey(m, nx), t: o.TS }); }
  }
  cpResolve(cp);
  for (const m of pick(cp, S, now, o.auto)) {
    if (!m.g) { m.g = Math.max(0, ...cp.m.map(x => x.g || 0)) + 1; m.wv = cp.waves.length; cp.waves.push([m.id]);   /* double elimination: the deciding game is numbered only when it is needed */
      up['cp/m/' + m.id + '/g'] = m.g; up['cp/m/' + m.id + '/wv'] = m.wv; up['cp/waves/' + m.wv] = [m.id]; up['plan/' + m.wv] = 2; }
    up['cp/m/' + m.id + '/A'] = m.A; up['cp/m/' + m.id + '/B'] = m.B;   /* cpResolve fills in a game's hitters only while it has no winner, so they are saved with it */
    up['gs/' + m.id] = { t: o.TS }; nowUp(m, { k: String(m.wv), t: o.TS }); res.open.push(m.id); }
  if (cp.m.every(m => m.w != null) && now >= Math.max(0, ...Object.values(S.gs).map(g => g && typeof g.e === 'number' ? g.e : 0)) + o.auto) res.done = flowDone({ ...S, cp });
  if (!Object.keys(up).length && !res.done) return null;
  up.t = o.TS; return res;
}

/* the finished bracket, saved the way one played in sets always was. The caller adds champ (the champion's name) */
export function flowDone(st) {
  const cp = copy(st.cp); cpResolve(cp); const hist = {}, ps = i => (cp.waves[i] || []).flatMap(id => [cp.m[id].A, cp.m[id].B]).filter(real), last = cp.waves.length - 1;
  cp.waves.forEach((w, i) => { hist[i] = ps(i); });
  return { cp, round: last, plan: cp.waves.map(w => w.length * 2), hist, alive: ps(last), status: 'done', champU: cpChampion(cp) };
}

/* {hitter: place} for everyone who is done, while the bracket is still being played. Out in the same planned set = the same place, the places finalPlaces (lobby.js) gives at the end */
export function flowPlaces(cp0) {
  const cp = copy(cp0), out = {}; cpResolve(cp); const named = cpFinal(cp), n = (cp.seeds || []).filter(real).length, K = cp.kind; Object.assign(out, named); if (K === 'rr') return out;
  const goes = m => cp.m.some(x => (x.a.m === m.id && x.a.t === 'L') || (x.b.m === m.id && x.b.t === 'L')), wv = m => m.wv0 ?? m.wv;
  const KO = cp.m.filter(m => m.g && !m.bye && m.br !== 'G' && !goes(m) && !(K === 'double' ? m.br === 'L' && m.rd >= cpLastRd(cp, 'L') - 1 : m.rd === cpLastRd(cp, m.br) && (cp.places || {})[m.br]));   /* games that put a hitter out without a place of their own */
  for (const m of KO) if (m.w != null) { const u = m.w === 0 ? m.B : m.A; if (real(u) && out[u] == null) out[u] = 1 + n - KO.filter(x => wv(x) <= wv(m)).length; }
  return out;
}

/* one player's picture. me = his uid ('' or somebody watching: the newest games). Changes d and gives it back */
export function flowView(d, me) {
  const raw = d.state; if (!isFlow(raw) || !raw.cp) return d;
  const cp = copy(raw.cp), gs = raw.gs || {}, sc = d.scores || {}; cpResolve(cp); d.rawState = raw; d.rawScores = sc;
  const mine = m => !!me && (own(m.A) === me || own(m.B) === me), at = v => typeof v === 'number' ? v : 0;
  for (const m of cp.m) { const g = gs[m.id]; if (!g) continue; m.wv0 = m.wv; m.st = at(g.t); if (m.w != null) m.en = at(g.e); else m.op = 1; }
  const open = cp.m.filter(m => m.op && m.g), my = open.find(mine), last = cp.m.filter(m => m.w != null && m.en != null && mine(m)).sort((x, y) => x.en - y.en || x.wv - y.wv).pop();
  const R = my ? my.wv : last ? last.wv : Math.max(0, ...(open.length ? open : cp.m.filter(m => m.en != null)).map(m => m.wv0));
  const show = open.concat(last && !my ? [last] : []).sort((x, y) => (x === my ? -1 : y === my ? 1 : 0) || x.g - y.g), ids = show.map(m => m.id);   /* my own game first */
  const S = { ...sc }, cur = {}, gf = {}, eh = {};
  for (const m of (last && !my ? [last] : []).concat(open)) { const w = m.wv0, was = w + '~2';   /* my last game goes first, so the games being hit now replace it: an opponent of mine may be hitting again (2026-12-29: it went last, and the losers final showed his score from the winners final) */
    for (const u of [m.A, m.B]) { const x = rows(d, w)[u]; if (x) cur[u] = x; else delete cur[u]; if ((raw.gf || {})[u] === was) gf[u] = R + '~2'; else delete gf[u]; } }
  if (last && !my) for (const u of [last.A, last.B]) if (!open.some(m => m.A === u || m.B === u)) { const x = rows(d, last.wv0)[u]; if (x) cur[u] = x; }
  for (const m of show) { const e = (raw.eh || {})[m.id]; if (!e) continue; eh[m.id] = e; for (let l = 1; l <= e.lv; l++) { const x = sc[m.wv0 + 'e' + m.id + '_' + l]; if (x) S[R + 'e' + m.id + '_' + l] = x; } }
  S[R] = cur; cp.waves = (cp.waves || []).map(w => (w || []).filter(i => !ids.includes(i))); cp.waves[R] = ids; for (const m of open) m.wv = R;
  const alive = open.filter(m => !(gs[m.id] || {}).ov).flatMap(m => [m.A, m.B]), g = my ? gs[my.id] : null;
  d.scores = S;
  d.state = { ...raw, flow: true, status: 'hitting', cp, round: R, tb: null, alive, gf, eh, hist: { ...(raw.hist || {}), [R]: show.flatMap(m => [m.A, m.B]) }, t: g ? g.t : last ? last.st : Math.max(0, ...open.map(m => m.st)), myGame: my ? my.id : null, myLast: last && !my ? last.id : null };
  return d;
}

/* a phone during its turn: key = the turn's scores key, slot = the hitter. The saved state, looking like a round with only his game in it */
export function turnView(st, key, slot) {
  if (!isFlow(st) || !st.cp) return st; const q = /^(\d+)(?:e(\d+)_\d+)?$/.exec(String(key)); if (!q) return st;
  const cp = copy(st.cp); cpResolve(cp); const m = cp.m.find(m => m && m.g && m.wv === +q[1] && (m.A === slot || m.B === slot)); if (!m) return { ...st, status: 'hitting', round: -1 };
  for (const x of cp.m) { const q = (st.gs || {})[x.id]; if (!q) continue; if (x.w == null) x.op = 1; else x.en = typeof q.e === 'number' ? q.e : 0; } if (m.w == null) m.en = 9e15;   /* for cpStill once the phone knows who won */
  const g = (st.gs || {})[m.id] || {}, e = (st.eh || {})[m.id]; cp.waves = (cp.waves || []).slice(); cp.waves[m.wv] = [m.id];
  return { ...st, cp, flow: true, status: m.w != null || g.ov ? 'done' : 'hitting', round: m.wv, tb: null, alive: [m.A, m.B], eh: e ? { [m.id]: e } : null, t: g.t };
}

/* the referee's loop. o = {M: the Firebase calls, db, eid, raw(): the saved event {state, scores}, step(d): flowStep with that page's own rules, sure(res): last check before a clock runs a game out, after(res, d)}.
   Two pages of the same host: whoever moves the counter first does the move, the other waits until its result is here. */
export function flowHost(o) {
  let busy = false, tick = null, moved = 0, mine = null; const { M, db, eid } = o, E = 'eventData/' + eid;
  return async () => { if (busy) return; busy = true;
    try { let d = o.raw(); if (!d || !isFlow(d.state)) return; const n = d.state.tick | 0;
      if (n !== tick) { tick = n; moved = Date.now(); } if (n !== mine && Date.now() - moved < 1500) return;
      let r = o.step(d); if (!r) return; if (r.over.length && !(await o.sure(r))) return;
      const tx = await M.runTransaction(M.ref(db, E + '/state/tick'), v => v === null || (v | 0) === n ? n + 1 : undefined, { applyLocally: false }); if (!tx.committed || (tx.snapshot.val() | 0) !== n + 1) return;
      mine = n + 1; d = o.raw(); if (!d || !isFlow(d.state)) return; r = o.step(d); if (!r) return;
      if (r.done) { const { champU, ...fin } = r.done; await M.update(M.ref(db, E + '/state'), { ...r.up, ...prune(fin), champ: champU ? o.champ(champU) : '', gs: null, now: null, eh: null, tb: null }); await M.update(M.ref(db, 'events/' + eid), { status: 'done' }); }
      else await M.update(M.ref(db, E + '/state'), prune(r.up));
      if (o.after) o.after(r, d); }
    catch (x) { console.warn('flow', x); } finally { busy = false; } }; }
const prune = o => { const f = v => v && v['.sv'] ? v : Array.isArray(v) ? v.map(f) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, f(x)])) : v === undefined ? null : v; return f(o); };
