/* dwslowpitch.com: the same cards as the lobby's banner spot (DW 12-21).
   They come live from siteConfig/cards, the list DW keeps in the lobby's 🛡 Moderators panel > 📣 Lobby cards,
   so a card he adds, turns off or dates there shows here too. Google ad cards are skipped (the website has its own ad spots).
   The newest card leads the day it is added, then the first card changes every day at midnight Eastern; the < > arrows and the small cards show the rest.
   If the database can't be reached, the cards saved below show instead. */
const $c = id => document.getElementById(id);
const escC = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const okUrl = s => /^https:\/\/[^\s"'<>]+$/i.test(String(s || '').trim());
const ytId = s => { s = String(s || '').trim(); if (/^[\w-]{11}$/.test(s)) return s; const m = s.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/); return m ? m[1] : ''; };
const LOBBY = 'https://play.dwslowpitch.com/lobby/';
const SAVED = [   /* the lobby's cards on Dec 21 2026 */
  { t: 'New fields', src: LOBBY + 'pics/new_fields_1221.webp', type: 'img', at: 1 },
  { t: 'Full Game Feb 15', src: LOBBY + 'pics/full_game_feb15.webp', type: 'img', at: 2 },
  { t: 'Daily Challenge', src: LOBBY + 'pics/daily_challenge.webp', type: 'img', at: 3 },
  { t: 'Report a problem', src: LOBBY + 'pics/report_problem.webp', link: '#report', type: 'img', at: 4 },
  { t: 'Suggestion box', src: LOBBY + 'pics/suggestion_box.webp', link: '#suggest', type: 'img', at: 5 },
  { t: 'How to Play', src: LOBBY + 'pics/how_to_play.webp', link: 'https://www.youtube.com/watch?v=efPaA05RUKU', type: 'img', at: 6, on: false, how: true },
  { t: 'iPhone users', src: LOBBY + 'pics/iphone_users.webp', link: 'https://www.youtube.com/watch?v=BLQcQwFaLw8', type: 'img', at: 7, on: false, how: true }];

const TZC = 'America/New_York';
const etDay = (d = new Date()) => { const P = {}; new Intl.DateTimeFormat('en-US', { timeZone: TZC, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(d).forEach(x => P[x.type] = +x.value); return P; };
const dayKey = P => P.year + '-' + String(P.month).padStart(2, '0') + '-' + String(P.day).padStart(2, '0');
const dayNum = P => Math.round(Date.UTC(P.year, P.month - 1, P.day) / 864e5);

let ALL = SAVED, shown = 0, today = dayKey(etDay());
/* same rules as the lobby: on, inside its from/to dates (Eastern), newest first (DW 12-22); plus no ads and nothing we can't draw */
function active() {
  return ALL.filter(c => c && c.on !== false && c.type !== 'ad' && (!c.from || c.from <= today) && (!c.to || c.to >= today) && (c.type === 'yt' ? ytId(c.src) : c.type === 'img' && okUrl(c.src)))
    .sort((a, b) => (b.at || 0) - (a.at || 0));
}
/* DW 12-22: the newest card leads on the day it is added; each day after that the next newest leads, then around again */
const firstOf = A => Math.max(0, dayNum(etDay()) - dayNum(etDay(new Date(A[0].at || 0)))) % A.length;
const pic = c => c.type === 'yt' ? 'https://i.ytimg.com/vi/' + ytId(c.src) + '/hqdefault.jpg' : String(c.src).trim().replace(/\/lobby\/pics\/(how_to_play|controller_map_1221|iphone_smooth_tips_1222)\.webp$/, '$&?v=2');
/* where a click goes: YouTube cards and YouTube links open the video, #report / #suggest live in the lobby, a plain picture opens the lobby */
function linkOf(c) {
  if (c.type === 'yt') return 'https://www.youtube.com/watch?v=' + ytId(c.src);
  const lk = String(c.link || '').trim();
  if (ytId(lk) === 'E7IXsQeF49s') return 'https://www.youtube.com/watch?v=efPaA05RUKU';   /* 2026-12-30 (DW): the new How to Play on SW48; the saved card still has the old link */
  if (okUrl(lk)) return lk;
  if (lk === '#points') return LOBBY + '#points';   /* DW 2026-12-31: opens How rating points work in the lobby */
  return LOBBY;
}
const tipOf = c => { const lk = String(c.link || '').trim(); return lk === '#report' ? 'Report a problem from the lobby' : lk === '#suggest' ? 'Send DW a suggestion from the lobby' : lk === '#points' ? 'How rating points work' : c.type === 'yt' || /youtu/.test(lk) ? 'Watch on YouTube' : okUrl(lk) ? 'Open' : 'Go to the lobby'; };

function drawCards() {
  const A = active(), box = $c('dayCards'); if (!box) return;
  if (!A.length) { box.hidden = true; return; } box.hidden = false;
  const first = firstOf(A), k = (((first + shown) % A.length) + A.length) % A.length, c = A[k];
  const ext = !linkOf(c).startsWith(LOBBY);
  $c('dcMain').innerHTML = '<a href="' + escC(linkOf(c)) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + ' title="' + escC(tipOf(c)) + '">' +
    '<img src="' + escC(pic(c)) + '" alt="' + escC(c.t || 'Lobby card') + '">' + (c.type === 'yt' ? '<span class="dcPlay">▶ ' + escC(c.t || 'Watch') + '</span>' : '') + '</a>';
  $c('dcTag').textContent = shown === 0 ? 'Card of the day' : 'Card ' + (k + 1) + ' of ' + A.length;
  $c('dcTitle').textContent = c.t || '';
  $c('dcDots').innerHTML = A.length > 1 ? A.map((x, i) => '<button type="button" data-i="' + i + '" class="' + (i === k ? 'on' : '') + '" title="' + escC(x.t || 'Card ' + (i + 1)) + '" aria-label="' + escC(x.t || 'Card ' + (i + 1)) + '"><img src="' + escC(pic(x)) + '" alt="" loading="lazy"></button>').join('') : '';
  box.querySelectorAll('.dcArr').forEach(b => b.hidden = A.length < 2);
}
/* DW 12-24: cards ticked "How to" in the lobby show under How to play here too, oldest first, on or off in the rotation. The controller picture already has its own spot there. */
function drawHow() {
  const box = $c('howCards'); if (!box) return;
  const H = ALL.filter(c => c && c.how === true && !/\/controller_map/.test(c.src || '') && (c.type === 'yt' ? ytId(c.src) : c.type === 'img' && okUrl(c.src))).sort((a, b) => (a.at || 0) - (b.at || 0));
  if (H.length && !H.some(c => ytId(c.link) === 'hC8s7PR6oCg')) H.splice(H.findIndex(c => /efPaA05RUKU/.test(linkOf(c))) + 1, 0, { t: 'How to Hit', src: LOBBY + 'pics/how_to_hit.webp', link: 'https://www.youtube.com/watch?v=hC8s7PR6oCg', type: 'img', how: true });   /* DW 2026-12-30 */
  $c('howGuides').hidden = !H.length;
  box.innerHTML = H.map(c => { const yt = c.type === 'yt' || /youtu/.test(String(c.link || '')), u = yt ? linkOf(c) : pic(c);
    return '<a href="' + escC(u) + '" target="_blank" rel="noopener" title="' + (yt ? 'Watch on YouTube' : 'See it big') + '"><img src="' + escC(pic(c)) + '" alt="" loading="lazy"><b>' + (yt ? '▶ ' : '') + escC(c.t || 'How to') + '</b></a>'; }).join('');
}
$c('dcPrev').addEventListener('click', () => { shown--; drawCards(); });
$c('dcNext').addEventListener('click', () => { shown++; drawCards(); });
$c('dcDots').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (!b) return; const A = active(); shown = +b.dataset.i - firstOf(A); drawCards(); });
/* a new day while the page is open: back to the new card of the day */
setInterval(() => { const t = dayKey(etDay()); if (t !== today) { today = t; shown = 0; drawCards(); } }, 60e3);
drawCards();
addEventListener('DOMContentLoaded', drawHow); drawHow();

(async () => {
  const [{ initializeApp, getApps }, A, B] = await Promise.all([import('./fb/firebase-app.js'), import('./fb/firebase-auth.js'), import('./fb/firebase-database.js')]);
  const app = getApps().length ? getApps()[0] : initializeApp({ apiKey: 'AIzaSyB6kiWz2bmejHpzRk2XfyRlwkSnWBin-Z0', authDomain: 'dws-slowpitch-27.firebaseapp.com', databaseURL: 'https://dws-slowpitch-27-default-rtdb.firebaseio.com', projectId: 'dws-slowpitch-27', appId: '1:458159258149:web:f8eb80d0b6d2299df35dcc' });
  const auth = A.getAuth(app);
  if (auth.authStateReady) await auth.authStateReady();
  if (!auth.currentUser) await new Promise(r => { const u = A.onAuthStateChanged(auth, x => { if (x) { u(); r(); } }); });   /* site.js does the guest sign-in; wait for it */
  B.onValue(B.ref(B.getDatabase(app), 'siteConfig/cards'), s => { const v = s.val(); if (v && typeof v === 'object') { ALL = Object.values(v); drawCards(); drawHow(); } }, () => { });
})().catch(() => { });
