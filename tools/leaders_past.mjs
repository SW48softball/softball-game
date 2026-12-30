/* Adds the events finished since the last run to lobby/leaders-past.json and lobby/nightly-past.json (see lobby/leaders.js).
     node tools/leaders_past.mjs                          daily: reads only the new events (about half a megabyte)
     node tools/leaders_past.mjs full <results.json> <ev.json>   from scratch, from a saved copy of results/ (never from the live database) */
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { execFileSync } from 'child_process';
import { newState, addResult, putLong, trim } from '../lobby/leaders.js';
const KEY = 'AIzaSyB6kiWz2bmejHpzRk2XfyRlwkSnWBin-Z0', DB = 'https://dws-slowpitch-27-default-rtdb.firebaseio.com', ID = 'https://identitytoolkit.googleapis.com/v1/accounts:';
const curl = (u, body) => JSON.parse(execFileSync('curl', ['-sS', '--fail', '--max-time', '90', ...(body ? ['-H', 'Content-Type: application/json', '-d', JSON.stringify(body)] : []), u], { maxBuffer: 1 << 28 }));
const LOB = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'lobby'), OUT = path.join(LOB, 'leaders-past.json'), NT = path.join(LOB, 'nightly-past.json');
const A = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
const nightly = id => { if (id[0] !== '-') return false; let t = 0; for (const c of id.slice(0, 8)) t = t * 64 + A.indexOf(c);
  return [20, 21].includes(+new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hourCycle: 'h23' }).format(new Date(t))); };
let S, PR = [];
if (process.argv[2] === 'full') {
  const R = JSON.parse(fs.readFileSync(process.argv[3])), E = JSON.parse(fs.readFileSync(process.argv[4])); S = newState();
  /* longest homers per ball up to P.cut come from longest-past.json (worked out event by event, results/ did not keep the ball then) */
  const P = JSON.parse(fs.readFileSync(path.join(LOB, 'longest-past.json'))); let seeded = false;
  const seed = () => { seeded = true; S.LB = { off: {}, derby: {} }; for (const K of ['off', 'derby']) for (const [b, L] of Object.entries(P[K])) for (const [u, , ft, h, w, pk, bl] of L) putLong(S, K, b, u, [ft, h, w, pk, bl]); };
  /* older events did not keep the feet, the longest homer or the field: ev.json has them, worked out from the event's own scores */
  for (const [id, r] of Object.entries(R).sort((a, b) => (a[1].at || 0) - (b[1].at || 0))) { const e = E[id];
    if (e) { if (r.pk == null) r.pk = e.pk; for (const [u, x] of Object.entries(r.rows || {})) { const h = e.H[u]; if (!h) continue; if (x.hd == null) x.hd = h.hd; if (x.lg == null && h.lg) Object.assign(x, { lg: h.lg, lh: h.lh, lw: h.lw }); } }
    if (!seeded && r.at > P.cut) seed(); addResult(S, id, r, nightly); }
  if (!seeded) seed();
} else {
  S = JSON.parse(fs.readFileSync(OUT));
  const tok = curl(ID + 'signUp?key=' + KEY, { returnSecureToken: true }).idToken;
  try { for (;;) { const got = Object.entries(curl(`${DB}/results.json?auth=${tok}&orderBy="at"&startAt=${S.cut + 1}&limitToFirst=500`) || {}).sort((a, b) => a[1].at - b[1].at);
    for (const [id, r] of got) addResult(S, id, r, nightly); console.log('new events', got.length); if (got.length < 500) break; }
    /* the best Perfect Swing ratings, for the green crown (elo/pure has no index: only players with Perfect Swing events are read, a few bytes each) */
    PR = Object.entries((S.T || {}).pure || {}).sort((a, b) => b[1][1] - a[1][1]).slice(0, 200).map(([i]) => { const u = S.U[i], g = k => +curl(`${DB}/users/${u}/elo/pure/${k}.json?auth=${tok}`) || 0; try { return [u, g('r'), g('n')]; } catch (e) { return null; } }).filter(x => x && x[2] >= 10).sort((a, b) => b[1] - a[1]).slice(0, 20);
    const DP = path.join(LOB, 'daily-past.json'), P = fs.existsSync(DP) ? JSON.parse(fs.readFileSync(DP)) : { through: '20261219', t: {} }, ymd = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date(t)).replace(/-/g, '');
    for (let t = Date.UTC(+P.through.slice(0, 4), P.through.slice(4, 6) - 1, +P.through.slice(6) + 1, 17); ymd(t) < ymd(Date.now()); t += 864e5) {   /* the Daily Challenge: each finished day once, for Best average finish */
      const L = Object.entries(curl(`${DB}/daily/${ymd(t)}.json?auth=${tok}`) || {}).filter(x => x[1] && x[1].n).sort(([, a], [, b]) => (b.pts | 0) - (a.pts | 0) || (b.long | 0) - (a.long | 0) || (b.hr | 0) - (a.hr | 0));
      let pl = 0; L.forEach(([u, r], i) => { if (!i || (r.pts | 0) !== (L[i - 1][1].pts | 0)) pl = i + 1;   /* same points = same place (DW 2026-12-28), like dcPl in lobby.js */
        const x = P.t[u] = P.t[u] || [r.n, 0, 0]; x[0] = r.n; x[1] += pl; x[2]++; }); P.through = ymd(t); console.log('daily', P.through, L.length); }
    fs.writeFileSync(DP, JSON.stringify(P));
  } finally { try { curl(ID + 'delete?key=' + KEY, { idToken: tok }); } catch (e) { } }
}
trim(S, S.cut); fs.writeFileSync(OUT, JSON.stringify(S));
fs.writeFileSync(NT, JSON.stringify({ cut: S.cut, w: S.nt.map(x => [x[0], S.U[x[4]]]), pr: PR }));
console.log(new Date(S.cut).toISOString(), 'events', S.done, 'home runs', S.hr, 'players', S.U.length, 'bytes', fs.statSync(OUT).size, 'nightly', S.nt.length);
