/* gamewarm 2026-12-30 (DW: "make sure the game is as fast as it can be"): while a player sits on the page of an event he is in, the game's files are fetched quietly into his browser,
   so his first turn (and the first turn after a new version) opens from there instead of downloading about 7 MB while he waits. Only files every turn needs, plus the event's field; two at a time, low
   priority. Nothing happens with a weak connection (sbNetWeak), data saver, a hidden page or while a game is open, and each file is asked for once per page. Files already saved cost nothing.
   The addresses must be the game's own (index.html: src with ?h=, __medU; js/field3d.js: preFielders), or they would load twice. Test: /mnt/project-files/tests/game-warm/. */
(function(){ try{
  var done={}, list=null, lp='', going=0, at=0, bad=0, FLD=['arlis_runner','arlis_moves','dw_moves','glove_mizuno','arlis_slide','look_shave','look_marks','look_chest'];
  function ok(){ try{ if(document.hidden || navigator.onLine===false || bad>=3) return null; var c=navigator.connection; if(c && (c.saveData || /2g/.test(c.effectiveType||''))) return null; if(Date.now()-(+localStorage.getItem('sbNetWeak')||0)<9e5) return null;
    var p=document.getElementById('play'); if(p && !p.classList.contains('hide')) return null; return window.__warmFor ? window.__warmFor() : null; }catch(e){ return null; } }
  function phone(){ try{ var u=navigator.userAgent; return (matchMedia('(pointer:coarse)').matches && (Math.min(screen.width,screen.height)<=600 || !matchMedia('(any-pointer:fine)').matches)) || /iP(hone|od|ad)/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints>1) || (localStorage.getItem('sbXLite')==='1' && localStorage.getItem('sbLite')==='1'); }catch(e){ return false; } }   /* same test as __PH in index.html */
  function get(u){ var c=window.AbortController?new AbortController():null, t=setTimeout(function(){ if(c) c.abort(); },60000); return fetch(u,{priority:'low',signal:c?c.signal:undefined}).then(function(r){ if(!r.ok) throw 0; return r.text(); }).then(function(x){ clearTimeout(t); return x; },function(e){ clearTimeout(t); throw e; }); }
  function plan(park){ return get('../index.html?warm='+Date.now().toString(36)).then(function(t){ var a=[], m, re=/<script src="((?:js|lib|media)\/[^"]+\?h=[^"]+)"/g; while((m=re.exec(t))) a.push(m[1]);
    var h=/window\.__ASSET_H=(\{.*?\});/.exec(t), H=h?JSON.parse(h[1]):{}, ph=phone(), f=function(p){ if(ph && H['phone/'+p]) p='phone/'+p; if(H[p]) a.push(p+'?h='+H[p]); };
    f('media/parts/batter-screen.js'); f('media/parts/field3d.js'); f('parks/'+park+'.js'); FLD.forEach(function(p){ a.push('players/'+p+'.js'); }); return a; }); }
  function step(){ var park=ok(); if(!park || going) return; if(!list || lp!==park){ if(Date.now()-at<20000) return; at=Date.now(); going=1; plan(park).then(function(a){ list=a; lp=park; },function(){ bad++; }).then(function(){ going=0; }); return; }
    var L=list.filter(function(u){ return !done[u]; }).slice(0,2); if(!L.length) return; going=L.length; L.forEach(function(u){ done[u]=1; get('../'+u).catch(function(){ bad++; }).then(function(){ going--; if(!going) setTimeout(step,60); }); }); }
  setInterval(step,3000);
  window.__warmState=function(){ return {files:list?list.length:0, asked:Object.keys(done).length, bad:bad}; };
}catch(e){ console.error('[gamewarm]',e); } })();
