/* phone-clean 2026-12-27 (OklahomaKings, iPhone: "way too much going on, on one screen when you're hitting"; DW picked the layout): phones and iPads, new swing only.
   - while you hit, Move 7 8 9, Ball flight, Distance, the pitch chip and a calm wind line are off the screen; the buttons come back when the game is paused.
   - the ms box also says how far the last ball went. Held sideways: bottom left for a lefty, bottom right for a righty (free() in js/derby-tools.js).
     Held tall: big letters between the swing buttons, under the picture.
   - MY SWINGS (js/new-swing.js) is off unless the player turns it on with the "My swings" button, there while paused (saved per device, sbPhMySw).
   - held tall the picture is half as high again: only the batter screen (#cv) is cut at the sides. The field view keeps its whole picture and never changes size
     (its camera is locked, and a new size at contact would stutter). */
(function(){ try{ var R=document.documentElement; if(!R.classList.contains('phoneUI')) return;
  var BIG=1.5, get=function(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set=function(k,v){ try{ localStorage.setItem(k,v); }catch(e){} };
  var css=document.createElement('style'); css.textContent=
    'html.phClean:not(.phPz) #flightGrp,html.phClean:not(.phPz):not(.kMove) #mkBtn,html.phClean:not(.phPz) #mySwBtn,html.phClean #hudPitch,html.phClean #lastHit,html.phClean.phCalm #phHud #windChip{display:none!important}'
   +'html:not(.phClean) #mySwBtn,html.phClean:not(.phMySw) #nswBox{display:none!important}'
   +'#mySwBtn{pointer-events:auto;font:700 13px/1.1 Inter,system-ui,sans-serif;padding:6px 10px;border-radius:9px;border:1px solid rgba(255,255,255,.35);background:#15202c;color:#fff;white-space:nowrap}'
   +'#ctBox .phLh{font-size:14px;line-height:1.25;color:#fff}'
   +'html.phBig header .titlebox{min-height:38px}'   /* so the picture does not shift when the paused-only buttons show */
   +'html.phBig .stage{aspect-ratio:auto!important;background:var(--bg,#0f1519);height:var(--phH)}'
   +'html.phBig #cv{position:absolute;left:'+(-(BIG-1)*50)+'%;top:0;width:'+BIG*100+'%!important;max-width:none!important;height:100%!important}'
   +'html.phBig .stage .field3d{bottom:auto;height:auto;aspect-ratio:16/9}html.phBig.phField #cv{opacity:0}'
   +'html.phBig #ctBox{position:fixed!important;right:auto!important;bottom:auto!important;left:50%!important;top:var(--phM)!important;transform:translateX(-50%)!important;margin:0!important;width:auto;min-width:0!important;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;white-space:nowrap}'
   +'html.phClean:not(.phBig) #nswBox:not([style*="left"]){right:8px!important;top:8px!important;line-height:1.1}html.phClean:not(.phBig):not(.phPz) #nswBox .all{display:none}html.phClean.phPz:not(.phBig) #nswBox:not([style*="left"]){right:60px!important}'
   +'html.phBig #ctBox>*{font-size:32px!important;line-height:1.25!important;margin:0!important}html.phBig #ctBox .m{font-size:52px!important;line-height:1.15!important}html.phBig.phClean.phoneUI #ctBox .nsw{font-size:40px!important}html.phBig #ctBox .l{display:none}html.phBig #ctBox .phLh{display:block}html.phBig #ctBox .h{display:none}html.phBig #ctBox.wu .h{display:block;font-size:24px!important}'
   +'html.phBig.kTall #phHud:not([style*="left"]){left:0!important;right:0!important;bottom:auto!important;top:var(--kht)!important;align-items:center}'
   +'html.phBig #phHud .b{font-size:34px;padding:12px 24px}html.phBig #phHud .b i{font-size:44px}html.phBig #phPause{font-size:32px;padding:16px 28px}'
   +'html.phBig #nswBox{position:fixed!important;left:50%!important;right:auto!important;top:calc(var(--kht) + 110px)!important;transform:translateX(-50%);font-size:26px!important;padding:8px 20px 10px!important;cursor:pointer}'
   +'html.phBig.phShort #nswBox{left:32px!important;top:'+'calc(var(--phT) + 8px)!important;transform:none;font-size:18px!important;padding:4px 12px 6px!important}';
  document.head.appendChild(css);
  var btn=null, lh='', lhFor=null, seen=null, my=get('sbPhMySw')==='1';
  function on(){ return R.classList.contains('derbyOn')&&!!(window.__NSW&&window.__NSW.on)&&!window.__PURE; }
  function big(){ return R.classList.contains('phBig'); }
  function tog(c,v){ if(R.classList.contains(c)!==!!v) R.classList.toggle(c,!!v); }
  function sv(k,v){ if(R.style.getPropertyValue(k)!==v) R.style.setProperty(k,v); }
  function label(){ if(btn){ var t='My swings: '+(my?'on':'off'); if(btn.textContent!==t) btn.textContent=t; } }
  function size(){ var g=document.getElementById('stage'), o=on(), W=innerWidth; if(!g) return; tog('phClean',o); tog('phBig',o&&innerHeight>W*1.42);   /* iPads held tall keep the normal picture: no room under it */
    if(big()){ var w=g.clientWidth; if(w) sv('--phH',Math.round(w*9/16*BIG)+'px'); sv('--phM',Math.round(g.getBoundingClientRect().bottom+64)+'px'); sv('--phT',Math.round(g.getBoundingClientRect().top)+'px'); tog('phShort',(parseFloat(R.style.getPropertyValue('--kht'))||0)+440>innerHeight); } }   /* phShort: no room for MY SWINGS under the score */
  function last(){ var e=document.getElementById('lastHit'), t=e&&!e.hidden?e.textContent.trim():'', c=document.getElementById('ctBox'); if(seen===null) seen=t; var sw=window.__NSW&&window.__NSW.cur; if(t!==seen){ seen=t; lh=t; lhFor=sw; }
    if(!c||!c.firstChild) return; var h=c.querySelector('.h'), w=!!(h&&/WARM/.test(h.textContent)); if(c.classList.contains('wu')!==w) c.classList.toggle('wu',w);
    if(lh&&sw&&lhFor===sw&&on()&&!c.querySelector('.phLh')){ var d=document.createElement('div'); d.className='l phLh'; d.textContent=lh.replace(/ \((bounce|over the limit)\)/,''); c.appendChild(d); if(!big()&&!R.classList.contains('phField')&&window.__ctAgain) window.__ctAgain(); } }
  function tick(){ size(); if(!on()) return; tog('phPz',window.__paused); tog('phMySw',my);
    var w=document.getElementById('windChip'); tog('phCalm',!w||/calm/i.test(w.textContent)); last();
    if(!btn){ var tb=document.querySelector('header .titlebox'); if(tb){ btn=document.createElement('button'); btn.type='button'; btn.id='mySwBtn'; btn.title='Show your swing stats on the hitting screen, or leave them off'; label(); btn.onclick=function(e){ e.stopPropagation(); btn.blur(); my=!my; set('sbPhMySw',my?'1':'0'); label(); tick(); }; tb.appendChild(btn); } } }
  window.__phClean={ on:on, big:big, key:function(){ return big()?'_t':''; } };   /* key: a dragged ms box keeps one spot for sideways; tall has its own fixed place */
  addEventListener('resize',size); tick(); (window.__every||setInterval)(tick,150);
}catch(e){ console.error('[js/phone-clean.js]',e); } })();
