/* phone-clean 2026-12-27 (OklahomaKings, iPhone: "way too much going on, on one screen when you're hitting"; DW picked the layout): phones and iPads, new swing only.
   - while you hit, the pitch chip is off the screen. Distance, My swings and every other box: js/phone-boxes.js, the "Boxes" button at the top.
     Ball flight stays at the top the whole time (DW 2026-12-29: "I want the option on phones to track the ball with a button at the top"). Move 7 8 9 stays on the screen the whole time (DW 2026-12-29: "don't hide it while you hit").
   - the ms box also says how far the last ball went. Held sideways: bottom left for a lefty, bottom right for a righty (free() in js/derby-tools.js).
     Held tall: big letters between the swing buttons, under the picture.
   - MY SWINGS (js/new-swing.js) is off unless the player turns it on in the Boxes list (saved per device, sbPhMySw).
   - held tall the picture is half as high again: only the batter screen (#cv) is cut at the sides. The field view keeps its whole picture and never changes size
     (its camera is locked, and a new size at contact would stutter). */
(function(){ try{ var R=document.documentElement; if(!R.classList.contains('phoneUI')) return;
  var BIG=1.5, get=function(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set=function(k,v){ try{ localStorage.setItem(k,v); }catch(e){} };
  var css=document.createElement('style'); css.textContent=
    'html.phClean #ldBox,html.phClean #hudPitch,html.phClean #lastHit{display:none!important}'
   +'html.phClean #flightGrp #btnFlight{border-radius:9px}'
   +'html.phClean:not(.phMySw) #nswBox{display:none!important}'
   +'#ctBox .phLh{font-size:14px;line-height:1.25;color:#fff}'
   +'html.phBig header .titlebox{min-height:52px}html.phBig #flightGrp #btnFlight{max-width:none;white-space:nowrap!important;font-size:24px!important;font-weight:800;line-height:1!important;padding:12px 16px!important}html.phBig #ldBox{font-size:18px}html.phBig header .titlebox h1{max-width:320px!important;overflow:hidden;text-overflow:ellipsis}'   /* held tall the page is shrunk to fit, so Ball flight is drawn bigger. min-height: so the picture does not shift when the paused-only buttons show */
   +'html.phBig .stage{aspect-ratio:auto!important;background:var(--bg,#0f1519);height:var(--phH)}'
   +'html.phBig #cv{position:absolute;left:'+(-(BIG-1)*50)+'%;top:0;width:'+BIG*100+'%!important;max-width:none!important;height:100%!important}'
   +'html.phBig .stage .field3d{bottom:auto;height:auto;aspect-ratio:16/9}html.phBig.phField #cv{opacity:0}'
   +'html.phBig #ctBox:not([style*="position: fixed"]){position:fixed!important;right:auto!important;bottom:auto!important;left:50%!important;top:var(--phM)!important;transform:translateX(-50%)!important}'   /* moved by the player = position: fixed in its style (js/derby-tools.js), and it stays there */
   +'html.phBig #ctBox{margin:0!important;width:auto;min-width:0!important;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;white-space:nowrap}'
   +'html.phClean:not(.phBig) #nswBox:not([style*="left"]){right:8px!important;top:8px!important;line-height:1.1}html.phClean:not(.phBig):not(.phPz) #nswBox .all{display:none}html.phClean.phPz:not(.phBig) #nswBox:not([style*="left"]){right:60px!important}'
   +'html.phBig #ctBox>*{font-size:32px!important;line-height:1.25!important;margin:0!important}html.phBig #ctBox .m{font-size:52px!important;line-height:1.15!important}html.phBig.phClean.phoneUI #ctBox .nsw{font-size:40px!important}html.phBig #ctBox .ev{font-size:26px!important}html.phoneUI #ctBox:not(.wu) .h{display:none}html.phBig #ctBox .l{display:none}html.phBig #ctBox .phLh{display:block}html.phBig #ctBox .h{display:none}html.phBig #ctBox.wu .h{display:block;font-size:24px!important}'
   +'html.phBig.kTall #phHud:not(.mvd){left:0!important;right:0!important;bottom:auto!important;top:var(--kht)!important;align-items:center}'
   +'html.phBig #phHud .b{font-size:34px;padding:12px 24px}html.phBig #phHud .b i{font-size:44px}html.phBig #phPause{font-size:32px;padding:16px 28px}'
   +'html.phBig #nswBox{position:fixed!important;left:50%!important;right:auto!important;top:calc(var(--kht) + 150px)!important;transform:translateX(-50%);font-size:26px!important;padding:8px 20px 10px!important;cursor:pointer}'
   +'html.phBig.phShort #nswBox{left:32px!important;top:'+'calc(var(--phT) + 8px)!important;transform:none;font-size:18px!important;padding:4px 12px 6px!important}html.phBig.phNmv #nswBox{left:var(--nx)!important;top:var(--ny)!important;transform:none}';
  /* smallbox 2026-12-30 (Booshie24: "It takes up a lot of my screen on mobile"; DW: "can you make things smaller on phone?"): phones held sideways. The ms box is about half as wide and
     keeps the same lines as held tall (ms, EV and launch, the swing, the feet). A miss or a foul still says so (.mf). Paused, all its lines are back. The feet counter: js/live-distance.js */
  var SM='html.phClean.phSm.phoneUI #ctBox'; css.textContent+=SM+'{min-width:0!important;padding:3px 8px 4px!important;border-width:1px!important;border-radius:8px!important}'
   +SM+' .m{font-size:17px!important;line-height:1.15!important;margin:0!important}'+SM+' .nsw{font-size:13px!important;line-height:1.2!important;margin:0!important}'+SM+' .ev{font-size:12px!important;line-height:1.25!important}'+SM+' .l{font-size:12px!important;line-height:1.25!important}'
   +'html.phClean.phSm.phoneUI:not(.phPz) #ctBox .l:not(.phLh){display:none}html.phClean.phSm.phoneUI:not(.phPz) #ctBox.mf>.m+.l{display:block}';
  document.head.appendChild(css);
  var WCH=/[?&]watch=1/.test(location.search), lh='', lhFor=null, seen=null, my=get('sbPhMySw')==='1';
  function on(){ return R.classList.contains('derbyOn')&&!!((window.__NSW||!WCH&&window.__PURE||{}).on); }   /* Perfect Swing too since 2026-12-29 (DW: the same on computer and phone as the regular derby) */
  function big(){ return R.classList.contains('phBig'); }
  function tog(c,v){ if(R.classList.contains(c)!==!!v) R.classList.toggle(c,!!v); }
  function sv(k,v){ if(R.style.getPropertyValue(k)!==v) R.style.setProperty(k,v); }
  function size(){ var g=document.getElementById('stage'), o=on(), W=innerWidth; if(!g) return; tog('phClean',o); tog('phBig',o&&innerHeight>W*1.42); tog('phSm',o&&innerHeight<=500);   /* iPads held tall keep the normal picture: no room under it */
    if(big()){ var w=g.clientWidth; if(w) sv('--phH',Math.round(w*9/16*BIG)+'px'); sv('--phM',Math.round(g.getBoundingClientRect().bottom+64)+'px'); sv('--phT',Math.round(g.getBoundingClientRect().top)+'px'); tog('phShort',(parseFloat(R.style.getPropertyValue('--kht'))||0)+480>innerHeight); } }   /* phShort: no room for MY SWINGS under the score */
  function last(){ var e=document.getElementById('lastHit'), t=e&&!e.hidden?e.textContent.trim():'', c=document.getElementById('ctBox'); if(seen===null) seen=t; var sw=(window.__NSW||window.__PURE||{}).cur; if(t!==seen){ seen=t; lh=t; lhFor=sw; }
    if(!c||!c.firstChild) return; var h=c.querySelector('.h'), w=!!(h&&/WARM/.test(h.textContent)); if(c.classList.contains('wu')!==w) c.classList.toggle('wu',w); var g=c.querySelector('.m+.l'), mf=!!(g&&/miss|foul/i.test(g.textContent)); if(c.classList.contains('mf')!==mf) c.classList.toggle('mf',mf);
    if(lh&&sw&&lhFor===sw&&on()&&!c.querySelector('.phLh')){ var d=document.createElement('div'); d.className='l phLh'; d.textContent=lh.replace(/ \((bounce|over the limit)\)/,''); c.appendChild(d); if(!big()&&!R.classList.contains('phField')&&window.__ctAgain) window.__ctAgain(); } }
  function tick(){ size(); if(!on()) return; var pz=R.classList.contains('phPz'); tog('phPz',window.__paused); if(pz!==!!window.__paused&&R.classList.contains('phSm')&&!R.classList.contains('phField')&&window.__ctAgain) window.__ctAgain();   /* smallbox: the box changed size */ tog('phMySw',my); if(my&&big()) nspot();
    last();
  }   /* the My swings switch is in the Boxes list (js/phone-boxes.js) */
  /* MY SWINGS held tall stands on the whole screen, not on the picture, so it has its own saved spot (its corner, as a share of the screen) */
  var NK='sbPhMySwAt', nd=null;
  function nput(x,y){ var n=document.getElementById('nswBox'); if(!n) return; var w=n.offsetWidth, h=n.offsetHeight; x=Math.max(0,Math.min(innerWidth-w,x)); y=Math.max(0,Math.min(innerHeight-h,y)); sv('--nx',Math.round(x)+'px'); sv('--ny',Math.round(y)+'px'); return {left:x,top:y,right:x+w,bottom:y+h}; }
  function nspot(){ if(nd) return; var v=null, r, B=window.__swBoxes; try{ v=JSON.parse(get(NK)||'null'); }catch(e){} v=Array.isArray(v)&&isFinite(v[0])&&isFinite(v[1])&&v[0]!==null&&v[1]!==null?v:null; r=v&&nput(v[0]*innerWidth,v[1]*innerHeight); tog('phNmv',!!r&&!(B&&B.clash(r,B.rects('#keyOv button')))); }   /* never on a swing button */
  window.__phClean={ on:on, big:big, my:function(v){ if(v!==undefined){ my=!!v; set('sbPhMySw',my?'1':'0'); tick(); } return my; }, drag:function(x,y){ var r=nput(x,y); nd=[r.left/innerWidth,r.top/innerHeight]; tog('phNmv',true); }, drop:function(){ if(nd) set(NK,JSON.stringify(nd)); nd=null; nspot(); } };
  addEventListener('resize',size); tick(); (window.__every||setInterval)(tick,150);
}catch(e){ console.error('[js/phone-clean.js]',e); } })();

/* phbp 2026-12-28 (DW: "batting practice doesn't load on my phone"): the moderators' Batting Practice on phones and iPads. It opens in the lobby's own tab, so quitting goes back
   to the lobby. The stats box is short (the whole table is on the Quit page), and held tall the swing pad and the stats stand big under the picture. */
(function(){ try{ var R=document.documentElement; if(!R.classList.contains('phoneUI')||!window.__bpOn||!/[?&]bp=1/.test(location.search)) return;
  window.__phBp=function(){ location.replace('lobby/'); };
  var s=document.createElement('style'); s.textContent='html.bpOn #bpHud h3,html.bpOn #bpHud .sub,html.bpOn #bpHud .bpG{display:none!important}html.bpOn #bpHud{width:300px;padding:5px 10px}html.bpOn #btnRecBat,html.bpOn #btnDefRec,html.bpOn #hudPitch,html.bpOn #touch{display:none!important}'
   +'html.bpOn .stage .windchip{max-width:none!important}html.bpOn .stage .windchip .wx:not(.ballnm){display:none}'
   +'html.bpTall .stage .windchip{font-size:20px!important}html.bpTall #keyOv{position:fixed!important;left:50%!important;right:auto!important;bottom:auto!important;top:var(--bpK)!important;transform:translateX(-50%) scale(var(--bpZ,2.5))!important;transform-origin:top center!important}'
   +'html.bpTall #bpHud{zoom:2;left:50%!important;right:auto!important;bottom:auto!important;top:calc(var(--bpH)/2)!important;transform:translateX(-50%)}'
   +'html.bpTall #teamPick.home .hsCard{width:94vw;font-size:22px}html.bpTall #teamPick.home table{font-size:21px!important}html.bpTall #teamPick.home .hsGo button{font-size:30px;padding:20px 26px}';
  document.head.appendChild(s);
  function fit(){ var g=document.getElementById('stage'), k=document.getElementById('keyOv'), t=innerHeight>innerWidth*1.42; if(R.classList.contains('bpTall')!==t) R.classList.toggle('bpTall',t); if(!t||!g) return;
    var y=Math.round(g.getBoundingClientRect().bottom+20), H=k?k.offsetHeight:0, z=Math.max(1.4,Math.min(2.5,(innerHeight-y-420)/(H||230))), h=Math.round(H*z); R.style.setProperty('--bpZ',z.toFixed(2)); R.style.setProperty('--bpK',y+'px'); R.style.setProperty('--bpH',(y+h+20)+'px'); }
  addEventListener('resize',fit); fit(); (window.__every||setInterval)(fit,300);
}catch(e){ console.error('[js/phone-clean.js #bp]',e); } })();

/* psblobby 2026-12-28: DW's Pitching Sandbox on his phone or iPad. Held tall the pitch buttons stand big under the picture and the sandbox box under them; sideways the box is
   small and its settings fold away. The swing buttons, the box score and the hitter's stats are hidden (he pitches here). */
(function(){ try{ var R=document.documentElement; if(!R.classList.contains('phoneUI')||!window.__psbOn||!/[?&]psb=1/.test(location.search)) return; R.classList.add('psbPh');
  var s=document.createElement('style'); s.textContent='html.psbPh #touch,html.psbPh #teamBox,html.psbPh #nowBat,html.psbPh .stage .scbug,html.psbPh .stage>.hud:not(#nowBat):not(#teamBox),html.psbPh #modeChip,html.psbPh #btnRecBat,html.psbPh #btnDefRec{display:none!important}'
   +'html.psbPh #psbPanel{box-sizing:border-box}html.psbPh #psbPanel button{min-height:34px}html.psbPh #psbPanel select{min-height:28px;font-size:16px!important}'
   +'html.psbTall #keyOv{position:fixed!important;left:50%!important;right:auto!important;bottom:auto!important;top:var(--psK)!important;transform:translateX(-50%) scale(var(--psZ,2))!important;transform-origin:top center!important}'
   +'html.psbTall #psbPanel{zoom:2;width:440px!important;left:50%!important;right:auto!important;top:calc(var(--psP)/2)!important;transform:translateX(-50%)!important}html.psbTall #psbPanel div[style*="max-height"]{max-height:52px!important}'
   +'html.psbTall #psbPick{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}html.psbTall #psbPick>div{grid-column:1/3}'
   +'html.psbPh:not(.psbTall) #psbPanel{width:220px!important;left:4px!important;top:42px!important;right:auto!important;transform:none!important;max-height:calc(100vh - 46px);overflow:auto}html.psbPh:not(.psbTall):not(.psbSet) #psbPick,html.psbPh:not(.psbTall) #psbPanel div[style*="max-height"]{display:none!important}'
   +'html.psbPh:not(.psbTall):not(.psbSet) #psbPanel:after{content:"Tap here for settings";display:block;margin-top:6px;color:#9fc3e8}html.psbSet:not(.psbTall) #psbPanel:after{content:"Tap here to fold settings";display:block;margin-top:6px;color:#9fc3e8}';
  document.head.appendChild(s);
  document.addEventListener('click',function(e){ var p=document.getElementById('psbPanel'); if(p&&p.contains(e.target)&&!e.target.closest('button,select,label,a')) R.classList.toggle('psbSet'); });
  function fit(){ var g=document.getElementById('stage'), k=document.getElementById('keyOv'), t=innerHeight>innerWidth*1.2; if(R.classList.contains('psbTall')!==t) R.classList.toggle('psbTall',t); if(!t||!g) return;
    var p=document.getElementById('psbPanel'), ph=p?p.getBoundingClientRect().height:640, y=Math.round(g.getBoundingClientRect().bottom+16), H=(k&&k.offsetHeight)||363, z=Math.max(1,Math.min(2.4,(innerHeight-y-ph-30)/H)); R.style.setProperty('--psZ',z.toFixed(2)); R.style.setProperty('--psK',y+'px'); R.style.setProperty('--psP',Math.round(y+H*z+16)+'px'); }
  addEventListener('resize',fit); fit(); (window.__every||setInterval)(fit,300);
}catch(e){ console.error('[js/phone-clean.js #psb]',e); } })();
