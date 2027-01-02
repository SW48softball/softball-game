/* pagelog 2026-12-30 (KC13: "My game continues to lag me out of events I have to keep exiting and rejoin games"; DW: "We need to get everything running smooth"): his turns were all fine, so the trouble was
   on a page the lag check does not measure. Phones and iPads only. Every page (lobby, event, game) keeps a small sign of life in this browser; the next page sees how the last one ended.
   k = froze (the page stood still while he looked at it), died (gone without a goodbye: the phone threw the page away or it crashed), reload (he pressed reload), back (he left the app or closed the page
   and opened it again within 5 minutes), noload (left the game before it was ready), slow (the game took over 40 s to be ready), noconn (no line to the scores for 8 s or more, only seen in the lobby),
   save (the finished score took over 2.5 s to be saved).
   w = the page: lobby / event / game, s = seconds. The last 10 lines wait in sbPgQ; pgUp in lobby.js saves them as ONE small text in users/<uid>/timing/pg. Nothing is written while a pitch is up. */
(function () { try {
  var ua = navigator.userAgent, q = location.search; if (window.parent !== window || !(/iPhone|iPad|iPod|Android/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1))) return;
  var GAME = !/\/lobby\//.test(location.pathname); if (GAME && !/[?&]mpTop=1/.test(q)) return;
  var G = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, S = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  var T0 = Date.now(), last = T0, hid = document.hidden, ready = !GAME, bye = false;
  function ev() { try { if (!GAME) return (window.__pgEv && window.__pgEv()) || ''; return (JSON.parse(sessionStorage.getItem('sbPhTurn') || 'null') || {}).eid || ''; } catch (e) { return ''; } }
  function where() { return GAME ? 'game' : ev() ? 'event' : 'lobby'; }
  var add = window.__pgLog = function (k, s, w, e) { var a = G('sbPgQ'); if (!Array.isArray(a)) a = []; a.push({ t: Date.now(), k: k, w: w || where(), e: String(e === undefined ? ev() : e || '').slice(0, 24), s: Math.round(s) }); S('sbPgQ', a.slice(-10)); };
  function beat() { S('sbPgHb', { t: Date.now(), w: where(), e: ev(), h: hid ? 1 : 0, b: bye ? 1 : 0, r: ready ? 1 : 0 }); }
  /* how did the page before this one end? */
  var p = G('sbPgHb'), nav = (performance.getEntriesByType('navigation')[0] || {}).type, ago = p ? (T0 - p.t) / 1000 : 1e9;
  if (p && ago < 300) { if (nav === 'reload' && (p.b || p.h)) add('reload', ago, p.w, p.e); else if (!p.b && !p.h && ago > 1.5) add('died', ago, p.w, p.e); else if (p.h && !p.b) add('back', ago, p.w, p.e); }
  beat();
  document.addEventListener('visibilitychange', function () { hid = document.hidden; last = Date.now(); beat(); });
  addEventListener('pagehide', function () { if (GAME && !ready && Date.now() - T0 > 10000) add('noload', (Date.now() - T0) / 1000); bye = true; beat(); });
  addEventListener('pageshow', function (e) { if (e.persisted) { bye = false; last = Date.now(); beat(); } });
  var n = 0; setInterval(function () { var t = Date.now(), gap = t - last; last = t; if (hid || bye) return; if (gap > 5000 && ready) add('froze', gap / 1000);
    if (GAME && !ready) { try { ready = !!(typeof PB !== 'undefined' && PB.ok); } catch (e) { } if (ready && t - T0 > 40000) add('slow', (t - T0) / 1000); }
    if (++n % 2 || window.__pitchAir) return; beat(); }, 1000);
} catch (e) { console.warn('pagelog', e); } })();
