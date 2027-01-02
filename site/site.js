/* dwslowpitch.com home page. Shows data/snapshot.json (python3 -I site/tools/snapshot.py refreshes it, every day),
   with the small live numbers on top from the lobby's own database (read-only). */
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dn = n => ({ 'Kyle Pearson': 'Kyle Pearson 23', 'Kyle Pearson (FL)': 'Kyle Pearson OG', 'Shane Carder': 'Shane \u201cShortstop\u201d Carder' })[n] || n;   /* the names shown for the two Kyle Pearsons (DW 2026-12-25), same as the game and lobby */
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
/* Woodside and the USA ball come out Wed Dec 30 11 AM ET (DW 2026-12-29) */
const AT29 = Date.now() >= Date.UTC(2026, 11, 30, 16); if (AT29) { document.querySelectorAll('.at29').forEach(x => x.hidden = false); document.querySelectorAll('.pre29').forEach(x => x.hidden = true); }
const FIELDS = JSON.parse($('fieldData').textContent).filter(f => AT29 || f[0] !== 'wds');
const SOFTF = id => /^(ssp|dea|swe|lv|cin|pif|pap)/.test(id);   /* same split as the lobby's field picker (its 16 inch field counts as softball here) */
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
  let dPl = 0;   /* same points = same place: a tied row doesn't raise the number */
  $('lbDaily').innerHTML = DC.length ? DC.map((r, i) => { const pl = i && (DC[i - 1].pts | 0) === (r.pts | 0) ? dPl : i + 1, up = pl - dPl; dPl = pl; return '<li style="counter-increment:n ' + up + '"' + (r.done ? '' : ' class="hitting"') + '><span>' + esc(r.n || '?') + '<em>' + (r.done ? (r.hr | 0) + ' HR' + (r.long ? ' · longest ' + (r.long | 0) + ' ft' : '') : 'hitting now…') + '</em></span><b>' + fmt(r.pts) + '<small>pts</small></b></li>'; }).join('') : empty('No one has taken today\'s shot yet. Be the first!');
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
  if (tk.length) { const h = tk.map(r => { const w = r.rows.find(x => x[0] === r.champ) || []; return '<span>' + (r.off ? '🏆 ' : '') + '<b>' + esc(r.champ) + '</b> won ' + esc(r.name.replace(/^OFFICIAL:\s*/, 'Official: ')) + (r.pk ? ' at ' + esc(r.pk) : '') + (w[1] ? ' with ' + w[1] + ' HR' : '') + (w[2] ? ' (longest ' + w[2] + ' ft)' : '') + '</span>'; }).join(''); if ($('ticker').innerHTML !== h) { $('ticker').innerHTML = h + h; $('ticker').classList.add('go'); } }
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
  return { id, at: r.at, name: r.name || '', pk: String(r.pk || '').replace(/^Deaconess/, 'Evansville'), off: !!r.official, N: r.N | 0, champ: r.champ && r.champ.n, rows };
}
async function snapshot() {
  try { const s = await (await fetch('data/snapshot.json', { cache: 'no-cache' })).json(); if (D.live) return;
    Object.assign(D, { stats: s.stats, pub: s.pub, people: s.people, running: s.running, daily: s.daily, results: s.results || [], nightly: s.nightly || [], rate: s.rate || D.rate, saved: s.saved }); draw(); } catch (e) { }
}
async function live() {
  const [{ initializeApp }, A, B] = await Promise.all([import('./fb/firebase-app.js'), import('./fb/firebase-auth.js'), import('./fb/firebase-database.js')]);
  const app = initializeApp({ apiKey: 'AIzaSyB6kiWz2bmejHpzRk2XfyRlwkSnWBin-Z0', authDomain: 'dws-slowpitch-27.firebaseapp.com', databaseURL: 'https://dws-slowpitch-27-default-rtdb.firebaseio.com', projectId: 'dws-slowpitch-27', appId: '1:458159258149:web:f8eb80d0b6d2299df35dcc' });
  const auth = A.getAuth(app), db = B.getDatabase(app), { ref, get, query, orderByChild, endAt, limitToLast } = B;
  if (auth.authStateReady) await auth.authStateReady();
  if (!auth.currentUser) await A.signInAnonymously(auth);   /* the database only answers signed-in visitors; same quiet guest sign-in the lobby uses */
  /* sitelight 2026-12-26 (DW: cut the database downloads): the saved file (refreshed every day) fills the page; from the database come only the small live numbers, the last 12 results
     and today's best 30 shots, every 3 minutes while the page is on screen. Before, each visit read about half a megabyte, and the results again every 2 minutes. */
  const one = async (p, f) => { try { f((await get(p)).val()); D.live = true; } catch (e) { } }, seen = () => document.visibilityState === 'visible';
  const load = async () => { const k = etKey(Date.now());
    await Promise.all([one(ref(db, 'siteConfig/stats'), v => D.stats = v), one(ref(db, 'siteConfig/pub'), v => D.pub = v),
      /* players online: rows older than 40 minutes are people who left (liveppl 2027-01-02, the same in lobby/lobby.js) */
      auth.currentUser.getIdToken().then(t => fetch(app.options.databaseURL + '/presence.json?auth=' + encodeURIComponent(t))).then(r => r.ok ? r.json() : Promise.reject()).then(v => { D.people = Object.values(v || {}).filter(p => p && Date.now() - (p.t || 0) < 40 * 60e3).length; }).catch(() => { }),
      one(query(ref(db, 'events'), orderByChild('created'), endAt(Date.now() + 9e5), limitToLast(40)), v => D.running = Object.values(v || {}).filter(e => e && (e.status === 'running' || e.status === 'open')).length),
      one(query(ref(db, 'daily/' + k), orderByChild('pts'), limitToLast(30)), v => D.daily = { day: k, rows: Object.entries(v || {}).filter(([u, x]) => u[0] !== '_' && x && typeof x === 'object').map(([, x]) => x) }),
      one(query(ref(db, 'results'), orderByChild('at'), limitToLast(12)), v => { const m = new Map(D.results.map(r => [r.id, r])); for (const [id, r] of Object.entries(v || {})) if (r && typeof r === 'object') { const x = slimResult(id, r); m.set(id, x); if (r.official && !/^H\d/.test(id) && !D.nightly.some(n => n.id === id)) D.nightly.push(x); } D.results = [...m.values()].sort((a, b) => (a.at || 0) - (b.at || 0)); })]);
    draw(); };
  one(ref(db, 'hourly/cfg'), v => HOURS = v && v.on && Array.isArray(v.hours) ? v.hours : HOURS);
  await snap; await load(); setInterval(() => { if (seen()) load(); }, 180e3);
}
draw(); const snap = snapshot();
live().catch(() => { });

/* ---------- cookie notice ---------- */
try { if (!localStorage.getItem('dwsCookieOk')) $('cookie').hidden = false; } catch (e) { $('cookie').hidden = false; }
$('cookieOk').addEventListener('click', () => { $('cookie').hidden = true; try { localStorage.setItem('dwsCookieOk', '1'); } catch (e) { } });

/* ---------- header: highlight the section on screen ---------- */
const links = [...document.querySelectorAll('header nav a')];
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(s => io.observe(s));
