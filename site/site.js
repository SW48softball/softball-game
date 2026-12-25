/* dwslowpitch.com home page. Reads the lobby's own database (read-only) for the live counters and leaderboards.
   If the database can't be reached it shows data/snapshot.json (python3 -I site/tools/snapshot.py refreshes it). */
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dn = n => ({ 'Kyle Pearson': 'Kyle Pearson 23', 'Kyle Pearson (FL)': 'Kyle Pearson OG' })[n] || n;   /* the names shown for the two Kyle Pearsons (DW 2026-12-25), same as the game and lobby */
const fmt = n => Number(n || 0).toLocaleString('en-US');
const TZ = 'America/New_York';

/* ---------- videos ---------- */
const VIDS = JSON.parse($('vidData').textContent);
const mainVid = $('mainVid');
function pickVid(v, play) {
  if (!v || !v.len) return;
  mainVid.poster = v.p; mainVid.src = v.src; $('nowTag').textContent = v.tag; $('nowTitle').textContent = v.t; $('nowText').textContent = v.d;
  document.querySelectorAll('.vc').forEach(b => b.classList.toggle('on', b.dataset.id === v.id));
  if (play) { mainVid.scrollIntoView({ behavior: 'smooth', block: 'center' }); mainVid.play().catch(() => { }); }
}
$('vlist').innerHTML = VIDS.map(v => '<button type="button" role="listitem" class="vc' + (v.len ? '' : ' soon') + '" data-id="' + esc(v.id) + '"><div class="th" style="background-image:url(' + esc(v.p) + ')">' + (v.len ? '<i>' + esc(v.len) + '</i>' : '') + '</div><div class="tx"><small>' + esc(v.tag) + '</small><b>' + esc(v.t) + '</b></div></button>').join('');
$('vlist').addEventListener('click', e => { const b = e.target.closest('.vc'); if (b) pickVid(VIDS.find(v => v.id === b.dataset.id), true); });
pickVid(VIDS[0], false);
$('trailerBtn').addEventListener('click', e => { e.preventDefault(); pickVid(VIDS[0], true); });

/* ---------- fields ---------- */
const FIELDS = JSON.parse($('fieldData').textContent);
const SOFTF = id => /^(ssp|dea|swe|lv|cin|pif)/.test(id);   /* same split as the lobby's field picker */
const fcard = ([id, n, d]) => '<figure class="fc" tabindex="0"><img loading="lazy" src="fields/' + esc(id) + '.webp" alt="' + esc(n) + ' in the game"><figcaption><b>' + esc(n) + '</b><span>' + esc(d.replace(/-/g, ' ')) + '</span></figcaption></figure>';
const SOFT = FIELDS.filter(f => SOFTF(f[0])), BASE = FIELDS.filter(f => !SOFTF(f[0]));
$('fieldSoft').innerHTML = SOFT.map(fcard).join(''); $('fieldBase').innerHTML = BASE.map(fcard).join('');
/* pop out toward the middle of the screen so an edge card never runs off it */
document.querySelectorAll('.fgrid').forEach(g => g.addEventListener('pointerover', e => { const f = e.target.closest('.fc'); if (!f) return; const r = f.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  f.style.transformOrigin = (r.left < W * .25 ? 'left' : r.right > W * .75 ? 'right' : 'center') + ' ' + (r.top < H * .3 ? 'top' : r.bottom > H * .7 ? 'bottom' : 'center'); }));
$('fhSoft').textContent = 'Softball fields (' + SOFT.length + ')'; $('fhBase').textContent = 'Baseball fields (' + BASE.length + ')';

/* ---------- clocks (all in Eastern time) ---------- */
const etOff = d => new Date(d.toLocaleString('en-US', { timeZone: TZ })) - new Date(d.toLocaleString('en-US', { timeZone: 'UTC' }));
function etParts(d) { const P = {}; new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(d).forEach(x => P[x.type] = +x.value); return P; }
function etAt(y, m, d, h) { const guess = Date.UTC(y, m - 1, d, h); return guess - etOff(new Date(guess)); }
const until = ms => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + 'h ' : '') + String(m).padStart(h ? 2 : 1, '0') + 'm ' + String(x).padStart(2, '0') + 's'; };
const CHAMP = etAt(2027, 2, 10, 21);
const etKey = t => { const P = etParts(new Date(t)); return '' + P.year + String(P.month).padStart(2, '0') + String(P.day).padStart(2, '0'); };
let HOURS = null;   /* hourly derby settings from the lobby (which hours run) */
function tick() {
  const now = Date.now(), P = etParts(new Date(now));
  let n9 = etAt(P.year, P.month, P.day, 21); if (n9 <= now) n9 = etAt(P.year, P.month, P.day + 1, 21);
  const live9 = now - (n9 - 864e5) < 45 * 60e3;   /* the 9 PM derby is usually still going for a while */
  $('cdNight').textContent = live9 ? 'On now' : until(n9 - now);
  $('cdNightSub').textContent = live9 ? 'Tonight\'s Official Derby is under way' : 'Tonight, 9 PM Eastern';
  let nh = null; for (let i = 1; i <= 24; i++) { const t = etAt(P.year, P.month, P.day, P.hour + i), h = etParts(new Date(t)).hour; if (!HOURS || HOURS[h]) { nh = t; break; } }
  $('cdHour').textContent = nh ? until(nh - now) : 'off today';
  const c = Math.max(0, CHAMP - now), b = $('cdChamp').querySelectorAll('b');
  [Math.floor(c / 864e5), Math.floor(c % 864e5 / 36e5), Math.floor(c % 36e5 / 6e4), Math.floor(c % 6e4 / 1e3)].forEach((v, i) => { if (b[i].textContent !== String(v)) b[i].textContent = v; });
}
tick(); setInterval(tick, 1000);

/* ---------- live data ---------- */
const D = { daily: null, stats: null, pub: null, people: null, running: null, results: [], nightly: [], rate: { off: [], derby: [] }, live: false, saved: 0 };
let hrK = 'today', rtK = 'off';
const li = (name, sub, val, unit) => '<li><span>' + esc(name) + (sub ? '<em>' + esc(sub) + '</em>' : '') + '</span><b>' + val + (unit ? '<small>' + esc(unit) + '</small>' : '') + '</b></li>';
const empty = t => '<li class="empty">' + esc(t) + '</li>';
function site() { const a = D.stats, b = D.pub; if (!b) return a; if (!a) return b; return +b.at > +a.at ? { ...a, hr: b.hr, done: b.done, ld: b.ld || a.ld, at: b.at } : a; }
function setStat(k, v) { const el = document.querySelector('#stats b[data-k="' + k + '"]'); if (!el || v == null) return; const t = fmt(v); if (el.textContent !== t) { const was = el.textContent !== '–'; el.textContent = t; if (was) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } } }
function draw() {
  const S = site() || {};
  setStat('hr', S.hr); setStat('done', S.done); setStat('reg', S.reg); setStat('people', D.people); setStat('running', D.running);
  const L = (S.ld || {})[hrK] || [];
  $('lbHr').innerHTML = L.length ? L.map(([n, v]) => li(n, '', fmt(v), hrK === 'wins' ? (v === 1 ? 'win' : 'wins') : 'HR')).join('') : empty(hrK === 'today' ? 'No home runs yet today.' : 'Nothing yet this week.');
  const dk = etKey(Date.now()); $('dcDay').textContent = new Date().toLocaleDateString('en-US', { timeZone: TZ, weekday: 'short', month: 'short', day: 'numeric' });
  const DC = (D.daily && D.daily.day === dk ? D.daily.rows : []).slice().sort((a, b) => (b.pts | 0) - (a.pts | 0) || (b.long | 0) - (a.long | 0) || (b.hr | 0) - (a.hr | 0)).slice(0, 10);
  const hit = DC.find(r => r.h); if (hit) $('dcSub').textContent = 'Today: everyone hits with ' + dn(hit.h) + '. Two warm-up swings first (they don\'t count), then one shot a day with double pitches.';
  $('lbDaily').innerHTML = DC.length ? DC.map(r => '<li' + (r.done ? '' : ' class="hitting"') + '><span>' + esc(r.n || '?') + '<em>' + (r.done ? (r.hr | 0) + ' HR' + (r.long ? ' · longest ' + (r.long | 0) + ' ft' : '') : 'hitting now…') + '</em></span><b>' + fmt(r.pts) + '<small>pts</small></b></li>').join('') : empty('No one has taken today\'s shot yet. Be the first!');
  const R = D.rate[rtK] || [];
  $('lbRate').innerHTML = R.length ? R.slice(0, 10).map(([n, r, e]) => li(n, e + ' event' + (e === 1 ? '' : 's'), fmt(r))).join('') : empty('Ratings show after the first events.');
  const RS = D.results;
  const long = []; for (const r of RS) for (const [n, hr, lg, lh] of r.rows) if (lg > 0) long.push([n, lg, lh, r.pk]);
  const best = {}; long.forEach(x => { if (!best[x[0]] || x[1] > best[x[0]][1]) best[x[0]] = x; });
  const top = Object.values(best).sort((a, b) => b[1] - a[1]).slice(0, 8);
  $('lbLong').innerHTML = top.length ? top.map(([n, lg, lh, pk]) => li(n, [dn(lh), pk].filter(Boolean).join(' · '), lg, 'ft')).join('') : empty('No home runs yet.');
  const offAll = qualifiers().reverse();
  $('qCount').textContent = 'Qualified so far: ' + new Set(offAll.map(r => r.champ)).size;
  const day = t => new Date(t).toLocaleDateString('en-US', { timeZone: TZ, month: 'short', day: 'numeric' });
  $('lbChamps').innerHTML = offAll.length ? offAll.map(r => li(r.champ, day(r.at) + ' · ' + (r.N | 0) + ' players · ' + r.pk, ((r.rows.find(x => x[0] === r.champ) || [])[1] || 0), 'HR')).join('') : empty('The next Official Derby is tonight at 9 PM Eastern.');
  const tk = RS.filter(r => r.champ).slice(-14).reverse();
  if (tk.length) { const h = tk.map(r => { const w = r.rows.find(x => x[0] === r.champ) || []; return '<span>' + (r.off ? '🏆 ' : '') + '<b>' + esc(r.champ) + '</b> won ' + esc(r.name.replace(/^OFFICIAL:\s*/, 'Official: ')) + (r.pk ? ' at ' + esc(r.pk) : '') + (w[1] ? ' with ' + w[1] + ' HR' : '') + (w[2] ? ' (longest ' + w[2] + ' ft)' : '') + '</span>'; }).join(''); if ($('ticker').innerHTML !== h) $('ticker').innerHTML = h + h; }
  $('liveTag').classList.toggle('off', !D.live); $('liveTag').lastChild.textContent = D.live ? ' Live' : ' Saved';
  const at = Math.max(+(S.at || 0), D.saved || 0);
  $('ldStamp').textContent = D.live ? 'Updates by itself while this page is open.' : at ? 'Saved ' + new Date(at).toLocaleString('en-US', { timeZone: TZ, month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET. Live numbers show on the website itself.' : '';
}
/* the nightly 9 PM Official winners = Championship qualifiers: official, not hourly (H...), event made 8-9:59 PM Eastern (its push id holds the time) */
const PUSH = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
const pushTime = id => { if (!id || id[0] !== '-') return 0; let t = 0; for (let i = 0; i < 8; i++) t = t * 64 + PUSH.indexOf(id[i]); return t; };
function qualifiers() { return D.nightly.filter(r => r.champ && !/^H\d/.test(r.id) && [20, 21].includes(etParts(new Date(pushTime(r.id) || r.at)).hour)).sort((a, b) => (a.at || 0) - (b.at || 0)); }
function tabs(id, set) { $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; set(b.dataset.k); $(id).querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); draw(); }); }
tabs('hrTabs', k => hrK = k); tabs('rtTabs', k => rtK = k);

function slimResult(id, r) {
  const rows = Object.values(r.rows || {}).map(x => [x.n || '?', x.hr | 0, x.lg | 0, x.lh || '', x.p == null ? 99 : x.p]).sort((a, b) => a[4] - b[4]).map(x => x.slice(0, 4));
  return { id, at: r.at, name: r.name || '', pk: r.pk || '', off: !!r.official, N: r.N | 0, champ: r.champ && r.champ.n, rows };
}
async function snapshot() {
  try { const s = await (await fetch('data/snapshot.json', { cache: 'no-cache' })).json(); if (D.live) return;
    Object.assign(D, { stats: s.stats, pub: s.pub, people: s.people, running: s.running, daily: s.daily, results: s.results || [], nightly: s.nightly || [], rate: s.rate || D.rate, saved: s.saved }); draw(); } catch (e) { }
}
async function live() {
  const [{ initializeApp }, A, B] = await Promise.all([import('./fb/firebase-app.js'), import('./fb/firebase-auth.js'), import('./fb/firebase-database.js')]);
  const app = initializeApp({ apiKey: 'AIzaSyB6kiWz2bmejHpzRk2XfyRlwkSnWBin-Z0', authDomain: 'dws-slowpitch-27.firebaseapp.com', databaseURL: 'https://dws-slowpitch-27-default-rtdb.firebaseio.com', projectId: 'dws-slowpitch-27', appId: '1:458159258149:web:f8eb80d0b6d2299df35dcc' });
  const auth = A.getAuth(app), db = B.getDatabase(app), { ref, onValue, get, query, orderByChild, limitToLast } = B;
  if (auth.authStateReady) await auth.authStateReady();
  if (!auth.currentUser) await A.signInAnonymously(auth);   /* the database only answers signed-in visitors; same quiet guest sign-in the lobby uses */
  const on = (p, f) => onValue(ref(db, p), s => { D.live = true; f(s.val()); draw(); }, () => { });
  on('siteConfig/stats', v => D.stats = v); on('siteConfig/pub', v => D.pub = v);
  on('presence', v => D.people = Object.keys(v || {}).length);
  onValue(query(ref(db, 'events'), orderByChild('created'), limitToLast(300)), s => { let n = 0; s.forEach(x => { const v = x.val(); if (v && (v.status === 'running' || v.status === 'open')) n++; }); D.running = n; D.live = true; draw(); }, () => { });
  /* Daily Challenge: daily/<yyyymmdd Eastern>/<uid> = { n, h, pts, hr, sw, long, hd, done, at } (follows the day at midnight ET) */
  let dcOff = null, dcK = null; const dcWatch = () => { const k = etKey(Date.now()); if (k === dcK) return; if (dcOff) dcOff(); dcK = k;
    dcOff = onValue(ref(db, 'daily/' + k), s => { const v = s.val() || {}; D.daily = { day: k, rows: Object.entries(v).filter(([u, x]) => u[0] !== '_' && x && typeof x === 'object').map(([, x]) => x) }; draw(); }, () => { }); };
  dcWatch(); setInterval(dcWatch, 60e3);
  on('hourly/cfg', v => HOURS = v && v.on && Array.isArray(v.hours) ? v.hours : HOURS);
  const loadResults = async () => { try { const s = await get(query(ref(db, 'results'), orderByChild('at'), limitToLast(150))); const a = []; s.forEach(x => { const v = x.val(); if (v && typeof v === 'object') a.push(slimResult(x.key, v)); }); a.sort((p, q) => (p.at || 0) - (q.at || 0)); D.results = a; D.live = true; draw(); } catch (e) { } };
  const loadRates = async () => { for (const k of ['off', 'derby']) { try { const s = await get(query(ref(db, 'users'), orderByChild('elo/' + k + '/r'), limitToLast(12))); const a = []; s.forEach(x => { const v = x.val() || {}; const e = v.elo && v.elo[k]; if (e && e.r != null && v.name) a.push([v.name, Math.round(e.r), e.n | 0]); }); D.rate[k] = a.sort((p, q) => q[1] - p[1]); } catch (e) { } } draw(); };
  /* the nightly 9 PM Officials: official results sort by key, and their keys come before the hourly ones (H...), so the first 60 holds them all for months */
  const loadNightly = async () => { try { const s = await get(query(ref(db, 'results'), orderByChild('official'), B.equalTo(true), B.limitToFirst(60))); const a = []; s.forEach(x => { const v = x.val(); if (v && typeof v === 'object' && !/^H\d/.test(x.key)) a.push(slimResult(x.key, v)); }); D.nightly = a; draw(); } catch (e) { } };
  loadResults(); loadRates(); loadNightly();
  setInterval(() => { if (document.visibilityState === 'visible') loadResults(); }, 120e3);
  setInterval(() => { if (document.visibilityState === 'visible') loadRates(); }, 600e3);
}
draw(); snapshot();
live().catch(() => { });

/* ---------- cookie notice ---------- */
try { if (!localStorage.getItem('dwsCookieOk')) $('cookie').hidden = false; } catch (e) { $('cookie').hidden = false; }
$('cookieOk').addEventListener('click', () => { $('cookie').hidden = true; try { localStorage.setItem('dwsCookieOk', '1'); } catch (e) { } });

/* ---------- header: highlight the section on screen ---------- */
const links = [...document.querySelectorAll('header nav a')];
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(s => io.observe(s));
