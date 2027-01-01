/* DW 2026-12-22: the rating math (DW2's idea, DW approved). Used by eloSave in lobby.js; nothing here touches the page or the database.
   Round by Round: every round is ONE result. Whoever moves on beat the players who went out; where you placed inside a round does not matter.
     Each pair (one in, one out) counts 2 / (players in the round), so what one group gains the other loses, and a harder cut is worth more.
     Only in the final round do the places count: each pair counts 0.5 / (finalists - 1), so the final is worth half a win or loss (DW 2026-12-23: 4th of 4 gave back
     nearly all he had earned). An event with one round only has nothing before its final, so there it counts in full.
   Brackets: every game is one normal chess result against the hitter you faced. Round robin: every game too, at half K.
   The winner of an event always gains at least 5 (WIN_MIN, DW 2026-12-29: Zurrk won a bracket and lost 5, because his one loss was to a much lower rated player).
   K = 40 for a player's first 10 rated events, then 24. The 9 PM Official = 1.5 x K. Past events are never worked out again. */
export const ELO0 = 1500;
export const eloK = n => (n | 0) < 10 ? 40 : 24;
export const NINE_K = 1.5, RR_K = 0.5, FIN_K = 0.5, WIN_MIN = 5;

/* the nightly 9 PM Official: official, not an hourly one, made between 8 and 9:59 PM Eastern (the same test as the Championship qualifier list) */
export function isNine(ev) {
  if (!ev || !ev.official || ev.hourly || typeof ev.created !== 'number') return false;
  const h = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hourCycle: 'h23' }).format(new Date(ev.created));
  return h === 20 || h === 21;
}

/* every result of an event as [winner, loser, weight]. own = entry -> player, ok = is this a real player, place = player -> best final place */
export function eloPairs(st, own, ok, place) {
  const out = [], add = (a, b, w) => { if (a !== b) out.push([a, b, w]); };
  if (st.cp) {
    const w = st.cp.kind === 'rr' ? RR_K : 1;
    for (const m of Object.values(st.cp.m || {})) {
      if (!m || m.w == null || m.bye || !m.A || !m.B || m.ff === 2 || m.ff === 3) continue;   /* ff 2 / 3 = both hitters left: nobody won it */
      const a = own(m.w === 0 ? m.A : m.B), b = own(m.w === 0 ? m.B : m.A);
      if (ok(a) && ok(b)) add(a, b, w);
    }
    return out;
  }
  const H = st.hist || {}, last = Math.min(st.round | 0, Math.max(0, (st.plan || []).length - 1));
  const inR = r => [...new Set(Object.values(H[r] || {}).map(own))].filter(ok);
  for (let r = 0; r < last; r++) {
    const all = inR(r), next = new Set(inR(r + 1)), adv = all.filter(u => next.has(u)), gone = all.filter(u => !next.has(u));
    for (const a of adv) for (const b of gone) add(a, b, 2 / all.length);
  }
  const fin = inR(last).filter(u => place[u] != null).sort((a, b) => place[a] - place[b]);
  const fw = (last > 0 ? FIN_K : 1) / (fin.length - 1);
  for (let i = 0; i < fin.length; i++) for (let j = i + 1; j < fin.length; j++) add(fin[i], fin[j], fw);
  return out;
}

/* 2027-01-01 (DW): these accounts get no rating points from an event with only two players, up or down. Bigger events count as always, and the other player's change stays the same. */
const NO_DUEL = ['KOcdNEkx9EfIThWfff9bJj0DODs1'];
export const noDuel = (u, us) => us.length === 2 && NO_DUEL.includes(u);

/* R = {player: {r rating, n rated events}} -> {player: change}. k = the event's K factor (1.5 for the 9 PM Official).
   The database refuses a change over 40 x sqrt(players - 1), and with it the whole event, so a change never goes past that. */
export function eloChanges(us, R, pairs, k = 1) {
  const sum = {}; for (const u of us) sum[u] = 0;
  for (const [a, b, w] of pairs) {
    if (!(a in sum) || !(b in sum)) continue;
    const x = w * (1 - 1 / (1 + Math.pow(10, (R[b].r - R[a].r) / 400)));
    sum[a] += x; sum[b] -= x;
  }
  const cap = Math.floor(40 * Math.sqrt(Math.max(1, us.length - 1))), out = {};
  for (const u of us) out[u] = noDuel(u, us) ? 0 : Math.max(-cap, Math.min(cap, Math.round(eloK(R[u].n) * k * sum[u]))) || 0;
  return out;
}

/* 1st place never gets less than WIN_MIN. place = player -> best final place. A winner who beat nobody (everyone else had left) stays where he is. Changes ch and gives it back */
export function winFloor(ch, pairs, place) { const us = Object.keys(ch); for (const u of us) if (place[u] === 1 && !noDuel(u, us) && ch[u] < WIN_MIN && pairs.some(p => p[0] === u)) ch[u] = WIN_MIN; return ch; }

/* DW 2026-12-22: "+/- on the event chart as soon as their round is complete". The event as it stands right now, with everything already decided filled in,
   so nobody waits for the host's next step. sc = this round's scores, rank = best first, pts = a row's points, gone = did he forfeit.
   Same tests as hostAdvance1 in lobby.js: a finished round makes the cut, a bracket game both hitters finished has its winner. */
export function eloNow(st, sc, rank, pts, gone) {
  if (st.status !== 'hitting' || st.mac) return st;
  const r = st.round | 0;
  if (st.cp) {
    const ids = st.tb ? st.tb.mids || [] : (st.cp.waves || [])[r] || [], m2 = Object.values(st.cp.m || {}).map(m => {
      if (!m || m.w != null || !ids.includes(m.id) || !m.A || !m.B) return m;
      const a = sc[m.A] || {}, b = sc[m.B] || {}, e = !st.tb && (st.eh || {})[m.id];
      if (a.done && b.done && pts(a) !== pts(b)) return { ...m, w: pts(a) > pts(b) ? 0 : 1 };
      return e && e.w != null && a.done && b.done ? { ...m, w: e.w, ff: e.ff } : m; });
    return { ...st, cp: { ...st.cp, m: m2 } };
  }
  const al = st.alive || [], cut = (st.plan || [])[r + 1] | 0;
  if (!cut || !al.length || st.tb || !al.every(u => (sc[u] || {}).done || gone(u))) return st;
  return { ...st, round: r + 1, hist: { ...st.hist, [r + 1]: rank(al.map(u => ({ u, ...(sc[u] || {}) }))).slice(0, cut).map(x => x.u) } };
}

/* changes so far. er = {player: [rating, rated events]} as they stood when round 1 started; place = final places, once the event is decided (else {}; a bracket: its champion as soon as he is known).
   -> {d: {player: change}, had: players with a result, by: Round by Round only, {round: {player: that round's part}}} */
export function eloSoFar(st, er, own, place, k) {
  const us = Object.keys(er), R = {}; for (const u of us) R[u] = { r: +er[u][0], n: er[u][1] | 0 };
  const ok = u => u in R, calc = (s, p) => { const P = eloPairs(s, own, ok, p); return { P, d: eloChanges(us, R, P, k) }; };
  const all = calc(st, place); winFloor(all.d, all.P, place); const had = new Set(all.P.flatMap(p => [p[0], p[1]])), by = {};
  if (!st.cp) {
    const last = Math.min(st.round | 0, Math.max(0, (st.plan || []).length - 1)); let prev = {};
    for (let i = 0; i <= last; i++) {
      const c = i < last ? calc({ ...st, round: i + 1 }, {}) : all; if (i === last && !Object.keys(place).length) break;
      const inR = new Set(Object.values((st.hist || {})[i] || {}).map(own)); by[i] = {};
      for (const u of us) { if (inR.has(u)) by[i][u] = c.d[u] - (prev[u] || 0); prev[u] = c.d[u]; }
    }
  }
  return { us, R, d: all.d, had, by };
}
