/* How rating points work (DW 2026-12-31): "add a detailed points explanation under everyones tooltip about points when they hover over the points it has a link to an explanation popout page."
   1. The tip on every rating is drawn here, not by the browser (a browser's own title tip can't hold a link). In lobby.js a rating carries data-rt="tip text" (and an empty title, so nothing
      else shows). The last line of the tip opens the page. During a player's own turn there is no link: a page over the game would cost him a pitch.
   2. The page: pop-up #mPts. Every number on it is worked out by elo.js, the same code that changes the ratings, so it can't say something else. If a RULE in elo.js changes, read the words here again. */
import { ELO0, eloK, NINE_K, WIN_MIN, eloPairs, eloChanges, winFloor } from './elo.js?v=5';
let X = null, T = null, at = null, tOn = 0, tOff = 0, mx = 0, my = 0;
const $ = id => document.getElementById(id), num = n => Math.round(n).toLocaleString('en-US');
const pm = n => { n = Math.round(n) || 0; return '<b style="color:' + (n > 0 ? '#5fd38a' : n < 0 ? '#ff6b6b' : '#ccc') + '">' + (n > 0 ? '+' : '') + n + '</b>'; };

/* ---------- the tip ---------- */
const rtOf = e => e && e.closest ? e.closest('[data-rt]') : null;
function hide() { clearTimeout(tOn); clearTimeout(tOff); at = null; if (T) T.style.display = 'none'; }
function open(el) { clearTimeout(tOff); at = el;
  if (!T) { T = document.createElement('div'); T.id = 'rtTip'; T.style.cssText = 'position:fixed;z-index:99998;max-width:min(430px,calc(100vw - 16px));max-height:calc(100vh - 16px);overflow:auto;padding:10px 13px;border:1px solid var(--gold);border-radius:9px;background:#0b1520;color:#e9eef5;font:14px/1.4 Barlow,system-ui,sans-serif;text-align:left;letter-spacing:0;box-shadow:0 8px 26px rgba(0,0,0,.6)';
    T.innerHTML = '<div style="white-space:pre-line"></div><button type="button" id="rtTipGo" style="margin-top:9px;width:100%;background:#2a2208;border-color:var(--gold);color:var(--gold)">How rating points work ›</button><div class="muted" style="margin-top:8px;font-size:13px">How rating points work: click your rating at the top of the lobby after your turn.</div>';
    T.onmouseenter = () => clearTimeout(tOff); T.onmouseleave = later; document.body.appendChild(T); $('rtTipGo').onclick = () => { hide(); ptsOpen(); };
    setInterval(() => { if (at && (!at.isConnected || !at.offsetParent)) { const e = document.elementFromPoint(mx, my), n = rtOf(e); if (T.contains(e)) return; if (n && n.dataset.rt === at.dataset.rt) at = n; else hide(); } }, 500); }
  const turn = X.turn(); T.children[0].textContent = el.dataset.rt; T.children[1].style.display = turn ? 'none' : ''; T.children[2].style.display = turn ? '' : 'none'; T.style.pointerEvents = turn ? 'none' : '';
  T.style.display = 'block'; T.scrollTop = 0; const r = el.getBoundingClientRect(), w = T.offsetWidth, h = T.offsetHeight, W = document.documentElement.clientWidth, H = window.innerHeight;
  let x = Math.max(8, Math.min(W - w - 8, r.left)), y = r.bottom + 2;
  if (y + h > H - 8) { if (r.top - h - 2 >= 8) y = r.top - h - 2; else { y = Math.max(8, H - h - 8); x = r.right + 2 + w < W ? r.right + 2 : Math.max(8, r.left - w - 2); } }   /* no room under or over it: beside it */
  T.style.left = x + 'px'; T.style.top = y + 'px'; }
function later() { clearTimeout(tOff); tOff = setTimeout(hide, 300); }   /* time to move the mouse from the rating onto the tip */
/* x: {turn() -> is he hitting now, show(id, on), classes() -> the table of rating classes, mine() -> [{k, r, n}] his own ratings, pure() -> Perfect Swing is open to him} */
export function ptsInit(x) { X = x;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const el = rtOf(e.target);
    if (el) { if (el === at) { clearTimeout(tOff); return; } clearTimeout(tOn); tOn = setTimeout(() => open(el), at ? 150 : 450); return; }
    clearTimeout(tOn); if (at && !(T && T.contains(e.target))) later(); });
  document.addEventListener('pointerdown', e => { if (!(T && T.contains(e.target))) hide(); }, true);
  /* a finger has no hover: a tap on a rating shows the tip, unless the tap already does something else */
  document.addEventListener('click', e => { const el = rtOf(e.target); if (el && e.pointerType === 'touch' && !e.target.closest('button,a,.cu')) open(el); });
  document.addEventListener('scroll', e => { if (at && !(T && T.contains(e.target))) hide(); }, true);
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; hide(); const m = $('mPts'); if (m && !m.classList.contains('hide')) { e.stopPropagation(); X.show('mPts', false); } }, true); }

/* ---------- the numbers ---------- */
/* points for one game against one hitter. n = rated events he has */
export const oneGame = (r, o, win, n, k = 1) => eloChanges(['a', 'b'], { a: { r, n }, b: { r: o, n } }, [win ? ['a', 'b', 1] : ['b', 'a', 1]], k).a;
/* a Round by Round event with players[0] starting, players[1] in round 2...; he has rating r, everyone else 1,500, and finishes in place p. Everybody has 10 or more events */
export function roundsEvent(players, r, p) { const all = ['me', ...Array.from({ length: players[0] - 1 }, (_, i) => 'p' + i)], ord = all.slice(1); ord.splice(p - 1, 0, 'me');   /* ord = the final order */
  const st = { round: players.length - 1, plan: players, hist: Object.fromEntries(players.map((n, i) => [i, ord.slice(0, n)])) }, place = Object.fromEntries(ord.map((u, i) => [u, i + 1]));
  const R = Object.fromEntries(all.map(u => [u, { r: u === 'me' ? r : ELO0, n: 99 }])), P = eloPairs(st, u => u, () => true, place); return winFloor(eloChanges(all, R, P), P, place).me; }
const cap = n => Math.floor(40 * Math.sqrt(n - 1));   /* the same limit as in eloChanges */

/* ---------- the page ---------- */
const H = t => '<h3 class="cond" style="font-size:21px;color:var(--gold);margin:20px 0 6px">' + t + '</h3>', P = t => '<p style="margin:0 0 8px">' + t + '</p>', L = a => '<ul style="margin:0 0 8px;padding-left:20px">' + a.map(x => '<li style="margin:4px 0">' + x + '</li>').join('') + '</ul>';
const tab = (hd, rows) => '<div style="overflow-x:auto;margin:6px 0 10px"><table style="width:auto;min-width:min(520px,100%)"><thead><tr>' + hd.map((h, i) => '<th' + (i ? ' class="n"' : '') + ' style="white-space:normal">' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map((c, i) => '<td' + (i ? ' class="n"' : '') + '>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
function page() { const pure = X.pure(), EV = [16, 8, 4], fin = [[1, 'Win the event'], [2, '2nd place'], [3, '3rd place'], [4, '4th place'], [5, 'Out in round 2'], [9, 'Out in round 1']], gaps = [200, 100, 0, -100, -200];
  const mine = X.mine().filter(x => x.r != null).map(x => x.k + ' <b style="color:var(--gold)">' + num(x.r) + '</b> (' + (x.n < 10 ? 'new player speed, ' + x.n + ' of 10 events' : x.n + ' events, normal speed') + ')');
  return P('<b>The short version:</b> it works like a chess rating. Everyone starts at ' + num(ELO0) + '. You gain points when you beat other hitters and lose points when they beat you. Beating somebody rated higher than you is worth more, and losing to somebody rated lower costs more.')
    + (mine.length ? P('<b>You now:</b> ' + mine.join(' · ')) : '')
    + H(pure ? 'You have three ratings' : 'You have two ratings') + L(['<b>Official:</b> moves only in DW\'s Official derbies.', '<b>Unofficial:</b> moves in derbies that players make.', ...(pure ? ['<b style="color:#6dff8a">Perfect Swing:</b> moves only in Perfect Swing events.'] : [])]) + P('They never mix. An event only changes its own kind.')
    + H('What one win or loss is worth') + P('It depends on how far apart the two ratings are. The first number is for a win, the second for a loss:')
    + tab(['The other hitter is', 'Win / loss, normal', 'Win / loss, your first 10 events'], gaps.map(g => [g > 0 ? g + ' points higher than you' : g < 0 ? -g + ' points lower than you' : 'rated the same as you', ...[99, 0].map(n => pm(oneGame(1500, 1500 + g, true, n)) + ' / ' + pm(oneGame(1500, 1500 + g, false, n)))]))
    + '<div id="ptsTry" style="padding:10px 12px;border:1px solid var(--line);border-radius:9px;background:var(--panel2);margin:0 0 8px"><b>Try it:</b> <span style="display:inline-flex;gap:8px;flex-wrap:wrap;align-items:center"><label for="ptsA" style="margin:0">Your rating</label><input id="ptsA" type="number" inputmode="numeric" min="0" max="3000" style="width:90px"><label for="ptsB" style="margin:0">Theirs</label><input id="ptsB" type="number" inputmode="numeric" min="0" max="3000" style="width:90px"></span><div id="ptsO" role="status" style="margin-top:7px"></div></div>'
    + H('Brackets') + L(['Every game is one win or one loss against the hitter you faced, as in the table above.', 'By how much you win doesn\'t matter. Winning by 1 is worth the same as winning by 10, and a game won in a hit-off is a full win.', 'In a <b>round robin</b> every game counts half, because everyone plays so many of them.', 'A bye is worth nothing.'])
    + H('Round by Round events') + L(['<b>Each round is one result.</b> If you move on, you beat everybody who went out. If you go out, you lost to everybody who moved on.', '<b>Your place inside a round doesn\'t matter.</b> Moving on in 1st is worth the same as moving on in the last spot.', '<b>The harder the cut, the more moving on is worth.</b> When only a few go out, moving on gives you less and going out costs you more.', '<b>Places count only in the final round.</b> There you beat everyone who finishes behind you and lose to everyone in front of you. The final is worth half as much as a round, so a poor final can\'t take back everything you earned on the way there.', 'If the event has only one round, that round is the final and counts in full.'])
    + P('<b>Example:</b> 16 players, 8 move on, then 4 in the final. Everyone else is rated 1,500, and you have played 10 events or more. This is what you get:')
    + tab(['You finish', 'You are 1,300', 'You are 1,500', 'You are 1,700'], fin.map(([p, t]) => [t, ...[1300, 1500, 1700].map(r => pm(roundsEvent(EV, r, p)))]))
    + P('That is why a high rated player can lose points in an event where a lower rated player gains with the same finish: more was expected.')
    + H('Extra rules') + L(['<b>The winner always gains at least ' + WIN_MIN + '.</b> Nobody pays for it.', '<b>New players move faster.</b> In your first 10 rated events of a kind, points move at ' + eloK(0) + ' instead of ' + eloK(10) + ', so your rating finds its level quickly.', '<b>The 9 PM Official counts ' + NINE_K + ' times as much</b>, both ways. The hourly Officials count the normal amount.', '<b>There is a limit for one event.</b> The most anyone can gain or lose is ' + [8, 16, 32].map(n => cap(n) + ' with ' + n + ' players').join(', ') + '. Mostly long double elimination events reach it.'])
    + H('Leaving an event') + P('If you leave or don\'t hit in time, you forfeit, and that counts as a loss like any other. If both hitters of a bracket game leave, nobody wins or loses points for that game.')
    + H('What does not change your rating') + L(['Hit Now, practice events and the Daily Challenge.', 'How many home runs you hit or how far they go. They only matter for who wins.', 'Which hitter you had. A win with a weaker hitter is worth the same.'])
    + H('When you see your points') + P('Your plus or minus shows on the event page as soon as you are out, and for the winner and the finalists when the event is decided. It is saved to your account when the event finishes. If you already left, you get it the next time you open the lobby.')
    + H('Questions players ask') + L(['<b>I finished 2nd. Why did I lose points?</b> You were rated well above the others, or you lost to somebody rated much lower. A loss like that can cost more than your wins gave you.', '<b>We both lost one game. Why did the other player lose more?</b> That player is in the first 10 events, where points move faster, or was rated higher.', '<b>Why did I move only a point or two?</b> You beat players rated far below you. That was expected, so it is worth little.'])
    + X.classes().replace('id="rcTab"', 'id="ptsCls"'); }
export function ptsOpen() { let m = $('mPts'); if (!X) return;
  if (!m) { m = document.createElement('div'); m.id = 'mPts'; m.className = 'modal hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'How rating points work'); document.body.appendChild(m);
    m.innerHTML = '<div class="card" style="max-width:820px;width:min(820px,100%)"><div style="display:flex;align-items:center;gap:10px"><h2 class="cond" style="font-size:26px;flex:1;margin:0">How rating points work</h2><button id="ptsX" title="Close">Close</button></div><div id="ptsBody" style="font-size:16px;line-height:1.45;margin-top:8px"></div></div>';
    $('ptsX').onclick = () => X.show('mPts', false); m.addEventListener('click', e => { if (e.target === m) X.show('mPts', false); }); }
  $('ptsBody').innerHTML = page(); const me = X.mine().filter(x => x.r != null).sort((a, b) => b.n - a.n)[0], A = $('ptsA'), B = $('ptsB'); A.value = Math.round(me ? me.r : ELO0); B.value = ELO0 + 100;
  const n = me ? me.n : 0, f = () => { const a = +A.value, b = +B.value; $('ptsO').innerHTML = !A.value || !B.value || !(a >= 0 && a <= 3000 && b >= 0 && b <= 3000) ? 'Type two ratings.' : 'Beat them: ' + pm(oneGame(a, b, true, n)) + ' · Lose to them: ' + pm(oneGame(a, b, false, n)) + ' <span class="muted">(' + (n < 10 ? 'first 10 events' : 'normal') + ')</span> · In the 9 PM Official: ' + pm(oneGame(a, b, true, n, NINE_K)) + ' / ' + pm(oneGame(a, b, false, n, NINE_K)); };
  A.oninput = B.oninput = f; f(); X.show('mPts'); m.querySelector('.card').scrollTop = 0; $('ptsX').focus({ preventScroll: true }); }
