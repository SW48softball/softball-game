/* waitwhy 2027-01-01 (DW: "when the events are going on and the user comes back to the event page brodie need to tell them why they are waiting ... waiting on an opponent to finish or finish a round ...
   they won the winner's bracket finals and they have to wait for the whole losers bracket to play out ... 2 hitoffs are going on and then say when they are finished").
   Only thinking and words in here, no page parts: lobby.js ("waitwhy") says it and draws the box. Clips: sounds/announcer/lobby/<key>.mp3, one for each line in W_TXT (whole sentences, numbers too). */
import { cpResolve, cpLeft, cpVal, BYE } from './compass.js?v=13';
import { isTitle } from './flow.js?v=2';
const NUM = 'zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve'.split(' ');
export const W_GAMES = 12, W_HO = 8;   /* the highest numbers he has a clip for */
export const W_TXT = { lg_w_nice: 'Nice round!', lg_w_opp: "You're done hitting. Now we're waiting on your opponent to finish.", lg_w_opp_ho: "You're done with the hit-off. Now we're waiting on your opponent to finish it.",
  lg_w_wb: "You won the winners bracket, so you're in the championship! Now you have to wait for the losers bracket to play out.", lg_w_champ: "You're in the championship! Now we're waiting to see who you'll face.",
  lg_w_ahead: "You're further along in the bracket, so you have to wait for your next opponent.", lg_w_next: "You're waiting because your next opponent isn't decided yet.", lg_w_busy: "You're waiting because your next opponent is still hitting in another game.",
  lg_w_round: "You're waiting for the rest of the round to finish.", lg_w_rrdone: "You've played all your games. Now we're waiting for the other games to finish.", lg_w_hit_more: "You're done hitting. Now we're waiting on the other hitters to finish the round.",
  lg_w_ho_more: 'Several hit-offs are going on right now.', lg_w_ho_over1: 'The hit-off is finished.', lg_w_ho_over: 'The hit-offs are finished.' };
for (let n = 1; n <= W_GAMES; n++) { W_TXT['lg_w_g_' + n] = NUM[n] + ' more game' + (n > 1 ? 's have' : ' has') + ' to finish first.'; W_TXT['lg_w_hit_' + n] = "You're done hitting. Now we're waiting on " + NUM[n].toLowerCase() + ' more hitter' + (n > 1 ? 's' : '') + ' to finish the round.';
  if (n <= W_HO) W_TXT['lg_w_ho_' + n] = NUM[n] + ' hit-off' + (n > 1 ? 's are' : ' is') + ' going on right now.'; }

const PTS = q => q ? (q.pts ?? q.hr ?? 0) : 0, real = u => !!u && !String(u).startsWith('~'), copy = o => JSON.parse(JSON.stringify(o));
/* d = {state, scores} as the event page sees it (flowView's picture in a bracket whose games start by themselves), mine = my hitters, gone(u) = he forfeited this round.
   null = not waiting: he is up, his game or next game is seconds away, or he has nothing left to hit.
   {k, id, n, h, opp}: k = why (opp, opp_ho, hit, wb, champ, ahead, next, busy, round, rrdone), id = tells one wait from the next, n = games (k hit: hitters) that have to finish first, h = how many of those games are in a hit-off, opp = whom he waits for */
export function waitWhy(d, mine, gone = () => false) {
  const st = (d || {}).state || {}, S = (d || {}).scores || {}; if (st.status !== 'hitting' || st.mac || st.champ || !(mine || []).length) return null;
  const rows = k => S[k] || {}, tk = st.tb ? st.round + 't' + st.tb.level : st.round, fin = (k, u) => !!(rows(k)[u] || {}).done || gone(u);
  if (!st.cp) { const al = st.alive || [], my = mine.filter(u => al.includes(u)); if (!my.length || my.some(u => !fin(tk, u))) return null;
    const left = al.filter(u => !mine.includes(u) && !fin(tk, u)); return !left.length ? null : st.tb ? { k: left.length === 1 ? 'opp_ho' : 'hit', id: 't' + tk, n: left.length, h: 0, opp: left.length === 1 ? left[0] : null } : { k: 'hit', id: 'r' + tk, n: left.length, h: 0, opp: null }; }
  const cp = copy(st.cp), flow = !!st.flow, mids = st.tb ? st.tb.mids || [] : [], wave = ((cp.waves || [])[st.round] || []).map(i => cp.m[i]).filter(Boolean), ho = {}; let out = null;
  const has = (m, u) => m.A === u || m.B === u;
  /* games being hit now: decided = both are done and the points differ (the page that runs the event writes it a moment later) */
  for (const m of wave) { if (m.w != null || !real(m.A) || !real(m.B) || (flow && !m.op)) continue;
    const e = (st.eh || {})[m.id], k = st.tb ? tk : e ? st.round + 'e' + m.id + '_' + e.lv : st.round, inHo = st.tb ? mids.includes(m.id) : !!e && e.w == null;
    if (e && e.w != null) { m.w = e.w; continue; } const a = rows(k)[m.A], b = rows(k)[m.B], fa = fin(k, m.A), fb = fin(k, m.B), u = mine.find(u => has(m, u));
    if (u && !out) { const o = m.A === u ? m.B : m.A; if (!fin(k, u)) return null; if (!fin(k, o)) out = { k: inHo ? 'opp_ho' : 'opp', id: 'g' + m.id + (inHo ? 'h' + k : ''), n: 0, h: 0, opp: o }; else if (PTS(a) === PTS(b) || gone(m.A) || gone(m.B)) return null; }   /* tied: his hit-off comes next */
    if (fa && fb && PTS(a) !== PTS(b) && !gone(m.A) && !gone(m.B)) { m.w = PTS(a) > PTS(b) ? 0 : 1; if (flow) m.en = 9e15; } else if (inHo) ho[m.id] = 1; }
  if (out) return out;
  cpResolve(cp); const rr = cp.kind === 'rr', undone = m => m.w == null && !m.bye && !!m.g, now = wave.filter(undone), busy = o => cp.m.some(x => x.op && undone(x) && has(x, o));
  const done = (k, id, G, opp) => ({ k, id, n: G.length, h: G.filter(m => ho[m.id]).length, opp: opp || null });
  for (const u of mine) { const L = cpLeft(cp, u), last = cp.m.filter(m => m.w != null && !m.bye && has(m, u)).sort((x, y) => (x.en || 0) - (y.en || 0) || (x.g || 0) - (y.g || 0)).pop();
    if (!L) { const G = cp.m.filter(undone); if (rr && G.length) return done('rrdone', 'end', G); continue; }
    if (rr) { if (!flow) { if (now.length) return done('round', 'w' + st.round, now); continue; }
      const G = cp.m.filter(m => undone(m) && has(m, u)), ops = G.map(m => m.A === u ? m.B : m.A); if (!ops.every(busy)) return null; return { ...done('busy', 'a' + (last ? last.id : ''), cp.m.filter(m => undone(m) && m.op && ops.some(o => has(m, o))), ops.length === 1 ? ops[0] : null), n: 0 }; }
    const nx = L.m, need = new Set(), walk = s => { if (s.m == null || cpVal(cp, s) != null) return; const g = cp.m[s.m]; if (g.w != null) return; if (undone(g)) need.add(g); walk(g.a); walk(g.b); };
    walk(nx.a); walk(nx.b); const inWave = [...need].every(m => now.includes(m)); if (!flow) now.forEach(m => need.add(m)); const G = [...need], id = 'n' + nx.id;
    if (!G.length) { const o = nx.A === u ? nx.B : nx.A; return o && o !== BYE && flow && busy(o) ? { k: 'busy', id, n: 0, h: 0, opp: o } : null; }
    const won = last && last.ff !== 3 && (last.w === 0 ? last.A : last.B) === u;
    return done(cp.kind === 'double' && nx.br === 'G' && nx.rd === 1 && cpVal(cp, nx.a) === u ? 'wb' : isTitle(cp, nx) ? 'champ' : !flow && inWave ? 'round' : won ? 'ahead' : 'next', id, G); }
  return null;
}
/* the clips for it, in order. ho = hit-offs going on, 0 = said already or none */
export function waitClips(w, ho) {
  const c = [w.k === 'hit' ? 'lg_w_hit_' + (w.n <= W_GAMES ? w.n : 'more') : 'lg_w_' + w.k];
  if (!['hit', 'opp', 'opp_ho', 'busy'].includes(w.k) && w.n && w.n <= W_GAMES) c.push('lg_w_g_' + w.n);
  if (w.h && ho) c.push('lg_w_ho_' + (ho <= W_HO ? ho : 'more')); return c; }
/* the same for the eyes (sound off, or a phone that allows no sound yet). nm = a hitter's player name, ready for the page */
export function waitLine(w, ho, nm) {
  const s = n => n === 1 ? '' : 's', o = w.opp ? '<b>' + nm(w.opp) + '</b>' : 'your next opponent', g = w.n ? ' <b>' + w.n + ' more game' + s(w.n) + '</b> ha' + (w.n === 1 ? 's' : 've') + ' to finish first.' : '';
  return ({ opp: 'You are done hitting. Waiting on ' + o + ' to finish.', opp_ho: 'You are done with the hit-off. Waiting on ' + o + ' to finish it.', hit: 'You are done hitting. Waiting on <b>' + w.n + ' more hitter' + s(w.n) + '</b> to finish the round.',
    wb: 'You won the winners bracket, so you are in the championship! The losers bracket has to play out.' + g, champ: 'You are in the championship! Waiting to see who you will face.' + g, ahead: 'You are further along in the bracket, so you wait for your next opponent.' + g,
    next: 'Your next opponent is not decided yet.' + g, busy: (w.opp ? o + ', your next opponent,' : 'Your next opponent') + ' is still hitting in another game.', round: 'Waiting for the rest of the round to finish.' + g, rrdone: 'You have played all your games.' + g.replace('to finish first', 'to finish') })[w.k]
    + (w.h && ho ? ' <b>' + ho + ' hit-off' + s(ho) + '</b> ' + (ho === 1 ? 'is' : 'are') + ' going on right now.' : ''); }
