/* COPY of lobby/live-relay.js for the website (dwslowpitch.com): change both. liverelay 2026-12-27 (DW: "move everything to my server that we can"): the lobby's Firebase connection goes through DW's own server, which keeps one copy of the live
   data and hands it to everybody (server/live-relay). If the server doesn't answer within 2.5 s, or drops right after it answered, the connection goes straight to Firebase and
   the server is left alone for 2 minutes. Must load before the Firebase library. Used by lobby/index.html and lobby/phoneturn.js (raise its ?v= in both when it changes).
   ALL = true: everybody (false = only DW's browsers, sbLrOn set in lobby.js). ?relay=1 / ?relay=0 turns it on or off in this browser. */
(function () {
  if (window.__LR) return; const W = window.WebSocket, Q = new URLSearchParams(location.search), emu = Q.get('emu');
  const ALL = true, LS = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  try { const r = Q.get('relay'); if (!emu && (r === '1' || r === '0')) localStorage.setItem('sbLrOn', r); } catch (e) { }
  const URL0 = emu ? (Q.get('relay') || LS('sbLrEmu')) : (LS('sbLrOn') === '1' || (ALL && LS('sbLrOn') !== '0')) ? 'wss://play.dwslowpitch.com/live/ws' : '';   /* not /live/.ws: the server refuses names that start with a dot */
  const S = window.__LR = { on: !!URL0, used: 0, direct: 0, last: '', good: 0 }; if (!URL0 || !W) return;
  const KEY = 'sbLrOff', off = () => { try { return +(sessionStorage.getItem(KEY) || 0) > Date.now(); } catch (e) { return false; } }, rest = () => { try { sessionStorage.setItem(KEY, String(Date.now() + 120000)); } catch (e) { } };
  const isFb = u => { try { const x = new URL(u); return x.pathname === '/.ws' && (/\.firebaseio\.com$/.test(x.hostname) || (!!emu && x.port === '9000')); } catch (e) { return false; } };
  class LiveWS {
    constructor(url, pr) { this._d = null; this._o = false; this._x = false; this.onopen = this.onclose = this.onmessage = this.onerror = null; this.binaryType = 'blob';
      const q = new URL(url).search, direct = () => { if (this._x) return; S.direct++; S.last = 'firebase'; this._use(new W(url, pr || undefined), null); };
      /* tries the server; no first words in 2.5 s = Firebase. After a short drop (the server's own Firebase line blinked) the server is asked again for a few seconds first,
         so one blink doesn't put everybody on Firebase until they reload */
      const go = n => { if (this._x) return; let r, over = false; const fail = () => { if (over || this._o) return; over = true; clearTimeout(t); try { r.onopen = r.onclose = r.onerror = r.onmessage = null; r.close(); } catch (e) { }
          if (n < 5 && Date.now() - S.good < 12000) { this._d = null; setTimeout(() => go(n + 1), 800 + Math.random() * 1000); return; } rest(); direct(); };
        const t = setTimeout(fail, 2500); try { r = new W(URL0 + q); } catch (e) { return fail(); } this._use(r, fail, () => { clearTimeout(t); S.used++; S.last = 'server'; this._t = Date.now(); }); };
      go(0); }
    /* open = the first words from the other end, so a server that answers but has nothing behind it also counts as down */
    _use(w, fail, first) { this._d = w; const relay = !!fail;
      const open = () => { if (this._o) return; this._o = true; if (first) first(); if (this.onopen) this.onopen({ type: 'open' }); };
      if (!relay) w.onopen = open; w.onmessage = e => { if (w !== this._d) return; open(); if (this.onmessage) this.onmessage(e); };
      w.onerror = e => { if (relay && !this._o) return fail(); if (this.onerror) this.onerror(e); };
      w.onclose = e => { if (relay && !this._o) return fail(); if (relay && !this._x) { if (Date.now() - (this._t || 0) < 10000) rest(); else S.good = Date.now(); } if (this.onclose) this.onclose(e); }; }
    get readyState() { return this._x ? 3 : this._o ? this._d.readyState : 0; }
    get bufferedAmount() { return this._d ? this._d.bufferedAmount : 0; }
    get url() { return this._d ? this._d.url : ''; }
    send(x) { if (this._d) this._d.send(x); }
    close(a, b) { this._x = true; try { this._d.close(); } catch (e) { } } }
  function WS(url, pr) { return isFb(url) && !off() ? new LiveWS(url, pr) : (isFb(url) && (S.direct++, S.last = 'firebase'), pr === undefined ? new W(url) : new W(url, pr)); }
  WS.prototype = W.prototype; WS.CONNECTING = 0; WS.OPEN = 1; WS.CLOSING = 2; WS.CLOSED = 3; window.WebSocket = WS;
})();
