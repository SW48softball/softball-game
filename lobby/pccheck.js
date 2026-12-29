/* pccheck 2026-12-10 (DW): "Check my computer" + Light graphics for the game's opening screen and the online lobby.
   The full 6-second smoothness check stays in the game (it needs the ballpark drawing); this checks what can be checked anywhere:
   is the browser using the graphics card, which graphics chip, memory and processor cores. Light graphics = localStorage sbLite. */
(function(){
  if (window.__pcCheckUI) return;
  var REQ = 'What you need to play smoothly: a computer from about the last 6 years with a graphics card or newer built-in graphics ' +
    '(Intel Iris Xe, AMD Radeon, Apple M1 or newer), 8 GB of memory, Chrome or Edge with graphics acceleration turned on, and a laptop plugged in. ' +
    'If your computer is older or the game stutters, tick Light graphics.';
  var st = document.createElement('style');
  st.textContent = '.pcRow{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:8px 0 4px;font:600 13px system-ui,sans-serif;color:#c9d4e3}' +
    '.pcBtn{background:#1d2a44;color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:7px;padding:5px 11px;font:700 13px system-ui,sans-serif;cursor:pointer}' +
    '.pcBtn:hover{background:#26375a}.pcLite{display:inline-flex!important;align-items:center;gap:5px;cursor:pointer;white-space:nowrap;margin:0!important;width:auto!important}.pcLite input{width:auto!important;margin:0!important}.pcInfo{cursor:help;color:#8fb3d9;border-bottom:1px dotted #8fb3d9}' +
    '#pcPop{position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:2147483002;background:rgba(10,16,26,.98);color:#eef3f8;border:2px solid #4fc3f7;border-radius:12px;padding:14px 18px;width:min(480px,92vw);font:500 14px/1.45 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.6);text-align:left}' +
    '#pcPop h3{margin:0 0 6px;font:800 22px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.04em}#pcPop .v{font:800 28px "Barlow Condensed",system-ui,sans-serif}#pcPop ul{margin:6px 0 0 18px;padding:0}#pcPop .k{color:#9fb0c3;font-size:12px}';
  document.head.appendChild(st);
  function lite(){ try { return localStorage.getItem('sbLite') === '1'; } catch (e) { return false; } }
  function xlite(){ try { return localStorage.getItem('sbXLite') === '1'; } catch (e) { return false; } }
  /* xlite 2026-12-18 (DW approved Extra Light, game v628): Extra Light = sbXLite '1' and also Light; unticking Light turns Extra Light off too. The game reads sbXLite at load. */
  function setG(l, x){ try { localStorage.setItem('sbLite', l ? '1' : '0'); localStorage.setItem('sbXLite', x ? '1' : '0'); } catch (_) {}
    document.querySelectorAll('.pcLiteBox').forEach(function (b) { b.checked = !!l && !x; });   /* DW 12-18: "When I check extra light it checks them both": the boxes are a choice, one or the other (Extra Light still includes Light inside the game) */ document.querySelectorAll('.pcXLiteBox').forEach(function (b) { b.checked = !!x; }); }
  function info(){
    var c = document.createElement('canvas'), gl = null; try { gl = c.getContext('webgl2') || c.getContext('webgl'); } catch (e) {}
    var r = '', soft = false;
    if (gl) { try { var x = gl.getExtension('WEBGL_debug_renderer_info'); r = String(x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); } catch (e) {}
      soft = /swiftshader|llvmpipe|software|basic render|softpipe/i.test(r); try { var l = gl.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); } catch (e) {} }
    var mem = navigator.deviceMemory || 0, cores = navigator.hardwareConcurrency || 0;
    var oldIntel = /intel/i.test(r) && !/iris|arc/i.test(r);   /* plain Intel HD / UHD graphics */
    return { gl: !!gl, r: r.replace(/^ANGLE \(|\)$/g, ''), soft: soft, mem: mem, cores: cores, oldIntel: oldIntel };
  }
  function close(){ var p = document.getElementById('pcPop'); if (p) p.remove(); }
  function show(){
    close(); var I = info(), tips = [], v, col;
    if (!I.gl) { v = 'Can\'t play'; col = '#ff6b6b'; tips.push('This browser can\'t draw 3D graphics. Use Chrome or Edge, and turn on graphics acceleration.'); }
    else if (I.soft) { v = 'Graphics card is off'; col = '#ff6b6b'; tips.push('Your browser is not using the graphics card, so the game will stutter. Turn on graphics acceleration (Chrome: chrome://settings/system, Edge: edge://settings/system, "Use graphics acceleration when available"), then restart the browser. This is the biggest fix.'); }
    else if (I.oldIntel || (I.mem && I.mem <= 4) || (I.cores && I.cores <= 2)) { v = 'Might stutter'; col = '#ffd54a'; tips.push('Your computer may be on the slow side for this game. Tick <b>Light graphics</b>.'); }
    else { v = 'Looks good'; col = '#9fe39f'; tips.push('Your computer should run the game smoothly.'); }
    if (I.gl && !I.soft) tips.push('In the game, the top bar\'s <b>Check smoothness</b> button measures it for real while the game is drawing.');
    if (v !== 'Looks good' && I.gl && !lite()) tips.push('<button type="button" class="pcBtn pcGoLite">Turn on Light graphics</button>');
    tips.push('Close other tabs and programs, and plug a laptop in (battery saver slows the graphics).');
    var p = document.createElement('div'); p.id = 'pcPop';
    p.innerHTML = '<h3>CHECK MY COMPUTER/DEVICE</h3><div class="v" style="color:' + col + '">' + v + '</div>' +
      '<div class="k">Graphics: ' + (I.r || 'unknown') + (I.mem ? ' · memory about ' + I.mem + ' GB' + (I.mem >= 8 ? ' or more' : '') : '') + (I.cores ? ' · ' + I.cores + ' processor threads' : '') + (xlite() ? ' · Extra Light graphics on' : lite() ? ' · Light graphics on' : '') + '</div>' +
      '<ul>' + tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul><div class="k" style="margin-top:8px">' + REQ + '</div>' +
      '<button type="button" class="pcBtn pcClose" style="margin-top:10px">Close</button>';
    p.addEventListener('click', function (e) { e.stopPropagation(); if (e.target.closest('.pcClose')) close();
      if (e.target.closest('.pcGoLite')) { try { localStorage.setItem('sbLite', '1'); } catch (_) {} document.querySelectorAll('.pcLiteBox').forEach(function (b) { b.checked = true; }); show(); } });
    (document.querySelector('#teamPick.home') || document.body).appendChild(p);   /* the game's opening screen hides everything outside it */
  }
  window.__pcCheck = show;
  window.__pcCheckUI = function (where, how) {   /* adds the row: how = 'after' (default) or 'append' */
    if (!where || document.querySelector('.pcRow[data-for="' + (where.id || '') + '"]')) return;
    var r = document.createElement('div'); r.className = 'pcRow'; r.dataset.for = where.id || '';
    r.innerHTML = '<button type="button" class="pcBtn pcRun" title="' + REQ.replace(/"/g, '&quot;') + '">🖥 Check my computer/device ' + (window.__lbMob ? '(takes 1 second)' : '(takes about 45 seconds)') + '</button>' +   /* DW 12-28: say how long it takes. Computers: 28 s once the game is up (3 pitches go by, then 6 s of measuring) + loading; phones get the quick check */
      '<label class="pcLite" title="Lighter graphics for slower computers: smaller batter screen drawing, no flag animation, no smoothing on the field view."><input type="checkbox" class="pcLiteBox"' + (lite() && !xlite() ? ' checked' : '') + '> Use Light Graphics</label>' +
      '<label class="pcLite" title="Even lighter than Light graphics, for computers that still stutter: the lightest batter screen and field drawing. Turns Light graphics on too."><input type="checkbox" class="pcXLiteBox"' + (xlite() ? ' checked' : '') + '> Extra Light</label>' +
      '<span class="pcInfo" title="' + REQ.replace(/"/g, '&quot;') + '">Computer specs needed</span>';
    r.querySelector('.pcRun').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (window.__pcRunReal) return window.__pcRunReal(); show(); });   /* lobby 2026-12-16: a real in-game test */
    r.querySelector('.pcLiteBox').addEventListener('change', function (e) { e.stopPropagation(); setG(e.target.checked, false);
      if (window.__smoothCheck) location.reload(); });
    r.querySelector('.pcXLiteBox').addEventListener('change', function (e) { e.stopPropagation(); setG(false, e.target.checked) || (e.target.checked && setG(true, true));   /* ticking = Extra Light (Light inside); unticking = full graphics */
      if (window.__smoothCheck) location.reload(); });   /* inside the game the graphics are set up at load */
    r.querySelector('.pcInfo').addEventListener('click', function (e) { e.stopPropagation(); show(); });
    if (how === 'append') where.appendChild(r); else where.after(r);
  };
})();
