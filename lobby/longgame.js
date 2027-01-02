/* longgame 2027-01-01 (DW: "brodie needs to keep the event lobby informed when its a long match like that periodically otherwise they think its frozen": a 10 Outs game that ended 35-34 took almost 10 minutes).
   Only thinking and words in here: lobby.js ("longgame") says it and draws the box. Clips: sounds/announcer/lobby/<key>.mp3, one for each line in L_TXT. */
export const LONG = 180e3, EVERY = 120e3, FRESH = 75e3;   /* a game counts as long after 3 minutes; an update every 2; only while a swing, take or point came in the last 75 s, so he never says "still hitting" about somebody who left */
export const L_TXT = { lg_l_1: "Nothing is frozen, folks. This is just a long game, and they're still hitting.", lg_l_2: "Still going! This one's a marathon. Thanks for hanging in there.", lg_l_3: 'Quick update. The long game is still going.', lg_l_4: "Hang tight, everybody. They're still swinging.",
  lg_l_r1: "Nothing is frozen, folks. This is just a long round, and they're still hitting.", lg_l_r2: "Quick update. We're still waiting on the last hitters in this round.", lg_l_tie: "It's all tied up!", lg_l_one: 'One of them is done. The other one is still hitting.' };
const real = u => !!u && !String(u).startsWith('~'), n0 = v => typeof v === 'number' ? v : 0;
/* d = {state, scores} as the event page sees it, now = the server's clock, gone(u) = he forfeited, pts(row) = his score.
   The games (or the round, without a bracket) that have been hit for LONG or more, the oldest first: {id, g, t, H: [{u, q, p, done}]}, best score first. Hit-offs are short and have a box of their own. */
export function longGames(d, now, gone = () => false, pts = q => q.pts ?? q.hr ?? 0) {
  const st = (d || {}).state || {}; if (st.status !== 'hitting' || st.mac || st.champ || st.tb) return [];
  const R = (d.scores || {})[st.round] || {}, row = u => { const q = R[u] || {}; return { u, q, p: pts(q) || 0, done: !!q.done || gone(u) }; }, by = H => H.sort((a, b) => b.p - a.p);
  if (!st.cp) { const t = n0(st.t), H = (st.alive || []).filter(real).map(row), left = H.filter(h => !h.done); return t && now - t >= LONG && left.length ? [{ id: 'r' + st.round, g: 0, t, H: by(left) }] : []; }
  return ((st.cp.waves || [])[st.round] || []).map(i => st.cp.m[i]).filter(m => m && m.w == null && !m.bye && real(m.A) && real(m.B) && (!st.flow || m.op) && !(st.eh || {})[m.id])
    .map(m => ({ id: 'g' + m.id, g: m.g, t: st.flow ? n0(m.st) : n0(st.t), H: by([row(m.A), row(m.B)]) })).filter(x => x.t && now - x.t >= LONG && x.H.some(h => !h.done)).sort((a, b) => a.t - b.t); }
/* something that changes with every pitch of this hitter */
export const sigOf = h => [h.q.sw | 0, h.q.tk | 0, h.p, h.done ? 1 : 0].join('|');
/* what he says, in order: {k: lobby clip} | {nm: uid, p: points}. i = how many updates were said, sc = say the score */
export function longClips(x, i, sc) {
  if (!x.g) { const L = [{ k: i % 2 ? 'lg_l_r2' : 'lg_l_r1' }]; if (sc && x.H.length <= 2) for (const h of x.H) L.push({ nm: h.u, p: h.p }); return L; }
  const [a, b] = x.H, L = [{ k: 'lg_l_' + (i % 4 + 1) }]; if (sc) { L.push({ nm: a.u, p: a.p }, { nm: b.u, p: b.p }); }
  if (a.done !== b.done) L.push({ k: 'lg_l_one' }); else if (sc && a.p === b.p) L.push({ k: 'lg_l_tie' }); return L; }
/* the same for the eyes. nm = a hitter's player name ready for the page, sc(h) = his score in words, outs = outs a turn or 0, idle = seconds since the last pitch (null = not known yet) */
export function longLine(x, now, nm, sc, outs, idle) {
  const s = Math.max(0, Math.floor((now - x.t) / 1000)), T = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), one = h => '<b>' + nm(h.u) + '</b> ' + sc(h) + (h.done ? ' (done)' : outs ? ' (' + Math.max(0, Math.min(outs, (h.q.sw | 0) - (h.q.hr | 0))) + ' of ' + outs + ' outs)' : '');
  const quiet = idle != null && idle * 1000 >= FRESH;
  return (x.g ? (quiet ? 'Game ' + x.g + ' is not over yet: ' : 'Nothing is frozen. Game ' + x.g + ' is just a long one: ') : (quiet ? 'This round is not over yet, still to finish: ' : 'Nothing is frozen. It is just a long round, still hitting: '))
    + x.H.slice(0, 6).map(one).join(', ') + (x.H.length > 6 ? ' and ' + (x.H.length - 6) + ' more' : '') + '. ' + T + ' so far.' + (quiet ? ' No swing for a while. The turn ends by itself if nobody swings.' : ''); }
