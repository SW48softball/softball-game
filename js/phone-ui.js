/* ==== phoneui 2026-12-14 (phone version, branch/phonetest only until after the Dec 16 launch): phones and iPads (PHONE_LITE) get a roomier batter screen.
   Computers never get the phoneUI class, so nothing here changes them.
   - the sound sliders strip and the Light Graphics box leave the top bar (sound stays in Menu; phones always draw light)
   - DW 2026-12-14: the derby score box is just Points + pitches left (#phHud, top right); the full box (#derbyHud) is hidden
   - DW 2026-12-14: one set of swing buttons only (the SWING keypad on the left); the old right-hand touch pad
     (Pull pwr/Power/Gap/Pull/Cut/Hole/Keep/SWING, Buttons on/off, its menu and Pitch buttons) is hidden in the derby. A Pause button sits in the top right. ==== */
(function(){ try{ if(typeof PHONE_LITE==='undefined' || !PHONE_LITE) return; var R=document.documentElement; R.classList.add('phoneUI');
  var st=document.createElement('style'); st.id='phoneUiCss';
  st.textContent='html.phoneUI #annVolTop, html.phoneUI #liteTop{display:none!important}'
   +'html.phoneUI.derbyOn #derbyHud{display:none!important}'
   +'html.phoneUI.derbyOn #touch{display:none!important}'
   +'html.phoneUI #windChip{transform:scale(.85);transform-origin:top right}'
   +'#phHud{position:fixed;z-index:60;top:calc(env(safe-area-inset-top,0px) + 6px);right:calc(env(safe-area-inset-right,0px) + 8px);display:flex;gap:8px;align-items:center;font:800 20px/1 "Barlow Condensed",system-ui,sans-serif;color:#fff;pointer-events:none}'
   +'#phHud .b{background:rgba(8,14,24,.72);border:1px solid rgba(255,214,0,.55);border-radius:10px;padding:6px 12px;letter-spacing:.04em}'
   +'#phHud .b i{font-style:normal;color:#ffd600;margin-left:6px;font-size:24px}'
   +'#phPause{pointer-events:auto;all:unset;cursor:pointer;background:rgba(8,14,24,.72);border:1px solid rgba(255,255,255,.45);border-radius:10px;padding:8px 14px;font:800 18px/1 "Barlow Condensed",system-ui,sans-serif;color:#fff;letter-spacing:.05em;pointer-events:auto}'
   +'#phPause.on{background:#c8102e;border-color:#fff}';
  document.head.appendChild(st);
  var hud=null, last='';
  function build(){ hud=document.createElement('div'); hud.id='phHud';
    hud.innerHTML='<div class="b" id="phPts">POINTS<i>0</i></div><div class="b" id="phLeft">PITCHES LEFT<i>-</i></div><button id="phPause" type="button" title="Pause or resume the game">&#10074;&#10074; PAUSE</button>';
    document.body.appendChild(hud);
    var pb=hud.querySelector('#phPause');
    pb.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); try{ if(window.__setPaused) window.__setPaused(!window.__paused); }catch(x){} upd(); },true); }
  function upd(){ try{ if(!R.classList.contains('derbyOn')){ if(hud) hud.style.display='none'; return; } if(!hud) build(); hud.style.display='';
      var D=window.__DB, d=D&&D.st, p=d&&d.list&&d.list[d.i]||{};
      var ptsEl=document.querySelector('#derbyHud .dbPtsN'), pts=ptsEl?ptsEl.textContent:String(p.hr|0);
      var left='-'; if(d){ var N=(typeof dbLim==='function')?dbLim(d,p):(p.lim||d.N||0); left=d.over?'0':String(Math.max(0,N-(p.sw|0))); }
      var pz=!!window.__paused, k=pts+'|'+left+'|'+pz+'|'+(d&&d.over?1:0);
      if(k===last) return; last=k;
      hud.querySelector('#phPts i').textContent=pts; hud.querySelector('#phLeft').innerHTML=(d&&d.over?'FINAL':'PITCHES LEFT')+'<i>'+(d&&d.over?'':left)+'</i>';
      var pb=hud.querySelector('#phPause'); pb.classList.toggle('on',pz); pb.innerHTML=pz?'&#9654; RESUME':'&#10074;&#10074; PAUSE'; }catch(e){} }
  function go(){ if(!document.body) return setTimeout(go,200); upd(); if(window.__every) window.__every(upd,250); else setInterval(upd,250); }
  go(); }catch(e){ try{ console.warn('phoneui',e); }catch(_){} } })();
