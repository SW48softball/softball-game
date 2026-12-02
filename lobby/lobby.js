/* DW's Slow Pitch 27 - Home Run Derby lobby (multiplayer).
   Shared state lives in a Firebase Realtime Database (rules: firebase-rules.json).
   Each player hits his own round in the game (../index.html) inside an iframe on his own computer;
   this page reads the derby's own saved state (localStorage sbDerbyState, same origin) and posts the
   score live. The host (whoever created the event) picks hitters, starts rounds and makes the cuts. */
import { initializeApp } from './fb/firebase-app.js';
import { getAuth, signInAnonymously, onAuthStateChanged, connectAuthEmulator } from './fb/firebase-auth.js';
import { getDatabase, ref, set, update, remove, push, get, onValue, off, onDisconnect, serverTimestamp,
         connectDatabaseEmulator } from './fb/firebase-database.js';
import { FIREBASE_CONFIG } from './config.js';

/* ---------- hitters the game knows (TEAMS lineups, v317) ---------- */
const TEAMS = [
  ['Dan Smith', ['Arlis Miller','Jeremy Fry','Tyler Ervine','Joe Bennett','Austyn Dawe','Tyler Storey','Ryan Harvey','Faron Fry','Joey Miller','Brandon Yoder']],
  ['Resmondo', ['Travis Clark','Kyle Pearson','Bradley Jones','Tyler Marshburn','Jeremy Yates','Everett Williams','Daniel Cayton','Jason Matusik','Cory Briggs','Phil Matte','Heath Barnes']],
  ['Juno Athletics', ['Filip Cabell-Washington','Greg Connell','Don Walsh','Daniel Herren','Buddy Wolf','Johnathon Williams','Mason Farmer','Matthew Valencia','Michal Rainer','William Harris','Erik Nevoso']],
  ['Shore OL', ['Marc Wik','John Radich','Joseph Capparelli','Ryan Honeycutt','Chris Anninos','Tyler Dickens','Patrick Center','Carlos Abrigo','Cody Collins','Robbie Scott','Chad Erickson']],
];

/* ---------- small helpers ---------- */
const Q = new URLSearchParams(location.search);
const SIM = Q.get('sim') === '1';            /* tests: fake rounds instead of loading the game */
const $ = id => document.getElementById(id);
const show = (id, on = true) => $(id).classList.toggle('hide', !on);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
const NAMEKEY = Q.get('nk') || 'sbLobbyName';  /* nk= lets tests run several players in one browser */
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const pwHash = (eid, pw) => sha('dwsp27|' + eid + '|' + pw.trim());
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function roundName(plan, r) { const n = plan.length; return n === 1 ? 'Final round' : r === n - 1 ? 'Finals' : 'Round ' + (r + 1); }
/* same order as the game's own derby: points (home runs when the game has no points), home runs, then longest home run, then average HR distance */
function rankRows(rows) { const avg = q => (q.hr | 0) ? (q.hd || 0) / q.hr : 0; const P = q => q.pts != null ? q.pts | 0 : q.hr | 0; return rows.slice().sort((a, b) => P(b) - P(a) || (b.hr | 0) - (a.hr | 0) || (b.long | 0) - (a.long | 0) || avg(b) - avg(a)); }

/* ---------- Firebase ---------- */
if (!FIREBASE_CONFIG || !FIREBASE_CONFIG.apiKey) { $('loading').textContent = 'The lobby is not set up yet (Firebase settings missing).'; throw new Error('no config'); }
const app = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const db = getDatabase(app);
if (Q.get('emu')) { const h = Q.get('emu'); connectAuthEmulator(auth, 'http://' + h + ':9099', { disableWarnings: true }); connectDatabaseEmulator(db, h, 9000); }

let me = null;          /* {uid, name} */
let cur = null;         /* the event I'm in: {eid, ev, data} */
let presRef = null;
const watchers = [];
function watch(r, fn) { onValue(r, fn); watchers.push(r); }
function unwatchAll() { while (watchers.length) off(watchers.pop()); }

onAuthStateChanged(auth, u => { if (u && !me) start(u); });
signInAnonymously(auth).catch(e => { $('loading').textContent = 'Could not connect: ' + e.message; });

function start(u) {
  me = { uid: u.uid, name: LS(NAMEKEY) || '' };
  show('loading', false);
  if (!me.name) showName(); else enterLobby();
}

/* ---------- 1. name ---------- */
function showName() {
  ['vLobby', 'vEvent'].forEach(v => show(v, false)); show('vName');
  $('nameIn').value = me.name; $('nameIn').focus();
}
$('nameGo').onclick = () => {
  const n = $('nameIn').value.trim().replace(/\s+/g, ' ');
  if (n.length < 2) { $('nameErr').textContent = 'Please type at least 2 letters.'; return; }
  me.name = n.slice(0, 24); LS(NAMEKEY, me.name); enterLobby();
};
$('nameIn').onkeydown = e => { if (e.key === 'Enter') $('nameGo').click(); };
$('rename').onclick = showName;

/* ---------- presence ---------- */
function setPresence(ev) {
  presRef = ref(db, 'presence/' + me.uid);
  onDisconnect(presRef).remove();
  return set(presRef, { name: me.name, t: serverTimestamp(), ev: ev || null });
}

/* ---------- 2. lobby ---------- */
let lobbyEvents = {}, lobbyPeople = {};
function enterLobby() {
  unwatchAll(); cur = null; stopPlay();
  ['vName', 'vEvent'].forEach(v => show(v, false)); show('vLobby');
  $('meName').textContent = me.name;
  setPresence(null);
  watch(ref(db, 'events'), s => { lobbyEvents = s.val() || {}; drawLobby(); });
  watch(ref(db, 'presence'), s => { lobbyPeople = s.val() || {}; drawLobby(); });
  const ev = Q.get('event'); if (ev) { history.replaceState(null, '', location.pathname + location.search.replace(/[?&]event=[^&]*/, '')); setTimeout(() => tryJoin(ev), 600); }
}
function drawLobby() {
  const ppl = Object.entries(lobbyPeople);
  $('onCount').textContent = '(' + ppl.length + ')';
  $('onList').innerHTML = ppl.map(([u, p]) => '<span>' + esc(p.name) + (u === me.uid ? ' (you)' : '') + '</span>').join('');
  const now = Date.now();
  const evs = Object.entries(lobbyEvents).filter(([, e]) => e && (now - (e.created || now)) < 36 * 3600e3)
    .sort((a, b) => (b[1].created || 0) - (a[1].created || 0));
  const inEv = eid => ppl.filter(([, p]) => p.ev === eid).length;
  $('evList').innerHTML = evs.length ? evs.map(([eid, e]) =>
    '<div class="ev"><div class="nm"><b>' + (e.hasPw ? '🔒 ' : '') + esc(e.name) + '</b><div class="sub">Host ' + esc(e.hostName) + ' · ' +
    inEv(eid) + ' here now · ' + ({ open: 'Waiting to start', running: 'Under way', done: 'Finished' }[e.status] || '') + '</div></div>' +
    '<button class="' + (e.status === 'open' ? 'go' : '') + '" data-eid="' + eid + '">' + (e.host === me.uid ? 'Open' : e.status === 'open' ? 'Join' : 'Watch') + '</button></div>').join('')
    : '<div class="muted" style="padding:12px 0">No events yet. Create one, or wait for the host to make one.</div>';
  $('evList').querySelectorAll('button[data-eid]').forEach(b => b.onclick = () => tryJoin(b.dataset.eid));
}

/* ---------- create ---------- */
$('newEv').onclick = () => {
  let saved = null; try { saved = JSON.parse(LS('sbLobbyHitters') || 'null'); } catch (e) { }
  $('cTeams').innerHTML = TEAMS.map(([t, ns], ti) => '<div class="t"><h3>' + esc(t) + ' <a data-t="' + ti + '">all / none</a></h3>' +
    ns.map(n => '<label><input type="checkbox" class="cH" value="' + esc(n) + '"' + (!saved || saved.includes(n) ? ' checked' : '') + '> ' + esc(n) + '</label>').join('') + '</div>').join('');
  $('cTeams').querySelectorAll('a[data-t]').forEach(a => a.onclick = () => { const bx = a.closest('.t').querySelectorAll('input'); const on = ![...bx].every(x => x.checked); bx.forEach(x => x.checked = on); });
  $('cName').value = me.name + "'s Derby"; $('cPw').value = ''; $('cErr').textContent = '';
  show('mCreate');
};
$('cCancel').onclick = () => show('mCreate', false);
$('cGo').onclick = async () => {
  const name = $('cName').value.trim(), pw = $('cPw').value, hitters = [...document.querySelectorAll('.cH:checked')].map(x => x.value);
  const pitches = Math.max(3, Math.min(30, parseInt($('cPitches').value) || 10));
  const cut2 = Math.max(0, parseInt($('cCut2').value) || 0), cutF = Math.max(0, parseInt($('cCutF').value) || 0);
  if (!name) { $('cErr').textContent = 'Give the event a name.'; return; }
  if (!hitters.length) { $('cErr').textContent = 'Tick at least one hitter.'; return; }
  LS('sbLobbyHitters', JSON.stringify(hitters));
  $('cGo').disabled = true;
  try {
    const eid = push(ref(db, 'events')).key, hasPw = !!pw.trim();
    await set(ref(db, 'events/' + eid), { name: name.slice(0, 40), host: me.uid, hostName: me.name, hasPw, created: serverTimestamp(), status: 'open' });
    if (hasPw) await set(ref(db, 'eventSecrets/' + eid + '/hash'), await pwHash(eid, pw));
    await set(ref(db, 'eventData/' + eid + '/config'), { hitters, pitches, cut2, cutF, hostPlays: $('cPlay').checked });
    show('mCreate', false);
    await openEvent(eid, true);
  } catch (e) { $('cErr').textContent = 'Could not create it: ' + e.message; }
  $('cGo').disabled = false;
};

/* ---------- join (password if needed) ---------- */
let pwFor = null;
async function tryJoin(eid) {
  const e = lobbyEvents[eid] || (await get(ref(db, 'events/' + eid))).val();
  if (!e) return;
  if (e.host === me.uid || !e.hasPw) return openEvent(eid);
  const k = await get(ref(db, 'eventKeys/' + eid + '/' + me.uid)).catch(() => null);
  if (k && k.exists()) return openEvent(eid);
  pwFor = eid; $('pwTitle').textContent = e.name; $('pwIn').value = ''; $('pwErr').textContent = ''; show('mPw'); $('pwIn').focus();
}
$('pwCancel').onclick = () => show('mPw', false);
$('pwIn').onkeydown = e => { if (e.key === 'Enter') $('pwGo').click(); };
$('pwGo').onclick = async () => {
  try { await set(ref(db, 'eventKeys/' + pwFor + '/' + me.uid), await pwHash(pwFor, $('pwIn').value)); show('mPw', false); openEvent(pwFor); }
  catch (e) { $('pwErr').textContent = 'That password is not right.'; }
};

/* ---------- 3. event room ---------- */
async function openEvent(eid, isNew) {
  unwatchAll();
  cur = { eid, ev: lobbyEvents[eid] || null, data: {} };
  ['vName', 'vLobby'].forEach(v => show(v, false)); show('vEvent');
  setPresence(eid);
  const ev0 = (await get(ref(db, 'events/' + eid))).val(); if (!ev0) return enterLobby(); cur.ev = ev0;
  const isHost = ev0.host === me.uid;
  const cfg = (await get(ref(db, 'eventData/' + eid + '/config'))).val() || {};
  /* join as a hitter: anyone who opens a waiting event (the host only if he ticked "I'm hitting") */
  if (ev0.status === 'open' && (!isHost || cfg.hostPlays !== false))
    await set(ref(db, 'eventData/' + eid + '/players/' + me.uid), { name: me.name, at: serverTimestamp() });
  watch(ref(db, 'events/' + eid), s => { const v = s.val(); if (!v) { alertGone(); return; } cur.ev = v; drawEvent(); });
  watch(ref(db, 'eventData/' + eid), s => { cur.data = s.val() || {}; drawEvent(); maybePlay(); });
}
function alertGone() { $('hostNote').textContent = 'The host deleted this event.'; setTimeout(enterLobby, 1500); }
$('leave').onclick = async () => {
  if (cur && cur.ev && cur.ev.status === 'open' && cur.data.players && cur.data.players[me.uid])
    await remove(ref(db, 'eventData/' + cur.eid + '/players/' + me.uid)).catch(() => { });
  enterLobby();
};

function stage() { const d = cur.data, st = d.state || {}; return st; }
function drawEvent() {
  if (!cur) return;
  const ev = cur.ev || {}, d = cur.data || {}, cfg = d.config || {}, st = d.state || {}, isHost = ev.host === me.uid;
  const players = d.players || {}, assign = d.assign || {}, plan = st.plan || [];
  $('evTitle').textContent = (ev.hasPw ? '🔒 ' : '') + (ev.name || '');
  const r = st.round ?? -1;
  $('evStage').textContent = ev.status === 'done' ? 'Finished' : r < 0 ? 'Waiting to start · ' + Object.keys(players).length + ' joined' :
    roundName(plan, r) + (st.status === 'hitting' ? ' · hitting now' : ' · done');
  $('evRules').innerHTML = (cfg.pitches || 10) + ' pitches a round. ' + (cfg.cut2 ? 'Top ' + cfg.cut2 + ' make round 2. ' : '') + (cfg.cutF ? 'Top ' + cfg.cutF + ' make the finals. ' : '') +
    'Ties go to the longest home run.<br>Host: ' + esc(ev.hostName) + '. Hitter list: ' + (cfg.hitters || []).length + ' names.';
  /* board: this round's scores; before round 1 just the players */
  const sc = (d.scores || {})[r] || {}, alive = st.alive || Object.keys(players);
  let rows = Object.keys(players).map(u => ({ u, name: players[u].name, hitter: assign[u] || '', ...(sc[u] || {}), alive: alive.includes(u) }));
  rows = r >= 0 ? rankRows(rows.filter(x => x.alive)).concat(rows.filter(x => !x.alive)) : rows;
  $('boardTitle').textContent = r < 0 ? 'Hitters' : roundName(plan, r) + ' scores';
  $('board').innerHTML = rows.map((x, i) => '<tr class="' + (x.alive ? '' : 'out ') + (x.u === me.uid ? 'me' : '') + '"><td>' + (x.alive ? i + 1 : '') + '</td><td>' + esc(x.name) + '</td><td>' + esc(x.hitter || '·') + '</td>' +
    '<td class="n">' + (r >= 0 && x.alive ? (x.pts ?? x.hr ?? 0) : '') + '</td><td class="n">' + (x.long ? x.long + ' ft' : '') + '</td><td class="n">' + (r >= 0 && x.alive ? (x.done ? 'done' : (x.sw | 0) + '/' + (cfg.pitches || 10)) : '') + '</td></tr>').join('') ||
    '<tr><td colspan="6" class="muted">Nobody has joined yet.</td></tr>';
  /* champion */
  $('champBox').innerHTML = ev.status === 'done' && st.champ ? '<div class="champ">🏆 ' + esc(st.champ) + '</div><div class="muted" style="text-align:center;margin-bottom:10px">The Home Run Derby Champion</div>' : '';
  /* host buttons */
  show('hostBar', isHost); $('hostBar').style.display = isHost ? 'flex' : '';
  if (isHost) {
    const n = Object.keys(players).length, hitting = st.status === 'hitting', allDone = hitting && alive.every(u => (sc[u] || {}).done);
    show('hAssign', r < 0); $('hAssign').disabled = !n;
    const last = r >= 0 && r >= plan.length - 1;
    show('hStart', ev.status !== 'done' && (!hitting || allDone));
    $('hStart').textContent = r < 0 ? 'Start round 1' : allDone || st.status === 'done' ? (last ? 'Crown the champion' : 'Make the cut, start ' + roundName(plan, r + 1)) : 'Start';
    $('hStart').disabled = r < 0 ? (!n || Object.keys(players).some(u => !assign[u])) : false;
    show('hEnd', hitting && !allDone);
    $('hostNote').textContent = r < 0 ? (n ? (Object.keys(players).some(u => !assign[u]) ? 'Pick random hitters, then start.' : 'Ready. Players can still join until you start.') : 'Share the lobby link; players click Join on this event.')
      : hitting && !allDone ? 'Waiting for every hitter to finish. "End round now" counts what they have.' : '';
  }
  /* my line */
  const mine = assign[me.uid];
  $('myBar').innerHTML = mine ? '<div class="big">Your hitter: <span style="color:var(--gold)">' + esc(mine) + '</span></div>' +
    (st.status === 'hitting' && alive.includes(me.uid) && (sc[me.uid] || {}).done ? '<div class="muted">You are done for this round. Watch the board.</div>' : '') +
    (st.status === 'hitting' && alive.includes(me.uid) && !(sc[me.uid] || {}).done ? '<button class="go" id="rejoin">Back to my round</button>' : '')
    : players[me.uid] ? '<div class="muted">You are in. Waiting for the host to pick hitters.</div>' : '<div class="muted">You are watching this event.</div>';
  const rj = $('rejoin'); if (rj) rj.onclick = () => { dismissed = null; maybePlay(true); };
  drawSide();
}

/* ---------- host actions ---------- */
$('hAssign').onclick = async () => {
  const d = cur.data, us = shuffle(Object.keys(d.players || {})), hs = shuffle((d.config || {}).hitters || []);
  const a = {}; us.forEach((u, i) => a[u] = hs[i % hs.length]);
  await set(ref(db, 'eventData/' + cur.eid + '/assign'), a);
};
$('hStart').onclick = async () => {
  const d = cur.data, cfg = d.config || {}, st = d.state || {}, us = Object.keys(d.players || {});
  if ((st.round ?? -1) < 0) {
    const plan = [us.length]; if (cfg.cut2 > 0 && cfg.cut2 < us.length) plan.push(cfg.cut2); if (cfg.cutF > 0 && cfg.cutF < plan[plan.length - 1]) plan.push(cfg.cutF);
    await update(ref(db, 'eventData/' + cur.eid), { state: { round: 0, plan, alive: us, status: 'hitting', t: serverTimestamp() } });
    await update(ref(db, 'events/' + cur.eid), { status: 'running' });
    return;
  }
  const r = st.round, sc = (d.scores || {})[r] || {}, rows = rankRows(st.alive.map(u => ({ u, ...(sc[u] || {}) })));
  if (r >= st.plan.length - 1) {
    const top = rows[0]; const champ = top ? (d.players[top.u] || {}).name + ' (' + (d.assign || {})[top.u] + ')' : '';
    await update(ref(db, 'eventData/' + cur.eid + '/state'), { status: 'done', champ });
    await update(ref(db, 'events/' + cur.eid), { status: 'done' });
    return;
  }
  const next = rows.slice(0, st.plan[r + 1]).map(x => x.u);
  await update(ref(db, 'eventData/' + cur.eid + '/state'), { round: r + 1, alive: next, status: 'hitting', t: serverTimestamp() });
};
$('hEnd').onclick = async () => {
  const st = cur.data.state || {}, sc = (cur.data.scores || {})[st.round] || {}, u = {};
  for (const p of st.alive) if (!(sc[p] || {}).done) u[st.round + '/' + p + '/done'] = true;
  await update(ref(db, 'eventData/' + cur.eid + '/scores'), u);
  await update(ref(db, 'eventData/' + cur.eid + '/state'), { status: 'done' });
};
$('hDelete').onclick = async () => {
  if (!confirm('Delete this event for everyone?')) return;
  const eid = cur.eid;
  await remove(ref(db, 'eventData/' + eid)); await remove(ref(db, 'eventSecrets/' + eid)).catch(() => { }); await remove(ref(db, 'events/' + eid));
  enterLobby();
};

/* chat */
$('chatGo').onclick = () => { const t = $('chatIn').value.trim(); if (!t || !cur) return; $('chatIn').value = '';
  push(ref(db, 'eventData/' + cur.eid + '/chat'), { n: me.name, t: t.slice(0, 200), at: serverTimestamp() }).catch(() => { $('chatIn').value = t; $('chatIn').placeholder = 'Join the event to chat'; }); };
$('chatIn').onkeydown = e => { if (e.key === 'Enter') $('chatGo').click(); };
let chatSeen = 0;
function drawChat() { const c = Object.values((cur && cur.data.chat) || {}).sort((a, b) => (a.at || 0) - (b.at || 0)).slice(-80);
  if (c.length === chatSeen) return; chatSeen = c.length; $('chat').innerHTML = c.map(m => '<div><b>' + esc(m.n) + ':</b> ' + esc(m.t) + '</div>').join(''); $('chat').scrollTop = 1e6; }
setInterval(() => { if (cur) drawChat(); }, 500);

/* ---------- 4. playing: the game in an iframe on my computer ---------- */
const GAMEKEYS = ['sbGameType', 'sbDerbyPlayers', 'sbDerbyCut2', 'sbDerbyCutF', 'sbDerbyState', 'sbDerbySave1'];
let playing = null, dismissed = null;   /* playing = {eid, round, t0}; dismissed = round key the player closed */
function maybePlay(force) {
  if (!cur) return;
  const d = cur.data, st = d.state || {}, mine = (d.assign || {})[me.uid], r = st.round;
  const key = cur.eid + '/' + r + '/' + (st.t || '');
  const sc = ((d.scores || {})[r] || {})[me.uid] || {};
  const should = st.status === 'hitting' && mine && (st.alive || []).includes(me.uid) && !sc.done;
  if (!should) { if (playing) finishPlay(false); return; }
  if (playing && playing.key === key) return;
  if (!force && dismissed === key) return;
  startPlay(key, mine, (d.config || {}).pitches || 10, r);
}
function startPlay(key, hitter, pitches, round) {
  if (!playing) { const keep = {}; GAMEKEYS.forEach(k => keep[k] = LS(k)); LS('sbLobbyKeep', JSON.stringify(keep)); }
  playing = { key, round, pitches, hitter, last: '' };
  LS('sbGameType', 'derby'); LS('sbDerbyPlayers', JSON.stringify([hitter])); LS('sbDerbyCut2', '0'); LS('sbDerbyCutF', '0'); LS('sbDerbyState', null); LS('sbDerbySave1', null);
  show('play'); $('sideTitle').textContent = roundName((cur.data.state || {}).plan || [], round);
  $('sideMe').innerHTML = 'You are hitting as <b style="color:var(--gold)">' + esc(hitter) + '</b>';
  if (SIM) { $('game').srcdoc = '<body style="background:#123;color:#fff;font:20px sans-serif;display:flex;align-items:center;justify-content:center">Test round (sim) for ' + esc(hitter) + '</body>'; simRound(); }
  else $('game').src = '../index.html?home=0&mp=1&dbn=' + pitches + '&v=' + Date.now().toString(36);
}
/* read the derby's own saved state and post it */
setInterval(() => {
  if (!playing || SIM) return;
  let s = null; try { s = JSON.parse(LS('sbDerbyState') || 'null'); } catch (e) { }
  if (!s || !s.list || !s.list[0]) return;
  const p = s.list[0], row = { pts: p.pts != null ? p.pts | 0 : p.hr | 0, hr: p.hr | 0, sw: Math.min(p.sw | 0, playing.pitches), long: p.long | 0, hd: Math.round(p.hd || 0), done: (p.sw | 0) >= playing.pitches || !!s.over };
  postScore(row);
}, 700);
function postScore(row) {
  const j = JSON.stringify(row); if (j === playing.last) return; playing.last = j;
  const r = playing.round;
  set(ref(db, 'eventData/' + cur.eid + '/scores/' + r + '/' + me.uid), { ...row, name: me.name }).catch(() => { playing.last = ''; });
  if (row.done) { const me0 = playing; setTimeout(() => { if (playing === me0) finishPlay(true); }, 3500); }   /* let the game show "N HOME RUNS" first */
}
function simRound() {   /* tests only: a fake hitter, one pitch every 400 ms */
  const p = playing, row = { pts: 0, hr: 0, sw: 0, long: 0, hd: 0, done: false };
  const tick = () => { if (playing !== p) return; row.sw++; if (Math.random() < .45) { const ft = 300 + Math.floor(Math.random() * 120); row.hr++; row.pts += ft > 400 ? 2 : 1; row.hd += ft; row.long = Math.max(row.long, ft); }
    row.done = row.sw >= p.pitches; postScore({ ...row }); if (!row.done) setTimeout(tick, 400); };
  setTimeout(tick, 400);
}
function finishPlay(done) {
  if (!playing) return;
  if (done) dismissed = playing.key;
  playing = null; stopPlay();
}
function stopPlay() {
  show('play', false); $('game').removeAttribute('src'); $('game').removeAttribute('srcdoc');
  let keep = null; try { keep = JSON.parse(LS('sbLobbyKeep') || 'null'); } catch (e) { }
  if (keep) { GAMEKEYS.forEach(k => LS(k, keep[k] === undefined ? null : keep[k])); LS('sbLobbyKeep', null); }  /* the player's own derby/game come back */
}
function drawSide() {
  if (!cur || !playing) return;
  const d = cur.data, st = d.state || {}, sc = (d.scores || {})[st.round] || {}, players = d.players || {}, assign = d.assign || {};
  const rows = rankRows((st.alive || []).map(u => ({ u, ...(sc[u] || {}) })));
  $('sideBoard').innerHTML = rows.map((x, i) => '<tr class="' + (x.u === me.uid ? 'me' : '') + '"><td>' + (i + 1) + '</td><td>' + esc((players[x.u] || {}).name) + '<div class="muted" style="font-size:11px">' + esc(assign[x.u]) + '</div></td><td class="n"><b>' + (x.pts ?? x.hr ?? 0) + '</b></td><td class="n muted">' + (x.done ? '✓' : (x.sw | 0) + '/' + playing.pitches) + '</td></tr>').join('');
}
$('sideBtn').onclick = () => { const s = $('side'); s.classList.toggle('mini'); $('sideBtn').textContent = s.classList.contains('mini') ? '‹' : '›'; };
window.addEventListener('beforeunload', () => { if (playing) stopPlay(); });
/* if the page was closed mid-round, put the player's own settings back */
if (LS('sbLobbyKeep')) stopPlay();
window.__lobby = { get me() { return me; }, get cur() { return cur; }, get playing() { return playing; } };   /* tests */
