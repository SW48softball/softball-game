/* ==== DW 2026-12-25: a hitter who swings a Juno bat hits a home run of 450 ft or more (the distance the game shows) = somebody in the crowd shouts "Swing Juno!".
   It is the BAT that counts, not the Juno Athletics team. Every time, in the derby, Hit Now and batting practice (where the crowd is). Four different fans, never the same one twice in a row.
   Follows the Crowd switch and the Crowd volume. A hitter who gets a Juno bat (or changes to another brand): change JUNO below.
   field3d.js hit() calls window.__junoShout(fl, tc) as the ball leaves the bat (tc = seconds until it clears the fence). ==== */
try{ (function(){
  var JUNO=new Set([ 'Andrew Collins','Joe Bennett','Tyler Storey','Jason Branch','Mason Farmer','William Harris','Daniel Herren','Erik Nevoso','Michal Rainer','Matthew Valencia','Don Walsh','Mark Carucci',
    'Bubba Mack','Phil Matte','Carlos Abrigo','Drew Henderson','Chase Churchill','Jake Hathaway','Mossy Mueller','Isaiah Worlow',
    /* picked a Juno, not in the game yet */ 'Kade Christensen','Kyle Johnson','Isaiah Mack','Adam Harrington','Spenser Washington' ]);
  /* Cody Herring's bat is a DeMarini model that is called "Juno": not a Juno bat */
  var N=4, FT=450, buf={}, asked=false, last=0;
  function hitter(){ try{ var D=window.__DB, d=D&&D.on&&D.st, p=d&&d.list&&d.list[d.i]; if(p) return p.name; }catch(e){} try{ return curBatter().name; }catch(e){ return ''; } }
  /* Perfect Swing: the user's own hitter, with the bat he picked in Build My Hitter ("MR-..." = Junos saved before the list had brands) */
  function swingsJuno(){ if(window.__PURE) return /^(Juno |MR-)/.test(window.__PURE.bat||''); return JUNO.has(String(hitter()).trim()); }
  function load(){ if(asked) return; var O=window.OfflineAudioContext||window.webkitOfflineAudioContext; if(!O) return; asked=true;
    for(let i=1;i<=N;i++) fetch((window.__PARKS_BASE||'')+'sounds/crowd/swing_juno_'+i+'.mp3').then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); })
      .then(b=>new Promise((ok,no)=>{ const p=new O(1,1,44100).decodeAudioData(b,ok,no); if(p&&p.catch) p.catch(no); })).then(b=>{ buf[i]=b; }).catch(()=>{}); }
  /* DW 2027-01-01: 'count the "swing juno" in the crowd as an impression for ads': one view each time it can really be heard (js/ad-count.js) */
  function heard(a){ try{ if(!window.__adHit || (a.state && a.state!=='running')) return; var V=JSON.parse(localStorage.getItem('sbVol')||'{}')||{}; if(['master','crowd'].some(function(k){ return V[k]!=null && +V[k]<=0; })) return; window.__adHit('shout','v'); }catch(e){} }
  function play(){ try{ if(window.__crowdOn && !window.__crowdOn()) return; var a=window.__sbAudio&&window.__sbAudio(); if(!a) return;
    var K=Object.keys(buf).map(Number), L=K.filter(k=>k!==last); if(!L.length) L=K; if(!L.length) return; var k=last=L[Math.floor(Math.random()*L.length)];
    var s=a.createBufferSource(), g=a.createGain(); s.buffer=buf[k]; g.gain.value=1; g.__sndCat='crowd'; s.connect(g); g.connect(a.destination); s.start(); heard(a); window.__junoLog=(window.__junoLog||[]).concat(k).slice(-20); }catch(e){} }
  window.__junoShout=function(fl,tc){ try{ if(!fl || !fl.hr || fl.foul || !swingsJuno()) return; var ft=window.__flDist?window.__flDist(fl):Math.round(fl.landed.dist); if(!(ft>=FT)) return;
    /* just after it clears the fence; if Brodie is still on his home run call, wait for him, up to a second */
    setTimeout(function(){ var B=window.__BR, w=0; try{ if(B && B.cur) w=Math.max(0,Math.min(1000,B.endsAt-performance.now())); }catch(e){} setTimeout(play,w); },Math.max(300,(tc!=null?tc:fl.goneT||2)*1000+250)); }catch(e){ console.error('junoShout',e); } };
  /* loaded between pitches, only when a Juno bat is up */
  if(window.__derbyOn||window.__bpOn) __every(function(){ if(!asked && swingsJuno()) load(); },1000);
})(); }catch(e){ console.error('[js/juno-shout.js]',e); }
