/* ==== v518 script 114: gpupop 2026-12-08 ==== */
try{
/* gpupop 2026-12-08 */ (function(){
  function off(){ try{ return localStorage.getItem('sbGpuPopOff')==='1' || sessionStorage.getItem('sbGpuPopSeen')==='1'; }catch(e){ return false; } }
  function show(w){ if(off() || window.__pifAt || document.getElementById('gpuPop')) return;   /* notesaway 2026-12-30 (DW): never once pitches have been thrown; the next game shows it */ try{ sessionStorage.setItem('sbGpuPopSeen','1'); }catch(e){}
    var steps=[].map.call(w.querySelectorAll('#gpuWarnSteps li'),function(li){ return li.textContent; });
    var esc=function(t){ return String(t).replace(/[<>&]/g,'').replace(/((?:chrome|edge):\/\/[a-z\/]+)/g,'<code>$1</code>'); };
    var d=document.createElement('div'); d.id='gpuPop'; d.setAttribute('role','dialog');
    d.innerHTML='<div class="gp"><h3>\u26A0 GAME PAUSED: GRAPHICS CARD IS OFF</h3><div>Your browser is drawing the game without your graphics card, so it may stutter. Here is how to turn it on:</div><ol>'+steps.filter(function(t){ return t.indexOf('Still slow')<0; }).map(function(t){ return '<li>'+esc(t)+'</li>'; }).join('')+'</ol><div style="margin:0 0 12px">'+((/Safari\//.test(navigator.userAgent)&&!/Chrome\/|Edg\//.test(navigator.userAgent))?'Safari has no switch for this. For the smoothest game, open it in Google Chrome or Microsoft Edge.':'Still slow? Try a different browser: Google Chrome or Microsoft Edge work best.')+'</div><div class="row"><label><input type="checkbox" id="gpuPopNo"> Don\'t show this again</label><button type="button" id="gpuPopOk">Got it</button></div></div>';
    document.body.appendChild(d);
    var was=!!window.__paused; try{ if(window.__setPaused) window.__setPaused(true); }catch(e){}
    var keep=setInterval(function(){ try{ window.__qpAt=Date.now(); if(!window.__paused && window.__setPaused) window.__setPaused(true); }catch(e){} },300);
    function close(){ clearInterval(keep); try{ if(document.getElementById('gpuPopNo').checked) localStorage.setItem('sbGpuPopOff','1'); }catch(e){} d.remove(); try{ if(!was && window.__setPaused) window.__setPaused(false); }catch(e){} }
    d.querySelector('#gpuPopOk').onclick=close; d.addEventListener('keydown',function(e){ if(e.key==='Escape') close(); }); d.querySelector('#gpuPopOk').focus(); }
  var t=setInterval(function(){ var w=document.getElementById('gpuWarn'); if(w && !document.documentElement.classList.contains('boot') && !document.querySelector('#teamPick.home')){ clearInterval(t); setTimeout(function(){ show(w); },400); } },700);
  setTimeout(function(){ clearInterval(t); },10*60*1000);
})();
}catch(e){ console.error("[js/gpu-popup.js #114]",e); }
