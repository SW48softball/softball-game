/* DW's Slow Pitch 27 - Home Run Derby lobby (multiplayer).
   Shared state lives in a Firebase Realtime Database (rules: firebase-rules.json).
   Each player hits his own round in the game (../index.html) inside an iframe on his own computer;
   this page reads the derby's own saved state (localStorage sbDerbyState, same origin) and posts the
   score live. The host (whoever created the event) picks hitters, starts rounds and makes the cuts. */
import { initializeApp } from './fb/firebase-app.js';
import { getAuth, signInAnonymously, onAuthStateChanged, connectAuthEmulator } from './fb/firebase-auth.js';
import { getDatabase, ref, set, update, remove, push, get, onValue, off, onDisconnect, serverTimestamp,
         connectDatabaseEmulator, query, orderByChild, limitToLast, onChildAdded, onChildRemoved } from './fb/firebase-database.js';
import { FIREBASE_CONFIG } from './config.js';
import { OPTS } from './options.js';

/* ---------- hitters the game knows (TEAMS lineups, v317) ---------- */
const TEAMS = [
  ['2026 Dan Smith', ['Arlis Miller','Jeremy Fry','Tyler Ervine','Joe Bennett','Austyn Dawe','Tyler Storey','Ryan Harvey','Faron Fry','Joey Miller','Brandon Yoder']],
  ['2026 Resmondo', ['Travis Clark','Kyle Pearson','Bradley Jones','Tyler Marshburn','Jeremy Yates','Everett Williams','Daniel Cayton','Jason Matusik','Cory Briggs','Phil Matte','Heath Barnes']],
  ['2026 Juno Athletics', ['Filip Cabell-Washington','Greg Connell','Don Walsh','Daniel Herren','Buddy Wolf','Johnathon Williams','Mason Farmer','Matthew Valencia','Michal Rainer','William Harris','Erik Nevoso']],
  ['2026 Shore OL', ['Marc Wik','John Radich','Joseph Capparelli','Ryan Honeycutt','Chris Anninos','Tyler Dickens','Patrick Center','Carlos Abrigo','Cody Collins','Robbie Scott','Chad Erickson']],
  ["1990 Steele's", ['Monty Tucker', 'Mike Macenko']],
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
const MAC = 'Mike Macenko', MACU = 'MACENKO';
function roundName(plan, r) { const n = plan.length; return r >= n ? 'Macenko Challenge' : n === 1 ? 'Final round' : r === n - 1 ? 'Finals' : 'Round ' + (r + 1); }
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
  if (!me.name) return showName();
  if (!NAME_OK.test(me.name) || me.name.length < 2) { me.name = ''; return showName(); }
  if (RESERVED.test(me.name)) { isOwner().then(ok => ok ? enterLobby() : showName()); return; }
  enterLobby();
}

/* ---------- 1. name ---------- */
function showName() {
  ['vLobby', 'vEvent'].forEach(v => show(v, false)); show('vName');
  $('nameIn').value = me.name; $('nameIn').focus();
}
/* names: plain letters, numbers, space . ' _ - (no lookalike letters); "DW" in any form belongs to DW alone (owners/<uid>, set with his passcode; the rules enforce it) */
const NAME_OK = /^[A-Za-z0-9 .'_-]+$/, RESERVED = /^[^A-Za-z0-9]*[Dd][^A-Za-z0-9]*[Ww][^A-Za-z0-9]*$/;
const cleanName = n => n.normalize('NFKC').trim().replace(/\s+/g, ' ');
async function isOwner() { try { return (await get(ref(db, 'owners/' + me.uid))).exists(); } catch (e) { return false; } }
$('nameGo').onclick = async () => {
  const n = cleanName($('nameIn').value); $('nameErr').textContent = '';
  if (n.length < 2) { $('nameErr').textContent = 'Please type at least 2 letters.'; return; }
  if (n.length > 24) { $('nameErr').textContent = 'Please keep it to 24 letters or fewer.'; return; }
  if (!NAME_OK.test(n)) { $('nameErr').textContent = 'Use plain letters and numbers only (spaces, . \' _ - are fine).'; return; }
  if (RESERVED.test(n) && !(await isOwner())) {
    const code = $('ownerIn').value.trim();
    if (!code) { show('ownerBox'); $('ownerIn').focus(); $('nameErr').textContent = 'That name is taken. Pick another name, or type the owner passcode.'; return; }
    try { await set(ref(db, 'owners/' + me.uid), await sha('dwsp27owner|' + code)); }
    catch (e) { $('nameErr').textContent = 'That passcode is not right. Pick another name.'; return; }
  }
  me.name = n; LS(NAMEKEY, me.name); show('ownerBox', false); enterLobby();
};
$('nameIn').onkeydown = e => { if (e.key === 'Enter') $('nameGo').click(); };
$('ownerIn').onkeydown = e => { if (e.key === 'Enter') $('nameGo').click(); };
$('rename').onclick = showName;

/* ---------- presence ---------- */
function setPresence(ev) {
  presRef = ref(db, 'presence/' + me.uid);
  onDisconnect(presRef).remove();
  return set(presRef, { name: me.name, t: serverTimestamp(), ev: ev || null });
}

/* ---------- 2. lobby ---------- */
let lobbyEvents = {}, lobbyPeople = {};
let amOwner = false;
function enterLobby() {
  isOwner().then(v => { amOwner = v; drawLobby(); });
  voiceLeave(); unwatchAll(); cur = null; stopPlay();
  ['vName', 'vEvent'].forEach(v => show(v, false)); show('vLobby');
  $('meName').textContent = me.name;
  setPresence(null);
  watch(ref(db, 'events'), s => { lobbyEvents = s.val() || {}; drawLobby(); });
  const back = LS('sbLobbyEv'); if (back && !Q.get('event')) setTimeout(() => tryJoin(back), 300);   /* a reload puts you back in your event */
  watch(ref(db, 'presence'), s => { lobbyPeople = s.val() || {}; drawLobby(); });
  watch(query(ref(db, 'lobbyChat'), orderByChild('at'), limitToLast(60)), s => { const c = []; s.forEach(x => { c.push(x.val()); }); $('lChat').innerHTML = c.map(m => '<div><b>' + esc(m.n) + ':</b> ' + esc(m.t) + '</div>').join(''); $('lChat').scrollTop = 1e6; });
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
    '<button class="' + (e.status === 'open' ? 'go' : '') + '" data-eid="' + eid + '">' + (e.host === me.uid ? 'Open' : e.status === 'open' ? 'Join' : 'Watch') + '</button>' +
    (e.host === me.uid || amOwner ? '<button class="red" data-del="' + eid + '" title="Delete this event for everyone">Delete</button>' : '') + '</div>').join('')
    : '<div class="muted" style="padding:12px 0">No events yet. Create one, or wait for the host to make one.</div>';
  $('evList').querySelectorAll('button[data-eid]').forEach(b => b.onclick = () => tryJoin(b.dataset.eid));
  $('evList').querySelectorAll('button[data-del]').forEach(b => b.onclick = () => deleteEvent(b.dataset.del, (lobbyEvents[b.dataset.del] || {}).name));
}

/* ---------- create ---------- */
$('newEv').onclick = () => {
  let saved = null; try { saved = JSON.parse(LS('sbLobbyHitters') || 'null'); } catch (e) { }
  $('cTeams').innerHTML = TEAMS.map(([t, ns], ti) => '<div class="t"><h3>' + esc(t) + ' <a data-t="' + ti + '">all / none</a></h3>' +
    ns.map(n => '<label><input type="checkbox" class="cH" value="' + esc(n) + '"> ' + pl(n) + '</label>').join('') + '</div>').join('');
  $('cTeams').querySelectorAll('a[data-t]').forEach(a => a.onclick = () => { const bx = a.closest('.t').querySelectorAll('input'); const on = ![...bx].every(x => x.checked); bx.forEach(x => x.checked = on); });
  $('cLast').classList.toggle('hide', !(saved && saved.length)); $('cLast').onclick = () => document.querySelectorAll('.cH').forEach(x => x.checked = saved.includes(x.value));   /* DW: start with no hitters ticked */
  $('cName').value = me.name + "'s Derby";
  fillSetup(); $('cPw').value = ''; $('cErr').textContent = '';
  show('mCreate');
};
$('cCancel').onclick = () => show('mCreate', false);
$('cGo').onclick = async () => {
  const name = $('cName').value.trim(), pw = $('cPw').value, hitters = [...document.querySelectorAll('.cH:checked')].map(x => x.value);
  const pitches = parseInt($('cPitches').value) || 12;
  const setup = { park: $('cPark').value, ball: $('cBall').value, pitcher: $('cPitcher').value, money: $('cMoney').checked && !$('cExtra').checked, extra: $('cExtra').checked, bonus: $('cBonus').checked && /^cs/.test($('cPark').value), wind: $('cWind').value, dir: $('cDir').value, mph: +$('cMph').value, chg: +$('cChg').value, date: $('cDate').value };
  LS('sbLobbySetup', JSON.stringify(setup));
  const cut2 = Math.max(0, parseInt($('cCut2').value) || 0), cutF = Math.max(0, parseInt($('cCutF').value) || 0);
  if (!name) { $('cErr').textContent = 'Give the event a name.'; return; }
  if (!hitters.length) { $('cErr').textContent = 'Tick at least one hitter.'; return; }
  LS('sbLobbyHitters', JSON.stringify(hitters));
  $('cGo').disabled = true;
  try {
    const eid = push(ref(db, 'events')).key, hasPw = !!pw.trim();
    await set(ref(db, 'events/' + eid), { name: name.slice(0, 40), host: me.uid, hostName: me.name, hasPw, created: serverTimestamp(), status: 'open' });
    if (hasPw) await set(ref(db, 'eventSecrets/' + eid + '/hash'), await pwHash(eid, pw));
    await set(ref(db, 'eventData/' + eid + '/config'), { hitters, pitches, cut2, cutF, hostPlays: $('cPlay').checked, mac: $('cMac').checked, setup });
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
  voiceLeave(); unwatchAll(); LS('sbLobbyEv', eid);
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
function alertGone() { LS('sbLobbyEv', null); $('hostNote').textContent = 'The host deleted this event.'; setTimeout(enterLobby, 1500); }
$('leave').onclick = async () => {
  if (cur && cur.ev && cur.ev.status === 'open' && cur.data.players && cur.data.players[me.uid])
    await remove(ref(db, 'eventData/' + cur.eid + '/players/' + me.uid)).catch(() => { });
  LS('sbLobbyEv', null); enterLobby();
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
  $('evRules').innerHTML = setupText(cfg.setup) + (cfg.pitches || 12) + ' pitches a hitter. ' + (cfg.cut2 ? 'Top ' + cfg.cut2 + ' make round 2. ' : '') + (cfg.cutF ? 'Top ' + cfg.cutF + ' make the finals. ' : '') +
    'Ties go to the longest home run.' + (cfg.mac ? ' The winner then hits off against Mike Macenko.' : '') + '<br>Host: ' + esc(ev.hostName) + '. Hitter list: ' + (cfg.hitters || []).length + ' names.';
  /* board: this round's scores; before round 1 just the players */
  const sc = (d.scores || {})[r] || {}, alive = st.alive || Object.keys(players);
  let rows = Object.keys(players).map(u => ({ u, name: players[u].name, hitter: assign[u] || '', ...(sc[u] || {}), alive: alive.includes(u) }));
  if (st.mac && alive[0]) rows.push({ u: MACU, name: MAC, hitter: "1990 Steele's", ...(((sc[alive[0]] || {}).mac) || {}), done: !!(sc[alive[0]] || {}).done, alive: true });
  rows = r >= 0 ? rankRows(rows.filter(x => x.alive)).concat(rows.filter(x => !x.alive)) : rows;
  $('boardTitle').textContent = r < 0 ? 'Hitters' : roundName(plan, r) + ' scores';
  $('board').innerHTML = rows.map((x, i) => '<tr class="' + (x.alive ? '' : 'out ') + (x.u === me.uid ? 'me' : '') + '"><td>' + (x.alive ? i + 1 : '') + '</td><td>' + esc(x.name) + '</td><td>' + (x.hitter ? (x.u === MACU ? pl(MAC) : pl(x.hitter)) : '·') + '</td>' +
    '<td class="n">' + (r >= 0 && x.alive ? (x.pts ?? x.hr ?? 0) : '') + '</td><td class="n">' + (x.long ? x.long + ' ft' : '') + '</td><td class="n">' + (r >= 0 && x.alive ? (x.done ? 'done' : (x.sw | 0) + '/' + (cfg.pitches || 10)) : '') + '</td></tr>').join('') ||
    '<tr><td colspan="6" class="muted">Nobody has joined yet.</td></tr>';
  drawBracket(d, st, players, assign, cfg);
  /* champion */
  $('champBox').innerHTML = ev.status === 'done' && st.champ ? '<div class="champ">🏆 ' + esc(st.champ) + '</div><div class="muted" style="text-align:center;margin-bottom:10px">The Home Run Derby Champion' + (st.macLine ? '<br><b style="color:var(--ink)">' + esc(st.macLine) + '</b>' : '') + '</div>' : '';
  /* host buttons */
  show('hostBar', isHost); $('hostBar').style.display = isHost ? 'flex' : '';
  { let od = $('ownerDel'); if (!od) { od = document.createElement('button'); od.id = 'ownerDel'; od.className = 'red'; od.textContent = 'Delete event (owner)'; od.style.marginTop = '12px'; od.onclick = () => deleteEvent(cur.eid, (cur.ev || {}).name, true); $('myBar').after(od); } show('ownerDel', amOwner && !isHost); }
  if (isHost) {
    const n = Object.keys(players).length, hitting = st.status === 'hitting', allDone = hitting && alive.every(u => (sc[u] || {}).done);
    show('hAssign', r < 0); $('hAssign').disabled = !n;
    const last = r >= 0 && r >= plan.length - 1;
    show('hStart', ev.status !== 'done' && (!hitting || allDone));
    const macNext = last && cfg.mac && !st.mac && r === plan.length - 1;
    $('hStart').textContent = r < 0 ? 'Start round 1' : allDone || st.status === 'done' ? (macNext ? 'Start the Macenko Challenge' : last ? 'Crown the champion' : 'Make the cut, start ' + roundName(plan, r + 1)) : 'Start';
    $('hStart').disabled = r < 0 ? (!n || Object.keys(players).some(u => !assign[u])) : false;
    show('hEnd', hitting && !allDone);
    $('hostNote').textContent = r < 0 ? (n ? (Object.keys(players).some(u => !assign[u]) ? 'Pick random hitters, then start.' : 'Ready. Players can still join until you start.') : 'Share the lobby link; players click Join on this event.')
      : hitting && !allDone ? 'Waiting for every hitter to finish. "End round now" counts what they have.' : '';
  }
  /* my line */
  const mine = assign[me.uid];
  $('myBar').innerHTML = mine ? '<div class="big">Your hitter: <span style="color:var(--gold)">' + pl(mine) + '</span></div>' + myStatus(d, st, sc, alive, players) +
    (st.status === 'hitting' && alive.includes(me.uid) && !(sc[me.uid] || {}).done ? '<button class="go" id="rejoin">Back to my round</button>' : '')
    : players[me.uid] ? '<div class="muted">You are in. Waiting for the host to pick hitters.</div>' : '<div class="muted">You are watching this event.</div>';
  const rj = $('rejoin'); if (rj) rj.onclick = () => { dismissed = null; maybePlay(true); };
  drawSide(); voiceSync();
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
    await update(ref(db, 'eventData/' + cur.eid), { state: { round: 0, plan, alive: us, hist: { 0: us }, status: 'hitting', t: serverTimestamp() } });
    await update(ref(db, 'events/' + cur.eid), { status: 'running' });
    return;
  }
  const r = st.round, sc = (d.scores || {})[r] || {}, rows = rankRows(st.alive.map(u => ({ u, ...(sc[u] || {}) })));
  const champName = u => (d.players[u] || {}).name + ' (' + (d.assign || {})[u] + ')';
  if (st.mac) {   /* Macenko Challenge over: the derby champion stays champion; the line says who won the challenge */
    const u = st.alive[0], me1 = sc[u] || {}, mc = me1.mac || {}, both = rankRows([{ u, ...me1 }, { u: MACU, ...mc }]);
    const P = q => q.pts ?? q.hr ?? 0, line = 'Macenko Challenge: ' + champName(u) + ' ' + P(me1) + ', Mike Macenko ' + P(mc) + '. ' + (both[0].u === u ? champName(u).replace(/ \(.*/, '') + ' beats Macenko!' : 'Macenko wins!');
    await update(ref(db, 'eventData/' + cur.eid + '/state'), { status: 'done', champ: st.derbyChamp || champName(u), macLine: line });
    await update(ref(db, 'events/' + cur.eid), { status: 'done' });
    return;
  }
  if (r >= st.plan.length - 1 && cfg.mac && rows[0] && (d.assign || {})[rows[0].u] !== MAC) {   /* the winner takes on Mike Macenko */
    await update(ref(db, 'eventData/' + cur.eid + '/state'), { round: r + 1, alive: [rows[0].u], ['hist/' + (r + 1)]: [rows[0].u], mac: true, derbyChamp: champName(rows[0].u), status: 'hitting', t: serverTimestamp() });
    return;
  }
  if (r >= st.plan.length - 1) {
    const top = rows[0]; const champ = top ? champName(top.u) : '';
    await update(ref(db, 'eventData/' + cur.eid + '/state'), { status: 'done', champ });
    await update(ref(db, 'events/' + cur.eid), { status: 'done' });
    return;
  }
  const next = rows.slice(0, st.plan[r + 1]).map(x => x.u);
  await update(ref(db, 'eventData/' + cur.eid + '/state'), { round: r + 1, alive: next, ['hist/' + (r + 1)]: next, status: 'hitting', t: serverTimestamp() });
};
$('hEnd').onclick = async () => {
  const st = cur.data.state || {}, sc = (cur.data.scores || {})[st.round] || {}, u = {};
  for (const p of st.alive) if (!(sc[p] || {}).done) u[st.round + '/' + p + '/done'] = true;
  await update(ref(db, 'eventData/' + cur.eid + '/scores'), u);
  await update(ref(db, 'eventData/' + cur.eid + '/state'), { status: 'done' });
};
$('hDelete').onclick = () => deleteEvent(cur.eid, (cur.ev || {}).name, true);
/* the event's creator, or DW (owner), can delete it */
async function deleteEvent(eid, name, inside) {
  if (!confirm('Delete "' + (name || 'this event') + '" for everyone?')) return;
  try { await remove(ref(db, 'eventData/' + eid)); await remove(ref(db, 'eventSecrets/' + eid)).catch(() => { }); await remove(ref(db, 'events/' + eid)); }
  catch (e) { alert('Could not delete it: ' + e.message); return; }
  if (LS('sbLobbyEv') === eid) LS('sbLobbyEv', null);
  if (inside) enterLobby();
}

/* chat */
$('chatGo').onclick = () => { const t = $('chatIn').value.trim(); if (!t || !cur) return; $('chatIn').value = '';
  push(ref(db, 'eventData/' + cur.eid + '/chat'), { n: me.name, t: t.slice(0, 200), at: serverTimestamp() }).catch(() => { $('chatIn').value = t; $('chatIn').placeholder = 'Join the event to chat'; }); };
$('chatIn').onkeydown = e => { if (e.key === 'Enter') $('chatGo').click(); };
let chatSeen = 0;
function drawChat() { const c = Object.values((cur && cur.data.chat) || {}).sort((a, b) => (a.at || 0) - (b.at || 0)).slice(-80);
  if (c.length === chatSeen) return; chatSeen = c.length; $('chat').innerHTML = c.map(m => '<div><b>' + esc(m.n) + ':</b> ' + esc(m.t) + '</div>').join(''); $('chat').scrollTop = 1e6; }
setInterval(() => { if (cur) drawChat(); }, 500);

/* ---------- 4. playing: the game in an iframe on my computer ---------- */
const GAMEKEYS = ['sbGameType', 'sbDerbyPlayers', 'sbDerbyCut2', 'sbDerbyCutF', 'sbDerbyState', 'sbDerbySave1', 'sbDbMac', 'sbPark', 'sbBall', 'sbWind', 'sbWindPick', 'sbWxDate', 'sbDbPitcher', 'sbDbFmt', 'sbDbN', 'sbDbSame', 'sbDbMoney', 'sbDbExtra', 'sbDbBonus'];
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
  if (!playing && !LS('sbLobbyKeep')) { const keep = {}; GAMEKEYS.forEach(k => keep[k] = LS(k)); LS('sbLobbyKeep', JSON.stringify(keep)); }
  /* a reload or closed tab mid-round: keep what the board already has and hit only the pitches that are left */
  const isMac = !!((cur.data.state || {}).mac);
  const was = (((cur.data.scores || {})[round] || {})[me.uid]) || null, base = !isMac && was && (was.sw | 0) > 0 ? { pts: was.pts | 0, hr: was.hr | 0, sw: was.sw | 0, long: was.long | 0, hd: was.hd | 0 } : null;
  const left = Math.max(1, pitches - (base ? base.sw : 0));
  playing = { key, round, pitches, left, base, hitter, mac: isMac, last: '', maxSw: 0, best: null, extra: !!(((cur.data.config || {}).setup) || {}).extra };
  LS('sbLobbyRound', key);
  LS('sbGameType', 'derby'); LS('sbDerbyPlayers', JSON.stringify(isMac ? [hitter, MAC] : [hitter])); LS('sbDerbyCut2', '0'); LS('sbDerbyCutF', '0'); LS('sbDbMac', null);
  LS('sbDerbyState', null); LS('sbDerbySave1', null);
  applySetup((cur.data.config || {}).setup);
  show('play'); $('sideTitle').textContent = roundName((cur.data.state || {}).plan || [], round);
  $('sideMe').innerHTML = 'You are hitting as <b style="color:var(--gold)">' + pl(hitter) + '</b>';
  if (SIM) { $('game').srcdoc = '<body style="background:#123;color:#fff;font:20px sans-serif;display:flex;align-items:center;justify-content:center">Test round (sim) for ' + esc(hitter) + '</body>'; simRound(); }
  else $('game').src = '../index.html?home=0&mp=1&dbn=' + left + '&v=' + Date.now().toString(36);
}
/* read the derby's own saved state and post it */
setInterval(() => {
  if (!playing || SIM) return;
  let s = null; try { s = JSON.parse(LS('sbDerbyState') || 'null'); } catch (e) { }
  if (!s || !s.list || !s.list[0]) return;
  const p = s.list.find(q => q.name === playing.hitter) || s.list[0]; if (p.name && p.name !== playing.hitter) return;
  const mq = playing.mac ? s.list.find(q => q.name === MAC) : null;
  let row = { pts: p.pts != null ? p.pts | 0 : p.hr | 0, hr: p.hr | 0, sw: p.sw | 0, long: p.long | 0, hd: Math.round(p.hd || 0), done: !!s.over || (!playing.extra && (p.sw | 0) >= playing.left) };
  if (playing.mac) { row.done = !!s.over || (!playing.extra && (p.sw | 0) >= playing.left && !!mq && (mq.sw | 0) >= playing.left); if (mq) row.mac = { pts: mq.pts != null ? mq.pts | 0 : mq.hr | 0, hr: mq.hr | 0, sw: mq.sw | 0, long: mq.long | 0, hd: Math.round(mq.hd || 0) }; }
  if (row.sw < playing.maxSw && playing.best && !playing.mac) row = { ...playing.best, done: true };   /* the game started over by itself: the round is finished */
  else if (row.sw >= playing.maxSw) { playing.maxSw = row.sw; playing.best = row; }
  postScore(row);
}, 700);
function postScore(row) {
  const B = playing.base; if (B && !SIM) row = { pts: B.pts + row.pts, hr: B.hr + row.hr, sw: B.sw + row.sw, long: Math.max(B.long, row.long), hd: B.hd + row.hd, done: row.done };
  const j = JSON.stringify(row); if (j === playing.last) return; playing.last = j;
  const r = playing.round, was = (((cur.data.scores || {})[r] || {})[me.uid]) || {};
  if (!row.done && (was.sw | 0) > row.sw) return;   /* never post a lower count than the board has */
  set(ref(db, 'eventData/' + cur.eid + '/scores/' + r + '/' + me.uid), { ...row, name: me.name }).catch(() => { playing.last = ''; });
  if (row.done) { const me0 = playing; setTimeout(() => { if (playing === me0) finishPlay(true); }, 3500); }   /* let the game show "N HOME RUNS" first */
}
function simRound() {   /* tests only: a fake hitter, one pitch every 400 ms */
  const p = playing, row = { pts: 0, hr: 0, sw: 0, long: 0, hd: 0, done: false };
  const tick = () => { if (playing !== p) return; row.sw++; if (Math.random() < .45) { const ft = 300 + Math.floor(Math.random() * 120); row.hr++; row.pts += ft > 400 ? 2 : 1; row.hd += ft; row.long = Math.max(row.long, ft); }
    row.done = row.sw >= p.pitches; if (p.mac) row.mac = { pts: row.sw >> 1, hr: row.sw >> 1, sw: row.sw, long: 380, hd: 380 * (row.sw >> 1) }; postScore({ ...row }); if (!row.done) setTimeout(tick, 400); };
  setTimeout(tick, 400);
}
function finishPlay(done) {
  if (!playing) return;
  if (done) dismissed = playing.key;
  playing = null; LS('sbLobbyRound', null); stopPlay();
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
  $('sideBoard').innerHTML = rows.map((x, i) => '<tr class="' + (x.u === me.uid ? 'me' : '') + '"><td>' + (i + 1) + '</td><td>' + esc((players[x.u] || {}).name) + '<div class="muted" style="font-size:11px">' + pl(assign[x.u]) + '</div></td><td class="n"><b>' + (x.pts ?? x.hr ?? 0) + '</b></td><td class="n muted">' + (x.done ? '✓' : (x.sw | 0) + '/' + playing.pitches) + '</td></tr>').join('');
}
/* keys go to the game: focus it when it loads and whenever the mouse comes back to it; any key pressed
   while the lobby page itself has focus (not a text box) is passed into the game */
function focusGame() { try { const g = $('game'); g.focus(); g.contentWindow && g.contentWindow.focus(); } catch (e) { } }
$('game').addEventListener('load', () => { focusGame(); setTimeout(focusGame, 1500); });
$('game').addEventListener('mouseenter', () => { if (!/INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) focusGame(); });
for (const type of ['keydown', 'keyup']) window.addEventListener(type, e => {
  if (!playing || SIM || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
  try { const w = $('game').contentWindow, d = w.document, ev = new w.KeyboardEvent(type, { key: e.key, code: e.code, keyCode: e.keyCode, which: e.which, location: e.location, repeat: e.repeat, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.altKey, metaKey: e.metaKey, bubbles: true, cancelable: true });
    (d.activeElement || d.body || d).dispatchEvent(ev); if (ev.defaultPrevented) e.preventDefault(); } catch (err) { }
  if (type === 'keydown') focusGame();
});
$('sideBtn').onclick = () => { const s = $('side'); s.classList.toggle('mini'); $('sideBtn').textContent = s.classList.contains('mini') ? '‹' : '›'; };
/* closing or reloading mid-round keeps the round (sbLobbyRound) so the player picks it up again; otherwise put his own settings back */
if (LS('sbLobbyKeep') && !LS('sbLobbyRound')) stopPlay();
window.__lobby = { get me() { return me; }, get cur() { return cur; }, get playing() { return playing; }, get voice() { return V; } };   /* tests */

/* ---------- lobby chat ---------- */
$('lChatGo').onclick = () => { const t = $('lChatIn').value.trim(); if (!t) return; $('lChatIn').value = '';
  push(ref(db, 'lobbyChat'), { u: me.uid, n: me.name, t: t.slice(0, 200), at: serverTimestamp() }).catch(() => { $('lChatIn').value = t; }); };
$('lChatIn').onkeydown = e => { if (e.key === 'Enter') $('lChatGo').click(); };

/* ---------- voice (inside an event): every computer talks straight to every other one (WebRTC);
   Firebase only carries the hand-shake messages under rtc/<event>/<to>/<from>. ---------- */
const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }] };
const V = { on: false, eid: null, stream: null, muted: false, peers: {}, audio: {}, level: {}, subs: {}, inbox: null, ac: null, an: {} };
async function listMics() {
  try { const ds = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput'); const sel = $('vMic'), keep = sel.value || LS('sbLobbyMic') || '';
    sel.innerHTML = '<option value="">Default microphone</option>' + ds.filter(d => d.deviceId && d.deviceId !== 'default').map((d, i) => '<option value="' + esc(d.deviceId) + '">' + esc(d.label || 'Microphone ' + (i + 1)) + '</option>').join('');
    sel.value = [...sel.options].some(o => o.value === keep) ? keep : ''; } catch (e) { }
}
listMics();
async function getMic() {
  const id = $('vMic').value;
  return navigator.mediaDevices.getUserMedia({ audio: { deviceId: id ? { exact: id } : undefined, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
}
$('vMic').onchange = async () => {
  LS('sbLobbyMic', $('vMic').value);
  if (!V.on) return;
  try { const s = await getMic(), t = s.getAudioTracks()[0]; t.enabled = !V.muted;
    for (const P of Object.values(V.peers)) for (const sd of P.pc.getSenders()) if (sd.track && sd.track.kind === 'audio') await sd.replaceTrack(t);
    V.stream.getTracks().forEach(x => x.stop()); V.stream = s; meter(me.uid, s); } catch (e) { $('vErr').textContent = 'Could not switch microphone: ' + e.message; }
};
$('vJoin').onclick = voiceJoin;
$('vLeave').onclick = () => voiceLeave();
$('vMute').onclick = $('sMute').onclick = () => setMute(!V.muted);
async function voiceJoin() {
  if (!cur || V.on) return; $('vErr').textContent = '';
  if (!navigator.mediaDevices || !window.RTCPeerConnection) { $('vErr').textContent = 'This browser cannot do voice. Try Chrome or Edge.'; return; }
  try { V.stream = await getMic(); } catch (e) { $('vErr').textContent = 'Could not use the microphone (' + e.name + '). Allow the microphone in the address bar and try again.'; return; }
  listMics();
  V.on = true; V.eid = cur.eid; V.muted = false;
  try { V.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { }
  meter(me.uid, V.stream);
  const inbox = ref(db, 'rtc/' + V.eid + '/' + me.uid); await remove(inbox).catch(() => { });
  V.inbox = inbox;
  onChildAdded(inbox, s => subFrom(s.key));
  onChildRemoved(inbox, s => { const r = V.subs[s.key]; if (r) { off(r); delete V.subs[s.key]; } });
  const mine = ref(db, 'eventData/' + V.eid + '/voice/' + me.uid);
  onDisconnect(mine).remove(); onDisconnect(inbox).remove();
  await set(mine, { name: me.name, muted: false, t: serverTimestamp() });
  drawVoice();
}
function subFrom(from) {
  if (V.subs[from]) return;
  const r = ref(db, 'rtc/' + V.eid + '/' + me.uid + '/' + from); V.subs[from] = r;
  onChildAdded(r, s => { const m = s.val(); remove(s.ref).catch(() => { }); onSig(from, m).catch(e => console.warn('voice', e)); });
}
function voiceLeave() {
  if (!V.on) return;
  const eid = V.eid; V.on = false;
  for (const u of Object.keys(V.peers)) dropPeer(u);
  Object.values(V.subs).forEach(r => off(r)); V.subs = {}; if (V.inbox) { off(V.inbox); remove(V.inbox).catch(() => { }); V.inbox = null; }
  if (V.stream) V.stream.getTracks().forEach(t => t.stop()); V.stream = null;
  remove(ref(db, 'eventData/' + eid + '/voice/' + me.uid)).catch(() => { });
  try { V.ac && V.ac.close(); } catch (e) { } V.ac = null; V.an = {}; V.level = {};
  drawVoice();
}
function setMute(m) {
  if (!V.on) return; V.muted = m; V.stream.getAudioTracks().forEach(t => t.enabled = !m);
  update(ref(db, 'eventData/' + V.eid + '/voice/' + me.uid), { muted: m }).catch(() => { }); drawVoice();
}
function send(to, m) { push(ref(db, 'rtc/' + V.eid + '/' + to + '/' + me.uid), m).catch(() => { }); }
function mkPeer(u, init) {
  const pc = new RTCPeerConnection(ICE), P = { pc, init, queue: [] }; V.peers[u] = P;
  V.stream.getTracks().forEach(t => pc.addTrack(t, V.stream));
  pc.onicecandidate = e => { if (e.candidate) send(u, { c: JSON.stringify(e.candidate) }); };
  pc.ontrack = e => { let a = V.audio[u]; if (!a) { a = document.createElement('audio'); a.autoplay = true; document.body.appendChild(a); V.audio[u] = a; }
    a.srcObject = e.streams[0]; a.play().catch(() => { }); meter(u, e.streams[0]); };
  pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' && P.init) offer(u, true); drawVoice(); };
  if (init) offer(u);
  return P;
}
async function offer(u, restart) {
  const P = V.peers[u]; if (!P) return;
  const o = await P.pc.createOffer(restart ? { iceRestart: true } : undefined); await P.pc.setLocalDescription(o);
  send(u, { sdp: JSON.stringify(P.pc.localDescription) });
}
function dropPeer(u) {
  const P = V.peers[u]; if (P) { try { P.pc.close(); } catch (e) { } delete V.peers[u]; }
  const a = V.audio[u]; if (a) { a.srcObject = null; a.remove(); delete V.audio[u]; }
  delete V.an[u]; delete V.level[u];
}
async function onSig(from, m) {
  if (!V.on || !m) return;
  let P = V.peers[from]; if (!P) P = mkPeer(from, false);
  if (m.sdp) {
    const d = JSON.parse(m.sdp);
    if (d.type === 'offer' && P.init && P.pc.signalingState !== 'stable') return;   /* both offered: the lower id wins */
    await P.pc.setRemoteDescription(d);
    if (d.type === 'offer') { const a = await P.pc.createAnswer(); await P.pc.setLocalDescription(a); send(from, { sdp: JSON.stringify(P.pc.localDescription) }); }
    for (const c of P.queue.splice(0)) await P.pc.addIceCandidate(c).catch(() => { });
  } else if (m.c) {
    const c = JSON.parse(m.c);
    if (P.pc.remoteDescription) await P.pc.addIceCandidate(c).catch(() => { }); else P.queue.push(c);
  }
}
/* who is in voice: connect to newcomers (the lower id calls), drop leavers */
function voiceSync() {
  if (!cur) return;
  const mem = (cur.data && cur.data.voice) || {};
  if (V.on && V.eid === cur.eid) {
    if (!mem[me.uid] && V.stream) { /* our entry vanished (reconnect): put it back */
      set(ref(db, 'eventData/' + V.eid + '/voice/' + me.uid), { name: me.name, muted: V.muted, t: serverTimestamp() }).catch(() => { }); }
    for (const u of Object.keys(mem)) if (u !== me.uid && !V.peers[u] && me.uid < u) mkPeer(u, true);
    for (const u of Object.keys(V.peers)) if (!mem[u]) dropPeer(u);
  }
  drawVoice();
}
function meter(u, stream) {
  if (!V.ac) return;
  try { const src = V.ac.createMediaStreamSource(stream), an = V.ac.createAnalyser(); an.fftSize = 512; src.connect(an); V.an[u] = { an, buf: new Uint8Array(512) }; } catch (e) { }
}
setInterval(() => {
  if (!V.on) return; let ch = false;
  for (const [u, m] of Object.entries(V.an)) { m.an.getByteTimeDomainData(m.buf); let s = 0; for (const v of m.buf) { const x = (v - 128) / 128; s += x * x; }
    const talk = Math.sqrt(s / m.buf.length) > 0.04 && !(u === me.uid && V.muted); if (V.level[u] !== talk) { V.level[u] = talk; ch = true; } }
  if (ch) drawVoice();
}, 150);
function drawVoice() {
  const mem = (cur && cur.data && cur.data.voice) || {}, inV = V.on && cur && V.eid === cur.eid;
  show('vJoin', !inV); show('vMute', inV); show('vLeave', inV);
  $('vMute').textContent = $('sMute').textContent = V.muted ? 'Unmute' : 'Mute';
  const html = Object.entries(mem).map(([u, m]) => { const P = V.peers[u], st = u === me.uid || !inV ? '' : !P ? ' (waiting)' : P.pc.connectionState === 'connected' ? '' : P.pc.connectionState === 'failed' ? ' (no connection)' : ' (connecting)';
    return '<span class="' + (V.level[u] ? 'talk ' : '') + (m.muted ? 'mute' : '') + '">' + (m.muted ? '🔇 ' : '🎤 ') + esc(m.name) + (u === me.uid ? ' (you)' : '') + st + '</span>'; }).join('');
  $('vList').innerHTML = html || '<span class="muted" style="background:none">Nobody is on voice yet.</span>';
  show('sideVoice', inV); $('sVList').innerHTML = html;
}
window.addEventListener('beforeunload', () => voiceLeave());

/* ---------- event setup: field, ball, pitcher, wind (the same for every hitter in the event) ---------- */
const o = (v, t) => '<option value="' + esc(v) + '">' + esc(t) + '</option>';
function fillSetup() {
  let sv = {}; try { sv = JSON.parse(LS('sbLobbySetup') || '{}') || {}; } catch (e) { }
  if (!$('cPark').options.length) {
    $('cPark').innerHTML = OPTS.parks.map(([v, t]) => o(v, t)).join('');
    $('cBall').innerHTML = o('', "The field's usual ball") + OPTS.balls.map(([v, t]) => o(v, t)).join('');
    $('cPitcher').innerHTML = o('', 'Game pitcher (default)') + OPTS.pitchers.map(n => o(n, n)).join('');
    $('cDir').innerHTML = OPTS.wind.filter(([v]) => !/city|random/.test(v)).map(([v, t]) => o(v, t)).join('');
    $('cWind').onchange = () => { show('cPickRow', $('cWind').value === 'pick'); show('cCityRow', $('cWind').value === 'city'); };
    $('cMph').oninput = () => $('cMphV').textContent = $('cMph').value;
    $('cChg').oninput = () => $('cChgV').textContent = $('cChg').value;
  }
  const put = (id, v) => { if (v != null && [...$(id).options].some(x => x.value === String(v))) $(id).value = String(v); };
  $('cMoney').checked = !!sv.money; $('cExtra').checked = !!sv.extra; $('cBonus').checked = !!sv.bonus; put('cPitches', '12');
  $('cPark').onchange = () => show('cBonusRow', /^cs/.test($('cPark').value)); $('cExtra').onchange = () => { if ($('cExtra').checked) $('cMoney').checked = false; }; $('cMoney').onchange = () => { if ($('cMoney').checked) $('cExtra').checked = false; };
  put('cPark', sv.park || 'cs3'); put('cBall', sv.ball || ''); put('cPitcher', sv.pitcher || ''); put('cWind', sv.wind || 'pick'); put('cDir', sv.dir || 'calm');
  if (sv.mph != null) $('cMph').value = sv.mph; if (sv.chg != null) $('cChg').value = sv.chg; if (sv.date) $('cDate').value = sv.date;
  $('cMph').oninput(); $('cChg').oninput(); $('cWind').onchange(); $('cPark').onchange();
}
function setupText(st) {
  if (!st) return '';
  const nm = (list, v) => ((list.find(x => x[0] === v) || [])[1] || v), park = nm(OPTS.parks, st.park).replace(/\s*\(LF.*$/, '');
  const ball = st.ball ? nm(OPTS.balls, st.ball).replace(/\s*\(.*$/, '') : "the field's usual ball";
  const wind = st.wind === 'city' ? 'real weather for ' + st.date : (st.dir === 'calm' || !st.mph ? 'no wind' : 'wind ' + nm(OPTS.wind, st.dir).toLowerCase() + ' at ' + st.mph + ' mph' + (st.chg ? ', changing ' + st.chg + '%' : ''));
  return 'Field: ' + esc(park) + '. Ball: ' + esc(ball) + '. Pitcher: ' + esc(st.pitcher || 'game pitcher') + '. ' + esc(wind[0].toUpperCase() + wind.slice(1)) + '.' + (st.money ? ' Moneyball.' : '') + (st.extra ? ' Last-ball homer keeps him hitting.' : '') + (st.bonus ? ' Champions bonus points.' : '') + '<br>';
}
function applySetup(st) {
  if (!st) return;
  LS('sbPark', st.park || 'cs3');
  LS('sbBall', st.ball || null);
  if (st.wind === 'city') { LS('sbWind', 'city'); LS('sbWxDate', st.date || null); }
  else { LS('sbWind', st.dir || 'calm'); LS('sbWindPick', st.dir || 'calm'); try { sessionStorage.setItem('sbHomeWind', JSON.stringify({ mph: st.mph | 0, chg: st.chg | 0 })); } catch (e) { } }
  LS('sbDbPitcher', st.pitcher || null); LS('sbDbFmt', 'rounds'); LS('sbDbSame', '1');
  LS('sbDbMoney', st.money ? '1' : '0'); LS('sbDbExtra', st.extra ? '1' : '0'); LS('sbDbBonus', st.bonus ? '1' : '0');
}

/* ---------- rounds: the bracket line, every finished round's results, and where I stand ---------- */
function roundRows(d, st, r) {
  const sc = (d.scores || {})[r] || {}, who = ((st.hist || {})[r]) || (r === st.round ? st.alive : null) || Object.keys(sc);
  const rows = who.map(u => ({ u, ...(sc[u] || {}) }));
  if (st.mac && r >= (st.plan || []).length && who[0]) rows.push({ u: MACU, ...(((sc[who[0]] || {}).mac) || {}) });
  return rankRows(rows);
}
function drawBracket(d, st, players, assign, cfg) {
  let box = $('bracket'); if (!box) { box = document.createElement('div'); box.id = 'bracket'; box.style.marginTop = '16px'; $('board').closest('table').after(box); }
  const plan = st.plan || [], r = st.round ?? -1;
  if (r < 0) { const n = Object.keys(players).length, c2 = cfg.cut2 | 0, cF = cfg.cutF | 0;
    const p = [n]; if (c2 > 0 && c2 < n) p.push(c2); if (cF > 0 && cF < p[p.length - 1]) p.push(cF);
    box.innerHTML = n ? '<div class="muted" style="font-size:14px">Bracket if it started now: ' + p.map((k, i) => '<b>' + roundName(p, i) + '</b> ' + k + ' hitter' + (k === 1 ? '' : 's')).join(' → ') + '</div>' : ''; return; }
  const steps = (cfg.mac ? plan.concat([2]) : plan).map((k, i) => '<span style="padding:3px 9px;border-radius:6px;margin-right:4px;' + (i === r && st.status !== 'done' ? 'background:var(--gold);color:#111' : i < r || st.status === 'done' && i === r ? 'background:var(--panel2)' : 'border:1px solid var(--line)') + '">' + roundName(plan, i) + ' · ' + k + '</span>').join('→ ');
  let html = '<div style="font-size:14px;margin-bottom:10px">' + steps + '</div>';
  const nm = u => u === MACU ? pl(MAC) + ' <span class="muted">(1990 Steele\'s)</span>' : esc((players[u] || {}).name || '?') + ' <span class="muted">(' + pl(assign[u] || '') + ')</span>';
  for (let i = st.status === 'done' ? r : r - 1; i >= 0; i--) { /* finished rounds, newest first */
    const rows = roundRows(d, st, i), adv = i < r ? (((st.hist || {})[i + 1]) || []) : [];
    html += '<h3 class="cond" style="font-size:19px;margin:10px 0 4px">' + roundName(plan, i) + ' results</h3><table><tbody>' +
      rows.map((x, k) => '<tr' + (x.u === me.uid ? ' class="me"' : '') + '><td>' + (k + 1) + '</td><td>' + nm(x.u) + '</td><td class="n">' + (x.pts ?? x.hr ?? 0) + ' pts</td><td class="n">' + (x.hr | 0) + ' HR</td><td class="n">' + (x.long ? x.long + ' ft' : '') + '</td><td>' + (adv.includes(x.u) ? '<b style="color:var(--green)">moved on</b>' : i < r ? '<span class="muted">out</span>' : '') + '</td></tr>').join('') + '</tbody></table>';
  }
  box.innerHTML = html;
}
function myStatus(d, st, sc, alive, players) {
  const r = st.round ?? -1, plan = st.plan || []; if (r < 0 || !players[me.uid]) return '';
  const mineSc = sc[me.uid] || {}, rn = roundName(plan, r);
  if (!alive.includes(me.uid)) {   /* knocked out earlier: find his last round */
    let last = -1; for (let i = r - 1; i >= 0; i--) if ((((st.hist || {})[i]) || []).includes(me.uid)) { last = i; break; }
    if (last < 0) return '<div class="muted">You are watching this round.</div>';
    const rows = roundRows(d, st, last), k = rows.findIndex(x => x.u === me.uid);
    return '<div style="margin-top:6px">Knocked out in ' + roundName(plan, last) + ' (finished #' + (k + 1) + ' of ' + rows.length + '). Stay and watch, or chat.</div>';
  }
  const rows = roundRows(d, st, r), k = rows.findIndex(x => x.u === me.uid), left = rows.filter(x => !x.done).length;
  if (st.status === 'done' || (d.state || {}).champ) return '';
  if (st.status === 'hitting' && mineSc.done) return '<div style="margin-top:6px"><b>' + rn + ' done:</b> ' + (mineSc.pts ?? mineSc.hr ?? 0) + ' points, #' + (k + 1) + ' of ' + rows.length + ' right now.' + (left ? ' Waiting for ' + left + ' more hitter' + (left === 1 ? '' : 's') + '.' : ' Everyone is done; the host makes the cut next.') + '</div>';
  if (r > 0 && st.status === 'hitting') return '<div style="margin-top:6px;color:var(--green)"><b>You made ' + rn + '!</b></div>';
  return '';
}

/* ---------- player cards: every hitter name opens his rating card (the cards live in the game) ---------- */
function pl(n) { return n ? '<a class="pcard" data-name="' + esc(n) + '" title="Player card">' + esc(n) + '</a>' : ''; }
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a.pcard'); if (!a) return;
  e.preventDefault(); e.stopPropagation(); openCard(a.dataset.name);
}, true);
function openCard(name) {
  /* while hitting, the game is already on screen: open the card there */
  if (playing && !SIM) { try { const w = $('game').contentWindow; if (w.__openPlayerCard) { w.__openPlayerCard(name); focusGame(); return; } } catch (e) { } }
  let m = $('mCard');
  if (!m) { m = document.createElement('div'); m.id = 'mCard'; m.className = 'modal';
    m.innerHTML = '<div style="position:relative;width:min(1100px,96vw);height:min(820px,92vh);background:#000;border:1px solid var(--line);border-radius:12px;overflow:hidden"><button id="mCardX" style="position:absolute;right:8px;top:8px;z-index:2">Close</button><div id="mCardMsg" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--dim)">Loading the player card…</div><iframe id="mCardF" title="Player card" style="width:100%;height:100%;border:0;position:relative"></iframe></div>';
    document.body.appendChild(m);
    $('mCardX').onclick = () => show('mCard', false);
    m.addEventListener('click', e => { if (e.target === m) show('mCard', false); });
  }
  show('mCard'); const f = $('mCardF');
  if (!f.getAttribute('src')) { f.style.visibility = 'hidden'; f.src = '../index.html?mp=1&card=1'; }
  const t0 = Date.now(), go = () => { let w = null; try { w = f.contentWindow; } catch (e) { }
    const ld = w && w.document && w.document.getElementById('ldBar'), busy = ld && ld.isConnected && w.getComputedStyle(ld).display !== 'none' && w.getComputedStyle(ld).opacity !== '0';
    if (busy && Date.now() - t0 > 25000) { try { ld.remove(); } catch (e) { } }   /* the game's loading screen sits on top of the card */
    if (w && w.__openPlayerCard && w.document.readyState === 'complete' && !(busy && Date.now() - t0 <= 25000)) { setTimeout(() => { try { w.__openPlayerCard(name); } catch (e) { } f.style.visibility = ''; $('mCardMsg').textContent = ''; }, 300); return; }
    if (Date.now() - t0 < 60000) setTimeout(go, 400); else $('mCardMsg').textContent = 'The player card did not load. Try again.'; };
  go();
}
