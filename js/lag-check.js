/* lagcheck 2026-12-30 (DW: "when someone says its laggy can you tell if its wifi, a slow device, or our server? Also can you detect it and pause their game once and tell them what to do";
   "try and do all those tests while loading before Play Ball. If its after play ball then only after a pitch and hit sequence is completely over and pitcher hasn't thrown the pitch yet and only
   do it once per event").
   DEVICE  frames drawn in the last second before Play Ball (that second is waited anyway; only a choppy one is measured 1.5 s more), later the frames of every pitch and hit. Slow = under 40 a second.
   INTERNET + SERVER  two tiny requests side by side, 3 times (timed by the browser itself, so a busy device doesn't look like slow internet): /cdn-cgi/trace is answered by Cloudflare close to the player and never reaches our server, lobby/version.json comes from our server.
   The first one slow = his internet. The first fine and the second slow = our server. Bad counts only when a second round says the same. The big files of the load give the megabits.
   One message per event (Hit Now: per hour, Daily Challenge: per day), before Play Ball if it is known by then. After Play Ball the pitcher is held (DB.wait) and the game paused, only with
   no pitch, hit or replay going on. It closes by itself after 15 s because events have clocks. Every turn leaves one short line in sbLagQ; the lobby saves the last 6 (lagUp in lobby/lobby.js)
   and puts the newest on a problem report. window.__lag = the numbers now. Test: ?lagtest=dev|net|srv shows one (add &lagat=play for between pitches); /mnt/project-files/tests/lag-cause/. */
(function(){ try{
  var q=location.search; if(!window.__derbyOn || /[?&]watch=1/.test(q) || typeof playBall!=='function') return;
  var real=window.__realNow||performance.now.bind(performance), T=(/[?&]lagtest=(dev|net|srv)/.exec(q)||[])[1]||'', LATE=/[?&]lagat=play/.test(q);
  var ua=navigator.userAgent, ipad=/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1), ios=ipad||/iPhone|iPod/.test(ua), andr=/Android/.test(ua), mob=ios||andr, DEV=ipad?'iPad':ios?'iPhone':andr?'Android':/CrOS/.test(ua)?'Chromebook':/Mac/.test(ua)?'Mac':'PC', NAME=ipad?'iPad':ios||(andr&&/Mobile/.test(ua))?'phone':andr?'tablet':'computer';
  var LG=function(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }, LS=function(k,v){ try{ localStorage.setItem(k,v); }catch(e){} };
  var L=window.__lag={on:true,cause:'ok',fps:0,worst:0,edge:null,srv:null,lost:0,mbit:null,pitches:0,slow:0,said:0};
  function off(){ try{ return !!window.__rpWatch || !!window.__psbOn || (window.parent!==window && !!parent.document.getElementById('pcTag')); }catch(e){ return false; } }

  /* which event: the same key as the lobby's turn */
  function ev(){ var k=''; try{ if(window.parent!==window && typeof parent.__lbKey==='function') k=parent.__lbKey()||''; }catch(e){}
    if(!k) try{ var t=/[?&]mpTop=1/.test(q)&&JSON.parse(sessionStorage.getItem('sbPhTurn')||'null'); if(t && !t.hitnow) k=t.key||''; }catch(e){}
    var p=String(k).split('/'); return !p[0]?'hit':p[0]==='daily'?'daily_'+p[1]:p[0]; }
  function told(){ var o={}; try{ o=JSON.parse(LG('sbLagSaid')||'{}')||{}; }catch(e){} return o; }
  function canSay(){ var a=told()[ev()]; return T?!L.said:!a || (ev()==='hit' && Date.now()-a>36e5); }
  function markSaid(){ var o=told(); o[ev()]=Date.now(); var ks=Object.keys(o).sort(function(a,b){ return o[a]-o[b]; }); while(ks.length>20) delete o[ks.shift()]; LS('sbLagSaid',JSON.stringify(o)); L.said=1; }

  /* ---- frames ---- */
  var R=[], P=[], last=0, wasOn=false;
  function live(){ try{ return !!(window.__pitchAir || S.playing || window.__playLive); }catch(e){ return false; } }
  function sum(D){ var n=D.length, t=0, l=0, w=0, q=0; if(!n) return null; D.forEach(function(x){ t+=x; if(x>40) l++; if(x<25) q++; if(x>w) w=x; }); var s=D.slice().sort(function(a,b){ return a-b; }), m=s[n>>1];
    return {n:n,ms:t,med:m,p90:s[Math.floor(n*0.9)],quick:q/n,worst:Math.round(w),fps:Math.round(1000*n/t),bad:m>25||l/n>=0.25}; }
  function fr(){ requestAnimationFrame(fr); var t=real(), d=t-last; last=t; if(document.hidden || window.__paused || d<=0){ wasOn=false; return; } if(!wasOn){ wasOn=true; return; }   /* the first frame after a pause or another tab is no frame */
    if(!L.pb){ if(R.length>400) R.splice(0,200); R.push([t,d]); } else if(live() && P.length<3000) P.push(d); }
  requestAnimationFrame(fr);
  /* an iPhone in Low Power Mode is held at 30 a second. lowpower 2026-12-30 (Booshie24: 27 to 29 a second in every game, same after Extra Light): a frame dropped now and then still counts,
     what tells it apart is that hardly any frame is quicker than 25 ms. Lighter graphics can't help there, so the message says Low Power Mode first and doesn't offer them */
  function lowPower(s){ return !!(ios && s && s.med>31 && s.med<36 && s.quick<0.05); }

  /* ---- internet and server ---- */
  function ask(u,ms){ var c=new AbortController(), t=setTimeout(function(){ c.abort(); },ms), t0=Date.now(), U=u+'?n='+Math.random().toString(36).slice(2);
    return fetch(U,{cache:'no-store',signal:c.signal}).then(function(r){ if(r.status===404) return 'none'; if(!r.ok) throw 0; return r.text().then(function(){ var d=Date.now()-t0, e=performance.getEntriesByName(new URL(U,location.href).href)[0]; return e && e.responseEnd>e.startTime?Math.min(d,e.responseEnd-e.startTime):d; }); }).then(function(x){ clearTimeout(t); return x; },function(){ clearTimeout(t); return null; }); }
  function mid(a){ a=a.filter(function(x){ return x!==null; }).sort(function(x,y){ return x-y; }); return a.length?Math.round(a[a.length>>1]):9999; }
  async function round(){ var A=[], B=[], none=false; for(var i=0;i<3;i++){ var r=await Promise.all([ask('/cdn-cgi/trace',3000),ask('lobby/version.json',3000)]); if(r[0]==='none') none=true; A.push(r[0]==='none'?null:r[0]); B.push(r[1]==='none'?null:r[1]); got=true; if(!L.pb && (r[0]===null || r[1]===null || r[0]>800 || r[1]>1000)) sus=true;
      if(i===1){ var x=[0,1].map(function(k){ return !none && (A[k]===null || A[k]>800)?1:B[k]===null || B[k]>(none?800:2000)?2:0; }); if(x[0] && x[0]===x[1]) break; } }   /* two the same: no need for a third */
    var lost=function(a){ return a.filter(function(x){ return x===null; }).length; }, e=mid(A), s=mid(B), le=lost(A), ls=lost(B); if(none){ e=s; le=ls; }
    L.edge=e; L.srv=s; L.lost=le; L.lostS=ls;
    if(navigator.onLine===false || le>=2 || e>800) return 'net'; if(!none && (ls>=2 || s-e>1200)) return 'srv'; return 'ok'; }
  /* speed of the load itself: only the big files, only while they were arriving */
  function speed(){ try{ var I=performance.getEntriesByType('resource').filter(function(r){ return r.transferSize>1e5 && r.responseEnd>r.responseStart && r.responseStart>0; }).map(function(r){ return [r.responseStart,r.responseEnd,r.transferSize]; }).sort(function(a,b){ return a[0]-b[0]; }), b=0, t=0, end=0;
      I.forEach(function(r){ b+=r[2]; t+=Math.max(0,r[1]-Math.max(end,r[0])); end=Math.max(end,r[1]); }); if(b<1.5e6 || t<=0) return; L.mbit=+Math.min(999,b*8/1e6/(t/1000)).toFixed(1); }catch(e){} }
  var sus=false, got=false, NET='', netP=null, netAt=0;
  function net(gap){ if(netP) return netP; netAt=Date.now(); netP=(async function(){ var a='ok'; try{ a=await round(); if(a!=='ok'){ await new Promise(function(r){ setTimeout(r,gap); }); var b=await round(); a=b==='ok'?'ok':b===a?a:'net'; } }catch(e){} NET=a; netP=null; return a; })(); return netP; }
  net(800);   /* while the last files load */

  /* ---- the record: one line a turn ---- */
  var RID=Date.now().toString(36);
  function save(s){ if(off()) return; if(s){ L.fps=s.fps; L.worst=Math.max(L.worst,s.worst); } var a=[]; try{ a=JSON.parse(LG('sbLagQ')||'[]'); }catch(e){} if(!Array.isArray(a)) a=[]; a=a.filter(function(x){ return x && x.i!==RID; });
    a.push({i:RID,u:LG('sbSwU')||'',t:Date.now(),e:ev().slice(0,30),w:L.cause,f:L.fps,x:L.worst,n:[L.edge,L.srv,L.lost,L.mbit],p:L.pitches,b:L.slow,g:window.__gfxLevel?window.__gfxLevel():0,d:DEV,s:L.said}); LS('sbLagQ',JSON.stringify(a.slice(-6))); }

  /* ---- the message ---- */
  function tips(w,s){ if(w==='net') return ['Your internet is weak right now',["It's not your "+NAME+" and not our server.","Move closer to your wifi, or switch between wifi and cell.","Stop downloads and videos on the same wifi."],'If it drops out, your turn could be cut off.'];
    if(w==='srv') return ["Our server is slow right now",["It's not your "+NAME+" and not your internet.","You don't have to change anything. Scores may show up a little late."],'This was saved so DW can look at it.'];
    if(lowPower(s)) return ['Your '+NAME+' is held at half speed',['Low Power Mode is most likely on. Turn it off: Settings, then Battery.','Already off? Close your other apps and let your '+NAME+' cool down.'].concat(NET==='ok'?['Your internet and our server are fine.']:[]),''];
    var a=[]; if(NET==='ok') a.push("Your internet and our server are fine."); a.push(mob?'Close your other apps.':'Close other tabs and programs.');
    if(mob) a.push(ios?'Make sure Low Power Mode is off.':'Make sure Battery Saver is off.'); if(!mob) a.push('On a laptop, plug it in.'); if(!window.__XLITE) a.push('Extra Light graphics makes the game smoother.'); return ['Your '+NAME+' is running slow',a,'']; }
  function box(w,s,early,cb){ var M=tips(w,s), d=document.createElement('div'), t0=Date.now(), over=false, xl=w==='dev' && !lowPower(s) && !window.__XLITE && !!window.__setGfxLevel;
    d.id='lagBox'; if(NAME==='phone') d.className='m';   /* held tall, a phone's page is drawn zoomed out: sizes by the width of the screen */ d.setAttribute('role','alertdialog'); d.setAttribute('aria-label',M[0]);
    d.innerHTML='<style>#lagBox{position:fixed;inset:0;z-index:2147483200;display:flex;align-items:center;justify-content:center;padding:10px;box-sizing:border-box;background:rgba(4,8,14,.6);visibility:visible}#lagBox .c{box-sizing:border-box;width:min(460px,100%);max-height:100%;overflow:auto;background:#0d1622;color:#eef3f1;border:2px solid #ffd13a;border-radius:14px;padding:16px 18px;font:500 17px/1.4 system-ui,sans-serif;text-align:left;box-shadow:0 10px 40px rgba(0,0,0,.7)}#lagBox h3{margin:0 0 8px;font:800 23px/1.2 system-ui,sans-serif;color:#ffd13a}#lagBox ul{margin:0;padding-left:20px}#lagBox li{margin:3px 0}#lagBox .f{margin-top:8px;color:#b9c7d6;font-size:15px}#lagBox .b{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}#lagBox button{flex:1 1 170px;min-height:46px;border-radius:10px;border:1px solid #4a6078;background:#1b2a3c;color:#fff;font:700 16px system-ui,sans-serif;cursor:pointer;touch-action:manipulation}#lagBox #lagOk{background:#ffd13a;color:#111;border-color:#ffd13a}#lagBox label{display:block;margin-top:10px;font-size:14px;color:#b9c7d6}html.lagUp #pauseBanner{visibility:hidden!important}@media(max-height:430px){#lagBox .c{width:min(620px,100%);padding:10px 16px;font-size:15px}#lagBox h3{font-size:20px;margin-bottom:4px}#lagBox .b{margin-top:8px}#lagBox label{margin-top:6px}}@media(max-aspect-ratio:1/1){#lagBox.m .c{width:94vw;padding:4vw 4.5vw;font-size:4.4vw;border-radius:3.5vw}#lagBox.m h3{font-size:6vw}#lagBox.m ul{padding-left:5vw}#lagBox.m .f,#lagBox.m label{font-size:3.8vw}#lagBox.m .b{gap:2.5vw;margin-top:3.5vw}#lagBox.m button{flex-basis:100%;min-height:12.5vw;font-size:4.6vw;border-radius:2.5vw}#lagBox.m input{width:4.5vw;height:4.5vw;vertical-align:middle}}</style>'
      +'<div class="c"><h3></h3><ul></ul><div class="f"></div><div class="b"><button type="button" id="lagOk" title="Close this and play"></button>'+(xl?'<button type="button" id="lagXl"></button>':'')+'</div>'+(w==='dev'?'<label title="Never show the slow device message again in this browser"><input type="checkbox" id="lagNo"> Don\u2019t tell me this again</label>':'')+'</div>';
    d.querySelector('h3').textContent=M[0]; M[1].forEach(function(x){ var li=document.createElement('li'); li.textContent=x; d.querySelector('ul').appendChild(li); }); d.querySelector('.f').textContent=M[2]; if(!M[2]) d.querySelector('.f').remove();
    var ok=d.querySelector('#lagOk'), x=d.querySelector('#lagXl');
    function end(){ if(over) return; over=true; clearInterval(iv); removeEventListener('keydown',key,true); d.remove(); document.documentElement.classList.remove('lagUp'); cb(); }
    function left(){ ok.textContent='OK, '+(early?'play ball':'keep playing')+' ('+Math.max(0,Math.ceil((15000-(Date.now()-t0))/1000))+')'; }
    function key(e){ if(e.code!=='Enter' && e.code!=='NumpadEnter' && e.code!=='Escape') return; e.preventDefault(); e.stopImmediatePropagation(); end(); }
    var iv=setInterval(function(){ left(); if(Date.now()-t0>=15000) return end(); if(early?window.__paused:!window.__paused){ if(early){ var pb=document.getElementById('pauseBanner'); if(pb && pb.style.display!=='none') window.__setPaused(false); }   /* a quiet pause is the lobby's own hold: left alone */ end(); } },200);   /* the space bar closes it too */
    ok.onclick=end; if(x){ x.textContent=early?'Use Extra Light graphics':'Extra Light from my next turn'; x.title=early?'Loads the game again with lighter graphics':'Your next turn loads with lighter graphics';
      x.onclick=function(){ if(early){ x.disabled=true; x.textContent='Loading again...'; window.__setGfxLevel(2); return; } LS('sbXLite','1'); LS('sbLite','1'); end(); }; }
    var no=d.querySelector('#lagNo'); if(no) no.onchange=function(){ if(no.checked) LS('sbSlowOff','1'); else try{ localStorage.removeItem('sbSlowOff'); }catch(e){} };
    left(); var al=document.getElementById('autoLite'); if(al && w==='dev') al.remove(); document.documentElement.classList.add('lagUp'); document.body.appendChild(d); addEventListener('keydown',key,true); markSaid(); save(); }
  function mute(w){ return off() || document.hidden || !canSay() || (w==='dev' && !T && (LG('sbSlowOff')==='1' || !!document.getElementById('gpuWarn') || !!document.getElementById('gpuPop'))); }   /* graphics card off: that note already says what to do */

  /* ---- before Play Ball ---- */
  var _pb=playBall, going=false;
  playBall=function(){ var self=this, args=arguments; if(going) return; if(L.pb || off()){ L.pb=true; return _pb.apply(self,args); } going=true;
    var go=function(){ going=false; L.pb=true; P.length=0; _pb.apply(self,args); }, wait=function(ms){ return new Promise(function(r){ setTimeout(r,ms); }); };
    (async function(){ var since=function(ms){ var t=real()-ms; return sum(R.filter(function(x){ return x[0]>=t; }).map(function(x){ return x[1]; })); }, s=since(1000);
      if(s && s.bad && !document.hidden){ await wait(1500); s=since(1500); }
      while(netP && !got && Date.now()-netAt<900) await wait(50); if(netP && !got) sus=true;   /* not one answer in 0.9 s is slow too */
      if(netP && sus) await Promise.race([netP,wait(9000)]);   /* only somebody whose answers were slow or lost waits here */ speed(); if(NET!=='net' && NET!=='srv' && L.mbit!==null && L.mbit<1) NET='net';
      var w=T&&!LATE?T:s && s.n>=6 && s.bad?'dev':NET==='net'||NET==='srv'?NET:'ok'; L.cause=w==='ok'?'ok':w; save(s);
      if(w==='dev' && !T && !LG('sbLiteChk') && LG('sbLite')==null) return go();   /* autolite (js/derby-tools.js) turns Light graphics on by itself right now */
      if(w!=='ok' && window.__paused){ want=w; wantS=s; return go(); }   /* the lobby loads the next turn's game behind the bracket, paused: told when that turn begins, before its first pitch */
      if(w==='ok' || mute(w)) return go(); box(w,s,true,go); })().catch(function(e){ console.error('[lagcheck]',e); if(!L.pb) go(); }); };

  /* ---- after Play Ball: only between pitches ---- */
  var H=[], want='', wantS=null, was=false, hold=0, seen='';
  function free(){ try{ var D=window.__DB, d=D&&D.st, p=d&&d.list&&d.list[d.i]; if(!d || d.over || !p || D.wait>performance.now()+1e6 || window.__lbTimeUp) return false; if(window.__dbLim && (p.sw|0)>=window.__dbLim(d,p)) return false;   /* his last pitch: nothing left to pause */
      return !!PB.ok && !ball && !S.pitchInFlight && !S.playing && !window.__playLive && !window.__pitchAir && !D.cur && !window.__paused && !document.hidden && !window.__lbHold && !window.__pbTurn && !document.querySelector('.intro,.playball,#teamPick,header.open,#recView,#dbStand,#swlView'); }catch(e){ return false; } }
  function talking(){ try{ return !!(window.__BR && window.__BR.busy && window.__BR.busy()); }catch(e){ return false; } }
  function tick(){ if(!L.pb || off()) return; var b; try{ b=live()||S.pitchInFlight; }catch(e){ return; }
    if(b){ was=true; return; }
    if(was){ was=false; var s=sum(P); P.length=0; if(s && s.n>=6 && s.ms>700){ var bad=s.bad||s.worst>600; L.pitches++; if(bad) L.slow++; H.push(bad); if(H.length>4) H.shift(); wantS=s;
        if(H.filter(Boolean).length>=3){ if(L.cause==='ok') L.cause='dev'; if(!want) want='dev'; } save(s); }
      if(T && LATE && L.pitches>=1) want=T;
      if(!netP && Date.now()-netAt>60000) net(4000); }
    if(NET!==seen){ seen=NET; if(NET==='net' || NET==='srv'){ if(L.cause==='ok') L.cause=NET; if(!want) want=NET; save(); } }
    if(!want) return; if(!free()){ hold=0; return; } if(mute(want)){ want=''; return; }
    var D=window.__DB, n=performance.now(); D.wait=Math.max(D.wait||0,n+900); if(!hold) hold=Date.now(); if(Date.now()-hold<500 || (talking() && Date.now()-hold<6000)) return;   /* the pitcher waits; Brodie finishes his call first */
    var w=want; want=''; hold=0; window.__setPaused(true); if(!window.__paused) return;
    box(w,wantS,false,function(){ if(window.__paused) window.__setPaused(false); D.wait=Math.max(D.wait||0,performance.now()+1500); H.length=0; }); }
  __every(tick,100);
}catch(e){ console.error('[lagcheck]',e); } })();
