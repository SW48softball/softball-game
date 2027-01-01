/* junoload 2026-12-28 (DW: "During an event the first time you load the hitter have Brodie say 'this Home Run Derby is brought to you by Juno Athletics.' Switch it up and say
   'Check out the Juno MR-3' and show the graphics that have been made when its loading"): the loading screen of a player's first turn in each event shows the Juno graphics and
   Brodie says one of the two lines. They take turns from event to event. Not in the Daily Challenge or while watching. Loaded right after the loading bar in index.html.
   The loading screen (and Play Ball!) waits until he has finished. If the browser blocks sound (iPhones, until the first tap), the line goes before the matchup line instead (js/derby-tools.js).
   Hit Now too (DW 2026-12-29: "in hit now also show the juno banners ... change the wording to this practice"): the first Hit Now load, then again once an hour has passed;
   they take turns the same way. If sound was blocked there, he says it at the first tap (no matchup line in Hit Now). Not during "Check my computer".
   To take it down: remove this file's tag from index.html. Test: ?juno=1 or ?juno=2 shows one of them (add &hn=1 for Hit Now). */
(function(){ try{
  var d=document.getElementById('ldBar'); if(!d) return; var q=location.search, L=localStorage, m=/[?&]juno=([12])/.exec(q), n=0, hn=/[?&]hn=1(&|$)/.test(q);
  try{ var nw=Date.now()-(+L.getItem('sbNetWeak')||0), nc=navigator.connection; if(!m && ((nw>=0 && nw<9e5) || navigator.onLine===false || (nc && /2g/.test(nc.effectiveType||'')))) return; }catch(e){}   /* DW 2026-12-30: "on a weak connection don't show the ad" (lobby/netcheck.js measures it). It does not count as shown, so a later turn can still show it */
  if(m) n=+m[1];
  else { if(/[?&]watch=1/.test(q) || !/[?&]mp=1/.test(q)) return; var k='';
   if(hn){ try{ if(window.parent!==window && parent.document.getElementById('pcTag')) return; }catch(e){}
    var ago=Date.now()-(+L.getItem('sbJunoHNt')||0); if(ago>=0 && ago<36e5) return;
    n=L.getItem('sbJunoHN')==='1'?2:1; L.setItem('sbJunoHN',String(n)); L.setItem('sbJunoHNt',String(Date.now())); }
   else {
    try{ if(window.parent!==window && typeof parent.__lbKey==='function') k=parent.__lbKey()||''; }catch(e){}
    if(!k && /[?&]mpTop=1/.test(q)) try{ var T=JSON.parse(sessionStorage.getItem('sbPhTurn')||'null'); if(T && !T.hitnow) k=T.key||''; }catch(e){}
    var ev=String(k).split('/')[0]; if(!ev || ev==='daily') return;
    var had=[]; try{ had=JSON.parse(L.getItem('sbJunoEv')||'[]'); }catch(e){} if(!Array.isArray(had)) had=[]; if(had.indexOf(ev)>=0) return;
    n=L.getItem('sbJunoN')==='1'?2:1; L.setItem('sbJunoN',String(n)); L.setItem('sbJunoEv',JSON.stringify(had.concat(ev).slice(-30))); } }
  var WHAT=hn?'This practice':'This Home Run Derby', TXT=n===1?WHAT+' is brought to you by Juno Athletics.':'Check out the Juno MR-3!', KEY=n===1?(hn?'juno_practice':'juno_brought'):'juno_mr3';
  var st=document.createElement('style'); st.textContent=
    '#ldBar.jn{gap:10px;padding:10px;box-sizing:border-box}#ldBar.jn>*{order:3}#ldBar.jn .jnT{order:1;font:800 clamp(20px,2.5vw,34px)/1.2 system-ui,sans-serif;color:#fff;text-align:center;text-shadow:0 2px 8px #000}#ldBar.jn .jnT b{color:#ffe93f}'
   +'#ldBar.jn img{display:block;border-radius:8px;box-shadow:0 8px 30px rgba(0,0,0,.6)}#ldBar.jn .jnW{order:2;max-width:92vw;max-height:56vh}#ldBar.jn .jnL,#ldBar.jn .jnR{position:absolute;top:3vh;height:min(calc(97vh - 112px),48vw);width:auto}#ldBar.jn .jnL{left:2.5vw}#ldBar.jn .jnR{right:2.5vw}'
   +'#ldBar.jn .jnP{display:none}#ldBar.jn.jn1>:not(img){max-width:39vw!important}#ldBar.jn.jn2 .jnTip{display:none}'
   /* held tall: one tall banner above the bar */
   +'@media (max-aspect-ratio:1/1){#ldBar.jn .jnL,#ldBar.jn .jnR,#ldBar.jn .jnW{display:none}#ldBar.jn .jnP{display:block;order:2;height:min(64vh,170vw);width:auto;max-width:92vw;object-fit:contain}#ldBar.jn.jn1>:not(img){max-width:92vw!important}#ldBar.jn .jnTip{display:none}#ldBar.jn .jnT{font-size:min(6vw,3.6vh)}#ldBar.jn .t{font-size:min(6.6vw,4vh)}#ldBar.jn .p{font-size:min(4.4vw,2.6vh)}}'
   /* a phone held sideways: little height, so only the bar and the pictures */
   +'@media (max-height:520px) and (min-aspect-ratio:1/1){#ldBar.jn{gap:6px}#ldBar.jn .jnTip{display:none}#ldBar.jn .t{font-size:22px}#ldBar.jn .jnL,#ldBar.jn .jnR{height:min(94vh,60vw)}#ldBar.jn .jnW{max-height:62vh}}';
  /* 112px: room for the lobby's tip box at the bottom of the screen */
  document.head.appendChild(st);
  [].forEach.call(d.children,function(c){ if(!c.matches('.t,.bb,.p')) c.classList.add('jnTip'); }); d.classList.add('jn','jn'+n);
  new MutationObserver(function(r){ r.forEach(function(x){ x.addedNodes.forEach(function(c){ if(c.id==='ldSwNote') c.classList.add('jnTip'); }); }); }).observe(d,{childList:true});
  var img=function(c,src,alt){ var i=new Image(); i.className=c; i.alt=alt; i.style.display='none'; d.appendChild(i);
    fetch(src).then(function(r){ if(!r.ok) throw 0; return r.blob(); }).then(function(b){ i.onload=function(){ i.style.display=''; URL.revokeObjectURL(i.src); }; i.src=URL.createObjectURL(b); }).catch(function(){}); return i; }   /* adwait 2026-12-30 (DW: "doesn't have anything to do with the advertisement?"): fetched, so the page's own loading never waits for a banner. A banner stuck on a weak connection kept the loading screen up about 20 seconds longer */
 , tall=innerHeight>=innerWidth;
  var A='logos/juno_swing_v2.webp', B='logos/juno_mr3_v1.webp', C='lobby/pics/swing_juno_1224.webp';   /* Mason Farmer banner, MR-3 banner, the Swing Juno card */
  var t=document.createElement('div'); t.className='jnT'; t.innerHTML=n===1?WHAT+' is brought to you by <b>Juno Athletics</b>':'Check out the <b>Juno MR-3</b>!'; d.appendChild(t);
  img('jnP',n===1?A:B,TXT); var wide=function(){ if(n===1){ img('jnL',A,'Juno Athletics: Swing Juno'); img('jnR',B,'Juno Athletics MR-3'); } else img('jnW',C,'Swing Juno!'); };
  if(!tall) wide(); else addEventListener('resize',function f(){ if(innerHeight<innerWidth && d.isConnected){ removeEventListener('resize',f); wide(); } });

  /* adcount 2027-01-01: one view once a picture is up and this page is really on the screen (a game loaded ahead waits behind the bracket) */
  (function v(){ if(!d.isConnected) return; var seen=!document.hidden && [].some.call(d.querySelectorAll('img.jnP,img.jnL,img.jnR,img.jnW'),function(i){ return i.getClientRects().length>0; });
    if(seen) try{ var f=window.frameElement; if(f){ var r=f.getBoundingClientRect(); seen=f.ownerDocument.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===f; } }catch(e){}
    if(seen && window.__adHit) window.__adHit('load','v'); else setTimeout(v,500); })();

  /* the voice: same loudness as the game's announcer; never over the lobby's Brodie */
  window.__junoHold=true; var t0=Date.now(), end=function(){ window.__junoHold=false; }, vol=0.5, state='';
  try{ var V=JSON.parse(L.getItem('sbVol')||'{}')||{}, g=function(k,x){ var v=+V[k]; return V[k]!=null&&isFinite(v)?Math.max(0,Math.min(1,v)):x; }; vol=g('master',0.5)*g('ann',1); }catch(e){}
  var a=new Audio('sounds/announcer/brodie/'+KEY+'.mp3'); a.preload='auto'; a.volume=vol; window.__junoAd={n:n,text:TXT,key:KEY,audio:a};
  var least=function(){ setTimeout(end,Math.max(0,3000-(Date.now()-t0))); };   /* the pictures stay up 3 seconds at least */
  a.onended=function(){ state='said'; least(); }; a.onerror=function(){ if(state!=='said'){ state='said'; least(); } };
  var blocked=function(){ if(state==='said') return; state='blocked'; window.__junoSay=TXT; least(); };
  var play=function(){ state='on'; var p=a.play(); if(p&&p.catch) p.catch(blocked); };
  (function w(){ var busy=false; try{ busy=window.parent!==window && !!parent.__lbTalking && parent.__lbTalking(); }catch(e){} if(busy && Date.now()-t0<6000) return setTimeout(w,100); play(); })();
  var gone=0; if(hn) (function g(){ if(d.isConnected) return setTimeout(g,300); gone=Date.now(); })();
  var tap=function(){ if(state!=='blocked' || !window.__junoSay) return;
    if(!d.isConnected){ if(!hn) return; window.__junoSay=''; if(Date.now()-gone<20000 && window.__annSay) window.__annSay(TXT); return; }   /* Hit Now: the first tap after loading, within 20 s */
    window.__junoSay=''; window.__junoHold=true; play(); setTimeout(end,6000); };
  ['touchend','click','keydown'].forEach(function(e){ addEventListener(e,tap,true); });
  setTimeout(end,12000);   /* never holds the game longer than this */
}catch(e){ window.__junoHold=false; console.error('[juno-load]',e); } })();
