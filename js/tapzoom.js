/* tapzoom 2026-12-27 (DW, iPhone: "anywhere on iphone i can't click buttons unless i unzoom"). Used by the lobby and the game.
   While the page is zoomed, an iPhone holds every tap to see if a second one follows (double-tap zoom), and the tap can get lost.
   So while the page is zoomed: a short, still, one-finger tap on a button or link that has not turned into a click after 0.45 s is clicked here.
   If the real click still comes after that, it is dropped, so nothing is pressed twice. Page not zoomed: nothing here runs. */
(function(){ var V=window.visualViewport; if(!V||!('ontouchstart' in window)) return;
  var B='button,a[href],[role=button],label,summary,.cu', st=null, wait=null, done=null;
  /* a page with no width set (the game) is drawn small to fit, so "zoomed" is measured against the page's own width */
  function zoomed(){ return V.width<document.documentElement.clientWidth*0.985; }
  function pick(t){ var b=t&&t.closest&&t.closest(B); return b&&!b.disabled&&!b.closest('#keyOv,.kOv,#startGate')?b:null; }
  addEventListener('touchstart',function(e){ st=null; done=null; /* a new tap: its click is real */ if(e.touches.length!==1||!zoomed()) return; var t=e.touches[0], b=pick(e.target); if(b) st={b:b,x:t.clientX,y:t.clientY,at:Date.now()}; },{capture:true,passive:true});
  addEventListener('touchmove',function(e){ if(!st) return; var t=e.touches[0]; if(e.touches.length>1||Math.hypot(t.clientX-st.x,t.clientY-st.y)>10) st=null; },{capture:true,passive:true});
  addEventListener('touchcancel',function(){ st=null; },{capture:true,passive:true});
  addEventListener('touchend',function(e){ var s=st; st=null; if(!s||Date.now()-s.at>600) return; if(wait) clearTimeout(wait.t);
    wait=s; s.t=setTimeout(function(){ if(wait!==s) return; wait=null; if(e.defaultPrevented) return; var b=s.b;
      if(!b.isConnected) b=pick(document.elementFromPoint(s.x,s.y));   /* the list was drawn again in the meantime: the button now in that spot, if it is the same one */
      if(!b||(b!==s.b&&(b.textContent!==s.b.textContent||JSON.stringify(b.dataset)!==JSON.stringify(s.b.dataset)))) return;
      done={b:b,x:s.x,y:s.y,at:Date.now()}; b.click(); },450); },{capture:true,passive:true});
  addEventListener('click',function(e){ if(!e.isTrusted) return; if(wait){ clearTimeout(wait.t); wait=null; }
    if(done&&Date.now()-done.at<900&&Math.hypot(e.clientX-done.x,e.clientY-done.y)<14){ done=null; e.preventDefault(); e.stopImmediatePropagation(); } },true);
})();
