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
    css.textContent='#liveDist{position:fixed;left:50%;top:calc(7% + 72px);transform:translateX(-50%);z-index:9000;pointer-events:none;font:900 clamp(20px,3.2vw,40px)/1 Inter,system-ui,sans-serif;letter-spacing:.02em;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.9),0 0 2px #000;padding:4px 14px;white-space:nowrap;border-radius:10px;background:rgba(5,8,14,.45);display:none;font-variant-numeric:tabular-nums}'+
      '#liveDist small{font-size:.5em;font-weight:800;margin-left:4px;color:#cfe3ff}#liveDist.done{color:#ffe27a}#liveDist.hr{color:#ffd23f;animation:ldPop .35s ease-out}@keyframes ldPop{0%{transform:translateX(-50%) scale(1.25)}100%{transform:translateX(-50%) scale(1)}}'+
      '';
    var h=document.getElementById('field3d'), R=(h&&h.shadowRoot)||null; (R||document.head).appendChild(css); el=document.createElement('div'); el.id='liveDist'; el.setAttribute('aria-live','off'); (R||document.body).appendChild(el); return el; }   /* inside the 3D park's own layer, next to its hit call */
  window.__ldOn=function(){ return ON; };
  window.__ldTick=function(s){
    if(!ON || !s){ if(shown){ shown=false; lastTxt=''; lastDone=null; if(el) el.style.display='none'; } return; }
    var e=box(), txt=Math.max(0,s.d|0)+'<small>ft'+(s.proj?' projected':'')+'</small>', dn=(s.done?1:0)+(s.hr?2:0)+(s.proj?4:0);
    if(txt!==lastTxt){ e.innerHTML=txt; lastTxt=txt; }
    if(lastDone!==dn){ e.className=s.done?'done'+(s.hr||s.proj?' hr':''):''; lastDone=dn; }
    if(!shown){ shown=true; e.style.display='block'; } };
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
