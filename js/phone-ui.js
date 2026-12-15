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
   +'#phPause.on{background:#c8102e;border-color:#fff}'
   +'html.phoneUI #exitBtn{pointer-events:auto!important}'   /* phonefix 2026-12-15: the header is pointer-events none on phones; Close game must still take taps */
   +'html.phoneUI .stage .hud, html.phoneUI .stage .hud *{pointer-events:none!important}'
   +'html.phoneUI #ctBox, html.phoneUI #wuTag{pointer-events:none!important;cursor:default!important}'
   +'html.phoneUI #pauseBanner{cursor:pointer!important}';
  document.head.appendChild(st);
  /* phonefix 2026-12-15 (DW: "moving things around the screen seem to mess them up"): no dragging on phones/iPads.
     Every box stays in its phone spot; saved spots from earlier drags are cleared; a tap on PAUSED resumes. */
  try{ for(var i=localStorage.length-1;i>=0;i--){ var k=localStorage.key(i); if(/^sb(XY_|PauseXY|DerbyXY|DerbyResXY|BpResXY|SprXY)/.test(k)) localStorage.removeItem(k); } }catch(e){}
  var NODRAG={keyOv:1,pauseBanner:1,derbyHud:1,bpHud:1,ctBox:1,wuTag:1,psbPanel:1,drillPanel:1,sprBox:1,result:1};
  window.addEventListener('pointerdown',function(e){ try{ var path=e.composedPath?e.composedPath():[e.target], hit=null;
      for(var j=0;j<path.length;j++){ var n=path[j]; if(!n||!n.tagName) continue; if(/^(BUTTON|INPUT|SELECT|TEXTAREA|A|LABEL)$/.test(n.tagName)) return; if(n.id&&NODRAG[n.id]){ hit=n; break; } }
      if(!hit) return; e.stopPropagation(); e.preventDefault();
      if(hit.id==='pauseBanner' && window.__setPaused) window.__setPaused(false); }catch(x){} },true);
  function unclash(){ try{ var w=document.getElementById('wuTag'), k=document.getElementById('keyOv'); if(!w||!k||w.style.display==='none'||k.style.display==='none') return;
      var a=w.getBoundingClientRect(), b=k.getBoundingClientRect(); if(!a.width||!b.width) return;
      if(a.left<b.right && a.right>b.left && a.bottom>b.top-6 && a.top<b.bottom){ var t=parseFloat(getComputedStyle(w).top)||0; w.style.top=Math.max(4,t-(a.bottom-b.top+8))+'px'; } }catch(e){} }
  function pzText(){ try{ var pb=document.getElementById('pauseBanner'); if(!pb) return; var d=pb.querySelector('div'); if(d && /Space/.test(d.textContent)) d.textContent='Tap here or RESUME to play'; }catch(e){} }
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
  function tick(){ upd(); unclash(); pzText(); }
  function go(){ if(!document.body) return setTimeout(go,200); tick(); if(window.__every) window.__every(tick,250); else setInterval(tick,250); }
  go(); }catch(e){ try{ console.warn('phoneui',e); }catch(_){} } })();
