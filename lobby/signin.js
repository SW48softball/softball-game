/* signin 2026-12-31 (Not too hefty, before him Dboothe22 and Slickrick10; iPhones): "I got kicked". A turn that opened on a phone had to open the saved sign-in first, and three things could hold that up:
   1. Firebase's getAuth() on every phone and in Safari first downloads Google's pop-up helper (apis.google.com and a frame) and waits for it, up to a minute. We have no pop-up sign-in, so it is left out.
   2. the browser's own storage (IndexedDB) that never answers: known on iPhones when pages change quickly. A copy of the sign-in is kept in localStorage and used after 2.5 s without an answer.
   3. the check of the account at Google (accounts:lookup, or a new token) that never answers: after 5 s the saved sign-in is used without it, the same as Firebase does with no internet.
   After 15 s without a sign-in the game page went back to the lobby, the lobby hung on the same thing, and he was forfeited. Used by lobby.js and phoneturn.js; if you change it, raise its ?v= in both.
   Test: /mnt/project-files/tests/signin-stuck/ */
import { initializeAuth, getAuth, indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence } from './fb/firebase-auth.js';
const DB_MS = 2500, NET_MS = 5000, LATE = {}, info = window.__signIn = { db: 0, net: 0 };
const late = (p, ms) => { let t; return Promise.race([p, new Promise(r => { t = setTimeout(() => r(LATE), ms); })]).finally(() => clearTimeout(t)); };
/* one PAGE line (pagelog.js, phones): the next report tells which one it was */
const note = w => { try { if (window.__pgLog) window.__pgLog('sign-' + w, performance.now() / 1000); } catch (e) { } };
const mine = k => /^firebase:authUser:/.test(k);
/* sbSI_<key> = the copy, sbSIx_<key> = the copy is newer than the browser's storage, which did not answer when it changed */
const LG = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, LP = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const copy = k => { try { return JSON.parse(LG('sbSI_' + k) || 'null'); } catch (e) { return null; } }, anyCopy = () => { try { return Object.keys(localStorage).some(k => /^sbSI_/.test(k)); } catch (e) { return false; } };
class SafeStore extends indexedDBLocalPersistence {
  bad() { this.stuck = true; info.db++; note('db'); }
  async _isAvailable() { const p = super._isAvailable(); if (!anyCopy()) return p; const r = await late(p, DB_MS); if (r !== LATE) return r; this.bad(); return true; }
  async _get(k) { if (!mine(k)) return super._get(k); const c = copy(k);
    if (LG('sbSIx_' + k)) { if (!this.stuck) { const r = await late(c ? super._set(k, c) : super._remove(k), DB_MS); if (r === LATE) this.stuck = true; else LP('sbSIx_' + k, null); } return c; }
    if (!c) { const v = await super._get(k); if (v) LP('sbSI_' + k, JSON.stringify(v)); return v; }
    if (this.stuck) return c;
    const v = await late(super._get(k), DB_MS); if (v === LATE) { this.bad(); return c; }
    LP('sbSI_' + k, v ? JSON.stringify(v) : null); return v; }
  async _set(k, v) { if (!mine(k)) return super._set(k, v); LP('sbSI_' + k, JSON.stringify(v)); return this.put(k, () => super._set(k, v)); }
  async _remove(k) { if (!mine(k)) return super._remove(k); LP('sbSI_' + k, null); return this.put(k, () => super._remove(k)); }
  async put(k, f) { if (!LP('sbSIx_' + k, '1')) return f(); if (this.stuck) return; const r = await late(f(), DB_MS); if (r === LATE) this.bad(); else LP('sbSIx_' + k, null); }
  /* the storage is looked at every 0.8 s for other tabs: never a second look while the first one hangs */
  async _poll() { if (this.looking) return []; this.looking = true; try { return await super._poll(); } finally { this.looking = false; } }
}
/* only until the sign-in is open: later calls (a new account, a password) keep their own time */
function shortNet() { const F = window.fetch, f = function (u, o) { const s = String((u && u.url) || u); if (!/accounts:lookup|securetoken/.test(s)) return F.call(this, u, o);
    return late(F.call(this, u, o), NET_MS).then(r => { if (r === LATE) { info.net++; note('net'); throw new TypeError('sign-in check: no answer'); } return r; }); };
  window.fetch = f; return () => { if (window.fetch === f) window.fetch = F; }; }
export function openAuth(app) { let back = null;
  try { const a = initializeAuth(app, { persistence: [SafeStore, browserLocalPersistence, browserSessionPersistence] }); back = shortNet(); a.authStateReady().then(back, back); return a; }
  catch (e) { if (back) back(); return getAuth(app); } }   /* already open on this page */
