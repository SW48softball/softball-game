/* ==== livedist 2026-12-19 (DW, idea from player Rhino2486): live distance counter. While the ball is in the air the feet climb from 0 until it lands
   (a home run ends on its official distance, the same number the call and the board use). On/off Distance checkbox joined to the Ball flight button, saved per browser (sbLiveDist, default on).
   2026-12-24 (DW): it stops at the first thing the ball touches. The ground = done (rolling never counts). An object = it stands on the object's distance
   for a moment, then shows the projected one (proj). The rules are in field3d.js firstTouch / ldPlan.
   field3d.js calls window.__ldTick({d, done, hr, proj}) every frame of a fly ball and __ldTick(null) when no ball is in play. ==== */
try{ (function(){
  var ON=true; try{ ON=localStorage.getItem('sbLiveDist')!=='0'; }catch(e){}
  var el=null, shown=false, lastTxt='', lastDone=null;
  function box(){ if(el) return el;
    var css=document.createElement('style');
    css.textContent='#liveDist{position:fixed;left:50%;top:calc(7% + 72px);transform:translateX(-50%);z-index:9000;pointer-events:auto;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none;font:900 clamp(20px,3.2vw,40px)/1 Inter,system-ui,sans-serif;letter-spacing:.02em;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.9),0 0 2px #000;padding:4px 14px;white-space:nowrap;border-radius:10px;background:rgba(5,8,14,.45);display:none;font-variant-numeric:tabular-nums}'+
      '#liveDist small{font-size:.5em;font-weight:800;margin-left:4px;color:#cfe3ff}#liveDist.done{color:#ffe27a}#liveDist.hr{color:#ffd23f;animation:ldPop .35s ease-out}@keyframes ldPop{0%{transform:translateX(-50%) scale(1.25)}100%{transform:translateX(-50%) scale(1)}}'+
      '@media (max-height:500px) and (pointer:coarse){#liveDist{font-size:22px;padding:3px 9px;border-radius:8px}}';   /* smallbox 2026-12-30: smaller on phones held sideways */
    var h=document.getElementById('field3d'), R=(h&&h.shadowRoot)||null; (R||document.head).appendChild(css); el=document.createElement('div'); el.id='liveDist'; el.setAttribute('aria-live','off'); (R||document.body).appendChild(el); drag(el); return el; }   /* inside the 3D park's own layer, next to its hit call */
  /* lddrag 2026-12-26 (DW: "I need to be able to drag the feet counter around screen"): drag it while it shows (pausing the game holds it there); the spot is kept (sbXY_liveDist = its middle).
     Double-click puts it back. It stays up while it is held, also when the play ends. */
  var K0='sbXY_liveDist', K=function(){ return window.__spotK?window.__spotK(K0):K0; } /* spotkeep 2026-12-28 */, dr=null, late=false;
  function spot(){ try{ var v=JSON.parse(localStorage.getItem(K())||'null'); return v&&v.length===2&&isFinite(v[0])&&isFinite(v[1])&&v[0]!==null&&v[1]!==null?v:null; }catch(e){ return null; } }
  function put(cx,cy){ var s=el.style, w=el.offsetWidth, h=el.offsetHeight; if(!w) return; cx=Math.max(w/2,Math.min(innerWidth-w/2,cx)); cy=Math.max(h/2,Math.min(innerHeight-h/2,cy));
    s.setProperty('transform','translateX(-50%)','important'); s.setProperty('bottom','auto','important'); s.setProperty('right','auto','important'); s.setProperty('left',cx+'px','important'); s.setProperty('top',(cy-h/2)+'px','important');
    var r=el.getBoundingClientRect(), dx=r.left+r.width/2-cx, dy=r.top+r.height/2-cy;   /* the middle stays put while the home run pop makes it bigger */
    if(Math.abs(dx)>0.5) s.setProperty('left',(cx-dx)+'px','important'); if(Math.abs(dy)>0.5) s.setProperty('top',(cy-h/2-dy)+'px','important'); }
  function toSpot(){ var v=el&&!dr&&spot(); if(v) put(v[0]*innerWidth,v[1]*innerHeight); else if(el&&!dr&&window.__spotK&&el.style.top) clr(el); }
  function clr(e){ ['left','top','right','bottom','transform'].forEach(function(k){ e.style.removeProperty(k); }); }
  window.__ldSpot=function(){ return !!(dr||spot()); };   /* phone-ui.js leaves it alone then */
  function drag(e){ e.title='Feet the ball has flown. Drag to move it. Double-click to put it back.';
    e.addEventListener('pointerdown',function(p){ if(p.button) return; var r=e.getBoundingClientRect(); dr={x:p.clientX,y:p.clientY,dx:p.clientX-r.left-r.width/2,dy:p.clientY-r.top-r.height/2,mv:0}; try{ e.setPointerCapture(p.pointerId); }catch(_){} p.preventDefault(); p.stopPropagation(); });
    e.addEventListener('pointermove',function(p){ if(!dr) return; if(!dr.mv&&Math.hypot(p.clientX-dr.x,p.clientY-dr.y)<5) return; dr.mv=1; put(p.clientX-dr.dx,p.clientY-dr.dy); p.stopPropagation(); });
    var end=function(p){ if(!dr) return; var mv=dr.mv; dr=null; p.stopPropagation(); if(mv){ var r=e.getBoundingClientRect(); if(r.width) try{ localStorage.setItem(K(),JSON.stringify([+((r.left+r.width/2)/innerWidth).toFixed(4),+((r.top+r.height/2)/innerHeight).toFixed(4)])); }catch(_){} } if(late){ late=false; window.__ldTick(null); } };
    ['pointerup','pointercancel','lostpointercapture'].forEach(function(t){ e.addEventListener(t,end); });
    e.addEventListener('click',function(p){ p.stopPropagation(); });
    e.addEventListener('dblclick',function(p){ p.stopPropagation(); try{ localStorage.removeItem(K()); }catch(_){} clr(e); }); }
  addEventListener('resize',function(){ if(shown) toSpot(); });
  window.__ldOn=function(){ return ON; };
  window.__ldTick=function(s){
    if(!ON || !s){ if(dr){ late=true; return; } if(shown){ shown=false; lastTxt=''; lastDone=null; if(el) el.style.display='none'; } return; }
    late=false; var e=box(), txt=Math.max(0,s.d|0)+'<small>ft'+(s.proj?' projected':'')+'</small>', dn=(s.done?1:0)+(s.hr?2:0)+(s.proj?4:0);
    if(txt!==lastTxt){ e.innerHTML=txt; lastTxt=txt; }
    if(lastDone!==dn){ e.className=s.done?'done'+(s.hr||s.proj?' hr':''):''; lastDone=dn; }
    if(!shown){ shown=true; e.style.display='block'; toSpot(); } };
  /* lbflash 2026-12-27 (DW): Longest Ball event only: the feet flash at the landing spot (field3d.js lbFlash; s = {ft, x, y, w, h} or null). */
  var fe=null, fOn=false;
  window.__lbTick=function(s){
    if(!s){ if(fOn){ fOn=false; fe.style.display='none'; } return; }
    if(!fe){ var c=document.createElement('style'), h=document.getElementById('field3d'), R=(h&&h.shadowRoot)||null;
      c.textContent='#lbFlash{position:absolute;left:0;top:0;z-index:8999;pointer-events:none;white-space:nowrap;display:none;font:900 clamp(26px,4.6vw,60px)/1 Inter,system-ui,sans-serif;color:#ffd23f;text-shadow:0 0 3px #000,0 0 3px #000,0 3px 12px rgba(0,0,0,.95);animation:lbFl .42s ease-in-out infinite alternate}@keyframes lbFl{0%,35%{opacity:1}100%{opacity:.25}}';
      (R||document.head).appendChild(c); fe=document.createElement('div'); fe.id='lbFlash'; (R||document.body).appendChild(fe); }
    if(!fOn){ fOn=true; fe.textContent=s.ft+' FT'; fe.style.display='block'; }
    var w=fe.offsetWidth, t=fe.offsetHeight, x=Math.max(8,Math.min(s.w-w-8,s.x-w/2)), y=Math.max(8,Math.min(s.h-t-8,s.y-t-14));   /* just above the spot, always on the screen */
    fe.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)'; };
  /* DW 2026-12-19: "can it be part of ball flight?" No separate button: a small Distance checkbox joined to the Ball flight button (#flightGrp wraps both). */
  function add(){ var fb=document.getElementById('btnFlight'); if(!fb){ setTimeout(add,400); return; } if(document.getElementById('flightGrp')) return;
    var bc=document.createElement('style'); bc.textContent='#flightGrp{display:inline-flex;align-items:stretch;gap:0;align-self:center}#flightGrp #btnFlight{border-top-right-radius:0;border-bottom-right-radius:0;margin-right:0}#ldBox{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border:1px solid rgba(255,255,255,.18);border-left:0;border-radius:0 7px 7px 0;background:rgba(255,255,255,.04);color:#e8edf2;font:600 11px Inter,system-ui,sans-serif;white-space:nowrap;cursor:pointer;user-select:none;opacity:.85}#ldBox input{margin:0;cursor:pointer;accent-color:#d6ff3a}#ldBox.on{opacity:1;color:#d6ff3a}';
    document.head.appendChild(bc);
    var g=document.createElement('span'); g.id='flightGrp'; fb.parentNode.insertBefore(g,fb); g.appendChild(fb);
    var l=document.createElement('label'); l.id='ldBox'; l.title='Ball flight distance: show the feet climbing while the ball is in the air, until it hits the ground. Off a wall or sign it stops there, then shows the projected distance (tick to turn on or off)';
    l.innerHTML='<input type="checkbox"> Distance'; var cb=l.querySelector('input'); cb.checked=ON; l.classList.toggle('on',ON);
    cb.addEventListener('change',function(e){ e.stopPropagation(); ON=cb.checked; l.classList.toggle('on',ON); try{ localStorage.setItem('sbLiveDist',ON?'1':'0'); }catch(_){} if(!ON) window.__ldTick(null); cb.blur(); });
    ['keydown','pointerdown','mousedown','click'].forEach(function(t){ l.addEventListener(t,function(e){ e.stopPropagation(); }); });
    g.appendChild(l);
    __every(function(){ try{ g.style.display=getComputedStyle(fb).display==='none'?'none':''; if(fb.parentNode!==g) g.insertBefore(fb,l); }catch(_){} },1000); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',add); else add();
})(); }catch(e){ console.error('livedist',e); }
