/* evtypes 2026-12-27 (DW: "make sure there is a tool tip for each kind of event to explain what each is"). Chrome never shows a title on the lines of an open
   drop-down, so with a mouse the two lists on the Create an event form (Kind of event, Event type) open as our own list: resting on a line shows its tip beside it.
   Phones and iPads keep their own drop-down. The round ? button by both opens every type with its explanation; a click or tap on one picks it.
   typeTips([[select id, value => text], ...]) can be called every time the form opens. */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let box = null, tip = null, mouse = false, from = null;
const css = `#etBox{position:fixed;z-index:100000;background:#0d1a28;color:#fff;border:1px solid #3d6fa8;border-radius:8px;box-shadow:0 10px 34px rgba(0,0,0,.65);overflow:auto;font-size:15px;box-sizing:border-box}
#etBox .etL{padding:7px 12px;cursor:pointer;line-height:1.3}#etBox .etL.sel{color:#ffd23f;font-weight:700}#etBox .etL:hover,#etBox .etL.on{background:#1f4f8a}#etBox .etL.dis{color:#777;cursor:default}
#etBox.all .etL{padding:9px 14px;border-bottom:1px solid #22384f}#etBox.all .etL b{display:block;color:#ffd23f}#etBox.all .etL span{font-weight:400;color:#d5e2f0;font-size:14px;line-height:1.4}
#etBox .etH{position:sticky;top:0;background:#14283d;padding:8px 14px;display:flex;align-items:center;gap:10px;font-weight:700}
#etTip{position:fixed;z-index:100001;max-width:330px;background:#fff8dc;color:#111;border-radius:8px;padding:9px 12px;font-size:14px;line-height:1.4;box-shadow:0 6px 22px rgba(0,0,0,.55);pointer-events:none;box-sizing:border-box}
.etQ{margin:-4px 0 -4px 7px!important;padding:0!important;width:24px;height:24px;min-height:0!important;border-radius:50%!important;font-size:14px!important;font-weight:800;line-height:1!important;vertical-align:middle}`;
const close = () => { if (box) box.remove(); if (tip) tip.remove(); box = tip = from = null; };
const pick = (sel, o) => { if (o.disabled) return; close(); if (sel.value !== o.value) { sel.value = o.value; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); } sel.focus({ preventScroll: true }); };
function showTip(line, text) { if (tip) tip.remove(); tip = null; if (!text) return; tip = document.createElement('div'); tip.id = 'etTip'; tip.textContent = text; document.body.appendChild(tip);
  const r = line.getBoundingClientRect(), b = box.getBoundingClientRect(), t = tip.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  let x = b.right + 8, y = r.top; if (x + t.width > W - 6) x = b.left - t.width - 8; if (x < 6) { x = Math.max(6, Math.min(b.left, W - t.width - 6)); y = b.bottom + 4; if (y + t.height > H - 6) y = b.top - t.height - 4; }   /* no room beside the list: under it, or over it */
  tip.style.left = x + 'px'; tip.style.top = Math.max(6, Math.min(y, H - t.height - 6)) + 'px'; }
function open(sel, text, all) { close(); from = sel; box = document.createElement('div'); box.id = 'etBox'; if (all) box.className = 'all'; else box.setAttribute('role', 'listbox');
  if (all) { const h = document.createElement('div'); h.className = 'etH'; h.innerHTML = '<span style="flex:1">What each one is. Pick one:</span><button type="button">Close</button>'; h.querySelector('button').onclick = close; box.appendChild(h); }
  for (const o of sel.options) { const l = document.createElement('div'); l.className = 'etL' + (o.selected ? ' sel' : '') + (o.disabled ? ' dis' : ''); l.dataset.v = o.value; const T = text(o.value);
    l.innerHTML = all ? '<b>' + esc(o.textContent) + '</b><span>' + esc(T) + '</span>' : esc(o.textContent); l.onclick = () => pick(sel, o); if (!all) l.onmouseenter = () => showTip(l, T); box.appendChild(l); }
  document.body.appendChild(box); const r = sel.getBoundingClientRect(), H = innerHeight, W = innerWidth;
  if (all) { const w = Math.min(620, W - 20); Object.assign(box.style, { width: w + 'px', left: (W - w) / 2 + 'px', top: '10px', maxHeight: H - 20 + 'px' }); box.style.top = Math.max(10, (H - box.offsetHeight) / 2) + 'px'; return; }
  box.style.minWidth = r.width + 'px'; box.style.maxWidth = Math.min(560, W - 12) + 'px'; const dn = H - r.bottom - 10, up = r.top - 10, h = box.offsetHeight, below = h <= dn || dn >= up;
  box.style.maxHeight = (below ? dn : up) + 'px'; box.style.left = Math.max(6, Math.min(r.left, W - box.offsetWidth - 6)) + 'px'; box.style.top = (below ? r.bottom + 2 : Math.max(8, r.top - Math.min(h, up) - 2)) + 'px';
  const on = box.querySelector('.sel'); if (on) on.scrollIntoView({ block: 'nearest' }); }
export function typeTips(list) {
  if (!document.getElementById('etCss')) { const s = document.createElement('style'); s.id = 'etCss'; s.textContent = css; document.head.appendChild(s);
    addEventListener('pointerdown', e => { mouse = e.pointerType === 'mouse'; if (box && !box.contains(e.target) && e.target !== from) close(); }, true);
    addEventListener('keydown', e => { if (box && e.key === 'Escape') { e.stopPropagation(); close(); } else if (box && e.key === 'Tab') close(); }, true);
    addEventListener('resize', close); addEventListener('scroll', e => { if (box && !box.contains(e.target) && !box.classList.contains('all')) close(); }, true); }
  for (const [id, text] of list) { const sel = document.getElementById(id); if (!sel || sel.__et) continue; sel.__et = 1;
    sel.addEventListener('mousedown', e => { if (!mouse || e.button || sel.disabled) return; e.preventDefault(); sel.focus({ preventScroll: true }); if (box && from === sel) close(); else open(sel, text); });
    sel.addEventListener('change', close);
    const l = document.querySelector('label[for="' + id + '"]'); if (l) { const q = document.createElement('button'); q.type = 'button'; q.className = 'etQ'; q.textContent = '?'; q.title = q.ariaLabel = 'What is each one? See every choice explained'; q.onclick = e => { e.preventDefault(); if (!sel.disabled) open(sel, text, true); }; l.append(q); } } }
