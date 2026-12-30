/* Friends (DW 2026-12-30, idea Dboothe22): "How about a friend list or favorite members to know if they are online or not?"
   A player's own list of names in the lobby, with who is online now and what he is doing. One-sided, like favorites: nobody has to accept, and nobody is told or shown who is on whose list.
   Saved on the account: friends/<uid> = JSON {at, l: [[uid, name], ...]} (only he can read it), with a copy on the device, which is all that is read on most page loads.
   NOT in users/<uid>: the ratings lists download those records whole.
   Cost: only the presence line of each friend is watched (about 100 bytes each), never the whole online list, and only while the box is open on the main lobby page of a tab he is looking at. */
export const FR_N = 50;
const parse = j => { try { const o = JSON.parse(j || 'null') || {}; const seen = new Set(); return { at: +o.at || 0, u: o.u || '', l: (Array.isArray(o.l) ? o.l : []).filter(x => Array.isArray(x) && /^[\w-]{6,128}$/.test(x[0]) && typeof x[1] === 'string' && !seen.has(x[0]) && seen.add(x[0])).slice(0, FR_N) }; } catch (e) { return { at: 0, u: '', l: [] }; } };

let X = null, msg = '', busy = false, mem = null;
const subs = {}, pres = {};   /* pres[uid]: his presence line, null = not online, undefined = not known yet */
/* X: {uid(), LS, read() -> text, write(text), watch(uid, cb) -> stop, find(name) -> {u, n} or null, here() -> the box can be seen now, all() -> whole online list or null, line(uid, name, p) -> html, rowKeep, esc, toast, changed()} */
export function frInit(x) { X = x;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-frt]'); if (b) frToggle(b.dataset.frt, b.dataset.frn); });
  setInterval(() => { try { sync(); } catch (e) { } }, 3000); }
function mine() { const u = X && X.uid(); if (!u) return { at: 0, u: '', l: [] }; if (!mem || mem.u !== u) { const o = parse(X.LS('sbFriends')); mem = o.u === u ? o : { at: 0, u, l: [] }; } return mem; }
export const frHas = u => !!X && mine().l.some(x => x[0] === u);
const keep = o => { mem = { at: o.at, u: X.uid(), l: o.l }; X.LS('sbFriends', JSON.stringify(mem)); };
const soon = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('slow')), ms))]);
/* the account's list, when it is newer than this device's (looked up at most every 30 minutes, and always before a change) */
async function pull() { const u = X.uid(); if (!u) return false; const a = parse(await soon(X.read(), 5000)); if (X.uid() !== u) return false; X.LS('sbFriendsAt', JSON.stringify([u, Date.now()]));
  const m = mine(); if (a.at > m.at) { keep(a); return true; } if (m.at > a.at) X.write(JSON.stringify({ at: m.at, l: m.l })).catch(() => { }); return false; }
export async function frToggle(u, n) { if (!X.uid() || !u || u === X.uid() || busy) return; busy = true; const want = !frHas(u); msg = '';
  try { await pull(); } catch (e) { }   /* another device may have changed the list */
  const l = mine().l.filter(x => x[0] !== u);
  if (want && l.length >= FR_N) { busy = false; msg = 'Your list is full (' + FR_N + '). Take a friend off first.'; X.toast(msg); draw(); return; }
  if (want) l.push([u, String(n || 'Player').slice(0, 24)]);
  keep({ at: Date.now(), l }); X.toast(want ? '⭐ ' + n + ' is on your friends list' : n + ' is off your friends list');
  try { await soon(X.write(JSON.stringify({ at: mem.at, l })), 5000); } catch (e) { msg = 'Saved on this device. It could not be saved to your account.'; }
  busy = false; sync(); draw(); paintBtns(); X.changed(); }
/* the button beside a name (the player's event history) */
export const frBtn = (u, n) => !X || !u || u === X.uid() ? '' : '<button data-frt="' + X.esc(u) + '" data-frn="' + X.esc(n || 'Player') + '" style="flex:none"></button>';
export function paintBtns() { document.querySelectorAll('[data-frt]').forEach(b => { if (b.dataset.frx) return; const on = frHas(b.dataset.frt), t = on ? '⭐ Friend · take off my list' : '☆ Add friend'; if (b.textContent !== t) b.textContent = t; b.setAttribute('aria-pressed', on); b.title = on ? 'Take this player off your friends list' : 'Put this player on your friends list, to see when they are online. They are not told.'; }); }

const isOpen = () => X.LS('sbFrOpen') !== '0';
function sync() { if (!X) return; const on = !!X.uid() && isOpen() && X.here(), all = on && X.all(), want = new Set(on && !all ? mine().l.map(x => x[0]) : []);
  for (const u in subs) if (!want.has(u)) { subs[u](); delete subs[u]; }
  for (const u of want) if (!subs[u]) { subs[u] = () => { }; subs[u] = X.watch(u, p => { if (p === undefined) return; pres[u] = p; seen(u, p); clearTimeout(draw.t); draw.t = setTimeout(draw, 80); }); }
  if (on && !sync.p) { let a = []; try { a = JSON.parse(X.LS('sbFriendsAt') || '[]'); } catch (e) { } if (a[0] !== X.uid() || Date.now() - a[1] > 18e5) { sync.p = true; pull().then(c => { if (c) { sync(); draw(); X.changed(); } }).catch(() => { }).finally(() => setTimeout(() => { sync.p = false; }, 6e5)); } } }
/* he has a new username: show that one from now on */
function seen(u, p) { const r = p && p.name && mine().l.find(x => x[0] === u); if (r && r[1] !== p.name) { r[1] = p.name; X.LS('sbFriends', JSON.stringify(mem)); } }

function box() { let d = document.getElementById('frBox'); if (d) return d; const at = document.getElementById('onCount'); if (!at) return null;
  d = document.createElement('div'); d.id = 'frBox'; at.parentNode.before(d);
  d.innerHTML = '<h2 class="cond" style="font-size:22px;margin-top:16px">⭐ Friends <span class="muted" id="frN"></span></h2><button id="frTg" type="button" style="margin:0 0 8px;font-size:14px;padding:5px 12px"></button>'
    + '<div id="frIn"><div class="people" id="frL" style="margin:0 0 8px"></div><div class="muted" id="frH" style="font-size:13px;margin:0 0 8px"></div>'
    + '<form id="frF" style="display:flex;gap:8px;margin:0"><input id="frQ" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="24" enterkeyhint="done" placeholder="Add a friend by username" aria-label="Add a friend by username" style="flex:1;min-width:0"><button type="submit">Add</button></form><div class="err" id="frE" role="status"></div></div>';
  document.getElementById('frTg').onclick = () => { X.LS('sbFrOpen', isOpen() ? '0' : '1'); sync(); draw(); };
  document.getElementById('frF').onsubmit = async e => { e.preventDefault(); const q = document.getElementById('frQ'), n = q.value.trim(); if (!n || busy) return; msg = ''; draw(); let r = null;
    try { r = await soon(X.find(n), 6000); } catch (x) { msg = 'Could not look that name up. Try again.'; draw(); return; }
    if (!r) msg = 'No player named "' + n + '". Type the whole username.'; else if (r.u === X.uid()) msg = 'That is you.'; else if (frHas(r.u)) msg = r.n + ' is already on your list.'; else { q.value = ''; await frToggle(r.u, r.n); return; }
    draw(); };
  return d; }
export function draw() { if (!X || !X.uid() || !box()) return; const $ = id => document.getElementById(id), T = (el, t) => { if (el.textContent !== t) el.textContent = t; }, all = X.all(), on = isOpen();
  if (all) for (const [u] of mine().l) { pres[u] = all[u] || null; seen(u, pres[u]); }
  const L = mine().l.map(([u, n]) => ({ u, n, p: pres[u] })), up = L.filter(x => x.p).length, known = L.every(x => x.p !== undefined);
  L.sort((a, b) => (b.p ? 1 : 0) - (a.p ? 1 : 0) || a.n.localeCompare(b.n, 'en', { sensitivity: 'base' }));
  T($('frN'), !L.length ? '' : on && known ? '(' + up + ' of ' + L.length + ' online)' : '(' + L.length + ')');
  T($('frTg'), on ? 'Hide friends ▴' : 'See my friends ▾'); $('frTg').setAttribute('aria-expanded', on); $('frIn').classList.toggle('hide', !on); if (!on) return;
  X.rowKeep($('frL'), L.map(x => X.line(x.u, x.n, x.p)));
  T($('frH'), L.length ? 'Click a name to see their history or take them off your list.' : 'Your list is empty. Click any player\'s name and press Add friend, or type a username here. Only you can see your list.');
  T($('frE'), msg); }
