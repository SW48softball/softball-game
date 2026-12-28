/* ==== phoneui 2026-12-14 (phone version, branch/phonetest only until after the Dec 16 launch): phones and iPads (PHONE_LITE) get a roomier batter screen.
   Computers never get the phoneUI class, so nothing here changes them.
   - the sound sliders strip and the Light Graphics box leave the top bar (sound stays in Menu; phones always draw light)
   - DW 2026-12-14: the derby score box is just Points + pitches left (#phHud, top right); the full box (#derbyHud) is hidden
   - DW 2026-12-14: one set of swing buttons only (the SWING keypad on the left); the old right-hand touch pad
     (Pull pwr/Power/Gap/Pull/Cut/Hole/Keep/SWING, Buttons on/off, its menu and Pitch buttons) is hidden in the derby. A Pause button sits in the top right. ==== */
(function(){ try{ if(typeof PHONE_LITE==='undefined' || !PHONE_LITE) return; var R=document.documentElement; R.classList.add('phoneUI');
  /* spotkeep 2026-12-28 (DW, iPhone: "after I move things around the screen it doesn't save where i move them to", "when I change it to vertical on phone all the buttons are off the
     screen down below it"). Two causes. 1. On an iPhone innerWidth and innerHeight shrink while two fingers zoom the page, so a spot saved while zoomed was a share of the wrong size:
     back at full size the buttons sat far below the picture. The game now always gets the full, unzoomed size. 2. Tall and sideways shared one spot, so moving a box one way moved it
     the other way too. __spotK gives each way its own name (tall = _t); computers don't have it and keep the plain name. */
  (function(){ try{ var g=function(p){ var d=Object.getOwnPropertyDescriptor(window,p); return d&&d.get&&d.configurable?function(){ return d.get.call(window); }:null; }, w=g('innerWidth'), h=g('innerHeight'); if(!w||!h) return;
    var full=function(){ return R.clientWidth||0; }, zoomed=function(a,W){ return a>0&&W>0&&a<W*0.97; };
    Object.defineProperty(window,'innerWidth',{configurable:true,enumerable:true,get:function(){ var a=w(), W=full(); return zoomed(a,W)?W:a; },set:function(v){ Object.defineProperty(window,'innerWidth',{configurable:true,enumerable:true,writable:true,value:v}); }});
    Object.defineProperty(window,'innerHeight',{configurable:true,enumerable:true,get:function(){ var a=w(), W=full(); return zoomed(a,W)?Math.round(h()*W/a):h(); },set:function(v){ Object.defineProperty(window,'innerHeight',{configurable:true,enumerable:true,writable:true,value:v}); }}); }catch(e){} })();
  window.__spotK=function(k){ return innerHeight>innerWidth?k+'_t':k; };
  var st=document.createElement('style'); st.id='phoneUiCss';
  st.textContent='html.phoneUI #annVolTop, html.phoneUI #liteTop{display:none!important}'
   +'html.phoneUI.derbyOn #derbyHud{display:none!important}'
   +'html.phoneUI.derbyOn #touch{display:none!important}'
   +'#phHud{position:fixed;z-index:60;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);right:calc(env(safe-area-inset-right,0px) + 8px);display:flex;gap:8px;align-items:center;font:800 20px/1 "Barlow Condensed",system-ui,sans-serif;color:#fff;pointer-events:none}'
   +'#phHud{flex-direction:column;align-items:flex-end;gap:5px}#phHud .phRow{display:flex;gap:8px;align-items:center}'
   +'html.phoneUI #phWind #windChip{position:static;transform:none;translate:none;opacity:1;margin:0;width:0;min-width:100%;box-sizing:border-box;white-space:normal;text-align:right;font:600 11.5px/1.25 "Barlow Condensed",system-ui,sans-serif!important;letter-spacing:.05em;text-transform:uppercase;padding:3px 9px;border-radius:8px;background:rgba(8,14,24,.66);color:#fff;pointer-events:none}'
   +'#phWind{position:fixed;z-index:60;top:calc(env(safe-area-inset-top,0px) + 13px);right:calc(env(safe-area-inset-right,0px) + 6px);pointer-events:none}html.phoneUI #phWind #windChip .ballnm{display:block}html.phoneUI #phWind #windChip .dot{display:none}'   /* windcorner 2026-12-28 (DW: "put the wind and ball in the upper right corner for phone and pad users"): two short lines under the version number, wind over ball */
   +'html.phoneUI #phWind #windChip .warr{margin-right:3px}'
   /* lessinfo 2026-12-23 (DW: "give less info on a phone since there is less room"): the wind line is only the wind; windball 2026-12-28 (DW: "even if written small i think phones and
      ipads need wind and what ball"): the wind, calm too, and the ball, one small line; no temperature or humidity. While the field shows a hit, the wind line, Pause and the
      last hit leave the picture, so only the ms box, the feet and the score are left */
   +'html.phoneUI #phWind #windChip .wx:not(.ballnm){display:none}html.phoneUI #phWind #windChip{width:auto;min-width:0;max-width:330px;font-size:13px!important}html.phoneUI #phWind #windChip .ballnm{white-space:nowrap}html.phoneUI.phBig #phWind #windChip{max-width:none;white-space:nowrap}'
   +'html.phoneUI.phField #phWind #windChip, html.phoneUI.phField #phPause, html.phoneUI.phField #lastHit{display:none!important}'
   +'html.phoneUI #btnFieldView{display:none!important}'   /* nofv 2026-12-21 (DW): no Field view button on phones, to save space (hits still switch to the field by themselves) */
   +'#phHud .b{background:rgba(8,14,24,.72);border:1px solid rgba(255,214,0,.55);border-radius:10px;padding:6px 12px;letter-spacing:.04em}'
   +'#phHud .b i{font-style:normal;color:#ffd600;margin-left:6px;font-size:24px}'
   +'#phPause{pointer-events:auto;all:unset;cursor:pointer;background:rgba(8,14,24,.72);border:1px solid rgba(255,255,255,.45);border-radius:10px;padding:8px 14px;font:800 18px/1 "Barlow Condensed",system-ui,sans-serif;color:#fff;letter-spacing:.05em;pointer-events:auto}'
   +'#phPause.on{background:#c8102e;border-color:#fff}'
   /* topbtn 2026-12-28 (DW, iPhone: "the close game and menu and maybe others don't seem to work when the phone is sideways"): they were about 17 points tall and 3 points from the top edge, where Safari takes a tap
      for itself (it brings its bars back). Sideways they are bigger, sit lower, and a tap just around them counts too */
   +'@media (orientation:landscape) and (max-height:560px){html.phoneUI header .titlebox{padding-top:16px}html.phoneUI header .titlebox button{position:relative;font-size:15px!important;padding:9px 13px!important;opacity:.92}html.phoneUI header .titlebox button::after{content:"";position:absolute;left:-3px;right:-3px;top:-12px;bottom:-14px}html.phoneUI header .titlebox>*{flex:none}html.phoneUI header #flightGrp button,html.phoneUI header #mkBtn,html.phoneUI header #mySwBtn{font-size:12.5px!important;padding:10px 9px!important;white-space:nowrap!important}html.phoneUI header .viewbar{top:62px!important;max-height:calc(100vh - 78px)!important}}'
   +'html.phoneUI #exitBtn{pointer-events:auto!important}'   /* phonefix 2026-12-15: the header is pointer-events none on phones; Close game must still take taps */
   +'html.phoneUI .stage .hud, html.phoneUI .stage .hud *{pointer-events:none!important}'
   +'html.phoneUI #keyOv, html.phoneUI #pauseBanner, html.phoneUI #ctBox, html.phoneUI #wuTag{touch-action:none}'
   +'html.phoneUI.phClk #pitchCall{top:calc(env(safe-area-inset-top,0px) + 26px)!important}'
   +'html.phoneUI #pauseBanner{cursor:pointer!important}'
   +'html.phoneUI button{touch-action:manipulation}@media (orientation:landscape){html.phoneUI, html.phoneUI body, html.phoneUI button{touch-action:pan-x pan-y}}'   /* nozoom 2026-12-23: held sideways, scrolling only: no two-finger or double-tap zoom. Upright still zooms (v821, Nelzcody49) */
   +'html.phoneUI #keyOv, html.phoneUI #keyOv button{touch-action:none}';   /* paddrag 2026-12-19: manipulation on #keyOv let the phone take a drag as a page pan (pointercancel), so the pad only inched; none = drag follows the finger, taps still instant */   /* fastswing: no double-tap-zoom wait */
  document.head.appendChild(st);
  /* nozoom 2026-12-23 (Bjsolo8, phone: "loaded into the second round and the camera only showed my knees, couldn't even see the pitch"): two fingers
     near the swing keys zoomed the whole page in, nothing in the game showed it or put it back, and the zoom even stayed after the page loaded again.
     1. held sideways (how the game is played) fingers don't zoom the page; upright they do (the picture is small there);
     2. a zoom left over from upright, or kept through a reload, goes back to the full picture once the phone is sideways and has settled.
     turnsync v821 (Nelzcody49, iPhone Home Screen app: "buttons aren't working, I have to press below them when I flip it sideways"): iPhones can
     keep the upright page's scroll for touches after a turn, so what you see and what you touch are apart (WebKit bugs 235171, 235684). After every
     turn the page goes to the top and is nudged 1 px and back, which lines the two up again. No viewport tag is added any more unless a zoom
     has to be undone, and never while the phone is still turning. */
  (function(){ try{ if(window.top!==window) return; var V=window.visualViewport, L=matchMedia('(orientation:landscape)'), IOS=/iP(hone|od|ad)/.test(navigator.userAgent||'')||(/Macintosh/.test(navigator.userAgent||'')&&navigator.maxTouchPoints>1), m=null, busy=0, tries=0, moved=Date.now();
    ['gesturestart','gesturechange'].forEach(function(n){ document.addEventListener(n,function(e){ if(L.matches) e.preventDefault(); },{passive:false}); });   /* iPhone / iPad Safari */
    document.addEventListener('touchmove',function(e){ if(L.matches&&e.touches.length>1&&e.cancelable) e.preventDefault(); },{passive:false});
    function typing(){ var a=document.activeElement; return !!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); }
    function fixedStage(){ var g=document.getElementById('stage'); return !!(g&&getComputedStyle(g).position==='fixed'); }
    function sync(){ try{ if(!L.matches||typing()||!fixedStage()) return; window.scrollTo(0,0); if(!IOS) return;
        R.style.height='calc(100% + 2px)'; window.scrollTo(0,1); requestAnimationFrame(function(){ window.scrollTo(0,0); R.style.height=''; }); }catch(e){} }
    var t1=0, t2=0; function turned(){ moved=Date.now(); tries=0; clearTimeout(t1); clearTimeout(t2); t1=setTimeout(sync,450); t2=setTimeout(sync,1100); }   /* a turn can fire both events */
    if(L.addEventListener) L.addEventListener('change',turned); else if(L.addListener) L.addListener(turned); window.addEventListener('orientationchange',turned); setTimeout(sync,800);
    if(!V) return;
    function full(){ try{ if(busy||!L.matches||typing()||Date.now()-moved<1500) return;
        var w=R.clientWidth; if(!w||V.width>w*0.97){ tries=0; if(V.width&&(window.scrollX>1||window.scrollY>1)&&fixedStage()) window.scrollTo(0,0); return; }
        if(tries>=5) return; tries++; busy=1; if(!m){ m=document.querySelector('meta[name=viewport]')||document.createElement('meta'); m.name='viewport'; if(!m.parentNode) document.head.appendChild(m); }
        var f=(V.width*V.scale/w).toFixed(4), base='width='+w; m.content=base+',minimum-scale='+f+',maximum-scale='+f;
        setTimeout(function(){ m.content=base; busy=0; sync(); },400); }catch(e){ busy=0; } }
    window.__phFull=full; (window.__every||setInterval)(full,1000); }catch(e){} })();
  /* fastswing 2026-12-18 (DW: on phones/iPads you had to press way early): the swing keypad used 'click', which a phone only sends
     after the finger LIFTS (plus iOS waits to see if it's a double-tap). Now a finger press swings the instant it touches; the click that
     follows is dropped so it can't swing twice. Mouse clicks (computers) are untouched. */
  /* nearmiss 2026-12-26 (Zurrk, phone: "every now and then swings don't register"): a thumb that landed a few pixels beside 7, 8 or 9 did nothing at all, and the
     pitch was used up. While the pitch is in the air a touch just outside a swing button (less than half its height away, or between it and the edge of
     the screen) now swings the nearest one. Real controls (Pause, Menu, Close game, the pad's SWING bar) keep their taps, and between pitches nothing changes.
     The button also lights up for a moment, so you can see the tap counted. */
  var fsAt=0, fsBt=null, nearSt=document.createElement('style'); nearSt.textContent='#keyOv,#keyOv *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#keyOv button.kHit{background:rgba(255,214,0,.6)!important}'; document.head.appendChild(nearSt);
  function nearKey(e){ if(!window.__pitchAir || window.__paused || !e.target || !e.target.closest || e.target.closest('button,a,input,select,textarea,label,header,.kh,[role=dialog],#swlView')) return null;
    var best=null, bd=1e9, W=document.documentElement.clientWidth; document.querySelectorAll('#keyOv button').forEach(function(b){ if(!b.__src) return; var r=b.getBoundingClientRect(); if(!r.width || getComputedStyle(b).visibility==='hidden') return;
      var l=r.left, t=r.right, m=r.height*0.45; if(l<W*0.05) l=0; if(t>W*0.95) t=W;
      var d=Math.hypot(Math.max(l-e.clientX,0,e.clientX-t),Math.max(r.top-e.clientY,0,e.clientY-r.bottom)); if(d<=m && d<bd){ bd=d; best=b; } }); return best; }
  window.addEventListener('pointerdown',function(e){ try{ if(e.pointerType==='mouse') return; var bt=e.target&&e.target.closest&&e.target.closest('#keyOv button')||nearKey(e); if(!bt||!bt.__src) return;
      e.preventDefault(); e.stopPropagation(); fsAt=Date.now(); fsBt=bt; window.__pressTs=e.timeStamp;   /* exacttime2 2026-12-21: time the swing to the touch itself */ try{ bt.__src.click(); } finally{ window.__pressTs=0; } try{ bt.blur(); }catch(_){}
      bt.classList.add('kHit'); setTimeout(function(){ bt.classList.remove('kHit'); },160); }catch(x){} },true);
  window.addEventListener('click',function(e){ try{ if(!fsBt||Date.now()-fsAt>800) return; var bt=e.target&&e.target.closest&&e.target.closest('#keyOv button'); if(!bt) return;
      e.preventDefault(); e.stopPropagation(); fsBt=null; }catch(x){} },true);
  /* phonefix2 2026-12-15 (DW: boxes MUST stay draggable on phones, else they're in the way): dragging stays on.
     After a drag, a turn of the phone or the address bar coming and going, any box that ends up partly off the screen is pulled back inside it. */
  var KEEP=['keyOv','pauseBanner','derbyHud','bpHud','ctBox','wuTag'];
  function keepIn(){ try{ var W=innerWidth, H=innerHeight; for(var i=0;i<KEEP.length;i++){ var el=document.getElementById(KEEP[i]); if(!el||el.__dr||el.style.display==='none'||!el.style.left) continue;
        var r=el.getBoundingClientRect(); if(!r.width) continue; var dx=0, dy=0;
        if(r.width<=W){ if(r.left<0) dx=-r.left; else if(r.right>W) dx=W-r.right; } if(r.height<=H){ if(r.top<0) dy=-r.top; else if(r.bottom>H) dy=H-r.bottom; }
        if(dx||dy){ var cs=getComputedStyle(el); el.style.left=((parseFloat(cs.left)||0)+dx)+'px'; el.style.top=((parseFloat(cs.top)||0)+dy)+'px'; } } }catch(e){} }
  function unclash(){ try{ var w=document.getElementById('wuTag'), k=document.getElementById('keyOv'); if(localStorage.getItem(__spotK('sbXY_wuTag'))) return; if(!w||w.__dr||!k||w.style.display==='none'||k.style.display==='none') return;
      var a=w.getBoundingClientRect(), b=k.getBoundingClientRect(); if(!a.width) return;
      /* wuclear 2026-12-27 (DW, iPhone): 7, 8 and 9 are loose buttons now, so the pad itself has no size: the warm-up sign sat on top of the 7. It goes above that button, or under it */
      /* topbtn 2026-12-28: held sideways there is no room above the 7, so the sign covered Menu and Close game. There it stands beside the 7, halfway up */
      if(k.classList.contains('kFree')&&innerWidth>innerHeight&&innerHeight<600){ var rt=0; [].forEach.call(k.querySelectorAll('button'),function(x){ var r=x.getBoundingClientRect(); if(r.width&&r.left+r.width/2<innerWidth*0.35) rt=Math.max(rt,r.right); }); var al=a.left+(a.width-w.offsetWidth)/2, to=(rt||4)+10-al;
        if(w.style.top!=='50%') w.style.top='50%'; if(Math.abs(to)>2) w.style.left=((parseFloat(getComputedStyle(w).left)||0)+to)+'px'; w.__side=1; return; }
      if(w.__side){ w.__side=0; w.style.left='14px'; w.style.top='50%'; return; }
      if(k.classList.contains('kFree')){ var L=[].filter.call(k.querySelectorAll('button'),function(x){ return x.offsetWidth>0; }).map(function(x){ return x.getBoundingClientRect(); }), on=function(d){ return L.filter(function(r){ return a.left<r.right+2&&a.right>r.left-2&&a.top+d<r.bottom+4&&a.bottom+d>r.top-4; }); }, c=on(0);
        if(c.length){ var up=Math.min.apply(null,c.map(function(r){ return r.top; }))-14-a.bottom, dn=Math.max.apply(null,c.map(function(r){ return r.bottom; }))+14-a.top, H=innerHeight, d=a.top+up>=4&&!on(up).length?up:a.bottom+dn<=H-4&&!on(dn).length?dn:0;
          if(d) w.style.top=((parseFloat(getComputedStyle(w).top)||0)+d)+'px'; } return; }
      if(!b.width) return;
      if(a.left<b.right && a.right>b.left && a.bottom>b.top-6 && a.top<b.bottom){ var t=parseFloat(getComputedStyle(w).top)||0; w.style.top=Math.max(4,t-(a.bottom-b.top+8))+'px'; } }catch(e){} }
  function pzText(){ try{ var pb=document.getElementById('pauseBanner'); if(!pb) return; var d=pb.querySelector('div'); if(d && /Space/.test(d.textContent)) d.textContent='Tap to play · drag to move'; }catch(e){} }
  /* thumbkeys/pickswing 2026-12-21 (DW): Menu > Graphics "Swing keys" drop-down: Pad (default), Side buttons, Pick + Swing */
  (function(){ var tries=0, tm=setInterval(function(){ tries++; var bar=document.querySelector('header .viewbar'); if(!bar && tries<80) return; clearInterval(tm); if(!bar || document.getElementById('swKeysWrap')) return;
      var w=document.createElement('label'); w.id='swKeysWrap'; w.title='How the swing keys sit on the phone screen';
      w.innerHTML='Swing keys <select id="selSwKeys"><option value="0">Pad (normal)</option><option value="1">Side buttons (two thumbs)</option><option value="2">Pick + Swing</option></select>';
      var sel=w.querySelector('select'); try{ var v=localStorage.getItem('sbSplitKeys'); sel.value=(v==='1'||v==='2')?v:'0'; }catch(e){}
      sel.onchange=function(){ try{ localStorage.setItem('sbSplitKeys',sel.value); }catch(e){} sel.blur(); }; bar.appendChild(w); },250); })();
  /* swing pad note on the loading screen (DW 12-21: "check out the new swing pad drop down") */
  try{ var ld=document.getElementById('ldBar'); if(ld && !document.getElementById('ldSwNote')){ var n=document.createElement('div'); n.id='ldSwNote';
      n.style.cssText='margin-top:6px;padding:8px 14px;border:1px solid rgba(255,214,0,.6);border-radius:10px;background:rgba(255,214,0,.1);color:#ffd600;font:700 16px/1.35 system-ui,sans-serif;text-align:center;max-width:92vw';
      n.textContent='NEW: move your 7, 8 and 9 buttons! Tap "Move 7 8 9" at the top of the screen'; ld.appendChild(n); } }catch(e){}
  /* opplive 2026-12-28 (Dboothe22, iPhone: "can we get the person we are hitting against numbers as they hit on the screen? It doesn't show on phone"; DW: "as little space as possible"):
     head to head, one thin line on the score box: his name, HR, PTS and what he has left. lobby/phoneturn.js keeps window.__phOpp = {n, hr, pts, lab, left, end}; no opponent = no line.
     Held tall the wind and ball line stands under it; sideways above it (side by side they reached over the plate). It is part of the score box: dragged with it, no spot of its own. */
  var os=document.createElement('style'); os.textContent='#phHud .phTop{display:contents}#phOpp{display:none}#phHud.vs .phTop{display:flex;flex-direction:column-reverse;gap:5px;align-items:flex-end}'
   +'#phHud.vs #phOpp{display:flex;align-items:baseline;gap:8px;box-sizing:border-box;padding:2px 9px 3px;border-radius:8px;background:rgba(8,14,24,.72);font-size:15px;line-height:1.1;letter-spacing:.04em;white-space:nowrap}'
   +'#phOpp .n{max-width:8em;overflow:hidden;text-overflow:ellipsis;color:#9fd0ff}#phOpp i{font-style:normal;color:#ffd600;margin-left:3px}'
   +'html.phBig #phHud .phTop{order:2;display:flex;flex-direction:column;align-items:center;gap:6px}html.phoneUI.phBig #phWind #windChip{font-size:22px!important;padding:4px 14px 5px}html.phBig #phHud.vs #phOpp{font-size:30px;gap:16px;padding:5px 18px 7px;border-radius:12px}html.phBig.phVs:not(.phShort):not(.phNmv) #nswBox{top:calc(var(--kht) + 200px)!important}';
  document.head.appendChild(os);
  var hud=null, last='', oLast='';
  function opp(){ var o=window.__phOpp, k=o?[o.n,o.hr,o.pts,o.ft,o.lab,o.left,o.end].join('|'):''; if(k===oLast) return; oLast=k; var e=hud.querySelector('#phOpp'); hud.classList.toggle('vs',!!o); R.classList.toggle('phVs',!!o); e.textContent=''; if(!o) return;
    var add=function(c,t,v){ var s=document.createElement('span'); s.className=c; s.textContent=t; if(v!=null){ var i=document.createElement('i'); i.textContent=v; s.appendChild(i); } e.appendChild(s); };
    add('n',o.n); if(o.end==='FORFEIT'){ add('','FORFEIT'); return; } add('','HR',o.hr); add('',o.ft!=null?'FT':'PTS',o.ft!=null?o.ft:o.pts); if(o.end) add('',o.end); else add('',o.lab,o.left); }
  /* spotkeep: the saved spot, checked again and again: pulled inside the screen and just below the Menu / Close game buttons if it would sit under them; no spot for this way of holding = its normal place */
  function hudHold(){ try{ if(!hud||hud.__dr||!hud.offsetWidth) return; var s=hud.style, v=null; try{ v=JSON.parse(localStorage.getItem(__spotK('sbXY_phHud'))||'null'); }catch(e){}
      var ok=v&&v.length===2&&typeof v[0]==='number'&&typeof v[1]==='number'&&v[0]>=0&&v[0]<=1&&v[1]>=0&&v[1]<=1; if(!ok){ hud.classList.remove('mvd'); if(s.left||s.top){ s.left=s.top=s.right=s.bottom=s.width=''; } return; }
      hud.classList.add('mvd');   /* a class: the browser writes the four sides as one "inset", so looking for "left" in the style missed it and tall kept the Points box in its own place */
      s.width='max-content'; s.right='auto'; s.bottom='auto'; var w=hud.offsetWidth, h=hud.offsetHeight, x=Math.round(Math.max(0,Math.min(innerWidth-w,v[0]*innerWidth))), y=Math.round(Math.max(0,Math.min(innerHeight-h,v[1]*innerHeight)));
      var tb=document.querySelector('header .titlebox'), T=tb&&tb.getBoundingClientRect(); if(T&&T.width&&x<T.right&&x+w>T.left&&y<T.bottom&&y+h>T.top) y=Math.round(T.bottom+4);
      if(s.left!==x+'px') s.left=x+'px'; if(s.top!==y+'px') s.top=y+'px'; }catch(e){} }
  function build(){ hud=document.createElement('div'); hud.id='phHud';
    hud.innerHTML='<div class="phTop"><div id="phOpp" title="The hitter you are up against, live"></div></div><div class="phRow"><div class="b" id="phHr">HR<i>0</i></div><div class="b" id="phPts">PTS<i>0</i></div><div class="b" id="phLeft">LEFT<i>-</i></div><button id="phPause" type="button" title="Pause or resume the game" aria-label="Pause">&#10074;&#10074;</button></div>';
    document.body.appendChild(hud);
    /* phbr 2026-12-19 (DW): Points + pitches left now start in the bottom right; one-time reset of spots saved before */ try{ if(!localStorage.getItem('sbPhBR1219')){ localStorage.setItem('sbPhBR1219','1'); localStorage.removeItem('sbXY_phHud'); } }catch(e){}
    /* phonefix2: the Points / pitches-left box drags too (not by its Pause button); spot saved in sbXY_phHud */
    /* hudspot 2026-12-20 (TacticalChicken0 on iPhone: Points/pitches hidden top left behind Menu/Close game): a TAP on the box (no drag) saved
       [null,null], which reopened it at 0,0 under the buttons. Only a real drag saves now, and a saved spot must be two numbers 0..1. */
    addEventListener('resize',hudHold);
    hud.style.pointerEvents='auto'; hud.style.touchAction='none'; hudHold(); var dr=null;
    hud.addEventListener('pointerdown',function(e){ if(e.target.closest('button')) return; var r=hud.getBoundingClientRect(); dr=hud.__dr={dx:e.clientX-r.left,dy:e.clientY-r.top}; try{ hud.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); e.stopPropagation(); });
    hud.addEventListener('pointermove',function(e){ if(!dr) return; dr.mv=true; hud.classList.add('mvd'); hud.style.width='max-content'; hud.style.right='auto'; hud.style.bottom='auto'; hud.style.left=Math.max(0,Math.min(innerWidth-hud.offsetWidth,e.clientX-dr.dx))+'px'; hud.style.top=Math.max(0,Math.min(innerHeight-hud.offsetHeight,e.clientY-dr.dy))+'px'; });
    var end=function(){ if(!dr) return; var mv=dr.mv; dr=hud.__dr=null; var fx=parseFloat(hud.style.left)/innerWidth, fy=parseFloat(hud.style.top)/innerHeight; if(!mv||!isFinite(fx)||!isFinite(fy)) return; try{ localStorage.setItem(__spotK('sbXY_phHud'),JSON.stringify([fx,fy])); }catch(e){} };
    hud.addEventListener('pointerup',end); hud.addEventListener('pointercancel',end);
    var pb=hud.querySelector('#phPause');
    pb.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); try{ if(window.__setPaused) window.__setPaused(!window.__paused); }catch(x){} upd(); },true); }
  function upd(){ try{ if(!R.classList.contains('derbyOn')){ if(hud) hud.style.display='none'; return; } if(!hud) build(); hud.style.display='';
      /* windcorner 2026-12-28 (replaces phwind 12-21, bottom right by the score): its own box in the upper right corner; under the Menu row when that reaches it (paused, or a long event name) or under the clock */
      var wc=document.getElementById('windChip'), wb=document.getElementById('phWind'); if(wc){ if(!wb){ wb=document.createElement('div'); wb.id='phWind'; document.body.appendChild(wb); } if(wc.parentNode!==wb){ wb.appendChild(wc); wc.style.marginTop=''; }
        var W=wb.getBoundingClientRect(), H=0; if(W.width) document.querySelectorAll('header .titlebox>*,#phClock').forEach(function(e){ var q=e.getBoundingClientRect(); if(q.width&&q.right>W.left-6&&q.left<W.right) H=Math.max(H,q.bottom); }); var tp=H?Math.round(H+6)+'px':''; if(W.width&&wb.style.top!==tp) wb.style.top=tp; } opp();
      var D=window.__DB, d=D&&D.st, p=d&&d.list&&d.list[d.i]||{};
      var ptsEl=document.querySelector('#derbyHud .dbPtsN'), pts=ptsEl?ptsEl.textContent:String(p.hr|0);
      /* hudspot 2026-12-20: the full derby box is hidden on phones, so this box follows the event type: Timed = the clock (red in the last 20 s),
         10 Outs = outs used, endless Hit Now = pitches so far, everything else = pitches left */
      var lab='LEFT', left='-', low=0, X=window.__DBX||{}; if(d){ var tmd=X.timed&&X.timed(), ous=X.outs&&X.outs();
        if(d.over){ lab='FINAL'; left=''; }
        else if(tmd && !p.lim){ lab='TIME'; var ce=document.getElementById('dbClkN'); left=ce?ce.textContent:(window.__tmTxt?window.__tmTxt():'-'); low=ce&&ce.parentNode&&ce.parentNode.classList.contains('low')?1:0; }
        else if(ous && !p.lim){ lab='OUTS'; left=Math.min(ous,Math.max(0,(p.sw|0)-(p.hr|0)))+' of '+ous; }
        else { var N=(typeof dbLim==='function')?dbLim(d,p):(p.lim||d.N||0); if(N>=999){ lab='PITCHES'; left=String(p.sw|0); } else left=String(Math.max(0,N-(p.sw|0))); } }
      var pz=!!window.__paused, hr=String(p.hr|0), k=hr+'|'+pts+'|'+lab+'|'+left+'|'+low+'|'+pz;
      if(k===last) return; last=k;
      hud.querySelector('#phHr i').textContent=hr; hud.querySelector('#phPts i').textContent=pts; hud.querySelector('#phLeft').innerHTML=lab+'<i'+(low?' style="color:#ff4d5a"':'')+'>'+left+'</i>';
      var pb=hud.querySelector('#phPause'); pb.classList.toggle('on',pz); pb.innerHTML=pz?'&#9654; RESUME':'&#10074;&#10074;'; pb.setAttribute('aria-label',pz?'Resume':'Pause'); }catch(e){} }
  /* phfield 2026-12-19 (DW): while the field screen shows a hit, phones hide the SWING keypad, put the ms box in the bottom left and
     the live feet counter right under it. Back on the batter screen the keypad and the ms box return. */
  var fOn=false, fSave={};
  function fixAt(el,x,y){ el.style.setProperty('position','fixed','important'); el.style.setProperty('right','auto','important'); el.style.setProperty('bottom','auto','important'); el.style.setProperty('transform','none','important');
    el.style.setProperty('left',x+'px','important'); el.style.setProperty('top',y+'px','important');
    var r=el.getBoundingClientRect(), dx=r.left-x, dy=r.top-y; if(Math.abs(dx)>0.5) el.style.setProperty('left',(x-dx)+'px','important'); if(Math.abs(dy)>0.5) el.style.setProperty('top',(y-dy)+'px','important'); }   /* a transformed stage moves fixed boxes: correct by what the screen shows */
  function ldEl(){ var f=document.getElementById('field3d'), R=f&&f.shadowRoot; return (R&&R.getElementById('liveDist'))||document.getElementById('liveDist'); }
  function mine(){ var c=document.getElementById('ctBox'); return !!(c&&c.__dr||window.__boxSaved&&window.__boxSaved('ctBox')); }   /* spotkeep: the player moved the ms box: it stays there while the field shows too */
  function field(){ try{ var f=document.getElementById('field3d'), up=!!(f&&f.classList.contains('show')&&R.classList.contains('derbyOn'));
      if(up!==fOn){ fOn=up; R.classList.toggle('phField',up);
        ['ctBox','liveDist'].forEach(function(id){ if(id==='liveDist'&&window.__ldSpot&&window.__ldSpot()||id==='ctBox'&&mine()){ delete fSave[id]; return; } var el=id==='liveDist'?ldEl():document.getElementById(id); if(!el) return;
          if(up) fSave[id]=el.style.cssText; else if(fSave[id]!=null){ el.style.cssText=fSave[id]; delete fSave[id]; } });
        if(!up){ var c=document.getElementById('ctBox'); if(c && window.__ctAgain) window.__ctAgain(); } }   /* ctstay 2026-12-23 (DW): the ms box stays up */
      if(!up) return;
      var sg=document.getElementById('stage'), big=!!(window.__phClean&&window.__phClean.big()), Q=big?f.getBoundingClientRect():sg?sg.getBoundingClientRect():{left:0,bottom:innerHeight}, padL=Math.round(Math.max(0,Q.left)+10), gap=6, y=Math.round(Math.min(innerHeight,Q.bottom)-10);   /* bottom left of the field picture */
      var ld=window.__ldSpot&&window.__ldSpot()?null:ldEl()   /* lddrag 12-26: the player moved it */, ldShown=ld&&ld.style.display!=='none'&&ld.getBoundingClientRect().width>0, ldH=ldShown?ld.getBoundingClientRect().height:0;
      if(ld && !('liveDist' in fSave)) fSave.liveDist=ld.style.cssText;
      if(ldShown){ ld.style.setProperty('transform','none','important'); fixAt(ld,padL,Math.round(y-ldH)); y-=ldH+gap; }
      var c=document.getElementById('ctBox'); if(c && !big && !mine() && c.style.display==='block'){ if(!('ctBox' in fSave)) fSave.ctBox=c.style.cssText; var cr=c.getBoundingClientRect(), ch=cr.height, cy=Math.round(y-ch);
        /* boxfight 2026-12-23 (ngchamp26, iPhone): with the Points box dragged to the bottom left, it covered the ms box, and boxvis (derby-tools.js) kept
           throwing the ms box to the top right while this put it back, over and over. The ms box now stands just above the Points box when they'd meet. */
        var hr=hud&&hud.style.display!=='none'?hud.getBoundingClientRect():null;
        if(hr&&hr.width&&padL<hr.right+gap&&padL+cr.width>hr.left-gap&&cy<hr.bottom+gap&&cy+ch>hr.top-gap){ var ay=Math.round(hr.top-gap-ch); if(ay>=4) cy=ay; }
        fixAt(c,padL,cy); }
    }catch(e){} }
  if(!document.getElementById('phFieldCss')){ var fc=document.createElement('style'); fc.id='phFieldCss'; fc.textContent='html.phoneUI.phField #keyOv{display:none!important}'; document.head.appendChild(fc); }
  /* hudspot 2026-12-20: nothing may sit under the Menu / Close game buttons. If the Points box ends up there anyway (old saved spot, a turn of
     the phone), it goes back to its bottom-right home; the small pitch chip in the top left of the picture drops just below the buttons. */
  function rx(a,b){ return a.width&&b.width&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top; }
  var chipDy=0;
  function clearTop(){ try{ var ck=document.getElementById('phClock'); R.classList.toggle('phClk',!!(ck&&ck.style.display!=='none')); }catch(e){}   /* boxfight: the turn clock sat on top of the strike call */
    try{ var tb=document.querySelector('header .titlebox'); if(!tb) return; var T=tb.getBoundingClientRect(); if(!T.width) return;
      var ch=document.querySelector('.stage .hud'); if(!ch) return; var C=ch.getBoundingClientRect(); if(!C.width) return;
      var sc=ch.offsetHeight?C.height/ch.offsetHeight:1, top0=C.top-chipDy*sc, need=(top0<T.bottom+4 && C.left<T.right && C.right>T.left)?Math.ceil((T.bottom+4-top0)/sc):0;
      if(need!==chipDy){ chipDy=need; ch.style.transform=need?'translateY('+need+'px)':''; } }catch(e){} }   /* chipfix 2026-12-21 (mbaker84, Android: "pitch" glitching top left): windstay (sandbox-derby-ui.js) sets this chip's margin-top every second, so the drop now uses transform; the two fought and the chip jumped between 3 spots */
  /* phlag 2026-12-22, v775 (Cody Johnson, iPhone: "constantly lags"): phones never ran the smoothness check. Now the frame times of each pitch are watched; if they are
     choppy, the batter screen draws a little smaller (2 steps at most), always between pitches. If a step doesn't help (Low Power Mode holds an
     iPhone at 30 frames a second) it goes straight back to sharp and stays there. */
  (function(){ if(window.__XLITE) return; var K=[1,0.8,0.67], lv=0, prev=0, from=0, lock=false, D=[], pt=0;
    try{ lv=Math.min(2,Math.max(0,sessionStorage.getItem('sbPhLv')|0)); if(lv) setTimeout(function(){ set(lv); },0); }catch(e){}   /* each turn is a new page: start where the last one settled */
    function set(n){ lv=n; window.__phK=K[n]; try{ sessionStorage.setItem('sbPhLv',n); }catch(e){} try{ if(window.__cvFit) window.__cvFit(); }catch(e){} }
    function f(t){ requestAnimationFrame(f); if(lock) return;
      if(window.__pitchAir && !window.__paused){ if(pt){ var d=t-pt; if(d>0&&d<1000) D.push(d); } pt=t; return; }
      pt=0;
      if(D.length<60) return; var avg=0; for(var i=0;i<D.length;i++) avg+=D[i]; avg/=D.length; D.length=0;
      window.__phFps={avg:+avg.toFixed(1),lv:lv};
      if(prev && avg>prev*0.92){ lock=true; return set(from); }   /* the last step didn't help */
      if(avg>22 && lv<K.length-1){ prev=avg; from=lv; set(avg>40?K.length-1:lv+1); }   /* ipadlag 2026-12-25: a very choppy iPad goes straight to the smallest */ else prev=0; }
    requestAnimationFrame(f); })();
  function tick(){ upd(); unclash(); keepIn(); hudHold(); clearTop(); pzText(); }
  function go(){ if(!document.body) return setTimeout(go,200); tick(); if(window.__every){ window.__every(tick,250); window.__every(field,50); } else { setInterval(tick,250); setInterval(field,50); } }
  go(); }catch(e){ try{ console.warn('phoneui',e); }catch(_){} } })();
