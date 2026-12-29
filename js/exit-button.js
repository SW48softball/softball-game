/* ==== v518 script 113: exitbtn 2026-12-08 ==== */
try{
/* exitbtn 2026-12-08 */ (function(){ var mp=/[?&]mp=1/.test(location.search);
  if(mp && /[?&]watch=1/.test(location.search)) return;   /* watchjitter 2026-12-26 (DW): the lobby's Watch box has its own Close. It hid this button while the game kept showing it again, so the whole top row jumped sideways */
  function add(){ if(document.getElementById('exitBtn')) return; var b=document.createElement('button'); b.type='button'; b.id='exitBtn'; if(mp){ b.className='mp'; b.textContent='\u2715 Close game'; b.title='Leave this hitter and go back to the lobby'; } else { b.textContent='\u2302 Home screen'; b.title='Back to the opening screen: pick a game, resume, or start a new one'; }
    if(!mp&&window.__phBp){ b.className='mp'; b.textContent='\u2715 Close'; b.title='Stop batting practice and go back to the lobby'; }   /* phbp */
    if(!mp&&window.__psbBack){ b.className='mp'; b.textContent='\u2715 Close'; b.title='Stop pitching and go back to the lobby'; }   /* psblobby */
    b.onclick=function(e){ e.stopPropagation(); b.blur(); if(!mp&&window.__psbBack){ window.__psbBack(); return; } if(!mp&&window.__phBp){ var q=document.getElementById('bpQuit'); if(q) q.click(); else window.__phBp(); return; } if(mp){ try{ var c=window.parent&&window.parent.document.getElementById('closeGame'); if(c){ c.click(); return; } }catch(_){} try{ window.parent.postMessage({sbCloseGame:1},'*'); }catch(_){} return; }
      var h=document.getElementById('btnHome'); if(h) h.click(); };
    var mb=document.getElementById('btnMenu'); if(mb && mb.parentElement){ mb.after(b); } else { b.style.cssText='position:fixed;left:8px;top:8px;z-index:2147483001'; document.body.appendChild(b); }
    __every(function(){ try{ var hide=!mp && (!!document.querySelector('#teamPick.home') || document.documentElement.classList.contains('boot')); var v=hide?'none':''; if(b.style.display!==v) b.style.display=v; }catch(_){} },400); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',add); else add(); })();
}catch(e){ console.error("[js/exit-button.js #113]",e); }
