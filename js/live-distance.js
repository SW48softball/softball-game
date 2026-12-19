/* ==== livedist 2026-12-19 (DW, idea from player Rhino2486): live distance counter. While the ball is in the air the feet climb from 0 until it lands
   (a home run ends on its official distance, the same number the call and the board use). On/off button in the top bar next to Ball flight, saved per browser (sbLiveDist, default on).
   field3d.js calls window.__ldTick({d, done, hr}) every frame of a fly ball and __ldTick(null) when no ball is in play. ==== */
try{ (function(){
  var ON=true; try{ ON=localStorage.getItem('sbLiveDist')!=='0'; }catch(e){}
  var el=null, shown=false, lastTxt='', lastDone=null;
  function box(){ if(el) return el;
    var css=document.createElement('style');
    css.textContent='#liveDist{position:fixed;left:50%;top:calc(7% + 72px);transform:translateX(-50%);z-index:9000;pointer-events:none;font:900 clamp(20px,3.2vw,40px)/1 Inter,system-ui,sans-serif;letter-spacing:.02em;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.9),0 0 2px #000;padding:4px 14px;border-radius:10px;background:rgba(5,8,14,.45);display:none;font-variant-numeric:tabular-nums}'+
      '#liveDist small{font-size:.5em;font-weight:800;margin-left:4px;color:#cfe3ff}#liveDist.done{color:#ffe27a}#liveDist.hr{color:#ffd23f;animation:ldPop .35s ease-out}@keyframes ldPop{0%{transform:translateX(-50%) scale(1.25)}100%{transform:translateX(-50%) scale(1)}}'+
      '';
    var h=document.getElementById('field3d'), R=(h&&h.shadowRoot)||null; (R||document.head).appendChild(css); el=document.createElement('div'); el.id='liveDist'; el.setAttribute('aria-live','off'); (R||document.body).appendChild(el); return el; }   /* inside the 3D park's own layer, next to its hit call */
  window.__ldTick=function(s){
    if(!ON || !s){ if(shown){ shown=false; lastTxt=''; lastDone=null; if(el) el.style.display='none'; } return; }
    var e=box(), txt=String(Math.max(0,s.d|0));
    if(txt!==lastTxt){ e.innerHTML=txt+'<small>ft</small>'; lastTxt=txt; }
    if(lastDone!==s.done){ e.className=s.done?(s.hr?'done hr':'done'):''; lastDone=s.done; }
    if(!shown){ shown=true; e.style.display='block'; } };
  function lab(b){ b.textContent='Live distance: '+(ON?'on':'off'); b.setAttribute('aria-pressed',ON); b.classList.toggle('hot',ON); }
  function add(){ var fb=document.getElementById('btnFlight'); if(!fb){ setTimeout(add,400); return; } if(document.getElementById('btnLiveDist')) return;
    var b=document.createElement('button'); b.id='btnLiveDist'; b.type='button'; b.className='menubtn'; var bc=document.createElement('style'); bc.textContent='#btnLiveDist.hot{border-color:#ffd23f}'; document.head.appendChild(bc); b.title='Show the distance in feet climbing while the ball is in the air, until it lands (click to turn on or off)';
    lab(b); b.onclick=function(e){ ON=!ON; try{ localStorage.setItem('sbLiveDist',ON?'1':'0'); }catch(_){} lab(b); if(!ON) window.__ldTick(null); b.blur(); };
    var lt=document.getElementById('liteTop'); (lt && lt.previousElementSibling===fb ? lt : fb).after(b);
    __every(function(){ try{ var f=document.getElementById('btnFlight'); b.style.display=(f && getComputedStyle(f).display==='none')?'none':''; var l=document.getElementById('liteTop'), want=(l && l.previousElementSibling===f)?l:f; if(want && b.previousElementSibling!==want) want.after(b); }catch(_){} },1000); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',add); else add();
})(); }catch(e){ console.error('livedist',e); }
