/* bpwin 2026-12-31 (DW: "allowing users to take BP in a side window within the event while they are waiting", "just middle 3rd of pitcher/batter page in a window which tells them the
   result of the hit so they can just keep swinging"): the game page inside the lobby's small batting practice window (?mp=1&watch=1&bpw=1, opened by lobby/waitbp.js).
   - The head of index.html ("bpwin") gives it settings of its own in memory: nothing it saves reaches the real storage, so no score, swing count or unfinished turn is ever touched.
   - The field is never shown: showField3D in js/home-screen.js works the hit out at once, as in a Timed round.
   - Nobody talks in here: the player has to hear Brodie call him up in the lobby. Only the bat makes a sound.
   - The lobby reads window.__bpRes (the last pitch), __bpTot and __bpSide (1 = the hitter stands on the left of the picture), holds the pitcher with __lbHold while the keys go somewhere else, and closes the window when his turn is up. */
(function(){ if(!window.__bpWin) return;
  window.__wuOff=true;   /* no warm-up swings: all of it is practice */
  var css=document.createElement('style'); css.textContent='html.bpWin body{pointer-events:none!important;overflow:hidden!important}html.bpWin header,html.bpWin #keyOv,html.bpWin #derbyHud,html.bpWin #ctBox,html.bpWin #nswBox,html.bpWin #wuTag,html.bpWin #lastHit,html.bpWin #windChip,html.bpWin #hudPitch,html.bpWin #exitBtn,html.bpWin #nowBat,html.bpWin #gpuPop,html.bpWin #gpuWarn,html.bpWin #slowWarn,html.bpWin #autoLite,html.bpWin #padMap,html.bpWin .playball{display:none!important}'
    +'html.bpWin #stage{position:fixed!important;left:0!important;top:0!important;width:100vw!important;height:100vh!important;max-width:none!important;margin:0!important;z-index:40}'; document.head.appendChild(css);
  /* only the swing keys and Space work in here (a key picked for a swing has already become 7, 8 or 9 in js/pc-keys.js) */
  addEventListener('keydown',function(e){ if(e.ctrlKey||e.altKey||e.metaKey||/^(Digit[789]|Numpad[789]|Space|Escape|F\d+)$/.test(e.code)) return; e.stopImmediatePropagation(); if(e.code!=='Tab') e.preventDefault(); },true);
  var n=0, missT=0, tk=null, T=window.__bpTot={hr:0,sw:0,long:0};
  function out(o){ o.n=++n; window.__bpRes=o; }
  function ms(d){ var a=Math.abs(Math.round(d)); return a<1?'0 ms, perfect':a+' ms '+(d<0?'early':'late'); }
  /* the same ms and the same grade as in his real turn (js/new-swing.js) */
  function tm(d){ var c=window.__NSW&&window.__NSW.cur; return c?ms(c.d)+' · '+['Right swing','Wrong swing','Bad swing'][c.v]:ms(d); }
  function inst(){ if(typeof finishPlay!=='function'||typeof ANN==='undefined'||!window.__DB||!window.FIELD3D) return void setTimeout(inst,100);
    ANN.say=function(){}; if(ANN.__raw) ANN.__raw=function(){}; window.__tmSay=function(){}; try{ speechSynthesis.speak=function(){}; }catch(e){}
    var fp=finishPlay; finishPlay=function(res,bb){ var r=fp.apply(this,arguments); try{ var fl=window.__lastFl, L=window.__lastTiming, d=(window.__flDist&&fl&&!res.foul&&window.__flDist(fl))||res.dist|0, la=bb.la;
        T.sw++; if(res.hr){ T.hr++; T.long=Math.max(T.long,d); }
        out({k:res.hr?'hr':res.foul?'foul':'in', t:res.hr?'HOME RUN':res.foul?'Foul ball':fl&&fl.wall?'Off the wall':la<10?'Ground ball':la<22?'Line drive':la>=45?'High fly':'Fly ball', ft:res.foul?0:d, ms:L?tm(L.d):''}); }catch(e){ console.error('bpwin',e); } return r; };
    __every(function(){ try{ window.__bpSide=HAND()<0?1:-1; }catch(e){} try{ var M=window.__ctMiss; if(M&&M.t>missT){ missT=M.t; T.sw++; out({k:'miss',t:'Swing and a miss',ft:0,ms:tm(M.d)}); }
      var p=__DB.st&&__DB.st.list&&__DB.st.list[0]; if(p){ var a=p.tkAll|0; if(tk!==null&&a>tk) out({k:'take',t:'No swing',ft:0,ms:''}); tk=a; } }catch(e){} },100); }
  if(document.readyState==='complete') inst(); else addEventListener('load',inst);
})();
