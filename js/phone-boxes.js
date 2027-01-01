/* phone-boxes 2026-12-30 (DW: "make the boxes on phone toggleoffable also"; "a setting to toggle it on and off ... still have the announcer say if it was good or bad timing and what the distance was"):
   phones and iPads, derbies only. The "Boxes" button at the top opens a list with an on/off switch for every box on the hitting screen. What is off is saved on the device (sbPhOff, a list of the
   keys below). The game pauses while the list is open. A new box on the phone screen goes in ROWS.
   With the timing box off Brodie says the timing after each swing (tmg_*.mp3), and the feet from 300 up when his own call did not already say them.
   On a homer the timing comes in place of his home run call (hr() / said(), used by __brHR in js/announcer-volume.js; DW 2027-01-01), then the feet. */
(function(){ try{ var R=document.documentElement; if(!R.classList.contains('phoneUI')||/[?&](watch|psb|bp)=/.test(location.search)) return;
  var K='sbPhOff', off={}, btn=null, box=null, mine=false;
  try{ (JSON.parse(localStorage.getItem(K)||'[]')||[]).forEach(function(k){ off[k]=1; }); }catch(e){}
  var ROWS=[ ['ct','Timing box','The ms, how hard you hit it and the swing. Off: Brodie tells you.','#ctBox'],
    ['ld','Distance counter','The feet climbing while the ball flies.'],
    ['my','My swings','Your swing stats for this turn.'],
    ['sc','Score','HR, points and what is left.','#phHud .b'],
    ['op','Opponent\'s live score','Head to head games.','#phOpp'],
    ['wi','Wind and ball','The line by the score.','#phHud #windChip'],
    ['wu','Warm-up box','How many warm-up swings you have left.','#wuTag'],
    ['pc','Strike call','The red or green call at the top after a pitch.','#pitchCall'],
    ['sb','Baseball Field Spray sandbox','The spray chart, home run chance and dice roll.','#sprayBox'] ];
  var css=document.createElement('style'); css.textContent=ROWS.filter(function(r){ return r[3]; }).map(function(r){ return 'html.phoneUI.derbyOn.bxNo_'+r[0]+' '+r[3]; }).join(',')+'{display:none!important}'
   +'#bxBtn{display:none;pointer-events:auto;font:700 13px/1.1 Inter,system-ui,sans-serif;padding:6px 10px;border-radius:9px;border:1px solid rgba(255,255,255,.35);background:#15202c;color:#fff;white-space:nowrap}html.derbyOn #bxBtn{display:inline-block}html.phBig #bxBtn{font-size:22px!important;line-height:1!important;padding:12px 16px!important}'
   +'#phBoxes{position:fixed;inset:0;z-index:100000;background:rgba(4,8,13,.72);display:flex;align-items:center;justify-content:center;font-family:Inter,system-ui,sans-serif;color:#fff;touch-action:pan-y}'
   +'#phBoxes .in{box-sizing:border-box;width:min(94%,620px);max-height:94%;overflow:auto;background:#0d1622;border:1px solid #3b5f86;border-radius:12px;padding:10px 14px 12px}'
   +'#phBoxes .top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px}#phBoxes h2{font:800 18px/1.2 Inter,system-ui,sans-serif;margin:0}#phBoxes .x{background:#ffd13a;color:#10161d;border:0;border-radius:9px;font:800 15px/1 Inter,system-ui,sans-serif;padding:12px 16px;min-height:44px}'
   +'#phBoxes .g{display:grid;grid-template-columns:1fr 1fr;gap:6px}html.phBig #phBoxes .g{grid-template-columns:1fr}'
   +'#phBoxes .r{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:10px;min-height:48px;padding:6px 10px;border-radius:9px;background:#13263a}#phBoxes .r span{flex:1;font:700 14px/1.2 Inter,system-ui,sans-serif}#phBoxes .r small{display:block;font:500 11.5px/1.25 Inter,system-ui,sans-serif;color:#a9b8c8;margin-top:2px}'
   +'#phBoxes .r b{flex:none;min-width:44px;box-sizing:border-box;text-align:center;font:800 13px/1 Inter,system-ui,sans-serif;padding:8px 6px;border-radius:8px;background:#6dff8a;color:#10161d}#phBoxes .r[aria-checked="false"] b{background:#3a4654;color:#dfe7ef}#phBoxes .r:focus-visible{outline:2px solid #ffd13a}';
  document.head.appendChild(css);
  function ld(){ return document.querySelector('#ldBox input'); }
  function isOn(k){ if(k==='ld'){ var c=ld(); return !!(c&&c.checked); } if(k==='my') return !!(window.__phClean&&window.__phClean.my&&window.__phClean.my()); return !off[k]; }
  function apply(){ ROWS.forEach(function(r){ if(r[3]) R.classList.toggle('bxNo_'+r[0],!!off[r[0]]); }); }
  function flip(k){ if(k==='ld'){ var c=ld(); if(c) c.click(); return; } if(k==='my'){ window.__phClean.my(!isOn('my')); return; }
    if(off[k]) delete off[k]; else off[k]=1; try{ localStorage.setItem(K,JSON.stringify(Object.keys(off))); }catch(e){} apply(); if(off.ct) load(); else if(k==='ct'&&!R.classList.contains('phField')&&window.__ctAgain) window.__ctAgain(); }
  function close(){ if(!box) return; box.remove(); box=null; if(mine&&window.__setPaused) window.__setPaused(false); mine=false; }
  function open(){ if(box) return; mine=!window.__paused; if(mine&&window.__setPaused) window.__setPaused(true);   /* in an event a pitch in the air is played out first */
    box=document.createElement('div'); box.id='phBoxes'; box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-label','Boxes on the screen');
    box.innerHTML='<div class="in"><div class="top"><h2>Boxes on the screen</h2><button type="button" class="x">Done</button></div><div class="g">'+ROWS.filter(function(r){ return r[0]==='sb'?localStorage.getItem('sbFbf')==='1':r[0]==='ld'?ld():r[0]==='my'?window.__phClean&&window.__phClean.on():true; }).map(function(r){ var o=isOn(r[0]); return '<button type="button" class="r" role="switch" data-k="'+r[0]+'" aria-checked="'+o+'"><span>'+r[1]+'<small>'+r[2]+'</small></span><b>'+(o?'ON':'OFF')+'</b></button>'; }).join('')+'</div></div>';
    var k=innerWidth/Math.min(innerWidth,innerWidth>innerHeight?Math.max(screen.width,screen.height):Math.min(screen.width,screen.height)); if(k>1.05) box.querySelector('.in').style.zoom=Math.min(2.4,k);   /* held tall the page is drawn smaller */
    ['pointerdown','pointerup','touchstart'].forEach(function(t){ box.addEventListener(t,function(e){ e.stopPropagation(); },{passive:true}); });
    box.addEventListener('click',function(e){ e.stopPropagation(); if(e.target===box||e.target.closest('.x')) return close(); var r=e.target.closest('.r'); if(!r) return; flip(r.dataset.k); var o=isOn(r.dataset.k); r.setAttribute('aria-checked',o); r.querySelector('b').textContent=o?'ON':'OFF'; });
    document.body.appendChild(box); }
  window.__phBoxes={open:open,close:close,off:function(k){ return !!off[k]; },
    hr:function(){ var c=off.ct&&(window.__NSW||window.__PURE||{}).cur; return c&&c.d!=null&&R.classList.contains('derbyOn')?key(c.d):null; }, said:function(){ told=(window.__NSW||window.__PURE||{}).cur||null; }};
  /* Brodie, with the timing box off */
  var TK=['perfect','great','good','avg_e','avg_l','ok_e','ok_l','bad_e','bad_l'].map(function(k){ return 'tmg_'+k; }), BR=null, ftAt=0, told=null, was=null, first=true, arm=null;
  function load(){ var B=window.__BR; if(!B||!B.addKeys) return; if(BR!==B){ BR=B; B.addKeys(TK); var p0=B.play; B.play=function(k,o){ if((k||[]).some(function(x){ return /^ft_/.test(x); })) ftAt=performance.now(); return p0.call(this,k,o); }; } if(off.ct) B.preload(TK); }
  function key(d){ var a=Math.abs(d), s=d<0?'_e':'_l'; return 'tmg_'+(a<=5?'perfect':a<=10?'great':a<=32?'good':a<=45?'avg'+s:a<=90?'ok'+s:'bad'+s); }   /* the same steps as the ms box (GR in js/new-swing.js) */
  function txt(){ var e=document.getElementById('lastHit'); return e&&!e.hidden?e.textContent.trim():''; }
  function call(){ var c=(window.__NSW||window.__PURE||{}).cur||null, now=performance.now(); if(first||c!==was){ was=c; arm=c&&!first?{c:c,t:now,lh:txt(),at:0}:null; first=false; } if(!off.ct||!arm) return;
    if(!arm.at){ var up=typeof S!=='undefined'&&(S.pitchInFlight||S.playing); if(txt()!==arm.lh||!up&&now-arm.t>1500) arm.at=now; return; }
    if(now-arm.at<600) return; var a=arm; arm=null; if(!BR||!BR.active()) return;   /* 600 ms: his own landing call goes first */
    var k=a.c===told?[]:[key(a.c.d)], m=/^(?:HR )?(\d+) ft/.exec(txt()), f=m&&+m[1]; if(f>=300&&ftAt<a.t) k.push('ft_c_'+(f>600?'over600':f)); if(k.length) BR.play(k,{prot:true}); }
  function tick(){ if(!R.classList.contains('derbyOn')) return; if(!btn){ var tb=document.querySelector('header .titlebox'); if(tb){ btn=document.createElement('button'); btn.type='button'; btn.id='bxBtn'; btn.textContent='Boxes'; btn.title='Turn each box on the hitting screen on or off'; btn.onclick=function(e){ e.stopPropagation(); btn.blur(); open(); }; tb.appendChild(btn); } }
    if(!BR) load(); call(); }
  apply(); (window.__every||setInterval)(tick,100);
}catch(e){ console.error('[js/phone-boxes.js]',e); } })();
