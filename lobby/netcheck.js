/* netcheck 2026-12-30 (DW: "Can you give users that have weak connection a warning as soon as you know that its risky to play, your internet connection isn't strong enough").
   In the lobby and on the event page: five tiny requests to our own server and one 150 KB file (nettest.bin) a few seconds after the page is up. Weak = no connection, two or more of
   the five lost (or over 3 s), answers slower than 0.8 s, or under 1 megabit a second (the first load of a game is about 9 MB). A bad result is measured once more before anything is said.
   While it is weak it looks again every 45 s and the warning leaves by itself; while it is fine only the tiny requests run, every 2 minutes. Never while a game is open.
   The result stays on the device (sbNetWeak). Test: ?nettest=weak shows it; /mnt/project-files/tests/weak-net/. */
(function(){ try{
  if(/[?&]bg=/.test(location.search)) return;   /* a hidden page that only runs an event has nobody to warn */
  var Q=/[?&]nettest=weak/.test(location.search), KB=150, box=null, weak=false, srv=false, tiny=false, busy=false, closed=false, at=0, now=function(){ return performance.now(); }, wait=function(ms){ return new Promise(function(r){ setTimeout(r,ms); }); };
  function playing(){ var p=document.getElementById('play'); return document.hidden || !!(p && !p.classList.contains('hide')); }
  function ask(u,ms){ var c=new AbortController(), t=setTimeout(function(){ c.abort(); },ms), t0=now();
    return fetch(u,{cache:'no-store',signal:c.signal}).then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(function(b){ clearTimeout(t); return {ms:now()-t0,n:b.byteLength}; },function(){ clearTimeout(t); return null; }); }
  /* lagcheck 2026-12-30 (DW: "can you tell if its wifi, a slow device, or our server?"): /cdn-cgi/trace is answered by Cloudflare near the player and never reaches our server. When that is quick, slow answers are ours, not his internet. */
  async function ours(){ var a=[], lost=0; for(var i=0;i<4;i++){ var r=await ask('/cdn-cgi/trace?n='+Math.random().toString(36).slice(2),3000); if(r) a.push(r.ms); else if(++lost>=2) return false; } a.sort(function(x,y){ return x-y; }); return a[a.length>>1]<400; }
  async function pings(){ var a=[], lost=0; for(var i=0;i<5;i++){ var r=await ask('version.json?n='+Math.random().toString(36).slice(2),3000); if(r) a.push(r.ms); else lost++; if(lost>=2) break; await wait(150); } a.sort(function(x,y){ return x-y; }); return {lost:lost,mid:a.length?a[a.length>>1]:9999}; }
  async function look(full){ if(Q) return true; if(navigator.onLine===false) return true; var p=await pings(); if(playing()) return null; tiny=p.lost>=2||p.mid>800; if(tiny) return true; if(!full) return false;
    var d=await ask('nettest.bin',9000); if(playing()) return null; if(!d) return true; var mbit=d.n*8/1e6/(Math.max(40,d.ms-p.mid)/1000); window.__net={ping:Math.round(p.mid),lost:p.lost,mbit:+mbit.toFixed(1)}; return mbit<1; }
  async function check(full){ if(busy||playing()) return; busy=true; at=Date.now(); try{ var w=await look(full||weak); if(w && !weak && !Q){ await wait(2500); w=playing()?null:await look(true); } var o=!!w && !Q && tiny &&  navigator.onLine!==false && await ours(); if(o!==srv){ srv=o; if(box){ box.remove(); box=null; } } if(w!==null){ if(!w) closed=false; weak=w; save(); draw(); } }catch(e){} busy=false; at=Date.now(); }
  function save(){ try{ if(weak && !srv) localStorage.setItem('sbNetWeak',String(Date.now())); else localStorage.removeItem('sbNetWeak'); }catch(e){} }   /* js/juno-load.js shows no ad for 15 minutes after a weak result (DW 2026-12-30) */
  function draw(){ if(!weak||closed){ if(box){ box.remove(); box=null; } return; } if(box) return;
    box=document.createElement('div'); box.id='netWeak'; box.setAttribute('role','alert');
    box.style.cssText='position:sticky;top:0;z-index:60;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:center;background:#8f1620;color:#fff;border-bottom:2px solid #ff5a5a;padding:10px 14px;padding-top:calc(10px + env(safe-area-inset-top,0px));font:600 16px/1.35 system-ui,sans-serif;text-align:center';
    box.innerHTML='<span style="flex:0 1 auto">⚠ '+(srv?'<b>Our server is slow right now.</b> It’s not your internet and not your device. Scores and lists may show up late.':'<b>Your internet connection isn’t strong enough right now.</b> It’s risky to play: the game could freeze or your turn could be cut off. Try better wifi first.')+'</span><span style="display:flex;gap:8px"><button type="button" id="netAgain" title="Test your connection now">Check again</button><button type="button" id="netX" title="Hide this warning" aria-label="Hide this warning">✕</button></span>';
    document.body.insertBefore(box,document.body.firstChild);
    box.querySelector('#netX').onclick=function(){ closed=true; draw(); };
    var g=box.querySelector('#netAgain'); g.onclick=function(){ if(busy) return; g.disabled=true; g.textContent='Checking...'; check(true).then(function(){ g.disabled=false; g.textContent='Check again'; }); }; }
  addEventListener('offline',function(){ if(playing()) return; weak=true; if(srv){ srv=false; if(box){ box.remove(); box=null; } } save(); draw(); }); addEventListener('online',function(){ check(true); });
  setTimeout(function(){ check(true); },Q?500:4000);
  setInterval(function(){ if(at && Date.now()-at>(weak?45000:120000)) check(false); },5000);
}catch(e){ console.error('[netcheck]',e); } })();
