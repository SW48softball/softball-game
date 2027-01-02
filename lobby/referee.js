/* referee 2026-12-30 (DW: "The game should be running all events at this point"): the page DW's server keeps open to run events (server/referee, a headless Chromium).
   It signs in as the ordinary lobby account "Game Server", which DW made a moderator, so the database lets it take over any open or running event (no rule change).
   Every event it takes is run by the lobby's own page in a hidden frame (index.html?bg=<event>), the same way a player's browser keeps an hourly going: one set of rules, no second copy.
   Which events: referee.json, read again every minute. mode off | dw (only events DW made, never an Official but the nightly one he set up ahead) | hourly (those and the hourlies) | all. Raise "v" there after a change to this file.
   When it is gone its heartbeats stop and the players' pages step in as before (hbTick, HRK in lobby.js). It never reads whole lists: only the open and running events. */
import { initializeApp } from './fb/firebase-app.js';
import { getAuth, connectAuthEmulator, signInWithEmailAndPassword } from './fb/firebase-auth.js';
import { getDatabase, connectDatabaseEmulator, ref, get, update, onValue, query, orderByChild, equalTo, limitToLast, serverTimestamp } from './fb/firebase-database.js?v=2';
import { FIREBASE_CONFIG } from './config.js';
const Q = new URLSearchParams(location.search), EMU = Q.get('emu'), KEY = 'gameserver', MAX = 40;
const GONE = 40e3, TAKE = 3000, DEAD = 25e3, YOUNG = 40e3, RETAKE = 60e3, LOSSES = 2, TRIES = 3;
const S = window.__REF = { t: 0, name: '', mod: false, mode: 'off', taken: 0, finished: 0, lost: 0, reopened: 0, frames: [], errs: [] };
const err = (w, e) => { S.errs = [...S.errs, new Date().toISOString() + ' ' + w + ' ' + String((e && (e.code || e.message)) || e).slice(0, 120)].slice(-10); console.warn('referee', w, e); };
const app = initializeApp(FIREBASE_CONFIG), auth = getAuth(app), db = getDatabase(app);
if (EMU) { connectAuthEmulator(auth, 'http://' + EMU + ':9099', { disableWarnings: true }); connectDatabaseEmulator(db, EMU, 9000); }
let uid = '', dw = '', conf = null, off = 0; const parts = { open: {}, running: {} }, EV = {};   /* EV[eid] = what I know about one event */
const now = () => Date.now() + off;   /* EMU + mode / only / hang in the address: tests */

async function config() { try { const j = await (await fetch('referee.json?x=' + Date.now(), { cache: 'no-store' })).json(); if (conf && j.v !== conf.v) conf.stale = true; const st = conf && conf.stale; conf = { ...j, v: conf ? conf.v : j.v, stale: st }; if (EMU && Q.get('mode')) conf.mode = Q.get('mode'); S.mode = conf.mode; } catch (e) { err('config', e); } }
function mine(e) { if (!e || ['bp', 'psb'].includes(e.kind)) return false; const m = conf && conf.mode;
  if (m === 'all') return true; if (m !== 'dw' && m !== 'hourly') return false; return e.hourly ? m === 'hourly' : !!dw && e.by === dw && (!e.official || !!e.nt); }
function watchHb(eid, x) { if (!x.un) x.un = onValue(ref(db, 'eventData/' + eid + '/hb'), s => { x.hb = s.val() || 0; }, () => { }); }
function closeFrame(x) { if (x.fr) x.fr.remove(); x.fr = null; }
function forget(eid) { const x = EV[eid]; if (!x) return; closeFrame(x); if (x.un) x.un(); delete EV[eid]; }
function openFrame(eid, x) { closeFrame(x); const f = document.createElement('iframe'); f.style.display = 'none'; f.src = 'index.html?bg=' + encodeURIComponent(eid) + (EMU ? '&emu=' + encodeURIComponent(EMU) : '') + '&r=' + Date.now(); if (EMU && Q.get('hang') && !S.reopened) f.src = 'about:blank'; document.body.appendChild(f); x.fr = f; x.frAt = Date.now(); }
async function take(eid, e, x) { await update(ref(db, 'events/' + eid), { host: uid, hostName: S.name, ...(!e.hourly && !e.byName && e.by && e.by === e.host && e.hostName ? { byName: e.hostName } : {}) });
  await update(ref(db, 'eventData/' + eid), { hb: serverTimestamp(), 'config/autoHost': true, ['ran/' + Math.round(now())]: 'Game Server | took over' }); S.taken++; x.had = true; x.lostAt = 0; }

async function one(eid, e) { const x = EV[eid] = EV[eid] || { at: Date.now(), hb: null, losses: 0, tries: 0 };
  if (x.busy) return; x.busy = true;
  try {
    if (e.host === uid) { x.had = true; watchHb(eid, x);
      if (x.quit) return;
      if (!x.fr) { if (Object.values(EV).filter(v => v.fr).length < MAX) openFrame(eid, x); return; }
      /* its page has stopped beating (it hangs, or it gave a round up): a fresh page, three times at most, then a player's page may have it */
      if (x.hb && now() - x.hb > DEAD && Date.now() - x.frAt > YOUNG) { if (++x.tries > TRIES) { x.quit = true; closeFrame(x); err('left to the players', eid); await update(ref(db, 'eventData/' + eid), { hb: Math.round(now() - 50e3) }); return; } S.reopened++; openFrame(eid, x); }
      return; }
    if (x.had) { x.had = false; x.lostAt = Date.now(); x.losses++; S.lost++; closeFrame(x); }   /* a moderator took it over, or a player's page stepped in */
    if (!S.mod || x.quit || x.losses > LOSSES || (x.lostAt && Date.now() - x.lostAt < RETAKE) || Date.now() - x.at < TAKE) return;
    /* nightly 2027-01-01: DW's events made ahead (e.nt). The hidden page is ready 45 s before; at the start time the server takes it and starts it, unless DW is on its page himself (then his page does, 25 s at most) */
    if (e.nt && e.status === 'open') { if (now() < +e.startAt - 45e3 || !(await allowed(eid, x))) return; if (!x.fr) openFrame(eid, x);
      if (now() < +e.startAt || (now() < +e.startAt + 25e3 && (await get(ref(db, 'presence/' + e.by + '/ev'))).val() === eid)) return; await take(eid, e, x); return; }
    if (e.nt && e.official) { watchHb(eid, x); if (!x.hb || now() - x.hb < GONE) return; }   /* an Official DW started himself stays his while his page is there */
    if (now() - (e.created || 0) < 8000) return;   /* its maker is still writing the settings */
    if (e.status === 'open' && !e.hourly) {   /* before the start the maker has it. Only when he is gone the hidden page does the countdown everybody sees and starts it (hsTake) */
      if (e.official || (+e.startAt && now() < +e.startAt)) return; watchHb(eid, x);
      if (!x.hb || now() - x.hb < GONE) { closeFrame(x); return; }
      if (!x.fr && now() - x.hb < 600e3 && await allowed(eid, x)) openFrame(eid, x); return; }
    if (!(await allowed(eid, x))) return;
    await take(eid, e, x);
  } catch (r) { err('event ' + eid, r); x.at = Date.now() + 5000; } finally { x.busy = false; } }
/* not: a moderator took it over by hand, a league (only its owner may save the standings yet), an event whose settings are not saved yet */
async function allowed(eid, x) { if (Date.now() < (x.noTill || 0)) return false; const c = (await get(ref(db, 'eventData/' + eid + '/config'))).val(), yes = !!c && !c.modTook && !c.league && !c.mac; x.noTill = yes ? 0 : Date.now() + (c ? 60e3 : 5e3); return yes; }   /* a no is remembered for a minute: one small read, not one a second */

function tick() { S.t = Date.now(); if (!uid || !conf) return; const all = { ...parts.open, ...parts.running };
  for (const [eid, e] of Object.entries(all)) { if (EMU && Q.get('only') && !eid.includes(Q.get('only'))) continue; if (now() - (e.created || 0) > (e.status === 'open' ? 36 : 6) * 3600e3) continue; if (mine(e) || (e.host === uid && conf.mode !== 'off')) one(eid, e); else if (EV[eid]) forget(eid); }
  for (const [eid, x] of Object.entries(EV)) if (!all[eid]) { x.end = x.end || Date.now(); if (!x.fr) forget(eid); else if (Date.now() - x.end > 60e3) { S.finished++; forget(eid); } } else x.end = 0;   /* results and ratings are saved within a minute */
  S.frames = Object.keys(EV).filter(k => EV[k].fr); if (conf.stale && !S.frames.length) location.reload(); }

(async () => { let c = null; for (;;) { try { c = c || await window.refCred(); await signInWithEmailAndPassword(auth, c.email, c.pw); break; } catch (e) { err('sign-in', e); await new Promise(r => setTimeout(r, 10e3)); S.t = Date.now(); } }
  const u = auth.currentUser.uid; S.name = (await get(ref(db, 'users/' + u + '/name'))).val() || '';
  if (S.name.toLowerCase().replace(/[^a-z0-9]/g, '') !== KEY) { err('name', 'this account is not ' + KEY); return; }
  dw = (await get(ref(db, 'usernames/dw'))).val() || ''; onValue(ref(db, '.info/serverTimeOffset'), s => { off = s.val() || 0; }); onValue(ref(db, 'mods/' + KEY), s => { S.mod = s.val() === true; });
  for (const k of ['open', 'running']) await new Promise(ok => onValue(query(ref(db, 'events'), orderByChild('status'), equalTo(k), limitToLast(80)), s => { parts[k] = s.val() || {}; ok(); }, e => { err('events', e); ok(); }));
  await config(); setInterval(config, 60e3); uid = u; })().catch(e => err('start', e));
setInterval(tick, 1000);
