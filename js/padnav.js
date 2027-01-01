/* padnav 2026-12-21 (DW): game controller reading + controller menus. Loaded by the game (index.html) and the online lobby (lobby/index.html).
   1) __pad.on(fn): reads the controller every 4 ms (not once per picture frame) while one is connected. fn(pad) gets
      {b:[pressed...], down(i), ax, ay, rx, ry, at}; `at` is when the button really went down on this page's real clock, so a swing is timed to the press.
   2) Menus: the stick or D-pad moves a gold box, A picks, B goes back, LB / RB jump sections, the right stick scrolls,
      left / right changes a drop-down. The lobby and the game each run a copy; own() says which one the controller is driving, and a press
      that changes the owner is never seen by the other side (every button must be let go first).
   Nothing runs without a controller except a check twice a second. */
(function(){ if(window.__pad) return;
  var LOBBY=/\/lobby\//.test(location.pathname) || !!document.getElementById('vLobby');
  var clock=window.__realNow||performance.now.bind(performance);
  function all(){ var L=[]; try{ L=[].slice.call(navigator.getGamepads?navigator.getGamepads():[]).filter(Boolean); }catch(e){}
    if(!L.length && window.parent!==window){ try{ L=[].slice.call(window.parent.navigator.getGamepads()).filter(Boolean); }catch(e){} } return L; }
  var isOn=function(x){ return !!(x&&(x.pressed||x.value>0.5)); }, lastIx=-1;
  function pick(){ var L=all(); if(!L.length) return null; var i, g; for(i=0;i<L.length;i++) if(L[i].buttons.some(isOn)){ lastIx=L[i].index; return L[i]; }   /* two pads plugged in: the one being pressed */
    for(i=0;i<L.length;i++) if(L[i].index===lastIx) return L[i]; for(i=0;i<L.length;i++) if(L[i].mapping==='standard') return L[i]; g=L[0]; return g; }
  var fns=[], prev=[], tPrev=0, tm=0, wait=true, grab=null, info=null;
  function read(){ var g=pick(), now=clock(); if(!g){ info=null; if(tm){ clearInterval(tm); tm=0; } prev=[]; wait=true; hideBox(); return; }
    if(!tm) tm=setInterval(read,4);
    if(!info||info.id!==g.id) info={id:String(g.id||''),std:g.mapping==='standard'};
    var b=g.buttons.map(isOn), p0=prev; prev=b; var ts=g.timestamp, at=(ts>tPrev && ts<=now)?ts:now; tPrev=now;
    var a=g.axes||[], P={b:b,ax:a[0]||0,ay:a[1]||0,rx:a[2]||0,ry:a[3]||0,std:g.mapping==='standard',at:at,down:function(i){ return b[i]&&!p0[i]; }};
    var o=own(); if(!o){ wait=true; hideBox(); return; }
    if(wait){ if(b.some(Boolean)) return; wait=false; }
    if(grab){ for(var j=0;j<b.length;j++) if(P.down(j)){ var gf=grab; grab=null; wait=true; try{ gf(j); }catch(e){ console.warn('pad',e); } return; } return; }   /* padkeys 2026-12-30: js/pad-keys.js waits for the button the player wants */
    try{ if(nav(P)) return; }catch(e){ console.warn('padnav',e); }
    for(var i=0;i<fns.length;i++) try{ fns[i](P); }catch(e){ console.warn('pad',e); } }
  addEventListener('gamepadconnected',read); setInterval(function(){ if(!tm) read(); },500);

  /* ---- who has the controller: the lobby page or the game inside it ---- */
  var ownV=true, ownAt=0;
  /* bppad 2026-12-31 (DW: "bp while you wait controller not working"): a third page can have it, the lobby's small batting practice window (lobby/waitbp.js says when: __bpPad). Then neither the lobby nor his own game waiting behind it gets a press */
  function inBP(w){ try{ return !!(w.__bpPad&&w.__bpPad()); }catch(e){ return false; } }
  function own(){ if(window.__bpWin) return inBP(window.parent); if(inBP(LOBBY?window:window.parent)) return false; if(LOBBY){ var t=clock(); if(t-ownAt>100){ ownAt=t; ownV=lobbyOwn(); } return ownV; }
    if(window.parent!==window){ try{ var p=window.parent.__pad; if(p) return !p.own(); }catch(e){} } return true; }
  function lobbyOwn(){ var f=document.getElementById('game'); if(!f||!f.offsetParent) return true; var r=f.getBoundingClientRect(); if(r.width<50||seen(document.getElementById('startGate'))) return true;
    return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)!==f; }

  /* ---- menus ---- */
  var GAMEBOX=['#padKeys','#phTips','#phBoxes','#phGate','#gpuPop','#pcardWrap','#boxWrap','#cpView','#dbStand','#keyGuide','#tsWrap','#capWrap','#dbPitAsk','#teamPick'];
  var seen=function(e){ if(!e||e.hidden) return false; var r=e.getBoundingClientRect(); if(r.width<2||r.height<2) return false; var s=getComputedStyle(e); return s.visibility!=='hidden'&&s.display!=='none'&&s.opacity!=='0'; };
  function gameRoot(){ for(var i=0;i<GAMEBOX.length;i++){ var e=document.querySelector(GAMEBOX[i]); if(seen(e)) return e; }
    var h=document.querySelector('header.open'); if(h) return h; return window.__paused?document.body:null; }
  /* lobby: the biggest box on top of the page (any pop-up), else the page itself */
  function lobbyRoot(){ var e=document.elementFromPoint(innerWidth/2,innerHeight/2), top=null; for(;e&&e!==document.body&&e!==document.documentElement;e=e.parentElement){ if(getComputedStyle(e).position==='fixed'){ var r=e.getBoundingClientRect(); if(r.width>=innerWidth*0.9&&r.height>=innerHeight*0.8&&e.id!=='play') top=e; } }
    if(top) return top; var m=document.getElementById('acctMenu'); if(seen(m)) return m; return document.body; }
  var SEL='button,select,input,textarea,summary,a[href],[role=button],[data-yt],[data-lcrep],.fgC,.fSelBox', SKIP='#keyOv,#touch,.board,.swpad,#phHud .b,.cu,[data-pnskip]';
  function items(root){ return [].slice.call(root.querySelectorAll(SEL)).filter(function(e){ if(e.disabled||e.type==='hidden'||(e.closest(SKIP))||!seen(e)) return false;
      var up=e.parentElement&&e.parentElement.closest('button,a[href],[data-yt],[data-lcrep],.fSelBox'); if(up&&root.contains(up)&&up!==root) return false;
      var r=e.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2; if(x<0||x>innerWidth||y<0||y>innerHeight) return true;   /* off screen: reachable, it scrolls into view */
      var t=document.elementFromPoint(x,y); if(!t||t===e||e.contains(t)||t.contains(e)) return true; if(t.tagName==='LABEL'&&t.control===e) return true;
      for(var s=t;s&&s!==root;s=s.parentElement) if(getComputedStyle(s).position==='fixed'&&!s.contains(e)) return false;   /* under another box */
      return clipped(e,root)?true:false; }); }
  function clipped(e,root){ for(var p=e.parentElement;p;p=p.parentElement){ if(p.scrollHeight>p.clientHeight+4&&/auto|scroll/.test(getComputedStyle(p).overflowY)) return true; if(p===root) break; } return false; }
  var cur=null, box=null, lastR=null, lastRoot=null, rep={}, boxOn=false;
  function hideBox(){ if(box&&boxOn){ box.style.display='none'; boxOn=false; } }
  function draw(){ if(!cur||!cur.isConnected){ hideBox(); return; } var r=cur.getBoundingClientRect(); lastR={left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};
    if(!box||!box.isConnected){ box=document.createElement('div'); box.id='padBox'; box.style.cssText='position:fixed;z-index:2147483600;pointer-events:none;border:4px solid #ffd13a;border-radius:10px;box-shadow:0 0 0 2px #000,0 0 18px rgba(255,209,58,.75);box-sizing:border-box'; document.body.appendChild(box); }
    box.style.display='block'; boxOn=true; box.style.left=(r.left-6)+'px'; box.style.top=(r.top-6)+'px'; box.style.width=(r.width+12)+'px'; box.style.height=(r.height+12)+'px'; }
  setInterval(function(){ if(boxOn) draw(); },100);
  ['mousedown','touchstart'].forEach(function(t){ addEventListener(t,function(e){ if(e.isTrusted) hideBox(); },true); });
  function set(e){ cur=e; if(!e) return; var r=e.getBoundingClientRect(); if(r.top<8||r.bottom>innerHeight-8||r.left<0||r.right>innerWidth||clipped(e,document.body)) e.scrollIntoView({block:'nearest',inline:'nearest'}); r=e.getBoundingClientRect(); if(r.top<60||r.bottom>innerHeight-40) e.scrollIntoView({block:'center',inline:'nearest'}); draw(); }
  function first(L,root){ var g=L.filter(function(e){ return e.id==='startGate'||e.id==='phGate'||e.id==='upCallGo'; })[0]; if(g) return g; if(lastR&&root===lastRoot) return near(L,lastR);
    return L.filter(function(e){ return /\bgo\b|bigBtn/.test(e.className)&&!off(e); })[0]||L.filter(function(e){ return !off(e); })[0]||L[0]; }
  function off(e){ var r=e.getBoundingClientRect(); return r.bottom<0||r.top>innerHeight; }
  function near(L,R){ var x=(R.left+R.right)/2,y=(R.top+R.bottom)/2,b=null,d=1e9; L.forEach(function(e){ var r=e.getBoundingClientRect(), q=Math.hypot((r.left+r.right)/2-x,(r.top+r.bottom)/2-y); if(q<d){ d=q; b=e; } }); return b; }
  function move(L,dx,dy){ var c=cur.getBoundingClientRect(), b=null, best=1e9; L.forEach(function(e){ if(e===cur) return; var r=e.getBoundingClientRect(), gap, side;
      if(dx){ gap=dx>0?r.left-c.right:c.left-r.right; if((dx>0?r.left+r.width/2-(c.left+c.width/2):(c.left+c.width/2)-r.left-r.width/2)<=2) return; side=Math.max(0,Math.max(r.top,c.top)-Math.min(r.bottom,c.bottom)); }
      else { gap=dy>0?r.top-c.bottom:c.top-r.bottom; if((dy>0?r.top+r.height/2-(c.top+c.height/2):(c.top+c.height/2)-r.top-r.height/2)<=2) return; side=Math.max(0,Math.max(r.left,c.left)-Math.min(r.right,c.right)); }
      if(gap<-Math.min(dx?r.width:r.height,dx?c.width:c.height)*0.6) return; var mis=dx?Math.abs((r.top+r.bottom)-(c.top+c.bottom)):Math.abs((r.left+r.right)-(c.left+c.right));
      var s=Math.max(0,gap)+side*2.5+mis*0.08; if(s<best){ best=s; b=e; } }); if(b) set(b); }
  function fire(e,t){ e.dispatchEvent(new Event(t,{bubbles:true})); }
  function step(e,d){ if(e.tagName==='SELECT'){ var n=e.options.length,i=e.selectedIndex; for(var k=0;k<n;k++){ i+=d; if(i<0||i>=n) return; if(!e.options[i].disabled&&!e.options[i].hidden) break; } if(i<0||i>=n) return; e.selectedIndex=i; fire(e,'input'); fire(e,'change'); say(e.options[i].textContent); }
    else { d>0?e.stepUp():e.stepDown(); fire(e,'input'); fire(e,'change'); } draw(); }
  var isSel=function(e){ return e.tagName==='SELECT'||(e.tagName==='INPUT'&&e.type==='range'); }, isTxt=function(e){ return e.tagName==='TEXTAREA'||(e.tagName==='INPUT'&&!/^(checkbox|radio|range|button|submit|color|file)$/.test(e.type)); };
  var toast=null, toT=0; function say(t){ if(!toast||!toast.isConnected){ toast=document.createElement('div'); toast.id='padToast'; toast.style.cssText='position:fixed;left:50%;bottom:70px;transform:translateX(-50%);z-index:2147483601;background:rgba(10,20,38,.96);color:#fff;border:2px solid #ffd13a;border-radius:10px;padding:10px 20px;font:700 18px Inter,system-ui,sans-serif;pointer-events:none;max-width:90vw;text-align:center'; document.body.appendChild(toast); }
    toast.textContent=t; toast.style.display='block'; clearTimeout(toT); toT=setTimeout(function(){ toast.style.display='none'; },4000); }
  /* the browser's own yes/no box can't be answered with a controller: the question shows on screen, and A a second time means yes */
  var ask=null;
  function click(e){ var c0=window.confirm, a0=window.alert, yes=ask&&ask.e===e&&Date.now()-ask.t<12000; ask=null;
    window.confirm=function(m){ if(yes) return true; ask={e:e,t:Date.now()}; say(m+'  (A again = yes, B = no)'); return false; }; window.alert=function(m){ say(m); };
    try{ e.click(); } finally{ window.confirm=c0; window.alert=a0; } }
  function pickIt(e){ if(isTxt(e)){ e.focus(); say('Type with a keyboard, then press B'); return; }
    if(e.tagName==='SELECT'){ var ev=new MouseEvent('mousedown',{bubbles:true,cancelable:true}); if(e.dispatchEvent(ev)) step(e,1); return; }   /* the lobby's Field box opens its picture page */
    if(e.type==='range') return; click(e); }
  function back(root){ if(ask){ ask=null; if(toast) toast.style.display='none'; return; } var a=document.activeElement; if(a&&isTxt(a)){ a.blur(); return; }
    if(!LOBBY&&root===document.body){ if(window.__paused&&window.__setPaused) window.__setPaused(false); return; }
    if(LOBBY){ var pk=document.getElementById('peekBack'); if(seen(pk)){ pk.click(); return; } }
    if(root!==document.body){ if(!LOBBY&&root.matches('header')){ var mb=document.getElementById('btnMenu'); if(mb) mb.click(); return; } if(root.id==='acctMenu'){ var ab=document.getElementById('acctBtn'); if(ab) ab.click(); return; }
      if(root.id==='startGate'||root.id==='phGate'||root.id==='teamPick') return;
      var L=items(root), x=L.filter(function(e){ return /^(cancel|close)$/i.test(e.textContent.trim())||/^\W*\s*(close|cancel)$/i.test(e.textContent.trim())||/^[✕×✖]$/.test(e.textContent.trim()); })[0]; if(x){ x.click(); return; }
      var k={key:'Escape',code:'Escape',bubbles:true,cancelable:true}; (document.body).dispatchEvent(new KeyboardEvent('keydown',k)); if(root.isConnected&&seen(root)&&(root.id==='fBig'||root.id==='keyGuide')) root.click(); } }
  function sections(L,d){ var S=[], k=[]; L.forEach(function(e){ var c=e.closest('.card,.kgSec,.mgrp,.row,header,.top')||document.body, big=e.closest('.lbL,.lbMid,.lbR')||c, i=S.indexOf(big); if(i<0){ S.push(big); k.push(e); } }); if(k.length<2) return;
    var i=-1; S.forEach(function(s,j){ if(s!==document.body&&s.contains(cur)) i=j; }); set(k[(i+d+k.length)%k.length]); }
  function scroll(root,v,dt){ var p=cur&&cur.isConnected?cur:root; for(;p&&p!==document.documentElement&&p!==document.body;p=p.parentElement) if(p.scrollHeight>p.clientHeight+4&&/auto|scroll/.test(getComputedStyle(p).overflowY)){ p.scrollTop+=v*dt*1.3; return; } (document.scrollingElement||document.documentElement).scrollTop+=v*dt*1.3; }
  /* padstuck 2026-12-23 (DW: "every page he goes to the event and the lobby auto scrolls down"): a worn stick, or a wheel / pedal / throttle that rests
     at one end, reads as a stick held down, and the pages scrolled by themselves. In menus a stick now counts only after it has been seen near the middle,
     and stops counting after 6 s held one way until it goes back to the middle. The right stick scrolls only on a standard controller (on others that number can be a trigger). */
  var SK={};
  function live(k,v,min,now){ var s=SK[k]||(SK[k]={ok:false,t:0,d:0}), m=Math.abs(v), d=v<0?-1:1; if(m<0.3) s.ok=true; if(m<min){ s.t=0; return 0; } if(!s.ok) return 0;
    if(!s.t||s.d!==d){ s.t=now; s.d=d; } if(now-s.t>6000){ s.ok=false; s.t=0; return 0; } return v; }
  addEventListener('gamepadconnected',function(){ SK={}; });
  var tN=0;
  function nav(P){ var B=P.b, now=clock(), ax=live('x',P.ax,0.55,now), ay=live('y',P.ay,0.55,now), ry=P.std?live('r',P.ry,0.4,now):0;
    var up=B[12]||ay<0, dn=B[13]||ay>0, lf=B[14]||ax<0, rt=B[15]||ax>0, dt=Math.min(50,now-tN); tN=now;
    var any=up||dn||lf||rt||B.some(Boolean)||!!ry;
    if(!LOBBY){ var fast=window.__paused||document.querySelector('header.open')||now-(nav.t||0)>100; if(fast){ nav.t=now; nav.root=gameRoot(); } if(!nav.root){ if(nav.was){ nav.was=0; hideBox(); if(any){ wait=true; return true; } } return false; } nav.was=1; }
    if(!any){ rep={}; return true; }
    var root=LOBBY?lobbyRoot():nav.root;
    var pz=!LOBBY&&window.__padKeys?window.__padKeys.at('pause'):9, go9=P.down(9)||(pz!==null&&pz>5&&(pz<12||pz>15)&&P.down(pz));   /* padkeys: the player's own pause button closes the menus too, unless the menus use it */
    if(root.id==='padKeys'&&go9){ window.__padKeys.close(); wait=true; return true; }
    if(go9&&!LOBBY&&!root.matches('#phGate,#teamPick')){ if(root.matches('header')){ back(root); return true; } if(window.__setPaused){ window.__setPaused(!window.__paused); wait=true; } return true; }
    if(LOBBY&&P.down(9)){ var pk=document.getElementById('peekBack'); if(seen(pk)){ pk.click(); wait=true; return true; } }
    if(ry) scroll(root,ry,dt);
    var dir=up?'u':dn?'d':lf?'l':rt?'r':'', go=false; if(dir){ if(rep.d!==dir){ rep={d:dir,t:now+380}; go=true; } else if(now>=rep.t){ rep.t=now+110; go=true; } } else rep={};
    var act=go||P.down(0)||P.down(1)||P.down(4)||P.down(5)||P.down(9)||P.down(8); if(!act) return true;
    if(P.down(8)&&!LOBBY){ back(root); wait=true; return true; }
    if(P.down(1)||(P.down(8))){ back(root); wait=true; return true; }
    var gate=document.getElementById(LOBBY?'startGate':'phGate'); if(seen(gate)&&(P.down(0)||P.down(9))){ gate.click(); wait=true; hideBox(); return true; }
    var L=items(root); if(!L.length){ if(P.down(0)&&!LOBBY&&root!==document.body) { root.click(); wait=true; } return true; }
    var vis=boxOn; if(!cur||!cur.isConnected||L.indexOf(cur)<0||!vis||root!==lastRoot){ var f=(cur&&cur.isConnected&&L.indexOf(cur)>=0&&!off(cur))?cur:first(L,root); lastRoot=root; set(f); return true; }   /* the first press only shows where you are */
    if(go){ var a=document.activeElement; if(a&&isTxt(a)) a.blur(); if(isSel(cur)){ if(dir==='l'||dir==='r'){ step(cur,dir==='r'?1:-1); return true; } var i=L.indexOf(cur)+(dir==='d'?1:-1); if(L[i]) set(L[i]); return true; }
      move(L,dir==='l'?-1:dir==='r'?1:0,dir==='u'?-1:dir==='d'?1:0); return true; }
    if(P.down(4)||P.down(5)){ sections(L,P.down(5)?1:-1); return true; }
    if(P.down(0)){ pickIt(cur); wait=true; } return true; }
  window.__pad={on:function(f){ fns.push(f); },grab:function(f){ grab=f||null; },info:function(){ return info; },own:own,at:function(e){ lastRoot=LOBBY?lobbyRoot():gameRoot(); set(e); },connected:function(){ return !!tm; },say:say};
  if(LOBBY){ addEventListener('gamepadconnected',function(){ if(own()) say('Controller connected: stick moves, A picks, B goes back'); }); }
})();
