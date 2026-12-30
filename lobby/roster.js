/* See the Hitters (DW 2026-12-29): "Unless a user creates a tournament they can't look at the players. Create a look at who is in the game and make sure they
   know to click their name to pull up their player page. Hovering over the name should show them standing at the plate just like in the create tournament."
   The button is in the lobby's row of big buttons. Same teams, order and columns as the list in Create an event, read from the same place, so a new hitter is here by himself.
   A click opens the player page (the a.pcard click in lobby.js); the hover picture is the one from the hitter lists there (it looks for .roP). */
let X = null;
const tn = t => t === 'Legends' ? 'All Time Legends' : t;   /* DW 2026-12-29: only this page calls them that */
/* X: {esc, dn, bh, teams, prac: Set of hitters only practice may use, show(id, on)} */
export function rosInit(x) { X = x; const row = document.getElementById('playRow'); if (!row || document.getElementById('rosBtn')) return;
  const b = document.createElement('button'); b.id = 'rosBtn'; b.className = 'bigBtn'; b.textContent = '👀 SEE THE HITTERS'; b.title = 'See every hitter in the game. Click a name for the player page.'; b.style.cssText = 'background:#4a2a6e;color:#fff;border-color:#c79bff';
  b.onclick = rosOpen; const d = document.getElementById('dcBtn'); if (d) d.after(b); else row.appendChild(b); }
export function rosOpen() { let m = document.getElementById('mRos'); const { esc, dn, bh, teams, prac, show } = X, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches, all = new Set(teams.flatMap(t => t[1]));
  if (!m) { m = document.createElement('div'); m.id = 'mRos'; m.className = 'modal hide'; document.body.appendChild(m);
    m.innerHTML = '<div class="card" style="width:min(1100px,100%)"><div style="display:flex;align-items:center;gap:10px"><h2 class="cond" style="font-size:24px;flex:1;margin:0">👀 Who\'s in the game: ' + all.size + ' hitters</h2><button id="rosX" title="Back to the lobby">Close</button></div>'
      + '<div id="rosTip" style="margin:8px 0;padding:9px 12px;border:1px solid var(--gold);border-radius:8px;background:#2a2208;font-size:16px"><b style="color:var(--gold)">👆 ' + (mouse ? 'Click' : 'Tap') + ' any name for the player page with real stats.</b>' + (mouse ? ' Point at a name to see the hitter at the plate.' : '') + '</div>'
      + '<input id="rosQ" type="search" autocomplete="off" maxlength="40" placeholder="Find a hitter or a team" aria-label="Find a hitter or a team"><div id="rosL" class="teams" style="margin-top:10px;grid-template-columns:repeat(auto-fill,minmax(' + (mouse ? 200 : 145) + 'px,1fr))"></div></div>';
    document.getElementById('rosX').onclick = () => show('mRos', false); m.addEventListener('click', e => { if (e.target === m) show('mRos', false); });
    m.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('roP')) e.target.click(); });
    document.getElementById('rosQ').oninput = draw; }
  function draw() { const q = document.getElementById('rosQ').value.trim().toLowerCase();
    document.getElementById('rosL').innerHTML = teams.map(([t, ns]) => { const l = !q || tn(t).toLowerCase().includes(q) ? ns : ns.filter(n => (dn(n) + ' ' + n).toLowerCase().includes(q)); if (!l.length) return '';
      return '<div class="t"><h3>' + esc(tn(t)) + '</h3>' + (ns.every(n => prac.has(n)) ? '<div class="muted" style="font-size:12px">Hit Now and practice events only</div>' : '')
        + l.map(n => '<div style="margin:' + (mouse ? 3 : 14) + 'px 0"><a class="pcard roP" role="button" tabindex="0" data-name="' + esc(n) + '" data-h="' + esc(n) + '" style="padding:' + (mouse ? '2px 0' : '7px 0') + ';color:#e9eef5;font-size:15px">' + esc(dn(n)) + '</a>' + bh(n) + '</div>').join('') + '</div>'; }).join('') || '<div class="muted">No hitter or team with that name.</div>'; }
  document.getElementById('rosQ').value = ''; draw(); show('mRos', true); m.querySelector('.card').scrollTop = 0; }
