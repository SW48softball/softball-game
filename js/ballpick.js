/* ballpick 2026-12-24 (DW): "put a little picture next to each of the ball to the left of the name", and the balls that are not live yet are greyed out.
   A normal drop-down can't show pictures, so this draws the open list itself. The <select> stays the real control: its value, options, change events, arrow keys and
   the game controller work as before. Used by the game (hsBall, selBall) and the lobby (cBall, prBall, Hourly Derbies). Pictures: balls/pics/<key>.webp */
(function(){ if(window.__ballPick) return;
  var BASE=/\/lobby\//.test(location.pathname)?'../balls/pics/':'balls/pics/', pop=null, openSel=null;
  var pic=function(v){ return BASE+encodeURIComponent(v)+'.webp?v=1'; };
  var st=document.createElement('style'); st.textContent='.bpWrap{position:relative;display:block;min-width:0}.bpBtn{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;margin:0!important;padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important;cursor:pointer;z-index:1}.bpBtn:disabled{cursor:default}'
    +'#bpPop{position:fixed;z-index:2147483647;box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;background:#0f1924;border:1px solid #3d5672;border-radius:10px;padding:4px;box-shadow:0 12px 34px rgba(0,0,0,.6);color:#eef3f1;font:500 15px/1.25 Inter,Barlow,system-ui,sans-serif;text-align:left}'
    +'#bpPop .bpR{display:flex;align-items:center;gap:10px;padding:5px 8px;border-radius:7px;cursor:pointer;min-height:36px;box-sizing:border-box}#bpPop .bpR img{width:30px;height:30px;flex:none}#bpPop .bpR.on{background:#22405f}#bpPop .bpR.off{cursor:default;color:#7d8996}#bpPop .bpR.off img{filter:grayscale(1);opacity:.45}'
    +'@media(hover:hover){#bpPop .bpR:not(.off):hover{background:#1c2f43}}'; document.head.appendChild(st);
  function close(){ if(!pop) return; pop.remove(); pop=null; openSel=null; removeEventListener('resize',close); removeEventListener('scroll',onScroll,true); document.removeEventListener('pointerdown',onDown,true); removeEventListener('keydown',onKey,true); }
  function onScroll(e){ if(pop&&!pop.contains(e.target)) close(); }
  function onDown(e){ if(pop&&!pop.contains(e.target)&&!(openSel&&openSel.parentNode.contains(e.target))) close(); }
  function onKey(e){ if(e.key==='Escape'){ close(); e.preventDefault(); e.stopImmediatePropagation(); } else if(e.key==='Tab') close(); }
  function open(sel){ if(openSel===sel){ close(); return; } close(); if(sel.disabled) return;
    pop=document.createElement('div'); pop.id='bpPop'; openSel=sel;
    [].forEach.call(sel.options,function(o){ if(o.hidden) return; var r=document.createElement('div'), i=document.createElement('img'), t=document.createElement('span');
      r.className='bpR'+(o.disabled?' off':'')+(o.selected?' on':''); i.src=pic(o.value); i.alt=''; t.textContent=o.textContent; r.dataset.v=o.value; r.appendChild(i); r.appendChild(t);
      r.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); if(o.disabled) return; var ch=sel.value!==o.value; close(); if(ch){ sel.value=o.value; sel.dispatchEvent(new Event('input',{bubbles:true})); sel.dispatchEvent(new Event('change',{bubbles:true})); } }); pop.appendChild(r); });
    (sel.closest('#teamPick')||document.fullscreenElement||document.body).appendChild(pop);   /* the game's home screen hides everything outside itself while it is up (html.hsWait) */
    var b=sel.getBoundingClientRect(), W=innerWidth, H=innerHeight, w=Math.min(W-12,Math.max(b.width,Math.min(470,W-12))); pop.style.width=w+'px'; pop.style.left=Math.max(6,Math.min(b.left,W-w-6))+'px';
    var h=pop.offsetHeight, dn=H-b.bottom-8, up=b.top-8; if(h<=dn||dn>=up){ pop.style.top=(b.bottom+2)+'px'; pop.style.maxHeight=Math.max(120,dn)+'px'; } else { pop.style.bottom=(H-b.top+2)+'px'; pop.style.maxHeight=Math.max(120,up)+'px'; }
    addEventListener('resize',close); addEventListener('scroll',onScroll,true); document.addEventListener('pointerdown',onDown,true); addEventListener('keydown',onKey,true); }
  window.__ballPick=function(sel){ if(!sel||!sel.parentNode) return;
    var draw=function(){ var v=sel.value, s=sel.style; if(sel.__bpV===v) return; sel.__bpV=v; s.setProperty('background-image',v?'url("'+pic(v)+'")':'none','important'); };
    if(sel.__bp){ draw(); return; } sel.__bp=1;
    var s=sel.style, wr=document.createElement('span'), b=document.createElement('button'); wr.className='bpWrap'; b.type='button'; b.className='bpBtn'; b.tabIndex=-1; b.setAttribute('aria-hidden','true'); b.setAttribute('data-pnskip','1'); b.title=sel.title||'Pick the ball';
    if(/px$/.test(s.width)){ wr.style.display='inline-block'; wr.style.width=s.width; }
    sel.parentNode.insertBefore(wr,sel); wr.appendChild(sel); wr.appendChild(b);
    s.setProperty('background-repeat','no-repeat','important'); s.setProperty('background-position','7px center','important'); s.setProperty('background-size','24px 24px','important'); s.setProperty('padding-left','38px','important');
    b.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); open(sel); });
    sel.addEventListener('change',draw); sel.addEventListener('input',draw);
    /* the pages also set .value from code, which fires no event: redraw then too */
    var P=HTMLSelectElement.prototype; ['value','selectedIndex'].forEach(function(k){ var d=Object.getOwnPropertyDescriptor(P,k); Object.defineProperty(sel,k,{configurable:true,enumerable:true,get:function(){ return d.get.call(this); },set:function(x){ d.set.call(this,x); draw(); }}); });
    draw(); };
})();
