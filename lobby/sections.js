/* evsec 2026-12-26 (DW: "show all the different sections of an event as minimized ... Yes keep the section that matters open"):
   every section of the event page has a bar that opens and closes it.
   Phones start with everything closed but the scores once hitting starts (before that the hitter pick, which has no bar and is always open).
   Computers start with everything open. What a person opens or closes is remembered, separately for phones and computers (localStorage sbEvSec).
   A closed section only gets the class secShut on its parts, so the code that draws them doesn't have to know. */
const $ = id => document.getElementById(id);
const PH = matchMedia('(max-width:820px),(pointer:coarse) and (max-height:500px)');
const SEC = {   /* the bar, and the parts it opens and closes */
  rules: { bar: '#evRules>.secH', parts: ['evRules'] },
  board: { bar: '#bdHead', parts: ['finStand', 'boardT', 'ctKey'] },
  out: { bar: '#outStand>.secH', parts: ['outStand'] },
  bracket: { bar: '#brkH', parts: ['bracket'] },
  chat: { bar: '#chatH', parts: ['chat', 'chatRow'] },
  users: { bar: '#usersH', parts: ['evOnList'] },
  voice: { bar: '#voiceH', parts: ['voiceBox'] },
};
const NAME = { rules: 'the event settings', board: 'this list', out: 'the final standings', bracket: 'the bracket', chat: 'the event chat', users: 'the users in the lobby', voice: 'voice' };
/* evfold 2026-12-28 (DW: "Minimize the event description after the 1st round"): once round 1 is over the event settings fold up for everyone, whatever he remembered.
   Opening them again counts for this event only (rulesFor) and isn't remembered. */
let r1Over = false, evNow = null, rulesFor = null;
/* livescore 2026-12-28 (DW: "its in the finals and I don't seem to get to watch the scores"): he had closed the scores once and that was remembered for every event after it.
   Once hitting starts, the scores and final standings are always open; Hide counts only until the next round (boardOff) and isn't remembered. */
let rnd = 0, boardOff = null; const boardNow = () => evNow + ':' + phase + ':' + rnd;
let phase = 0, onOpen = null, onUsers = null, usersOn = false;   /* phase: 0 before the start, 1 hitting, 2 finished */
let saved = {}; try { saved = JSON.parse(localStorage.getItem('sbEvSec')) || {}; } catch (e) { }
const dev = () => PH.matches ? 'p' : 'c';
const keyOf = k => k === 'board' ? 'board0' : k;   /* only the players list before the start is remembered */
/* onlist 2026-12-27 (DW: "don't show who is online unless they click"): the users list starts closed everywhere and isn't remembered; it is only read while it is open */
const isOpen = k => { if (k === 'users') return usersOn; if (k === 'rules' && r1Over) return !!evNow && rulesFor === evNow; if (k === 'board' && phase > 0) return boardOff !== boardNow(); const v = (saved[dev()] || {})[keyOf(k)]; return v === 0 || v === 1 ? !!v : dev() === 'c'; };
const setText = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };

function paint() {
  for (const k in SEC) {
    const h = document.querySelector('#vEvent ' + SEC[k].bar); if (!h) continue; const on = isOpen(k);
    h.classList.add('secH'); h.dataset.sec = k; h.classList.toggle('secOff', !on);
    let b = h.querySelector('.secT'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'secT'; h.appendChild(b); }
    setText(b, on ? 'Hide ▴' : 'Show ▾'); b.setAttribute('aria-expanded', on); const t = (on ? 'Hide ' : 'Show ') + NAME[k]; if (b.title !== t) { b.title = t; b.setAttribute('aria-label', t); }
    for (const id of SEC[k].parts) { const p = $(id); if (p) p.classList.toggle('secShut', !on); }
  }
}
/* i: {ev: event id, r1Over: round 1 is over, phase, bracket: title or '', chat: [{at, me}], eid, since: when he came in, voiceOn, voice} ; only what is given is changed */
let seen = { eid: null, at: 0 }, chat = [];   /* seen.at: messages after this are new */
const oldPage = () => !$('brkH');   /* a page saved before this change: leave it as it was */
export function secSync(i) {
  if (oldPage()) return;
  if (i.phase != null) phase = i.phase;
  if (i.rnd != null) rnd = i.rnd;
  if (i.r1Over != null) { r1Over = i.r1Over; evNow = i.ev; }
  if (i.bracket != null) { setText($('brkT'), i.bracket); $('brkH').classList.toggle('hide', !i.bracket); }
  if (i.voice != null) setText($('voiceN'), (i.voice ? '(' + i.voice + ')' : '') + (i.voiceOn ? ' · you are on' : ''));
  if (i.chat) { chat = i.chat; if (seen.eid !== i.eid) seen = { eid: i.eid, at: i.since }; }
  paint(); chatNew();
}
/* closed chat: how many messages came in since it was last open (or since he came into the event) */
function chatNew() {
  if (isOpen('chat')) seen.at = chat.reduce((a, m) => Math.max(a, m.at || 0), seen.at);
  const n = chat.filter(m => (m.at || 0) > seen.at && !m.me).length;
  setText($('chatN'), chat.length ? '(' + chat.length + ')' : ''); setText($('chatNew'), n ? n + ' new' : ''); $('chatNew').classList.toggle('hide', !n);
}
export function secUsers(on) { if (oldPage()) return; usersOn = on; paint(); }
export function secInit(opened, users) {
  if (oldPage()) return;
  onOpen = opened; onUsers = users; paint();
  $('vEvent').addEventListener('click', e => { const h = e.target.closest('.secH'); if (!h || e.target.closest('a')) return;
    const k = h.dataset.sec, on = !isOpen(k), d = dev(); if (k === 'users') { if (onUsers) onUsers(on); return; }
    if (k === 'rules' && r1Over) { rulesFor = on ? evNow : null; paint(); return; }
    if (k === 'board' && phase > 0) { if (!on && !e.target.closest('.secT')) return; /* only the button closes the scores, not a click on the title or clock */ boardOff = on ? null : boardNow(); paint(); if (on && onOpen) onOpen(k); return; } (saved[d] = saved[d] || {})[keyOf(k)] = on ? 1 : 0;
    try { localStorage.setItem('sbEvSec', JSON.stringify(saved)); } catch (x) { }
    paint(); chatNew(); if (on && onOpen) onOpen(k); });
  PH.addEventListener('change', () => { paint(); if (onOpen) onOpen('turned'); });
}
/* what Brodie's tour can point at: the thing itself, or the bar of its section while that is closed */
export function secSpot(el) { if (!el || el.offsetParent) return el; const p = el.closest('.secShut'); if (!p) return el;
  const k = Object.keys(SEC).find(x => SEC[x].parts.includes(p.id)); return document.querySelector('#vEvent ' + SEC[k].bar) || el; }
