/* leadlight 2026-12-26 (DW: "don't ever load all 4500 events for anyone ever"). Leaders, the home run totals and the small Leaders box used to download every
   finished event (results/, 4.8 MB) each time. Now everything up to "cut" is already added up in lobby/leaders-past.json, a plain file on our own server
   (tools/leaders_past.mjs makes it, run daily), and a browser reads only the events that finished after it. Nothing here touches the page or the database.
   S = { cut, hr, done, U: [uid], T: { off|derby|pure: { i: [name, events, events with 4+, wins, HR, feet, HR with feet, longest, hitter, wind, field, event] } },
         LB: { off|derby|pure: { ball: { i: [ft, hitter, wind, field, ball] } } }, wk: [[at, winner or -1, [i, HR, i, HR, ...]]] (last 8 days), nt: [[id, at, name, N, i, winner name]] } */
export const newState = () => ({ v: 1, cut: 0, hr: 0, done: 0, U: [], T: { off: {}, derby: {}, pure: {} }, LB: { off: {}, derby: {}, pure: {} }, wk: [], nt: [] });
const ixOf = S => { if (!S.ix) Object.defineProperty(S, 'ix', { value: new Map(S.U.map((u, i) => [u, i])), enumerable: false }); return S.ix; };
const at = (S, u) => { const m = ixOf(S); let i = m.get(u); if (i == null) { i = S.U.length; S.U.push(u); m.set(u, i); } return i; };
export function putLong(S, K, b, u, x) { if (!(x[0] > 0)) return; const B = S.LB[K] = S.LB[K] || {}, m = B[b] = B[b] || {}, i = at(S, u); if (!m[i] || x[0] > m[i][0]) m[i] = x; }
/* one finished event. nightly(id) = is it a 9 PM Official */
export function addResult(S, id, r, nightly) {
  if (!r) return; if (r.pk) r.pk = String(r.pk).replace(/^Deaconess/, 'Evansville');   /* renamed 2026-12-27 */
  S.cut = Math.max(S.cut, +r.at || 0); if (!r.rows) return;
  const K = r.pure ? 'pure' : r.official ? 'off' : 'derby', T = S.T[K] = S.T[K] || {},   /* pure = Perfect Swing events (12-29): their own boards, not in the small Leaders box */
    big = (r.N | 0) >= 4, hrs = []; S.done++;
  for (const [u, x] of Object.entries(r.rows)) {
    if (!x) continue; const i = at(S, u), t = T[i] = T[i] || ['', 0, 0, 0, 0, 0, 0, 0, '', '', '', ''], hr = x.hr | 0;
    t[0] = x.n || t[0]; t[1]++; if (big) t[2]++; t[4] += hr; S.hr += hr; hrs.push(i, hr);
    if (x.hd != null && hr) { t[5] += x.hd; t[6] += hr; }
    if (x.lg > t[7]) { t[7] = x.lg; t[8] = x.lh || ''; t[9] = x.lw || ''; t[10] = r.pk || ''; t[11] = r.name || ''; }
    if (r.bl) putLong(S, K, r.bl, u, [x.lg | 0, x.lh || '', x.lw || '', r.pk || '', r.bl]);
    if (x.nw != null) putLong(S, K, 'nw', u, [x.nw | 0, x.nh || '', 'no wind', r.pk || '', r.bl || '']);
    else if (x.lw === 'no wind') putLong(S, K, 'nw', u, [x.lg | 0, x.lh || '', x.lw, r.pk || '', r.bl || '']);
  }
  let w = -1; if (r.champ && r.champ.u && big) { w = at(S, r.champ.u); if (r.rows[r.champ.u] && T[w]) T[w][3]++; }   /* a win counts only in events with 4+ players */
  if (!r.pure) S.wk.push([+r.at || 0, w, hrs]);
  if (r.official && r.champ && r.champ.u && nightly(id)) S.nt.push([id, +r.at || 0, r.name || '', r.N | 0, at(S, r.champ.u), r.champ.n || '']);
}
/* today's and this week's home runs, this week's wins: the small Leaders box (now and day0 = the start of today, Eastern) */
export function boxes(S, now, day0) {
  const T = {}, W = {}, V = {}, wk0 = now - 7 * 864e5, add = (o, i, n) => { o[i] = (o[i] || 0) + n; };
  for (const [t, w, h] of S.wk) { if (t < wk0) continue; for (let j = 0; j < h.length; j += 2) { add(W, h[j], h[j + 1]); if (t >= day0) add(T, h[j], h[j + 1]); } if (w >= 0) add(V, w, 1); }
  const nm = i => String((S.T.derby[i] || S.T.off[i] || ['?'])[0] || '?').slice(0, 24);
  const top = o => Object.entries(o).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([i, v]) => [nm(i), v, S.U[i]]);
  return { today: top(T), week: top(W), wins: top(V) };
}
/* smaller before it is saved: 8 days of events, the best 100 of each longest board */
export function trim(S, now) {
  S.wk = S.wk.filter(x => x[0] > now - 8 * 864e5);
  for (const K in S.LB) for (const b in S.LB[K]) S.LB[K][b] = Object.fromEntries(Object.entries(S.LB[K][b]).sort((a, c) => c[1][0] - a[1][0]).slice(0, 100));
  return S;
}
