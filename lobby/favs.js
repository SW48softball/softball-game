/* My Top 10 (DW 2026-12-29, idea Sgtellis18): "maybe a way to set our favorite hitters so if we miss our chance or walk away during a draft it selects our
   favorites first ... They could select their top 10 in order."
   Saved on the account: users/<uid>/timing/fav = JSON {at, l: [names, best first]} (a player may already write there), with a copy on the device.
   Used when a player did not pick in time: in a draft (his own page, or the host's 3 s later if he is gone) and at the start of an event where everyone picks.
   Nobody is ever shown another player's list. The screen is here; lobby.js hands in what it needs with favInit. */
export const FAV_N = 10;
/* the saved text -> {at, l}; anything odd is an empty list */
export function favParse(j) { try { const o = JSON.parse(j || 'null'); return { at: +(o && o.at) || 0, u: (o && o.u) || '', l: [...new Set(o && Array.isArray(o.l) ? o.l.filter(x => typeof x === 'string') : [])].slice(0, FAV_N) }; } catch (e) { return { at: 0, u: '', l: [] }; } }
/* his highest favorite still left, or a random one: {h, fav} */
export function favPick(l, left) { const h = (l || []).find(x => left.includes(x)); return h ? { h, fav: true } : { h: left[Math.floor(Math.random() * left.length)], fav: false }; }

let X = null, msg = '';
/* X: {uid(), LS, read(uid) -> text, write(text) -> promise, acct() -> text already loaded with the account, esc, dn, bh, btns(names, fn), all(), show(id, on), changed()} */
export function favInit(x) { X = x;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-fav10]'); if (b) favOpen(); }); }
/* my own list: the newer of the account's and this device's */
export function favMine() { if (!X || !X.uid()) return []; const a = favParse(X.acct()), b = favParse(X.LS('sbFav10')); return (b.u === X.uid() && b.at >= a.at ? b : a).l; }
/* somebody's list for the host's page; never holds a draft up */
export async function favOf(uid) { if (uid === X.uid()) return favMine(); return favParse(await Promise.race([X.read(uid).catch(() => ''), new Promise(r => setTimeout(() => r(''), 2500))])).l; }
function save(l) { const at = Date.now(); X.LS('sbFav10', JSON.stringify({ at, u: X.uid(), l })); msg = '';
  X.write(JSON.stringify({ at, l })).catch(() => { msg = 'Could not save your list to your account. It is saved on this device.'; draw(); });
  draw(); X.changed(); }
export async function favOpen() { let m = document.getElementById('mFav');
  if (!m) { m = document.createElement('div'); m.id = 'mFav'; m.className = 'modal hide'; document.body.appendChild(m);
    m.innerHTML = '<div class="card" style="max-width:760px"><div style="display:flex;align-items:center;gap:10px"><h2 class="cond" style="font-size:24px;flex:1;margin:0">⭐ My Top 10 hitters</h2><button id="favX" class="go" title="Close. Your list is already saved.">Done</button></div>'
      + '<p style="margin:8px 0">If you miss your pick or walk away, you get your highest favorite who is still left, not a random hitter. Works in drafts and in events where everyone picks. Only you can see your list.</p>'
      + '<div id="favL"></div><div class="err" id="favE" role="status"></div><div style="display:flex;gap:8px;align-items:center;margin:12px 0 4px"><input id="favQ" type="search" autocomplete="off" maxlength="40" placeholder="Find a hitter" aria-label="Find a hitter" style="flex:1;min-width:0"></div><div id="favAll" style="display:flex;flex-wrap:wrap;gap:6px"></div></div>';
    document.getElementById('favX').onclick = () => X.show('mFav', false); document.getElementById('favQ').oninput = drawAll;
    m.onclick = e => { const b = e.target.closest('button'); if (!b || b.id === 'favX') return; const l = favMine(), d = b.dataset;
      if (d.fh) { const i = l.indexOf(d.fh); if (i >= 0) l.splice(i, 1); else if (l.length >= FAV_N) { msg = 'Your list is full. Take a hitter off first.'; draw(); return; } else l.push(d.fh); save(l); }
      else if (d.fm) { const i = +d.i, j = i + (d.fm === 'up' ? -1 : 1); if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; save(l); const n = m.querySelector('#favL [data-fm="' + d.fm + '"][data-i="' + j + '"]'); if (n && !n.disabled) n.focus(); }
      else if (d.fx) { l.splice(+d.i, 1); save(l); } }; }
  document.getElementById('favQ').value = ''; msg = ''; draw(); X.show('mFav', true);
  const u = X.uid(); if (u && !X.acct()) { const t = await X.read(u).catch(() => ''), a = favParse(t), b = favParse(X.LS('sbFav10')); if (a.l.length && X.uid() === u && !(b.u === u && b.at >= a.at)) { X.LS('sbFav10', JSON.stringify({ at: a.at, u, l: a.l })); draw(); } } }
function draw() { const L = document.getElementById('favL'); if (!L) return; const l = favMine(), { esc, dn, bh } = X;
  L.innerHTML = l.length ? l.map((h, i) => '<div class="favR" style="display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid var(--line)"><b style="width:30px;text-align:right;color:var(--gold)">' + (i + 1) + '.</b><span style="flex:1;min-width:0">' + esc(dn(h)) + bh(h) + '</span>'
    + '<button data-fm="up" data-i="' + i + '"' + (i ? '' : ' disabled') + ' title="Move ' + esc(dn(h)) + ' up" aria-label="Move ' + esc(dn(h)) + ' up">▲</button><button data-fm="down" data-i="' + i + '"' + (i < l.length - 1 ? '' : ' disabled') + ' title="Move ' + esc(dn(h)) + ' down" aria-label="Move ' + esc(dn(h)) + ' down">▼</button><button data-fx="1" data-i="' + i + '" title="Take ' + esc(dn(h)) + ' off your list" aria-label="Take ' + esc(dn(h)) + ' off your list">✕</button></div>').join('')
    : '<div class="muted">Your list is empty. Click your number 1 hitter below, then your number 2, and so on.</div>';
  document.getElementById('favE').textContent = msg; drawAll(); }
function drawAll() { const el = document.getElementById('favAll'); if (!el) return; const l = favMine(), { esc, dn, bh } = X, q = document.getElementById('favQ').value.trim().toLowerCase();
  const ns = X.all().filter(n => !q || (dn(n) + ' ' + n).toLowerCase().includes(q));
  el.innerHTML = ns.length ? X.btns(ns, h => { const i = l.indexOf(h); return '<button class="favP' + (i >= 0 ? ' go' : '') + '" data-fh="' + esc(h) + '" data-h="' + esc(h) + '" aria-pressed="' + (i >= 0) + '" title="' + (i >= 0 ? 'Take ' + esc(dn(h)) + ' off your list' : 'Add ' + esc(dn(h)) + ' to your list') + '">' + (i >= 0 ? (i + 1) + '. ' : '') + esc(dn(h)) + bh(h) + '</button>'; }) : '<div class="muted">No hitter with that name.</div>'; }
