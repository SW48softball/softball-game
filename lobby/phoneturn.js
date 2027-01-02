/* DW 2026-12-14: phones and iPads. The lobby and the game together are too big for one iPhone tab, so on phones a turn runs with the
   game as the whole page (index.html?...&mp=1&mpTop=1). The game loads this file at the end of the page. It does what the lobby does
   for a turn in its game frame: posts the score row every 0.5 s under the same rules, skips warm-ups, ends the turn after 5 minutes,
   and goes back to the lobby when the turn is done or the player clicks Close game.
   The turn details come from sessionStorage sbPhTurn, written by the lobby just before it opened the game. */
(function () {
  if (window.__phTurnOn) return; window.__phTurnOn = true; window.__phTurnOwnsExit = true;
  let ready = null, lastRow = null;   /* declared first: Close game during Hit Now used them before they existed */
  /* DW 12-14: Close game did nothing on his iPhone: the phone layout turns taps off for the whole top bar (header pointer-events none), so turn them back on for this button. */
  try { const st = document.createElement('style'); st.textContent = '#exitBtn{pointer-events:auto!important}'; (document.head || document.documentElement).appendChild(st); } catch (e) { }
  let T = null; try { T = JSON.parse(sessionStorage.getItem('sbPhTurn') || 'null'); } catch (e) { }
  const Q = new URLSearchParams(location.search), emu = Q.get('emu');
  /* DW 12-19 (Chris Howe's loop): leave the reason for the lobby, which stops re-opening a turn that keeps coming back */
  const back = (extra, why) => { try { localStorage.setItem('sbPhWhy', JSON.stringify({ why: why || 'done', k: (T && T.key) || '', at: Date.now() })); } catch (e) { } try { sessionStorage.removeItem('sbPhTurn'); } catch (e) { }
    let u = 'lobby/?phone=1' + (T && T.eid ? '&event=' + encodeURIComponent(T.eid) : '') + (emu ? '&emu=' + encodeURIComponent(emu) : '') + (extra || '');
    location.replace(u); };
  /* Close game / Exit: we own the way back (capture phase, before the game's own handler) */
  /* lastclose 2026-12-30 (house8199: "Lag in hitoff"; Johnny27, Dboothe22): Close game pressed as the last ball came down left the turn saved as "not finished", and the others waited minutes until it was
     forfeited. If his last pitch is in the air or just counted, the way back waits for it (9 s at most) and saves the turn as finished. A homer that earns a bonus pitch closes as before. Same as closeTurn in lobby.js. */
  let closing = false, closeEnd = false;
  const lastP = () => { try { if (T.hitnow || (window.__wuLive && window.__wuLive())) return ''; const D = window.__DB, s = D && D.on && D.st; if (!s || !s.list || !s.list[0]) return ''; if (s.over) return 'end';
    const p = s.list.find(q => q.name === T.hitter) || s.list[0], L = window.__dbLim(s, p), air = !!window.__pitchLive(); return (p.sw | 0) >= L ? (air ? 'air' : 'end') : air && (p.sw | 0) >= L - 1 ? 'air' : ''; } catch (e) { return ''; } };
  async function lastOut() { if (!T || !T.key || T.hitnow || T.mac) return false; const nap = ms => new Promise(r => setTimeout(r, ms)), t = Date.now(); let b = null, end = 0;
    try { while (Date.now() - t < 9000) { if (done) { if (savedDone) return true; } else { const k = lastP(); if (!k) { if (b) await nap(1100); return false; }   /* a bonus pitch: the board gets this one first */
         if (k === 'end') { end = end || Date.now(); if (Date.now() - end > 500) closeEnd = true; } }   /* half a second: the feet of a homer are added a little later */
        if (!b) { b = document.createElement('div'); b.id = 'phClosing'; b.textContent = 'Saving your last pitch...'; b.style.cssText = 'position:fixed;left:50%;top:30%;transform:translateX(-50%);z-index:2147483000;background:#0d1a28;color:#fff;font:800 18px system-ui,sans-serif;padding:14px 20px;border-radius:12px;text-align:center;max-width:90vw'; document.body.appendChild(b); }
        await nap(100); } } catch (e) { console.warn('lastclose', e); }
    return savedDone; }
  const onClose = e => { e.preventDefault(); e.stopImmediatePropagation(); if (closing) return; closing = true;
    if (T && T.key && !T.hitnow) { try { sessionStorage.setItem('sbPhDismiss', T.key); } catch (e2) { } }
    try { localStorage.removeItem('sbLobbyRound'); } catch (e2) { }
    lastOut().then(fin => fin ? back('', 'done') : Promise.race([flush(), new Promise(r => setTimeout(r, 8000))]).finally(() => back('', 'close'))); };   /* connlimit: Close game never waits for good on a dead connection */
  document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('#exitBtn,#closeGame,#btnHome'); if (b) onClose(e); }, true);
  /* on phones the game's touch code cancels the click after a tap, so a finger lifting on Close game also counts */
  addEventListener('pointerup', e => { const b = e.target && e.target.closest && e.target.closest('#exitBtn'); if (b) onClose(e); }, true);
  addEventListener('message', e => { if (e.data && e.data.sbCloseGame) onClose({ preventDefault() { }, stopImmediatePropagation() { } }); });
  if (!T) { back('', 'noT'); return; }   /* no turn handed over (stale link or Home Screen icon): back to the lobby */
  /* DW 2026-12-17 step counter: game loaded / first swing; the lobby saves them when the player is back */
  { /* 12-17: save each step at once too (a phone that never comes back to the lobby still counts) */
    let fbW = null; const fbGet = () => fbW || (fbW = (async () => { const v = '?v=' + (Q.get('ptv') || '1');
      await import('./live-relay.js?v=3').catch(() => { });   /* liverelay: before the Firebase library */
      const A = await import('./fb/firebase-app.js'), Au = await import('./fb/firebase-auth.js'), D = await import('./fb/firebase-database.js?v=2'), C = await import('./config.js' + v), SI = await import('./signin.js?v=1');
      const app = (A.getApps().length ? A.getApp() : A.initializeApp(C.FIREBASE_CONFIG)), auth = SI.openAuth(app), d = D.getDatabase(app);
      if (emu && !window.__phEmuOn) { window.__phEmuOn = 1; try { Au.connectAuthEmulator(auth, 'http://' + emu + ':9099', { disableWarnings: true }); D.connectDatabaseEmulator(d, emu, 9000); } catch (e) { } }
      await new Promise(res => { const un = Au.onAuthStateChanged(auth, u => { if (u) { un(); res(u); } }); setTimeout(res, 15000); });
      return { D, d, uid: auth.currentUser && auth.currentUser.uid }; })());
    const dev = 'phone' + (/FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger/i.test(navigator.userAgent || '') ? '-fb' : '');
    const mark = k => { try { const P = JSON.parse(localStorage.getItem('sbStepPend') || '{}'); if (P[k] || localStorage.getItem('sbStepSent_' + k)) return; P[k] = Date.now(); localStorage.setItem('sbStepPend', JSON.stringify(P));
        fbGet().then(F => { if (!F.uid || localStorage.getItem('sbStep_' + F.uid + '_' + k)) return; return F.D.update(F.D.ref(F.d, 'users/' + F.uid + '/timing/steps'), { [k]: P[k], dev }).then(() => { localStorage.setItem('sbStep_' + F.uid + '_' + k, '1'); }); }).catch(() => { }); } catch (e) { } };
    const si = setInterval(() => { try { const Db = window.__DB; if (Db && Db.on && Db.st && Db.st.list && Db.st.list[0]) { mark('ld'); if (Db.st.list.some(q => (q.sw | 0) > 0)) { mark('sw'); clearInterval(si); } } } catch (e) { } }, 1000); }
  if (T.hitnow) return;   /* Hit Now: no scores, just the way back */

  /* the game's derby end card and "The Home Run Derby Champion is ..." call are not the event's result */
  try { const st = document.createElement('style'); st.textContent = '#teamPick.home:has(.dbChamp){display:none!important}'; document.head.appendChild(st);
    const ss = window.speechSynthesis; if (ss) { const sp = ss.speak.bind(ss); ss.speak = u => { if (/Home Run Derby Champion|wins the team Home Run Derby/i.test(String((u && u.text) || ''))) return; return sp(u); }; } } catch (e) { }

  const MAC = 'Mike Macenko'; let maxSwT = 0, xAt = 0, xSw = -1, oAt = 0, oN = -1, airAt = 0, upAt = 0; const TM = () => { const P = (T && T.pitches) || 8, ex = T && T.extra ? Math.max(0, (T.base ? T.base.sw | 0 : 0) + maxSwT + 1 - P) : 0; return Math.max(60e3, Math.ceil(P * 18750 / 5000) * 5000) + 60e3 + ex * 20e3; }, TL = () => T.daily ? Infinity : !t0 ? TM() : Math.max(TM() - (Date.now() - t0), xAt ? 90e3 - (Date.now() - xAt) : 0, T.outs && oAt ? 90e3 - (Date.now() - oAt) : 0);   /* outsclock 2026-12-30: 10 Outs never runs out of time while he keeps swinging, same as lobby.js */   /* dcresume 2026-12-28 (spoono): no clock in the Daily Challenge. Nobody waits for him, computers never had one, and at 7:15 it ended the shot for good, pauses and phone calls included */   /* bonusclock 2026-12-24 (DW): at least 90 s after every swing from his last pitch on, same as lobby.js */   /* DW 12-18: +1 minute on every round; 20 s per extra swing */   /* DW 2026-12-18: extra pitches from a last-ball homer get clock time too */   /* DW 2026-12-17: 18.75 s a pitch (8 = 2:30), at least 1 minute */   /* DW 2026-12-16: hit-off turns are 1 minute */
  /* opplive 2026-12-28 (Dboothe22: the opponent's numbers don't show on a phone; DW: as little space as possible): head to head, js/phone-ui.js draws window.__phOpp as one thin line on the score box.
     Only that one hitter's score line is listened to (about 0.2 KB each time he swings), never the round's. Forfeit = same mark as gfIs in lobby.js. */
  let opRow = {};
  function oppDraw() { const o = T.opp; if (!o) return; const x = opRow, sw = x.sw | 0, hr = x.hr | 0, t = o.T; let lab = 'LEFT', left = Math.max(0, ((T.pitches | 0) || 8) - sw);
    if (t && t.o) { lab = 'OUTS LEFT'; left = Math.max(0, t.o - Math.max(0, sw - hr)); } else if (t) { lab = 'PITCHES'; left = sw; }
    const key = String(T.round).replace(/e.*$/, ''), out = !x.done && stNow && stNow.gf && stNow.gf[o.u] === key + '~2' && !/e/.test(String(T.round));
    window.__phOpp = { n: o.n, hr, pts: x.pts ?? hr, ft: o.ft ? Math.round(o.ft === 'far' ? Math.max(x.far | 0, x.long | 0) : x.hd || 0) : null, lab, left, end: x.done ? 'DONE' : out ? 'FORFEIT' : '' }; }
  function oppWatch() { if (!T.opp || !T.opp.u || !T.eid || T.mac) return; oppDraw(); M.onValue(M.ref(db, 'eventData/' + T.eid + '/scores/' + T.round + '/' + T.opp.u), s => { opRow = s.val() || {}; oppDraw(); }, () => { }); }
  let stNow = null, FLM = null;   /* FLM: flow.js (a bracket where every game starts by itself): stNow is then this turn's own game, as a round */
  /* clinch 2026-12-24 (DW): same as lbClinch in lobby.js. The round's scores are only watched from the pitch before his last one on. */
  let clS = null, clFn = null, clOn = false;
  /* noshow 2026-12-30 (DW), same as lbFF in lobby.js: the opponent never started. His one score line is already listened to (oppWatch); the round's scores only from here on */
  window.__lbFF = () => { try { const o = T.opp && T.opp.u; if (!o || !stNow || !stNow.cp || stNow.cp.kind === 'rr' || done || T.mac || !/^\d+$/.test(String(T.round))) return false;
    if ((opRow.pts ?? opRow.hr ?? 0) || !(opRow.ns || (!(opRow.sw | 0) && stNow.gf && stNow.gf[o] === T.round + '~2'))) return false; clinchWatch(); return !!(clFn && clS); } catch (e) { return false; } };
  function clinchWatch() { if (clOn || !db || !M) return; clOn = true; import('./clinch.js?v=2').then(m => { clFn = m.clinched; }).catch(() => { }); M.onValue(M.ref(db, 'eventData/' + T.eid + '/scores/' + T.round), x => { clS = x.val() || {}; }, () => { }); }
  window.__lbClinch = p => { try { if (!clFn || !clS || !stNow || done || T.mac || !T.eid) return ''; const B = T.base || {};
    return clFn({ state: stNow, scores: { [T.round]: clS } }, T.round, T.slot, { pts: (B.pts | 0) + (p.pts != null ? p.pts | 0 : p.hr | 0), hr: (B.hr | 0) + (p.hr | 0), long: Math.max(B.long | 0, p.long | 0) }); } catch (e) { return ''; } };
  let noStart = 0, db = null, M = null, last = '', maxSw = 0, best = null, t0 = 0, seen1 = 0, done = false;
  /* connlimit 2026-12-26 (Cody Johnson, KeithMurrayLA: "Game froze after my round and didn't count my home runs"): the database can refuse a phone's new connection
     (too many at once). Every write then waited for good: no score, "left", forfeited, and the page never went back to the lobby. While there is no live connection
     the score goes by a plain web request, which needs no open connection. */
  let conn = false, auN = null, dbUrl = '', webN = 0, savedDone = false;
  const slp = ms => new Promise(r => setTimeout(r, ms));
  async function web(path, val, method) { const c = new AbortController(), t = setTimeout(() => c.abort(), 7000);
    try { const u = new URL(dbUrl), tok = await auN.currentUser.getIdToken(); u.pathname = '/' + path.split('/').map(encodeURIComponent).join('/') + '.json'; u.searchParams.set('auth', tok);
      const r = await fetch(u, { method, signal: c.signal, cache: 'no-store', ...(val === undefined ? {} : { body: JSON.stringify(val) }) }); if (!r.ok) throw new Error('web ' + r.status); return await r.json(); } finally { clearTimeout(t); } }
  /* one score write: over the live connection when there is one, else by web request. A write that was still waiting when a web request got through is old news: its refusal means nothing. */
  /* savehang 2026-12-30 (KC13: "Once my round is over it tells me to stay on screen so score can be saved. I end up restarting the game"): the line to the scores can be dead while the phone still thinks it
     is open. The finished score then waited for an answer that never came, up to a minute. After 2.5 s without an answer it also goes by a plain web request; whichever gets through first counts. */
  function putDone(path, val, patch) { return new Promise((ok, no) => { const t = Date.now(); let bad = 0, err = null, tried = false; const yes = () => { if (!savedDone && Date.now() - t > 2500 && window.__pgLog) window.__pgLog('save', (Date.now() - t) / 1000, 'game'); savedDone = true; ok(); };
      const fail = e => { err = err || e; if (savedDone) return ok(); if (++bad > 1) no(err); };
      const viaWeb = () => { if (tried || savedDone) return; tried = true; Promise.race([web(path, val, patch ? 'PATCH' : 'PUT'), slp(9000).then(() => { throw new Error('web slow'); })]).then(() => { webN++; yes(); }, async e => {
        if (/web 40[13]/.test(e.message)) { const x = await web(path, undefined, 'GET').catch(() => null); if (x && x.done) return yes(); } fail(e); }); };   /* refused because it is saved already */
      (patch ? M.update : M.set)(M.ref(db, path), val).then(yes, e => { fail(e); viaWeb(); }); setTimeout(viaWeb, 2500); }); }
  async function put(path, val, patch) { const isDone = !!val.done;
    if (conn && isDone) return putDone(path, val, patch);
    if (conn) { const n = webN; try { await (patch ? M.update : M.set)(M.ref(db, path), val); } catch (e) { if (savedDone || webN !== n) return; throw e; } if (isDone) savedDone = true; return; }
    try { await web(path, val, patch ? 'PATCH' : 'PUT'); webN++; if (isDone) savedDone = true; }
    catch (e) { if (isDone && /web 40[13]/.test(e.message)) { const x = await web(path, undefined, 'GET').catch(() => null); if (x && x.done) { savedDone = true; return; } } await slp(2000); throw e; } }
  const fitRow = r => { r.hr = Math.min(r.hr | 0, r.sw | 0); r.pts = Math.min(r.pts | 0, (r.sw | 0) * 10); r.long = r.hr ? Math.min(r.long | 0, 800) : 0; r.hd = Math.min(r.hd | 0, r.hr * 800); if (r.mb != null) r.mb = Math.min(r.mb | 0, r.hr); if (r.ct != null) r.ct = Math.min(r.ct | 0, r.hr); if (r.far != null) r.far = Math.min(r.far | 0, 800); return r; };
  ready = (async () => {
    const v = '?v=' + (Q.get('ptv') || '1');
    await import('./live-relay.js?v=3').catch(() => { });   /* liverelay: before the Firebase library */
    const A = await import('./fb/firebase-app.js'), Au = await import('./fb/firebase-auth.js'), D = await import('./fb/firebase-database.js?v=2'), C = await import('./config.js' + v), SI = await import('./signin.js?v=1');
    const app = (A.getApps().length ? A.getApp() : A.initializeApp(C.FIREBASE_CONFIG)), auth = SI.openAuth(app); auN = auth; db = D.getDatabase(app); M = D; dbUrl = emu ? 'http://' + emu + ':9000/?ns=demo-derby-default-rtdb' : C.FIREBASE_CONFIG.databaseURL;
    if (emu && !window.__phEmuOn) { window.__phEmuOn = 1; Au.connectAuthEmulator(auth, 'http://' + emu + ':9099', { disableWarnings: true }); D.connectDatabaseEmulator(db, emu, 9000); }
    M.onValue(M.ref(db, '.info/connected'), x => { conn = !!x.val(); });   /* connlimit */
    await new Promise(res => { const un = Au.onAuthStateChanged(auth, u => { if (u) { un(); res(u); } }); setTimeout(res, 15000); });
    if (!auth.currentUser) throw new Error('not signed in'); window.__ptUid = auth.currentUser.uid; oppWatch();
    /* DW 2026-12-16: a host hitting on a phone still keeps the event alive (heartbeat; only the host may write it, so others just fail quietly) */
    /* DW 2026-12-18 (Mn Omega 12 hit a whole round after the host had already moved on): watch the event; if this turn is no longer the live one,
       stop, save what he has and tell him */
    if (T && T.eid && !T.mac) FLM = await import('./flow.js?v=2').catch(() => null);
    if (T && T.eid && !T.mac) M.onValue(M.ref(db, 'eventData/' + T.eid + '/state'), snap => { const raw = snap.val(), st = FLM && raw ? FLM.turnView(raw, T.round, T.slot) : raw; stNow = st; oppDraw(); if (T.fh && FLM) flowPhone(raw); if (!st || done) return;
      /* startwait 2026-12-29 (Horton): only the bracket drawn before the start is there (state.preCp), no round yet. That is not "your turn is over": it saved him as finished with 0.
         The start may still be on its way; after 15 s without it he goes back to the event page and nothing is saved. */
      if (!st.status) { if (!noStart) noStart = setTimeout(() => { if (done) return; done = true; last = ''; lastRow = null; try { localStorage.removeItem('sbLobbyRound'); } catch (e) { } M.remove(M.ref(db, 'eventData/' + T.eid + '/scores/' + T.round + '/' + T.slot)).catch(() => { }).then(() => back('', 'notStarted')); }, 15000); return; }
      clearTimeout(noStart); noStart = 0;
      const em = /^(\d+)e(\d+)_(\d+)$/.exec(String(T.round)); let live;
      if (em) { const e = (st.eh || {})[em[2]]; live = st.status === 'hitting' && !st.tb && String(st.round) === em[1] && !!e && e.w == null && String(e.lv) === em[3]; }
      else live = st.status === 'hitting' && String(st.tb ? st.round + 't' + st.tb.level : st.round) === String(T.round);
      if (live) return; done = true;
      try { const b = document.createElement('div'); b.textContent = 'The host ended this round. Your score so far counts. Back to the event...'; b.style.cssText = 'position:fixed;left:50%;top:30%;transform:translateX(-50%);z-index:2147483000;background:#7a1420;color:#fff;font:800 20px system-ui,sans-serif;padding:16px 22px;border-radius:12px;text-align:center;max-width:90vw'; document.body.appendChild(b); } catch (e) { }
      const r0 = lastRow ? { ...lastRow } : null; last = ''; lastRow = null;
      const save = r0 && !r0.done && (r0.sw | 0) > 0 ? M.set(M.ref(db, 'eventData/' + T.eid + '/scores/' + T.round + '/' + T.slot), (T.slot === 'MACENKO' ? { ...r0, done: true } : { ...r0, done: true, name: T.name, ...(swList() ? { sl: swList() } : {}) })).catch(() => { }) : Promise.resolve();
      save.then(() => { try { localStorage.removeItem('sbLobbyRound'); } catch (e) { } setTimeout(() => back('', 'notLive'), 3500); }); });
    /* fix 12-18: a phone hitter is on this page, not the lobby page, so the host saw him as "left" and forfeited him. Show him in the event while he hits. */
    /* stayhere 2026-12-23 (mbaker84: "I will be in the middle of a game ... and it will say I left"): that was written once. The lobby page he came from drops off
       a little later, or his signal blips, and the database then removes the same line; nothing put it back, so the host forfeited a phone hitter who was still
       swinging. Now it goes back whenever it is missing. */
    if (T && T.eid && !T.mac) { const uid = auth.currentUser.uid, pr = M.ref(db, 'presence/' + uid);
      const here = nm => { M.onDisconnect(pr).remove().catch(() => { }); return M.set(pr, { name: nm, t: M.serverTimestamp(), ev: T.eid, h: 't' }).catch(e => console.warn('phpres', e)); };
      const start = n => M.get(M.ref(db, 'eventData/' + T.eid + '/players/' + uid + '/name')).then(x => { const nm = x.val(); if (!nm) return; let t = 0; here(nm);
        M.onValue(M.ref(db, '.info/connected'), c => { if (c.val() && !closing) M.onDisconnect(pr).remove().catch(() => { }); });   /* liveppl 2027-01-02: on every new line, or his row stays after he left (lobby.js) */
        M.onValue(pr, s => { clearTimeout(t); if (!s.exists() && !closing) t = setTimeout(() => here(nm), 500); }); }).catch(e => { console.warn('phpres', e); if (n < 5) setTimeout(() => start(n + 1), 3000); });
      start(0); }
    if (T && T.eid) { let over = 0, off = 0; M.onValue(M.ref(db, '.info/serverTimeOffset'), x => { off = x.val() || 0; }); const hb = () => { try { if (done && ++over > 3) return;   /* roundstuck: a game page left open after the turn must not keep the event for itself */ if (flowStuck()) return; M.update(M.ref(db, 'eventData/' + T.eid), { hb: M.serverTimestamp() })
      .then(() => M.onDisconnect(M.ref(db, 'eventData/' + T.eid + '/hb')).set(Math.round(Date.now() + off - 46e3))).catch(() => { }); } catch (e) { } };   /* hostleft: only the host's page gets this far, see lobby.js */ hb(); setInterval(hb, 15000); }
  })().catch(e => { console.warn('phoneturn', e); if (!T.hitnow && /not signed in/.test(String(e && e.message))) { done = true; try { localStorage.removeItem('sbLobbyRound'); } catch (e2) { } back('&phErr=1', 'auth'); } });
  /* flow 2026-12-28 (DW: every game of a bracket that can be played starts by itself): the host's lobby page starts them, and on a phone that page is closed while the host hits.
     So the other games don't wait for the host's own turn, the game page does the same job meanwhile (flow.js, FL.flowHost). It never forfeits anyone for leaving
     (it can't see who is here) and never finishes the event: his lobby page does that when he is back. It listens only to the scores of the games being played now. */
  const FP = { raw: null, sc: {}, on: {}, seen: {}, run: null, due: null, k: '', at: 0, rest: 0, off: () => 0 };
  /* flowstuck 2026-12-30, same as in lobby.js: something has to be saved and nothing moves for 25 s: this page lets go of the event for a minute, so another one can step in */
  function flowStuck() { let due = false; try { due = !!(FP.due && FP.due()); } catch (e) { due = true; } const n = Date.now(), k = String((FP.raw || {}).t); if (!due) { FP.k = ''; FP.rest = 0; return false; }
    if (k !== FP.k) { FP.k = k; FP.at = n; FP.rest = 0; return false; } if (FP.rest) { if (n < FP.rest) return true; FP.rest = 0; FP.at = n; return false; } if (n - FP.at < 25e3) return false;
    FP.rest = n + 60e3; console.warn('the bracket does not move on this page: given up'); M.update(M.ref(db, 'eventData/' + T.eid), { hb: Math.round(n + FP.off() - 50e3) }).catch(() => { }); return true; }
  function flowPhone(raw) { FP.raw = raw; if (!FLM.isFlow(raw)) return; const want = new Set(); for (const m of FLM.openGames(raw, raw.cp)) { want.add(String(m.wv)); const e = (raw.eh || {})[m.id]; if (e) want.add(FLM.ehKey(m, e)); }
    for (const k of want) if (!FP.on[k]) FP.on[k] = M.onValue(M.ref(db, 'eventData/' + T.eid + '/scores/' + k), x => { FP.sc[k] = x.val() || {}; for (const u in FP.sc[k]) { const id = k + '/' + u, sw = FP.sc[k][u].sw | 0; if (!FP.seen[id] || FP.seen[id].sw !== sw) FP.seen[id] = { sw, at: Date.now() }; } }, () => { });
    for (const k in FP.on) if (!want.has(k)) { FP.on[k](); delete FP.on[k]; delete FP.sc[k]; }
    if (FP.run) return; let off = 0; M.onValue(M.ref(db, '.info/serverTimeOffset'), x => { off = x.val() || 0; });
    const h = T.fh, P = q => q ? q.pts ?? q.hr ?? 0 : 0, swung = (k, u, ms) => { const s = FP.seen[k + '/' + u]; return !!s && Date.now() - s.at < ms; };
    const rules = () => ({ now: Date.now() + off, TS: M.serverTimestamp(), auto: h.auto, max: (v, e) => e ? e.big ? h.big : h.h[e.lv > 1 ? 1 : 0] : h.r, out: (v, u) => { const x = (FP.sc[String(v.round)] || {})[u]; return u !== T.slot && !(x && (x.done || x.sw | 0)) && Date.now() + off - v.t > (x ? 210e3 : 150e3); },   /* noshow: only somebody who never started, see nsLate in lobby.js */
     
      bonus: (k, u, n) => { const x = (FP.sc[k] || {})[u] || {}; return !x.done && ((h.o && /^\d+$/.test(k)) || (!!T.extra && (x.sw | 0) >= n - 1)) && swung(k, u, 110e3); },
      hitting: v => { const k = String(v.round), late = Date.now() + off - v.t - h.r; return (h.o || late < 600e3) && v.alive.some(u => !((FP.sc[k] || {})[u] || {}).done && swung(k, u, late > 0 && (T.extra || h.o) ? 110e3 : 60e3)); },
      win: (v, cp, m, ms, k) => { const t = v.round + '~2', gf = v.gf || {}, sc = FP.sc[k || String(v.round)] || {}, a = sc[m.A] || {}, b = sc[m.B] || {}, ga = !!a.ns || (gf[m.A] === t && !a.done), gb = !!b.ns || (gf[m.B] === t && !b.done); if (!ga && !gb) return null;
        if (P(a) !== P(b) && FLM.isTitle(cp, m)) return (P(a) > P(b) ? ga && !gb && !b.done : gb && !ga && !a.done) ? null : { w: P(a) > P(b) ? 0 : 1, ff: (P(a) > P(b) ? ga : gb) ? 1 : null };
        if (ga !== gb) return { w: ga ? 1 : 0, ff: 1 }; if (cp.kind === 'rr') return { w: 0, ff: 3 }; return { w: P(a) !== P(b) ? P(a) > P(b) ? 0 : 1 : cp.seeds.indexOf(m.A) < cp.seeds.indexOf(m.B) ? 0 : 1, ff: 2 }; } });
    const ready = () => FP.raw && FLM.openGames(FP.raw, FP.raw.cp).every(m => { const e = (FP.raw.eh || {})[m.id]; return FP.sc[String(m.wv)] && (!e || FP.sc[FLM.ehKey(m, e)]); });   /* never decide on scores that have not arrived */
    const step = d => { const r = FLM.flowStep(d, rules()); return r && r.done ? null : r; }; FP.off = () => off; FP.due = () => !!FP.raw && FLM.isFlow(FP.raw) && (!ready() || !!step({ state: FP.raw, scores: FP.sc }));
    FP.run = FLM.flowHost({ M, db, eid: T.eid, raw: () => ready() ? { state: FP.raw, scores: FP.sc } : null, step, sure: async () => true, champ: () => '' });
    setInterval(() => { if (conn) FP.run(); }, 1000); }
  /* phwatch 2026-12-26 (Judd2021: "clicking the option to view another hitter ... just pops up black"): the host's and moderators' Watch box plays the pitches the hitter's
     page sends to rp/<event>/<slot>. Only the lobby page sent them, and on phones that page is closed during a turn, so nobody hitting on a phone could be watched.
     Same records as rpSendTick in lobby.js; T.rpls = the game settings the lobby picked for this turn. A failed send never touches the turn. */
  if (T.eid && T.slot && T.rpls) { let i = 0, on = false; const path = 'rp/' + T.eid + '/' + T.slot;
    setInterval(() => { try { const L = window.__RPLOG; if (!db || !window.__ptUid || !L) return;
      if (!on) { on = true; M.remove(M.ref(db, path)).catch(() => { }); M.set(M.ref(db, path + '/~on'), { k: T.key, at: M.serverTimestamp() }).catch(() => { }); }
      while (i < L.length) { const r = L[i++]; M.push(M.ref(db, path), { j: JSON.stringify(r), k: T.key, ls: T.rpls, at: M.serverTimestamp() }).catch(() => { }); } } catch (e) { } }, 500); }
  /* swinglog 2026-12-21 (DW): the nightly 9 PM Official keeps every swing; sent once with the finished score (see lobby.js swList) */
  let swPre = null, swLast = ''; const swId = Math.random();   /* swId: never read this page's own list back as the earlier part */
  const swMore = (w, now) => { try { return (w.__DB.st.list[0].sw | 0) > (now ? now.split(';').length : 0); } catch (e) { return false; } };   /* the page reloaded mid-turn and the game picked its turn back up: more swings counted than listed */
  function swList() { if (!T.swl) return ''; const k = T.eid + '/' + T.round + '/' + T.slot; let now = ''; try { now = (window.__swStr && window.__swStr()) || ''; } catch (e) { }
    if (!swPre && ((T.base && (T.base.sw | 0)) || swMore(window, now))) { swPre = ''; try { const o = JSON.parse(localStorage.getItem('sbSwL') || 'null'); if (o && o.k === k && o.id !== swId) swPre = o.s || ''; } catch (e) { } }
    const s = [swPre, now].filter(Boolean).join(';'); if (now && s !== swLast) { swLast = s; try { localStorage.setItem('sbSwL', JSON.stringify({ k, s, id: swId })); } catch (e) { } }
    return s; }
  let hlP = null, lastRaw = null, seatP = null;
  /* DW 2026-12-22: each home run's distance, for ties. The game counts the homer first and adds its feet 0.3 s later, so feet are matched when they arrive
     (before, one homer was saved as 0 and the next as two added together: 987). n = homers with feet matched. Same code in lobby.js. */
  const hlAdd = (H, row) => { const hr = row.hr | 0, hd = row.hd | 0, k = hr - H.n, d = hd - H.hd;
    if (k > 0 && d > 0) { for (let i = 0; i < k; i++) H.l.push(Math.round(d / k)); H.n = hr; H.hd = hd; }
    if (H.l.length) row.hl = H.l.slice().sort((x, y) => y - x).slice(0, 40).join(','); };
  function post(row) { lastRaw = row;
    row = fitRow({ ...row }); if (row.mac) row.mac = fitRow({ ...row.mac });
    const B = T.base, tl = row.tl, ph = row.ph, far = row.far; if (B) { const mb = (B.mb | 0) + (row.mb | 0), ct = (B.ct | 0) + (row.ct | 0); row = { pts: B.pts + row.pts, hr: B.hr + row.hr, sw: B.sw + row.sw, long: Math.max(B.long, row.long), hd: B.hd + row.hd, done: row.done }; if (mb) row.mb = mb; if (ct) row.ct = ct; if (ph) row.ph = ph; if (tl != null) row.tl = tl; if (far != null) row.far = Math.max(B.far | 0, far); }
    if (!T.daily) hlAdd(hlP || (hlP = { n: B ? B.hr | 0 : 0, hd: B ? B.hd | 0 : 0, l: B ? (B.hl ? String(B.hl).split(',').map(Number).filter(x => x > 0) : (B.long | 0) ? [B.long | 0] : []).slice(0, B.hr | 0) : [] }), row);
    try { const sl = swList(); if (sl && row.done) row.sl = sl; } catch (e) { }
    const j = JSON.stringify(row); if (j === last || !db) return Promise.resolve(); last = j; lastRow = row;
    try { if (!T.hitnow && !T.daily) { const k = 'sbHrC_' + T.eid + '_' + T.round + '_' + T.slot, had = Number(localStorage.getItem(k) || 0), hr = row.hr | 0;   /* DW 12-19: the 100,000th home run (same as the lobby) */
      if (hr > had) { localStorage.setItem(k, String(hr)); M.get(M.ref(db, 'siteConfig/hrLive')).then(g => { if (g.val() == null) return; for (let i = had; i < hr; i++) M.runTransaction(M.ref(db, 'siteConfig/hrLive'), v => v == null ? -1 : v < 0 ? undefined : v + 1, { applyLocally: false }).then(res => { if (res.committed && res.snapshot.val() === 100000) M.get(M.ref(db, 'events/' + T.eid + '/name')).then(n => M.set(M.ref(db, 'siteConfig/hr100k'), { u: window.__ptUid, n: T.name, h: T.hitter || '', ev: n.val() || '', eid: T.eid, at: M.serverTimestamp() })).catch(() => { }); }).catch(() => { }); }).catch(() => { }); } } } catch (e) { }
    if (T.daily && row.done) { try { localStorage.setItem('sbDcSay', String(T.daily)); } catch (e) { } }   /* the lobby's Brodie says his place when he's back */
    /* swinglist 2026-12-24: today's swings, for the list in the lobby (his own record, only the latest day kept) */
    if (T.daily && row.done) { try { const s = (window.__NSW && window.__NSW.str()) || ''; if (s) M.update(M.ref(db, 'users/' + window.__ptUid + '/timing'), { dcSw: { day: String(T.daily), s, at: Date.now() } }).catch(() => { }); } catch (e) { } }
    if (T.daily) return put('daily/' + T.daily + '/' + window.__ptUid, { ...row, n: T.name }, true).catch(() => { last = ''; });   /* formats 2026-12-20: Daily Challenge shot */
    const save = () => put('eventData/' + T.eid + '/scores/' + T.round + '/' + T.slot, (T.slot === 'MACENKO' ? { ...row } : { ...row, name: T.name }));
    return save().catch(e => { if (!/permission/i.test(String(e && (e.code || e.message))) || T.slot === 'MACENKO') throw e;   /* seatback 2026-12-22 (Buccobeard_bozo: "It didn't even let me hit"): refused because his spot in the event was gone: take it back once and save again (same as lobby.js) */
        return (seatP || (seatP = M.set(M.ref(db, 'eventData/' + T.eid + '/players/' + window.__ptUid), { name: T.name, at: M.serverTimestamp(), fl: 1 }).then(() => true, () => false))).then(ok => { if (!ok) throw e; return save(); }); })
      .catch(e => { last = ''; if (/permission/i.test(String(e && (e.code || e.message)))) { try { localStorage.removeItem('sbLobbyRound'); } catch (e2) { } back('&phErr=1', 'perm'); } });
  }
  function flush() { return ready ? ready.then(() => lastRow && !lastRow.done && lastRaw ? Promise.resolve(post({ ...lastRaw, done: false }))   /* DW 2026-12-22: lastRow already has the pitches from before a rejoin; sending it again counted them twice */.then(() => { const sl = swList(); return sl && conn ? M.update(M.ref(db, 'eventData/' + T.eid + '/scores/' + T.round + '/' + T.slot), { sl }) : null; }) : null).catch(() => { }) : Promise.resolve(); }
  /* advsay 2026-12-25 (DW: "Brodie never said you advanced to the next round"): the last hitter of a round comes back to the lobby after the next round has begun, too late to
     hear it there. So Brodie says it here, once it is sure, before the page goes back. sbCutSaid keeps the lobby from saying it again. */
  let advSaid = false, cpM = null;
  function advSay() { if (advSaid || !T.eid || T.mac || T.daily || !/^\d+$/.test(String(T.round)) || !stNow || stNow.mac) return; const st = stNow, r = +T.round; let k = '', id = r;
    try { if (st.cp) { const quiet = ['compass', 'rr'].includes(st.cp.kind || 'compass'); if (!cpM) { cpM = {}; import('./compass.js?v=13').then(m => { cpM = m; }).catch(() => { }); } if (!cpM.cpResolve) return;
        const cp = JSON.parse(JSON.stringify(st.cp)), m = ((cp.waves || [])[r] || []).map(i => cp.m[i]).find(x => x && (x.A === T.slot || x.B === T.slot)); if (!m) return;
        if (m.w == null) { if (!clFn || !clS || !lastRow) return; const o = m.A === T.slot ? m.B : m.A, P = x => x.pts != null ? x.pts | 0 : x.hr | 0, lost = clS[o] && clS[o].done && P(clS[o]) > P(lastRow) && !(st.gf && (st.gf[o] || st.gf[T.slot]));
          if (!lost && (quiet || clFn({ state: st, scores: { [r]: clS } }, r, T.slot, lastRow) !== 'win')) return; m.w = (m.A === T.slot) !== !!lost ? 0 : 1; cpM.cpResolve(cp); }
        /* stillplay 2026-12-26 (DW): he lost but still has games to play */
        const sp = cpM.cpStill(cp, T.slot); if (sp && sp.id === m.id) { const had = String(localStorage.getItem('sbStillSaid') || '').split('|'); advSaid = true; if (had[0] === T.eid && had.includes('m' + m.id)) return; localStorage.setItem('sbStillSaid', (had[0] === T.eid ? had : [T.eid]).concat('m' + m.id).join('|')); if (sp.k) advPlay(sp.k); return; }
        if (quiet || (m.w === 0 ? m.A : m.B) !== T.slot) return;
        if (!cp.m.some(x => x && x.w == null && !x.bye && (x.A === T.slot || x.B === T.slot))) return;   /* won the final: the champion call comes instead */
        k = 'lg_won_match'; id = 'm' + m.id; }
      else if ((st.round | 0) > r) { if (st.round === r + 1) k = (st.alive || []).includes(T.slot) ? 'lg_made_cut' : 'lg_missed_cut'; }
      else if (r < (st.plan || []).length - 1 && clFn && clS && lastRow && !(window.__dbDist && window.__dbDist())) { const P = x => x.pts != null ? x.pts | 0 : x.hr | 0;
        if (clFn({ state: st, scores: { [r]: clS } }, r, T.slot, lastRow) === 'adv') k = 'lg_made_cut';
        else if ((st.alive || []).filter(v => v !== T.slot && !(st.gf && st.gf[v]) && clS[v] && P(clS[v]) > P(lastRow)).length >= (st.plan[r + 1] | 0)) k = 'lg_missed_cut'; }   /* enough hitters already have more: nobody's score goes down */
      if (/cut/.test(k) && ((st.hist || {})[r] || st.alive || []).filter(v => String(v).split('~')[0] === T.slot.split('~')[0]).length > 1) return;   /* he has another hitter in this round: the lobby says it for both */ } catch (e) { return; }
    if (!k) return; advSaid = true; try { localStorage.setItem('sbCutSaid', T.eid + '/' + id); } catch (e) { }
    advPlay(k); }
  function advPlay(k) { window.__advSaid = k;
    try { const B = window.__BR, f = '../lobby/' + k; if (B && B.active()) { if (window.__DBX && window.__DBX.timed && window.__DBX.timed()) { const a = new Audio('sounds/announcer/lobby/' + k + '.mp3'); a.volume = 0.6; const p = a.play(); if (p && p.catch) p.catch(() => { }); } /* Brodie's own player is off in a Timed derby */ else { B.addKeys([f]); B.play([f], { prot: true }); } } } catch (e) { } }
  /* connlimit: the finished score is sent until it is really saved (1 minute at most), then he goes back to the lobby whatever happened */
  async function postDone(row) { const end = Date.now() + 60e3; let b = null;
    for (;;) { last = ''; await Promise.race([Promise.resolve(post(row)).catch(() => { }), slp(8000)]); if (savedDone || Date.now() > end) break;
      if (!b) try { b = document.createElement('div'); b.id = 'phSaving'; b.textContent = 'Saving your score, please keep this open...'; b.style.cssText = 'position:fixed;left:50%;top:30%;transform:translateX(-50%);z-index:2147483000;background:#0d1a28;color:#fff;font:800 18px system-ui,sans-serif;padding:14px 20px;border-radius:12px;text-align:center;max-width:90vw'; document.body.appendChild(b); } catch (e) { }
      await slp(1500); }
    if (b) b.remove(); }
  function finish(row) { if (done) return; done = true; clinchWatch(); postDone(row).then(() => { try { localStorage.removeItem('sbLobbyRound'); } catch (e) { } setTimeout(quietBack, 200); }); }
  /* DW 12-21: "don't go back to the event page until Brodie has finished talking": at least 8.5 s ("N HOME RUNS" shows first) and 1.2 s of quiet in a row; 40 s at most */
  function talking() { try { const B = window.__BR, ss = window.speechSynthesis; return !!((B && B.busy && B.busy()) || (window.__annForce | 0) > 0 || (ss && (ss.speaking || ss.pending))); } catch (e) { return false; } }
  /* ho2now 2026-12-23 (DW: "if it goes to a second hitoff that should start right away"): this hit-off ended tied and the next one is on */
  function nextHo() { try { const m = /^(\d+)(?:t|e(\d+)_)(\d+)$/.exec(String(T.round)), st = stNow; if (!m || !st || st.status !== 'hitting' || String(st.round) !== m[1]) return false;
    if (m[2]) { const e = (st.eh || {})[m[2]]; return !!e && e.w == null && e.lv > +m[3]; } return !!st.tb && st.tb.level > +m[3] && (st.alive || []).includes(T.slot); } catch (e) { return false; } }
  function quietBack() { const t1 = Date.now(); let quietAt = 0; const iv = setInterval(() => { const n = Date.now(); if (talking()) quietAt = 0; else { if (n - t1 > 1500) advSay(); if (!quietAt) quietAt = n; }
    const soon = nextHo(); if (n - t1 < 40000 && (n - t1 < (soon ? 3500 : 8500) || !quietAt || n - quietAt < (soon ? 500 : 1200))) return; clearInterval(iv); back(); }, 200); }
  /* startgate 2026-12-17 (DW): rounds after the first wait for a tap on "Press here to start your round" (60 s, then by itself); the pitcher and the clock wait */
  let gateUp = !!(T && T.gate), gateT = Date.now(); const GS = (T && T.gateS) || 60;
  const nsOK = !!(T && T.eid && !T.mac && !T.daily && !T.hitnow && !((T.base || {}).sw | 0)), GN = nsOK && GS >= 60 && !/[te]/.test(String(T.round)); let act = 0, gAct = 0, nsT = 0, nsRow = 0;   /* noshow 2026-12-30 (DW): a minute without starting is a forfeit, same as lobby.js */
  for (const k of ['keydown', 'pointerdown', 'touchstart']) window.addEventListener(k, () => { if (!gateUp) act = 1; else gAct = 1; }, true);   /* hitoffstart 2026-12-30: a hit-off always starts by itself, and a tap beside the box means he is here; same as lobby.js */
  function nsQuit() { if (done || !nsOK || ((best || {}).sw | 0)) return; gateUp = false; const g = document.getElementById('phGate'); if (g) g.remove(); window.__lbTimeUp = true; const b = best || {};
    try { const m = document.createElement('div'); m.id = 'phNs'; m.textContent = 'You did not start hitting within a minute, so this round is a forfeit. Back to the event...'; m.style.cssText = 'position:fixed;left:50%;top:30%;transform:translateX(-50%);z-index:2147483000;background:#7a1420;color:#fff;font:800 20px system-ui,sans-serif;padding:16px 22px;border-radius:12px;text-align:center;max-width:90vw'; document.body.appendChild(m); } catch (e) { }
    M.push(M.ref(db, 'eventData/' + T.eid + '/chat'), { u: window.__ptUid, n: T.name, sys: 1, t: '📣 ' + T.name + ' did not start hitting within a minute and forfeits this ' + (/[te]/.test(String(T.round)) ? 'hit-off.' : 'round.'), at: M.serverTimestamp() }).catch(() => { });
    finish({ pts: b.pts | 0, hr: b.hr | 0, sw: b.sw | 0, long: b.long | 0, hd: b.hd | 0, done: true, ns: 1 }); }
  const gTx = n => GN ? 'Start within ' + n + ' s or you forfeit' : 'Starts by itself in ' + n + ' s';
  if (gateUp) { const b = document.createElement('button'); b.id = 'phGate'; b.innerHTML = '▶ ' + (GS < 60 ? 'Another hit-off! Press here to start' : 'Press here or hit Enter to start your round') + '<small style="display:block;font-size:14px;font-weight:600;margin-top:4px">' + gTx(GS) + '</small>';
    b.style.cssText = 'position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:99999;font:800 24px system-ui,sans-serif;padding:20px 28px;border-radius:14px;border:0;background:#ffd13a;color:#111;box-shadow:0 0 0 6px rgba(255,209,58,.35);touch-action:manipulation';
    const kd = e => { if (!gateUp || (e.key !== 'Enter' && e.key !== ' ' && e.code !== 'Space' && e.code !== 'NumpadEnter')) return; e.preventDefault(); e.stopImmediatePropagation(); go(); };
    const go = () => { if (!gateUp || b.style.visibility === 'hidden') return; gateUp = false; act = 1; t0 = 0; b.remove(); window.removeEventListener('keydown', kd, true); }; window.addEventListener('keydown', kd, true); b.addEventListener('click', go); b.addEventListener('touchend', e => { e.preventDefault(); go(); }, { passive: false });
    const add = () => (document.body ? document.body.appendChild(b) : setTimeout(add, 100)); add();
    const tL = Date.now(); let seen = false; if (T.gate === 2) b.style.visibility = 'hidden';   /* round 1 (2027-01-01): not over the loading screen (the Juno graphics and "Tap the screen to hear Brodie" are there) */   /* ho2now: the 5 s start once the game is up (25 s at most), not while it loads. gateload 2026-12-30 (WHAL019): the minute to start or forfeit too (60 s at most) */
    const iv = setInterval(() => { if (!gateUp) return clearInterval(iv); if (b.style.visibility === 'hidden') { let up = false; try { up = typeof PB !== 'undefined' && !!PB.ok && !document.getElementById('ldBar'); } catch (e) { } if (up || Date.now() - tL > 60000) b.style.visibility = ''; } if (!seen) { let rdy = false; try { rdy = !!(window.__gameReady && window.__gameReady()); } catch (e) { } if (rdy || Date.now() - tL > (GN ? 60000 : 25000)) seen = true; gateT = Date.now(); } const left = GS - Math.floor((Date.now() - gateT) / 1000); const sm = b.querySelector('small'); if (sm) sm.textContent = gTx(Math.max(0, left)); if (left <= 0) { if (!GN || gAct) return go(); if (db && window.__ptUid) nsQuit(); return; }
      if (GN && !nsRow && db && window.__ptUid && document.readyState === 'complete') { nsRow = 1; post({ pts: 0, hr: 0, sw: 0, long: 0, hd: 0, done: false }); }   /* the host sees that he is here */
      t0 = 0; seen1 = 0; try { const D = window.__DB; if (D) D.wait = Math.max(D.wait || 0, performance.now() + 1500); } catch (e) { } }, 250); }
  setInterval(() => {
    if (done || !db || !window.__ptUid) return;   /* DW 12-19: never post before the phone is signed in (an early post was refused and sent him back) */
    if (gateUp) return;
    /* lastball 2026-12-30 (David): a pitch thrown before the clock ran out counts, same as lobby.js */
    let tUp = !!t0 && TL() <= 0; try { if (window.__pitchLive && window.__pitchLive()) airAt = Date.now(); window.__lbTimeUp = tUp; } catch (e) { }
    if (!tUp) upAt = 0; else { upAt = upAt || Date.now(); if (airAt && Date.now() - airAt < 1200 && Date.now() - upAt < 30e3) tUp = false; }
    if (tUp && best && !T.mac) return finish({ ...best, done: true });
    try { if (window.__wuLive && window.__wuLive()) return; } catch (e) { }   /* a warm-up ball is live: its home run sits in the count until the next pitch */
    let s = null; try { const Db = window.__DB; if (Db && Db.on && Db.st && Db.st.list && Db.st.list[0]) s = Db.st; } catch (e) { }
    if (!s) return;
    const p = s.list.find(q => q.name === T.hitter) || s.list[0]; if (p.name && p.name !== T.hitter) return;
    if (!seen1) seen1 = Date.now(); if (!t0 && (window.__pitchAt === undefined || window.__pitchAt || Date.now() - seen1 > 45000)) t0 = Date.now();   /* firstpitch 2026-12-29 (Big uncle): the clock starts with the first pitch, same as lobby.js */
    const mq = T.mac ? s.list.find(q => q.name === MAC) : null;
    let row = { pts: p.pts != null ? p.pts | 0 : p.hr | 0, hr: p.hr | 0, sw: p.sw | 0, long: p.long | 0, hd: Math.round(p.hd || 0), done: !!s.over || closeEnd || (!T.extra && (p.sw | 0) >= T.left) };
    if (p.mb) row.mb = p.mb | 0;   /* DW 2026-12-22: moneyball home runs for the $ column (phones never sent them, so 7 points with 6 HR showed no $) */
    if (/[te]/.test(String(T.round)) || localStorage.getItem('sbDbLong') === '1') row.far = Math.max(p.far | 0, p.long | 0);   /* farhit 2026-12-24 (DW): hit-offs keep the farthest fair ball, homer or not */
    if (p.ct) row.ct = p.ct | 0;   /* ctstar 2026-12-23: home runs over the clock tower */
    { let ph = 0; try { ph = window.__DB.liveDone && window.__lastFl && window.__lastFl.hr ? 1 : 0; } catch (e) { } if (ph || T.daily) row.ph = ph; }   /* bonstar: same as phOf in lobby.js */
    { let tl = window.__tmTl ? window.__tmTl() : null; if (tl == null && p.tEnd) tl = (p.tEnd - Date.now()) / 1000; if (tl != null) row.tl = Math.max(0, Math.ceil(tl / 10) * 10); }   /* formats 2026-12-20: Timed clock left; clockhold 2026-12-29: also before his next pitch */
    if (nsOK && !act && !(p.sws | 0) && !((best || {}).sw | 0)) { let up = false; try { up = typeof PB !== 'undefined' && !!PB.ok && !document.getElementById('ldBar'); } catch (e) { } if (!up || talking()) nsT = nsT ? nsT + 500 : 0; else if (!nsT) nsT = Date.now(); if (nsT && Date.now() - nsT >= 60e3) return nsQuit(); }
    if (T.mac) { row.done = !!s.over || (!T.extra && (p.sw | 0) >= T.left && !!mq && (mq.sw | 0) >= T.left); if (mq) row.mac = { pts: mq.pts != null ? mq.pts | 0 : mq.hr | 0, hr: mq.hr | 0, sw: mq.sw | 0, long: mq.long | 0, hd: Math.round(mq.hd || 0), mb: mq.mb | 0, ...(mq.ct ? { ct: mq.ct | 0 } : {}) }; }
    if (row.sw < maxSw && best && !T.mac) row = { ...best, done: true };   /* the game started over by itself: the round is finished */
    else if (row.sw >= maxSw) { maxSw = row.sw; best = row; } maxSwT = maxSw;
    { const n = (p.sw | 0) + (p.tkAll | 0); if (n !== oN) { oN = n; oAt = Date.now(); } }   /* outsclock: a take counts too */
    if (T.eid && !T.mac && window.__DBX && window.__DBX.outs()) clinchWatch();   /* outswin 2026-12-25: 10 Outs can end after any pitch */
    if (T.extra && T.eid && !T.mac && (T.base ? T.base.sw | 0 : 0) + maxSw >= ((T.pitches | 0) || 8) - 2) clinchWatch();
    if (T.extra && xSw !== maxSw) { xSw = maxSw; if ((T.base ? T.base.sw | 0 : 0) + maxSw >= ((T.pitches | 0) || 8) - 1) xAt = Date.now(); }
    if (!row.done && tUp) row = { ...row, done: true };
    if (row.done) finish(row); else post(row);
  }, 500);
  /* the 5-minute clock, top centre, small */
  try { const el = document.createElement('div'); el.id = 'phClock';
    el.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(2px + env(safe-area-inset-top));z-index:2147480000;background:#0d1a28;border:1px solid #2f4a85;color:#dfe8f5;border-radius:7px;padding:1px 9px;font:700 12px system-ui,sans-serif;pointer-events:none;display:none';
    document.body.appendChild(el);
    setInterval(() => { if (!t0 || done || T.daily || (T.outs && TL() > 60e3)) { el.style.display = 'none'; return; } const ms = Math.max(0, TL()), sec = Math.ceil(ms / 1000);
      el.style.display = ''; el.textContent = '⏱ ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
      el.style.background = ms < 60e3 ? '#7a1420' : '#0d1a28'; }, 500); } catch (e) { }
})();
