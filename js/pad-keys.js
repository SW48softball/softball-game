/* pad-keys 2026-12-30 (DW): "Controller buttons" in the Menu. Every action a game controller has, with the button it is on now; Change, press the
   button you want, saved in this browser (sbPadKeys = {"d":{"ppL":4},"g":{...}}: d = derbies, g = the full game and batting practice; only what differs from the defaults).
   js/padnav.js reads the controller, script 101 in js/sandbox-derby-ui.js presses the game's own keys for it: both ask here which button does what.
   In the menus the stick, A, B, LB and RB always stay the same, so nobody can lock himself out.
   Loads right after js/pc-keys.js, before the scripts in index.html that listen for Space and Esc. */
(function(){ try{ var K='sbPadKeys', R=document.documentElement;
  /* [id, words, the game's key, default button (null = none), group]. Groups: bat (and pitch) and play (while the ball is in play) may share buttons, any = always on */
  var D=[['ppL','Left field power (7)','7',2,'bat'],['power','Middle power (8)','8',3,'bat'],['ppR','Right field power (9)','9',1,'bat'],['gap','Gap and Go Power (5)','5',0,'bat',1],['cut','Cut/Backspin Power (4)','4',4,'bat',1],
      ['pause','Pause, then the menus',' ',9,'any'],['scores','Scores and standings','S',8,'any'],['keys','List of all keys','K',11,'any']],
    G=[['line','Line drive (0)','0',0,'bat'],['power','Middle power (8)','8',1,'bat'],['hole','Hit a hole (2)','2',2,'bat'],['gap','Gap and Go (5)','5',3,'bat'],['cut','Cut/Backspin Power (4)','4',4,'bat'],['hit','Pull / push for hit (6)','6',5,'bat'],['keep','Keep it in the park (3)','3',6,'bat'],
      ['ppL','Left field power (7)','7',null,'bat'],['ppR','Right field power (9)','9',null,'bat'],
      ['pitch','Pitch (aim with the stick)','',7,'bat'],['waste','Waste pitch','F',11,'bat'],
      ['home','Throw home','X',0,'play'],['first','Throw to 1st','D',1,'play'],['third','Throw to 3rd','A',2,'play'],['second','Throw to 2nd','W',3,'play'],['pit','Throw to the pitcher','S',4,'play'],
      ['pause','Pause, then the menus',' ',9,'any'],['keys','List of all keys','K',8,'any']];
  var own={d:{},g:{}}, okB=function(b){ return b===null||(Number.isInteger(b)&&b>=0&&b<64); };
  try{ var o=JSON.parse(localStorage.getItem(K)||'{}')||{}; [['d',D],['g',G]].forEach(function(m){ m[1].forEach(function(a){ var v=(o[m[0]]||{})[a[0]]; if(v!==undefined&&okB(v)) own[m[0]][a[0]]=v; }); }); }catch(e){}
  var mode=function(){ return window.__derbyOn?'d':'g'; }, only3=function(){ return !!((window.__NSW&&window.__NSW.on)||window.__PURE); };
  var acts=function(m){ return m==='d'?D.filter(function(a){ return !a[5]||!only3(); }):G; }, share=function(a,b){ return a===b||a==='any'||b==='any'; };
  /* what is on which button now: the player's own picks first, then the defaults that are still free */
  function map(m){ var L=acts(m), O=own[m], out={}, free=function(a,b){ return !L.some(function(x){ return out[x[0]]===b&&share(x[4],a[4]); }); };
    L.forEach(function(a){ if(a[0] in O) out[a[0]]=O[a[0]]!==null&&free(a,O[a[0]])?O[a[0]]:null; });
    L.forEach(function(a){ if(!(a[0] in out)) out[a[0]]=a[3]!==null&&free(a,a[3])?a[3]:null; });
    if(m==='d'&&out.cut===4&&free(D[4],5)) out.cut2=5;   /* LB or RB, as before */
    return out; }
  var M={}, stale=true, was='';
  function now(m){ var k=(only3()?1:0)+''; if(stale||k!==was){ M={}; stale=false; was=k; } return M[m]||(M[m]=map(m)); }
  /* the keys to press for the buttons that just went down */
  function fire(down,grp){ var m=mode(), q=now(m), out=[]; acts(m).forEach(function(a){ if(a[4]!==grp) return; if((q[a[0]]!==null&&down(q[a[0]]))||(a[0]==='cut'&&q.cut2&&down(q.cut2))) out.push(a[0]==='pitch'?'PITCH':a[2]); }); return out; }

  /* ---- names of the buttons ---- */
  var X=['A','B','X','Y','LB','RB','LT','RT','Back','Start','Left stick press','Right stick press','D-pad up','D-pad down','D-pad left','D-pad right','Guide'],
    P=['Cross','Circle','Square','Triangle','L1','R1','L2','R2','Share','Options','L3','R3','D-pad up','D-pad down','D-pad left','D-pad right','PS','Touchpad'],
    N=['B','A','Y','X','L','R','ZL','ZR','Minus','Plus','Left stick press','Right stick press','D-pad up','D-pad down','D-pad left','D-pad right','Home','Capture'];
  var pad=function(){ return window.__pad&&window.__pad.info?window.__pad.info():null; };
  function kind(){ var g=pad(); if(!g) return 'x'; if(!g.std) return '?'; if(/054c|playstation|dualshock|dualsense|sony/i.test(g.id)) return 'p'; if(/057e|nintendo|joy-?con|switch/i.test(g.id)) return 'n'; return 'x'; }
  function name(b){ if(b===null||b===undefined) return 'Not set'; var k=kind(), L=k==='p'?P:k==='n'?N:k==='x'?X:[]; return L[b]||'Button '+(b+1); }
  function color(b){ var k=kind(), L=k==='x'?['#2f9e44','#e5534b','#4f8cff','#b98a12']:k==='p'?['#4f7fe0','#d64550','#b8579b','#2f9e7a']:[]; return L[b]||'#2a3442'; }
  function btn(id,m){ m=m||mode(); var q=now(m); return name(q[id])+(id==='cut'&&q.cut2?' / '+name(q.cut2):''); }

  /* ---- change one ---- */
  function words(m,id){ return acts(m).filter(function(a){ return a[0]===id; })[0][1].replace(/ \(.*\)$/,''); }
  function pick(id,b){ var m=mode(), q=now(m), L=acts(m), me=L.filter(function(a){ return a[0]===id; })[0], old=q[id];
    if(m==='g'&&b>=12&&b<=15){ msg='The D-pad aims and runs in the full game. Pick another button.'; return; }
    if(b===old){ msg=words(m,id)+' stays on '+name(b)+'.'; return; }
    var hit=L.filter(function(a){ return a[0]!==id&&q[a[0]]===b&&share(a[4],me[4]); }), put=function(a,v){ own[m][a[0]]=v; }, said=[];
    put(me,b); hit.forEach(function(a){ var ok=old!==null&&!L.some(function(x){ return x[0]!==a[0]&&x[0]!==id&&q[x[0]]===old&&share(x[4],a[4]); }); put(a,ok?old:null); said.push(words(m,a[0])+(ok?' is now on '+name(old):' has no button now')); });
    L.forEach(function(a){ if(own[m][a[0]]===a[3]) delete own[m][a[0]]; });
    msg='Saved. '+words(m,id)+' is now on '+name(b)+'.'+(said.length?' '+said.join('. ')+'.':''); save(); }
  function save(){ stale=true; try{ if(Object.keys(own.d).length||Object.keys(own.g).length) localStorage.setItem(K,JSON.stringify(own)); else localStorage.removeItem(K); }catch(e){ msg='This browser did not let us save it. It works until you close the game.'; } }

  /* ---- the screen ---- */
  var pop=null, wait=null, msg='', mine=false, tmO=0, tick=0, seenPad='', css=null;
  function stop(){ wait=null; clearTimeout(tmO); if(window.__pad&&window.__pad.grab) window.__pad.grab(null); }
  function ask(id){ stop(); wait=id; msg=''; window.__pad.grab(function(b){ if(!pop||wait!==id) return; stop(); pick(id,b); draw(); });
    tmO=setTimeout(function(){ if(!pop||wait!==id) return; stop(); msg=pad()?'No button came through. Try another one.':'No controller found. Plug it in or pair it, press any button on it, then try again.'; draw(); },12000); }
  function close(){ if(!pop) return; stop(); clearInterval(tick); pop.remove(); pop=null; msg=''; if(mine&&window.__setPaused) window.__setPaused(false); mine=false; }   /* also when the pause is still waiting for a pitch in the air (events) */
  function open(){ if(pop) return; mine=!window.__paused; if(mine&&window.__setPaused) window.__setPaused(true);
    var hd=document.querySelector('header'), mb=document.getElementById('btnMenu'); if(hd&&mb&&hd.classList.contains('open')) mb.click();
    if(!css){ css=document.createElement('style'); css.textContent='#padKeys{position:fixed;inset:0;z-index:2147483000;display:flex;background:rgba(4,8,14,.72);overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y!important;padding:12px;box-sizing:border-box}'
      +'#padKeys .in{margin:auto;background:#0d1826;border:2px solid #ffd600;border-radius:14px;padding:16px 20px;width:min(560px,100%);box-sizing:border-box;color:#eef3f1;font:500 16px/1.4 Inter,system-ui,sans-serif}'
      +'#padKeys h2{margin:0;font:800 24px/1.1 "Barlow Condensed",Inter,system-ui,sans-serif;letter-spacing:.03em;color:#ffd600}#padKeys h3{margin:14px 0 2px;font:800 17px/1.2 "Barlow Condensed",Inter,system-ui,sans-serif;letter-spacing:.04em;color:#ffd600;text-transform:uppercase}'
      +'#padKeys p{margin:4px 0 6px}#padKeys .r{display:grid;grid-template-columns:1fr minmax(92px,auto) 104px;gap:10px;align-items:center;padding:5px 0;border-top:1px solid rgba(255,255,255,.12)}'
      +'#padKeys .r b{justify-self:start;color:#fff;border-radius:14px;padding:3px 12px;font-weight:800;font-size:15px;white-space:nowrap}#padKeys .r b.no{background:none!important;border:1px dashed #8496aa;color:#c3d0de}#padKeys .r.on{background:rgba(255,214,0,.12)}'
      +'#padKeys button{font:700 16px/1.1 Inter,system-ui,sans-serif;min-height:44px;border-radius:9px;border:1px solid rgba(255,255,255,.4);background:#1c2b3c;color:#fff;cursor:pointer;padding:8px 14px}#padKeys button.y{background:#ffd600;color:#10161d;border-color:#ffd600}'
      +'#padKeys .bt{position:sticky;bottom:-12px;background:#0d1826;padding:8px 0 4px;margin-top:6px}#padKeys .m{min-height:24px;color:#ffd600;font-weight:600}#padKeys .f{display:flex;justify-content:space-between;gap:10px;margin-top:6px}#padKeys .s{color:#b9c7d6;font-size:14px}@media (max-height:500px){#padKeys .m{min-height:0}#padKeys .bt{padding-top:2px}}'; document.head.appendChild(css); }
    pop=document.createElement('div'); pop.id='padKeys'; pop.setAttribute('role','dialog'); pop.setAttribute('aria-modal','true'); pop.setAttribute('aria-label','Controller buttons');
    ['pointerdown','pointerup','click','touchstart','wheel'].forEach(function(t){ pop.addEventListener(t,function(e){ e.stopPropagation(); },{passive:true}); });
    pop.addEventListener('click',function(e){ if(e.target===pop&&!wait) return close(); var b=e.target.closest('button'); if(!b) return; b.blur(); var a=b.dataset.a;
      if(a==='x') return close(); if(a==='0'){ stop(); own[mode()]={}; save(); msg='Every button is back to the default.'; } else if(wait===a) stop(); else ask(a); draw(); });
    document.body.appendChild(pop); draw(); seenPad=JSON.stringify(pad()); tick=setInterval(function(){ var p=JSON.stringify(pad()); if(p!==seenPad){ seenPad=p; draw(); } },300); }
  function draw(){ if(!pop) return; var m=mode(), L=acts(m), g=pad(), q=now(m), y=pop.scrollTop;
    var row=function(a){ var b=q[a[0]], on=wait===a[0]; return '<div class="r'+(on?' on':'')+'"><span>'+a[1]+'</span><b class="'+(b===null?'no':'')+'" style="background:'+color(b)+'">'+btn(a[0],m)+'</b><button type="button" data-a="'+a[0]+'" aria-label="'+(on?'Cancel':'Change '+a[1])+'"'+(on?' class="y"':'')+'>'+(on?'Cancel':'Change')+'</button></div>'; };
    var part=function(t,f){ var r=L.filter(f); return r.length?'<h3>'+t+'</h3>'+r.map(row).join(''):''; }, P2=function(a){ return a[0]==='pitch'||a[0]==='waste'; };
    var st=wait?'Press the button you want for '+words(m,wait)+(g?'':' (twice if the controller was asleep)'):msg;
    pop.innerHTML='<div class="in"><h2>CONTROLLER BUTTONS</h2><p>'+(g?'Pick Change, then press the button you want on your controller.':'<b>No controller seen yet.</b> Plug it in or pair it, then press any button on it.')+'</p>'
      +(window.__mpEvent?'<p class="s">In an event your turn clock can keep running while this is open.</p>':'')
      +part('Swings',function(a){ return a[4]==='bat'&&!P2(a); })+part('Pitching',P2)+part('While the ball is in play',function(a){ return a[4]==='play'; })+part('Other buttons',function(a){ return a[4]==='any'; })
      +'<p class="s" style="margin-top:10px">'+(kind()==='?'?'This controller does not tell us its button names, so they show as numbers. ':'')+'In the menus the stick moves, '+name(0)+' picks and '+name(1)+' goes back. Those stay the same.</p>'
      +'<div class="bt"><div class="m" role="status"></div><div class="f"><button type="button" data-a="0">Reset to default</button><button type="button" class="y" data-a="x">Done</button></div></div></div>';
    pop.querySelector('.m').textContent=st; var k=innerWidth/Math.min(innerWidth,innerWidth>innerHeight?Math.max(screen.width,screen.height):Math.min(screen.width,screen.height)); if(R.classList.contains('phoneUI')&&k>1.05) pop.querySelector('.in').style.zoom=Math.min(2.4,k);   /* held tall the page is drawn smaller */
    pop.scrollTop=y; }
  addEventListener('keydown',function(e){ if(!pop) return; e.stopImmediatePropagation(); if(e.code==='Escape'){ e.preventDefault(); if(wait){ stop(); msg=''; draw(); } else close(); } },true);

  /* first in the Menu, above the groups (menus-builder-tips.js builds them a moment after the page loads) */
  addEventListener('load',function(){ var bar=document.querySelector('header .viewbar'); if(!bar) return; var b=document.createElement('button'); b.type='button'; b.id='btnPadKeys'; b.textContent='\uD83C\uDFAE Controller buttons'; b.title='See and change what each button on your game controller does.';
    b.style.cssText='width:100%;min-height:44px;font:700 16px/1.1 Inter,system-ui,sans-serif'; b.onclick=function(e){ e.stopPropagation(); b.blur(); open(); };
    var tm=setInterval(function(){ var w=bar.querySelector('.mgrpWrap'); if(!w) return; clearInterval(tm); w.insertBefore(b,w.querySelector('details')); },250); });
  window.__padKeys={open:open,close:close,fire:fire,btn:btn,name:name,color:color,at:function(id){ var v=now(mode())[id]; return v===undefined?null:v; }};
}catch(e){ console.error('[js/pad-keys.js]',e); } })();
