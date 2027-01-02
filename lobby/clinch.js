/* clinch 2026-12-24 (DW): "In the hit one last pitch you get another pitch and the hitter for sure won the round or advanced just say you won and end the round".
   Asked by the game on a bonus pitch (js/home-screen.js, through window.__lbClinch, set by lobby.js and phoneturn.js).
   d = {state, scores}, key = this turn's scores key ("2", hit-offs "2t1" or "2e5_1"), slot = the hitter, me = his score so far.
   outswin 2026-12-25: in a 10 Outs turn the game asks after every pitch, not only on bonus pitches.
   Returns 'win' (beat his opponent / won the title), 'adv' (sure to make the next round) or ''. Anyone not finished can still catch him, so he only
   counts as beaten once he is done. Round robin never clinches: extra home runs break ties in its standings. */
const P = x => x ? (x.pts != null ? x.pts | 0 : x.hr | 0) : 0;
/* noshow 2026-12-30 (DW: "If you haven't started hitting in a minute you forfeit and the round is over and if head to head the other guys moves on if they hit a HR"): true when the hitter this one
   faces never swung and is out (ns = his own page gave up after a minute, gf = the host's page did). The game then asks clinched() after every pitch: one home run ends the turn. */
export function noShow(d, key, slot) {
  const st = (d || {}).state, k = String(key), sc = ((d || {}).scores || {})[k] || {}; if (!st || !st.cp || st.mac || st.tb || st.cp.kind === 'rr' || st.status !== 'hitting' || k !== String(st.round)) return false;
  const m = ((st.cp.waves || [])[st.round] || []).map(i => st.cp.m[i]).find(x => x && (x.A === slot || x.B === slot)), o = m && (m.A === slot ? m.B : m.A), x = o && sc[o];
  return !!o && !String(o).startsWith('~') && !P(x) && !!((x && x.ns) || (!(x && (x.sw | 0)) && st.gf && st.gf[o] === k + '~2')); }
export function clinched(d, key, slot, me) {
  const st = (d || {}).state, k = String(key), sc = ((d || {}).scores || {})[k] || {}; if (!st || !me || st.mac || st.status !== 'hitting') return '';
  const em = /^(\d+)e(\d+)_\d+$/.exec(k), live = String(st.round) + (st.tb ? 't' + st.tb.level : '');
  if (em ? em[1] !== String(st.round) : k !== live) return '';
  const done = u => !!(sc[u] || {}).done || (!em && !!st.gf && st.gf[u] === live + '~2');   /* gf = forfeited, see gfTag in lobby.js */
  if (st.cp) { if (st.cp.kind === 'rr') return '';
    const ids = em ? [em[2]] : st.tb && st.tb.mids ? st.tb.mids : (st.cp.waves || [])[st.round] || [], m = ids.map(i => st.cp.m[i]).find(x => x && (x.A === slot || x.B === slot));
    const o = m && (m.A === slot ? m.B : m.A); return o && !String(o).startsWith('~') && done(o) && P(me) > P(sc[o]) ? 'win' : ''; }
  const others = (st.alive || []).filter(u => u !== slot), plan = st.plan || [], r = st.round | 0; if (!others.length) return '';
  if (st.tb || r >= plan.length - 1) return others.every(u => done(u) && P(me) > P(sc[u])) ? 'win' : '';   /* a points tie for the title is a hit-off */
  const ahead = x => (P(me) - P(x) || (me.hr | 0) - (x.hr | 0) || (me.long | 0) - (x.long | 0)) > 0;   /* same order as cmpRows */
  return others.filter(u => !done(u) || !ahead(sc[u] || {})).length < (plan[r + 1] | 0) ? 'adv' : ''; }
