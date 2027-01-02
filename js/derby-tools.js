/* ==== v518 script 115: annvol 2026-12-08 + musicvol 2026-12-08: top-bar Music + Announcer (game sounds and crowd untouched) ==== */
try{
/* annvol 2026-12-08 + musicvol 2026-12-08: top-bar Music + Announcer (game sounds and crowd untouched) */ (function(){
  try{ if(window.__VOL && !localStorage.getItem('sbVolM1')){ localStorage.setItem('sbVolM1','1'); if(localStorage.getItem('sbVol')){ window.__VOL.master=1; localStorage.setItem('sbVol',JSON.stringify(window.__VOL)); window.__sndRefresh&&window.__sndRefresh(); } }   /* voldef: never on a fresh player (keeps the 50% default) */ }catch(e){}
  function add(){ if(document.getElementById('annVolTop')||!window.__VOL) return !!document.getElementById('annVolTop');
    var w=document.createElement('div'); w.id='annVolTop'; w.title='Music, announcer and crowd volume (also in Menu > Sound volume)';
    w.innerHTML='<label style="display:inline-flex;align-items:center;gap:5px;margin-right:8px" title="Overall volume: turns every sound up or down together"><span>🔊 All</span><input type="range" min="0" max="100" step="1" data-k="master" aria-label="Overall volume"><b></b></label>'+'<label style="display:inline-flex;align-items:center;gap:5px" title="Music volume"><span>🎵 Music</span><input type="range" min="0" max="100" step="1" data-k="music" aria-label="Music volume"><b></b></label>'
      +'<label style="display:inline-flex;align-items:center;gap:5px;margin-left:8px" title="Announcer volume"><span>🎙 Announcer</span><input type="range" min="0" max="100" step="1" data-k="ann" aria-label="Announcer volume"><b></b></label>'
      +'<label style="display:inline-flex;align-items:center;gap:5px;margin-left:8px" title="Crowd volume"><span>👥 Crowd</span><input type="range" min="0" max="100" step="1" data-k="crowd" aria-label="Crowd volume"><b></b></label>';   /* takes 2026-12-09: Crowd */
    var ins=[].slice.call(w.querySelectorAll('input'));
    function show(){ ins.forEach(function(inp){ var k=inp.dataset.k, v=Math.round((window.__VOL[k]==null?1:window.__VOL[k])*100); if(document.activeElement!==inp) inp.value=v; inp.nextElementSibling.textContent=v+'%'; }); }
    ins.forEach(function(inp){ var k=inp.dataset.k;
      inp.addEventListener('input',function(){ window.__VOL[k]=(+inp.value)/100; inp.nextElementSibling.textContent=inp.value+'%'; try{ window.__sndRefresh&&window.__sndRefresh(); localStorage.setItem('sbVol',JSON.stringify(window.__VOL)); }catch(e){}
        try{ var m=document.querySelector('#sndBox input[data-snd="'+k+'"]'), mb=document.querySelector('#sndBox [data-sndv="'+k+'"]'); if(m){ m.value=inp.value; } if(mb) mb.textContent=inp.value+'%'; }catch(e){} });
      inp.addEventListener('change',function(){ inp.blur(); });
      inp.addEventListener('keydown',function(e){ e.stopPropagation(); }); });
    w.addEventListener('click',function(e){ e.stopPropagation(); });
    var anchor=document.getElementById('exitBtn')||document.getElementById('btnMenu'); if(anchor&&anchor.parentElement) anchor.after(w); else { w.style.cssText='position:fixed;left:8px;top:52px;z-index:2147483001'; document.body.appendChild(w); }
    show(); __every(function(){ try{ show(); var hide=!!document.querySelector('#teamPick.home')||document.documentElement.classList.contains('boot'); var v=hide?'none':''; if(w.style.display!==v) w.style.display=v; var e=document.getElementById('exitBtn'); if(e && w.previousElementSibling!==e && e.parentElement) e.after(w); }catch(_){} },500); return true; }
  var tries=0, t=setInterval(function(){ if(add()||++tries>60) clearInterval(t); },250); })();
}catch(e){ console.error("[js/derby-tools.js #115]",e); }
/* ==== v518 script 116: warmup 2026-12-09 ==== */
try{
/* warmup 2026-12-09 */ /* warmup3 2026-12-09 */ (function(){ var WN=2; try{ if(new URLSearchParams(location.search).get('nowu')==='1') window.__wuOff=true; }catch(e){}   /* DW 12-17: no warm-ups in lobby hit-offs (phones) */
 function inst(){ var DB=window.__DB; if(!DB||typeof throwPitch!=='function'||typeof applyRunners!=='function'||typeof S==='undefined'){ setTimeout(inst,100); return; }
  if(!DB.on) return;
  var W={idle:0, ball:null, msg:'', msgT:0}, real=DB.cur, SNAP=null, sw=null, T0=null;
  function cur(){ var d=DB.st; return d&&!d.over&&d.list?d.list[d.i]:null; }
  function active(){ var d=DB.st, q=cur(); return !!(DB.on && q && !q.lim && !d.tb && (q.sw|0)===0 && (q.tkAll|0)===0 && (q.wu|0)<WN && !window.__wuOff && !/[?&]evname=Hit(%20|\+)Now(&|$)/.test(location.search)); }   /* DW 12-19 (Smurfz, Android: "multiple hr hit and it reset back to zero"): solo Hit Now has no warm-up swings, every swing counts */
  window.__wuActive=active; window.__wuLive=function(){ return !!W.ball; };
  /* wugo 2026-12-15 (DW): "The next pitch starts the live round" after the 2nd warm-up: as a hit ball is about to land
     (0.7 s before), or as soon as the pitch ends when it is taken or missed */
  function wuGo(b){ var t0=performance.now(), endAt=0, said=false, iv=setInterval(function(){ try{
      var now=performance.now(), fl=window.__lastFl, say=function(){ said=true; clearInterval(iv); try{ window.__wuSay&&window.__wuSay('The next pitch starts the live round!'); }catch(e){} };
      if(said) return clearInterval(iv); if(now-t0>15000) return say();
      if(fl && fl.start>=t0-50 && fl.landed && fl.landed.t>0){ if(now>=fl.start+fl.landed.t*1000-700) say(); return; }
      if(b.done || W.ball!==b){ if(!endAt) endAt=now; else if(now-endAt>(b.hit?4000:250)) say(); } }catch(e){ clearInterval(iv); } },50); }   /* contact: the field view (and its flight) starts ~0.4 s after the hit */
  function look(b){ if(!b || b.done || b.__wu || b.__nwu) return; if(W.ball && b!==W.ball && DB.st && !DB.st.over){ try{ fin(); }catch(e){ console.error('warmup fin',e); } } if(!W.ball && active()){ var q=cur(); b.__wu=(q.wu|0)+1; W.ball=b; if(b.__wu===WN && !window.__dbHitNow) wuGo(b);   /* hitnowwu 2026-12-17 (DW): Hit Now is all practice: no "live round" call */ if(real===b) real=null;
      SNAP={hr:q.hr, pts:q.pts, hd:q.hd, long:q.long, bon:q.bon, ct:q.ct}; DB.moneyNow=false; window.__goldBall=false; q.pn=0; } else b.__nwu=1; }
  /* a warm-up ball is never handed to the derby's pitch counter: DB.cur reads null while it is live */
  Object.defineProperty(DB,'cur',{configurable:true, get:function(){ return real; }, set:function(v){ try{ look(v); }catch(e){} if(v && v.__wu){ real=null; } else real=v; }});
  setInterval(function(){ try{ if(typeof ball!=='undefined') look(ball); }catch(e){}
    try{ var q=W.ball&&SNAP?cur():null; if(q){ for(var k in SNAP){ if(SNAP[k]==null){ if(q[k]!=null) delete q[k]; } else if(q[k]!==SNAP[k]) q[k]=SNAP[k]; } } }catch(e){} },15);   /* wupts 2026-12-16 (DW): a warm-up swing never shows points or home runs, not even for a moment */
  var _tp=throwPitch; throwPitch=function(){ var d=DB.st, w=active() && !W.ball, mo; if(w){ mo=d.money; d.money=false; }   /* never the moneyball */
    try{ return _tp.apply(this,arguments); } finally { if(w) d.money=mo; } };
  var _ar=applyRunners; applyRunners=function(){ var d=DB.st, hold=!!(W.ball && d && !d.over); if(hold) d.over=true;
    try{ return _ar.apply(this,arguments); } finally { if(hold) d.over=false; } };
  if(typeof window.__dbLand==='function'){ var _dl=window.__dbLand; window.__dbLand=function(){ var d=DB.st, q=d&&d.list?d.list[d.i]:null, k=W.ball&&q?{pts:q.pts,bon:q.bon,ct:q.ct}:null;
    try{ return _dl.apply(this,arguments); } finally { if(k){ q.pts=k.pts; if(k.bon==null) delete q.bon; else q.bon=k.bon; if(k.ct==null) delete q.ct; else q.ct=k.ct; DB.liveDone=false; } } }; }   /* the live home run call still happens, its points don't */
  var _sk=swingKey; swingKey=function(){ try{ if(ball && ball.__wu && !ball.done) sw=ball; }catch(e){} return _sk.apply(this,arguments); };
  if(typeof battedBall==='function'){ var _bb=battedBall; battedBall=function(){ var r=_bb.apply(this,arguments); try{ if(ball && ball.__wu) T0=window.__lastTiming; }catch(e){} return r; }; }
  function fin(){ var d=DB.st, now=performance.now(); W.idle=0;
    var q=d.list[d.i], n=W.ball.__wu, swung=sw===W.ball, T=T0; W.ball=null; sw=null; T0=null;
    var how=!swung?'Took it':!T?'Swing and a miss':(Math.abs(T.d)<=15?'Right on time':Math.abs(T.d)<=45?'Good timing, a hair '+(T.d<0?'early':'late'):(T.d<0?'Early':'Late')+' by '+(Math.abs(T.d)/1000).toFixed(2)+' s');
    if(q){ q.wu=n; q.pn=0; if(SNAP){ for(var k in SNAP){ if(SNAP[k]==null) delete q[k]; else q[k]=SNAP[k]; } } } SNAP=null; DB.hrNow=false; DB.liveDone=false;
    W.msg='Warm-up swing '+n+': '+how; W.msgT=now+2600;
    S.outs=0; S.bases=[null,null,null,null]; S.balls=1; S.strikes=1; S.hrs=0; try{ renderCount(); }catch(e){}
    try{ localStorage.setItem('sbDerbyState', JSON.stringify(d)); }catch(e){} DB.wait=Math.max(DB.wait||0, now+1400); }
  __every(function(){ try{ var d=DB.st; if(!W.ball) return; if(!d || d.over){ W.ball=null; SNAP=null; return; }
    if(ball || S.pitchInFlight || S.playing || window.__playLive){ W.idle=0; return; }
    var now=performance.now(); if(!W.idle){ W.idle=now; return; } if(now-W.idle<300) return; fin(); }catch(e){ console.error('warmup',e); } },100);
  (function(){ var st=document.createElement('style'); st.textContent='@keyframes wuPulse{0%,100%{transform:translateY(-50%) scale(1);box-shadow:0 0 0 rgba(79,195,247,0)}50%{transform:translateY(-50%) scale(1.08);box-shadow:0 0 22px rgba(79,195,247,.9)}} #wuTag.pulse{animation:wuPulse 1.1s ease-in-out infinite}'; document.head.appendChild(st); })();
  var tag=document.createElement('div'); tag.id='wuTag';
  tag.style.cssText='position:fixed;left:14px;top:50%;transform:translateY(-50%);z-index:79;max-width:190px;background:rgba(8,14,22,.88);border:2px solid #4fc3f7;border-radius:10px;padding:8px 16px;font:700 18px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.04em;color:#fff;text-align:center;pointer-events:none;display:none';
  document.body.appendChild(tag);
  __every(function(){ try{ var now=performance.now(), q=cur(), t='';
    if((active()||W.ball) && !document.querySelector('#teamPick.home')){ var n=W.ball?W.ball.__wu:(q.wu|0)+1; t='<div style="color:#4fc3f7;font-size:22px">WARM-UP SWING</div><div style="font-size:26px">'+n+' OF '+WN+'</div><div style="font-size:15px;color:#cfe3f5">Doesn\'t count</div>'; }
    if(W.msg && typeof ball!=='undefined' && ball && !ball.__wu && !ball.done) W.msgT=0;
    if(W.msg && now<W.msgT) t=(t?'<div style="font-size:15px;color:#ffd54a;margin-bottom:4px">'+W.msg+'</div>'+t:'<span style="color:#ffd54a">'+W.msg+'</span>'+((q&&(q.wu|0)>=WN&&(q.sw|0)===0)?'<div style="color:#9fe39f">Now it counts!</div>':''));
    var pu=/WARM-UP SWING/.test(t); if(tag.classList.contains('pulse')!==pu) tag.classList.toggle('pulse',pu);
    if(tag.innerHTML!==t) tag.innerHTML=t; var v=t?'':'none'; if(tag.style.display!==v){ tag.style.display=v; if(!v&&window.__boxHold) window.__boxHold('wuTag'); } }catch(e){} },150);
 }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',inst); else inst(); })();
}catch(e){ console.error("[js/derby-tools.js #116]",e); }
/* ==== v518 script 117: strikes 2026-12-09 ==== */
try{
/* strikes 2026-12-09 */ (function(){
 function on(){ try{ return !!(window.__DB && window.__DB.on && localStorage.getItem('sbDbStrikes')==='1'); }catch(e){ return false; } }
 function inst(){ if(typeof autoPick!=='function' || typeof window.__strikeT!=='function'){ setTimeout(inst,100); return; }
  var _ap=autoPick; autoPick=function(){ var k=_ap.apply(this,arguments); if(on()) return 1+Math.floor(Math.random()*9); return k; };   /* anywhere in the zone (the chain still runs: it marks the pitch as the computer's) */
  var _st=window.__strikeT; window.__strikeT=function(){ if(on()) return 1; return _st.apply(this,arguments); };   /* every pitch a strike */
 }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',inst); else inst(); })();
}catch(e){ console.error("[js/derby-tools.js #117]",e); }
/* ==== v518 script 118: takes 2026-12-09 ==== */
try{
/* takes 2026-12-09 */ (function(){
 function inst(){ var DB=window.__DB; if(!DB||typeof ANN==='undefined'||!window.__wuLive){ setTimeout(inst,150); return; } if(!DB.on) return;
  var say=false;
  /* nothing is announced during a warm-up swing (checked by the fold1 announcer gate) */
  ANN.__wuMute=function(){ return !say && window.__wuLive && window.__wuLive(); };
  if(typeof window.__brHR==='function'){ var _hr=window.__brHR; window.__brHR=function(){ if(window.__wuLive && window.__wuLive()) return; return _hr.apply(this,arguments); }; }   /* no live call, no streak */
  window.__wuSay=function(t){ say=true; try{ (ANN.__raw||ANN.say).call(ANN,t,false); }catch(e){} finally{ say=false; } };
  /* free takes left */
  var seen=null, tk=0;
  __every(function(){ try{ var d=DB.st; if(!d||d.over||!d.list) { seen=null; return; } var q=d.list[d.i]; if(!q){ seen=null; return; }
    var k=d.i+'|'+q.name+'|'+(d.tb?d.tb:'')+'|'+(q.lim||''); if(seen!==k || seen==null){ seen=k; tk=q.tk|0; return; }
    var n=q.tk|0; if(n>tk && !q.ext){ tk=n; if(n===1) window.__wuSay('One take left.'); else if(n===2) window.__wuSay('No takes left.'); } else tk=n; }catch(e){} },150);
 }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',inst); else inst(); })();
}catch(e){ console.error("[js/derby-tools.js #118]",e); }
/* ==== v518 script 119: layout 2026-12-10: start everyone from the new defaults once ==== */
try{
/* layout 2026-12-10: start everyone from the new defaults once */ try{ if(!localStorage.getItem('sbLay1210')){ localStorage.setItem('sbLay1210','1'); ['sbDerbyXYL','sbDerbyXYR','sbXY_keyOv_swingL','sbXY_keyOv_swingR'].forEach(function(k){ localStorage.removeItem(k); }); } }catch(e){}
}catch(e){ console.error("[js/derby-tools.js #119]",e); }
/* ==== v518 script 120: lowleft 2026-12-12: start everyone from the lower-left defaults once ==== */
try{
/* lowleft 2026-12-12: start everyone from the lower-left defaults once */ try{ if(!localStorage.getItem('sbLay1212')){ localStorage.setItem('sbLay1212','1'); ['sbXY_ctBox','sbXY_keyOv_swingL','sbXY_keyOv_swingR'].forEach(function(k){ localStorage.removeItem(k); }); } }catch(e){}
}catch(e){ console.error("[js/derby-tools.js #120]",e); }
/* ==== v518 script 121: contactbox 2026-12-10 ==== */
try{
/* contactbox 2026-12-10 */ (function(){
 function inst(){ if(typeof battedBall!=='function'||!document.body){ setTimeout(inst,150); return; } /* ctvis 2026-12-17: always installed; show() checks the mode (a lobby game can turn into a derby after it loads) */
  var pend=null, seenField=false;
  var _bb=battedBall; battedBall=function(){ var r=_bb.apply(this,arguments); try{ var T=window.__lastTiming; if(T) { pend={t:performance.now(), d:T.d, lbl:T.lbl, wu:!!(typeof ball!=='undefined'&&ball&&ball.__wu)}; seenField=false; setTimeout(now,0); } }catch(e){} return r; };
  /* boxnow 2026-12-31 (DW: "The information in ms box doesn't update right away"): the swing shows the moment the bat meets the ball, not when the field screen comes up (or the play ends, in Timed). Once the field is up it is drawn and placed again as before */
  function now(){ try{ if(!pend||pend.sh||document.querySelector('#teamPick.home')) return; pend.sh=1; pend.bb=S.hitInfo; if(window.__dbFresh) window.__dbFresh(); show(pend); }catch(e){ console.error('boxnow',e); } }
  var st=document.createElement('style'); st.textContent='#ctBox{position:absolute;right:14px;top:56px;z-index:78;min-width:170px;background:rgba(8,14,22,.9);border:2px solid #4fc3f7;border-radius:10px;padding:8px 16px;font:700 16px "Barlow Condensed",system-ui,sans-serif;color:#fff;text-align:center;letter-spacing:.03em;pointer-events:none;box-shadow:0 4px 18px rgba(0,0,0,.5);transition:opacity .3s;opacity:0;display:none}#ctBox .h{font-size:14px;color:#4fc3f7;letter-spacing:.12em}#ctBox .m{font-size:30px;line-height:1.05;margin:2px 0}#ctBox .l{font-size:14px;color:#cfe3f5}#ctBox .ev{font-size:18px;line-height:1.25;color:#fff;white-space:nowrap}#ctBox .ev i{font-style:normal;color:#4fc3f7}html.msBox #ctBox{min-width:196px;box-sizing:border-box;padding:7px 9px}#ctBox .msI{line-height:1.25;white-space:nowrap}#ctBox .msI>:first-child{font-size:21px}#ctBox .msI .pt{color:#ffd23f;font-size:19px}#ctBox .msI .pt b{font-size:28px;line-height:1}#ctBox .msI .ln b{color:#ffd23f}#ctBox .msI .sub{color:#cbd5df;font-size:13px}#ctBox .msI .low b{color:#ff4d5a}#ctBox .msI .go{color:#6dff8a}#ctBox .msI .wu{color:#4fc3f7;font-size:18px}#ctBox .msI+.m{border-top:1px solid rgba(79,195,247,.5);margin-top:6px;padding-top:6px}'
   +'html.phoneUI:not(.phField) #ctBox{min-width:0;padding:4px 10px 5px;font-size:13px;margin-left:0!important}html.phoneUI:not(.phField) #ctBox .h{font-size:11px}html.phoneUI:not(.phField) #ctBox .m{font-size:20px;margin:0}html.phoneUI:not(.phField) #ctBox .l{font-size:11.5px;line-height:1.2}html.phoneUI:not(.phField) #ctBox .ev{font-size:14px;line-height:1.2}html.phoneUI:not(.phField) #ctBox .nsw{font-size:15px!important;margin-top:1px!important}';
  document.head.appendChild(st);
  /* ctstay 2026-12-23 (DW: "leave up the ms box don't make it disappear"): the box stays up, showing the last swing, until the next swing or the next hitter's turn.
     So on phones and iPads it is smaller and finds a spot that never sits on a swing key, the warm-up sign, the Points box, the stats box or the top buttons. */
  var phone=function(){ return document.documentElement.classList.contains('phoneUI'); }, upKey=null;
  function turn(){ var D=window.__DB, d=D&&D.st; return (window.__dbTurnN|0)+'|'+(d?(d.i|0)+'|'+(d.round==null?'':d.round)+'|'+!!d.over:''); }
  function rects(q){ var o=[]; document.querySelectorAll(q).forEach(function(e){ var r=e.getBoundingClientRect(); if(r.width>2&&r.height>2&&getComputedStyle(e).visibility!=='hidden') o.push(r); }); return o; }
  function clash(a,L){ return L.some(function(b){ return a.left<b.right+4&&a.right>b.left-4&&a.top<b.bottom+4&&a.bottom>b.top-4; }); }
  var KEYQ='#keyOv button', ALLQ='#keyOv, #keyOv button, #wuTag, #phHud, #nswBox, #hudPitch, header .titlebox';
  function saved(){ try{ return !!(window.__boxSaved&&window.__boxSaved('ctBox')); }catch(e){ return false; } }
  /* leftside 2026-12-24 (Mutalator; DW: "the swing stats need to be on the opposite side for lefties than righties", "but the boxes can't cover the buttons"): a lefty gets the ms box
     and MY SWINGS (js/new-swing.js) on the other side of the picture. Never over a swing button, the derby box or each other; no room there = the usual side. A box somebody dragged stays where he put it. */
  var lefty=function(){ try{ return HAND()>0; }catch(e){ return false; } };
  /* computers: the top right corner under the wind line, right above the derby box when it fits, else beside MY SWINGS */
  function right(){ var sg=document.getElementById('stage'); if(!sg) return false; if(el.parentElement!==sg) sg.appendChild(el); var S=sg.getBoundingClientRect(), b=el.getBoundingClientRect(), w=Math.max(b.width,215), h=Math.max(b.height,150), R=Math.min(S.right,innerWidth)-10, wc=document.getElementById('windChip'), q=wc&&wc.getBoundingClientRect(), t=(q&&q.width?q.bottom:S.top+40)+6,
      hd=document.getElementById('derbyHud'), d=hd&&hd.getBoundingClientRect(), L=rects('#keyOv, #derbyHud, #nswBox, #windChip, #hudPitch, header .titlebox'), ok=function(x,y){ return !clash({left:x-w,top:y,right:x,bottom:y+h},L); }, set=function(x,y,up){ el.style.left='auto'; el.style.right=Math.round(S.right-x)+'px'; el.style.top=up?'auto':Math.round(y-S.top)+'px'; el.style.bottom=up?Math.round(S.bottom-y-h)+'px':'auto'; return true; };
    if(d&&d.width){ var y0=Math.min(d.top,S.bottom)-10-h; if(y0>=t&&ok(R,y0)) return set(R,y0,true); }
    for(var x=R;x-w>innerWidth*0.55;x-=10) if(ok(x,t)) return set(x,t); return false; }
  function free(){ if(el.__dr) return;   /* spotkeep 2026-12-28: never while a finger is dragging it. This check ran every half second and took the box away in the middle of a drag, so the drop was never saved */ var sg=document.getElementById('stage'), pc=window.__phClean, cl=!!(pc&&pc.on()); if(!sg||cl&&pc.big()) return;   /* phclean 2026-12-28 (DW): lefties bottom left, righties bottom right; held tall js/phone-clean.js has its place */ if(el.parentElement!==sg){ sg.appendChild(el); el.style.position=''; } var S=sg.getBoundingClientRect(), k=S.width/(sg.offsetWidth||S.width)||1, b=el.getBoundingClientRect(), w=b.width, h=b.height, L=rects(ALLQ), W=innerWidth, bt=Math.min(innerHeight,S.bottom)-6-h, x0=Math.max(0,S.left)+6, best=null;
    for(var x=x0;x<=Math.max(x0,W*0.36-w)&&!best;x+=10) for(var y=bt;y>=Math.max(4,S.top+4);y-=8) if(!clash({left:x,top:y,right:x+w,bottom:y+h},L)){ best=[x,y]; break; }
    if(lefty()!==cl){ var x1=Math.min(W,S.right)-6-w, c2=null; L=L.concat(rects('#lastHit')); for(var y2=bt;y2>=Math.max(4,S.top+4)&&!c2;y2-=8) for(var x2=x1;x2>=W*0.64;x2-=10) if(!clash({left:x2,top:y2,right:x2+w,bottom:y2+h},L)){ c2=[x2,y2]; break; } if(c2) best=c2; }
    if(!best) best=[Math.max(x0,W*0.36-w),bt]; el.style.right='auto'; el.style.bottom='auto'; el.style.left=Math.round((best[0]-S.left)/k)+'px'; el.style.top=Math.round((best[1]-S.top)/k)+'px';
    var n=el.getBoundingClientRect(); if(Math.abs(n.left-best[0])>1) el.style.left=(parseFloat(el.style.left)+(best[0]-n.left)/k)+'px'; if(Math.abs(n.top-best[1])>1) el.style.top=(parseFloat(el.style.top)+(best[1]-n.top)/k)+'px'; }
  function up(){ return el.style.display==='block'&&el.style.opacity!=='0'; }
  window.__swBoxes={lefty:lefty,rects:rects,clash:clash};
  /* mscard 2026-12-28 (DW: "On the computer for the ms box get rid of the word Contact. Add in player name, points, pitches, takes. Get rid of the Home Run Derby box. And put the my swings section like it is as a box under ms box"):
     on computers the ms box is always up: the turn on top, the last swing under it. js/new-swing.js sends the turn's lines (read from the hidden derby box) and keeps MY SWINGS right under this box */
  var info='', home=function(){ return !!document.querySelector('#teamPick.home'); };
  function card(){ return document.documentElement.classList.contains('msBox'); }
  function low(){ var n=document.getElementById('nswBox'), sg=document.getElementById('stage'), S0=sg.getBoundingClientRect(), h=n&&n.__under&&n.offsetHeight?n.offsetHeight+6:0, x=Math.round(Math.max(10,S0.width*0.025))+'px', L=!lefty() /* DW 2026-12-28: left side for lefties, right side for righties */, s=el.style, b=Math.round(Math.max(0,S0.bottom-innerHeight)+12+h)+'px';
    if(el.parentElement!==sg) sg.appendChild(el); if(s.position) s.position=''; var l=L?'auto':x, r=L?x:'auto'; if(s.left!==l) s.left=l; if(s.right!==r) s.right=r; if(s.top!=='auto') s.top='auto'; if(s.bottom!==b) s.bottom=b; }
  function put(){ if(home()){ if(el.style.display!=='none') el.style.display='none'; return; } if(el.style.display!=='block') el.style.display='block'; if(el.style.opacity!=='1') el.style.opacity='1'; if(el.__dr) return; if(saved()) window.__boxHold('ctBox'); else low(); }
  try{ if(localStorage.getItem('sbCtMini')==='1') setTimeout(function(){ el.classList.add('mini'); },0); }catch(e){}
  function mnOf(e){ return e.target.closest&&e.target.closest('#ctBox .mn'); }
  addEventListener('pointerdown',function(e){ if(e.button||!mnOf(e)) return; e.stopImmediatePropagation(); e.preventDefault(); var m=el.classList.toggle('mini'); try{ localStorage.setItem('sbCtMini',m?'1':'0'); }catch(_){} if(card()) put(); },true);   /* the little arrow: shrink or open, kept for next time */
  ['click','dblclick'].forEach(function(t){ addEventListener(t,function(e){ if(mnOf(e)){ e.stopImmediatePropagation(); e.preventDefault(); } },true); });
  window.__ctInfo=function(h){ if(info!==h||!el.querySelector('.msI')){ info=h; var q=el.querySelector('.msI'); if(!q){ q=document.createElement('div'); q.className='msI'; el.insertBefore(q,el.firstChild); } q.innerHTML=h; } put(); };
  function off(){ if(card()){ upKey=null; if(el.querySelector('.m')) el.innerHTML='<div class="msI">'+info+'</div>'; put(); return; } el.style.opacity='0'; el.style.display='none'; upKey=null; }
  window.__ctAgain=function(){ if(upKey!==turn()||!el.firstChild) return off(); el.style.display='block'; el.style.opacity='1'; place(); };   /* phone-ui.js: back from the field screen */
  __every(function(){ try{ if(card()){ if(upKey&&upKey!==turn()) off(); return; } if(!up()) return; if(upKey!==turn()||document.querySelector('#teamPick.home')||!(window.__derbyOn||window.__bpOn||(window.__DB&&window.__DB.on))) return off();
      if((!phone()&&(!lefty()||saved()))||document.documentElement.classList.contains('phField')||(typeof S!=='undefined'&&(S.pitchInFlight||S.playing))||el.matches(':active')) return;
      if(!phone()){ if(clash(el.getBoundingClientRect(),rects('#keyOv, #derbyHud, #nswBox'))) place(); return; }
      if(clash(el.getBoundingClientRect(),rects(saved()?KEYQ:ALLQ+(lefty()?', #lastHit':'')))) free(); }catch(e){} },500);
  var el=document.createElement('div'); el.id='ctBox'; (document.getElementById('stage')||document.body).appendChild(el);
  function place(){ if(el.__dr) return; if(card()) return put(); if(phone()){ if(!saved()||clash(el.getBoundingClientRect(),rects(KEYQ))) free(); return; } if(saved()) return; if(lefty()&&right()) return; try{ var sg0=document.getElementById('stage'), kk=document.getElementById('keyOv');
    if(sg0&&kk&&kk.style.top){ var S0=sg0.getBoundingClientRect(), kt=parseFloat(kk.style.top), kh=kk.__ph||97, kb={left:parseFloat(kk.style.left),top:kt,width:1};   /* padul 2026-12-28: the pad is hidden while the field shows, so where it belongs is read from its style */
      if(kt+kh/2<S0.top+S0.height/2){ el.style.right='auto'; el.style.top='auto'; el.style.left=Math.round(Math.max(10,S0.width*0.025))+'px'; el.style.bottom='50px'; return; }   /* the swing buttons start in the upper left: the ms box has the lower left corner, just above the LAST HIT line */
      if(kb.width>0){ el.style.right='auto'; el.style.top='auto'; el.style.left=Math.round(kb.left-S0.left)+'px'; el.style.bottom=Math.round(S0.bottom-kb.top+8)+'px'; return; } } if(sg0){ el.style.right='auto'; el.style.top='auto'; el.style.left=Math.round(Math.max(10,sg0.getBoundingClientRect().width*0.025))+'px'; el.style.bottom='250px'; return; } }catch(e){}   /* lowleft 2026-12-12: right above the SWING pad, lower left (DW) */ try{ var sg=document.getElementById('stage'), pc=document.getElementById('hudPitch'); if(sg&&pc&&pc.getBoundingClientRect().width>0){ var R0=sg.getBoundingClientRect(), C=pc.getBoundingClientRect(); el.style.right='auto'; el.style.left=Math.round(C.left-R0.left)+'px'; el.style.top=Math.round(C.bottom-R0.top+6)+'px'; return; } }catch(e){} try{ var k=document.getElementById('keyOv'); sg=document.getElementById('stage'); if(!sg) return; var R=sg.getBoundingClientRect(), vr=Math.min(R.right,innerWidth), r=14;   /* upper right of the field picture, left of the swing pad */
    if(k){ var b=k.getBoundingClientRect(); if(b.width>0 && getComputedStyle(k).display!=='none' && b.left>R.left+R.width/2 && b.top<R.top+260) r=Math.max(14, vr-b.left+12); } el.style.right=(R.right-vr+r)+'px'; }catch(e){} }
  /* ctvis 2026-12-17 (DW: no ms box in lobby derbies): if the box ends up out of view or under something (a moved swing pad, a saved spot
     from another window size), put it back in a spot that is on screen: lower left of the picture, then upper left. */
  function vis(){ var r=el.getBoundingClientRect(); if(r.width<10||r.top<0||r.left<0||r.bottom>innerHeight||r.right>innerWidth) return false;
    var pe=el.style.pointerEvents; el.style.pointerEvents='auto'; var a=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); el.style.pointerEvents=pe; return !!(a && (a===el || el.contains(a))); }
  function seen(){ try{ if(phone()) return; if(window.__boxHold&&window.__boxHold('ctBox')){ el.style.zIndex=document.querySelector('#field3d.show')?'9050':''; return; }   /* keepspot 12-26 */ if(vis()) return; var sg=document.getElementById('stage'); if(el.parentElement!==sg && sg){ sg.appendChild(el); el.style.position=''; }
      el.style.right='auto'; el.style.top='auto'; el.style.left=Math.round(Math.max(10,(sg?sg.getBoundingClientRect().width:innerWidth)*0.025))+'px'; el.style.bottom='250px'; if(vis()) return;
      el.style.bottom='auto'; el.style.top='70px'; el.style.zIndex='9050'; }catch(e){} }
  function show(p){ if(!window.__derbyOn && !window.__bpOn && !(window.__DB&&window.__DB.on)) return; place(); var a=Math.abs(Math.round(p.d)), on=a<=15, c=on?'#9fe39f':a<=45?'#ffd54a':'#ff6b6b';
    el.innerHTML=(card()?'<div class="msI">'+info+'</div>':'<div class="h">'+(phone()?(p.wu?'WARM-UP':''):(p.lbl==='Swing and miss'?'SWING':'CONTACT')+(p.wu?' · WARM-UP':''))+'</div>')+'<div class="m" style="color:'+c+'">'+(on?'Right on time':a+' ms '+(p.d<0?'early':'late'))+'</div><div class="l">'+(p.lbl?p.lbl.charAt(0).toUpperCase()+p.lbl.slice(1):'')+'</div>'
     +(p.bb?'<div class="ev"><i>EV</i> '+Math.round(p.bb.ev)+' mph &nbsp;<i>Launch</i> '+(Math.round(p.bb.la)||0)+'°</div>':'');   /* evla 2026-12-28 (teezy, DW): exit velocity and launch angle of the hit, the same numbers its flight uses. Not on a miss */
    el.style.display='block'; if(window.__boxHold) window.__boxHold('ctBox'); requestAnimationFrame(function(){ el.style.opacity='1'; seen(); }); upKey=turn(); window.__ctT=performance.now(); if(phone()||lefty()) setTimeout(place,60); }
  var missT=0;
  __every(function(){ try{ var M=window.__ctMiss; if(M && M.t>missT){ if(window.__dbFresh) window.__dbFresh();   /* boxnow: a miss shows right away too */
      missT=M.t; pend=null; show({d:M.d, lbl:'Swing and miss', wu:M.wu}); return; }   /* ctmiss 2026-12-17 */
    var f=document.getElementById('field3d'), up=!!(f&&f.classList.contains('show')); if(!pend) return; if(!pend.bb&&typeof S!=='undefined') pend.bb=S.hitInfo;   /* evla: the final hit, after every rule has changed it */
    if(up){ if(!seenField){ seenField=true; show(pend); } else { if(el.style.display!=='block'){ el.style.display='block'; } el.style.opacity='1'; } return; }   /* ctfield 2026-12-11: shown on the field screen too */ if(!seenField && (performance.now()-pend.t<1500 || (typeof S!=='undefined' && S.playing))) return;   /* wait until the field screen has come and gone (no field screen: when the play ends) */
    if(document.querySelector('#teamPick.home')){ pend=null; return; }
    var p=pend; pend=null; if(!p.sh) show(p); }catch(e){} },100);
 }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',inst); else inst(); })();
}catch(e){ console.error("[js/derby-tools.js #121]",e); }
/* ==== v518 script 122: dragboxes 2026-12-10 ==== */
try{
/* dragboxes 2026-12-10 */ (function(){
 var BOX={ctBox:0, wuTag:1};   /* 1 = its top is its middle (translateY(-50%)) */
 function LSg(k){ try{ return JSON.parse(localStorage.getItem(k)||'null'); }catch(e){ return null; } }
 /* dragfix 2026-12-15 (DW, iPhone: the ms box shrank when dragged): on phones the stage is CSS-transformed, so a fixed box inside it is placed from the stage's corner, not the screen's. Convert screen <-> stage coords. */
 function at(el,x,y){ if(el.parentElement!==document.body){ el.__home=el.__home||el.parentElement; document.body.appendChild(el); }   /* out of the stage, which clips and (on phones) shifts what's inside it */ el.style.position='fixed'; el.style.right='auto'; el.style.bottom='auto'; /* dragstretch 2026-12-25 (DW, computer: the ms box stretched when dragged): it is held by its bottom edge until then, and top + bottom together stretch it */ el.style.left=x+'px'; el.style.top=y+'px'; try{ var r=el.getBoundingClientRect(), cs=getComputedStyle(el), tx=r.left-parseFloat(cs.left), ty=(r.top+(el.id==='wuTag'?r.height/2:0))-parseFloat(cs.top); if(Math.abs(tx)>0.5) el.style.left=(x-tx)+'px'; if(Math.abs(ty)>0.5) el.style.top=(y-ty)+'px'; }catch(e){} }
 function cbo(el){ try{ if(getComputedStyle(el).position!=='fixed') return [0,0]; var r=el.getBoundingClientRect(), cs=getComputedStyle(el); return [r.left-parseFloat(cs.left), (r.top+(el.id==='wuTag'?r.height/2:0))-parseFloat(cs.top)]; }catch(e){ return [0,0]; } }
 /* keepspot 2026-12-26 (DW: "it should remember where everything is on the screen so no one has to move them around every time they play"): the spot was saved but lost again.
    The ms box was placed while still hidden (so it was measured wrong) and thrown back to its normal spot when a hit put the field screen over it; the warm-up box was reset the same way.
    Now a box with a saved spot always goes back to it: pulled inside a smaller window for now, but the saved spot itself only changes when the player drags it or double-clicks it. */
 function sk(k){ if(k==='sbXY_ctBox'&&document.documentElement.classList.contains('msBox')) return 'sbXY_ctBox2';   /* mscard 2026-12-28: the new, bigger box on computers starts everyone at its new place; the old spot is kept, not used */ return window.__spotK?window.__spotK(k):k; }   /* spotkeep 2026-12-28: phones keep a spot for tall and one for sideways */
 function sv(id){ var v=LSg(sk('sbXY_'+id)); return v&&v.length>=2&&typeof v[0]==='number'&&typeof v[1]==='number'&&isFinite(v[0])&&isFinite(v[1])?v:null; }
 function hold(id){ var el=document.getElementById(id), v=el&&sv(id); if(!el||el.__dr) return false; if(!v&&window.__spotK&&el.__home&&el.parentElement!==el.__home) back(el);   /* spotkeep: turned to a way it was never moved in: its normal place */ if(!v||el.style.display==='none') return false; var R=document.documentElement;
  var w=el.offsetWidth, h=el.offsetHeight, up=BOX[id]?h/2:0; if(!w||!h) return false; var x=Math.round(Math.max(0,Math.min(innerWidth-w,v[0]*innerWidth))), y=Math.round(Math.max(up,Math.min(innerHeight-h+up,v[1]*innerHeight)));
  if(R.classList.contains('phoneUI')){ var B=window.__swBoxes; if(B&&B.clash({left:x,top:y-up,right:x+w,bottom:y-up+h},B.rects('#keyOv button'))) return false; }   /* never on a swing button */
  if(el.parentElement!==document.body){ el.__home=el.__home||el.parentElement; document.body.appendChild(el); }
  var s=el.style, l=(x-(parseFloat(getComputedStyle(el).marginLeft)||0))+'px', t=y+'px'; if(s.position!=='fixed') s.position='fixed'; if(s.right!=='auto') s.right='auto'; if(s.bottom!=='auto') s.bottom='auto'; if(s.left!==l) s.left=l; if(s.top!==t) s.top=t; return true; }
 function back(el){ var c=el.__css0; if(!c) return; if(el.__home && el.parentElement!==el.__home) el.__home.appendChild(el); el.style.position=c.pos; el.style.left=c.left; el.style.top=c.top; el.style.right=c.right; el.style.bottom=c.bottom; if(el.id==='ctBox'&&window.__ctAgain) window.__ctAgain(); }
 window.__boxHold=hold; window.__boxSaved=function(id){ return !!sv(id); };
 function mk(el){ if(el.__drg) return; el.__drg=1; var id=el.id, mid=BOX[id], key='sbXY_'+id, dr=null, css0=el.__css0={pos:el.style.position, left:el.style.left, top:el.style.top, right:el.style.right, bottom:el.style.bottom};
  el.style.pointerEvents='auto'; el.style.cursor='move'; el.style.touchAction='none'; el.style.userSelect='none'; el.title='Drag to move. Double-click to put it back.';
  hold(id);
  el.addEventListener('pointerdown',function(e){ if(e.button) return; el.style.animation='none';   /* the pulse changes its size: measure it still */ var r=el.getBoundingClientRect(); dr=el.__dr={x:e.clientX, y:e.clientY, dx:e.clientX-r.left, dy:e.clientY-r.top, h:r.height, mv:0}; try{ el.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); e.stopPropagation(); });
  el.addEventListener('pointermove',function(e){ if(!dr) return; if(!dr.mv){ if(Math.hypot(e.clientX-dr.x,e.clientY-dr.y)<5) return;   /* a tap is not a move */ dr.mv=1; if(el.parentElement!==document.body){ var q=el.getBoundingClientRect(); at(el,q.left,mid?q.top+q.height/2:q.top); try{ el.setPointerCapture(e.pointerId); }catch(_){} } } var r=el.getBoundingClientRect(), x=Math.max(0,Math.min(innerWidth-r.width,e.clientX-dr.dx)), y=Math.max(0,Math.min(innerHeight-dr.h,e.clientY-dr.dy));
    at(el,x,(mid?y+dr.h/2:y)); e.preventDefault(); e.stopPropagation(); });
  function end(e){ if(!dr) return; var mv=dr.mv; dr=el.__dr=null; var o=cbo(el); if(mv) try{ localStorage.setItem(sk(key),JSON.stringify([(parseFloat(el.style.left)+o[0])/innerWidth, (parseFloat(el.style.top)+o[1])/innerHeight])); }catch(_){} el.style.animation=''; if(e) e.stopPropagation(); }
  el.addEventListener('pointerup',end); el.addEventListener('pointercancel',end); ['pointerup','pointercancel'].forEach(function(t){ addEventListener(t,function(){ if(dr) end(); }); });   /* spotkeep: the finger lifted somewhere else */
  el.addEventListener('click',function(e){ e.stopPropagation(); });
  el.addEventListener('dblclick',function(e){ e.stopPropagation(); try{ localStorage.removeItem(sk(key)); }catch(_){} back(el); });
  addEventListener('resize',function(){ hold(id); }); }
 __every(function(){ for(var id in BOX){ var el=document.getElementById(id); if(el){ mk(el); hold(id); } } },500);
})();
}catch(e){ console.error("[js/derby-tools.js #122]",e); }
/* ==== v518 script 123: volslash 2026-12-10 ==== */
try{
/* volslash 2026-12-10 */ (function(){
 var st=document.createElement('style'); st.textContent='#annVolTop .vIco{position:relative;display:inline-block}#annVolTop .vIco.off::after{content:"";position:absolute;left:-2px;right:-2px;top:50%;height:2.5px;background:#ff3340;border-radius:2px;transform:rotate(-45deg);box-shadow:0 0 0 1px rgba(0,0,0,.55)}#annVolTop .vIco.off{opacity:.75}';
 document.head.appendChild(st);
 var BTN={music:'btnMusic', crowd:'btnCrowd', ann:'annBtn'};
 function isOff(k){ try{ var V=window.__VOL||{}; if((V.master!=null&&+V.master<=0) || (V[k]!=null&&+V[k]<=0)) return true; var b=document.getElementById(BTN[k]); if(b && /:\s*off/i.test(b.textContent||'')) return true; if(k==='ann' && typeof ANN!=='undefined' && ANN && ANN.on===false) return true; }catch(e){} return false; }
 __every(function(){ try{ var w=document.getElementById('annVolTop'); if(!w) return;
   w.querySelectorAll('input[data-k]').forEach(function(inp){ var k=inp.dataset.k, sp=inp.previousElementSibling; if(!sp) return; var ic=sp.querySelector('.vIco');
     if(!ic){ var t=sp.textContent, m=/^(\S+)\s+(.*)$/.exec(t); if(!m) return; sp.innerHTML='<span class="vIco">'+m[1]+'</span> '+m[2]; ic=sp.querySelector('.vIco'); }
     var off=isOff(k); if(ic.classList.contains('off')!==off) ic.classList.toggle('off',off); }); }catch(e){} },250);
})();
}catch(e){ console.error("[js/derby-tools.js #123]",e); }
/* ==== v518 script 124: smooth 2026-12-10: smoothness check + Light graphics ==== */
try{
/* smooth 2026-12-10: smoothness check + Light graphics */ (function(){
 var LITE=false; try{ LITE=localStorage.getItem('sbLite')==='1'; }catch(e){}
 var st=document.createElement('style'); st.textContent='#gfxTopWrap.smStack{flex-direction:column;align-items:stretch;gap:3px}#gfxTopWrap .smRow{display:flex;align-items:center;gap:6px}#gfxTopWrap .smRow2{display:flex;align-items:center;gap:6px;font:600 11px system-ui,sans-serif;color:#c9d4e3}.smBtn{background:#1d2a44;color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:6px;padding:2px 7px;font:700 11px system-ui,sans-serif;cursor:pointer;white-space:nowrap}.smLite{display:inline-flex;align-items:center;gap:3px;cursor:pointer;white-space:nowrap}#smPop{position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:2147483002;background:rgba(10,16,26,.97);color:#eef3f8;border:2px solid #4fc3f7;border-radius:12px;padding:14px 18px;width:min(440px,92vw);font:500 14px/1.45 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.6)}#smPop h3{margin:0 0 6px;font:800 22px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.04em}#smPop .v{font:800 30px "Barlow Condensed",system-ui,sans-serif}#smPop ul{margin:6px 0 0 18px;padding:0}#smPop button{margin-top:10px}';
 document.head.appendChild(st);
 var pop=null; function close(){ if(pop){ pop.remove(); pop=null; } }
 function show(html){ close(); pop=document.createElement('div'); pop.id='smPop'; pop.innerHTML=html+'<div><button type="button" class="smBtn smClose" style="font-size:13px;padding:5px 12px">Close</button></div>'; document.body.appendChild(pop);
   pop.addEventListener('click',function(e){ e.stopPropagation(); if(e.target.closest('.smClose')) close(); if(e.target.closest('.smAgain')) run(); if(e.target.closest('.smGoLite')) setLite(true); if(e.target.closest('.smGoXLite')) setLite(2); }); }
 function setLite(on){ if(window.__setGfxLevel){ window.__setGfxLevel(on===2?2:on?1:0); return; } try{ if(typeof saveGame==='function') saveGame(); localStorage.setItem('sbLite',on?'1':'0'); }catch(e){} location.reload(); }
 function hitchWhy(L,hitch,lob){ try{
   if(!hitch) return '';
   if(!lob) return '<div style="font-size:12px;color:#9fb0c3;margin-top:6px">Hitch finder needs Chrome or Edge.</div>';
   var code=0, draw=0, rows={}, lines=[];
   L.forEach(function(e){ var sc=0; (e.scripts||[]).forEach(function(x){ sc+=x.duration; var nm=(x.invoker||x.invokerType||'?')+(x.sourceFunctionName?' > '+x.sourceFunctionName:'')+(x.sourceURL?' @'+String(x.sourceURL).split('/').pop().split('?')[0]+':'+x.sourceCharPosition:''); var r=rows[nm]||(rows[nm]={n:0,ms:0,max:0}); r.n++; r.ms+=x.duration; r.max=Math.max(r.max,x.duration); });
     code+=sc; draw+=Math.max(0,e.duration-sc); lines.push(Math.round(e.duration)+' ms frame: code '+Math.round(sc)+' ms, layout '+Math.round(e.renderStart&&e.styleAndLayoutStart?Math.max(0,e.startTime+e.duration-e.styleAndLayoutStart):0)+' ms'); });
   var top=Object.keys(rows).sort(function(a,b){ return rows[b].ms-rows[a].ms; }).slice(0,5);
   var txt='v'+(window.__gameVer||'?')+' hitches '+hitch+', long frames '+L.length+', code '+Math.round(code)+' ms, other '+Math.round(draw)+' ms\n'+top.map(function(k){ var r=rows[k]; return Math.round(r.ms)+' ms ('+r.n+'x, max '+Math.round(r.max)+') '+k; }).join('\n')+'\n'+lines.slice(0,12).join('\n');
   window.__hitchTxt=txt; try{ console.log('hitch finder\n'+txt); }catch(e){}
   var msg;
   if(!L.length) msg='The game\'s own code never ran long during the hitches, so they came from drawing (graphics card or browser), not from game code.';
   else if(code<draw) msg='Most of the slow time was drawing (graphics card or browser), not game code. Top game code:';
   else msg='Most of the slow time was game code. What ran:';
   return '<div style="font-size:12px;margin-top:8px;color:#c9d4e3"><b>Hitch finder:</b> '+msg+(L.length&&top.length?'<ul style="margin:4px 0 0 16px">'+top.map(function(k){ var r=rows[k]; return '<li>'+Math.round(r.ms)+' ms: '+k.replace(/[<>&]/g,'')+'</li>'; }).join('')+'</ul>':'')+'</div><button type="button" class="smBtn" onclick="try{navigator.clipboard.writeText(window.__hitchTxt||\'\');this.textContent=\'Copied\';}catch(e){}" title="Copy the hitch details so you can paste them to Claude">Copy hitch details</button> ';
 }catch(e){ return ''; } }
 var running=false;
 function run(){ if(running) return; running=true; show('<h3>SMOOTHNESS CHECK</h3><div>Measuring for 6 seconds. Leave the game on screen and don\'t touch anything.</div>');
   /* smooth2 2026-12-10: real clock (performance.now freezes while the game is paused) */ var RN=function(){ var c=document.timeline&&document.timeline.currentTime; return (typeof c==='number'&&c>0)?c:Date.now(); };
   /* cleanup1 2026-12-14: hitch finder (Long Animation Frames: what ran during each slow frame) */ var LOAF=[], lob=null; try{ lob=new PerformanceObserver(function(l){ l.getEntries().forEach(function(e){ LOAF.push(e); }); }); lob.observe({type:'long-animation-frame',buffered:false}); }catch(e){ lob=null; }
   var ts=[], t0=RN(), wasP=!!window.__paused, fin=false, safe=setTimeout(function(){ if(!fin){ fin=true; done(); } },7500);
   (function f(){ if(fin) return; var t=RN(); ts.push(t); if(window.__paused) wasP=true; if(t-t0<6000) requestAnimationFrame(f); else { fin=true; clearTimeout(safe); done(); } })();
   function done(){ running=false; try{ lob&&lob.disconnect(); }catch(e){} var d=[]; for(var i=1;i<ts.length;i++) d.push(ts[i]-ts[i-1]); if(d.length<10 && wasP){ show('<h3>SMOOTHNESS CHECK</h3><div>The game is paused, so nothing was drawing. Press Space to play, then check again.</div><button type=\"button\" class=\"smBtn smAgain\">Check again</button>'); return; }
     if(d.length<10){ show('<h3>SMOOTHNESS CHECK</h3><div>The screen hardly drew anything (is this tab in the background?). Try again with the game in front.</div><button type="button" class="smBtn smAgain">Check again</button>'); return; }
     var s=d.slice().sort(function(a,b){return a-b;}), med=s[Math.floor(s.length/2)], mean=d.reduce(function(a,b){return a+b;},0)/d.length, fps=1000/mean, hz=Math.round(1000/med),
       lim=Math.max(med*2.5,40), hitch=d.filter(function(x){return x>lim;}).length, worst=Math.round(s[s.length-1]);
     var g=null; try{ g=meterGpu&&meterGpu(); }catch(e){} var soft=!!(g&&g.soft), mode=(window.__gfx&&window.__gfx.mode)||'classic';
     var good=!soft&&fps>=Math.max(50,Math.min(55,hz*0.9))&&hitch<=2, ok=fps>=40&&hitch<=8, v=good?'Smooth':ok?'OK':'Choppy', col=good?'#9fe39f':ok?'#ffd54a':'#ff6b6b', tips=[];
     if(soft) tips.push('Your browser is not using the graphics card. Turn on graphics acceleration (Chrome: chrome://settings/system, Edge: edge://settings/system), then restart the browser. This is the biggest fix.');
     if(!good && !soft && mode==='classic') tips.push('Try <b>GPU</b> in the Drawing choice.');
     if(!good && !LITE) tips.push('Try <b>Light graphics</b> (tick box under the Drawing choice). <button type="button" class="smBtn smGoLite">Turn it on</button>');
     if(!good && LITE && !window.__XLITE) tips.push('Try <b>Extra Light</b> graphics (for work computers and weak graphics: half-size pictures, 30 frames a second). <button type="button" class="smBtn smGoXLite">Turn it on</button>');
     if(!good) tips.push('Close other tabs and programs, and plug a laptop in (battery saver slows the graphics).');
     if(good) tips.push('Your computer runs the game smoothly'+(window.__XLITE?' with Extra Light graphics on.':LITE?' with Light graphics on.':'.'));
     show('<h3>SMOOTHNESS CHECK</h3><div class="v" style="color:'+col+'">'+v+'</div><div>'+fps.toFixed(0)+' frames a second'+(hz>=50?' (screen refresh '+hz+' Hz)':'')+' · '+hitch+' hitch'+(hitch===1?'':'es')+' in 6 s (worst '+worst+' ms)</div>'+(wasP?'<div style="font-size:12px;color:#ffd54a">The game was paused during the check. For a true reading, unpause (Space) and check again.</div>':'')+'<div style="font-size:12px;color:#9fb0c3">Drawing: '+({gpu:'GPU',classic:'Classic',phone:'Phone/iPad'}[mode]||mode)+(window.__XLITE?' · Extra Light graphics on':LITE?' · Light graphics on':'')+'. A pitch in the air or the field view works harder, so if it stutters while playing, check again during play.</div><ul>'+tips.map(function(t){return '<li>'+t+'</li>';}).join('')+'</ul>'+hitchWhy(LOAF,hitch,lob)+'<button type="button" class="smBtn smAgain">Check again</button>'); }
 }
 window.__smoothCheck=run;
 function ctl(){ var r=document.createElement('span'); r.className='smRow2';
   r.innerHTML='<button type="button" class="smBtn smRun" title="Measure how smoothly the game draws on this computer (6 seconds)">Check smoothness</button><label class="smLite" title="Lighter graphics for slower computers: smaller batter screen drawing, no flag animation, no smoothing on the field view. Reloads the game (it is saved)."><input type="checkbox" class="smLiteBox"'+(LITE?' checked':'')+'> Use Light Graphics</label><label class="smLite" title="Extra Light: for work computers and weak graphics. Half-size pictures, half-size batter screen drawing, 30 frames a second. Reloads the game (it is saved)."><input type="checkbox" class="smXLiteBox"'+((window.__gfxLevel&&window.__gfxLevel()===2)?' checked':'')+'> Extra Light</label>';
   r.querySelector('.smXLiteBox').addEventListener('change',function(e){ e.stopPropagation(); window.__setGfxLevel(e.target.checked?2:1); });
   r.querySelector('.smRun').addEventListener('click',function(e){ e.stopPropagation(); e.currentTarget.blur(); run(); });
   r.querySelector('.smLiteBox').addEventListener('change',function(e){ e.stopPropagation(); setLite(e.target.checked); });
   r.addEventListener('keydown',function(e){ e.stopPropagation(); }); return r; }
 function add(){ var w=document.getElementById('gfxTopWrap'), m=document.getElementById('gfxWrap'); if(!w||!m){ setTimeout(add,400); return; }
   if(!w.querySelector('.smRow2')){ var row=document.createElement('span'); row.className='smRow'; while(w.firstChild) row.appendChild(w.firstChild); w.appendChild(row); w.classList.add('smStack'); w.appendChild(ctl()); }
   if(!document.getElementById('smMenuRow')){ var c=ctl(); c.id='smMenuRow'; c.style.marginLeft='8px'; m.after(c); } }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',add); else add();
})();
}catch(e){ console.error("[js/derby-tools.js #124]",e); }
/* ==== v518 script 125: pccheck 2026-12-10 (DW): "Check my computer" + Light graphics for the game's opening screen and the online lobby. The fu ==== */
try{
/* pccheck 2026-12-10 (DW): "Check my computer" + Light graphics for the game's opening screen and the online lobby.
   The full 6-second smoothness check stays in the game (it needs the ballpark drawing); this checks what can be checked anywhere:
   is the browser using the graphics card, which graphics chip, memory and processor cores. Light graphics = localStorage sbLite. */
(function(){
  if (window.__pcCheckUI) return;
  var REQ = 'What you need to play smoothly: a computer from about the last 6 years with a graphics card or newer built-in graphics ' +
    '(Intel Iris Xe, AMD Radeon, Apple M1 or newer), 8 GB of memory, Chrome or Edge with graphics acceleration turned on, and a laptop plugged in. ' +
    'If your computer is older or the game stutters, tick Light graphics, or Extra Light for work computers and weak graphics.';
  var st = document.createElement('style');
  st.textContent = '.pcRow{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:8px 0 4px;font:600 13px system-ui,sans-serif;color:#c9d4e3}' +
    '.pcBtn{background:#1d2a44;color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:7px;padding:5px 11px;font:700 13px system-ui,sans-serif;cursor:pointer}' +
    '.pcBtn:hover{background:#26375a}.pcLite{display:inline-flex!important;align-items:center;gap:5px;cursor:pointer;white-space:nowrap;margin:0!important;width:auto!important}.pcLite input{width:auto!important;margin:0!important}.pcInfo{cursor:help;color:#8fb3d9;border-bottom:1px dotted #8fb3d9}' +
    '#pcPop{position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:2147483002;background:rgba(10,16,26,.98);color:#eef3f8;border:2px solid #4fc3f7;border-radius:12px;padding:14px 18px;width:min(480px,92vw);font:500 14px/1.45 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.6);text-align:left}' +
    '#pcPop h3{margin:0 0 6px;font:800 22px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.04em}#pcPop .v{font:800 28px "Barlow Condensed",system-ui,sans-serif}#pcPop ul{margin:6px 0 0 18px;padding:0}#pcPop .k{color:#9fb0c3;font-size:12px}';
  document.head.appendChild(st);
  function lite(){ try { return localStorage.getItem('sbLite') === '1'; } catch (e) { return false; } }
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
    p.innerHTML = '<h3>CHECK MY COMPUTER</h3><div class="v" style="color:' + col + '">' + v + '</div>' +
      '<div class="k">Graphics: ' + (I.r || 'unknown') + (I.mem ? ' · memory about ' + I.mem + ' GB' + (I.mem >= 8 ? ' or more' : '') : '') + (I.cores ? ' · ' + I.cores + ' processor threads' : '') + (lite() ? ' · Light graphics on' : '') + '</div>' +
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
    r.innerHTML = '<button type="button" class="pcBtn pcRun" title="' + REQ.replace(/"/g, '&quot;') + '">🖥 Check my computer</button>' +
      '<label class="pcLite" title="Lighter graphics for slower computers: smaller batter screen drawing, no flag animation, no smoothing on the field view."><input type="checkbox" class="pcLiteBox"' + (lite() ? ' checked' : '') + '> Use Light Graphics</label>' +
      '<label class="pcLite" title="Extra Light: for work computers and weak graphics. Half-size pictures, half-size batter screen drawing, 30 frames a second."><input type="checkbox" class="pcXLiteBox"' + ((window.__gfxLevel && window.__gfxLevel() === 2) ? ' checked' : '') + '> Extra Light</label>' +
      '<span class="pcInfo" title="' + REQ.replace(/"/g, '&quot;') + '">Computer specs needed</span>';
    r.querySelector('.pcRun').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); show(); });
    r.querySelector('.pcLiteBox').addEventListener('change', function (e) { e.stopPropagation(); try { localStorage.setItem('sbLite', e.target.checked ? '1' : '0'); } catch (_) {}
      if (window.__smoothCheck) location.reload(); });   /* inside the game the graphics are set up at load */
    r.querySelector('.pcXLiteBox').addEventListener('change', function (e) { e.stopPropagation(); var on = e.target.checked;   /* xlite 2026-12-18 */
      try { localStorage.setItem('sbXLite', on ? '1' : '0'); if (on) localStorage.setItem('sbLite', '1'); } catch (_) {}
      document.querySelectorAll('.pcLiteBox').forEach(function (b) { if (on) b.checked = true; });
      if (window.__smoothCheck) location.reload(); });
    r.querySelector('.pcLiteBox').addEventListener('change', function (e) { if (!e.target.checked) { try { localStorage.setItem('sbXLite', '0'); } catch (_) {} document.querySelectorAll('.pcXLiteBox').forEach(function (b) { b.checked = false; }); } });
    r.querySelector('.pcInfo').addEventListener('click', function (e) { e.stopPropagation(); show(); });
    if (how === 'append') where.appendChild(r); else where.after(r);
  };
})();

(function(){ function go(){ var b=document.getElementById('hsLobbyBtn'); if(!b){ setTimeout(go,400); return; } window.__pcCheckUI(b,'after'); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go(); })();
}catch(e){ console.error("[js/derby-tools.js #125]",e); }
/* ==== v518 script 126: volclick 2026-12-10 ==== */
try{
/* volclick 2026-12-10 */ (function(){
 var st=document.createElement('style'); st.textContent='#annVolTop .vLbl{cursor:pointer;user-select:none;border-radius:4px;padding:0 2px}#annVolTop .vLbl:hover{background:rgba(255,255,255,.12)}';
 document.head.appendChild(st);
 function prev(){ try{ return JSON.parse(localStorage.getItem('sbVolPrev')||'{}')||{}; }catch(e){ return {}; } }
 function fire(inp){ inp.dispatchEvent(new Event('input',{bubbles:true})); inp.dispatchEvent(new Event('change',{bubbles:true})); }
 __every(function(){ var w=document.getElementById('annVolTop'); if(!w) return;
   w.querySelectorAll('input[data-k]').forEach(function(inp){ var sp=inp.previousElementSibling; if(!sp || sp.classList.contains('vLbl')) return;
     sp.classList.add('vLbl'); sp.title='Click to mute or unmute';
     sp.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); var k=inp.dataset.k, P=prev(), v=+inp.value;
       if(v>0){ P[k]=v; try{ localStorage.setItem('sbVolPrev',JSON.stringify(P)); }catch(_){} inp.value=0; }
       else inp.value=(P[k]>0?P[k]:100);
       fire(inp); try{ inp.blur(); sp.blur(); }catch(_){} }); }); },400);
})();
}catch(e){ console.error("[js/derby-tools.js #126]",e); }
/* ==== v518 script 127: DW 2026-12-10: "Make tool tips for everything in every part of the game." Fills in a hover tip (title) on every button,  ==== */
try{

/* DW 2026-12-10: "Make tool tips for everything in every part of the game."
   Fills in a hover tip (title) on every button, menu, slider, tick box and option that has none.
   Hand-written tips by id / option first; then the option's own description text; then a plain fallback.
   Runs at load and every 2 s (new screens and pop-ups get tips too). Never replaces a tip that is already there. */
(function () {
  if (window.__tipsOn) return; window.__tipsOn = 1;
  const ID = {
    rrOn: 'Run rule: the game ends early when one team leads by this many runs after the inning shown.',
    accRange: 'Pitcher accuracy: how often he hits the spot he aims at. Higher = fewer pitches that get away.',
    expRange: 'Pitcher experience: an experienced pitcher hits his spots more often against weaker hitters.',
    windRange: 'Wind speed in miles per hour.',
    wxChange: 'How much the wind can change during the game (0% = steady).',
    wxTemp: 'Temperature. A softball goes soft in the heat and flies shorter; cool air (down to 60 F) carries it farther.',
    wxHum: 'Humidity. Damp air carries the ball less; dry air (down to 10%) a little farther.',
    wxDate: 'Game date: sets the typical wind and weather for that time of year at the field\'s city.',
    pvH: 'Batter view: how high the camera sits behind the plate (feet).',
    pvB: 'Batter view: how far back the camera sits behind the plate (feet).',
    camRange: 'Field view: camera height in feet.',
    camBack: 'Field view: how far behind home plate the camera sits (feet).',
    camFit: 'Field view: zoom so both foul poles sit at the edges of the screen.',
    camStraight: 'Field view: keep the foul poles straight up and down instead of leaning.',
    camLens: 'Field view: lens width. Bigger shows more of the field.',
    camAim: 'Field view: tilt the camera up or down.',
    flagRange: 'How fast the flags wave in the wind (looks only).',
    hsLobbyBtn: 'Go to the online lobby: join or create a Home Run Derby against real people.',
    capOpen: 'Salary Cap Tournament: build teams under a salary cap and play them.',
    hsPsbP: 'Pick the pitcher for the pitching sandbox.',
    hsPsbB: 'Pick the batter for the pitching sandbox.',
    hsPark: 'Pick the field. Each one has its own fence distances, wind and look.',
    hsBall: 'Pick the softball. Some balls carry farther or knuckle more.',
    hsBpBat: 'Pick the hitter for batting practice.',
    hsDbFmt: 'Derby format: rounds (top scores move on) or a bracket (head to head).',
    hsDbBr: 'How many hitters are in the bracket.',
    hsDbPit: 'Who pitches in the derby. "Game pitcher" uses the normal batting practice pitcher.',
    hsDate: 'Game date: sets the typical wind and weather for that time of year.',
    hsDir: 'Where the wind blows from and to.',
    hsMph: 'Wind speed in miles per hour.',
    hsChg: 'How much the wind can change during the game.',
    gpuWarnX: 'Hide this warning.',
    exitBtn: 'Leave this game and go back to the home screen.',
    btnMenu: 'Open the menu: game options, sound, graphics, field and more.',
    btnHome: 'Back to the home screen.',
    btnFieldView: 'Switch between the batter view and the field view.',
    smRun: 'Check how smoothly the game is running on this computer (takes about 6 seconds).',
    pcCheckBtn: 'Check whether this computer can run the game well.',
  };
  /* radio options by value (home screen choices) */
  const VAL = {
    new: 'Start a new game.', resume: 'Pick up the game you left off.', game: 'A full game between two teams.', derby: 'A Home Run Derby.',
    bp: 'Batting practice: hit as long as you like.', drill: 'Infield drill: rapid-fire grounders at one fielder.', defpr: 'Defense practice: run a fielder around.',
    psb: 'Pitching sandbox: pick any pitcher and batter and throw.', real: 'Real pitching: the pitcher works you like in a game.',
    online: 'Play a real opponent over the internet.', cpu: 'Play the computer: you bat for your team.', cpuhit: 'Play the computer, but you hit for both teams.',
    both: 'Play both teams yourself.', pick: 'Pick the wind yourself.', rand: 'A random wind.',
  };
  /* summaries (menu sections) and labels by their first words */
  const TXT = {
    'Game': 'Game options.', 'Rules': 'Game rules: run rule, home run limit, pitcher fakes.', 'Graphics': 'Graphics: drawing quality and smoothness.',
    'Wind': 'Wind and weather.', 'Pick Field': 'Pick a field.', 'Build Field': 'Change the fences and look of the field.', 'Uniforms': 'Team uniform colours.',
    'Sliders': 'Fine-tune pitcher and camera settings.', 'Sound volume': 'Sound levels. Click a word to mute it, click again to turn it back on.',
    'Run rule': 'Run rule: the game ends early when one team leads by enough runs.', 'Control tier': 'Pitcher control level.', 'Hitter': 'Pick the hitter.',
    'Batter class': 'The batter\'s level (Elite down to Rec).', 'Announcer voice': 'Pick the announcer\'s voice.', 'Runway': 'Announcer voice powered by Runway.',
    'Innings': 'How many innings the game lasts.', 'Home run limit': 'How many over-the-fence home runs a team may hit; after that they are outs.',
    'Pitcher fakes': 'Pitcher fake-outs before the pitch (on or off).', 'Make round 2': 'How many top hitters move on to round 2.', 'Make the finals': 'How many top hitters make the finals.',
    'Your team': 'Which side you play.', 'Visitors': 'The visiting team.', 'Home': 'The home team.', 'Team': 'Pick the team.', 'Defense': 'Pick the team in the field.',
    'Pitches per hitter': 'How many pitches each hitter gets.', 'Hitters per team': 'How many hitters each team sends to the derby.', 'Format': 'Derby format.',
    'Bracket size': 'How many hitters are in the bracket.', 'Pitcher': 'Pick the pitcher.', 'Batter': 'Pick the batter.', 'Field': 'Pick the field.', 'Ball': 'Pick the softball.',
    'Game date': 'Sets the typical wind and weather for that date.', 'Direction': 'Where the wind blows.', 'Speed': 'Wind speed.', 'Changes': 'How much the wind can change.',
  };
  const TK = Object.keys(TXT).sort((a, b) => b.length - a.length);
  const short = s => String(s || '').replace(/\s+/g, ' ').trim();
  function tipFor(el) {
    if (el.id && ID[el.id]) return ID[el.id];
    if (el.type === 'radio' && VAL[el.value]) return VAL[el.value];
    if (el.tagName === 'LABEL') { const inn = el.querySelector('input[id],select[id]') || (el.htmlFor && document.getElementById(el.htmlFor)); if (inn && ID[inn.id]) return ID[inn.id]; }
    const dp = el.tagName === 'LABEL' ? el.querySelector('input.hsDP') : null; if (dp) return 'Tick to put ' + dp.value + ' in the derby. Hover the name to see his stance.';
    if (el.classList && el.classList.contains('hsDP')) return 'Tick to put ' + el.value + ' in the derby. Hover the name to see his stance.';
    const lab = el.tagName === 'LABEL' ? el : el.closest && el.closest('label');
    const t = short(el.tagName === 'SUMMARY' ? el.textContent : lab ? lab.innerText : el.innerText || el.value || el.getAttribute('aria-label'));
    for (const k of TK) if (t.startsWith(k)) return TXT[k];
    if (lab && lab.classList.contains('hsOpt') && t.length > 12) return t.slice(0, 200);   /* the option's own description */
    if (lab && el.tagName !== 'LABEL') { const p = lab.getAttribute('title'); if (p) return p; }
    if (el.tagName === 'INPUT' && el.type === 'checkbox' && t) return 'Tick to turn on: ' + t.slice(0, 80);
    if (el.tagName === 'INPUT' && el.type === 'range' && t) return 'Slide to change: ' + t.replace(/\s*\(.*$/, '').slice(0, 80);
    if (el.tagName === 'SELECT') { const lt = lab ? short([...lab.childNodes].filter(n => n.nodeType === 3 || (n.tagName && n.tagName !== 'SELECT')).map(n => n.textContent).join(' ')) : ''; return lt ? 'Pick the ' + lt.toLowerCase().slice(0, 50) + '.' : 'Pick an option.'; }
    if (t && t.length <= 60) return t;
    return t ? t.slice(0, 120) : '';
  }
  function run() {
    try { for (const el of document.querySelectorAll('button,select,input,a,label,summary,[onclick],[role=button]')) {
      if (el.dataset.tt /* hovertips */ || el.hasAttribute('title') && el.getAttribute('title').trim()) continue; if (el.type === 'hidden') continue;
      const t = tipFor(el); if (t) el.setAttribute('title', t); } } catch (e) { }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  __every(run, 2000);
})();

/* DW 2026-12-10: "Make sure nothing ever pops up in the batter/pitcher screen's middle that could ever block the batter's view of the entire pitch."
   While a pitch is on its way (from the release until it is hit or reaches the catcher), any note, banner or pop-up sitting over the middle of the
   batter/pitcher screen is hidden, and comes back right after. The top bar, the side boxes and the game picture itself are never touched.
   (Checked 2026-12-10 with a bot in a derby and a full game: nothing showed there during pitches; this keeps it that way.) */
(function () {
  if (window.__noMidPop) return; window.__noMidPop = 1;
  const hid = new Set();
  function pitching() { try { return typeof S !== 'undefined' && !!S.pitchInFlight && typeof ball !== 'undefined' && !!ball && !ball.done && !ball.hit; } catch (e) { return false; } }
  function inMiddle(el, W, H) { const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false;
    const sr = (el.id === 'ctBox' || el.id === 'phHud' || el.id === 'nswBox') && document.getElementById('stage'); if (sr && r.top >= sr.getBoundingClientRect().bottom - 2) return false;   /* phclean: under the picture they cover nothing */
    if ((el.id === 'ctBox' || el.id === 'phHud' /* opplive 2026-12-28: with the opponent or the wind on it the phone's score box is taller and was hidden during every pitch */) && (r.right < W * 0.45 || r.left > W * 0.55)) return false;   /* ctstay 2026-12-23: the ms box stays up at the side */
    if (r.width > W * 0.9 && r.height > H * 0.9) return false;   /* the whole-screen game layers */
    return r.right > W * 0.3 && r.left < W * 0.7 && r.bottom > H * 0.2 && r.top < H * 0.85; }
  const SKIP = el => el.tagName === 'CANVAS' || el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.tagName === 'HEADER' || el.id === 'derbyHud' || el.id === 'keyOv' || el.id === 'field3d' || el.id === 'verTag' || el.classList.contains('stage') || el.querySelector && el.querySelector('canvas');
  setInterval(() => {
    const on = pitching();
    if (!on) { if (hid.size) { hid.forEach(el => { el.style.visibility = el.dataset.midVis || ''; delete el.dataset.midVis; }); hid.clear(); } return; }
    const W = innerWidth, H = innerHeight, st = document.querySelector('.stage');
    const cand = [...document.body.children].concat(st ? [...st.children] : []);
    for (const el of cand) { if (hid.has(el) || SKIP(el)) continue; const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) continue;
      if (cs.position !== 'fixed' && cs.position !== 'absolute') continue;
      if (!inMiddle(el, W, H)) continue;
      el.dataset.midVis = el.style.visibility || ''; el.style.visibility = 'hidden'; hid.add(el); }
  }, 40);
})();


}catch(e){ console.error("[js/derby-tools.js #127]",e); }
/* ==== v518 script 128: dbturn 2026-12-10 (lobby, DW: "Why can't once an event is created and loads, we just load all the hitters ... and the br ==== */
try{

/* dbturn 2026-12-10 (lobby, DW: "Why can't once an event is created and loads, we just load all the hitters ... and the bracket and results
   pages and watch buttons between rounds just pop up on the batter/pitcher screen?")
   window.__dbTurn({names:[hitter], n:pitches}) starts a fresh derby turn in the game that is already loaded: no page reload.
   The lobby keeps one game open for the whole event, pauses it between turns, and calls this for the next turn. */
(function () {
  const LS = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } };
  function ready() { return !!window.__DB && typeof window.__derbySetup === 'function'; }
  window.__dbTurn = function (o) {
    if (!ready() || !o || !o.names || !o.names.length) return false;
    const DB = window.__DB;
    try {
      LS('sbGameType', 'derby'); LS('sbDerbyPlayers', JSON.stringify(o.names)); LS('sbDerbyState', null); LS('sbDerbySave1', null);
      if (o.n) LS('sbDbN', String(o.n));
      document.querySelectorAll('#teamPick').forEach(function (e) { e.remove(); });   /* last turn's end card / "Now up" card */
      try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { }
      window.__swL = [];   /* swinglog: a new turn starts a new list */
      window.__dbTurnN = (window.__dbTurnN | 0) + 1;   /* turnpb: a new turn in a game kept open = a new "Play ball" */
      DB.on = true; window.__derbyOn = true; DB.st = null; DB.setup = false; DB.swung = null; DB.wait = 0; DB.strike = null; DB.contact = null; DB.liveDone = false; DB.moneyNow = false;
      window.__derbySetup();
      if (DB.st) { if (o.n) DB.st.N = o.n | 0; DB.st.over = false; LS('sbDerbyState', JSON.stringify(DB.st)); }
      return true;
    } catch (e) { console.error('dbTurn', e); return false; }
  };
})();


}catch(e){ console.error("[js/derby-tools.js #128]",e); }
/* ==== v518 script 129: ctnomid 2026-12-10 ==== */
try{
/* ctnomid 2026-12-10 */ (function(){
 /* keepspot 2026-12-26 (DW): a ms or warm-up box dragged to the middle of the screen used to be forgotten every time the game opened. Now it stays; __noMidPop still hides it while the ball is in the air */
 /* ctstay 2026-12-23 (DW): the ms box is no longer taken down for every pitch; only a box dragged into the middle steps aside while the ball is in the air (__noMidPop) */
})();
}catch(e){ console.error("[js/derby-tools.js #129]",e); }
/* ==== v518 script 130: annquiet 2026-12-11 ==== */
try{
/* annquiet 2026-12-11 */(function(){
  function vis(e){ if(!e||!e.isConnected) return false; var c=getComputedStyle(e); return c.display!=='none'&&c.visibility!=='hidden'&&c.opacity!=='0'; }
  function quiet(){ if(window.__annForce>0) return false; /* annsay 2026-12-15: the lobby's own lines (window.__annSay) always play */ if(document.getElementById('ldBar')) return true;
    var h=document.querySelector('#teamPick.home'); if(h && !h.querySelector('.dbChamp') && vis(h)) return true; return false; }
  window.__annQuiet=quiet; window.__annDropped=0;
  function gate(o,k){ try{ var f=o&&o[k]; if(typeof f!=='function'||f.__aq) return; var g=function(){ if(quiet()){ window.__annDropped++; return; } return f.apply(this,arguments); }; g.__aq=1; o[k]=g; }catch(e){} }
  try{ if(typeof ANN!=='undefined') gate(ANN,'say'); }catch(e){}
  if(window.__BR) gate(window.__BR,'play');
  if(window.speechSynthesis) gate(window.speechSynthesis,'speak');
  /* anything that started a moment before the screen showed */
  var was=quiet(); __every(function(){ var q=quiet(); if(q&&!was){ try{ window.__BR&&window.__BR.stop&&window.__BR.stop(); }catch(e){} try{ speechSynthesis.cancel(); }catch(e){} } was=q; },250);
})();
}catch(e){ console.error("[js/derby-tools.js #130]",e); }
/* ==== v518 script 131: mplock 2026-12-11 (DW: "In a lobby game of any type, the event creator nor the users playing in the event should be able ==== */
try{
/* mplock 2026-12-11 (DW: "In a lobby game of any type, the event creator nor the users playing in the event should be able to change the wind or the rules once the event is created.")
   Lobby games (mp=1) only: wind, weather, field, ball, HR limit, run rule, pitcher options and the test buttons are locked. */
(function(){ if(!/[?&]mp=1/.test(location.search)) return;
  var LOCK=['selWindMode','wpDir','wpMph','windSelect','windRange','wxChange','wxTemp','wxHum','selPark','btnStadium','selBall','selHrLimit','rrOn','btnFakes','btnAutoPitch','btnFoul','btnContact','btnReset','simCount','wpChg','wxDate','selBases','tierSelect','accRange','expRange','hitterSelect','batSelect'];   /* last 8: turnset 2026-12-29 */
  var HIDE=['btnFoul','btnContact','btnReset','btnStadium','btnTestStats','simCount'];
  var TIP='Locked: the wind and the rules cannot change in a lobby event.';
  function isLocked(e){ for(var n=e;n&&n!==document;n=n.parentNode){ if(n.id&&LOCK.indexOf(n.id)>=0) return true; if(n.id==='sprBox'||n.id==='psbPanel') return true; } return false; }
  function apply(){ LOCK.forEach(function(id){ var e=document.getElementById(id); if(!e) return; if(!e.disabled){ e.disabled=true; } e.title=TIP; e.style.opacity='.5'; e.style.cursor='not-allowed'; });
    HIDE.forEach(function(id){ var e=document.getElementById(id); if(e&&e.style.display!=='none') e.style.display='none'; });
    ['sprBox','psbPanel'].forEach(function(id){ var b=document.getElementById(id); if(b) b.querySelectorAll('input,select,button').forEach(function(x){ x.disabled=true; x.title=TIP; }); }); }
  ['click','change','input','mousedown','pointerdown','keydown'].forEach(function(t){ document.addEventListener(t,function(ev){ var e=ev.target; if(e&&e.nodeType===1&&isLocked(e)){ ev.stopImmediatePropagation(); ev.preventDefault(); } },true); });
  /* turnset 2026-12-29 (DW): the field always plays in the event's own weather (the locked sliders hold it); put back if anything changed it */
  function wx(){ try{ if(window.__rpWatch||!F3D.ready) return; var W=FIELD3D.WEATHER; if(W.temp!==+$('wxTemp').value||W.hum!==+$('wxHum').value) applyWeather(); }catch(e){} }
  /* noholes 2026-12-29 (DW): in an event a pause pressed while the pitch is in the air starts when that pitch is over, so nobody can stop the ball to time it (not in Hit Now) */
  if(window.__mpEvent){ var sp=window.__setPaused, wt=0; if(sp) window.__setPaused=function(on,quiet){ clearInterval(wt); wt=0; if(on&&!window.__paused&&window.__pitchAir){ wt=setInterval(function(){ if(window.__pitchAir) return; clearInterval(wt); wt=0; sp(true,quiet); },30); return; } return sp(on,quiet); }; }
  window.__mpLocked=true; apply(); __every(apply,1500); __every(wx,500);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply);
})();

}catch(e){ console.error("[js/derby-tools.js #131]",e); }
/* ==== v518 script 132: dbreplay 2026-12-11 (DW: "Yes to all. Can we do the real fix now"): watching a hitter in the online lobby by DATA, not v ==== */
try{

/* dbreplay 2026-12-11 (DW: "Yes to all. Can we do the real fix now"): watching a hitter in the online lobby by DATA, not video.
   Hitter (?mp=1): every pitch is written to window.__RPLOG as one small record once it is over: the random seed the pitch was made with,
   the count/target/wind/derby state before it, his swing (type + time after release), the contact timing, the batted ball and the
   seed/wind/gust the ball flight was made with. The lobby sends the records to everyone watching.
   Viewer (?mp=1&watch=1): the game throws nothing by itself; window.__rpFeed(record) queues a record and the viewer's own game plays it:
   same state, same seed (so the same pitch, pitcher motion and timing), the swing at the same moment, the same batted ball and the same
   flight (ball flight is made from a fixed seed and the logged wind), so the home run, distance, bonus and points come out the same.
   Everything is drawn by the viewer's own computer at full quality, and any number of people can watch. */
(function () {
  const Q = new URLSearchParams(location.search);
  if (Q.get('mp') !== '1') return;
  const WATCH = !!window.__rpWatch, MUL = window.__rpMul;
  const LOG = window.__RPLOG = window.__RPLOG || [];
  const RP = window.__RP_ = { q: [], rec: null, go: false, sk: false, swAt: null, stats: { played: 0, fixed: 0, dropped: 0, hitFix: 0 }, idleAt: 0 };
  const now = () => performance.now();
  const J = o => JSON.parse(JSON.stringify(o));
  function withSeed(seed, f) { const mr = Math.random; Math.random = MUL(seed); try { return f(); } finally { Math.random = mr; } }
  function wind() { try { const W = window.FIELD3D && window.FIELD3D.wind; return W ? { mph: W.mph, dir: W.dir } : null; } catch (e) { return null; } }
  function setWind(w) { try { const W = window.FIELD3D && window.FIELD3D.wind; if (!W || !w) return; W.mph = w.mph; W.dir = w.dir; W.tMph = w.mph; W.tDir = w.dir; W.next = Infinity; } catch (e) { } }
  function wx() { try { const X = window.FIELD3D && window.FIELD3D.WEATHER; return X ? { temp: X.temp, hum: X.hum, day: X.day } : null; } catch (e) { return null; } }
  function setWx(x) { try { const X = window.FIELD3D && window.FIELD3D.WEATHER; if (X && x) Object.assign(X, x); } catch (e) { } }
  function dbg() { try { return { c: S.control, a: S.accuracy, e: S.experience, bt: S.batter, cl: pitcherAnim && pitcherAnim.clip ? pitcherAnim.clip.id : null, t0: ball ? Math.round(ball.t0 - now()) : null, pn: (window.__DB && window.__DB.st && window.__DB.st.list[window.__DB.st.i] || {}).pn }; } catch (e) { return null; } }
  function dbState() { try { const D = window.__DB; return D && D.st ? J(D.st) : null; } catch (e) { return null; } }
  function setDb(st) { try { const D = window.__DB; if (!D || !D.st || !st) return; const d = D.st;
    for (const k of Object.keys(d)) if (!(k in st)) delete d[k];
    for (const k of Object.keys(st)) { if (k === 'list' && Array.isArray(d.list) && Array.isArray(st.list)) {
        st.list.forEach((q, i) => { if (!d.list[i]) d.list[i] = {}; const t = d.list[i]; for (const x of Object.keys(t)) if (!(x in q)) delete t[x]; Object.assign(t, J(q)); }); d.list.length = st.list.length; }
      else d[k] = J(st[k]); } } catch (e) { console.error('rp setDb', e); } }
  const RES = ['peakHeight', 'depthIn', 'offsetIn', 'isStrike', 'knuckle', 'mph'];
  function resKey(r) { if (!r) return ''; return RES.map(k => typeof r[k] === 'number' ? r[k].toFixed(4) : String(r[k])).join('|'); }

  /* the pitch itself is made inside window.__rpTP (the game's own throwPitch body calls it, under every other wrapper), with a seed */
  window.__rpTP = function (body, self, args) {
    if (WATCH) { if (!RP.go || !RP.rec) return; return withSeed(RP.rec.seed, () => body.apply(self, args)); }
    const seed = (Math.random() * 4294967296) >>> 0; RP.seed = seed;   /* drawn from whatever random the derby uses (same pitches for every hitter stays) */
    return withSeed(seed, () => body.apply(self, args)); };

  /* ---------- hitter: record ---------- */
  let cur = null;
  function publish() { if (!cur || cur.pub) return; cur.pub = true; const r = Object.assign({}, cur); delete r.ball; delete r.pub; delete r.doneAt; LOG.push(r); cur = null; }
  window.__rpCur = () => cur;

  function install() {
    if (typeof throwPitch !== 'function' || typeof __throwPitch0 !== 'function' || typeof swingKey !== 'function' || typeof battedBall !== 'function' || typeof resolveContact !== 'function' || typeof F3D === 'undefined' || !window.__DB) { setTimeout(install, 100); return; }
    if (!WATCH) { const _tp = throwPitch;
      throwPitch = function () {
        const b0 = ball; RP.seed = null;
        const pre = { fm: [F3D.mph, F3D.dir], tgt: S.target, b: S.balls, s: S.strikes, pa: S.paPitches | 0, pw: J(PITCH_WIND), w: wind(), st: dbState() };
        const r = _tp.apply(this, arguments);
        try { if (RP.seed != null && ball && ball !== b0 && !ball.done) { publish(); cur = Object.assign(pre, { tgt: S.target, seed: RP.seed, n: LOG.length, ball, res: pendingResult ? J(pendingResult.result) : null, dbg: dbg(), at: Date.now() }); } } catch (e) { console.error('rp pitch', e); }
        return r; }; }
    const _sk = swingKey;
    swingKey = function (type) {
      if (WATCH && !RP.sk) return;   /* a viewer never swings: only the hitter's logged swing */
      const had = swingAt, b = ball, r = _sk.apply(this, arguments);
      try { if (!WATCH && cur && b === cur.ball && had === null && swingAt !== null && !cur.sw) cur.sw = { ty: swingType, dt: swingAt - b.t0 }; } catch (e) { }
      return r; };
    const _rc = resolveContact;
    resolveContact = function (t) {
      try { const p = pendingResult; if (p && ball && p.flight) { const front = ball.t0 + p.flight.tFront * 1000;
        if (WATCH) { if (RP.rec && RP.rec.rc && ball === RP.ball) t = front + RP.rec.rc.d; }
        else if (cur && ball === cur.ball && !cur.rc) cur.rc = { d: t - front }; } } catch (e) { }
      return _rc.call(this, t); };
    const _bb = battedBall;
    battedBall = function () {
      const r = _bb.apply(this, arguments);
      try { if (WATCH) { if (RP.rec && RP.rec.bb && ball === RP.ball && r) Object.assign(r, J(RP.rec.bb)); }
        else if (cur && ball === cur.ball && r) cur.bb = J(r); } catch (e) { }
      return r; };
    /* the ball flight: a fixed seed plus the wind and flag gust at the moment of the hit */
    const _call = F3D.call;
    F3D.call = function (m, ...a) {
      if (m === 'hit') try {
        const o = Object.assign({}, a[3] || {});
        if (WATCH) { if (RP.rec && RP.rec.ho && !RP.hitUsed) { RP.hitUsed = true; const h = RP.rec.ho; Object.assign(o, { seed: h.seed, wMph: h.wMph, wDir: h.wDir, gustT0: h.gustT0 }); setWind({ mph: h.wMph, dir: h.wDir }); setWx(h.wx); } }
        else { const f = window.FIELD3D && window.FIELD3D._flag && window.FIELD3D._flag(), w = wind() || { mph: 0, dir: 0 };
          o.seed = (Math.random() * 4294967296) >>> 0; o.wMph = w.mph; o.wDir = w.dir; if (f && f.ts != null) o.gustT0 = f.ts;
          if (cur) { cur.ho = { seed: o.seed, wMph: o.wMph, wDir: o.wDir, gustT0: o.gustT0, wx: wx() }; cur.hitAt = Date.now(); publish(); } }
        a[3] = o;
      } catch (e) { console.error('rp hit', e); }
      return _call.call(this, m, ...a); };
    if (!WATCH) setInterval(() => { try {   /* a pitch with no hit is over once the ball is done (a late swing has had its chance) */
      if (!cur) return; const b = cur.ball;
      if (ball !== b && !b.hit) return publish();
      if (b.done && !b.hit) { if (!cur.doneAt) cur.doneAt = now(); else if (now() - cur.doneAt > 450) publish(); }
      else if (b.hit && !cur.ho) { if (!cur.doneAt) cur.doneAt = now(); else if (now() - cur.doneAt > 6000) publish(); }
    } catch (e) { } }, 50);
    if (WATCH) watchLoop();
  }

  /* ---------- viewer: play ---------- */
  window.__rpFeed = function (rec) { if (!WATCH || !rec || rec.seed == null) return false; RP.q.push(rec); return true; };
  window.__rpvStats = () => RP.stats;
  function idle() {
    try { const D = window.__DB;
      return !!(PB.ok && F3D.ready) && !ball && !S.pitchInFlight && !S.playing && !window.__playLive && !(D && D.cur) && !(window.__wuLive && window.__wuLive()) && !window.__paused; } catch (e) { return false; } }
  function play(rec) {
    RP.rec = rec; RP.ball = null; RP.swAt = null; RP.hitUsed = false; RP.playAt = now();
    if (rec.st) setDb(rec.st);
    try { S.target = rec.tgt; S.balls = rec.b; S.strikes = rec.s; S.paPitches = rec.pa; Object.assign(PITCH_WIND, rec.pw || {}); setWind(rec.w); if (rec.fm) { F3D.mph = rec.fm[0]; F3D.dir = rec.fm[1]; } renderCount(); } catch (e) { }
    const b0 = ball; RP.go = true;
    try { throwPitch(); } catch (e) { console.error('rp throw', e); } finally { RP.go = false; }
    if (!ball || ball === b0) { RP.rec = null; (RP.stats.fail = RP.stats.fail || []).push({ n: rec.n, pif: S.pitchInFlight, pl: S.playing, pb: PB.ok, ov: !!(window.__DB && window.__DB.st && window.__DB.st.over), on: !!(window.__DB && window.__DB.on), fin: (() => { try { return gameFinal(); } catch (e) { return 'x'; } })() }); return false; }
    RP.ball = ball; RP.stats.played++; (RP.stats.recs = RP.stats.recs || []).push({ n: rec.n, sw: !!rec.sw, c: !!rec.bb, h: !!rec.ho }); if (RP.stats.recs.length > 40) RP.stats.recs.shift();
    /* safety net: if this computer made a different pitch, use the hitter's */
    try { const p = pendingResult; if (rec.res && p && resKey(p.result) !== resKey(rec.res)) { RP.stats.fixed++; (RP.stats.diff = RP.stats.diff || []).push({ n: rec.n, me: dbg(), hit: rec.dbg, r1: resKey(p.result), r0: resKey(rec.res) }); if (RP.stats.diff.length > 20) RP.stats.diff.shift();
        Object.assign(p.result, J(rec.res)); const keep = RPX.next; RPX.next = (pitcherAnim && pitcherAnim.clip) || null; const fl = buildFlight(p.result); RPX.next = keep;
        p.flight = fl; ball.flight = fl; S.guideFlight = fl; } } catch (e) { console.error('rp fix', e); }
    if (rec.sw) RP.swAt = ball.t0 + rec.sw.dt;
    return true; }
  function watchLoop() {
    setInterval(() => {
      if (RP.rec && RP.ball && ball !== RP.ball && !S.playing && !window.__playLive && (!RP.rec.ho || RP.hitUsed || now() - RP.playAt > 15000)) { RP.rec = null; RP.ball = null; }
      if (RP.rec || !RP.q.length) { RP.idleAt = 0; return; }
      if (!idle()) { RP.idleAt = 0; return; }
      if (RP.q.length > 2) { RP.stats.dropped += RP.q.length - 1; RP.q.splice(0, RP.q.length - 1); }   /* joined late or fell behind: jump to the newest pitch */
      if (!RP.idleAt) { RP.idleAt = now(); return; } if (now() - RP.idleAt < 350) return; RP.idleAt = 0;
      play(RP.q.shift());
    }, 40);
    const tick = () => { try { if (RP.swAt != null && ball === RP.ball && now() >= RP.swAt) { const ty = RP.rec && RP.rec.sw && RP.rec.sw.ty; RP.swAt = null; RP.sk = true; window.__RPsk = true; try { swingKey(ty); } finally { RP.sk = false; window.__RPsk = false; } } } catch (e) { console.error('rp swing', e); } requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    /* a viewer only watches: no keys, no clicks on the game */
    for (const ty of ['keydown', 'keyup', 'keypress']) window.addEventListener(ty, e => { e.stopImmediatePropagation(); e.preventDefault(); }, true);
    const css = document.createElement('style'); css.textContent = 'html.rpWatch body{pointer-events:none!important}html.rpWatch #gpuPop,html.rpWatch #gpuWarn,html.rpWatch #teamPick.home:has(.dbChamp),html.rpWatch .playball,html.rpWatch #keyOv,html.rpWatch #padMap{display:none!important}';   /* the hitter's own end card is not the event's result */
    document.head.appendChild(css);
    window.__rpMute = function (on) { try { RP.muted = !!on; const au = window.__sbAudio; if (au && au.state) { if (on && au.state === 'running') au.suspend().catch(() => { }); if (!on && au.state === 'suspended') au.resume().catch(() => { }); }
        document.querySelectorAll('audio,video').forEach(m => { m.muted = !!on; }); if (on && window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { } };
    __every(() => { if (RP.muted) window.__rpMute(true); }, 500);
    try { const ss = window.speechSynthesis; if (ss) { const sp = ss.speak.bind(ss); ss.speak = u => { if (RP.muted || /Home Run Derby Champion|wins the team Home Run Derby/i.test(String((u && u.text) || ''))) return; return sp(u); }; } } catch (e) { }
  }
  if (document.readyState === 'complete') setTimeout(install, 50); else addEventListener('load', () => setTimeout(install, 50));
})();


}catch(e){ console.error("[js/derby-tools.js #132]",e); }
/* ==== v518 script 133: pphand2 2026-12-11 ==== */
try{
/* pphand2 2026-12-11 */(function(){
  function h(){ try{ return HAND(); }catch(e){ return 0; } }
  function fix(){ var H=h(); if(!H) return; document.querySelectorAll('#keyOv [data-s="ppL"],#keyOv [data-s="ppR"]').forEach(function(e){ var v='';   /* dirkeys 2026-12-17: both keys for every hitter */ if(e.style.visibility!==v) e.style.visibility=v; }); }
  __every(fix,250);
  document.addEventListener('click',function(e){ var b=e.target&&e.target.closest&&e.target.closest('[data-s="ppL"],[data-s="ppR"]'); if(!b) return; var H=h(); if(!H) return; if(false){ e.stopImmediatePropagation(); e.preventDefault(); } },true);
})();
}catch(e){ console.error("[js/derby-tools.js #133]",e); }
/* ==== v518 script 134: modetitle 2026-12-11 ==== */
try{
/* modetitle 2026-12-11 */(function(){
  var BAD=/(f+u+c+k|sh[i1]t|b[i1]tch|cunt|n[i1]gg|fag|d[i1]ck|puss(y|ie)|asshole|\bass\b|bastard|whore|slut|cock|penis|vagina|porn|retard|kike|spic|chink|twat|wank|dildo|rape|nazi|hitler)/i;
  var ev=''; try{ var u=new URLSearchParams(location.search); if(u.get('mp')==='1'){ ev=String(u.get('evname')||'').replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,40); if(ev && BAD.test(ev.replace(/[^a-z0-9]/ig,''))) ev=''; } }catch(e){}
  window.__evName=ev;
  function esc(t){ return String(t).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function split(t){ var w=t.split(' '); if(w.length<2) return esc(t); var l=w.pop(); return esc(w.join(' '))+' <span>'+esc(l)+'</span>'; }
  var last='';
  function set(){ var h=document.querySelector('header .titlebox h1'); if(!h) return;
    var t=ev ? ev : window.__derbyOn ? 'HR Derby' : window.__bpOn ? 'Live Batting Practice' : 'Night Pitching Sandbox';
    if(t===last) return; last=t; h.innerHTML=split(t); h.title=t; h.style.fontSize=t.length>26?'1.35rem':''; try{ document.title=ev?ev+" - DW's Slowpitch 27":window.__derbyOn?"DW's Slowpitch 27 - Home Run Derby":window.__bpOn?"DW's Slowpitch 27 - Batting Practice":"DW's Slowpitch 27"; }catch(e){}   /* ogtitle 2026-12-16 (DW): the tab/share title is the game's name */ }
  __every(set,500); if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',set); else set();
})();
}catch(e){ console.error("[js/derby-tools.js #134]",e); }
/* ==== v518 script 135: pulltime 2026-12-12 ==== */
try{
/* pulltime 2026-12-12 */(function(){
  /* buckets vs what THIS pitch needed (same as the CONTACT box): O = right on time (15 ms), e/l = a hair early/late (16-45 ms, still good timing), E/L = early/late, x = missed for location (not timing) */
  window.__tmQ=window.__tmQ||[];
  window.__tmB=window.__tmB||[];
  function tmFin(){ var p=window.__tmP; if(!p) return; window.__tmP=null; clearTimeout(p.to); window.__tmB.push({d:p.d, h:p.h|0, x:p.x|0, s:p.s}); if(window.__tmB.length>500) window.__tmB.shift(); }
  window.__tmOut=function(hr){ var p=window.__tmP; if(p){ p.h=hr?1:0; if(hr && p.e) p.e.r='H'; tmFin(); } };
  /* swinglog 2026-12-21 (DW: "for the 9 pm official can you record all swings ... what button was pushed, milliseconds off, and was it an inside, middle or outside strike"):
     this turn's swings, kept in memory only: k button, d ms off that button's perfect (- = early), l I/M/O = inside/middle/outside third of the zone to the hitter (small letter = not a strike),
     r H home run / N no / F fouled it off / X miss, p top of the pitch in feet (flatter / normal / higher). The lobby and lobby/phoneturn.js send them once, with the finished score, in the nightly Official only. */
  window.__swL=[];
  window.__swFoul=function(){ var p=window.__tmP; if(p && p.e && p.e.r==='N') p.e.r='F'; };
  window.__swStr=function(){ return window.__swL.map(function(e){ return e.k+','+e.d+','+e.l+','+e.r+','+e.p; }).join(';'); };
  function swAdd(r, res, reason){ var t=typeof swingType!=='undefined'?swingType:'', ins=-res.offsetIn*HAND(), w=(res.tolerance||10.4)/3, l=ins>w?'I':ins<-w?'O':'M';
    var e={k:(SWINGS[t]||{}).key, d:r.d, l:res.isStrike?l:l.toLowerCase(), r:reason?'X':'N', p:Math.round((res.peakHeight||0)*10)/10}; window.__swL.push(e); if(window.__swL.length>300) window.__swL.shift(); return e; }
  window.__tmRecord=function(d, res, reason, b){ if(b && b.__wu) return; if(/[?&]watch=1/.test(location.search)) return;   /* replay viewers replay someone else's swings */ var dT=d;
    try{ var loc=((window.__SPR||{}).loc??4), insIn=-res.offsetIn*HAND(); dT=d+insIn*loc; if(window.__keyPerfect) dT-=window.__keyPerfect(dT); }catch(e){}   /* keyperfect 2026-12-17 (DW): measured from each swing key's own perfect */
    var k = (reason && !/^way (early|late)$/.test(reason)) ? 'x' : Math.abs(dT)<=15 ? 'O' : Math.abs(dT)<=45 ? (dT<0?'e':'l') : (dT<0?'E':'L');
    var r={k:k, d:Math.round(dT), m:reason?1:0, t:Date.now()}; window.__tmQ.push(r); if(window.__tmQ.length>500) window.__tmQ.shift();
    /* DW 2026-12-17 "give me real numbers": each swing's ms + whether it went out, finished when the ball's result is known (next swing or 15 s = no HR) */
    try{ tmFin(); var P=window.__tmP={d:r.d, x:k==='x'?1:0, h:0, s:(typeof swingType!=='undefined'?swingType:'')}; try{ P.e=swAdd(r,res,reason); }catch(e){} if(reason) tmFin(); else P.to=setTimeout(tmFin,15000); }catch(e){}
    try{ var T=JSON.parse(localStorage.getItem('sbTiming')||'{}'); T[k]=(T[k]|0)+1; if(r.m) T.m=(T.m|0)+1; T.n=(T.n|0)+1; localStorage.setItem('sbTiming', JSON.stringify(T)); }catch(e){} };
})();
}catch(e){ console.error("[js/derby-tools.js #135]",e); }
/* ==== v518 script 136: permission 2026-12-12 warm ==== */
try{
/* permission 2026-12-12 warm */(function(){ var n=0; function w(){ try{ if(typeof rpWarm==="function" && typeof TEAMS!=="undefined"){ rpWarm(); } }catch(e){} if(++n<8) setTimeout(w,1500); } w(); })();
}catch(e){ console.error("[js/derby-tools.js #136]",e); }
/* ==== v518 script 137: slowhelp 2026-12-12 ==== */
try{
/* notesaway 2026-12-30 (DW: "the slow graphics banner should never ever get in the way of the pitch"): the three notes about slow graphics
   (#slowWarn, #gpuWarn, #autoLite) are on the screen only before Play Ball and while the game is paused with no pitch in the air.
   At any other time they are hidden, on computers, phones and iPads. A new note over the batter screen goes in this list. */
(function(){ var st=document.createElement('style'), ids=['#slowWarn','#gpuWarn','#autoLite'];
  st.textContent=ids.map(function(i){ return 'html:not(.noteOK) '+i; }).join(',')+'{display:none!important}'; document.head.appendChild(st);
  window.__noteOK=function(){ try{ if(window.__pitchAir || (typeof S!=='undefined' && S && S.pitchInFlight)) return false; return !!window.__paused || (typeof PB!=='undefined' && !PB.ok); }catch(e){ return false; } };
  /* a note that was looked at during a pause (2 seconds or more) is gone once play goes on */
  window.__noteOnce=function(el,seen){ var n=0; var t=setInterval(function(){ if(!el.isConnected){ clearInterval(t); return; } if(window.__noteOK()){ if(++n===10 && seen) seen(); } else if(n>=10){ clearInterval(t); el.remove(); } else n=0; },200); };
  __every(function(){ var on=window.__noteOK(), c=document.documentElement.classList; if(c.contains('noteOK')!==on) c.toggle('noteOK',on); },50); })();
/* slowhelp 2026-12-12 */(function(){
  var force=/[?&]slowwarn=1/.test(location.search);
  function off(){ try{ return localStorage.getItem('sbSlowOff')==='1' || sessionStorage.getItem('sbSlowSeen')==='1'; }catch(e){ return false; } }
  function busy(){ return document.hidden || !!window.__paused || !!document.getElementById('ldBar') || !!document.querySelector('#teamPick.home') || !!document.getElementById('gpuWarn') || !!document.getElementById('gpuPop'); }
  function show(){ if(document.getElementById('slowWarn') || (off() && !force)) return;
    var st=document.getElementById('stage')||document.body, el=document.createElement('div'); el.id='slowWarn'; el.setAttribute('role','status');
    el.style.cssText='position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:45;background:rgba(20,40,80,.94);color:#fff;font:600 13px/1.4 system-ui,sans-serif;padding:8px 12px;border-radius:8px;border:1px solid rgba(255,255,255,.45);max-width:min(560px,86%);box-shadow:0 4px 16px rgba(0,0,0,.6)';
    el.innerHTML='<div style="display:flex;gap:10px;align-items:center"><div style="flex:1">&#9888; The game is running slowly on this computer. Try <b>Light</b> or <b>Extra Light</b> graphics (top bar), close other tabs, or try Chrome or Edge.</div><label style="font-weight:400;font-size:12px;white-space:nowrap;cursor:pointer"><input type="checkbox" id="slowWarnNo"> Don’t show again</label><button type="button" id="slowWarnX" title="Hide" style="font-size:12px;padding:1px 7px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.5);color:#fff;border-radius:5px;cursor:pointer">&#10005;</button></div>';
    st.appendChild(el);
    el.querySelector('#slowWarnX').onclick=function(e){ e.stopPropagation(); try{ if(el.querySelector('#slowWarnNo').checked) localStorage.setItem('sbSlowOff','1'); }catch(_){} el.remove(); };
    el.querySelector('#slowWarnNo').onchange=function(){ try{ if(this.checked) localStorage.setItem('sbSlowOff','1'); else localStorage.removeItem('sbSlowOff'); }catch(_){} };
    window.__noteOnce(el,function(){ try{ sessionStorage.setItem('sbSlowSeen','1'); }catch(_){} }); }   /* notesaway: waits for a pause */
  var n=0, t0=0, slow=0, done=false;
  function tick(t){ if(done) return; if(busy()){ n=0; t0=t; slow=0; requestAnimationFrame(tick); return; }
    if(!t0) t0=t; n++; if(t-t0>=1000){ var fps=n*1000/(t-t0); n=0; t0=t; slow=(fps<40)?slow+1:0; if(slow>=10 || force){ done=true; setTimeout(show, force?3000:0); return; } }
    requestAnimationFrame(tick); }
  setTimeout(function(){ if(!force && window.__lag && window.__lag.on) return;   /* lagcheck 2026-12-30: js/lag-check.js tells it in the derby */ if(off() && !force) return; requestAnimationFrame(tick); },8000);
})();
}catch(e){ console.error("[js/derby-tools.js #137]",e); }
/* ==== v518 script 138: dbcard 2026-12-13 ==== */
try{
/* dbcard 2026-12-13 */ (function(){
 if(!window.__derbyOn || typeof openPlayer!=='function') return;
 var _op=openPlayer;
 function find(name){ var b=null; try{ b=LINEUP.find(function(p){ return p.name===name; }); }catch(e){} if(!b){ try{ for(var i=0;i<TEAMS.length&&!b;i++){ var t=TEAMS[i]; b=(t.lineup||[]).find(function(p){ return p.name===name; })||(t.lineup0||[]).find(function(p){ return p.name===name; })||Object.values(t.roster||{}).find(function(p){ return p&&p.name===name; }); } }catch(e){} } if(!b){ try{ b=(window.__GUESTS||[]).find(function(p){ return p.name===name; }); }catch(e){} } return b; }
 function bar(lbl,t,tip){ var v=(typeof TIER_VALUE!=='undefined'&&TIER_VALUE[t])||0; return '<div class="ab" title="'+tip+'"><span>'+lbl+'</span><span class="tier">'+(t||'—')+'</span><span class="bar"><i style="width:'+v+'%"></i></span></div>'; }
 function pc(v){ if(v==null||v==='') return '—'; var n=Number(v); if(!isFinite(n)) return String(v); return (n<=1?Math.round(n*1000)/10:Math.round(n*10)/10)+'%'; }
 openPlayer=function(name){ var r=_op.apply(this,arguments); try{ if(!window.__derbyOn) return r; var card=document.getElementById('pcard'), b=find(name); if(!card||!b) return r;
   var ab=b.abil||{}, bf=b.bf||{}, hit=(typeof TIERS!=='undefined'&&typeof tierOf==='function')?TIERS[tierOf(b.bat)]:'';
   /* drop everything below the top block */
   var top=card.querySelector('.top'); if(!top) return r; while(top.nextSibling) top.nextSibling.remove();
   /* bio list: the in-game hitter line becomes the Hitting rating below */
   card.querySelectorAll('.top dt').forEach(function(dt){ if(/In-game hitter/.test(dt.textContent)){ var dd=dt.nextElementSibling; dt.remove(); if(dd) dd.remove(); } });
   card.querySelectorAll('.top label').forEach(function(l){ if(/^Glove colour/.test(l.textContent)) l.remove(); });
   var SL=typeof softLine==='function'?softLine(b):null, f3=function(v){ return v>=1?v.toFixed(3):v.toFixed(3).slice(1); };
   var h='<h3>Home Run Derby ratings</h3><div class="abil">'
     +bar('Power, baseball fields',window.__fieldPower(b,false),'How hard he hits it (exit speed and distance), from his real baseball-field stats. The derby uses this one on every field for now')
     +bar('Power, softball fields',window.__fieldPower(b,true),'How hard he hits it (exit speed and distance), from his real softball-field stats. The derby is not using this one for now')
     +bar('Hitting',hit,'How often he squares it up; also his backspin and cutting it through the wind')
     +bar("Batter's Eye",ab["Batter's Eye"],'Only for pitches that touch the edge of the zone')+'</div>'
     +'<div class="note">Each power rating = 70% Power + 30% Hitting, blended 40/60 with real home runs per at-bat on that kind of field'+(SL&&Number(SL.AB)>=1?'':' (no softball-field stats yet, so ratings only there)')+'.'+(typeof DERBY_SOFT_STATS!=='undefined'&&!DERBY_SOFT_STATS?' For now, the derby uses the baseball-field rating on every field.':'')+'</div>';
   var row=function(l,x){ var a=Number(x.AB)||0, hh=Number(x.H)||0, r=Number(x.HR)||0; return '<tr><td>'+l+'</td><td>'+a+'</td><td>'+hh+'</td><td>'+(a?f3(hh/a):'—')+'</td><td>'+r+'</td><td>'+(a?(Math.round(1000*r/a)/10)+'%':'—')+'</td></tr>'; };
   if(b.bf||(SL&&SL.AB)) h+='<h3>Real stats by field</h3><table><tr><th></th><th>AB</th><th>H</th><th>AVG</th><th>HR</th><th>HR per AB</th></tr>'+(b.bf?row('Baseball fields, 2023-2026',b.bf):'')+(SL&&SL.AB?row('Softball fields, 2023-2026',SL):'')+'</table>';
   if(b.bf){ h+='<h3>How he hits it</h3><table><tr><th></th><th>Ground</th><th>Line</th><th>Fly</th><th>Pop-up</th></tr><tr><td>Baseball fields</td><td>'+pc(bf['GO%'])+'</td><td>'+pc(bf['LINE%'])+'</td><td>'+pc(bf['OF FLY%'])+'</td><td>'+pc(bf['IF POP%'])+'</td></tr></table>'; }
   else h+='<div class="note">No baseball-field stats yet.</div>';
   var d=document.createElement('div'); d.className='dbCardOnly'; d.innerHTML=h; top.after(d);
 }catch(e){ console.warn('dbcard',e); } return r; };
})();
}catch(e){ console.error("[js/derby-tools.js #138]",e); }
/* ==== v518 script 139: autolite 2026-12-14 ==== */
try{
/* autolite 2026-12-14 */ (function(){
 function LSg(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } } function LSs(k,v){ try{ if(v==null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} }
 var Q={}; try{ Q=Object.fromEntries(new URL(location.href).searchParams); }catch(e){}
 function steps(){ var ua=navigator.userAgent, edge=/Edg\//.test(ua), ff=/Firefox\//.test(ua), saf=/Safari\//.test(ua)&&!/Chrome\//.test(ua);
   return edge?'Type <b>edge://settings/system</b> in the address bar, turn on "Use graphics acceleration when available", click Restart.'
     : ff?'Settings &gt; Performance: untick "Use recommended performance settings", tick "Use hardware acceleration when available", restart Firefox.'
     : saf?'Safari has no switch for this: try Google Chrome or Microsoft Edge.'
     : 'Type <b>chrome://settings/system</b> in the address bar, turn on "Use graphics acceleration when available", click Relaunch.'; }
 function note(){ var w=document.getElementById('autoLite'); if(w) return; var st=document.getElementById('stage')||document.body;
   var off=!!document.getElementById('gpuWarn');
   w=document.createElement('div'); w.id='autoLite'; w.setAttribute('role','status');
   w.style.cssText='position:absolute;left:12px;top:44px;z-index:46;max-width:min(440px,60%);background:rgba(12,22,36,.94);color:#e8eef5;border:1px solid #4fc3f7;border-radius:8px;padding:8px 30px 8px 12px;font:500 12.5px/1.4 system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.6)';
   w.innerHTML='<b style="color:#4fc3f7">Switched to Light graphics</b> because the game was choppy on this computer. <a href="#" id="autoLiteUndo" style="color:#ffd54a">Undo</a><br>'
     +(off?'<b style="color:#ff8a80">Your browser\'s graphics acceleration is OFF.</b> ':'To make it smoother, check graphics acceleration: ')+steps()
     +' <span style="color:#9fb0c3">Then close other tabs and reopen the game.</span><button type="button" id="autoLiteX" aria-label="Close" style="position:absolute;right:6px;top:4px;background:none;border:0;color:#fff;font:700 16px system-ui;cursor:pointer">&times;</button>';
   st.appendChild(w);
   w.querySelector('#autoLiteX').onclick=function(e){ e.stopPropagation(); w.remove(); };
   w.querySelector('#autoLiteUndo').onclick=function(e){ e.preventDefault(); e.stopPropagation(); LSs('sbLite','0'); LSs('sbLiteChk','undo'); try{ if(typeof saveGame==='function') saveGame(); }catch(_){} location.reload(); };
   ['pointerdown','mousedown','click','keydown'].forEach(function(ev){ w.addEventListener(ev,function(x){ x.stopPropagation(); }); });
   window.__noteOnce(w); }   /* notesaway */
 /* the note after an auto switch: once per load while it is still on */
 if(LSg('sbLiteChk')==='auto' && LSg('sbLite')==='1'){ var tn=setInterval(function(){ if(document.getElementById('stage') && !document.getElementById('ldBar')){ clearInterval(tn); note(); } },400); setTimeout(function(){ clearInterval(tn); },60000); }
 if(typeof playBall!=='function') return;
 function want(){ if(Q.autolite) return LSg('sbLiteChk')!=='auto' && LSg('sbLiteChk')!=='undo'; if(Q.lite!=null) return false; try{ if(window.parent!==window && new URL(window.parent.location.href).searchParams.get('lite')!=null) return false; }catch(e){} return !LSg('sbLiteChk') && LSg('sbLite')==null; }
 var _pb=playBall, busy=false;
 playBall=function(){ var self=this, args=arguments; if(busy) return; if(!want()) return _pb.apply(self,args);
   busy=true; var tag=document.createElement('div'); tag.id='autoLiteChk'; tag.textContent='Checking how smoothly the game runs on this computer...';
   tag.style.cssText='position:fixed;left:12px;bottom:12px;z-index:9000;background:rgba(12,18,26,.85);color:#cfe3f5;font:500 13px system-ui,sans-serif;padding:6px 10px;border-radius:6px;pointer-events:none';
   document.body.appendChild(tag);
   var d=[], last=0, t0=performance.now(), done=false;
   function fin(res){ if(done) return; done=true; try{ console.log('autolite '+JSON.stringify(res)); }catch(_){} busy=false; tag.remove(); window.__autoLite=res;
     if(res.choppy){ LSs('sbLite','1'); LSs('sbLiteChk','auto'); try{ if(typeof saveGame==='function') saveGame(); }catch(_){} tag.textContent='Switching to Light graphics...'; document.body.appendChild(tag); setTimeout(function(){ location.reload(); },150); return; }
     if(res.ok) LSs('sbLiteChk','ok');
     _pb.apply(self,args); }
   function fr(now){ if(done) return; if(document.hidden || window.__paused){ return fin({skip:'hidden'}); }
     if(last) d.push(now-last); last=now;
     if(now-t0>=2600 || d.length>=170){ if(d.length<20) return fin({skip:'few frames',n:d.length});
       var a=d.slice().sort(function(x,y){ return x-y; }), med=a[a.length>>1], longF=d.filter(function(x){ return x>40; }).length/d.length;
       var choppy=Q.autolite==='choppy' || med>25 || longF>=0.25; return fin({choppy:choppy, ok:!choppy, med:Math.round(med*10)/10, fps:Math.round(1000/med), longPct:Math.round(longF*100), n:d.length}); }
     requestAnimationFrame(fr); }
   requestAnimationFrame(fr);
   setTimeout(function(){ if(!done) fin({skip:'timeout',n:d.length}); },6000); };
})();
}catch(e){ console.error("[js/derby-tools.js #139]",e); }

/* ==== dbstand 2026-12-14 (DW): S in the derby = see the score and bracket/standings, game paused; S or Esc closes. Inside a lobby event (mp=1) the lobby handles S itself. ==== */
try{ (function(){
  var MP=/[?&]mp=1/.test(location.search), was=false;
  function esc(t){ return String(t==null?'':t).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function pts(q){ return (q.pts!=null?q.pts:(q.hr|0))|0; }
  function avg(q){ var a=q.hrd||q.dists; if(a&&a.length){ var s=0; a.forEach(function(x){ s+=+x||0; }); return Math.round(s/a.length); } return q.avg||''; }
  function close(){ var w=document.getElementById('dbStand'); if(w) w.remove(); try{ if(!was && window.__setPaused) window.__setPaused(false); }catch(e){} }
  function open(){ var D=window.__DB, d=D&&D.st; if(!d) return; was=!!window.__paused; try{ if(!was && window.__setPaused) window.__setPaused(true); }catch(e){}
    var L=(d.list||[]).slice(), cur=L[d.i]; L.sort(function(a,b){ return pts(b)-pts(a) || (b.hr|0)-(a.hr|0) || (b.long|0)-(a.long|0); });
    var w=document.createElement('div'); w.id='dbStand'; w.style.cssText='position:fixed;inset:0;z-index:9800;background:rgba(4,8,14,.82);display:flex;align-items:flex-start;justify-content:center;padding:40px 12px;overflow:auto';
    w.innerHTML='<div style="background:#0d1622;border:1px solid #c9a400;border-radius:12px;padding:16px 20px;min-width:min(520px,100%);max-width:760px;color:#eef3f1;font:500 15px Inter,system-ui,sans-serif">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><b style="font:800 24px Oswald,\'Barlow Condensed\',system-ui,sans-serif;color:#ffd23f;letter-spacing:.04em">'+(d.over?'FINAL STANDINGS':'STANDINGS')+'</b><button type="button" id="dbStandX" style="font:600 14px Inter,system-ui,sans-serif;padding:5px 12px;border-radius:7px;border:1px solid #445;background:#1b2635;color:#fff;cursor:pointer">Close (S or Esc)</button></div>'
      +(cur&&!d.over?'<div style="margin:6px 0 10px;color:#9fc3e8">Now up: <b style="color:#fff">'+esc(cur.name)+'</b> · '+pts(cur)+' point'+(pts(cur)===1?'':'s')+'</div>':'')
      +'<table style="width:100%;border-collapse:collapse"><tr style="color:#9aa7b4;font-size:12px;text-align:left"><th style="padding:4px">#</th><th style="padding:4px">Hitter</th><th style="padding:4px;text-align:right">Points</th><th style="padding:4px;text-align:right">HR</th><th style="padding:4px;text-align:right">Longest</th><th style="padding:4px;text-align:right">Pitches</th></tr>'
      +L.map(function(q,k){ var me=q===cur&&!d.over; return '<tr style="border-top:1px solid #223;'+(me?'background:rgba(255,210,63,.12);':'')+'"><td style="padding:5px 4px">'+(k+1)+'</td><td style="padding:5px 4px">'+esc(q.name)+'</td><td style="padding:5px 4px;text-align:right;color:#ffd23f;font-weight:800">'+pts(q)+'</td><td style="padding:5px 4px;text-align:right">'+(q.hr|0)+'</td><td style="padding:5px 4px;text-align:right">'+(q.long?q.long+' ft':'-')+'</td><td style="padding:5px 4px;text-align:right">'+(q.sw|0)+'</td></tr>'; }).join('')
      +'</table></div>';
    w.addEventListener('click',function(e){ if(e.target===w) close(); }); document.body.appendChild(w); w.querySelector('#dbStandX').onclick=close; }
  addEventListener('keydown',function(e){ try{ if(!window.__derbyOn || window.__psbOn || MP) return; if(e.ctrlKey||e.altKey||e.metaKey||e.repeat) return; var t=e.target, tg=(t&&t.tagName)||''; if(/^(INPUT|SELECT|TEXTAREA)$/.test(tg)||(t&&t.isContentEditable)) return;
    var cp=document.getElementById('cpView'), st=document.getElementById('dbStand');
    if(e.code==='Escape' && st){ close(); e.stopImmediatePropagation(); e.preventDefault(); return; }
    if(e.code!=='KeyS') return; e.stopImmediatePropagation(); e.preventDefault();
    if(st){ close(); return; }
    if(cp){ cp.click&&cp.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true})); return; }
    var D=window.__DB, d=D&&D.st; if(d && d.fmt==='compass' && d.cp && window.__cpOpen) window.__cpOpen(); else open(); }catch(_){} },true);
})(); }catch(e){ console.error('dbstand',e); }

/* ==== litetop 2026-12-14 (DW): "Light Graphics" checkbox in the top bar right next to Ball flight (was the batter screen's upper right in v525). Same setting (sbLite) as the Menu box; changing it saves and reloads. ==== */
try{ (function(){
  function lite(){ try{ return localStorage.getItem('sbLite')==='1'; }catch(e){ return false; } }
  function add(){ var fb=document.getElementById('btnFlight'); if(!fb){ setTimeout(add,400); return; } if(document.getElementById('liteTop')) return;
    var css=document.createElement('style'); css.textContent='#liteTop{display:inline-flex;align-items:center;gap:5px;margin-left:6px;padding:3px 8px;border-radius:7px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.04);color:#e8edf2;font:600 12px Inter,system-ui,sans-serif;white-space:nowrap;cursor:pointer;user-select:none;align-self:center}#liteTop input{margin:0;cursor:pointer;accent-color:#ffd23f}';
    document.head.appendChild(css);
    /* xlite 2026-12-18 (DW): the box became a 3-way choice: Full / Light / Extra Light (work computers, weak graphics) */
    css.textContent+='#liteTop select{width:auto!important;min-width:98px;background:#14203a;color:#e8edf2;border:1px solid rgba(255,255,255,.3);border-radius:5px;font:600 12px Inter,system-ui,sans-serif;padding:1px 3px;cursor:pointer}';
    var l=document.createElement('label'); l.id='liteTop'; l.title='Graphics for slower computers. Light: smaller batter screen drawing, no flag animation, no smoothing on the field view. Extra Light (work computers, weak graphics): also half-size pictures and 30 frames a second. Saves and reloads the game.';
    l.innerHTML='Graphics <select><option value="0">Full</option><option value="1">Light</option><option value="2">Extra Light</option></select>';
    var b=l.querySelector('select'); b.value=String(window.__gfxLevel?window.__gfxLevel():(lite()?1:0));
    b.addEventListener('change',function(e){ e.stopPropagation(); b.blur(); if(window.__setGfxLevel) window.__setGfxLevel(+b.value); else { try{ if(typeof saveGame==='function') saveGame(); localStorage.setItem('sbLite',b.value!=='0'?'1':'0'); }catch(_){} location.reload(); } });
    ['keydown','pointerdown','mousedown','click'].forEach(function(t){ l.addEventListener(t,function(e){ e.stopPropagation(); }); });
    (document.getElementById('flightGrp')||fb).after(l);
    __every(function(){ try{ var c=String(window.__gfxLevel?window.__gfxLevel():(lite()?1:0)); if(b.value!==c && document.activeElement!==b) b.value=c; var f=document.getElementById('btnFlight'), fa=document.getElementById('flightGrp')||f; if(fa && l.previousElementSibling!==fa) fa.after(l);   /* livedist 2026-12-19: after the Ball flight group */ l.style.display=(f && getComputedStyle(f).display==='none')?'none':''; }catch(_){} },1000); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',add); else add();
})(); }catch(e){ console.error('litetop',e); }

/* ==== dbmenu 2026-12-14 (DW): in the Home Run Derby the Menu only offers what can't change results or break a turn ==== */
try{ (function(){
  var IDS=['btnNewGame','btnHome','btnResume',                       /* Game: would end a lobby turn */
    'btnBox','selHrLimit','rrWrap','selBases','btnFakes','btnAutoPitch','btnAutoDef','btnPractice','btnDrill','ballWrap',   /* Rules: regular game / changes carry */
    'btnRatePop','gfxWrap','btnReplayRec','btnRec','btnRecBat',      /* range bubbles, Pick the batter, recording tools */
    'selWindMode','wxDate','wxCityNote','parkWrap','turfWrap','wallWrap',         /* wind, weather date, field, turf, wall colour */
    'btnOvl','btnHitDir','bshWrap'];                                  /* sliders */
  /* noholes 2026-12-29 (DW): in an online event also the view of the pitch, the turf pattern and the uniforms (they reload the page). Left: sound, text, full screen, graphics level */
  var EV=['selLayout','btnZone','btnGuide','btnTrail','btnFollowCam','btnShadows','btnCall','selBoard','selBoard1','selPitchMark','selTurfPat','turfPatWrap'];
  function row(el){ if(!el) return null; var r=el.closest('label')||el; if(r.parentElement && r.parentElement.classList.contains('mbody')) return r; var u=r; while(u.parentElement && !u.parentElement.classList.contains('mbody') && u.parentElement!==document.body) u=u.parentElement; return u.parentElement&&u.parentElement.classList.contains('mbody')?u:r; }
  var css=document.createElement('style'); css.textContent='html.dbMenuLock .dbHid{display:none!important}'; document.head.appendChild(css);
  function apply(){ var on=!!window.__derbyOn && !window.__psbOn; document.documentElement.classList.toggle('dbMenuLock',on); if(!on){ document.querySelectorAll('header .mgrp.dbHid').forEach(function(g){ g.classList.remove('dbHid'); }); return; }
    if(window.__mpEvent) document.querySelectorAll('header .mbody .uniSel').forEach(function(el){ var r=row(el); if(r) r.classList.add('dbHid'); });
    if(window.__mpEvent) ['btnFollowCam','btnShadows'].forEach(function(id){ var b=document.getElementById(id), l=b&&b.__dd&&b.nextElementSibling; if(l&&l.tagName==='LABEL') l.classList.add('dbHid'); });   /* their drop-downs (menudrop) */
    IDS.concat(['wxPickBox'],window.__mpEvent?EV:[]).forEach(function(id){ document.querySelectorAll('[id="'+id+'"]').forEach(function(el){ var r=row(el); if(r) r.classList.add('dbHid'); }); });
    document.querySelectorAll('header .mbody select').forEach(function(sl){ if([].some.call(sl.options,function(o){ return o.value==='rating'; })){ var r=row(sl); if(r) r.classList.add('dbHid'); } });   /* range bubbles' rating-name select */
    document.querySelectorAll('header details.mgrp, header .mgrp').forEach(function(g){ var b=g.querySelector('.mbody'); if(!b) return; var any=[].some.call(b.children,function(c){ return !c.classList.contains('dbHid') && getComputedStyle(c).display!=='none'; }); g.classList.toggle('dbHid',!any); }); }
  __every(apply,700); if(document.readyState!=='loading') apply(); else document.addEventListener('DOMContentLoaded',apply);
})(); }catch(e){ console.error('dbmenu',e); }

/* homeclean 2026-12-14 (DW): going to the home screen (Home, New game, end card, any way out) closes the derby pitcher question,
   the S standings/bracket panel and the pause, so none of them sit on top of the home screen. */
(function(){ var was=false;
  function tick(){ try{ var h=document.querySelector('#teamPick.home'), on=!!h;
      var pa=document.getElementById('dbPitAsk'); if(on && pa) pa.remove();
      if(on && !was){ ['dbStand','cpView'].forEach(function(id){ var e=document.getElementById(id); if(e) e.remove(); });
        if(window.__paused && !document.getElementById('gpuPop') && window.__setPaused) window.__setPaused(false); }
      was=on; }catch(e){} }
  if(window.__every) window.__every(tick,250); else setInterval(tick,250);
})();

/* annsay + dbintro 2026-12-15 (DW, lobby): window.__annSay(text) speaks a line through the announcer (Brodie clips for hitter names
   he has, browser voice for the rest, volume sliders apply) and returns a Promise that resolves when he is done.
   window.__dbIntro (or ?intro= on the URL) = a line said after Play Ball and before the first pitch of a derby turn
   (ahead of the warm-ups); the first pitch waits for it, then it is cleared. */
(function(){
  var BRK=function(){ return window.__BR; };
  var slug=function(s){ return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,''); };
  var wait=function(ms){ return new Promise(function(r){ setTimeout(r,ms); }); };
  function talking(){ var B=BRK(); try{ return !!(B&&B.busy&&B.busy()) || !!(window.speechSynthesis&&(speechSynthesis.speaking||speechSynthesis.pending)) || lbTalk(); }catch(e){ return false; } }
  /* oneVoice 2026-12-18 (DW: announcers talking over each other): wait for the lobby's Brodie too */
  function lbTalk(){ try{ return window.parent!==window && !!(window.parent.__lbTalking && window.parent.__lbTalking()); }catch(e){ return false; } }
  window.__lbTalk=lbTalk;
  function idle(cap){ var t0=Date.now(); return new Promise(function(res){ (function f(){ if(!talking() || Date.now()-t0>cap) return res(); setTimeout(f,120); })(); }); }
  function annOn(){ try{ return typeof ANN==='undefined' || ANN.on!==false; }catch(e){ return true; } }
  function useBr(){ var B=BRK(); try{ return !!(B && B.active && B.active()); }catch(e){ return false; } }
  /* split "DW2, you're hitting as Ryan Harvey, against Evie and Jeremy Fry." into text / name-clip pieces */
  function split(text){ var B=BRK(), out=[], buf='', w=String(text).split(/(\s+)/), i=0;
    if(!useBr()) return [{t:text}];
    if(B && B.split) return B.split(text);   /* brall 2026-12-19 (DW): Brodie phrases + names + numbers; the computer voice only for usernames */
    while(i<w.length){ var hit=null;
      if(w[i].trim()) for(var n=4;n>=2&&!hit;n--){ var span=[], k=i, c=0; while(k<w.length && c<n){ span.push(w[k]); if(w[k].trim()) c++; k++; } if(c<n) continue;
          var raw=span.join(''), core=raw.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9.]+$/g,'').replace(/\.$/,''), key='name_'+slug(core);
          if(B.has && B.has(key)) hit={key:key, raw:raw, core:core, len:k-i}; }
      if(hit){ var pre=hit.raw.slice(0,hit.raw.indexOf(hit.core)), post=hit.raw.slice(hit.raw.indexOf(hit.core)+hit.core.length);
        buf+=pre; if(buf.trim()) out.push({t:buf}); buf=''; out.push({k:hit.key,t:hit.core}); buf=post; i+=hit.len; }
      else { buf+=w[i]; i++; } }
    if(buf.replace(/[\s.,!?]+/g,'')) out.push({t:buf}); return out; }
  function sayText(t){ return new Promise(function(res){ var done=false, fin=function(){ if(!done){ done=true; res(); } };
      try{ var u=new SpeechSynthesisUtterance(t.replace(/^[\s,;:]+/,'').trim()); u.__br=1; try{ if(typeof ANN!=='undefined' && ANN.voice) u.voice=ANN.voice; }catch(e){} u.rate=1.05;
        window.__annU=u;   /* kept, or Chrome can forget the voice line and never say it ended */
        var at=performance.now(); u.onstart=function(){ ttsLag=Math.max(0,Math.min(300,performance.now()-at)); };
        u.onend=fin; u.onerror=fin; speechSynthesis.speak(u); }catch(e){ return fin(); }
      setTimeout(fin, t.length*95+2500); }); }
  /* smoothsay 2026-12-28 (IKNOWWHOWINS: "The announcing is chopping when announcing who is versus who"): every clip and every name used to be started by itself after
     the last one was noticed to be over, which left a dead stop at every join (0.15 to 0.26 s, longer while the game was still loading). Now all the clips of a line are
     downloaded before he starts, clips next to each other are lined up as one piece, and a username starts right as the clip before it ends (the computer voice takes a moment to begin: ttsLag). */
  var ttsLag=0;
  function pieces(parts){ var out=[], run=null, prev=''; parts.forEach(function(x){ if(!x.k){ run=null; out.push(x); prev=x.t; return; }
      var g=/[.!?]\s*$/.test(prev)?0.22:/[,;:]\s*$/.test(prev)?0.1:0.05; if(run){ run.ks.push(x.k); run.gaps.push(g); run.t+=' '+x.t; } else out.push(run={ks:[x.k],gaps:[g],t:x.t}); if(x.t) prev=x.t; }); return out; }
  function sayClips(p,thenName){ var B=BRK(); try{ B.play(p.ks,{text:p.t,gaps:p.gaps}); }catch(e){ return Promise.resolve(); }   /* everyword 2026-12-23: never the computer voice */
    var t0=Date.now(), cap=6000+p.ks.length*5000; return new Promise(function(res){ (function f(){ var over=true; try{ over=!B.busy() || (thenName && B.cur && B.cur.nodes && !B.q.length && B.endsAt-performance.now()<=ttsLag*0.7); }catch(e){} if(over || Date.now()-t0>cap) return res(); setTimeout(f,20); })(); }); }
  function ready(parts){ var B=BRK(), ks=parts.filter(function(x){ return x.k; }).map(function(x){ return x.k; }); if(!ks.length || !B || !B.loadSure) return Promise.resolve(); return Promise.race([Promise.all(ks.map(function(k){ return B.loadSure(k,0); })).catch(function(){}), wait(4000)]); }
  window.__annReady=function(text){ try{ if(annOn()) ready(split(String(text||'').trim())); }catch(e){} };   /* fetch a line's clips ahead of time */
  window.__annSay=function(text){ text=String(text||'').trim(); if(!text || !annOn() || deaf()) return Promise.resolve();
    var parts=split(text), L=pieces(parts);
    return ready(parts).then(function(){ return idle(9000); }).then(function(){ var p=Promise.resolve(); window.__annForce=(window.__annForce|0)+1;
      L.forEach(function(x,i){ p=p.then(function(){ return x.ks?sayClips(x,!!L[i+1]):sayText(x.t); }); }); return p; }).catch(function(){}).then(function(){ window.__annForce=Math.max(0,(window.__annForce|0)-1); }); };

  /* lateintro 2027-01-01 (DW): on a phone's own turn page the matchup line is said while the game still loads; Play ball! waits until he is done (__introHold, 25 s at most). Where sound is blocked until the first
     touch, the loading screen asks for a tap. With no tap the pitcher doesn't wait for lines nobody can hear, and they are not said later over the hitting. */
  function deaf(){ var B=BRK(); try{ return !!(B && B.deaf && B.deaf()); }catch(e){ return false; } }
  var PH=/[?&]mpTop=1(&|$)/.test(location.search), tapEl=null, early=0, boxAt=0;
  function tapAsk(ld){ var on=!!ld && PH && annOn() && deaf(); if(on===!!(tapEl&&tapEl.isConnected)) return; if(!on){ tapEl.remove(); return; }
    tapEl=document.createElement('div'); tapEl.id='ldTap'; tapEl.textContent='\uD83D\uDD0A Tap the screen to hear Brodie';
    var css=document.createElement('style'); css.textContent='#ldTap{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(2.5vh + env(safe-area-inset-bottom));white-space:nowrap;z-index:5;background:#ffd13a;color:#111;border-radius:.8em;padding:.5em 1em;font:800 4.6vw/1.2 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.6)}'
      +'@media (min-aspect-ratio:1/1){#ldBar #ldTap{position:static;transform:none;order:9;font-size:4.4vh;padding:.3em 1em}#ldBar:has(#ldTap) .fb,#ldBar:has(#ldTap) #ldSwNote,#ldBar.jn:has(#ldTap) .t{display:none}}'; tapEl.appendChild(css); ld.appendChild(tapEl); }
  try{ var q=new URLSearchParams(location.search).get('intro'); if(q && !window.__dbIntro) window.__dbIntro=q.slice(0,400); }catch(e){}
  var saying=false, seenT=null, seenAt=0, calmAt=0;
  function tick(){ try{ var t=window.__dbIntro, D=window.__DB, ld=document.getElementById('ldBar'); tapAsk(ld); if(window.__introHold && Date.now()-early>25000) window.__introHold=false;
      if(!window.__derbyOn || typeof t!=='string' || !t.trim() || !D) return;
      if(t!==seenT){ seenT=t; seenAt=Date.now(); calmAt=0; window.__annReady(t); }
      if(ld) seenAt=Date.now();   /* the 30 seconds count from when the game is up: on a slow load they ran out first and the line was lost */
      if(Date.now()-seenAt>30000 && !window.__paused){ window.__dbIntro=''; saying=false; return; }   /* never hold the pitcher more than 30 s */
      D.wait=Math.max(D.wait||0, performance.now()+1500);   /* hold the first pitch (warm-ups too) */
      if(saying) return;
      if(PH && ld && typeof PB!=='undefined' && !PB.ok && !PB.timer && !document.hidden && !window.__paused && !window.__junoHold && !(window.__frHold && window.__frHold()) && BRK() && BRK().deaf && __sbAudio().state==='running'){ early=Date.now(); window.__introHold=true; say(t); return; }
      if(!(typeof PB!=='undefined' && PB.ok) || window.__pbTurn || document.querySelector('.intro,.playball,#teamPick.home') || document.getElementById('ldBar') || window.__paused) return;
      if(window.__frHold && window.__frHold()) return;   /* finalround 2026-12-20: "Welcome to the FINAL ROUND!" goes first */
      if(!calmAt) calmAt=Date.now(); if(window.__gameReady && !window.__gameReady() && Date.now()-calmAt<4000) return;   /* smoothsay: not while the screen is still catching up from loading (4 s at most) */
      if(document.getElementById('phGate') || window.__lbHold){ boxAt=Date.now(); if(deaf()){ seenAt=Date.now(); return; } }   /* the tap on "Press here to start your round" turns the sound on: wait for it */
      if(deaf()){ if(Date.now()-boxAt<1500) return; window.__dbIntro=''; window.__junoSay=''; return; }
      say(t); }catch(e){} }
  function say(t){ saying=true; var jn=window.__junoSay; window.__junoSay=''; (jn?window.__annSay(jn):Promise.resolve()).then(function(){ return window.__annSay(t); }).then(function(){ if(window.__dbIntro===t) window.__dbIntro=''; saying=false; window.__introHold=false; var D2=window.__DB; if(D2) D2.wait=performance.now()+700; }); }
  if(window.__every) window.__every(tick,150); else setInterval(tick,150);
})();
/* windcall 2026-12-17 (DW): wind over 5 mph -> the announcer tells the hitter how hard and which way before his first pitch */
(function(){ var seen={}, busy=false;
  function words(){ try{ var W=window.FIELD3D&&FIELD3D.wind; if(!W) return ''; var m=Math.round(W.mph||0); if(m<=5) return ''; var w=windWords(W.dir).replace(/\bRC\b/,'right center').replace(/\bLC\b/,'left center');
    return 'The wind is blowing '+m+' miles per hour '+w+'.'; }catch(e){ return ''; } }
  function tick(){ try{ var D=window.__DB, d=D&&D.st; if(!window.__derbyOn || !d || d.over || !d.list) return; var p=d.list[d.i]; if(!p) return;
    var k=(d.i|0)+'|'+(p.name||'')+'|'+(d.round==null?'':d.round)+'|'+(d.tb==null?'':JSON.stringify(d.tb)); if(seen[k]) return;
    if((p.sw|0)>0){ seen[k]=1; return; }
    if(busy) return; var t=words(); if(!t){ seen[k]=1; return; }
    if(typeof window.__dbIntro==='string' && window.__dbIntro.trim()) return;   /* the lobby's matchup intro goes first */
    if(window.__frHold && window.__frHold()) return;
    D.wait=Math.max(D.wait||0, performance.now()+1500);
    if(!(typeof PB!=='undefined' && PB.ok) || window.__pbTurn || document.querySelector('.intro,.playball,#teamPick.home') || document.getElementById('ldBar') || window.__paused) return;
    seen[k]=1; busy=true; (window.__annSay?window.__annSay(t):Promise.resolve()).then(function(){ busy=false; var D2=window.__DB; if(D2) D2.wait=performance.now()+700; }); }catch(e){ busy=false; } }
  if(window.__every) window.__every(tick,200); else setInterval(tick,200);
})();

/* ==== key8note 2026-12-17 (DW): when players load in, the announcer says which buttons or keys swing and to go with the pitch. Spoken only (nothing on screen), once a day per browser. ==== */
try{ (function(){ var K='sbKeys789Said',   /* keys789 2026-12-25 (DW: on a phone it still talked about pressing 4 for a cut swing): new line, so everyone hears it again. Phones and iPads: the 7, 8 and 9 buttons. Computers: the 7, 8 and 9 keys with the new swing or Perfect Swing (4 is off there); the old line only with the original swing */ day=new Date().toISOString().slice(0,10); try{ if(localStorage.getItem(K)===day) return; }catch(e){ return; }
  var t0=Date.now(), tm=setInterval(function(){ try{ if(Date.now()-t0>120000){ clearInterval(tm); return; }
    if(typeof PB==='undefined' || !PB.ok || typeof ANN==='undefined' || window.__paused || document.hidden) return;
    if(window.__BR && window.__BR.deaf && window.__BR.deaf()){ if(window.__pitchAt) clearInterval(tm); return; }   /* lateintro: no sound yet; left for the next turn, never said over the hitting */
    if(window.__lbHold || (window.__lbTalk && window.__lbTalk())) return;   /* oneVoice 12-18: not over the lobby's Brodie, not behind the start box */
    if((window.__annForce|0)>0 || (typeof window.__dbIntro==='string' && window.__dbIntro.trim()) || (window.__BR && window.__BR.busy && window.__BR.busy())) return;   /* smoothsay: never in the middle of the matchup line */
    if((typeof S!=='undefined' && S.pitchInFlight) || (typeof ball!=='undefined' && ball && !ball.done)) return;
    clearInterval(tm); try{ var D8=window.__DB; if(D8) D8.wait=Math.max(D8.wait||0,performance.now()+1800); }catch(e){}   /* smoothsay: the first pitch waits for it */
    setTimeout(function(){ try{ localStorage.setItem(K,day); ANN.say(document.documentElement.classList.contains('phoneUI') ? "Heads up! Tap the 7, 8 or 9 button to swing. And remember, go with the pitch for more success!" : window.__NSW||window.__PURE ? "Heads up! Press the 7, 8 or 9 key to swing. And remember, go with the pitch for more success!" : "Heads up! Cut/Backspin Power is now the 4 key, and Middle power is the 8 key. And remember, go with the pitch for more success!", false); }catch(e){} },1200); }catch(e){} },500); })(); }catch(e){ console.error('[key8note]',e); }

/* ==== spacetip 2026-12-30 (DW: "brodie should say that when it loads once every 10 times"): on computers Brodie says the space bar pauses, on 1 of every 10 loads of the game
   (the first load after this went live, then every 10th; sbSpaceN counts on this browser). Not on phones and iPads (no space bar), not while watching, not in the Pitching Sandbox or the
   computer check. A load that already has a Juno line or the once-a-day key line leaves it for the next load, twice at most. Said once Play Ball! and any other line are over; the pitch waits.
   Test: /mnt/project-files/tests/space-tip/ ==== */
try{ (function(){ var K='sbSpaceN', TX='If you need to pause, just hit the space bar.', L=localStorage, day=new Date().toISOString().slice(0,10);
  if(/[?&](watch|psb|juno)=/.test(location.search)) return;
  try{ if(!matchMedia('(any-pointer:fine)').matches || document.documentElement.classList.contains('phoneUI')) return; if(window.parent!==window && parent.document.getElementById('pcTag')) return; }catch(e){}
  var v=L.getItem(K), n=v===null?10:(+v||0)+1; L.setItem(K,String(n)); if(n<10) return;
  if(n<12 && (window.__junoAd || L.getItem('sbKeys789Said')!==day)) return;
  var t0=Date.now(), tm=setInterval(function(){ try{ if(Date.now()-t0>120000 || document.documentElement.classList.contains('phoneUI')){ clearInterval(tm); return; }
    if(typeof PB==='undefined' || !PB.ok || typeof ANN==='undefined' || ANN.on===false || !window.__annSay || window.__paused || document.hidden) return;
    if(L.getItem('sbKeys789Said')!==day) return;   /* the key line goes first */
    if(window.__lbHold || (window.__lbTalk && window.__lbTalk()) || window.__pbTurn || document.querySelector('.intro,.playball,#teamPick.home') || document.getElementById('ldBar')) return;
    if((window.__annForce|0)>0 || (typeof window.__dbIntro==='string' && window.__dbIntro.trim()) || (window.__BR && window.__BR.busy && window.__BR.busy())) return;
    if((typeof S!=='undefined' && S.pitchInFlight) || (typeof ball!=='undefined' && ball && !ball.done)) return;
    clearInterval(tm); L.setItem(K,'0'); var D=window.__DB; if(D) D.wait=Math.max(D.wait||0,performance.now()+3200);
    window.__annSay(TX); }catch(e){} },300); })(); }catch(e){ console.error('[spacetip]',e); }

/* ==== boxvis 2026-12-17 (DW: no ms box and no warm-up box in lobby derbies): the timing box and the warm-up box can be dragged, and the spot
   is saved per browser. A spot saved in another window size can sit outside the picture or under something. Everyone starts from the default
   spots once, and whenever either box is showing but can't be seen, it goes back to its default spot. ==== */
try{ (function(){
  try{ if(!localStorage.getItem('sbLay1217')){ localStorage.setItem('sbLay1217','1'); ['sbXY_ctBox','sbXY_wuTag'].forEach(function(k){ localStorage.removeItem(k); }); } }catch(e){}
  function shown(el){ var cs=getComputedStyle(el); return cs.display!=='none' && cs.visibility!=='hidden' && +cs.opacity>0.5; }
  function inView(el){ var r=el.getBoundingClientRect(); if(r.width<10||r.top<0||r.left<0||r.bottom>innerHeight||r.right>innerWidth) return false;
    var pe=el.style.pointerEvents; el.style.pointerEvents='auto'; var a=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); el.style.pointerEvents=pe; return !!(a && (a===el || el.contains(a))); }
  setInterval(function(){ try{ ['ctBox','wuTag'].forEach(function(id){ var el=document.getElementById(id); if(!el || el.__dr || (id==='ctBox' && performance.now()-(window.__ctT||0)>1500)) return;   /* ctstay 2026-12-23: the ms box stays up now, so a menu or a pop-up over it later is not a lost box */
      if(!shown(el) || inView(el)) return;
      if(id==='ctBox' && document.documentElement.classList.contains('phField')) return;   /* boxfight 2026-12-23: on phones phone-ui.js places it while the field shows */
      if(id==='wuTag' && document.querySelector('#field3d.show')) return;   /* keepspot 12-26: the field screen over it is not a lost box */
      if(window.__boxSaved&&window.__boxSaved(id)){ window.__boxHold(id); return; }   /* keepspot 12-26: never forget a spot the player picked */
      var home=el.__home||document.getElementById('stage'); if(home && el.parentElement!==home) home.appendChild(el);
      ['position','left','top','right','bottom'].forEach(function(p){ el.style[p]=''; }); if(id==='wuTag'&&el.__css0){ var c0=el.__css0; el.style.position=c0.pos; el.style.left=c0.left; el.style.top=c0.top; }   /* without these it dropped off the bottom of the picture */ el.style.zIndex='9050';
      if(id==='ctBox' && !inView(el)){ el.style.right='auto'; el.style.left='24px'; el.style.top='auto'; el.style.bottom='250px'; } }); }catch(e){} },400);
})(); }catch(e){ console.error('[boxvis]',e); }

/* turnpb 2026-12-18 (DW): "when it starts a new round after it loads it should say play ball when everything is loaded and stable and then pitch".
   A new derby round (or a new lobby turn in a game kept open) holds the pitcher until the screen is up, not paused, past the lobby's start box
   and drawing smoothly (last 20 frames under 50 ms), then shows Play Ball! with Brodie's call, then the first pitch (after any intro / wind call).
   A freshly loaded page already gets the normal Play Ball, so a turn that starts within 6 s of it is left alone. */
(function(){ var seen={}, st=null, fr=[], last=0, pbAt=0, sawPause=false;
  function raf(t){ if(last) { fr.push(t-last); if(fr.length>20) fr.shift(); } last=t; requestAnimationFrame(raf); } requestAnimationFrame(raf);
  function done(k){ seen[k]=1; st=null; window.__pbTurn=false; sawPause=false; }
  /* DW 12-18 ("press here to start round long before the round had loaded in"): the lobby shows its start box only once this says the game is up and drawing smoothly */
  window.__gameReady=function(){ try{ return typeof PB!=='undefined' && !!PB.ok && !window.__paused && !document.querySelector('.intro,.playball,#teamPick.home') && !document.getElementById('ldBar') && fr.length>=20 && Math.max.apply(null,fr)<80; }catch(e){ return false; } };
  function tick(){ if(window.__rpWatch) return; /* DW 12-19 Watch flickered: a replay viewer never shows its own Play Ball (the hitter's game already did) */ try{ var now=performance.now(), pbOk=typeof PB!=='undefined' && PB.ok; if(pbOk && !pbAt) pbAt=now; if(window.__paused || document.hidden) sawPause=true;
    var D=window.__DB, d=D&&D.st; if(!window.__derbyOn || !d || d.over || !d.list){ if(st) done(st.k); return; } var p=d.list[d.i]; if(!p) return;
    var k=(window.__dbTurnN|0)+'|'+(d.round==null?'':d.round)+'|'+(d.tb==null?'':JSON.stringify(d.tb)); if(seen[k]) return;
    if(!st || st.k!==k){ if(!pbOk) return; if((now-pbAt<6000 && !sawPause) || (p.sw|0)>0 || (d.i|0)>0 && d.round==null){ seen[k]=1; return; } st={k:k, t0:now}; }
    window.__pbTurn=true; D.wait=Math.max(D.wait||0, now+1500);
    if(window.__lbHold && !st.said) st.t0=now;   /* fix 12-18: the 20 s "say it anyway" clock starts after the start box, not while it is up */
    if(st.said){ if(now-st.said>9000) done(k); return; }
    var ok=!window.__paused && !window.__lbHold && !document.hidden && !document.querySelector('.intro,.playball,#teamPick.home') && !document.getElementById('ldBar')
      && fr.length>=20 && Math.max.apply(null,fr)<50 && now-st.t0>1200;
    if(!ok && now-st.t0<20000) return;
    st.said=now; var el=document.createElement('div'); el.className='playball pbPulse'; el.textContent='Play Ball!'; el.style.left=(innerWidth/2)+'px'; el.style.top=(innerHeight*0.17)+'px'; document.body.appendChild(el);
    setTimeout(function(){ el.classList.add('go'); },2400); setTimeout(function(){ el.remove(); },3200);
    var kk=k, fin=function(){ if(st && st.k===kk){ done(kk); var D2=window.__DB; if(D2) D2.wait=Math.max(D2.wait||0, performance.now()+900); } };
    var pr=null; try{ pr=window.__annSay?window.__annSay('Play ball!'):null; if(!pr && typeof ANN!=='undefined') ANN.say('Play ball!', true); }catch(e){}
    Promise.race([Promise.resolve(pr), new Promise(function(r){ setTimeout(r,4000); })]).then(function(){ setTimeout(fin, 1200); });
    window.__pbTurnN=(window.__pbTurnN|0)+1; }catch(e){} }
  if(window.__every) window.__every(tick,100); else setInterval(tick,100);
})();
/* ==== hudmin 2026-12-22 (DW) ==== */
try{
/* hudmin 2026-12-22 (DW): click the "HOME RUN DERBY" title to shrink the box to its title and points, click again to open it. Remembered per browser (sbHudMin). Dragging works as before. */
(function(){ var K='sbHudMin', on=false, dn=null; try{ on=localStorage.getItem(K)==='1'; }catch(e){}
  var st=document.createElement('style'); st.textContent='#derbyHud>h3{cursor:pointer}#derbyHud>h3::after{content:" \\25BE";font-size:.8em}#derbyHud:hover>h3{color:#ff7a85}#derbyHud.min>h3::after{content:" \\25B8"}#derbyHud.min{width:max-content!important;min-width:170px}#derbyHud.min>*:not(h3):not(.dbPts){display:none!important}#derbyHud.min>.dbPts{margin:0}'; document.head.appendChild(st);
  function set(){ var h=document.getElementById('derbyHud'); if(!h) return; if(h.classList.contains('min')!==on) h.classList.toggle('min',on); var t=h.querySelector('h3'), v=on?'Click to open the box. Drag to move it.':'Click to shrink the box. Drag to move it.'; if(t&&t.title!==v) t.title=v; }
  addEventListener('pointerdown',function(e){ var t=e.target.closest&&e.target.closest('#derbyHud>h3'); dn=t&&!e.button?{x:e.clientX,y:e.clientY}:null; },true);
  addEventListener('pointerup',function(e){ if(!dn) return; var m=Math.hypot(e.clientX-dn.x,e.clientY-dn.y); dn=null; if(m>5) return; on=!on; try{ localStorage.setItem(K,on?'1':'0'); }catch(_){} set(); setTimeout(function(){ try{ window.__dbPlace(document.getElementById('derbyHud')); }catch(_){} },0); },true);
  __every(set,300); })();

}catch(e){ console.error("[js/derby-tools.js hudmin]",e); }
