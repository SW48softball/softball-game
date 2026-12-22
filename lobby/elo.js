/* DW 2026-12-22: the rating math (DW2's idea, DW approved). Used by eloSave in lobby.js; nothing here touches the page or the database.
   Round by Round: every round is ONE result. Whoever moves on beat the players who went out; where you placed inside a round does not matter.
     Each pair (one in, one out) counts 2 / (players in the round), so what one group gains the other loses, and a harder cut is worth more.
     Only in the final round do the places count: each pair counts 1 / (finalists - 1), so the final is worth one win or loss too.
   Brackets: every game is one normal chess result against the hitter you faced. Round robin: every game too, at half K.
   K = 40 for a player's first 10 rated events, then 24. The 9 PM Official = 1.5 x K. Past events are never worked out again. */
export const ELO0 = 1500;
export const eloK = n => (n | 0) < 10 ? 40 : 24;
export const NINE_K = 1.5, RR_K = 0.5;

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
  for (let i = 0; i < fin.length; i++) for (let j = i + 1; j < fin.length; j++) add(fin[i], fin[j], 1 / (fin.length - 1));
  return out;
}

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
  for (const u of us) out[u] = Math.max(-cap, Math.min(cap, Math.round(eloK(R[u].n) * k * sum[u]))) || 0;
  return out;
}
