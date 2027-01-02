/* Batting practice while you wait (DW 2026-12-31: "allowing users to take BP in a side window within the event while they are waiting", "just middle 3rd of pitcher/batter page in a window
   which tells them the result of the hit so they can just keep swinging", "what if you just build it for moderators first").
   A small window over the event page: the middle third of the game's batter screen, the result after every swing, and the next pitch right away.
   - Who and when: X.can() in lobby.js ("waitbp"): moderators, on computers, in an event they are in, with no turn waiting. When his turn is up startPlay() calls bpClose() first, whatever is in the air.
   - His own hitter with the event's field, ball, pitcher, weather and wind, but random pitches, never the event's (X.seed()).
   - The game in it is walled off (index.html "bpwin", js/bp-window.js): nothing is saved and it never counts for anything.
   - The pitcher waits while the keys go somewhere else (typing in the chat): click the window to go on.
   - Controller (DW 2026-12-31): while the window has the keys it also has the controller (__bpPad, read by js/padnav.js), with the player's own buttons (js/pad-keys.js). Pause, Scores or Keys on it
     goes back to the event page (__bpLeave), where the gold box stands on the window: A goes on hitting.
   - The result and the strike call stand in their own line above the picture, at the left (DW 2027-01-01: "NEVER HAVE ANYTHING BLOCKING THE PITCH"). Never lay anything over the picture while he can hit.
   If you change this file, raise its ?v= in lobby/lobby.js. */
const W = 1680, H = 945;   /* the game is laid out at this size; the window shows the middle third of it */
let X = null, B = null, box = null;
export const bpOpen = () => !!B;
export function bpInit(x) { X = x; setInterval(tick, 250); window.__bpPad = has; window.__bpLeave = leave; }
const has = () => !!(B && B.up && document.activeElement === B.f && document.hasFocus());
function leave() { if (!B) return; B.f.blur(); window.focus(); tick(); try { window.__pad.at($('.w')); } catch (e) { } }
const $ = q => box.querySelector(q);
/* his own swing keys, if he picked some (js/pc-keys.js) */
const keyOf = s => { try { const v = (JSON.parse(X.LS('sbPcKeys') || '{}') || {})[s]; return Array.isArray(v) && typeof v[1] === 'string' ? v[1] : s; } catch (e) { return s; } };
const win = () => { try { const w = B && B.f.contentWindow; return w && w.__bpWin ? w : null; } catch (e) { return null; } };
function build() {
  const st = document.createElement('style'); st.textContent = '#bpW{position:fixed;z-index:200;width:var(--w);background:#0f1722;border:2px solid #ffd13a;border-radius:12px;box-shadow:0 14px 44px rgba(0,0,0,.75);color:#fff;overflow:hidden;display:none}' +
    '#bpW .h{display:flex;align-items:center;gap:8px;padding:6px 8px 6px 12px;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none;font-size:15px}#bpW .h b{color:#ffd13a;white-space:nowrap}#bpW .h .c{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}#bpW .h button{flex:none;white-space:nowrap;padding:4px 10px}' +
    '#bpW .p{position:relative;overflow:hidden;background:#12233a;width:100%;height:var(--h)}#bpW iframe{position:absolute;top:0;left:0;border:0;width:' + W + 'px;height:' + H + 'px;transform-origin:0 0;transform:scale(var(--k)) translateX(calc(-' + W / 3 + 'px + var(--s,0px)))}' +
    '#bpW .r{display:flex;justify-content:space-between;align-items:center;gap:8px;height:50px;box-sizing:border-box;padding:3px 12px 4px;overflow:hidden;white-space:nowrap;text-align:left;background:#0b121c;font:800 calc(25px*var(--f,1))/24px "Barlow Condensed",system-ui,sans-serif}#bpW .r small{display:block;font-size:calc(17px*var(--f,1));line-height:19px;font-weight:700;color:#dfe8f5}#bpW .r .pc{flex:0 1 auto;max-width:46%;max-height:42px;overflow:hidden;white-space:normal;text-align:center;border-radius:7px;padding:4px calc(8px*var(--f,1));font-size:calc(15px*var(--f,1));line-height:16px}#bpW .r .hr{color:#6dff8a}#bpW .r .miss,#bpW .r .foul{color:#ff8a80}' +
    '#bpW .w{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:16px;font-size:18px;line-height:1.4;font-weight:700;cursor:pointer}#bpW .w.on{background:#12233a;cursor:default}#bpW .w.off{background:rgba(8,14,22,.6)}' +
    '#bpW .k{display:flex;gap:6px;padding:7px 8px 4px}#bpW .k button{flex:1;padding:6px 2px;font-size:13px;line-height:1.2}#bpW .k b{display:block;font-size:19px;color:#ffd13a}#bpW .n{font-size:12px;text-align:center;padding:0 8px 7px;color:#9fb3d9}';
  st.textContent += 'html.bpSide #vEvent{box-sizing:border-box;padding-right:var(--bpW)!important}';   /* the scores move over instead of being covered */
  document.head.appendChild(st);
  box = document.createElement('div'); box.id = 'bpW'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Batting practice');
  box.innerHTML = '<div class="h" title="Drag to move"><b>⚾ BP</b><span class="c"></span><button class="x">✕ Close</button></div><div class="r"></div><div class="p"><div class="g"></div><div class="w" role="button"></div></div>' +
    '<div class="k" data-pnskip>' + [['7', 'Left field'], ['8', 'Middle'], ['9', 'Right field']].map(([s, t]) => '<button data-s="' + s + '" title="Swing"><b></b>' + t + '</button>').join('') + '</div><div class="n">Just practice, nothing counts. It closes by itself when you are up.<span></span></div>';
  document.body.appendChild(box);
  $('.x').onclick = () => bpClose();
  $('.w').onclick = () => focus();
  /* the buttons press the same key, and never take the keyboard away from the game */
  $('.k').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); focus(); const w = win(); if (w) w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: b.dataset.s, code: 'Digit' + b.dataset.s, bubbles: true, cancelable: true })); });
  let d = null; const h = $('.h');
  h.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button')) return; const r = box.getBoundingClientRect(); d = [e.clientX - r.left, e.clientY - r.top]; h.setPointerCapture(e.pointerId); e.preventDefault(); });
  h.addEventListener('pointermove', e => { if (d) put(e.clientX - d[0], e.clientY - d[1]); });
  h.addEventListener('pointerup', () => { if (!d) return; d = null; const r = box.getBoundingClientRect(); X.LS('sbXY_bpW', JSON.stringify([r.left / innerWidth, r.top / innerHeight])); side(false); focus(); });
  addEventListener('resize', () => { if (B) size(); });
}
function side(on) { const R = document.documentElement; on = on && innerWidth - box.offsetWidth >= 800; if (on) R.style.setProperty('--bpW', box.offsetWidth + 28 + 'px'); R.classList.toggle('bpSide', on); }
function put(x, y) { box.style.left = Math.max(0, Math.min(innerWidth - box.offsetWidth, x)) + 'px'; box.style.top = Math.max(0, Math.min(innerHeight - box.offsetHeight, y)) + 'px'; }
function size() { const h = Math.max(300, Math.min(760, innerHeight - 238)), k = h / H; box.style.setProperty('--h', h + 'px'); box.style.setProperty('--w', Math.round(W / 3 * k) + 'px'); box.style.setProperty('--k', k); box.style.setProperty('--f', Math.min(1, W / 3 * k / 365).toFixed(3));
  let v = null; try { v = JSON.parse(X.LS('sbXY_bpW') || 'null'); } catch (e) { } if (Array.isArray(v) && isFinite(v[0]) && isFinite(v[1])) { side(false); put(v[0] * innerWidth, v[1] * innerHeight); } else { side(true); put(innerWidth - box.offsetWidth - 16, (innerHeight - box.offsetHeight) / 2); } }   /* once he has moved it, it stays where he put it */
/* the keys he has now, and his controller's buttons beside them while one is connected */
const PID = { 7: 'ppL', 8: 'power', 9: 'ppR' };
function labels(w) { let P = null; try { P = w && w.__pad && w.__pad.info() && w.__padKeys; } catch (e) { }
  box.querySelectorAll('.k button').forEach(b => { const s = b.dataset.s, t = keyOf(s) + (P ? ' / ' + P.btn(PID[s]) : ''); if (b.firstChild.textContent !== t) b.firstChild.textContent = t; });
  const e = $('.n span'), t = P ? ' ' + P.btn('pause') + ' on the controller: back to the event page.' : ''; if (e.textContent !== t) e.textContent = t; return P; }
function focus() { try { B.f.focus(); B.f.contentWindow.focus(); } catch (e) { } }
export function bpStart() {
  if (B || !X.can()) return; const s = X.seed(); if (!s) return; if (!box) build();
  const f = document.createElement('iframe'); f.title = 'Batting practice'; f.allow = 'autoplay'; $('.g').replaceChildren(f);
  B = { f, n: 0, t0: Date.now(), up: false }; $('.r').textContent = ''; $('.c').textContent = X.name(); box.style.display = 'block'; size();
  labels(null);
  f.src = '../index.html?home=0&mp=1&watch=1&bpw=1&dbn=999&evname=' + encodeURIComponent('Batting practice') + '&rpls=' + encodeURIComponent(JSON.stringify(s)) + '&v=' + Date.now().toString(36); tick(); X.changed(); }
export function bpClose() { if (!B) return; B = null; side(false); box.style.display = 'none'; $('.g').replaceChildren(); X.changed(); }   /* the whole game goes away with its frame: no sound, no work left behind */
function tick() {
  if (!B) return; if (!X.can()) return bpClose();
  const w = win(), v = $('.w'); let up = false; try { up = !!(w && w.__gameReady && w.__gameReady()); } catch (e) { }
  if (up && !B.up) { B.up = true; const st = w.document.createElement('style'); st.textContent = '#pitchCall{display:none!important}'; w.document.head.appendChild(st); if (!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '')) focus(); }   /* never out of a line he is typing */
  if (!B.up) { v.className = 'w on'; v.textContent = Date.now() - B.t0 > 60000 ? 'This is taking long. Close it and try again.' : 'Batting practice is loading…'; return; }
  const on = has(), P = labels(w); w.__lbHold = !on;
  const sh = w.__bpSide ? w.__bpSide * 90 + 'px' : '0px'; if (B.sh !== sh) { B.sh = sh; box.style.setProperty('--s', sh); }   /* a little toward the hitter, so he is not cut in half */
  v.className = 'w' + (on ? '' : ' off'); v.style.display = on ? 'none' : 'flex'; v.textContent = on ? '' : P ? 'Press ' + P.name(0) + ' or click here to hit' : 'Click here to hit';
  const o = w.__bpRes, T = w.__bpTot; if (!o || o.n === B.n) return; B.n = o.n;
  const e = document.createElement('span'), m = document.createElement('small'); e.className = o.k; e.textContent = o.t + (o.ft ? ' ' + o.ft + ' ft' : ''); m.textContent = o.ms; if (o.ms) e.appendChild(m); $('.r').replaceChildren(e);
  const q = w.document.getElementById('pitchCall'); if (q && q.textContent) { const c = document.createElement('span'); c.className = 'pc'; c.textContent = q.textContent; c.style.background = q.style.background; $('.r').appendChild(c); }   /* the strike call beside it */
  if (T) $('.c').textContent = T.hr + ' HR in ' + T.sw + (T.sw === 1 ? ' swing' : ' swings') + (T.long ? ', long ' + T.long + ' ft' : ''); }
